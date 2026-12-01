import { headers } from "next/headers";
import { hostnameOf, isCustomDomain } from "@/lib/host";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";
import { TEMPLATE_STATS } from "@/lib/templates/stats";
import { PLANS, SIGNUP_TRIAL_DAYS } from "@/lib/plans";
import { Routes, guideDetailPath, templateIndustryPath } from "@/lib/constants";
import { indexableIndustryCategories } from "@/lib/templates/industries";
import { industryLabel } from "@/lib/seo/industry-content";
import { NOINDEX_PATHS } from "@/lib/seo/sitemap-entries";
import { getGuides } from "@/app/guides/_content";

// 平台主站 llms.txt（GEO）：给生成式引擎/LLM 一份可读的站点摘要与关键链接，
// 便于被 AI 摘要准确理解与引用。
// 站点默认语言为英文，故正文用英文；关键页面同时列出中英两版 URL，
// 使 LLM 知道两种语言各自的规范地址。不做 /zh/llms.txt（一份足够，属过度设计）。
// 租户自有域名不在本期范围（Phase B 再做租户版），返回 404。
// tenant-proxy 已将 /llms.txt 列入 METADATA_PATHS，故自有域名请求会抵达此处。
export async function GET() {
  const hostname = hostnameOf((await headers()).get("host"));
  if (isCustomDomain(hostname)) {
    return new Response("Not Found", { status: 404 });
  }

  const industryLinks = indexableIndustryCategories()
    .map((category) => {
      const path = templateIndustryPath(category);
      if (NOINDEX_PATHS.includes(path)) return null;
      return `- [${industryLabel(category, "en")}](${SITE_URL}${path}) ([中文](${SITE_URL}/zh${path}))`;
    })
    .filter(Boolean)
    .join("\n");

  const guideLinks = getGuides("en")
    .map((g) => `- [${g.title}](${SITE_URL}${guideDetailPath(g.slug)}): ${g.description}`)
    .join("\n");

  const body = `# ${SITE_NAME}

> A lead-gen landing page platform for businesses that run on inquiries: ${TEMPLATE_STATS.templates} templates across ${TEMPLATE_STATS.industries} industries plus AI full-page drafting get a first version out in minutes, published to your own brand domain, with form leads landing in one inbox and pixels, UTMs, server-side conversion forwarding, and anti-duplication built in.

## Core capabilities
- ${TEMPLATE_STATS.templates} lead-gen landing page templates across ${TEMPLATE_STATS.industries} industries — medical and dental clinics, legal and immigration, education and training, home improvement and local services, B2B and wholesale sourcing, plus beauty, apparel, consumer tech, home, supplements, and toys & baby — built around form, WhatsApp, and phone capture patterns
- Lead handling: form submissions land in one lead inbox with email alerts, daily reminders for unread leads, one-tap reply, delivery visibility, CSV export, and (Pro and above) webhook delivery to CRM or Zapier; WhatsApp and phone taps are tracked as click events, not leads
- AI full-page drafting: generate a first version from your industry and campaign goal, then refine it in the visual editor
- One-click publishing to your own brand domain, with DNS and certificates configured automatically
- Attribution: Meta / TikTok / Google pixels, UTMs, and server-side conversion forwarding (CAPI), unlocked by plan
- Anti-duplication: content stays identical while the structural fingerprint is scattered, lowering the odds that same-template pages are judged duplicates by ad platforms (Agency plan)
- Compliance: privacy policy, terms, and cookie consent (EEA-gated) out of the box; generated pages stay non-transactional

## Pricing (USD)
- Free: $${PLANS.free.prices.month}/month — ${PLANS.free.landingPagesLimit} landing page, basic Meta pixel, Urgizat watermark
- Pro: $${PLANS.pro.prices.month}/month or $${PLANS.pro.prices.year}/year (${SIGNUP_TRIAL_DAYS}-day free Pro trial on signup) — up to ${PLANS.pro.landingPagesLimit} pages, ${PLANS.pro.domainsLimit} custom domains, no watermark, full pixels + CAPI + webhooks
- Agency: $${PLANS.agency.prices.month}/month or $${PLANS.agency.prices.year}/year — unlimited pages, up to ${PLANS.agency.domainsLimit} custom domains, anti-duplication fingerprinting

## Languages
English (default, no prefix) and Simplified Chinese (under /zh).

## Core pages
- [Home](${SITE_URL}/) ([中文](${SITE_URL}/zh)): Platform overview, industry entry points, attribution workflow, and pricing
- [Plans & pricing](${SITE_URL}${Routes.Pricing}) ([中文](${SITE_URL}/zh${Routes.Pricing})): Detailed Free, Pro, and Agency plan comparison
- [WhatsApp landing pages](${SITE_URL}${Routes.WhatsAppLanding}) ([中文](${SITE_URL}/zh${Routes.WhatsAppLanding})): Landing pages built around pre-filled WhatsApp conversations and click tracking
- [B2B RFQ landing pages](${SITE_URL}${Routes.RfqLanding}) ([中文](${SITE_URL}/zh${Routes.RfqLanding})): Dedicated quote-capture pages for B2B manufacturers and exporters
- [Free landing page checker](${SITE_URL}${Routes.PageCheck}) ([中文](${SITE_URL}/zh${Routes.PageCheck})): Inspect ad-policy compliance signals, privacy/terms footers, pixels, and duplicate risk on any public URL
- [Anti-duplication](${SITE_URL}${Routes.AntiBan}) ([中文](${SITE_URL}/zh${Routes.AntiBan})): How deterministic structural fingerprinting prevents multi-campaign template similarity flags
- [Guides](${SITE_URL}${Routes.Guides}) ([中文](${SITE_URL}/zh${Routes.Guides})): Playbooks on ad compliance, conversion attribution, and industry lead generation

## Industry template collections
${industryLinks}

## Guides
${guideLinks}

## Notes
- Positioning: marketing lead-capture landing pages for collecting inquiries and contact details. No ecommerce transactions, carts, or payment checkout are involved.
`;

  return new Response(body, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
