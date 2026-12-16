// lib/seo/guides-industry.test.ts
// 行业获客文（内容营销簇 D）与行业中间层的双向内链契约。
//
// 这套内链是簇 D 存在的理由：「行业文 → 行业页 → 模板页」。少一个方向，
// 文章就只是一篇孤立的博客；两边都在，才构成漏斗。以下断言把它钉住。
import { describe, it, expect } from "vitest";
import { getGuides, getGuideForIndustry, GUIDE_SLUGS, relatedGuides } from "@/app/guides/_content";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { industryCategories } from "@/lib/templates/industries";
import { locales } from "@/lib/i18n/config";

describe("行业获客文覆盖", () => {
  it.each(locales)("%s 每个行业都有对应的获客文", (locale) => {
    for (const category of industryCategories()) {
      const guide = getGuideForIndustry(locale, category);
      expect(guide, `行业 ${category} 缺获客文`).toBeTruthy();
    }
  });

  it.each(locales)("%s 一个行业只挂一篇文章（多篇会让反向内链变得随机）", (locale) => {
    const counts = new Map<string, number>();
    for (const g of getGuides(locale)) {
      if (!g.industry) continue;
      counts.set(g.industry, (counts.get(g.industry) ?? 0) + 1);
    }
    for (const [category, n] of counts) {
      expect(n, `行业 ${category} 挂了 ${n} 篇`).toBe(1);
    }
  });

  it.each(locales)("%s 文章声明的 industry 必须是注册表里真实存在的行业", (locale) => {
    const valid = new Set(industryCategories());
    for (const g of getGuides(locale)) {
      if (!g.industry) continue;
      expect(valid.has(g.industry), `${g.slug} 的 industry="${g.industry}" 不存在`).toBe(true);
    }
  });

  it("中英文的 slug 集合与行业归属完全一致（hreflang 靠同 slug 配对）", () => {
    const en = getGuides("en").map((g) => `${g.slug}:${g.industry ?? ""}`).sort();
    const zh = getGuides("zh").map((g) => `${g.slug}:${g.industry ?? ""}`).sort();
    expect(zh).toEqual(en);
  });
});

