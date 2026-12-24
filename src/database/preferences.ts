import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const appPreferences = sqliteTable("app_preferences", {
  id: text("id").primaryKey().notNull(),
  hideBalances: integer("hide_balances", { mode: "boolean" })
    .notNull()
    .default(false),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});
