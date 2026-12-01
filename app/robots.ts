import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { hostnameOf, isCustomDomain } from "@/lib/host";
import { isCurrentPlatformSubdomain } from "@/lib/domains/subdomain";
import { listPublishedRoutesCached } from "@/lib/landing-pages/published-cache";
import { RSC_PREFETCH_DISALLOW_RULES } from "@/lib/seo/rsc";
import { SITE_URL } from "@/lib/seo/site";

// 按访问 host 动态生成：读 header 使其成为每请求动态路由（绕过默认缓存）。
export default async function robots(): Promise<MetadataRoute.Robots> {
  const hostname = hostnameOf((await headers()).get("host"));

  // 租户自有域名：可托管多张已发布落地页（各占一个路径）。
  if (isCustomDomain(hostname)) {
    // 平台试用子域：默认整体不开放收录，避免未完成/测试页面拖累平台子域根域的信誉。
    if (isCurrentPlatformSubdomain(hostname)) {
      return { rules: { userAgent: "*", disallow: "/" } };
    }
    const routes = await listPublishedRoutesCached(hostname);
    if (routes.some((r) => r.is_platform_subdomain)) {
      return { rules: { userAgent: "*", disallow: "/" } };
    }
    const indexable = routes.filter((r) => !r.noindex);
    // 一张可收录的页都没有（未发布，或全部 noindex）→ 禁收录整站，不输出 sitemap。
    if (indexable.length === 0) {
      return { rules: { userAgent: "*", disallow: "/" } };
    }
    // 逐页判定：只把 noindex 的那几个路径 disallow，其余放行。
    // 用 `$` 精确结尾，避免 `/` 与 `Allow: /` 冲突或 `/promo` 误杀 `/promo/summer`。
    // RSC 预取 URL 一并屏蔽——租户域跑的是同一套 App Router，同样会被稀释抓取预算。
    const disallow = [
      ...routes.filter((r) => r.noindex).map((r) => (r.path === "/" ? "/$" : `${r.path}$`)),
      ...RSC_PREFETCH_DISALLOW_RULES,
    ];
    return {
      rules: { userAgent: "*", allow: "/", disallow },
      sitemap: `https://${hostname}/sitemap.xml`,
    };
  }

  // 平台主域：放开营销面（/、/pricing、/templates、/anti-ban），禁后台与接口；
  // 显式欢迎生成式引擎/AI 爬虫（GEO），使营销内容可被 AI 摘要抓取与引用。
  // sitemap 一律用 SITE_URL，避免从 www 或预览域名访问时发生 host 漂移。
  const disallow = ["/admin", "/super-admin", "/api", ...RSC_PREFETCH_DISALLOW_RULES];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "Google-Extended",
          "PerplexityBot",
          "Perplexity-User",
          "ClaudeBot",
          "Claude-Web",
          "anthropic-ai",
          "Applebot-Extended",
          "cohere-ai",
          "Amazonbot",
          "Meta-ExternalAgent",
        ],
        allow: "/",
        disallow,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
