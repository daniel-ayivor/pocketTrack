import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { useLocalAuth } from "@/components/local-auth-gate";
import { PageShell } from "@/components/page-shell";

const shortcuts = [
  {
    title: "Profile",
    detail: "Your local account and personal details",
    icon: "person-outline" as const,
    action: () => router.push("/profile"),
  },
  {
    title: "Settings",
    detail: "Privacy, preferences, and app information",
    icon: "settings-outline" as const,
    action: () => router.push("/settings"),
  },
  {
    title: "Wallets",
    detail: "Manage accounts and saved balances",
    icon: "wallet-outline" as const,
    action: () => router.push("/wallets"),
  },
  {
    title: "Budgets",
    detail: "Review your spending limits",
    icon: "pie-chart-outline" as const,
    action: () => router.push("/budget"),
  },
  {
    title: "Statistics",
    detail: "See your monthly money flow",
    icon: "bar-chart-outline" as const,
    action: () => router.push("/statistic"),
  },
];

export default function MoreScreen() {
  const { profile } = useLocalAuth();

  return (
    <PageShell
      eyebrow="PocketTrack"
      title="More"
      subtitle="Your profile, preferences, and helpful shortcuts."
    >
      <Pressable
        accessibilityRole="button"
        className="mx-5 flex-row items-center rounded-3xl bg-teal-800 p-5"
        onPress={() => router.push("/profile")}
      >
        <View className="h-14 w-14 items-center justify-center rounded-full bg-white/15">
          <Ionicons name="person-outline" size={27} color="white" />
        </View>
        <View className="ml-4 flex-1">
          <Text className="text-xs font-semibold uppercase tracking-wide text-teal-100">
            Your profile
          </Text>
          <Text className="mt-1 text-lg font-bold text-white">
            {profile.name}
          </Text>
          <Text className="mt-1 text-sm text-teal-100">{profile.email}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="white" />
      </Pressable>

      <View className="mx-5 mt-7">
        <Text className="mb-3 text-lg font-bold text-slate-900">
          Account and app
        </Text>
        {shortcuts.map((item) => (
          <Pressable
            key={item.title}
            accessibilityRole="button"
            className="mb-3 min-h-20 flex-row items-center rounded-2xl bg-white px-4 py-4"
            onPress={item.action}
          >
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-teal-50">
              <Ionicons name={item.icon} size={22} color="#0f766e" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="font-semibold text-slate-900">{item.title}</Text>
              <Text className="mt-1 text-xs leading-4 text-slate-500">
                {item.detail}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
          </Pressable>
        ))}
      </View>

      <View className="mx-5 mt-2 rounded-2xl border border-teal-100 bg-teal-50 p-4">
        <View className="flex-row items-center">
          <Ionicons name="shield-checkmark-outline" size={20} color="#0f766e" />
          <Text className="ml-2 font-semibold text-teal-900">
            Your data stays on this device
          </Text>
        </View>
        <Text className="mt-2 text-sm leading-5 text-teal-800">
          Your PocketTrack finance data is saved locally in SQLite.
        </Text>
      </View>
    </PageShell>
  );
}
