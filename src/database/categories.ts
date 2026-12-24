
import {
  sqliteTable,
  text,
  integer,
} from "drizzle-orm/sqlite-core";

export const categories = sqliteTable("categories", {
  id: text("id").primaryKey().notNull(),

  name: text("name").notNull(),

  type: text("type", {
    enum: ["income", "expense"],
  }).notNull(),

  icon: text("icon"),

  color: text("color"),

  isDefault: integer("is_default", { mode: "boolean" })
    .notNull()
    .default(false),

  createdAt: integer("created_at").notNull(),

  updatedAt: integer("updated_at").notNull(),
});
