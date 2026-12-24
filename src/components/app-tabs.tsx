
import { NativeTabs } from "expo-router/native-tabs";

export default function AppTabs() {
  const accentColor = "#0D9488";

  return (
    <NativeTabs
      backgroundColor="#F8FAFC"
      indicatorColor="#CCFBF1"
      tintColor={accentColor}
      labelStyle={{
        selected: {
          color: accentColor,
          fontSize: 11,
          fontWeight: "700",
        },
      }}
    >
      {/* Home */}
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "house",
            selected: "house.fill",
          }}
          md={{
            default: "home",
            selected: "home_filled",
          }}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="wallets">
        <NativeTabs.Trigger.Label>Wallets</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "wallet.bifold",
            selected: "wallet.bifold.fill",
          }}
          md={{
            default: "account_balance_wallet",
            selected: "account_balance_wallet",
          }}
        />
      </NativeTabs.Trigger>


 <NativeTabs.Trigger name="budget">
        <NativeTabs.Trigger.Label>Budget</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "chart.pie",
            selected: "chart.pie.fill",
          }}
          md={{
            default: "pie_chart_outline",
            selected: "pie_chart",
          }}
        />
      </NativeTabs.Trigger>

      {/* Statistic */}
      <NativeTabs.Trigger name="statistic">
        <NativeTabs.Trigger.Label>Statistic</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "chart.bar",
            selected: "chart.bar.fill",
          }}
          md={{
            default: "bar_chart",
            selected: "bar_chart",
          }}
        />
      </NativeTabs.Trigger>
      {/* Settings */}
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "gearshape",
            selected: "gearshape.fill",
          }}
          md={{
            default: "settings",
            selected: "settings",
          }}
        />
      </NativeTabs.Trigger>

      {/* Profile */}
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{
            default: "person.crop.circle",
            selected: "person.crop.circle.fill",
          }}
          md={{
            default: "account_circle",
            selected: "account_circle",
          }}
        />
      </NativeTabs.Trigger>

      {/* Budget */}
    
 
    </NativeTabs>
  );
}
   