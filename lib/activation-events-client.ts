"use client";

import type { ActivationEvent } from "./activation-events";

/**
 * 客户端激活阻塞埋点（fire-and-forget）：绝不抛出异常或阻塞交互。
 */
export function trackActivationEvent(
  event: ActivationEvent,
  opts?: { pageId?: string; detail?: string },
): void {
  fetch("/api/activation-events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event,
      pageId: opts?.pageId,
      detail: opts?.detail,
    }),
    keepalive: true,
  }).catch(() => {});
}
