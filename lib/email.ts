import { Resend } from 'resend';
import { BRAND } from '@/lib/theme/brand';
import { PLANS, planEntitlementLines, planPriceLabel, type PlanId } from '@/lib/plans';
import { getUsdToCnyRate } from '@/lib/pricing/fx-server';
import { fillCounts } from '@/lib/templates/stats';
import { Routes } from '@/lib/constants';
import { getEmailDictionary } from '@/lib/i18n/emails';
import type { NudgeVariant } from '@/lib/activation/nudge-emails';

const resend = process.env.RESEND_API_KEY 
  ? new Resend(process.env.RESEND_API_KEY) 
  : null;

const FROM_EMAIL = process.env.EMAIL_FROM || 'Urgizat <onboarding@resend.dev>';

/** HTML 转义：邮件正文插入不可信内容（如公开留资字段）前必须转义，防 HTML 注入。 */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** 邀请链接有效期的人类可读描述：≥24h 且整天时按天说，否则按小时。 */
export function formatLinkValidity(
  expiresAt: Date,
  now: Date = new Date(),
  locale?: string | null,
): string {
  const t = getEmailDictionary(locale).invitation;
  const hours = Math.max(1, Math.round((expiresAt.getTime() - now.getTime()) / 3_600_000));
  if (hours >= 24 && hours % 24 === 0) return t.days(hours / 24);
  return t.hours(hours);
}

/**
 * 邀请邮件。**刻意保持中文**，不接 locale：
 * 由超管在后台手动发出，收件人此刻还没有账号（没有 users.locale 可查），
 * 而发起人是中文用户。真要做多语言，得先给邀请记录加一列语言，
 * 那是另一件事——不是这里漏了。
 */
