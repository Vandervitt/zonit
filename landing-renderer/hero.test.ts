import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Hero } from "./sections/Hero";
import { defaultTheme } from "./theme";
import type { HeroSection, PageContact } from "@/types/schema.draft";
import type { HeroLayout } from "./variant";

const data: HeroSection = {
  backgroundImage: { src: "https://x/bg.jpg", alt: "bg" },
  badge: { emoji: "✨", text: "Badge" },
  title: "Hero Title Here",
  subtitle: "Hero subtitle here",
  cta: { text: "Get started", target: { kind: "primary" as const } },
  secondaryCta: { text: "Learn more", target: { kind: "url" as const, url: "https://example.com" } },
  endorsementText: "Trusted widely",
  showcase: { type: "image", src: "https://x/show.jpg", alt: "show" },
};

const contact: PageContact = { primary: "whatsapp", whatsapp: "+8613800138000" };

const render = (layout?: HeroLayout, embedded?: boolean) =>
  renderToStaticMarkup(createElement(Hero, { data, contact, theme: defaultTheme, layout, embedded }));

const LAYOUTS: HeroLayout[] = ["background", "split-right", "split-left", "centered"];

describe("Hero 布局变体", () => {
  it("四种布局均渲染且含标题与主 CTA", () => {
    for (const l of LAYOUTS) {
      const html = render(l);
      expect(html).toContain("<h1");
      expect(html).toContain("Hero Title Here");
      expect(html).toContain("Get started");
    }
  });

  it("embedded 模式下四种布局均不输出 <h1>（防止宿主页面双 H1）", () => {
    for (const l of LAYOUTS) {
      const html = render(l, true);
      expect(html).not.toContain("<h1");
      expect(html).toContain("Hero Title Here");
    }
  });

  it("缺省 = background", () => {
    expect(render()).toBe(render("background"));
  });

  it("非 background 布局与 background 的 HTML 不同", () => {
    const bg = render("background");
    expect(render("split-right")).not.toBe(bg);
    expect(render("split-left")).not.toBe(bg);
    expect(render("centered")).not.toBe(bg);
  });

  it("split-left 与 split-right 不同（列序不同）", () => {
    expect(render("split-left")).not.toBe(render("split-right"));
  });
});