describe("行业获客文内容质量", () => {
  it.each(locales)("%s 每篇都有实质结构，不是占位空壳", (locale) => {
    // 中文单字信息量高于英文单词，按字符数一刀切会把合格的中文判为过短。
    const minIntro = locale === "zh" ? 60 : 100;
    for (const g of getGuides(locale)) {
      expect(g.sections.length, `${g.slug} 章节数`).toBeGreaterThanOrEqual(3);
      expect(g.intro.length, `${g.slug} 导语长度`).toBeGreaterThan(minIntro);
      expect(g.description.length, `${g.slug} 描述不得为空`).toBeGreaterThan(20);
      for (const s of g.sections) {
        expect(s.blocks.length, `${g.slug}#${s.id} 空章节`).toBeGreaterThan(0);
      }
    }
  });

  it.each(locales)("%s 每篇都带 FAQ 块（供 FAQPage 结构化数据抽取）", (locale) => {
    for (const g of getGuides(locale)) {
      const hasFaq = g.sections.some((s) => s.blocks.some((b) => b.t === "faq"));
      expect(hasFaq, `${g.slug} 缺 faq 块`).toBe(true);
    }
  });

  it.each(locales)("%s 各篇标题与导语互不重复（12 篇不得共用骨架）", (locale) => {
    const titles = getGuides(locale).map((g) => g.title);
    const intros = getGuides(locale).map((g) => g.intro);
    expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(intros).size).toBe(intros.length);
  });

  it("slug 唯一且为 URL 安全的小写短横线格式", () => {
    expect(new Set(GUIDE_SLUGS).size).toBe(GUIDE_SLUGS.length);
    for (const slug of GUIDE_SLUGS) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(locales)("%s 设了 seoTitle 的文章必须非空且控制在 SERP 展示窗口内", (locale) => {
    const maxLen = locale === "en" ? 60 : 35;
    const withSeoTitle = getGuides(locale).filter((g) => g.seoTitle !== undefined);
    expect(withSeoTitle.length).toBeGreaterThanOrEqual(9);
    for (const g of withSeoTitle) {
      expect(g.seoTitle!.trim(), `${g.slug} seoTitle 为空`).not.toBe("");
      const fullTitle = `${g.seoTitle} | Urgizat`;
      expect(fullTitle.length, `${g.slug} (${locale}) 标题超长: ${fullTitle}`).toBeLessThanOrEqual(maxLen);
    }
  });

  it.each(locales)("%s 自检器平台指南与反同质化页引用的指南 slug 真实存在", (locale) => {
    const dict = getDictionary(locale);
    for (const item of dict.tools.check.platforms.items) {
      expect(GUIDE_SLUGS, `tools.check.platforms 引用了不存在的指南: ${item.guideSlug}`).toContain(item.guideSlug);
    }
    for (const item of dict.antiban.resources.guides) {
      expect(GUIDE_SLUGS, `antiban.resources 引用了不存在的指南: ${item.slug}`).toContain(item.slug);
    }
  });
});

// ---- 投放合规簇（簇 A）----
// 这一簇面向投手与代运营，不属于任何行业，落点是 /anti-ban 而非行业页。
// 它与行业文是两条互斥的 CTA 路径，混淆会把读完防封文的人丢进模板库。
describe("投放合规簇的 CTA 落点", () => {
  it("合规簇文章不挂 industry，且显式指向 anti-ban", () => {
    for (const locale of locales) {
      const compliance = getGuides(locale).filter((g) => g.ctaTarget === "anti-ban");
      expect(compliance.length, `${locale} 合规簇文章数`).toBeGreaterThanOrEqual(5);
      for (const g of compliance) {
        expect(g.industry, `${g.slug} 不应同时挂 industry`).toBeUndefined();
      }
    }
  });

  it("industry 与 ctaTarget 互斥——唯一例外是 rfq 产品页配对", () => {
    // rfq 例外的理由：B2B 询价指南既是行业页反向链接的那篇（靠 industry），又与
    // /rfq-landing-page 产品页配对（主 CTA）。两者职责不同：industry 管「行业页 → 本文」，
    // ctaTarget 管「本文 → 下一步」，次 CTA 再指回行业模板，两条路都不丢。
    for (const locale of locales) {
      for (const g of getGuides(locale)) {
        if (g.ctaTarget === "rfq") continue;
        expect(
          Boolean(g.industry) && Boolean(g.ctaTarget),
          `${g.slug} 同时设置了 industry 与 ctaTarget`,
        ).toBe(false);
      }
    }
  });

  it("B2B 询价指南指向 RFQ 产品页，且仍挂 b2b 行业（行业页反向链接不断）", () => {
    for (const locale of locales) {
      const g = getGuides(locale).find((x) => x.slug === "b2b-rfq-lead-generation");
      expect(g?.ctaTarget, locale).toBe("rfq");
      expect(g?.industry, locale).toBe("b2b");
    }
  });

  it("rfq 簇：外贸询盘相关文章都指向产品页（不挂行业的文章次 CTA 回落注册）", () => {
    for (const locale of locales) {
      const slugs = getGuides(locale).filter((x) => x.ctaTarget === "rfq").map((g) => g.slug).sort();
      expect(slugs, locale).toEqual(["b2b-ads-homepage-vs-landing-page", "b2b-rfq-lead-generation", "rfq-first-reply"]);
    }
  });

  it.each(locales)("%s 合规簇每篇都带经核实的官方政策来源", (locale) => {
    for (const g of getGuides(locale).filter((x) => x.ctaTarget === "anti-ban")) {
      expect(g.references?.length, `${g.slug} 缺参考资料`).toBeGreaterThanOrEqual(2);
      for (const r of g.references ?? []) {
        expect(r.url, `${g.slug} 的来源须为 https 官方地址`).toMatch(/^https:\/\//);
      }
    }
  });
});

describe("relatedGuides 聚类内链", () => {
  it("不返回自身，且合规簇文章优先互链同簇文章", () => {
    const all = getGuides("en");
    const ban = all.find((g) => g.slug === "ad-account-ban-landing-page-audit")!;
    const rel = relatedGuides(ban, all, 2);
    expect(rel).toHaveLength(2);
    expect(rel.map((r) => r.slug)).not.toContain(ban.slug);
    expect(rel.every((r) => r.ctaTarget === "anti-ban")).toBe(true);
  });

  it("循环偏移使入链分布覆盖半数以上指南，不再集中指向前两篇", () => {
    const all = getGuides("en");
    const linked = new Set<string>();
    for (const g of all) {
      for (const r of relatedGuides(g, all, 2)) linked.add(r.slug);
    }
    expect(linked.size).toBeGreaterThanOrEqual(Math.ceil(all.length / 2));
  });
});
