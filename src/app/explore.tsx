import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { PageShell } from "@/components/page-shell";

const tools = [
  {
    title: "Build a spending plan",
    detail: "Set limits and keep an eye on category spending.",
    icon: "pie-chart-outline" as const,
    tint: "bg-violet-50",
    action: () => router.push("/budget"),
  },
  {
    title: "Understand your cash flow",
    detail: "Compare this month’s income and expenses.",
    icon: "analytics-outline" as const,
    tint: "bg-emerald-50",
    action: () => router.push("/statistic"),
  },
  {
    title: "Bring your accounts together",
    detail: "Save wallets and keep balances up to date.",
    icon: "wallet-outline" as const,
    tint: "bg-teal-50",
    action: () => router.push("/wallets"),
  },
];

export default function ExploreScreen() {
  return (
    <PageShell
      eyebrow="Make it yours"
      title="Explore PocketTrack"
      subtitle="Simple tools to help you stay on top of everyday money."
    >
      <View className="mx-5 rounded-3xl bg-slate-900 p-6">
        <Text className="text-sm font-semibold text-teal-300">
          A little progress adds up
        </Text>
        <Text className="mt-3 text-2xl font-bold leading-8 text-white">
          Start with one wallet and build from there.
        </Text>
        <Text className="mt-3 text-sm leading-5 text-slate-300">
          Add accounts, record what comes in and goes out, then use your
          activity to spot patterns.
        </Text>
        <Pressable
          accessibilityRole="button"
          className="mt-5 self-start rounded-xl bg-teal-600 px-4 py-3"
          onPress={() => router.push("/wallets")}
        >
          <Text className="font-semibold text-white">Set up a wallet</Text>
        </Pressable>
      </View>

      <View className="mx-5 mt-8">
        <Text className="mb-4 text-lg font-bold text-slate-900">
          Explore tools
        </Text>
        {tools.map((tool) => (
          <Pressable
            key={tool.title}
            accessibilityRole="button"
            className="mb-3 flex-row items-center rounded-2xl bg-white p-4"
            onPress={tool.action}
          >
            <View
              className={`h-12 w-12 items-center justify-center rounded-xl ${tool.tint}`}
            >
              <Ionicons name={tool.icon} size={23} color="#0f766e" />
            </View>
            <View className="ml-3 flex-1">
              <Text className="font-semibold text-slate-900">{tool.title}</Text>
              <Text className="mt-1 text-xs leading-4 text-slate-500">
                {tool.detail}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
          </Pressable>
        ))}
      </View>
    </PageShell>
  );
}
