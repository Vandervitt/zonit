import { describe, it, expect } from "vitest";
import { isInNudgeWindow, resolveNudgeVariant } from "./nudge-emails";

const NOW = new Date("2026-11-30T12:00:00Z");
const hoursAgo = (h: number) => new Date(NOW.getTime() - h * 3_600_000);

describe("resolveNudgeVariant", () => {
  it("优先识别未验证自有域名（卡在 DNS）", () => {
    expect(
      resolveNudgeVariant({
        hasUnverifiedCustomDomain: true,
        hasAiFailed: true,
        hasAnyDomain: true,
      }),
    ).toBe("unverified_domain");
  });

  it("其次识别经历过 AI 一键成页失败", () => {
    expect(
      resolveNudgeVariant({
        hasUnverifiedCustomDomain: false,
        hasAiFailed: true,
        hasAnyDomain: false,
      }),
    ).toBe("ai_failed");
  });

  it("未绑域名也未领子域 → no_domain", () => {
    expect(
      resolveNudgeVariant({
        hasUnverifiedCustomDomain: false,
        hasAiFailed: false,
        hasAnyDomain: false,
      }),
    ).toBe("no_domain");
  });

  it("其余情况走 default", () => {
    expect(
      resolveNudgeVariant({
        hasUnverifiedCustomDomain: false,
        hasAiFailed: false,
        hasAnyDomain: true,
      }),
    ).toBe("default");
  });
});

describe("isInNudgeWindow", () => {
  it("仅命中建页后 24h ~ 168h 窗口", () => {
    expect(isInNudgeWindow(hoursAgo(23.9), NOW)).toBe(false);
    expect(isInNudgeWindow(hoursAgo(24), NOW)).toBe(true);
    expect(isInNudgeWindow(hoursAgo(48), NOW)).toBe(true);
    expect(isInNudgeWindow(hoursAgo(168), NOW)).toBe(true);
    expect(isInNudgeWindow(hoursAgo(168.1), NOW)).toBe(false);
  });
});
