// 激活挽回邮件的幂等发送记录（如：建页 24h 未发布）。
// 主键 (user_id, stage) 确保同一用户在同一激活阶段只发一次，ON CONFLICT DO NOTHING 幂等。
// ⚠️ 全库 id 均为 text，user_id 同样是 text。
import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("activation_nudge_emails", {
    user_id: {
      type: "text",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    stage: { type: "text", notNull: true },
    variant: { type: "text", notNull: true },
    sent_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });

  pgm.addConstraint("activation_nudge_emails", "activation_nudge_emails_pkey", {
    primaryKey: ["user_id", "stage"],
  });

  pgm.addConstraint("activation_nudge_emails", "activation_nudge_emails_stage_check", {
    check: "stage IN ('created_not_published_24h')",
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("activation_nudge_emails");
}
