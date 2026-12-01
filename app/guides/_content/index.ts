import type { GuideArticle } from "./types";
import type { Locale } from "@/lib/i18n/config";
import { facebookAdLandingPageCompliance as fbZh } from "./articles/facebook-ad-landing-page-compliance/zh";
import { facebookAdLandingPageCompliance as fbEn } from "./articles/facebook-ad-landing-page-compliance/en";
import { whatsappLeadLandingPage as waZh } from "./articles/whatsapp-lead-landing-page/zh";
import { whatsappLeadLandingPage as waEn } from "./articles/whatsapp-lead-landing-page/en";
import { landingPageConversionAttribution as attrZh } from "./articles/landing-page-conversion-attribution/zh";
import { landingPageConversionAttribution as attrEn } from "./articles/landing-page-conversion-attribution/en";
import { crossBorderLeadGeneration as xbZh } from "./articles/cross-border-lead-generation/zh";
import { crossBorderLeadGeneration as xbEn } from "./articles/cross-border-lead-generation/en";
import { landingPageDuplicateDetection as dupZh } from "./articles/landing-page-duplicate-detection/zh";
import { landingPageDuplicateDetection as dupEn } from "./articles/landing-page-duplicate-detection/en";
import { adAccountBanLandingPageAudit as banZh } from "./articles/ad-account-ban-landing-page-audit/zh";
import { adAccountBanLandingPageAudit as banEn } from "./articles/ad-account-ban-landing-page-audit/en";
import { tiktokLandingPageCompliance as ttZh } from "./articles/tiktok-landing-page-compliance/zh";
import { tiktokLandingPageCompliance as ttEn } from "./articles/tiktok-landing-page-compliance/en";
import { googleAdsLandingPagePolicy as gadsZh } from "./articles/google-ads-landing-page-policy/zh";
import { googleAdsLandingPagePolicy as gadsEn } from "./articles/google-ads-landing-page-policy/en";
import { landingPagePrivacyPolicyFooter as privZh } from "./articles/landing-page-privacy-policy-footer/zh";
import { landingPagePrivacyPolicyFooter as privEn } from "./articles/landing-page-privacy-policy-footer/en";
import { beautyBrandLeadGeneration as beautyZh } from "./articles/beauty-brand-lead-generation/zh";
import { beautyBrandLeadGeneration as beautyEn } from "./articles/beauty-brand-lead-generation/en";
import { clinicPatientLeadGeneration as clinicZh } from "./articles/clinic-patient-lead-generation/zh";
import { clinicPatientLeadGeneration as clinicEn } from "./articles/clinic-patient-lead-generation/en";
import { solarInstallerLeadGeneration as solarZh } from "./articles/solar-installer-lead-generation/zh";
import { solarInstallerLeadGeneration as solarEn } from "./articles/solar-installer-lead-generation/en";
import { apparelFitLeadGeneration as apparelZh } from "./articles/apparel-fit-lead-generation/zh";
import { apparelFitLeadGeneration as apparelEn } from "./articles/apparel-fit-lead-generation/en";
import { consumerTechLeadGeneration as gadgetZh } from "./articles/consumer-tech-lead-generation/zh";
import { consumerTechLeadGeneration as gadgetEn } from "./articles/consumer-tech-lead-generation/en";
import { homeGoodsLeadGeneration as homeZh } from "./articles/home-goods-lead-generation/zh";
import { homeGoodsLeadGeneration as homeEn } from "./articles/home-goods-lead-generation/en";
import { supplementLeadGenerationCompliance as suppZh } from "./articles/supplement-lead-generation-compliance/zh";
import { supplementLeadGenerationCompliance as suppEn } from "./articles/supplement-lead-generation-compliance/en";
import { babyToyLeadGeneration as toysZh } from "./articles/baby-toy-lead-generation/zh";
import { babyToyLeadGeneration as toysEn } from "./articles/baby-toy-lead-generation/en";
import { b2bRfqLeadGeneration as b2bZh } from "./articles/b2b-rfq-lead-generation/zh";
import { b2bRfqLeadGeneration as b2bEn } from "./articles/b2b-rfq-lead-generation/en";
import { educationEnrolmentLeadGeneration as eduZh } from "./articles/education-enrolment-lead-generation/zh";
import { educationEnrolmentLeadGeneration as eduEn } from "./articles/education-enrolment-lead-generation/en";
import { immigrationFirmLeadGeneration as legalZh } from "./articles/immigration-firm-lead-generation/zh";
import { immigrationFirmLeadGeneration as legalEn } from "./articles/immigration-firm-lead-generation/en";
import { localServiceLeadGeneration as localZh } from "./articles/local-service-lead-generation/zh";
import { localServiceLeadGeneration as localEn } from "./articles/local-service-lead-generation/en";
import { rfqFirstReply as rfqReplyZh } from "./articles/rfq-first-reply/zh";
import { rfqFirstReply as rfqReplyEn } from "./articles/rfq-first-reply/en";
import { b2bAdsHomepageVsLandingPage as b2bAdsZh } from "./articles/b2b-ads-homepage-vs-landing-page/zh";
import { b2bAdsHomepageVsLandingPage as b2bAdsEn } from "./articles/b2b-ads-homepage-vs-landing-page/en";
import { independentSiteZeroInquiries as zeroInqZh } from "./articles/independent-site-zero-inquiries-6-layers/zh";
import { independentSiteZeroInquiries as zeroInqEn } from "./articles/independent-site-zero-inquiries-6-layers/en";

