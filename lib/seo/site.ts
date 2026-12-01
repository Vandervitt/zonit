// lib/seo/site.ts
// 平台主站（urgizat.com）站点级 SEO/GEO 事实源：品牌常量、绝对 URL、
// 结构化数据（JSON-LD）与营销页统一 metadata 构造。
// 仅用于平台自有营销面，禁止用于租户 /p 落地页——否则会把平台品牌实体
// （Organization/WebSite）注入客户页面，污染其 SEO/GEO 归属。
import type { Metadata } from "next";
import { htmlLang, ogLocale, defaultLocale, type Locale } from "@/lib/i18n/config";
import { localePath } from "@/lib/i18n/routes";
import { fillCounts } from "@/lib/templates/stats";
import { PLANS, PLAN_ORDER } from "@/lib/plans";
import { Routes } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildHreflangAlternates, NOINDEX_PATHS } from "./sitemap-entries";
import { SITE_NAME } from "./site-name";

// 生产由 Vercel 注入 NEXT_PUBLIC_APP_URL（= https://urgizat.com）；本地为
// http://localhost:3001；空值兜底到主域，避免 metadataBase / OG 解析到 localhost。
export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://urgizat.com"
).replace(/\/+$/, "");

export { SITE_NAME };

// 营销站默认英文，中文版走 /zh 前缀。
// 英文面受众是全球中小企业。siteDescription 是全客群必经的站点级描述，故跨境表述
// 不进受众定义位（写成 "for brands going global" 会把本土客户挡在门外）；这不等于
// 禁用 overseas——完整口径与分层见 lib/i18n/dictionaries/en/home.ts 顶部注释。
// 中文面保留海外获客叙事。
// 模板数量由 fillCounts 按注册表替换，避免文案与模板库口径长期脱节。
export const siteDescription: Record<Locale, string> = {
  en: fillCounts(
    "Urgizat is a lead-gen landing page platform for businesses that run on inquiries: {templates} templates across {industries} industries plus AI full-page drafting get your first version out in minutes, published to your own brand domain, with every lead landing in one inbox.",
  ),
  zh: fillCounts(
    "Urgizat 是面向海外获客的留资落地页平台：{templates} 套模板覆盖 {industries} 个行业，AI 整页成稿几分钟做出第一版；发布到自有品牌域名，所有线索归集到一个收件箱。",
  ),
};

/** 以主站域名为 base 拼接绝对 URL（path 会被规整为以 / 开头）。 */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** 品牌 OG 图（动态生成，见 app/og/route.tsx）。 */
export const OG_IMAGE_URL = absoluteUrl("/og");

/**
 * 营销页统一 metadata：canonical + OpenGraph + Twitter + 品牌 OG 图。
 * 仅供平台营销页使用；显式返回绝对 canonical，避免与租户页面串味。
 */
export function marketingMetadata(input: {
  locale: Locale;
  title: string;
  description: string;
  /** 语言无关的路由路径（如 /pricing）；canonical 由 locale 派生。 */
  path: string;
  ogTitle?: string;
  ogDescription?: string;
  /** 自定义 OG 图（如模板缩略图）；缺省用品牌 OG 卡片。 */
  ogImage?: string;
  /** 本页本身禁止收录时不再输出 hreflang，避免与 noindex 信号冲突。 */
  noindex?: boolean;
}): Metadata {
  const fullPath = localePath(input.locale, input.path);
  const canonical = absoluteUrl(fullPath);
  const ogTitle = input.ogTitle ?? input.title;
  const ogDescription = input.ogDescription ?? input.description;
  const ogImage = input.ogImage
    ? { url: input.ogImage, alt: input.title }
    : { url: OG_IMAGE_URL, width: 1200, height: 630, alt: SITE_NAME };
  const isNoindex = input.noindex === true || NOINDEX_PATHS.includes(fullPath);
  const languages = isNoindex ? undefined : buildHreflangAlternates(SITE_URL, input.path);
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical, ...(languages ? { languages } : {}) },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: SITE_NAME,
      locale: ogLocale[input.locale],
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [ogImage.url],
    },
  };
}

