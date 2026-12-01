"use client";

import { useSyncExternalStore } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { isPlatformHostname, webAnalyticsBeforeSend } from "@/lib/analytics/web-analytics-filter";

const subscribe = () => () => {};
const getClientSnapshot = () => isPlatformHostname(window.location.hostname);
const getServerSnapshot = () => false;

// beforeSend 是函数，不能从服务端根布局直接传给客户端组件，故在此包一层；
// 同时按 hostname 门控：租户自有域与试用子域不加载平台级 Vercel Telemetry，避免跨租户污染与合规请求。
export function WebAnalytics() {
  const enabled = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  if (!enabled) return null;

  return (
    <>
      <Analytics beforeSend={webAnalyticsBeforeSend} />
      <SpeedInsights />
    </>
  );
}
