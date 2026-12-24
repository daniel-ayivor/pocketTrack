import type { PropsWithChildren } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PageShellProps = PropsWithChildren<{
  eyebrow: string;
  title: string;
  subtitle: string;
  onBack?: () => void;
}>;

export function PageShell({
  eyebrow,
  title,
  subtitle,
  onBack,
  children,
}: PageShellProps) {
  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-5 pb-6 pt-5">
          {onBack && (
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              className="mb-5 h-10 w-10 items-center justify-center rounded-full bg-white"
              onPress={onBack}
            >
              <Ionicons name="arrow-back" size={20} color="#0f172a" />
            </Pressable>
          )}
          <Text className="text-sm font-semibold text-teal-700">{eyebrow}</Text>
          <Text className="mt-1 text-2xl font-bold text-slate-900">{title}</Text>
          <Text className="mt-2 text-sm leading-5 text-slate-500">{subtitle}</Text>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
