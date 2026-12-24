import { Ionicons } from "@expo/vector-icons";
import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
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
  createWallet,
  getWallets,
  updateWalletBalance,
  type WalletType,
} from "@/service/wallet.service";
import { formatCurrency, parseCedisInput, toCedis } from "@/utils/currency";

type Wallet = Awaited<ReturnType<typeof getWallets>>[number];
type FormMode = "create" | "balance" | null;

const walletTypes: { value: WalletType; label: string }[] = [
  { value: "mobile_money", label: "Mobile money" },
  { value: "bank", label: "Bank" },
  { value: "cash", label: "Cash" },
  { value: "other", label: "Other" },
];

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export default function WalletsScreen() {
  const [walletList, setWalletList] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<FormMode>(null);
  const [activeWallet, setActiveWallet] = useState<Wallet | null>(null);
  const [name, setName] = useState("");
  const [provider, setProvider] = useState("");
  const [walletType, setWalletType] = useState<WalletType>("mobile_money");
  const [balanceInput, setBalanceInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadWallets() {
    setLoadError(null);
    try {
      setWalletList(await getWallets());
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getWallets()
        .then((savedWallets) => {
          if (active) {
            setWalletList(savedWallets);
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

  function openCreateForm() {
    setActiveWallet(null);
    setName("");
    setProvider("");
    setWalletType("mobile_money");
    setBalanceInput("0");
    setFormError(null);
    setFormMode("create");
  }

  function openBalanceForm(wallet: Wallet) {
    setActiveWallet(wallet);
    setBalanceInput(toCedis(wallet.balance).toFixed(2));
    setFormError(null);
    setFormMode("balance");
  }

  function closeForm() {
    if (!saving) {
      setFormMode(null);
      setFormError(null);
    }
  }

  async function saveWallet() {
    setSaving(true);
    setFormError(null);

    try {
      const balance = parseCedisInput(balanceInput);
      if (formMode === "create") {
        await createWallet({
          name,
          provider,
          type: walletType,
          balance,
        });
      } else if (formMode === "balance" && activeWallet) {
        await updateWalletBalance(activeWallet.id, balance);
      }

      setFormMode(null);
      await loadWallets();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  const totalBalance = walletList.reduce((total, wallet) => total + wallet.balance, 0);

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 36 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between px-5 pb-5 pt-4">
          <View>
            <Text className="text-sm text-slate-500">Your accounts</Text>
            <Text className="mt-1 text-2xl font-bold text-slate-900">
              My wallets
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            className="h-12 w-12 items-center justify-center rounded-2xl bg-teal-700"
            onPress={openCreateForm}
          >
            <Ionicons name="add" size={27} color="white" />
          </Pressable>
        </View>

        <View className="mx-5 rounded-3xl bg-slate-900 p-6">
          <Text className="text-sm text-slate-300">Combined balance</Text>
          <Text className="mt-3 text-3xl font-bold text-white">
            {formatCurrency(totalBalance)}
          </Text>
          <Text className="mt-2 text-sm text-slate-400">
            {walletList.length} {walletList.length === 1 ? "wallet" : "wallets"}
          </Text>
        </View>

        <View className="mt-8 px-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900">Saved wallets</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void loadWallets()}
            >
              <Text className="font-semibold text-teal-700">Refresh</Text>
            </Pressable>
          </View>

          {loading && walletList.length === 0 ? (
            <View className="items-center rounded-2xl bg-white px-5 py-10">
              <ActivityIndicator color="#0f766e" />
              <Text className="mt-3 text-slate-500">Loading wallets…</Text>
            </View>
          ) : loadError ? (
            <View className="rounded-2xl bg-white p-5">
              <Text className="font-semibold text-red-700">
                Could not load wallets
              </Text>
              <Text className="mt-2 text-sm text-slate-600">{loadError}</Text>
              <Pressable
                accessibilityRole="button"
                className="mt-4 self-start rounded-xl bg-teal-700 px-4 py-3"
                onPress={() => void loadWallets()}
              >
                <Text className="font-semibold text-white">Try again</Text>
              </Pressable>
            </View>
          ) : walletList.length === 0 ? (
            <View className="items-center rounded-2xl bg-white px-6 py-10">
              <View className="h-14 w-14 items-center justify-center rounded-2xl bg-teal-50">
                <Ionicons name="wallet-outline" size={27} color="#0f766e" />
              </View>
              <Text className="mt-4 text-lg font-bold text-slate-900">
                No wallets yet
              </Text>
              <Text className="mt-2 text-center text-sm text-slate-500">
                Add a wallet to keep your balances together.
              </Text>
              <Pressable
                accessibilityRole="button"
                className="mt-5 rounded-xl bg-teal-700 px-5 py-3"
                onPress={openCreateForm}
              >
                <Text className="font-semibold text-white">Add your first wallet</Text>
              </Pressable>
            </View>
          ) : (
            walletList.map((wallet) => (
              <View
                key={wallet.id}
                className="mb-3 flex-row items-center rounded-2xl bg-white p-4"
              >
                <View className="h-12 w-12 items-center justify-center rounded-xl bg-teal-50">
                  <Ionicons
                    name={wallet.type === "bank" ? "business-outline" : "wallet-outline"}
                    size={23}
                    color="#0f766e"
                  />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-semibold text-slate-900">{wallet.name}</Text>
                  <Text className="mt-1 text-xs capitalize text-slate-500">
                    {wallet.provider || wallet.type.replace("_", " ")}
                  </Text>
                  <Text className="mt-2 text-lg font-bold text-slate-900">
                    {formatCurrency(wallet.balance)}
                  </Text>
                </View>
                <Pressable
                  accessibilityLabel={`Edit balance for ${wallet.name}`}
                  accessibilityRole="button"
                  className="rounded-xl bg-slate-100 px-3 py-2"
                  onPress={() => openBalanceForm(wallet)}
                >
                  <Text className="text-sm font-semibold text-slate-700">Edit</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        onRequestClose={closeForm}
        transparent
        visible={formMode !== null}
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
              <View className="mb-6 flex-row items-center justify-between">
                <Text className="text-xl font-bold text-slate-900">
                  {formMode === "create" ? "Add a wallet" : "Edit balance"}
                </Text>
                <Pressable
                  accessibilityLabel="Close form"
                  accessibilityRole="button"
                  className="h-10 w-10 items-center justify-center rounded-full bg-slate-100"
                  disabled={saving}
                  onPress={closeForm}
                >
                  <Ionicons name="close" size={22} color="#334155" />
                </Pressable>
              </View>

              {formMode === "create" && (
                <>
                  <Text className="mb-2 text-sm font-medium text-slate-700">
                    Wallet name
                  </Text>
                  <TextInput
                    autoCapitalize="words"
                    className="mb-4 rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                    maxLength={60}
                    onChangeText={setName}
                    placeholder="e.g. MTN Mobile Money"
                    placeholderTextColor="#94a3b8"
                    value={name}
                  />

                  <Text className="mb-2 text-sm font-medium text-slate-700">
                    Wallet type
                  </Text>
                  <View className="mb-4 flex-row flex-wrap gap-2">
                    {walletTypes.map((option) => (
                      <Pressable
                        key={option.value}
                        accessibilityRole="button"
                        className={`rounded-full px-4 py-2 ${
                          walletType === option.value
                            ? "bg-teal-700"
                            : "bg-slate-100"
                        }`}
                        onPress={() => setWalletType(option.value)}
                      >
                        <Text
                          className={`text-sm font-medium ${
                            walletType === option.value
                              ? "text-white"
                              : "text-slate-700"
                          }`}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  <Text className="mb-2 text-sm font-medium text-slate-700">
                    Provider (optional)
                  </Text>
                  <TextInput
                    autoCapitalize="words"
                    className="mb-4 rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                    maxLength={60}
                    onChangeText={setProvider}
                    placeholder="e.g. MTN"
                    placeholderTextColor="#94a3b8"
                    value={provider}
                  />
                </>
              )}

              <Text className="mb-2 text-sm font-medium text-slate-700">
                {formMode === "create" ? "Starting balance" : "New balance"} (GHS)
              </Text>
              <TextInput
                className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                keyboardType="decimal-pad"
                onChangeText={setBalanceInput}
                placeholder="0.00"
                placeholderTextColor="#94a3b8"
                value={balanceInput}
              />
              <Text className="mt-2 text-xs text-slate-500">
                Amounts are saved to the nearest pesewa.
              </Text>

              {formError && (
                <Text className="mt-3 text-sm text-red-700">{formError}</Text>
              )}

              <Pressable
                accessibilityRole="button"
                className={`mt-6 items-center rounded-xl px-5 py-4 ${
                  saving ? "bg-teal-500" : "bg-teal-700"
                }`}
                disabled={saving}
                onPress={() => void saveWallet()}
              >
                <Text className="font-bold text-white">
                  {saving
                    ? "Saving…"
                    : formMode === "create"
                      ? "Save wallet"
                      : "Update balance"}
                </Text>
              </Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
