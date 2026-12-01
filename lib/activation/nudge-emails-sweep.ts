import * as Sentry from "@sentry/nextjs";
import { sendActivationNudgeEmail } from "@/lib/email";
import { getFounderContact } from "@/lib/platform-settings";
import {
  isInNudgeWindow,
  resolveNudgeVariant,
  type NudgeVariant,
} from "./nudge-emails";
import {
  listActivationNudgeCandidates,
  markActivationNudgeSent,
} from "./nudge-emails-db";

export interface ActivationNudgeSweepResult {
  scanned: number;
  sent: Record<NudgeVariant, number>;
  failed: number;
}

export async function sweepActivationNudgeEmails(
  now: Date,
): Promise<ActivationNudgeSweepResult> {
  const result: ActivationNudgeSweepResult = {
    scanned: 0,
    sent: {
      unverified_domain: 0,
      ai_failed: 0,
      no_domain: 0,
      default: 0,
    },
    failed: 0,
  };

  const [candidates, founder] = await Promise.all([
    listActivationNudgeCandidates(now),
    getFounderContact().catch(() => ({ email: "" })),
  ]);
  result.scanned = candidates.length;
  const replyTo = founder.email || null;

  for (const c of candidates) {
    try {
      if (!isInNudgeWindow(c.pageCreatedAt, now)) continue;
      const variant = resolveNudgeVariant({
        hasUnverifiedCustomDomain: c.hasUnverifiedCustomDomain,
        hasAiFailed: c.hasAiFailed,
        hasAnyDomain: c.hasAnyDomain,
      });

      const r = await sendActivationNudgeEmail({
        to: c.email,
        name: c.name,
        variant,
        locale: c.locale,
        replyTo,
      });
      if (!("success" in r && r.success)) {
        result.failed++;
        continue;
      }

      await markActivationNudgeSent(c.userId, variant);
      result.sent[variant]++;
    } catch (err) {
      result.failed++;
      console.error(`[activation-nudge] 用户 ${c.userId} 处理失败:`, err);
      Sentry.captureException(err, {
        tags: { job: "activation-nudge-sweep" },
        extra: { userId: c.userId },
      });
    }
  }

  return result;
}
