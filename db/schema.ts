import {
  sqliteTable,
  text,
  integer,
  real,
  primaryKey,
  index,
} from "drizzle-orm/sqlite-core";
export const inquiries = sqliteTable(
  "inquiries",
  {
    id: text("id").primaryKey(),
    createdAt: text("created_at").notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    organization: text("organization").notNull(),
    kind: text("kind").notNull(),
    eventDate: text("event_date").notNull(),
    audience: text("audience").notNull(),
    message: text("message").notNull(),
    monthlyBudgetCents: integer("monthly_budget_cents"),
    weeklyHours: real("weekly_hours"),
    attribution: text("attribution"),
    leadStage: text("lead_stage").notNull().default("new"),
    notificationStatus: text("notification_status")
      .notNull()
      .default("pending"),
  },
  (t) => [
    index("inquiries_by_date").on(t.createdAt, t.id),
    index("inquiries_notification_queue").on(
      t.notificationStatus,
      t.createdAt,
      t.id,
    ),
  ],
);
export const ctoCosts = sqliteTable("cto_campaign_costs", {
  month: text("month").primaryKey(),
  spendCents: integer("spend_cents").notNull(),
  otherCents: integer("other_cents"),
});
export const metrics = sqliteTable(
  "daily_metrics",
  {
    day: text("day").notNull(),
    path: text("path").notNull(),
    event: text("event").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.path, t.event] })],
);
export const limits = sqliteTable("request_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  expires: integer("expires").notNull(),
});
