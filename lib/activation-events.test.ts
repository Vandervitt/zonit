import { describe, it, expect, vi, beforeEach } from "vitest";

const { queryMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  default: { query: queryMock },
}));

import { recordActivationEvent } from "./activation-events";

describe("recordActivationEvent", () => {
  beforeEach(() => {
    queryMock.mockReset();
    queryMock.mockResolvedValue({ rows: [] });
  });

  it("高频事件（editor_opened / editor_saved）走 10 分钟去重 INSERT", async () => {
    await recordActivationEvent({ userId: "u1", event: "editor_opened", pageId: "p1" });
    expect(queryMock).toHaveBeenCalledTimes(1);
    const [sql, params] = queryMock.mock.calls[0];
    expect(sql).toContain("NOT EXISTS");
    expect(sql).toContain("10 minutes");
    expect(params).toEqual(["u1", "editor_opened", "p1", null]);
  });

  it("非去重事件直接 INSERT 并截断 detail 至 200 字符", async () => {
    const longDetail = "x".repeat(260);
    await recordActivationEvent({
      userId: "u1",
      event: "publish_blocked",
      pageId: "p1",
      detail: `  ${longDetail}  `,
    });
    expect(queryMock).toHaveBeenCalledTimes(1);
    const [sql, params] = queryMock.mock.calls[0];
    expect(sql).not.toContain("NOT EXISTS");
    expect(params[0]).toBe("u1");
    expect(params[1]).toBe("publish_blocked");
    expect(params[2]).toBe("p1");
    expect(params[3]).toHaveLength(200);
  });

  it("数据库异常时静默记录错误、永不抛错", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    queryMock.mockRejectedValueOnce(new Error("db down"));
    await expect(
      recordActivationEvent({ userId: "u1", event: "domain_add_started" }),
    ).resolves.toBeUndefined();
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });
});
