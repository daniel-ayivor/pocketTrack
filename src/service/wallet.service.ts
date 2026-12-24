
import * as Crypto from "expo-crypto";
import { and, desc, eq } from "drizzle-orm";

import { db } from "@/database/client";
import { wallets } from "@/database/schema";

export type WalletType = "mobile_money" | "bank" | "cash" | "other";

type CreateWalletInput = {
  name: string;
  type: WalletType;
  provider?: string;
  balance: number;
};

export async function createWallet(input: CreateWalletInput) {
  const name = input.name.trim();
  if (!name) {
    throw new Error("Wallet name is required.");
  }
  if (!Number.isSafeInteger(input.balance)) {
    throw new Error("Wallet balance must be a whole number of pesewas.");
  }

  const now = Date.now();

  const wallet = {
    id: Crypto.randomUUID(),
    name,
    type: input.type,
    provider: input.provider?.trim() || null,
    balance: input.balance,
    currency: "GHS",
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };

  await db.insert(wallets).values(wallet);

  return wallet;
}

export async function getWallets() {
  return db
    .select()
    .from(wallets)
    .where(eq(wallets.isActive, true))
    .orderBy(desc(wallets.createdAt));
}

export async function updateWalletBalance(
  walletId: string,
  newBalance: number
) {
  if (!Number.isSafeInteger(newBalance)) {
    throw new Error("Wallet balance must be a whole number of pesewas.");
  }

  const result = await db
    .update(wallets)
    .set({
      balance: newBalance,
      updatedAt: Date.now(),
    })
    .where(and(eq(wallets.id, walletId), eq(wallets.isActive, true)))
    .run();

  if (result.changes === 0) {
    throw new Error("Wallet was not found.");
  }
}

export async function deleteWallet(walletId: string) {
  await db
    .update(wallets)
    .set({
      isActive: false,
      deletedAt: Date.now(),
      updatedAt: Date.now(),
    })
    .where(eq(wallets.id, walletId));
}