export async function sendInvitationEmail({
  to,
  token,
  plan = "pro",
  days = 15,
  expiresAt,
}: {
  to: string;
  token: string;
  plan?: PlanId | string;
  days?: number;
  /** 邀请链接失效时刻；邮件里的有效期文案由它渲染，不再写死。 */
  expiresAt: Date;
}) {
  if (!resend) {
    console.error('RESEND_API_KEY is not configured');
    return { error: 'Email service not configured' };
  }

  const inviteUrl = `${process.env.NEXTAUTH_URL}/register?token=${token}`;
  const planId = plan as PlanId;
  const planCfg = PLANS[planId];
  const planLabel = planCfg?.label ?? String(plan);
  const validity = formatLinkValidity(expiresAt);
  // 邀请邮件是中文面：美元价旁附人民币参考换算，收件人才有价格体感。
  const priceNote = planCfg && planCfg.priceAmount > 0
    ? `这档平时 ${planPriceLabel(planCfg, "zh", await getUsdToCnyRate())}`
    : "";

  // 权益清单从 PLANS 派生，套餐配置一改邮件自动跟着变（见 planEntitlementLines）。
  const entitlements = planCfg
    ? planEntitlementLines(planId, "zh")
        .map(
          (e) => `<tr>
            <td style="padding:5px 12px 5px 0;color:#555;">${escapeHtml(e.label)}</td>
            <td style="padding:5px 0;color:#111;font-weight:bold;text-align:right;white-space:nowrap;">${e.value ? escapeHtml(e.value) : "✓"}</td>
          </tr>`,
        )
        .join("")
    : "";

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `送你 ${days} 天 Urgizat ${planLabel}：一个下午做出能跑广告的获客落地页`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:10px;">
          <h2 style="color:#111;margin:0 0 12px;">一个下午，把你的获客落地页跑起来</h2>
          <p style="color:#555;margin:0 0 22px;line-height:1.75;">
            做海外获客，最拖后腿的常常不是投放，是那张落地页——找外包几千起步、来回等一周，
            改个标题还得再排一次期。<strong style="color:#111;">Urgizat 就是来终结这件事的。</strong>
          </p>

          <p style="color:#111;margin:0 0 10px;font-weight:bold;">三步，页面就能开始收线索</p>
          <div style="background:#f7f9fc;padding:18px 20px;border-radius:8px;margin:0 0 22px;line-height:1.75;">
            <p style="margin:0 0 14px;color:#111;">
              <strong>① 选模板，让 AI 把整页写成你的</strong><br />
              <span style="color:#555;">${fillCounts("{templates} 套行业获客模板")}挑一套做骨架，填一段业务介绍，AI 顺着这套模板把标题、卖点、CTA 全部改写成你的内容，再到可视化编辑器里换字换图。全程不碰一行代码。</span>
            </p>
            <p style="margin:0 0 14px;color:#111;">
              <strong>② 发布到你自己的品牌域名</strong><br />
              <span style="color:#555;">平台直接算好你要加的那一条 DNS 记录，复制到域名商粘贴即可，HTTPS 证书自动签发、自动续期。自有域名投放过审更顺，客户看到的是你的品牌，而不是一眼就认出的第三方工具链接。</span>
            </p>
            <p style="margin:0;color:#111;">
              <strong>③ 线索接得住，广告费算得清</strong><br />
              <span style="color:#555;">WhatsApp 一键开聊、表单留资，线索自动归集到后台；像素、UTM 与服务端回传（CAPI）全都内置，填个凭据就能开，不用自己搭服务器。钱花在哪、换回了什么，一目了然。</span>
            </p>
          </div>

          <p style="color:#111;margin:0 0 4px;font-weight:bold;">
            这份邀请直接为你开通 ${escapeHtml(planLabel)}，整整 ${days} 天${priceNote ? `<span style="color:#888;font-weight:normal;font-size:13px;">（${escapeHtml(priceNote)}）</span>` : ""}
          </p>
          <p style="color:#888;font-size:13px;margin:0 0 12px;">以下是你这份邀请实际解锁的功能：</p>
          <table style="width:100%;border-collapse:collapse;font-size:14px;margin:0 0 8px;">${entitlements}</table>
          <p style="color:#888;font-size:13px;margin:0 0 24px;">权益从你完成注册那天才开始计时，不点开就不会白白流走。</p>

          <a href="${inviteUrl}" style="display:inline-block;background:${BRAND};color:#fff;padding:13px 26px;text-decoration:none;border-radius:5px;font-weight:bold;">接受邀请，开始搭页</a>

          <p style="font-size:13px;color:#888;margin-top:28px;line-height:1.7;">
            此邀请链接 ${validity}内有效，需用本邮箱（${escapeHtml(to)}）注册。<br />
            有任何问题，直接回复这封邮件就能找到我。<br />
            如果你没有申请过这份邀请，忽略即可。
          </p>
        </div>
      `,
    });

    if (error) {
      console.error('Failed to send invitation email:', error);
      return { error };
    }
    return { success: true, data };
  } catch (error) {
    console.error('Failed to send invitation email:', error);
    return { error };
  }
}

export async function sendOtpEmail({
  to, code, locale,
}: {
  to: string;
  code: string;
  /** 收件人语言（users.locale）。注册流里此人可能还不存在，缺省即默认语言。 */
  locale?: string | null;
}) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  const t = getEmailDictionary(locale).otp;
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: t.subject(code),
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:10px;">
          <h2 style="color:#111;margin:0 0 8px;">${t.heading}</h2>
          <p style="color:#555;margin:0 0 20px;">${t.intro}</p>
          <div style="background:#f7f9fc;padding:20px;border-radius:8px;text-align:center;margin:0 0 20px;">
            <span style="font-size:32px;font-weight:bold;letter-spacing:8px;color:${BRAND};">${escapeHtml(code)}</span>
          </div>
          <p style="font-size:13px;color:#888;margin:0;">${t.ignore}</p>
        </div>`,
    });
    // Resend SDK 不抛错，API 层错误经 error 字段返回：显式暴露，避免静默失败。
    if (error) { console.error("Failed to send OTP email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send OTP email:", error);
    return { error };
  }
}

