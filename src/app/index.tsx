import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const transactions = [
  {
    title: "Salary",
    category: "Income",
    date: "Today, 9:30 AM",
    amount: "+ GH₵ 4,500.00",
    icon: "wallet-outline" as const,
    income: true,
  },
  {
    title: "Grocery shopping",
    category: "Food",
    date: "Today, 11:45 AM",
    amount: "- GH₵ 250.00",
    icon: "cart-outline" as const,
    income: false,
  },
  {
    title: "Uber ride",
    category: "Transport",
    date: "Yesterday",
    amount: "- GH₵ 85.00",
    icon: "car-outline" as const,
    income: false,
  },
];

export default function HomeScreen() {
  return (
    <View className="flex-1 bg-slate-50">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 pt-16 pb-6">
          <View>
            <Text className="text-sm text-slate-500">
              Welcome back,
            </Text>
            <Text className="text-2xl font-bold text-slate-900">
              My Pocket 👋
            </Text>
          </View>

          <Pressable className="h-11 w-11 items-center justify-center rounded-full bg-white">
            <Ionicons name="notifications-outline" size={23} color="#0f172a" />
          </Pressable>
        </View>

        {/* Balance Card */}
        <View className="mx-5 rounded-3xl bg-slate-900 p-6">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-slate-300">
              Total Balance
            </Text>
            <Ionicons name="eye-outline" size={21} color="white" />
          </View>

          <Text className="mt-3 text-4xl font-bold text-white">
            GH₵ 12,450.00
          </Text>

          <View className="mt-6 flex-row items-center">
            <View className="rounded-full bg-emerald-500/20 px-3 py-1">
              <Text className="text-xs font-semibold text-emerald-400">
                + 12.5%
              </Text>
            </View>
            <Text className="ml-2 text-xs text-slate-400">
              Compared to last month
            </Text>
          </View>

          <View className="mt-7 flex-row justify-between border-t border-slate-700 pt-5">
            <View>
              <Text className="text-xs text-slate-400">Income</Text>
              <Text className="mt-1 text-lg font-semibold text-emerald-400">
                GH₵ 8,500
              </Text>
            </View>

            <View>
              <Text className="text-xs text-slate-400">Expenses</Text>
              <Text className="mt-1 text-lg font-semibold text-white">
                GH₵ 2,350
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View className="mt-8 px-5">
          <Text className="mb-4 text-lg font-bold text-slate-900">
            Quick Actions
          </Text>

          <View className="flex-row justify-between">
            {[
              { title: "Add Income", icon: "add-circle-outline" as const },
              { title: "Add Expense", icon: "remove-circle-outline" as const },
              { title: "Transfer", icon: "swap-horizontal-outline" as const },
              { title: "My Wallets", icon: "wallet-outline" as const },
            ].map((action) => (
              <Pressable
                key={action.title}
                className="w-[23%] items-center"
              >
                <View className="h-14 w-14 items-center justify-center rounded-2xl bg-white">
                  <Ionicons
                    name={action.icon}
                    size={25}
                    color="#0f766e"
                  />
                </View>
                <Text className="mt-2 text-center text-xs font-medium text-slate-600">
                  {action.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Recent Transactions */}
        <View className="mt-9 px-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900">
              Recent Transactions
            </Text>
            <Pressable>
              <Text className="text-sm font-semibold text-teal-700">
                See all
              </Text>
            </Pressable>
          </View>

          {transactions.map((item) => (
            <View
              key={item.title}
              className="mb-3 flex-row items-center rounded-2xl bg-white p-4"
            >
              <View className="h-12 w-12 items-center justify-center rounded-xl bg-slate-100">
                <Ionicons name={item.icon} size={22} color="#0f766e" />
              </View>

              <View className="ml-3 flex-1">
                <Text className="font-semibold text-slate-900">
                  {item.title}
                </Text>
                <Text className="mt-1 text-xs text-slate-500">
                  {item.category} · {item.date}
                </Text>
              </View>

              <Text
                className={`font-bold ${
                  item.income ? "text-emerald-600" : "text-slate-900"
                }`}
              >
                {item.amount}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      {/* <View className="absolute bottom-0 left-0 right-0 flex-row justify-around border-t border-slate-200 bg-white px-3 pb-7 pt-4">
        {[
          { title: "Home", icon: "home" as const },
          { title: "Transactions", icon: "receipt-outline" as const },
          { title: "Budgets", icon: "pie-chart-outline" as const },
          { title: "Profile", icon: "person-outline" as const },
        ].map((item, index) => (
          <Pressable key={item.title} className="items-center">
            <Ionicons
              name={item.icon}
              size={23}
              color={index === 0 ? "#0f766e" : "#94a3b8"}
            />
            <Text
              className={`mt-1 text-xs ${
                index === 0
                  ? "font-bold text-teal-700"
                  : "text-slate-400"
              }`}
            >
              {item.title}
            </Text>
          </Pressable>
        ))}
      </View> */}
    </View>
  );
}
