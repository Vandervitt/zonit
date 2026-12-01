import type { BeforeSendEvent } from "@vercel/analytics/next";

// 运营者自己的访问（后台、超管、编辑器预览）会被 Web Analytics 按天重复计为访客，
// 污染营销站漏斗口径，故在上报前丢弃。
const OPERATOR_PREFIXES = ["/admin", "/super-admin", "/preview"];

const SITE_HOSTNAME = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_APP_URL || "https://urgizat.com").hostname.toLowerCase();
  } catch {
    return "urgizat.com";
  }
})();

export function isOperatorPath(pathname: string): boolean {
  return OPERATOR_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/** 仅平台自身域名（主域、子域、本地、Vercel 部署域）允许加载平台级分析脚本，租户域名彻底隔离。 */
export function isPlatformHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().split(":")[0];
  if (!host) return false;
  if (host === "localhost" || host === "127.0.0.1") return true;
  if (host === "vercel.app" || host.endsWith(".vercel.app")) return true;
  return host === SITE_HOSTNAME || host.endsWith(`.${SITE_HOSTNAME}`);
}

export function webAnalyticsBeforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  let parsed: URL;
  try {
    parsed = new URL(event.url);
  } catch {
    return event;
  }
  if (!isPlatformHostname(parsed.hostname)) return null;
  return isOperatorPath(parsed.pathname) ? null : event;
}
