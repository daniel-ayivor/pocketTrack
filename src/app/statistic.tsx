import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import { PageShell } from "@/components/page-shell";
import {
  getMonthlyTransactionSummary,
  getRecentTransactions,
} from "@/service/transaction.service";
import { getWallets } from "@/service/wallet.service";
import { formatCurrency } from "@/utils/currency";

async function readStatistics() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime();

  return Promise.all([
    getMonthlyTransactionSummary(start, end),
    getWallets(),
    getRecentTransactions(4),
  ]);
}

type StatisticsData = Awaited<ReturnType<typeof readStatistics>>;

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function StatisticScreen() {
  const [data, setData] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      readStatistics()
        .then((result) => {
          if (active) {
            setData(result);
            setError(null);
          }
        })
        .catch((cause: unknown) => {
          if (active) {
            setError(getErrorMessage(cause));
          }
        })
        .finally(() => {
          if (active) {
            setLoading(false);
          }
        });

      return () => {
        active = false;
      };
    }, [])
  );

  const [summary, walletList, recentTransactions] = data ?? [
    { income: 0, expenses: 0, transactionCount: 0 },
    [],
    [],
  ];
  const totalActivity = summary.income + summary.expenses;
  const incomeShare = totalActivity
    ? Math.round((summary.income / totalActivity) * 100)
    : 0;
  const walletTotal = walletList.reduce((total, wallet) => total + wallet.balance, 0);

  return (
    <PageShell
      eyebrow="Your money"
      title="Statistics"
      subtitle={new Date().toLocaleDateString("en-GH", {
        month: "long",
        year: "numeric",
      })}
    >
      {loading ? (
        <View className="items-center rounded-2xl bg-white py-12 mx-5">
          <ActivityIndicator color="#0f766e" />
        </View>
      ) : error ? (
        <View className="mx-5 rounded-2xl bg-white p-5">
          <Text className="font-semibold text-red-700">
            Could not load statistics
          </Text>
          <Text className="mt-2 text-sm text-slate-600">{error}</Text>
        </View>
      ) : (
        <>
          <View className="mx-5 rounded-3xl bg-slate-900 p-6">
            <Text className="text-sm text-slate-300">Net cash flow</Text>
            <Text className="mt-3 text-3xl font-bold text-white">
              {formatCurrency(summary.income - summary.expenses)}
            </Text>
            <Text className="mt-2 text-sm text-slate-400">
              Income minus expenses this month
            </Text>
          </View>

          <View className="mt-4 flex-row px-5">
            <View className="mr-2 flex-1 rounded-2xl bg-white p-4">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                <Ionicons name="arrow-down-outline" size={21} color="#059669" />
              </View>
              <Text className="mt-4 text-xs text-slate-500">Income</Text>
              <Text className="mt-1 text-base font-bold text-slate-900">
                {formatCurrency(summary.income)}
              </Text>
            </View>
            <View className="ml-2 flex-1 rounded-2xl bg-white p-4">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
                <Ionicons name="arrow-up-outline" size={21} color="#ea580c" />
              </View>
              <Text className="mt-4 text-xs text-slate-500">Expenses</Text>
              <Text className="mt-1 text-base font-bold text-slate-900">
                {formatCurrency(summary.expenses)}
              </Text>
            </View>
          </View>

          <View className="mx-5 mt-4 rounded-2xl bg-white p-5">
            <View className="flex-row items-center justify-between">
              <Text className="font-semibold text-slate-900">
                Income and expenses
              </Text>
              <Text className="text-xs text-slate-500">This month</Text>
            </View>
            <View className="mt-5 h-3 flex-row overflow-hidden rounded-full bg-orange-100">
              <View
                className="h-full bg-emerald-500"
                style={{ width: `${incomeShare}%` }}
              />
            </View>
            <View className="mt-3 flex-row justify-between">
              <Text className="text-xs text-slate-500">
                {incomeShare}% income
              </Text>
              <Text className="text-xs text-slate-500">
                {100 - incomeShare}% expenses
              </Text>
            </View>
          </View>

          <View className="mx-5 mt-4 flex-row items-center rounded-2xl bg-white p-5">
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
              <Ionicons name="wallet-outline" size={22} color="#0f766e" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-sm text-slate-500">Across your wallets</Text>
              <Text className="mt-1 font-bold text-slate-900">
                {walletList.length} wallets · {formatCurrency(walletTotal)}
              </Text>
            </View>
            <Text className="text-xs text-slate-500">
              {summary.transactionCount} entries
            </Text>
          </View>

          <View className="mx-5 mt-8">
            <Text className="mb-4 text-lg font-bold text-slate-900">
              Latest entries
            </Text>
            {recentTransactions.length ? (
              recentTransactions.map((transaction) => (
                <View
                  key={transaction.id}
                  className="mb-3 flex-row items-center rounded-2xl bg-white p-4"
                >
                  <View className="h-10 w-10 items-center justify-center rounded-xl bg-slate-100">
                    <Ionicons
                      name={
                        transaction.type === "income"
                          ? "arrow-down-outline"
                          : transaction.type === "transfer"
                            ? "swap-horizontal-outline"
                            : "arrow-up-outline"
                      }
                      size={20}
                      color="#0f766e"
                    />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="font-semibold text-slate-900">
                      {transaction.description ||
                        transaction.categoryName ||
                        transaction.type}
                    </Text>
                    <Text className="mt-1 text-xs text-slate-500">
                      {transaction.walletName || "Wallet"}
                    </Text>
                  </View>
                  <Text
                    className={`font-semibold ${
                      transaction.type === "income"
                        ? "text-emerald-600"
                        : "text-slate-900"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "−"}
                    {formatCurrency(transaction.amount)}
                  </Text>
                </View>
              ))
            ) : (
              <View className="items-center rounded-2xl bg-white px-5 py-8">
                <Ionicons name="analytics-outline" size={27} color="#94a3b8" />
                <Text className="mt-3 font-semibold text-slate-900">
                  Nothing to chart yet
                </Text>
                <Text className="mt-1 text-center text-sm text-slate-500">
                  Your income and expenses will appear here as you record them.
                </Text>
              </View>
            )}
          </View>
        </>
      )}
    </PageShell>
  );
}