function softwareOffers(includeAnnual = false) {
  const offers: Record<string, unknown>[] = [];
  for (const id of PLAN_ORDER) {
    const plan = PLANS[id];
    offers.push({
      "@type": "Offer",
      name: `${plan.label} (Monthly)`,
      price: String(plan.prices.month),
      priceCurrency: "USD",
    });
    if (includeAnnual && plan.prices.year > 0) {
      offers.push({
        "@type": "Offer",
        name: `${plan.label} (Annual)`,
        price: String(plan.prices.year),
        priceCurrency: "USD",
      });
    }
  }
  return offers;
}

/**
 * 平台组织 + 站点 + 软件应用 结构化数据（JSON-LD @graph），置于营销首页。
 * 让搜索引擎与生成式引擎（GEO）明确「Urgizat 是谁、做什么、价格档位与主站在哪」。
 */
export function siteStructuredData(locale: Locale): Record<string, unknown> {
  const orgId = `${SITE_URL}/#organization`;
  const siteId =
    locale === defaultLocale ? `${SITE_URL}/#website` : `${SITE_URL}/${locale}/#website`;
  const softwareId = `${SITE_URL}/#software`;
  const description = siteDescription[locale];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: SITE_NAME,
        url: SITE_URL,
        logo: absoluteUrl("/brand-mark.svg"),
        description,
      },
      {
        "@type": "WebSite",
        "@id": siteId,
        url: absoluteUrl(localePath(locale, Routes.Home)),
        name: SITE_NAME,
        description,
        inLanguage: htmlLang[locale],
        publisher: { "@id": orgId },
      },
      {
        "@type": "SoftwareApplication",
        "@id": softwareId,
        name: SITE_NAME,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: SITE_URL,
        description,
        inLanguage: htmlLang[locale],
        publisher: { "@id": orgId },
        offers: softwareOffers(),
      },
    ],
  };
}

/** 定价页（/pricing）SoftwareApplication + 完整月付/年付报价结构化数据。 */
export function softwareOfferJsonLd(locale: Locale): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": `${SITE_URL}/#software`,
    name: SITE_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: absoluteUrl(localePath(locale, Routes.Pricing)),
    description: siteDescription[locale],
    inLanguage: htmlLang[locale],
    publisher: { "@id": `${SITE_URL}/#organization` },
    offers: softwareOffers(true),
  };
}

/** 免费落地页自检器（/tools/landing-page-check）WebApplication 结构化数据。 */
export function webApplicationToolJsonLd(locale: Locale): Record<string, unknown> {
  const meta = getDictionary(locale).tools.check.meta;
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: meta.title,
    description: meta.description,
    url: absoluteUrl(localePath(locale, Routes.PageCheck)),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    isAccessibleForFree: true,
    inLanguage: htmlLang[locale],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

/** 核心产品叙事页（WhatsApp / RFQ / Anti-duplication）WebPage + BreadcrumbList 结构化数据。 */
export function productLandingJsonLd(input: {
  locale: Locale;
  path: string;
  name: string;
  description: string;
}): Record<string, unknown> {
  const pageUrl = absoluteUrl(localePath(input.locale, input.path));
  const homeUrl = absoluteUrl(localePath(input.locale, Routes.Home));
  const siteId =
    input.locale === defaultLocale ? `${SITE_URL}/#website` : `${SITE_URL}/${input.locale}/#website`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        url: pageUrl,
        name: input.name,
        description: input.description,
        inLanguage: htmlLang[input.locale],
        isPartOf: { "@id": siteId },
        about: { "@id": `${SITE_URL}/#software` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: SITE_NAME,
            item: homeUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: input.name,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}
