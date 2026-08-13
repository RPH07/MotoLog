import { colors } from "@/app/theme/colors";
import type { RootState } from "@/store";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { StyleSheet } from "react-native";
import { useSelector } from "react-redux";

export default function TabLayout() {
  const hasCompletedOnboarding = useSelector(
    (state: RootState) => state.maintenance.hasCompletedOnboarding,
  );

  if(!hasCompletedOnboarding) {
    return <Redirect href="/onboarding" />;
  }
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accentPrimary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Beranda",
          tabBarIcon: ({ color, size }) => (
            <Feather color={color} name="home" size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="oil"
        options={{
          title: "Oli",
          tabBarIcon: ({ color, size }) => (
            <Feather color={color} name="droplet" size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="service"
        options={{
          title: "Servis",
          tabBarIcon: ({ color, size }) => (
            <Feather color={color} name="tool" size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="fuel"
        options={{
          title: "Bensin",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons color={color} name="local-gas-station" size={size} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.borderSubtle,
    borderTopWidth: 1,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
  },
});
