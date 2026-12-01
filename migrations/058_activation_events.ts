// 用户激活链路上的关键阻塞点事件（打开编辑器、保存、点击发布、发布受阻、开始添加域名）。
// 仅记录核心高价值动作，供超管用户时间线排查「用户卡在哪」。
// ⚠️ 全库 id 均为 text，user_id 同样是 text。
import type { MigrationBuilder } from "node-pg-migrate";

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable("activation_events", {
    id: { type: "bigserial", primaryKey: true },
    user_id: {
      type: "text",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    page_id: { type: "text" },
    event: { type: "text", notNull: true },
    detail: { type: "text" },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });

  pgm.addConstraint("activation_events", "activation_events_event_check", {
    check:
      "event IN ('editor_opened', 'editor_saved', 'publish_clicked', 'publish_blocked', 'domain_add_started')",
  });

  pgm.createIndex(
    "activation_events",
    ["user_id", { name: "created_at", sort: "DESC" }],
    { name: "idx_activation_events_user_created" },
  );
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable("activation_events");
}
