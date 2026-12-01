import { describe, it, expect } from "vitest";
import {
  marketingMetadata,
  siteStructuredData,
  softwareOfferJsonLd,
  webApplicationToolJsonLd,
  productLandingJsonLd,
  SITE_URL,
  siteDescription,
} from "./site";

describe("marketingMetadata", () => {
  it("英文页 canonical 无前缀，中文页带 /zh", () => {
    const en = marketingMetadata({ locale: "en", title: "T", description: "D", path: "/" });
    const zh = marketingMetadata({ locale: "zh", title: "T", description: "D", path: "/" });
    expect(en.alternates?.canonical).toBe(`${SITE_URL}/`);
    expect(zh.alternates?.canonical).toBe(`${SITE_URL}/zh`);
  });

  it("已国际化路由的两种语言都输出完整 hreflang，且 x-default 指向英文", () => {
    for (const locale of ["en", "zh"] as const) {
      const m = marketingMetadata({ locale, title: "T", description: "D", path: "/" });
      const langs = m.alternates?.languages as Record<string, string>;
      expect(langs["en"]).toBe(`${SITE_URL}/`);
      expect(langs["zh-Hans"]).toBe(`${SITE_URL}/zh`);
      expect(langs["x-default"]).toBe(`${SITE_URL}/`);
    }
  });

  it("尚未国际化的页面不输出 hreflang——否则两条 alternate 会指向同一 URL", () => {
    // 未登记进 LOCALIZED_ROUTES 的路径（如将来新增但尚无镜像的页面）canonical 保持原样。
    const m = marketingMetadata({ locale: "zh", title: "T", description: "D", path: "/changelog" });
    expect(m.alternates?.canonical).toBe(`${SITE_URL}/changelog`);
    expect(m.alternates?.languages).toBeUndefined();
  });

  it("NOINDEX_PATHS 单侧屏蔽时：可收录侧不把 hreflang 指向 noindex 侧，noindex 侧不输出 languages", () => {
    // /templates/phone-case 英文被判弱，中文可收录
    const zhPhone = marketingMetadata({ locale: "zh", title: "T", description: "D", path: "/templates/phone-case" });
    expect(zhPhone.alternates?.languages).toEqual({
      "zh-Hans": `${SITE_URL}/zh/templates/phone-case`,
    });
    const enPhone = marketingMetadata({ locale: "en", title: "T", description: "D", path: "/templates/phone-case" });
    expect(enPhone.alternates?.languages).toBeUndefined();

    // /templates/fast-fashion 中文被判弱，英文可收录
    const enFast = marketingMetadata({ locale: "en", title: "T", description: "D", path: "/templates/fast-fashion" });
    expect(enFast.alternates?.languages).toEqual({
      en: `${SITE_URL}/templates/fast-fashion`,
    });
  });

  it("显式传 noindex 时不输出 hreflang", () => {
    const m = marketingMetadata({ locale: "en", title: "T", description: "D", path: "/login", noindex: true });
    expect(m.alternates?.languages).toBeUndefined();
  });

  it("已上线页面的 canonical 与 hreflang 均按 locale 派生", () => {
    const zh = marketingMetadata({ locale: "zh", title: "T", description: "D", path: "/pricing" });
    expect(zh.alternates?.canonical).toBe(`${SITE_URL}/zh/pricing`);
    expect((zh.alternates?.languages as Record<string, string>)["x-default"]).toBe(
      `${SITE_URL}/pricing`,
    );
  });

  it("og:locale 随语言变化", () => {
    expect(
      marketingMetadata({ locale: "en", title: "T", description: "D", path: "/" }).openGraph?.locale,
    ).toBe("en_US");
    expect(
      marketingMetadata({ locale: "zh", title: "T", description: "D", path: "/" }).openGraph?.locale,
    ).toBe("zh_CN");
  });

  it("openGraph.url 与 canonical 一致，不会指回英文页", () => {
    const zh = marketingMetadata({ locale: "zh", title: "T", description: "D", path: "/" });
    expect(zh.openGraph?.url).toBe(`${SITE_URL}/zh`);
  });
});

describe("siteStructuredData", () => {
  const graphNode = (locale: "en" | "zh", type: string) =>
    (siteStructuredData(locale)["@graph"] as Record<string, unknown>[]).find(
      (n) => n["@type"] === type,
    )!;

  it("inLanguage 随语言变化", () => {
    expect(graphNode("en", "WebSite").inLanguage).toBe("en");
    expect(graphNode("zh", "WebSite").inLanguage).toBe("zh-Hans");
  });

  it("中文首页 WebSite.url 指向 /zh，而非英文根", () => {
    expect(graphNode("en", "WebSite").url).toBe(`${SITE_URL}/`);
    expect(graphNode("zh", "WebSite").url).toBe(`${SITE_URL}/zh`);
  });

  it("首页包含 SoftwareApplication 且带有 USD 报价", () => {
    const sw = graphNode("en", "SoftwareApplication");
    expect(sw.applicationCategory).toBe("BusinessApplication");
    const offers = sw.offers as { price: string; priceCurrency: string }[];
    expect(offers.length).toBeGreaterThanOrEqual(3);
    expect(offers.every((o) => o.priceCurrency === "USD")).toBe(true);
  });

  it("Organization 描述随语言变化", () => {
    expect(graphNode("en", "Organization").description).toBe(siteDescription.en);
    expect(graphNode("zh", "Organization").description).toBe(siteDescription.zh);
    expect(siteDescription.en).not.toBe(siteDescription.zh);
  });
});

describe("商业页与工具页结构化数据", () => {
  it("softwareOfferJsonLd 包含月付与年付报价", () => {
    const json = softwareOfferJsonLd("en");
    expect(json["@type"]).toBe("SoftwareApplication");
    const offers = json.offers as { name: string }[];
    expect(offers.some((o) => o.name.includes("Monthly"))).toBe(true);
    expect(offers.some((o) => o.name.includes("Annual"))).toBe(true);
  });

  it("webApplicationToolJsonLd 声明免费工具与对应语言 URL", () => {
    const json = webApplicationToolJsonLd("zh");
    expect(json["@type"]).toBe("WebApplication");
    expect(json.isAccessibleForFree).toBe(true);
    expect(json.url).toBe(`${SITE_URL}/zh/tools/landing-page-check`);
  });

  it("productLandingJsonLd 输出 WebPage + BreadcrumbList", () => {
    const json = productLandingJsonLd({
      locale: "en",
      path: "/whatsapp-landing-page",
      name: "WhatsApp Landing Pages",
      description: "Desc",
    });
    const graph = json["@graph"] as { "@type": string }[];
    expect(graph.map((n) => n["@type"])).toEqual(["WebPage", "BreadcrumbList"]);
  });
});