/**
 * 列表顺序即展示顺序（新文放前，突出新鲜度）。
 * 长文属内容而非界面字符串，故不进字典，按语言分文件放在 articles/<slug>/{en,zh}.ts；
 * 两种语言共用同一 slug，使 hreflang 配对无需额外映射表。
 */
const GUIDES_BY_LOCALE: Record<Locale, GuideArticle[]> = {
  en: [zeroInqEn, b2bAdsEn, rfqReplyEn, dupEn, banEn, ttEn, gadsEn, privEn, beautyEn, clinicEn, solarEn, apparelEn, gadgetEn, homeEn, suppEn, toysEn, b2bEn, eduEn, legalEn, localEn, xbEn, fbEn, waEn, attrEn],
  zh: [zeroInqZh, b2bAdsZh, rfqReplyZh, dupZh, banZh, ttZh, gadsZh, privZh, beautyZh, clinicZh, solarZh, apparelZh, gadgetZh, homeZh, suppZh, toysZh, b2bZh, eduZh, legalZh, localZh, xbZh, fbZh, waZh, attrZh],
};

export function getGuides(locale: Locale): GuideArticle[] {
  return GUIDES_BY_LOCALE[locale];
}

export function getGuide(locale: Locale, slug: string): GuideArticle | undefined {
  return GUIDES_BY_LOCALE[locale].find((g) => g.slug === slug);
}

/** slug 集合与语言无关（两种语言同 slug），供 generateStaticParams 与 sitemap 使用。 */
export const GUIDE_SLUGS: string[] = GUIDES_BY_LOCALE.en.map((g) => g.slug);

/** 该行业的获客指南（行业页反向内链用）；没有则返回 undefined。 */
export function getGuideForIndustry(locale: Locale, industry: string): GuideArticle | undefined {
  return GUIDES_BY_LOCALE[locale].find((g) => g.industry === industry);
}

/** 抽取文章内所有 faq 块的问答，供 FAQPage 结构化数据使用。 */
export function guideFaqItems(article: GuideArticle): { q: string; a: string }[] {
  return article.sections.flatMap((s) =>
    s.blocks.flatMap((b) => (b.t === "faq" ? b.items : [])),
  );
}

/** 从候选中按当前元素索引之后循环偏移选取，避免全站所有文章都指向列表前两篇。 */
function pickRotated(pool: GuideArticle[], current: GuideArticle, seen: Set<string>, out: GuideArticle[], limit: number) {
  if (pool.length <= 1) return;
  const idx = pool.findIndex((x) => x.slug === current.slug);
  const start = idx === -1 ? 0 : idx + 1;
  for (let offset = 0; offset < pool.length && out.length < limit; offset++) {
    const candidate = pool[(start + offset) % pool.length];
    if (candidate.slug === current.slug || seen.has(candidate.slug)) continue;
    seen.add(candidate.slug);
    out.push(candidate);
  }
}

/**
 * 同主题簇相关指南：优先同 ctaTarget（合规簇 / RFQ 簇），其次同为行业获客文，
 * 均按当前文章位置循环偏移选取，确保内链权重均匀分布到全库文章。
 */
export function relatedGuides(
  current: GuideArticle,
  all: GuideArticle[],
  limit = 3,
): GuideArticle[] {
  const out: GuideArticle[] = [];
  const seen = new Set<string>([current.slug]);

  if (current.ctaTarget) {
    const sameCluster = all.filter((g) => g.ctaTarget === current.ctaTarget);
    pickRotated(sameCluster, current, seen, out, limit);
  } else if (current.industry) {
    const industryGuides = all.filter((g) => Boolean(g.industry));
    pickRotated(industryGuides, current, seen, out, limit);
  }

  if (out.length < limit) {
    pickRotated(all, current, seen, out, limit);
  }

  return out;
}
