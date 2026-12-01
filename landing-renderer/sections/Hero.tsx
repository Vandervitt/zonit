// landing-renderer/sections/Hero.tsx
import type { PageContact, HeroSection } from "@/types/schema.draft";
import type { RendererTheme } from "../theme";
import type { HeroLayout } from "../variant";
import { Img } from "../primitives/Img";
import { Media } from "../primitives/Media";
import { Badge } from "../primitives/Badge";
import { Cta } from "../primitives/Cta";
import type { PreviewMode } from "../preview";

interface HeroProps {
  data: HeroSection;
  /** 页面联系方式：CTA 落点的解析依据（渲染器是服务端组件树，用不了 context，故透传）。 */
  contact: PageContact;
  theme: RendererTheme;
  logo?: string;
  layout?: HeroLayout; // 反同质化布局变体；缺省 background（与改造前一致）
  preview?: PreviewMode;   // 预览渲染：不完整 CTA 显示占位而非隐藏
  /** 嵌入到营销画廊等宿主页面时降级标题标签，避免整页出现双 <h1>。 */
  embedded?: boolean;
}

function HeroHeading({ className, children, embedded }: { className: string; children: string; embedded?: boolean }) {
  if (embedded) {
    return <p role="presentation" className={className}>{children}</p>;
  }
  return <h1 className={className}>{children}</h1>;
}

export function Hero({ data, contact, theme, logo, layout = "background", preview, embedded }: HeroProps) {
  if (layout === "centered") return <HeroCentered data={data} contact={contact} theme={theme} logo={logo} preview={preview} embedded={embedded} />;
  if (layout === "split-right" || layout === "split-left")
    return <HeroSplit data={data} contact={contact} theme={theme} logo={logo} preview={preview} embedded={embedded} side={layout === "split-left" ? "left" : "right"} />;
  return <HeroBackground data={data} contact={contact} theme={theme} logo={logo} preview={preview} embedded={embedded} />;
}

/** 原始布局：淡背景图 + 左对齐堆叠，展示图在下（改造前逐字节一致，守零回归）。 */
function HeroBackground({ data, contact, theme, logo, preview, embedded }: { data: HeroSection; contact: PageContact; theme: RendererTheme; logo?: string; preview?: PreviewMode; embedded?: boolean }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white">
      {data.backgroundImage && (
        <Img image={data.backgroundImage} className="absolute inset-0 h-full w-full object-cover opacity-15" />
      )}
      <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-6">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="mb-5 h-10 w-auto" />
        ) : null}
        {data.badge && <Badge badge={data.badge} theme={theme} />}
        <HeroHeading embedded={embedded} className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">
          {data.title}
        </HeroHeading>
        {data.subtitle && <p className="mt-4 max-w-xl text-base text-slate-600 sm:text-lg">{data.subtitle}</p>}
        <div className="mt-7 flex flex-wrap gap-3">
          <Cta cta={data.cta} contact={contact} theme={theme} preview={preview} />
          {data.secondaryCta && <Cta cta={data.secondaryCta} contact={contact} theme={theme} variant="secondary" preview={preview} />}
        </div>
        {data.endorsementText && <p className="mt-4 text-sm text-slate-500">{data.endorsementText}</p>}
        {data.showcase && <Media media={data.showcase} priority className="mt-10 w-full rounded-2xl object-cover shadow-xl" />}
      </div>
    </section>
  );
}

/** 分栏布局：文案一栏 + 展示图一栏；side 决定图在左/右（lg 以上）。 */
function HeroSplit({
  data,
  contact,
  theme,
  logo,
  side,
  preview,
  embedded,
}: {
  data: HeroSection;
  contact: PageContact;
  theme: RendererTheme;
  logo?: string;
  side: "left" | "right";
  preview?: PreviewMode;
  embedded?: boolean;
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:px-6 lg:grid-cols-2">
        <div className={side === "left" ? "lg:order-2" : ""}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" className="mb-5 h-10 w-auto" />
          ) : null}
          {data.badge && <Badge badge={data.badge} theme={theme} />}
          <HeroHeading embedded={embedded} className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">
            {data.title}
          </HeroHeading>
          {data.subtitle && <p className="mt-4 text-base text-slate-600 sm:text-lg">{data.subtitle}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            <Cta cta={data.cta} contact={contact} theme={theme} preview={preview} />
            {data.secondaryCta && <Cta cta={data.secondaryCta} contact={contact} theme={theme} variant="secondary" preview={preview} />}
          </div>
          {data.endorsementText && <p className="mt-4 text-sm text-slate-500">{data.endorsementText}</p>}
        </div>
        {data.showcase && (
          <div className={side === "left" ? "lg:order-1" : ""}>
            <Media media={data.showcase} priority className="w-full rounded-2xl object-cover shadow-xl" />
          </div>
        )}
      </div>
    </section>
  );
}

/** 居中布局：文案居中，展示图在下居中。 */
function HeroCentered({ data, contact, theme, logo, preview, embedded }: { data: HeroSection; contact: PageContact; theme: RendererTheme; logo?: string; preview?: PreviewMode; embedded?: boolean }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white">
      <div className="relative mx-auto max-w-3xl px-5 py-20 text-center sm:px-6">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo} alt="" className="mx-auto mb-5 h-10 w-auto" />
        ) : null}
        {data.badge && <Badge badge={data.badge} theme={theme} />}
        <HeroHeading embedded={embedded} className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">
          {data.title}
        </HeroHeading>
        {data.subtitle && <p className="mx-auto mt-4 max-w-xl text-base text-slate-600 sm:text-lg">{data.subtitle}</p>}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Cta cta={data.cta} contact={contact} theme={theme} preview={preview} />
          {data.secondaryCta && <Cta cta={data.secondaryCta} contact={contact} theme={theme} variant="secondary" preview={preview} />}
        </div>
        {data.endorsementText && <p className="mt-4 text-sm text-slate-500">{data.endorsementText}</p>}
        {data.showcase && (
          <Media media={data.showcase} priority className="mx-auto mt-10 w-full rounded-2xl object-cover shadow-xl" />
        )}
      </div>
    </section>
  );
}
