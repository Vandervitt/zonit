import { describe, it, expect, vi, beforeEach } from "vitest";

const listActivationNudgeCandidates = vi.fn();
const markActivationNudgeSent = vi.fn();
const sendActivationNudgeEmail = vi.fn();
const getFounderContact = vi.fn();

vi.mock("./nudge-emails-db", () => ({
  listActivationNudgeCandidates,
  markActivationNudgeSent,
}));
vi.mock("@/lib/email", () => ({ sendActivationNudgeEmail }));
vi.mock("@/lib/platform-settings", () => ({ getFounderContact }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

const { sweepActivationNudgeEmails } = await import("./nudge-emails-sweep");

const NOW = new Date("2026-11-30T12:00:00Z");
const HOUR = 3_600_000;

const candidate = (over: Partial<Record<string, unknown>> = {}) => ({
  userId: "u1",
  email: "u1@example.com",
  name: "Alex",
  locale: "en",
  pageCreatedAt: new Date(NOW.getTime() - 30 * HOUR),
  hasUnverifiedCustomDomain: false,
  hasAiFailed: false,
  hasAnyDomain: false,
  ...over,
});

beforeEach(() => {
  vi.clearAllMocks();
  markActivationNudgeSent.mockResolvedValue(undefined);
  getFounderContact.mockResolvedValue({ email: "witt@urgizat.com", wechatId: "", wechatQrUrl: "" });
});

describe("sweepActivationNudgeEmails", () => {
  it("按状态选文案分支，发出后才写幂等标记", async () => {
    listActivationNudgeCandidates.mockResolvedValue([
      candidate({ userId: "u1", hasUnverifiedCustomDomain: true, hasAnyDomain: true }),
      candidate({ userId: "u2", hasAiFailed: true }),
      candidate({ userId: "u3" }),
    ]);
    sendActivationNudgeEmail.mockResolvedValue({ success: true, data: {} });

    const r = await sweepActivationNudgeEmails(NOW);

    expect(sendActivationNudgeEmail).toHaveBeenCalledTimes(3);
    expect(markActivationNudgeSent).toHaveBeenCalledWith("u1", "unverified_domain");
    expect(markActivationNudgeSent).toHaveBeenCalledWith("u2", "ai_failed");
    expect(markActivationNudgeSent).toHaveBeenCalledWith("u3", "no_domain");
    expect(r.sent).toEqual({
      unverified_domain: 1,
      ai_failed: 1,
      no_domain: 1,
      default: 0,
    });
    expect(r.failed).toBe(0);
  });

  it("发送失败不写幂等标记，计入 failed", async () => {
    listActivationNudgeCandidates.mockResolvedValue([candidate()]);
    sendActivationNudgeEmail.mockResolvedValue({ error: "send_failed" });

    const r = await sweepActivationNudgeEmails(NOW);

    expect(markActivationNudgeSent).not.toHaveBeenCalled();
    expect(r.failed).toBe(1);
    expect(r.sent.no_domain).toBe(0);
  });

  it("不在 24h~168h 窗口内的候选跳过", async () => {
    listActivationNudgeCandidates.mockResolvedValue([
      candidate({ pageCreatedAt: new Date(NOW.getTime() - 10 * HOUR) }),
    ]);

    const r = await sweepActivationNudgeEmails(NOW);

    expect(sendActivationNudgeEmail).not.toHaveBeenCalled();
    expect(r.scanned).toBe(1);
  });

  it("单条异常不影响其他用户", async () => {
    listActivationNudgeCandidates.mockResolvedValue([
      candidate({ userId: "bad" }),
      candidate({ userId: "good" }),
    ]);
    sendActivationNudgeEmail
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce({ success: true, data: {} });

    const r = await sweepActivationNudgeEmails(NOW);

    expect(r.failed).toBe(1);
    expect(r.sent.no_domain).toBe(1);
  });
});
