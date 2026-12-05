import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey().notNull(),
  ownerId: text("owner_id").notNull(),
  requestId: text("request_id").notNull(),
  linesJson: text("lines_json").notNull(),
  totalToman: integer("total_toman").notNull(),
  discountCode: text("discount_code"),
  discountToman: integer("discount_toman").notNull().default(0),
  status: text("status", { enum: ["pending", "requesting", "awaiting_payment", "paid"] }).notNull(),
  authority: text("authority").unique(),
  paymentReference: text("payment_reference"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
}, (table) => [
  unique("orders_owner_request").on(table.ownerId, table.requestId),
  check("orders_total_positive", sql`${table.totalToman} > 0`),
  check("orders_valid_status", sql`${table.status} IN ('pending', 'requesting', 'awaiting_payment', 'paid')`),
]);

export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey().notNull(),
  createdAt: integer("created_at").notNull(),
});

export const discountCodes = sqliteTable("discount_codes", {
  code: text("code").primaryKey().notNull(),
  percent: integer("percent").notNull(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
}, (table) => [
  check("discount_percent_range", sql`${table.percent} BETWEEN 1 AND 99`),
]);
