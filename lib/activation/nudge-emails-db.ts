import pool from "@/lib/db";
import {
  ACTIVATION_NUDGE_STAGE,
  NUDGE_MAX_HOURS,
  NUDGE_MIN_HOURS,
  type NudgeVariant,
} from "./nudge-emails";

const HOUR_MS = 3_600_000;

export interface ActivationNudgeCandidate {
  userId: string;
  email: string;
  name: string | null;
  locale: string | null;
  pageCreatedAt: Date;
  hasUnverifiedCustomDomain: boolean;
  hasAiFailed: boolean;
  hasAnyDomain: boolean;
}

/**
 * 查询「首次建页满 24h（且不超过 7 天）仍未发布、且未发过该阶段挽回信」的真实用户。
 * 排除：已禁用账号、内部号、超管、已有 page_published 里程碑或已有已发布页面的用户。
 */
export async function listActivationNudgeCandidates(
  now: Date,
): Promise<ActivationNudgeCandidate[]> {
  const minCreated = new Date(now.getTime() - NUDGE_MAX_HOURS * HOUR_MS);
  const maxCreated = new Date(now.getTime() - NUDGE_MIN_HOURS * HOUR_MS);

  const res = await pool.query(
    `SELECT u.id AS user_id,
            u.email,
            u.name,
            u.locale,
            pc.created_at AS page_created_at,
            EXISTS (
              SELECT 1 FROM domains d
               WHERE d.user_id = u.id
                 AND d.is_platform_subdomain = false
                 AND d.verified = false
            ) AS has_unverified_custom_domain,
            EXISTS (
              SELECT 1 FROM landing_page_ai_jobs j
               WHERE j.user_id = u.id
                 AND j.status = 'failed'
            ) AS has_ai_failed,
            EXISTS (
              SELECT 1 FROM domains d WHERE d.user_id = u.id
            ) AS has_any_domain
       FROM users u
       JOIN platform_milestones pc
         ON pc.user_id = u.id AND pc.event = 'page_created'
      WHERE u.disabled_at IS NULL
        AND u.is_internal = false
        AND u.role <> 'SUPER_ADMIN'
        AND pc.created_at >= $1
        AND pc.created_at <= $2
        AND NOT EXISTS (
          SELECT 1 FROM platform_milestones pp
           WHERE pp.user_id = u.id AND pp.event = 'page_published'
        )
        AND NOT EXISTS (
          SELECT 1 FROM landing_pages lp
           WHERE lp.user_id = u.id AND lp.status = 'published'
        )
        AND NOT EXISTS (
          SELECT 1 FROM activation_nudge_emails ne
           WHERE ne.user_id = u.id AND ne.stage = $3
        )`,
    [minCreated, maxCreated, ACTIVATION_NUDGE_STAGE],
  );

  return res.rows.map((r) => ({
    userId: r.user_id,
    email: r.email,
    name: r.name,
    locale: r.locale,
    pageCreatedAt: new Date(r.page_created_at),
    hasUnverifiedCustomDomain: Boolean(r.has_unverified_custom_domain),
    hasAiFailed: Boolean(r.has_ai_failed),
    hasAnyDomain: Boolean(r.has_any_domain),
  }));
}

export async function markActivationNudgeSent(
  userId: string,
  variant: NudgeVariant,
): Promise<void> {
  await pool.query(
    `INSERT INTO activation_nudge_emails (user_id, stage, variant)
     VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    [userId, ACTIVATION_NUDGE_STAGE, variant],
  );
}
