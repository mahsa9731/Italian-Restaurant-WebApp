import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

export const menuCatalog = sqliteTable("menu_catalog", {
  revision: integer("revision").primaryKey(),
  catalogJson: text("catalog_json").notNull(),
  createdAt: integer("created_at").notNull(),
}, (table) => [
  check("menu_catalog_revision_positive", sql`${table.revision} > 0`),
  check("menu_catalog_valid_json", sql`json_valid(${table.catalogJson})`),
]);

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey().notNull(),
  ownerId: text("owner_id").notNull(),
  requestId: text("request_id").notNull(),
  linesJson: text("lines_json").notNull(),
  receiptJson: text("receipt_json"),
  welcomeSlot: integer("welcome_slot"),
  totalToman: integer("total_toman").notNull(),
  discountCode: text("discount_code"),
  discountToman: integer("discount_toman").notNull().default(0),
  status: text("status", { enum: ["pending", "requesting", "awaiting_payment", "paid"] }).notNull(),
  authority: text("authority").unique(),
  paymentReference: text("payment_reference"),
  paymentMethod: text("payment_method", { enum: ["online", "at_pickup"] }).notNull().default("online"),
  preparationMinutes: integer("preparation_minutes"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
}, (table) => [
  index("orders_owner_created").on(table.ownerId, table.createdAt, table.id),
  index("orders_owner_status").on(table.ownerId, table.status),
  unique("orders_owner_request").on(table.ownerId, table.requestId),
  check("orders_total_positive", sql`${table.totalToman} > 0`),
  check("orders_valid_status", sql`${table.status} IN ('pending', 'requesting', 'awaiting_payment', 'paid')`),
]);

export const accounts = sqliteTable("accounts", {
  id: text("id").primaryKey().notNull(),
  createdAt: integer("created_at").notNull(),
});

export const localAccounts = sqliteTable("local_accounts", {
  id: text("id").primaryKey().notNull(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  passwordSalt: text("password_salt").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const accountSessions = sqliteTable("account_sessions", {
  tokenHash: text("token_hash").primaryKey().notNull(),
  accountId: text("account_id").notNull().references(() => localAccounts.id, { onDelete: "cascade" }),
  expiresAt: integer("expires_at").notNull(),
}, (table) => [index("account_sessions_expiry").on(table.expiresAt)]);

export const authLimits = sqliteTable("auth_limits", {
  key: text("key").primaryKey().notNull(),
  attempts: integer("attempts").notNull(),
  expiresAt: integer("expires_at").notNull(),
}, (table) => [index("auth_limits_expiry").on(table.expiresAt)]);

export const discountCodes = sqliteTable("discount_codes", {
  code: text("code").primaryKey().notNull(),
  percent: integer("percent").notNull(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
}, (table) => [
  check("discount_percent_range", sql`${table.percent} BETWEEN 1 AND 99`),
]);

export const discountApplications = sqliteTable("discount_applications", {
  code: text("code").primaryKey().notNull(),
  ownerId: text("owner_id").notNull(),
  requestId: text("request_id").notNull(),
  cartHash: text("cart_hash"),
  subtotalToman: integer("subtotal_toman").notNull(),
  discountToman: integer("discount_toman").notNull(),
  welcomeSlot: integer("welcome_slot"),
  createdAt: integer("created_at").notNull(),
}, (table) => [
  unique("discount_applications_owner_request").on(table.ownerId, table.requestId),
]);
