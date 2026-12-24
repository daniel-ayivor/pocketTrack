
import {
  sqliteTable,
  text,
  integer,
} from "drizzle-orm/sqlite-core";

import { categories } from "./categories";

export const budgets = sqliteTable("budgets", {
  id: text("id").primaryKey().notNull(),

  categoryId: text("category_id")
    .notNull()
    .references(() => categories.id),

  name: text("name").notNull(),

  amount: integer("amount").notNull(),

  period: text("period", {
    enum: ["weekly", "monthly", "yearly"],
  }).notNull(),

  startDate: integer("start_date").notNull(),

  endDate: integer("end_date"),

  isActive: integer("is_active", { mode: "boolean" })
    .notNull()
    .default(true),

  createdAt: integer("created_at").notNull(),

  updatedAt: integer("updated_at").notNull(),
});
