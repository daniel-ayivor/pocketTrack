import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  Text,
  View,
} from "react-native";

import { useLocalAuth } from "@/components/local-auth-gate";
import { PageShell } from "@/components/page-shell";
import {
  getAppPreferences,
  setBalancesHidden,
} from "@/service/preferences.service";

const settingsItems = [
  {
    title: "Wallets and balances",
    detail: "Review accounts saved on this device",
    icon: "wallet-outline" as const,
    action: () => router.push("/wallets"),
  },
  {
    title: "Budgets",
    detail: "Check category spending limits",
    icon: "pie-chart-outline" as const,
    action: () => router.push("/budget"),
  },
  {
    title: "Statistics",
    detail: "Review monthly income and expenses",
    icon: "bar-chart-outline" as const,
    action: () => router.push("/statistic"),
  },
];

export default function SettingsScreen() {
  const { profile, signOut } = useLocalAuth();
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [confirmSignOutVisible, setConfirmSignOutVisible] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [hideBalances, setHideBalances] = useState(false);
  const [preferenceError, setPreferenceError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getAppPreferences()
        .then((preferences) => {
          if (active) {
            setHideBalances(preferences.hideBalances);
            setPreferenceError(null);
          }
        })
        .catch((error: unknown) => {
          if (active) {
            setPreferenceError(
              error instanceof Error
                ? error.message
                : "Could not load preferences."
            );
          }
        });

      return () => {
        active = false;
      };
    }, [])
  );

  async function toggleHiddenBalances() {
    const nextValue = !hideBalances;
    try {
      await setBalancesHidden(nextValue);
      setHideBalances(nextValue);
      setPreferenceError(null);
    } catch (error) {
      setPreferenceError(
        error instanceof Error ? error.message : "Could not save this setting."
      );
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError(null);
    try {
      await signOut();
      setConfirmSignOutVisible(false);
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : "Could not sign out."
      );
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <PageShell
      eyebrow="Personalize"
      title="Settings"
      subtitle="Manage your app details and understand how your data is stored."
      onBack={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace("/more");
        }
      }}
    >
      <View className="mx-5 rounded-3xl bg-teal-800 p-6">
        <View className="h-11 w-11 items-center justify-center rounded-xl bg-white/10">
          <Ionicons name="shield-checkmark-outline" size={23} color="#5eead4" />
        </View>
        <Text className="mt-4 text-lg font-bold text-white">Your data stays local</Text>
        <Text className="mt-2 text-sm leading-5 text-slate-300">
          Wallets, budgets, and transactions are stored in the app’s on-device
          SQLite database.
        </Text>
      </View>

      <View className="mx-5 mt-4 flex-row items-center rounded-2xl bg-white p-4">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-teal-50">
          <Ionicons name="person-outline" size={22} color="#0f766e" />
        </View>
        <View className="ml-3 flex-1">
          <Text className="font-semibold text-slate-900">{profile.name}</Text>
          <Text className="mt-1 text-xs text-slate-500">{profile.email}</Text>
        </View>
        <Text className="text-xs font-semibold text-teal-700">LOCAL</Text>
      </View>

      <View className="mx-5 mt-8">
        <Text className="mb-4 text-lg font-bold text-slate-900">
          Money preferences
        </Text>
        <View className="mb-3 flex-row items-center rounded-2xl bg-white p-4">
          <View className="h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
            <Ionicons name="cash-outline" size={22} color="#0f766e" />
          </View>
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-slate-900">Display currency</Text>
            <Text className="mt-1 text-xs text-slate-500">
              Ghana cedi (GHS), shown to the nearest pesewa
            </Text>
          </View>
          <Text className="font-bold text-slate-700">GHS</Text>
        </View>
        <View className="flex-row items-center rounded-2xl bg-white p-4">
          <View className="h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
            <Ionicons name="eye-off-outline" size={22} color="#0f766e" />
          </View>
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-slate-900">Hide balances</Text>
            <Text className="mt-1 text-xs text-slate-500">
              Keep totals hidden on the home screen
            </Text>
          </View>
          <Pressable
            accessibilityLabel={
              hideBalances ? "Show balances on home" : "Hide balances on home"
            }
            accessibilityRole="switch"
            accessibilityState={{ checked: hideBalances }}
            className={`rounded-full px-3 py-2 ${
              hideBalances ? "bg-teal-700" : "bg-slate-100"
            }`}
            onPress={() => void toggleHiddenBalances()}
          >
            <Text
              className={`text-xs font-semibold ${
                hideBalances ? "text-white" : "text-slate-700"
              }`}
            >
              {hideBalances ? "On" : "Off"}
            </Text>
          </Pressable>
        </View>
        {preferenceError && (
          <Text className="mt-2 text-sm text-red-700">{preferenceError}</Text>
        )}
      </View>

      <View className="mx-5 mt-8">
        <Text className="mb-4 text-lg font-bold text-slate-900">
          Manage your finances
        </Text>
        {settingsItems.map((item) => (
          <Pressable
            key={item.title}
            accessibilityRole="button"
            className="mb-3 flex-row items-center rounded-2xl bg-white p-4"
            onPress={item.action}
          >
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-slate-100">
              <Ionicons name={item.icon} size={22} color="#0f766e" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="font-semibold text-slate-900">{item.title}</Text>
              <Text className="mt-1 text-xs text-slate-500">{item.detail}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
          </Pressable>
        ))}
      </View>

      <View className="mx-5 mt-8">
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
        <Text className="mt-3 text-center text-xs leading-5 text-slate-500">
          Signing out locks the local profile. Your finance data remains stored
          on this device.
        </Text>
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
