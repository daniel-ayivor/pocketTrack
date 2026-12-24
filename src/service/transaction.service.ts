
import * as Crypto from "expo-crypto";
import { and, desc, eq, gte, lt, sql } from "drizzle-orm";

import { db } from "@/database/client";
import { categories, transactions, wallets } from "@/database/schema";

type CreateTransactionInput = {
  walletId: string;
  categoryId?: string;
  destinationWalletId?: string;
  type: "income" | "expense" | "transfer";
  amount: number;
  description?: string;
  transactionDate?: number;
};

export async function createTransaction(
  input: CreateTransactionInput
) {
  if (!Number.isSafeInteger(input.amount) || input.amount <= 0) {
    throw new Error("Amount must be greater than zero.");
  }

  if (
    input.type === "transfer" &&
    !input.destinationWalletId
  ) {
    throw new Error("A destination wallet is required.");
  }

  if (
    input.type === "transfer" &&
    input.walletId === input.destinationWalletId
  ) {
    throw new Error("Cannot transfer to the same wallet.");
  }

  return db.transaction(async (tx) => {
    const [sourceWallet] = await tx
      .select({ id: wallets.id, balance: wallets.balance })
      .from(wallets)
      .where(and(eq(wallets.id, input.walletId), eq(wallets.isActive, true)))
      .limit(1);

    if (!sourceWallet) {
      throw new Error("Select an active wallet for this transaction.");
    }

    let destinationWallet: { id: string; balance: number } | undefined;
    if (input.type === "transfer" && input.destinationWalletId) {
      [destinationWallet] = await tx
        .select({ id: wallets.id, balance: wallets.balance })
        .from(wallets)
        .where(
          and(
            eq(wallets.id, input.destinationWalletId),
            eq(wallets.isActive, true)
          )
        )
        .limit(1);

      if (!destinationWallet) {
        throw new Error("Select an active destination wallet.");
      }
    }

    const now = Date.now();
    const transaction = {
      id: Crypto.randomUUID(),
      walletId: input.walletId,
      categoryId: input.categoryId ?? null,
      destinationWalletId: input.destinationWalletId ?? null,
      type: input.type,
      amount: input.amount,
      description: input.description?.trim() || null,
      transactionDate: input.transactionDate ?? now,
      createdAt: now,
      updatedAt: now,
    };

    const sourceBalance =
      sourceWallet.balance +
      (input.type === "income" ? input.amount : -input.amount);
    if (!Number.isSafeInteger(sourceBalance)) {
      throw new Error("The resulting wallet balance is too large.");
    }

    await tx
      .update(wallets)
      .set({ balance: sourceBalance, updatedAt: now })
      .where(eq(wallets.id, sourceWallet.id));

    if (destinationWallet) {
      const destinationBalance = destinationWallet.balance + input.amount;
      if (!Number.isSafeInteger(destinationBalance)) {
        throw new Error("The resulting wallet balance is too large.");
      }

      await tx
        .update(wallets)
        .set({ balance: destinationBalance, updatedAt: now })
        .where(eq(wallets.id, destinationWallet.id));
    }

    await tx.insert(transactions).values(transaction);
    return transaction;
  });
}

export async function getTransactions() {
  return db
    .select()
    .from(transactions)
    .orderBy(desc(transactions.transactionDate));
}

export async function getWalletTransactions(walletId: string) {
  return db
    .select()
    .from(transactions)
    .where(eq(transactions.walletId, walletId))
    .orderBy(desc(transactions.transactionDate));
}

export async function getRecentTransactions(limit = 5) {
  const boundedLimit = Math.min(Math.max(Math.floor(limit), 1), 50);

  return db
    .select({
      id: transactions.id,
      type: transactions.type,
      amount: transactions.amount,
      description: transactions.description,
      transactionDate: transactions.transactionDate,
      walletName: wallets.name,
      categoryName: categories.name,
    })
    .from(transactions)
    .leftJoin(wallets, eq(transactions.walletId, wallets.id))
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .orderBy(desc(transactions.transactionDate))
    .limit(boundedLimit);
}

export async function getMonthlyTransactionSummary(
  startDate: number,
  endDate: number
) {
  const [summary] = await db
    .select({
      income: sql<number>`coalesce(sum(case when ${transactions.type} = 'income' then ${transactions.amount} else 0 end), 0)`,
      expenses: sql<number>`coalesce(sum(case when ${transactions.type} = 'expense' then ${transactions.amount} else 0 end), 0)`,
      transactionCount: sql<number>`count(*)`,
    })
    .from(transactions)
    .where(
      and(
        gte(transactions.transactionDate, startDate),
        lt(transactions.transactionDate, endDate)
      )
    );

  return summary;
}
