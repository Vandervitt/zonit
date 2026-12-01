// 「建页 24h 未发布」自动挽回邮件的纯逻辑：时间窗口 + 文案分支判定。
// 数据查询在 nudge-emails-db.ts，定时调度在 nudge-emails-sweep.ts。

export const ACTIVATION_NUDGE_STAGE = "created_not_published_24h" as const;

export const NUDGE_MIN_HOURS = 24;
/** 只回溯 7 天内建页的用户，避免上线首日给历史沉睡用户批量发信。 */
export const NUDGE_MAX_HOURS = 168;

const HOUR_MS = 3_600_000;

export const NUDGE_VARIANTS = [
  "unverified_domain",
  "ai_failed",
  "no_domain",
  "default",
] as const;

export type NudgeVariant = (typeof NUDGE_VARIANTS)[number];

export interface NudgeVariantInput {
  hasUnverifiedCustomDomain: boolean;
  hasAiFailed: boolean;
  hasAnyDomain: boolean;
}

/** 根据用户停滞前的动作选择最贴合的挽回文案分支。 */
export function resolveNudgeVariant(input: NudgeVariantInput): NudgeVariant {
  if (input.hasUnverifiedCustomDomain) return "unverified_domain";
  if (input.hasAiFailed) return "ai_failed";
  if (!input.hasAnyDomain) return "no_domain";
  return "default";
}

export function isInNudgeWindow(pageCreatedAt: Date, now: Date): boolean {
  const elapsedHours = (now.getTime() - pageCreatedAt.getTime()) / HOUR_MS;
  return elapsedHours >= NUDGE_MIN_HOURS && elapsedHours <= NUDGE_MAX_HOURS;
}
