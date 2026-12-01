// 激活链路上的关键阻塞点埋点：打开编辑器、保存、点击发布、发布受阻、开始添加域名。
// 全部 best-effort：写入失败仅打日志，绝不阻塞主链路。
import pool from "@/lib/db";

export const ACTIVATION_EVENTS = [
  "editor_opened",
  "editor_saved",
  "publish_clicked",
  "publish_blocked",
  "domain_add_started",
] as const;

export type ActivationEvent = (typeof ACTIVATION_EVENTS)[number];

/** 高频事件 10 分钟去重，避免自动保存或刷新编辑器刷爆时间线。 */
const DEDUPED_EVENTS = new Set<ActivationEvent>(["editor_opened", "editor_saved"]);
const MAX_DETAIL_LEN = 200;
const MAX_PAGE_ID_LEN = 64;

const trimCap = (v: string | null | undefined, max: number): string | null => {
  if (typeof v !== "string") return null;
  const s = v.trim();
  return s ? s.slice(0, max) : null;
};

export interface RecordActivationEventInput {
  userId: string;
  event: ActivationEvent;
  pageId?: string | null;
  detail?: string | null;
}

export async function recordActivationEvent({
  userId,
  event,
  pageId = null,
  detail = null,
}: RecordActivationEventInput): Promise<void> {
  const cleanPageId = trimCap(pageId, MAX_PAGE_ID_LEN);
  const cleanDetail = trimCap(detail, MAX_DETAIL_LEN);
  try {
    if (DEDUPED_EVENTS.has(event)) {
      await pool.query(
        `INSERT INTO activation_events (user_id, event, page_id, detail)
         SELECT $1, $2, $3, $4
         WHERE NOT EXISTS (
           SELECT 1 FROM activation_events
            WHERE user_id = $1
              AND event = $2
              AND page_id IS NOT DISTINCT FROM $3
              AND created_at > NOW() - INTERVAL '10 minutes'
         )`,
        [userId, event, cleanPageId, cleanDetail],
      );
      return;
    }

    await pool.query(
      `INSERT INTO activation_events (user_id, event, page_id, detail)
       VALUES ($1, $2, $3, $4)`,
      [userId, event, cleanPageId, cleanDetail],
    );
  } catch (err) {
    console.error(`activation event ${event} failed:`, err);
  }
}