export async function sendWelcomeEmail({
  to, name, appUrl, locale,
}: {
  to: string;
  name?: string | null;
  appUrl: string;
  locale?: string | null;
}) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  const t = getEmailDictionary(locale).welcome;
  const greeting = name ? escapeHtml(name) : t.fallbackGreeting;
  const startUrl = `${appUrl}/admin/landing-pages`;
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: t.subject,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:10px;">
          <h2 style="color:#111;margin:0 0 8px;">${t.heading(greeting)}</h2>
          <p style="color:#555;margin:0 0 20px;">${t.intro}</p>
          <div style="background:#f7f9fc;padding:16px 18px;border-radius:8px;margin:0 0 20px;">
            ${t.steps
              .map(([label, desc], i) => `<p style="margin:0 0 ${i === t.steps.length - 1 ? "0" : "10px"};color:#111;"><strong>${label}</strong> —— ${desc}</p>`)
              .join("")}
          </div>
          <a href="${startUrl}" style="display:inline-block;background:${BRAND};color:#fff;padding:12px 24px;text-decoration:none;border-radius:5px;font-weight:bold;">${t.cta}</a>
          <p style="font-size:13px;color:#888;margin-top:28px;">${t.help}</p>
        </div>`,
    });
    // Resend SDK 不抛错，API 层错误经 error 字段返回：显式暴露，避免静默失败。
    if (error) { console.error("Failed to send welcome email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send welcome email:", error);
    return { error };
  }
}

/**
 * 用户反馈通知。**刻意保持中文**，不接 locale：收件人是创始人自己，不是客户。
 */
export async function sendFeedbackNotificationEmail({
  to, source, message, meta, dashboardUrl,
}: {
  to: string;
  source: string;
  message: string;
  meta: Record<string, string | undefined>;
  dashboardUrl: string;
}) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  const rows = Object.entries(meta)
    .filter(([, v]) => typeof v === "string" && v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666;">${escapeHtml(k)}</td><td style="padding:4px 0;color:#111;">${escapeHtml(String(v))}</td></tr>`)
    .join("");
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: `💬 新用户反馈 · ${escapeHtml(source)}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #eee;border-radius:10px;">
          <h2 style="color:#111;margin:0 0 12px;">收到一条用户反馈</h2>
          <div style="background:#f4f4f4;padding:15px;border-radius:5px;margin:0 0 16px;color:#111;white-space:pre-wrap;">${escapeHtml(message)}</div>
          <table style="border-collapse:collapse;font-size:13px;">${rows}</table>
          <p style="margin-top:24px;"><a href="${dashboardUrl}" style="display:inline-block;background:${BRAND};color:#fff;padding:10px 20px;text-decoration:none;border-radius:5px;">在超管收件箱查看</a></p>
        </div>`,
    });
    if (error) { console.error("Failed to send feedback notification email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send feedback notification email:", error);
    return { error };
  }
}

/** 建号来源。中文标签只在本文件落地——lib/ 其余位置不放 UI 文案（见漏译守卫）。 */
export type SignupSource = "email_otp" | "google";

const SIGNUP_SOURCE_LABEL: Record<SignupSource, string> = {
  email_otp: "邮箱验证码",
  google: "Google 登录",
};

/**
 * 新用户注册通知（发给超管）。**刻意保持中文**：收件人是平台运营方，不是客户。
 */
export async function sendSignupNotificationEmail({
  to, email, name, source, plan, signedUpAt, dashboardUrl,
}: {
  to: string[];
  email: string;
  name?: string | null;
  source: SignupSource;
  plan?: string | null;
  signedUpAt?: Date;
  dashboardUrl: string;
}) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  if (to.length === 0) { return { error: "no_recipient" }; }
  const meta: Record<string, string> = {
    邮箱: email,
    昵称: name || "—",
    注册方式: SIGNUP_SOURCE_LABEL[source] ?? source,
    赠送档: plan || "—",
    注册时间: (signedUpAt ?? new Date()).toISOString(),
  };
  const rows = Object.entries(meta)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666;">${escapeHtml(k)}</td><td style="padding:4px 0;color:#111;">${escapeHtml(v)}</td></tr>`)
    .join("");
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `🎉 新用户注册 · ${escapeHtml(email)}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #eee;border-radius:10px;">
          <h2 style="color:#111;margin:0 0 12px;">有新用户注册</h2>
          <table style="border-collapse:collapse;font-size:13px;">${rows}</table>
          <p style="margin-top:24px;"><a href="${dashboardUrl}" style="display:inline-block;background:${BRAND};color:#fff;padding:10px 20px;text-decoration:none;border-radius:5px;">在超管后台查看</a></p>
        </div>`,
    });
    if (error) { console.error("Failed to send signup notification email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send signup notification email:", error);
    return { error };
  }
}

export interface DigestEmailPage {
  name: string;
  views: number;
  ctaClicks: number;
  leads: number;
  viewsTrend: string;
  ctaTrend: string;
  leadsTrend: string;
}

