import * as Crypto from "expo-crypto";

import { db } from "./client";
import { categories } from "./schema";

const defaultCategories = [
  // Income
  { name: "Salary", type: "income" as const, icon: "briefcase-outline" },
  { name: "Business", type: "income" as const, icon: "storefront-outline" },
  { name: "Freelance", type: "income" as const, icon: "laptop-outline" },
  { name: "Gifts", type: "income" as const, icon: "gift-outline" },

  // Expenses
  { name: "Food", type: "expense" as const, icon: "restaurant-outline" },
  { name: "Transport", type: "expense" as const, icon: "car-outline" },
  { name: "Shopping", type: "expense" as const, icon: "bag-outline" },
  { name: "Bills", type: "expense" as const, icon: "receipt-outline" },
  { name: "Entertainment", type: "expense" as const, icon: "film-outline" },
  { name: "Health", type: "expense" as const, icon: "heart-outline" },
];

export async function seedCategories() {
  const savedCategories = await db
    .select({ name: categories.name, type: categories.type })
    .from(categories);
  const existing = new Set(
    savedCategories.map((category) => `${category.type}:${category.name}`)
  );
  const missingCategories = defaultCategories.filter(
    (category) => !existing.has(`${category.type}:${category.name}`)
  );

  if (missingCategories.length === 0) {
    return;
  }

  const now = Date.now();

  await db.insert(categories).values(
    missingCategories.map((category) => ({
      id: Crypto.randomUUID(),
      ...category,
      color: "#0D9488",
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    }))
  ).onConflictDoNothing();
}