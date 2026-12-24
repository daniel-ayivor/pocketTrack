import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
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

import { PageShell } from "@/components/page-shell";
import {
  createBudget,
  getBudgetCategories,
  getBudgetOverview,
  type BudgetPeriod,
} from "@/service/budget.service";
import { formatCurrency, parseCedisInput } from "@/utils/currency";

type Budget = Awaited<ReturnType<typeof getBudgetOverview>>[number];
type Category = Awaited<ReturnType<typeof getBudgetCategories>>[number];

const periods: { value: BudgetPeriod; label: string }[] = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function BudgetScreen() {
  const [budgetList, setBudgetList] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [budgetName, setBudgetName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [period, setPeriod] = useState<BudgetPeriod>("monthly");
  const [amount, setAmount] = useState("");

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getBudgetOverview()
        .then((items) => {
          if (active) {
            setBudgetList(items);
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

  async function openCreateForm() {
    setFormError(null);
    setBudgetName("");
    setAmount("");
    setPeriod("monthly");

    try {
      const categories = await getBudgetCategories();
      setCategoryList(categories);
      setCategoryId(categories[0]?.id ?? "");
      setFormVisible(true);
    } catch (cause) {
      setFormError(getErrorMessage(cause));
    }
  }

  async function saveBudget() {
    setSaving(true);
    setFormError(null);

    try {
      await createBudget({
        name: budgetName,
        categoryId,
        amount: parseCedisInput(amount),
        period,
      });
      setBudgetList(await getBudgetOverview());
      setError(null);
      setFormVisible(false);
    } catch (cause) {
      setFormError(getErrorMessage(cause));
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageShell
      eyebrow="Plan ahead"
      title="Budgets"
      subtitle="Keep your spending aligned with the limits you set."
    >
      <View className="mx-5 mb-6 rounded-3xl bg-slate-900 p-6">
        <View className="h-11 w-11 items-center justify-center rounded-xl bg-white/10">
          <Ionicons name="pie-chart-outline" size={23} color="#5eead4" />
        </View>
        <Text className="mt-4 text-sm text-slate-300">Active plans</Text>
        <Text className="mt-1 text-3xl font-bold text-white">
          {loading ? "—" : budgetList.length}
        </Text>
        <Text className="mt-2 text-sm text-slate-400">
          {budgetList.length === 1 ? "budget tracking" : "budgets tracking"}
        </Text>
      </View>

      <View className="px-5">
        <View className="mb-4 flex-row items-center justify-between">
          <Text className="text-lg font-bold text-slate-900">
            Spending limits
          </Text>
          <Pressable
            accessibilityRole="button"
            className="flex-row items-center rounded-xl bg-teal-700 px-4 py-2.5"
            onPress={() => void openCreateForm()}
          >
            <Ionicons name="add" size={19} color="white" />
            <Text className="ml-1 font-semibold text-white">Add budget</Text>
          </Pressable>
        </View>
        {loading ? (
          <View className="items-center rounded-2xl bg-white py-10">
            <ActivityIndicator color="#0f766e" />
          </View>
        ) : error ? (
          <View className="rounded-2xl bg-white p-5">
            <Text className="font-semibold text-red-700">
              Could not load budgets
            </Text>
            <Text className="mt-2 text-sm text-slate-600">{error}</Text>
          </View>
        ) : budgetList.length === 0 ? (
          <View className="items-center rounded-2xl bg-white px-6 py-10">
            <View className="h-14 w-14 items-center justify-center rounded-2xl bg-teal-50">
              <Ionicons name="sparkles-outline" size={26} color="#0f766e" />
            </View>
            <Text className="mt-4 text-lg font-bold text-slate-900">
              A clearer plan starts here
            </Text>
            <Text className="mt-2 text-center text-sm leading-5 text-slate-500">
              Create a spending limit and track expenses against it by
              category.
            </Text>
          </View>
        ) : (
          budgetList.map((budget) => {
            const progress =
              budget.amount > 0
                ? Math.min((budget.spent / budget.amount) * 100, 100)
                : 0;
            const overLimit = budget.spent > budget.amount;

            return (
              <View key={budget.id} className="mb-3 rounded-2xl bg-white p-5">
                <View className="flex-row items-start justify-between">
                  <View className="flex-1">
                    <Text className="font-semibold text-slate-900">
                      {budget.name}
                    </Text>
                    <Text className="mt-1 text-sm text-slate-500">
                      {budget.categoryName || "Category"} ·{" "}
                      {budget.period.charAt(0).toUpperCase() +
                        budget.period.slice(1)}
                    </Text>
                  </View>
                  <Ionicons
                    name="ellipsis-horizontal"
                    size={20}
                    color="#64748b"
                  />
                </View>

                <View className="mt-5 flex-row items-baseline justify-between">
                  <Text
                    className={`text-lg font-bold ${
                      overLimit ? "text-red-600" : "text-slate-900"
                    }`}
                  >
                    {formatCurrency(budget.spent)}
                  </Text>
                  <Text className="text-sm text-slate-500">
                    of {formatCurrency(budget.amount)}
                  </Text>
                </View>
                <View className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <View
                    className={`h-full rounded-full ${
                      overLimit ? "bg-red-500" : "bg-teal-600"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </View>
              </View>
            );
          })
        )}
      </View>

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
                <Text className="text-xl font-bold text-slate-900">
                  Create a budget
                </Text>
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
                Budget name
              </Text>
              <TextInput
                autoCapitalize="words"
                className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                maxLength={60}
                onChangeText={setBudgetName}
                placeholder="e.g. Monthly groceries"
                placeholderTextColor="#94a3b8"
                value={budgetName}
              />

              <Text className="mb-2 mt-4 text-sm font-medium text-slate-700">
                Category
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                  {categoryList.map((category) => (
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

              <Text className="mb-2 mt-4 text-sm font-medium text-slate-700">
                Time period
              </Text>
              <View className="flex-row gap-2">
                {periods.map((option) => (
                  <Pressable
                    key={option.value}
                    accessibilityRole="button"
                    className={`flex-1 items-center rounded-xl px-3 py-3 ${
                      period === option.value ? "bg-teal-700" : "bg-slate-100"
                    }`}
                    onPress={() => setPeriod(option.value)}
                  >
                    <Text
                      className={`text-sm font-semibold ${
                        period === option.value
                          ? "text-white"
                          : "text-slate-700"
                      }`}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text className="mb-2 mt-4 text-sm font-medium text-slate-700">
                Spending limit (GHS)
              </Text>
              <TextInput
                className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                keyboardType="decimal-pad"
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor="#94a3b8"
                value={amount}
              />
              <Text className="mt-2 text-xs text-slate-500">
                Expense records in this category will count toward the limit.
              </Text>

              {formError && (
                <Text className="mt-3 text-sm text-red-700">{formError}</Text>
              )}
              <Pressable
                accessibilityRole="button"
                className="mt-6 items-center rounded-xl bg-teal-700 px-5 py-4"
                disabled={saving}
                onPress={() => void saveBudget()}
              >
                <Text className="font-bold text-white">
                  {saving ? "Saving…" : "Save budget"}
                </Text>
              </Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </PageShell>
  );
}