export async function sendWeeklyDigestEmail({
  to, pages, dashboardUrl, settingsUrl, locale,
}: {
  to: string;
  pages: DigestEmailPage[];
  dashboardUrl: string;
  settingsUrl: string;
  locale?: string | null;
}) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  const t = getEmailDictionary(locale).weeklyDigest;
  const totalLeads = pages.reduce((n, p) => n + p.leads, 0);
  const rows = pages
    .map(
      (p) => `<tr>
        <td style="padding:8px 12px 8px 0;color:#111;border-bottom:1px solid #f0f0f0;">${escapeHtml(p.name)}</td>
        <td style="padding:8px 12px;color:#111;text-align:right;border-bottom:1px solid #f0f0f0;">${p.views} <span style="color:#999;font-size:12px;">${escapeHtml(p.viewsTrend)}</span></td>
        <td style="padding:8px 12px;color:#111;text-align:right;border-bottom:1px solid #f0f0f0;">${p.ctaClicks} <span style="color:#999;font-size:12px;">${escapeHtml(p.ctaTrend)}</span></td>
        <td style="padding:8px 0 8px 12px;color:#111;text-align:right;border-bottom:1px solid #f0f0f0;"><strong>${p.leads}</strong> <span style="color:#999;font-size:12px;">${escapeHtml(p.leadsTrend)}</span></td>
      </tr>`,
    )
    .join("");
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: t.subject(totalLeads),
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:10px;">
          <h2 style="color:#111;margin:0 0 4px;">${t.heading}</h2>
          <p style="color:#666;margin:0 0 20px;">${t.intro}</p>
          <table style="border-collapse:collapse;width:100%;font-size:14px;">
            <tr>
              <th style="padding:0 12px 8px 0;color:#666;text-align:left;font-weight:normal;">${t.columns.page}</th>
              <th style="padding:0 12px 8px;color:#666;text-align:right;font-weight:normal;">${t.columns.views}</th>
              <th style="padding:0 12px 8px;color:#666;text-align:right;font-weight:normal;">${t.columns.clicks}</th>
              <th style="padding:0 0 8px 12px;color:#666;text-align:right;font-weight:normal;">${t.columns.leads}</th>
            </tr>
            ${rows}
          </table>
          <p style="margin-top:24px;"><a href="${dashboardUrl}" style="display:inline-block;background:${BRAND};color:#fff;padding:10px 20px;text-decoration:none;border-radius:5px;">${t.cta}</a></p>
          <p style="font-size:12px;color:#999;margin-top:24px;">${t.unsubscribePrefix}<a href="${settingsUrl}" style="color:#999;">${t.unsubscribeLink}</a>${t.unsubscribeSuffix}</p>
        </div>`,
    });
    // Resend SDK 不抛错，API 层错误经 error 字段返回：显式暴露，避免静默失败。
    if (error) { console.error("Failed to send weekly digest email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send weekly digest email:", error);
    return { error };
  }
}

export interface NudgeEmailLead {
  pageName: string;
  contact: string;
  waitedHours: number;
}

/**
 * 未读线索提醒：静置超 48h 且从未打开过的线索，每条只提醒一次（由 nudged_at 保证）。
 * 语气克制——这是提醒不是催促，且必须给关闭入口，否则提醒会变骚扰。
 */
export async function sendLeadNudgeEmail({
  to, leads, totalCount, dashboardUrl, settingsUrl, locale,
}: {
  to: string;
  leads: NudgeEmailLead[];
  totalCount: number;
  dashboardUrl: string;
  settingsUrl: string;
  locale?: string | null;
}) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  const t = getEmailDictionary(locale).leadNudge;
  const rows = leads
    .map(
      (l) => `<tr>
        <td style="padding:8px 12px 8px 0;color:#111;border-bottom:1px solid #f0f0f0;">${escapeHtml(l.contact)}</td>
        <td style="padding:8px 12px;color:#666;border-bottom:1px solid #f0f0f0;">${escapeHtml(l.pageName)}</td>
        <td style="padding:8px 0 8px 12px;color:#111;text-align:right;border-bottom:1px solid #f0f0f0;">${t.waited(l.waitedHours)}</td>
      </tr>`,
    )
    .join("");
  const more = totalCount > leads.length ? `<p style="color:#666;font-size:13px;margin:12px 0 0;">${t.more(totalCount - leads.length)}</p>` : "";
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: t.subject(totalCount),
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:10px;">
          <h2 style="color:#111;margin:0 0 4px;">${t.heading}</h2>
          <p style="color:#666;margin:0 0 20px;">${t.intro}</p>
          <table style="border-collapse:collapse;width:100%;font-size:14px;">${rows}</table>
          ${more}
          <p style="margin-top:24px;"><a href="${dashboardUrl}" style="display:inline-block;background:${BRAND};color:#fff;padding:10px 20px;text-decoration:none;border-radius:5px;">${t.cta}</a></p>
          <p style="font-size:12px;color:#999;margin-top:24px;">${t.onceOnly}<a href="${settingsUrl}" style="color:#999;">${t.unsubscribeLink}</a>${t.unsubscribeSuffix}</p>
        </div>`,
    });
    if (error) { console.error("Failed to send lead nudge email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send lead nudge email:", error);
    return { error };
  }
}

