import * as Crypto from "expo-crypto";
import { and, desc, eq, gte, lt, sql } from "drizzle-orm";

import { db } from "@/database/client";
import { budgets, categories, transactions } from "@/database/schema";
import { seedCategories } from "@/database/seed";

export type BudgetPeriod = "weekly" | "monthly" | "yearly";

type CreateBudgetInput = {
  name: string;
  categoryId: string;
  amount: number;
  period: BudgetPeriod;
};

function getPeriodStart(period: "weekly" | "monthly" | "yearly") {
  const now = new Date();

  if (period === "weekly") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const daysSinceMonday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - daysSinceMonday);
    return start.getTime();
  }

  if (period === "yearly") {
    return new Date(now.getFullYear(), 0, 1).getTime();
  }

  return new Date(now.getFullYear(), now.getMonth(), 1).getTime();
}

export async function getBudgetOverview() {
  const now = Date.now();
  const savedBudgets = await db
    .select({
      id: budgets.id,
      categoryId: budgets.categoryId,
      name: budgets.name,
      amount: budgets.amount,
      period: budgets.period,
      startDate: budgets.startDate,
      endDate: budgets.endDate,
      categoryName: categories.name,
      categoryColor: categories.color,
    })
    .from(budgets)
    .leftJoin(categories, eq(budgets.categoryId, categories.id))
    .where(eq(budgets.isActive, true))
    .orderBy(desc(budgets.startDate));

  return Promise.all(
    savedBudgets.map(async (budget) => {
      const periodStart = Math.max(
        getPeriodStart(budget.period),
        budget.startDate
      );
      const periodEnd = Math.min(now, budget.endDate ?? now);
      const [result] = await db
        .select({
          spent: sql<number>`coalesce(sum(${transactions.amount}), 0)`,
        })
        .from(transactions)
        .where(
          and(
            eq(transactions.categoryId, budget.categoryId),
            eq(transactions.type, "expense"),
            gte(transactions.transactionDate, periodStart),
            lt(transactions.transactionDate, periodEnd)
          )
        );

      return { ...budget, spent: result?.spent ?? 0 };
    })
  );
}

export async function getBudgetCategories() {
  await seedCategories();
  return db
    .select()
    .from(categories)
    .where(eq(categories.type, "expense"))
    .orderBy(categories.name);
}

export async function createBudget(input: CreateBudgetInput) {
  const name = input.name.trim();
  if (!name) {
    throw new Error("Budget name is required.");
  }
  if (!Number.isSafeInteger(input.amount) || input.amount <= 0) {
    throw new Error("Budget limit must be greater than zero.");
  }

  const now = Date.now();
  const [budgetCategory] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(
      and(
        eq(categories.id, input.categoryId),
        eq(categories.type, "expense")
      )
    )
    .limit(1);

  if (!budgetCategory) {
    throw new Error("Choose an expense category.");
  }

  const budget = {
    id: Crypto.randomUUID(),
    categoryId: input.categoryId,
    name,
    amount: input.amount,
    period: input.period,
    startDate: now,
    endDate: null,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };

  await db.insert(budgets).values(budget);
  return budget;
}
