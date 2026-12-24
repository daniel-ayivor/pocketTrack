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

import { PageShell } from "@/components/page-shell";
import { useLocalAuth } from "@/components/local-auth-gate";
import { updateLocalProfile } from "@/service/local-auth.service";
import { getWallets } from "@/service/wallet.service";
import { formatCurrency } from "@/utils/currency";

type WalletList = Awaited<ReturnType<typeof getWallets>>;

export default function ProfileScreen() {
  const { profile, refreshProfile, signOut } = useLocalAuth();
  const [walletList, setWalletList] = useState<WalletList>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [confirmSignOutVisible, setConfirmSignOutVisible] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getWallets()
        .then((wallets) => {
          if (active) {
            setWalletList(wallets);
            setError(null);
          }
        })
        .catch((cause: unknown) => {
          if (active) {
            setError(
              cause instanceof Error ? cause.message : "Could not load wallets."
            );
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

  const totalBalance = walletList.reduce((total, wallet) => total + wallet.balance, 0);

  async function saveProfile() {
    setSaving(true);
    setFormError(null);
    try {
      await updateLocalProfile({ id: profile.id, name, email });
      await refreshProfile();
      setFormVisible(false);
    } catch (cause) {
      setFormError(
        cause instanceof Error ? cause.message : "Could not update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOut();
      setConfirmSignOutVisible(false);
    } catch (cause) {
      setSignOutError(
        cause instanceof Error ? cause.message : "Could not sign out."
      );
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <PageShell
      eyebrow="Your space"
      title="Profile"
      subtitle="A snapshot of your PocketTrack setup."
      onBack={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace("/more");
        }
      }}
    >
      <View className="mx-5 items-center rounded-3xl bg-teal-800 px-6 py-8">
        <View className="h-20 w-20 items-center justify-center rounded-full bg-teal-700">
          <Ionicons name="person-outline" size={36} color="white" />
        </View>
        <Text className="mt-4 text-xl font-bold text-white">{profile.name}</Text>
        <Text className="mt-1 text-sm text-slate-300">{profile.email}</Text>
        <Text className="mt-1 text-sm text-slate-300">
          Your local PocketTrack profile
        </Text>
        <Pressable
          accessibilityRole="button"
          className="mt-5 rounded-xl bg-white/10 px-4 py-2.5"
          onPress={() => {
            setName(profile.name);
            setEmail(profile.email);
            setFormError(null);
            setFormVisible(true);
          }}
        >
          <Text className="font-semibold text-white">Edit profile</Text>
        </Pressable>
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
              <Text className="mb-5 text-xl font-bold text-slate-900">
                Edit your profile
              </Text>
              <Text className="mb-2 text-sm font-medium text-slate-700">
                Name
              </Text>
              <TextInput
                autoCapitalize="words"
                className="mb-4 rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                maxLength={60}
                onChangeText={setName}
                value={name}
              />
              <Text className="mb-2 text-sm font-medium text-slate-700">
                Email
              </Text>
              <TextInput
                autoCapitalize="none"
                className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                keyboardType="email-address"
                onChangeText={setEmail}
                value={email}
              />
              {formError && (
                <Text className="mt-3 text-sm text-red-700">{formError}</Text>
              )}
              <Pressable
                accessibilityRole="button"
                className="mt-6 items-center rounded-xl bg-teal-700 px-5 py-4"
                disabled={saving}
                onPress={() => void saveProfile()}
              >
                <Text className="font-bold text-white">
                  {saving ? "Saving…" : "Save profile"}
                </Text>
              </Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {error ? (
        <View className="mx-5 mt-5 rounded-2xl bg-white p-5">
          <Text className="font-semibold text-red-700">{error}</Text>
        </View>
      ) : (
        <View className="mx-5 mt-5 flex-row">
          <View className="mr-2 flex-1 rounded-2xl bg-white p-5">
            <Text className="text-sm text-slate-500">Saved wallets</Text>
            <View className="mt-3 flex-row items-center">
              {loading ? (
                <ActivityIndicator size="small" color="#0f766e" />
              ) : (
                <Text className="text-2xl font-bold text-slate-900">
                  {walletList.length}
                </Text>
              )}
            </View>
          </View>
          <View className="ml-2 flex-1 rounded-2xl bg-white p-5">
            <Text className="text-sm text-slate-500">Wallet total</Text>
            <Text className="mt-3 text-lg font-bold text-slate-900">
              {loading ? "—" : formatCurrency(totalBalance)}
            </Text>
          </View>
        </View>
      )}

      <View className="mx-5 mt-8">
        <Text className="mb-4 text-lg font-bold text-slate-900">
          Your shortcuts
        </Text>
        {[
          {
            title: "Manage wallets",
            subtitle: "Add accounts and update balances",
            icon: "wallet-outline" as const,
            action: () => router.push("/wallets"),
          },
          {
            title: "View statistics",
            subtitle: "See this month’s money flow",
            icon: "bar-chart-outline" as const,
            action: () => router.push("/statistic"),
          },
          {
            title: "App settings",
            subtitle: "About storage and currency",
            icon: "settings-outline" as const,
            action: () => router.push("/settings"),
          },
        ].map((item) => (
          <Pressable
            key={item.title}
            accessibilityRole="button"
            className="mb-3 flex-row items-center rounded-2xl bg-white p-4"
            onPress={item.action}
          >
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
              <Ionicons name={item.icon} size={22} color="#0f766e" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="font-semibold text-slate-900">{item.title}</Text>
              <Text className="mt-1 text-xs text-slate-500">{item.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
          </Pressable>
        ))}
      </View>

      <View className="mx-5 mt-5">
        <Pressable
          accessibilityRole="button"
          className="items-center rounded-xl border border-red-200 bg-white px-5 py-4"
          onPress={() => {
            setSignOutError(null);
            setConfirmSignOutVisible(true);
          }}
        >
          <Text className="font-semibold text-red-700">Sign out</Text>
        </Pressable>
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => {
          if (!signingOut) {
            setConfirmSignOutVisible(false);
          }
        }}
        transparent
        visible={confirmSignOutVisible}
      >
        <View className="flex-1 items-center justify-center bg-black/50 px-6">
          <View className="w-full max-w-sm rounded-3xl bg-white p-6">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <Ionicons name="log-out-outline" size={24} color="#b91c1c" />
            </View>
            <Text className="mt-4 text-xl font-bold text-slate-900">
              Sign out?
            </Text>
            <Text className="mt-2 text-sm leading-5 text-slate-600">
              This will lock your local profile. Your saved finance data will
              remain on this device.
            </Text>
            {signOutError && (
              <Text className="mt-3 text-sm text-red-700">{signOutError}</Text>
            )}
            <View className="mt-6 flex-row">
              <Pressable
                accessibilityRole="button"
                className="mr-2 flex-1 items-center rounded-xl bg-slate-100 px-4 py-3"
                disabled={signingOut}
                onPress={() => setConfirmSignOutVisible(false)}
              >
                <Text className="font-semibold text-slate-700">Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                className="ml-2 flex-1 flex-row items-center justify-center rounded-xl bg-red-700 px-4 py-3"
                disabled={signingOut}
                onPress={() => void handleSignOut()}
              >
                {signingOut && (
                  <ActivityIndicator size="small" color="white" />
                )}
                <Text className="ml-2 font-semibold text-white">
                  {signingOut ? "Signing out…" : "Sign out"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </PageShell>
  );
}
