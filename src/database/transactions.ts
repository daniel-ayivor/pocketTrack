
import {
  sqliteTable,
  text,
  integer,
  index,
} from "drizzle-orm/sqlite-core";

import { wallets } from "./wallets";
import { categories } from "./categories";

export const transactions = sqliteTable(
  "transactions",
  {
    id: text("id").primaryKey().notNull(),

    walletId: text("wallet_id")
      .notNull()
      .references(() => wallets.id),

    categoryId: text("category_id")
      .references(() => categories.id),

    destinationWalletId: text("destination_wallet_id")
      .references(() => wallets.id),

    type: text("type", {
      enum: ["income", "expense", "transfer"],
    }).notNull(),

    amount: integer("amount").notNull(),

    description: text("description"),

    transactionDate: integer("transaction_date").notNull(),

    createdAt: integer("created_at").notNull(),

    updatedAt: integer("updated_at").notNull(),

    deletedAt: integer("deleted_at"),
  },
  (table) => [
    index("transactions_wallet_idx").on(table.walletId),
    index("transactions_date_idx").on(table.transactionDate),
    index("transactions_category_idx").on(table.categoryId),
  ],
);
