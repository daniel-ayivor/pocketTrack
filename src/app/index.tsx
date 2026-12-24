import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  createTransaction,
  getMonthlyTransactionSummary,
  getRecentTransactions,
} from "@/service/transaction.service";
import { getBudgetCategories } from "@/service/budget.service";
import { getWallets } from "@/service/wallet.service";
import {
  getAppPreferences,
  setBalancesHidden,
} from "@/service/preferences.service";
import { formatCurrency, parseCedisInput } from "@/utils/currency";

type TransactionType = "income" | "expense" | "transfer";
type ExpenseCategory = Awaited<ReturnType<typeof getBudgetCategories>>[number];

async function readDashboard() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const startOfNextMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    1
  ).getTime();

  return Promise.all([
    getWallets(),
    getRecentTransactions(5),
    getMonthlyTransactionSummary(startOfMonth, startOfNextMonth),
    getAppPreferences(),
  ]);
}

type DashboardData = Awaited<ReturnType<typeof readDashboard>>;
type Wallet = DashboardData[0][number];
type RecentTransaction = DashboardData[1][number];

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function transactionSign(type: TransactionType) {
  return type === "income" ? "+" : "−";
}

export default function HomeScreen() {
  const [dashboard, setDashboard] = useState<DashboardData>([
    [],
    [],
    { income: 0, expenses: 0, transactionCount: 0 },
    { id: "default", hideBalances: false, createdAt: 0, updatedAt: 0 },
  ]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [balanceVisible, setBalanceVisible] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [transactionType, setTransactionType] =
    useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [walletId, setWalletId] = useState("");
  const [destinationWalletId, setDestinationWalletId] = useState("");
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [transactionsExpanded, setTransactionsExpanded] = useState(false);

  const [walletList, recentTransactions, monthlySummary] = dashboard;
  const totalBalance = walletList.reduce((total, wallet) => total + wallet.balance, 0);
  const monthlyActivity = monthlySummary.income + monthlySummary.expenses;
  const expenseShare = monthlyActivity
    ? Math.round((monthlySummary.expenses / monthlyActivity) * 100)
    : 0;

  useFocusEffect(
    useCallback(() => {
      let active = true;

      readDashboard()
        .then((data) => {
          if (active) {
            setDashboard(data);
            setBalanceVisible(!data[3].hideBalances);
            setLoadError(null);
          }
        })
        .catch((error: unknown) => {
          if (active) {
            setLoadError(getErrorMessage(error));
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

  async function refreshDashboard() {
    setRefreshing(true);
    setLoadError(null);
    try {
      const data = await readDashboard();
      setDashboard(data);
      setBalanceVisible(!data[3].hideBalances);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }

  async function toggleBalanceVisibility() {
    const nextVisible = !balanceVisible;
    try {
      await setBalancesHidden(!nextVisible);
      setBalanceVisible(nextVisible);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    }
  }

  async function openTransactionForm(type: TransactionType) {
    if (walletList.length === 0) {
      router.push("/wallets");
      return;
    }

    setTransactionType(type);
    setAmount("");
    setDescription("");
    setWalletId(walletList[0].id);
    setDestinationWalletId(walletList.find((wallet) => wallet.id !== walletList[0].id)?.id ?? "");
    setFormError(null);
    if (type === "expense") {
      try {
        const categories = await getBudgetCategories();
        setExpenseCategories(categories);
        setCategoryId(categories[0]?.id ?? "");
      } catch (error) {
        setFormError(getErrorMessage(error));
      }
    }
    setFormVisible(true);
  }

  async function saveTransaction() {
    setSaving(true);
    setFormError(null);

    try {
      await createTransaction({
        walletId,
        type: transactionType,
        amount: parseCedisInput(amount),
        categoryId:
          transactionType === "expense" ? categoryId || undefined : undefined,
        description,
        destinationWalletId:
          transactionType === "transfer" ? destinationWalletId : undefined,
      });
      setFormVisible(false);
      await refreshDashboard();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  function renderTransaction(item: RecentTransaction) {
    const isIncome = item.type === "income";
    const icon =
      item.type === "transfer"
        ? "swap-horizontal-outline"
        : isIncome
          ? "arrow-down-outline"
          : "arrow-up-outline";

    return (
      <View
        key={item.id}
        className="mb-3 flex-row items-center rounded-2xl bg-white p-4"
      >
        <View
          className={`h-12 w-12 items-center justify-center rounded-xl ${
            isIncome ? "bg-emerald-50" : "bg-slate-100"
          }`}
        >
          <Ionicons
            name={icon}
            size={22}
            color={isIncome ? "#059669" : "#0f766e"}
          />
        </View>
        <View className="ml-3 flex-1">
          <Text className="font-semibold text-slate-900" numberOfLines={1}>
            {item.description || item.categoryName || item.type}
          </Text>
          <Text className="mt-1 text-xs text-slate-500">
            {item.walletName || "Wallet"} ·{" "}
            {new Date(item.transactionDate).toLocaleDateString("en-GH", {
              month: "short",
              day: "numeric",
            })}
          </Text>
        </View>
        <Text
          className={`font-bold ${
            isIncome ? "text-emerald-600" : "text-slate-900"
          }`}
        >
          {transactionSign(item.type)} {formatCurrency(item.amount)}
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between px-5 pb-5 pt-4">
          <View>
            <Text className="text-sm font-medium text-slate-500">
              {getGreeting()}
            </Text>
            <Text className="mt-1 text-2xl font-bold text-slate-900">
              Your money, at a glance
            </Text>
          </View>
          <Pressable
            accessibilityLabel="Open settings"
            accessibilityRole="button"
            className="h-11 w-11 items-center justify-center rounded-2xl bg-white"
            onPress={() => router.push("/settings")}
          >
            <Ionicons name="settings-outline" size={22} color="#334155" />
          </Pressable>
        </View>

        <View className="mx-5 rounded-3xl bg-slate-900 p-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-medium text-slate-300">
              Total wallet balance
            </Text>
            <Pressable
              accessibilityLabel={balanceVisible ? "Hide balance" : "Show balance"}
              accessibilityRole="button"
              onPress={() => void toggleBalanceVisibility()}
            >
              <Ionicons
                name={balanceVisible ? "eye-outline" : "eye-off-outline"}
                size={21}
                color="white"
              />
            </Pressable>
          </View>
          <Text className="mt-3 text-4xl font-bold text-white">
            {balanceVisible ? formatCurrency(totalBalance) : "GH₵ ••••••"}
          </Text>
          <Text className="mt-2 text-sm text-slate-400">
            Across {walletList.length}{" "}
            {walletList.length === 1 ? "wallet" : "wallets"}
          </Text>
          <View className="mt-6 flex-row border-t border-slate-700 pt-5">
            <View className="flex-1">
              <Text className="text-xs text-slate-400">Income this month</Text>
              <Text className="mt-2 font-semibold text-emerald-400">
                {balanceVisible
                  ? formatCurrency(monthlySummary.income)
                  : "GH₵ ••••"}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-xs text-slate-400">Spent this month</Text>
              <Text className="mt-2 font-semibold text-white">
                {balanceVisible
                  ? formatCurrency(monthlySummary.expenses)
                  : "GH₵ ••••"}
              </Text>
            </View>
          </View>
          <View className="mt-5 h-2 overflow-hidden rounded-full bg-slate-700">
            <View
              className="h-full rounded-full bg-emerald-400"
              style={{ width: `${100 - expenseShare}%` }}
            />
          </View>
          <Text className="mt-2 text-xs text-slate-400">
            {monthlySummary.transactionCount} transactions this month
          </Text>
        </View>

        <View className="mt-8 px-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900">Quick actions</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void refreshDashboard()}
            >
              {refreshing ? (
                <ActivityIndicator size="small" color="#0f766e" />
              ) : (
                <Ionicons name="refresh-outline" size={20} color="#0f766e" />
              )}
            </Pressable>
          </View>
          <View className="flex-row justify-between">
            {[
              {
                title: "Income",
                icon: "arrow-down-outline" as const,
                action: () => void openTransactionForm("income"),
              },
              {
                title: "Expense",
                icon: "arrow-up-outline" as const,
                action: () => void openTransactionForm("expense"),
              },
              {
                title: "Transfer",
                icon: "swap-horizontal-outline" as const,
                action: () => void openTransactionForm("transfer"),
              },
              {
                title: "Wallets",
                icon: "wallet-outline" as const,
                action: () => router.push("/wallets"),
              },
            ].map((item) => (
              <Pressable
                key={item.title}
                accessibilityRole="button"
                className="w-[23%] items-center"
                onPress={item.action}
              >
                <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white">
                  <Ionicons name={item.icon} size={24} color="#0f766e" />
                </View>
                <Text className="mt-2 text-center text-xs font-medium text-slate-600">
                  {item.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View className="mt-8 px-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900">Your wallets</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/wallets")}
            >
              <Text className="text-sm font-semibold text-teal-700">See all</Text>
            </Pressable>
          </View>
          {walletList.length ? (
            walletList.slice(0, 3).map((wallet: Wallet) => (
              <Pressable
                key={wallet.id}
                accessibilityRole="button"
                className="mb-3 flex-row items-center rounded-2xl bg-white p-4"
                onPress={() => router.push("/wallets")}
              >
                <View className="h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
                  <Ionicons name="wallet-outline" size={22} color="#0f766e" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-semibold text-slate-900">{wallet.name}</Text>
                  <Text className="mt-1 text-xs capitalize text-slate-500">
                    {wallet.provider || wallet.type.replace("_", " ")}
                  </Text>
                </View>
                <Text className="font-bold text-slate-900">
                  {balanceVisible ? formatCurrency(wallet.balance) : "••••"}
                </Text>
              </Pressable>
            ))
          ) : (
            <Pressable
              accessibilityRole="button"
              className="items-center rounded-2xl bg-white px-5 py-7"
              onPress={() => router.push("/wallets")}
            >
              <Ionicons name="wallet-outline" size={28} color="#0f766e" />
              <Text className="mt-3 font-semibold text-slate-900">
                Add your first wallet
              </Text>
              <Text className="mt-1 text-center text-sm text-slate-500">
                Your balance will appear here once you get started.
              </Text>
            </Pressable>
          )}
        </View>

        <View className="mt-8 px-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900">
              Recent activity
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                setTransactionsExpanded((expanded) => !expanded)
              }
            >
              <Text className="text-sm font-semibold text-teal-700">
                {transactionsExpanded ? "Show less" : "Latest"}
              </Text>
            </Pressable>
          </View>
          {loadError ? (
            <View className="rounded-2xl bg-white p-5">
              <Text className="font-semibold text-red-700">
                Could not refresh your dashboard
              </Text>
              <Text className="mt-2 text-sm text-slate-600">{loadError}</Text>
              <Pressable
                accessibilityRole="button"
                className="mt-3 self-start"
                onPress={() => void refreshDashboard()}
              >
                <Text className="font-semibold text-teal-700">Try again</Text>
              </Pressable>
            </View>
          ) : loading ? (
            <View className="items-center rounded-2xl bg-white py-8">
              <ActivityIndicator color="#0f766e" />
            </View>
          ) : recentTransactions.length ? (
            recentTransactions
              .slice(0, transactionsExpanded ? undefined : 3)
              .map(renderTransaction)
          ) : (
            <View className="items-center rounded-2xl bg-white px-5 py-8">
              <Ionicons name="receipt-outline" size={28} color="#94a3b8" />
              <Text className="mt-3 font-semibold text-slate-900">
                No activity yet
              </Text>
              <Text className="mt-1 text-center text-sm text-slate-500">
                Add an income or expense to start tracking your money.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        onRequestClose={() => {
          if (!saving) {
            setFormVisible(false);
          }
        }}
        transparent
        visible={formVisible}
      >
        <View className="flex-1 justify-end bg-black/40">
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <ScrollView
              className="max-h-[90%] rounded-t-3xl bg-white"
              contentContainerStyle={{ padding: 24, paddingBottom: 36 }}
              keyboardShouldPersistTaps="handled"
            >
              <View className="mb-5 flex-row items-center justify-between">
                <View>
                  <Text className="text-sm font-medium capitalize text-teal-700">
                    {transactionType}
                  </Text>
                  <Text className="mt-1 text-xl font-bold text-slate-900">
                    {transactionType === "transfer"
                      ? "Move money"
                      : `Add ${transactionType}`}
                  </Text>
                </View>
                <Pressable
                  accessibilityLabel="Close form"
                  accessibilityRole="button"
                  className="h-10 w-10 items-center justify-center rounded-full bg-slate-100"
                  disabled={saving}
                  onPress={() => setFormVisible(false)}
                >
                  <Ionicons name="close" size={22} color="#334155" />
                </Pressable>
              </View>

              <Text className="mb-2 text-sm font-medium text-slate-700">
                Amount (GHS)
              </Text>
              <TextInput
                className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                keyboardType="decimal-pad"
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor="#94a3b8"
                value={amount}
              />

              <Text className="mb-2 mt-4 text-sm font-medium text-slate-700">
                {transactionType === "transfer" ? "From wallet" : "Wallet"}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {walletList.map((wallet) => (
                    <Pressable
                      key={wallet.id}
                      accessibilityRole="button"
                      className={`rounded-full px-4 py-2 ${
                        wallet.id === walletId ? "bg-teal-700" : "bg-slate-100"
                      }`}
                      onPress={() => setWalletId(wallet.id)}
                    >
                      <Text
                        className={`text-sm font-medium ${
                          wallet.id === walletId ? "text-white" : "text-slate-700"
                        }`}
                      >
                        {wallet.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>

              {transactionType === "transfer" && (
                <>
                  <Text className="mb-2 mt-4 text-sm font-medium text-slate-700">
                    To wallet
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View className="flex-row gap-2">
                      {walletList
                        .filter((wallet) => wallet.id !== walletId)
                        .map((wallet) => (
                          <Pressable
                            key={wallet.id}
                            accessibilityRole="button"
                            className={`rounded-full px-4 py-2 ${
                              wallet.id === destinationWalletId
                                ? "bg-teal-700"
                                : "bg-slate-100"
                            }`}
                            onPress={() => setDestinationWalletId(wallet.id)}
                          >
                            <Text
                              className={`text-sm font-medium ${
                                wallet.id === destinationWalletId
                                  ? "text-white"
                                  : "text-slate-700"
                              }`}
                            >
                              {wallet.name}
                            </Text>
                          </Pressable>
                        ))}
                    </View>
                  </ScrollView>
                </>
              )}

              {transactionType === "expense" && expenseCategories.length > 0 && (
                <>
                  <Text className="mb-2 mt-4 text-sm font-medium text-slate-700">
                    Category
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View className="flex-row gap-2">
                      {expenseCategories.map((category) => (
                        <Pressable
                          key={category.id}
                          accessibilityRole="button"
                          className={`rounded-full px-4 py-2 ${
                            category.id === categoryId
                              ? "bg-teal-700"
                              : "bg-slate-100"
                          }`}
                          onPress={() => setCategoryId(category.id)}
                        >
                          <Text
                            className={`text-sm font-medium ${
                              category.id === categoryId
                                ? "text-white"
                                : "text-slate-700"
                            }`}
                          >
                            {category.name}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </ScrollView>
                </>
              )}

              <Text className="mb-2 mt-4 text-sm font-medium text-slate-700">
                Note (optional)
              </Text>
              <TextInput
                className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                maxLength={100}
                onChangeText={setDescription}
                placeholder="What was this for?"
                placeholderTextColor="#94a3b8"
                value={description}
              />

              {formError && (
                <Text className="mt-3 text-sm text-red-700">{formError}</Text>
              )}
              <Pressable
                accessibilityRole="button"
                className="mt-6 items-center rounded-xl bg-teal-700 px-5 py-4"
                disabled={saving}
                onPress={() => void saveTransaction()}
              >
                <Text className="font-bold text-white">
                  {saving ? "Saving…" : "Save transaction"}
                </Text>
              </Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