/**
 * 发布配额超额通知。三个阶段各一封：起算、到期前、已执行。
 * 邮件是第二条通道 —— 平台只知道是否交给 Resend，不知道客户是否收到，
 * 故后台横幅才是主通道，这里只做补充触达。
 */
export async function sendPublishQuotaEmail(
  to: string,
  params: {
    stage: "start" | "remind" | "enforced";
    published: number;
    limit: number;
    planLabel: string;
    daysLeft: number;
    unpublishedCount?: number;
    appUrl: string;
    locale?: string | null;
  },
) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  const { stage, published, limit, planLabel, daysLeft, unpublishedCount = 0, appUrl, locale } = params;
  const t = getEmailDictionary(locale).publishQuota;
  const pagesUrl = `${appUrl}${Routes.LandingPages}`;
  const billingUrl = `${appUrl}${Routes.Billing}`;

  const subject =
    stage === "enforced"
      ? t.subjectDone(unpublishedCount)
      : stage === "remind"
        ? t.subjectCountdown(daysLeft)
        : t.subjectOver(planLabel);

  const body =
    stage === "enforced"
      ? `<p style="color:#666;margin:0 0 20px;">${t.bodyDone(unpublishedCount, published)}<br/><strong>${t.bodyDoneSafe}</strong>${t.bodyDoneSafeSuffix}</p>`
      : `<p style="color:#666;margin:0 0 20px;">${t.bodyCountdown(published, planLabel, limit, daysLeft)}</p>`;

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:10px;">
          <h2 style="color:#111;margin:0 0 4px;">${escapeHtml(subject)}</h2>
          ${body}
          <p style="margin-top:24px;">
            <a href="${billingUrl}" style="display:inline-block;background:${BRAND};color:#fff;padding:10px 20px;text-decoration:none;border-radius:5px;">${t.ctaUpgrade}</a>
            <a href="${pagesUrl}" style="display:inline-block;margin-left:8px;color:${BRAND};padding:10px 0;text-decoration:none;">${t.ctaPages}</a>
          </p>
        </div>`,
    });
    if (error) { console.error("Failed to send publish quota email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send publish quota email:", error);
    return { error };
  }
}

/**
 * 试用 / 赠送到期序列：到期前 3 天、到期当天、到期次日挽回，各一封。
 *
 * 刻意不带用户成绩数据（已发布页数、线索数）：多两个聚合查询，
 * 而这三封的作用是提醒与召回，不是汇报。
 *
 * 超额用户不会走到 expiry_day / win_back —— 那两封由 sendPublishQuotaEmail
 * 的序列承担，它讲得更具体（几张页、还剩几天、哪几张会下线）。
 */
export async function sendTrialEmail(
  to: string,
  params: {
    stage: "t_minus_3" | "expiry_day" | "win_back";
    /** 即将/已经失效的赠送档（如 Pro）。 */
    grantedPlanLabel: string;
    /** 回落到的付费档（当前恒为 Free）。 */
    fallbackPlanLabel: string;
    daysLeft: number;
    appUrl: string;
    locale?: string | null;
  },
) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  const { stage, grantedPlanLabel, fallbackPlanLabel, daysLeft, appUrl, locale } = params;
  const t = getEmailDictionary(locale).trial;
  const billingUrl = `${appUrl}${Routes.Billing}`;
  const pagesUrl = `${appUrl}${Routes.LandingPages}`;

  const granted = escapeHtml(grantedPlanLabel);
  const fallback = escapeHtml(fallbackPlanLabel);

  const subject =
    stage === "t_minus_3"
      ? t.subjectCountdown(daysLeft, grantedPlanLabel)
      : stage === "expiry_day"
        ? t.subjectExpired(grantedPlanLabel)
        : t.subjectWinBack(grantedPlanLabel);

  const body =
    stage === "t_minus_3"
      ? `<p style="color:#666;margin:0 0 20px;">${t.bodyCountdown(granted, daysLeft, fallback)}</p>`
      : stage === "expiry_day"
        ? `<p style="color:#666;margin:0 0 20px;">${t.bodyExpired(granted, fallback)}</p>`
        : `<p style="color:#666;margin:0 0 20px;">${t.bodyWinBack(granted, fallback)}</p>`;

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:10px;">
          <h2 style="color:#111;margin:0 0 4px;">${escapeHtml(subject)}</h2>
          ${body}
          <p style="margin-top:24px;">
            <a href="${billingUrl}" style="display:inline-block;background:${BRAND};color:#fff;padding:10px 20px;text-decoration:none;border-radius:5px;">${t.ctaBilling}</a>
            <a href="${pagesUrl}" style="display:inline-block;margin-left:8px;color:${BRAND};padding:10px 0;text-decoration:none;">${t.ctaPages}</a>
          </p>
        </div>`,
    });
    if (error) { console.error("Failed to send trial email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send trial email:", error);
    return { error };
  }
}

