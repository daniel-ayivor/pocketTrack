
import {
  sqliteTable,
  text,
  integer,
} from "drizzle-orm/sqlite-core";

import { wallets } from "./wallets";

export const savingsGoals = sqliteTable("savings_goals", {
  id: text("id").primaryKey().notNull(),

  name: text("name").notNull(),

  description: text("description"),

  targetAmount: integer("target_amount").notNull(),

  currentAmount: integer("current_amount").notNull().default(0),

  walletId: text("wallet_id")
    .references(() => wallets.id),

  targetDate: integer("target_date"),

  isCompleted: integer("is_completed", { mode: "boolean" })
    .notNull()
    .default(false),

  createdAt: integer("created_at").notNull(),

  updatedAt: integer("updated_at").notNull(),
});
