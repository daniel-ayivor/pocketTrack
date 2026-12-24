
import {
  sqliteTable,
  text,
  integer,
} from "drizzle-orm/sqlite-core";

export const wallets = sqliteTable("wallets", {
  id: text("id").primaryKey().notNull(),

  name: text("name").notNull(),

  type: text("type", {
    enum: ["mobile_money", "bank", "cash", "other"],
  }).notNull(),

  provider: text("provider"),

  balance: integer("balance").notNull().default(0),

  currency: text("currency").notNull().default("GHS"),

  isActive: integer("is_active", { mode: "boolean" })
    .notNull()
    .default(true),

  createdAt: integer("created_at").notNull(),

  updatedAt: integer("updated_at").notNull(),

  deletedAt: integer("deleted_at"),
});
