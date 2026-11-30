import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey().notNull(),
  ownerId: text("owner_id").notNull(),
  requestId: text("request_id").notNull(),
  linesJson: text("lines_json").notNull(),
  totalToman: integer("total_toman").notNull(),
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
