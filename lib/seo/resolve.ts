// lib/seo/resolve.ts
// 页面元数据解析：seo 覆盖优先，hero 派生兜底。
import type { LandingPageDraft, HeroSection } from "@/types/schema.draft";

/** 按 BCP-47 主语言子标签判定是否属从右到左（RTL）书写语言。 */
export const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);

/** 编辑器 SEO 面板可选的落地页语言列表（label 用各语言自称，便于任意后台语言下识别）。 */
export const PAGE_LANG_OPTIONS = [
  { value: "en", label: "English (en)" },
  { value: "es", label: "Español (es)" },
  { value: "pt", label: "Português (pt)" },
  { value: "fr", label: "Français (fr)" },
  { value: "de", label: "Deutsch (de)" },
  { value: "it", label: "Italiano (it)" },
  { value: "ar", label: "العربية (ar)" },
  { value: "ja", label: "日本語 (ja)" },
  { value: "ko", label: "한국어 (ko)" },
  { value: "zh-Hans", label: "简体中文 (zh-Hans)" },
  { value: "zh-Hant", label: "繁體中文 (zh-Hant)" },
  { value: "th", label: "ไทย (th)" },
  { value: "vi", label: "Tiếng Việt (vi)" },
  { value: "id", label: "Bahasa Indonesia (id)" },
  { value: "ms", label: "Bahasa Melayu (ms)" },
] as const;

export interface ResolvedMeta {
  title: string;
  description: string;
  ogImage?: string;
  noindex: boolean;
  lang: string;
  dir: "ltr" | "rtl";
}

/** 从首屏派生 OG 图：优先背景图，其次展示图（视频取封面）。 */
export function heroOgImage(hero: HeroSection): string | undefined {
  if (hero.backgroundImage?.src) return hero.backgroundImage.src;
  if (hero.showcase?.type === "image") return hero.showcase.src;
  if (hero.showcase?.type === "video") return hero.showcase.poster;
  return undefined;
}

const nonBlank = (v?: string): string | undefined => {
  const t = v?.trim();
  return t ? t : undefined;
};

function dirForLang(lang: string): "ltr" | "rtl" {
  const primary = lang.split(/[-_]/)[0].toLowerCase();
  return RTL_LANGS.has(primary) ? "rtl" : "ltr";
}

export function resolvePageMeta(data: LandingPageDraft): ResolvedMeta {
  const { hero, seo } = data;
  const lang = nonBlank(seo?.lang) ?? "en";
  return {
    title: nonBlank(seo?.metaTitle) ?? hero.title.replace(/\n/g, " "),
    description: nonBlank(seo?.metaDescription) ?? hero.subtitle ?? "",
    ogImage: nonBlank(seo?.ogImage) ?? heroOgImage(hero),
    noindex: seo?.noindex === true,
    lang,
    dir: dirForLang(lang),
  };
}