export async function sendLeadNotificationEmail({
  to, pageName, fields, dashboardUrl, locale,
}: {
  to: string;
  pageName: string;
  fields: Record<string, unknown>;
  dashboardUrl: string;
  locale?: string | null;
}) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  const t = getEmailDictionary(locale).leadNotification;
  const rows = Object.entries(fields)
    .filter(([, v]) => typeof v === "string" && v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666;">${escapeHtml(k)}</td><td style="padding:4px 0;color:#111;">${escapeHtml(String(v))}</td></tr>`)
    .join("");
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: t.subject(pageName),
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #eee;border-radius:10px;">
          <h2 style="color:#111;margin:0 0 4px;">${t.heading}</h2>
          <p style="color:#666;margin:0 0 16px;">${t.fromPage}<strong>${escapeHtml(pageName)}</strong></p>
          <table style="border-collapse:collapse;font-size:14px;">${rows || '<tr><td style="color:#999;">${t.noFields}</td></tr>'}</table>
          <p style="margin-top:24px;"><a href="${dashboardUrl}" style="display:inline-block;background:${BRAND};color:#fff;padding:10px 20px;text-decoration:none;border-radius:5px;">${t.cta}</a></p>
          <p style="font-size:12px;color:#999;margin-top:24px;">${t.unsubscribe}</p>
        </div>`,
    });
    // 结果会回写成线索的「邮件送达」状态给客户看：拒发必须记成 failed，不能算 sent。
    if (error) { console.error("Failed to send lead notification email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send lead notification email:", error);
    return { error };
  }
}

/**
 * 超管给单个用户发的一对一邮件。**纯文本、无模板、无链接追踪**：
 * 这类信要读起来像创始人亲手写的，而 HTML 营销模板恰恰是收件人和过滤器最先识别的特征。
 * 回复直接进 replyTo（创始人邮箱），不落在 noreply 发件地址上。
 */
export async function sendAdminDirectEmail({
  to, subject, text, replyTo,
}: {
  to: string;
  subject: string;
  text: string;
  replyTo: string | null;
}) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject,
      text,
      ...(replyTo ? { replyTo } : {}),
    });
    if (error) { console.error("Failed to send admin direct email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send admin direct email:", error);
    return { error };
  }
}

/**
 * 激活挽回邮件（如：建页 24h 未发布）。
 * 与超管一对一邮件同口径：纯文本、无链接追踪、创始人 Witt 署名、replyTo 直达创始人邮箱。
 */
export async function sendActivationNudgeEmail({
  to,
  name,
  variant,
  locale,
  replyTo,
}: {
  to: string;
  name?: string | null;
  variant: NudgeVariant;
  locale?: string | null;
  replyTo: string | null;
}) {
  if (!resend) { console.error("RESEND_API_KEY is not configured"); return { error: "not_configured" }; }
  const t = getEmailDictionary(locale).activationNudge;
  const tpl = t.variants[variant];
  const text = `${t.greeting(name)}\n\n${tpl.body}\n\n${t.signature}`;
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: [to],
      subject: tpl.subject,
      text,
      ...(replyTo ? { replyTo } : {}),
    });
    if (error) { console.error("Failed to send activation nudge email:", error); return { error }; }
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send activation nudge email:", error);
    return { error };
  }
}
