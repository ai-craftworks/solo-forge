import React from "react";
import { Text } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { colors } from "@/theme";
import { RootTabParamList } from "./types";

import { DashboardScreen } from "@/screens/DashboardScreen";
import { ModelLibraryScreen } from "@/screens/ModelLibraryScreen";
import { SceneComposerListScreen } from "@/screens/SceneComposerListScreen";
import { ExportsScreen } from "@/screens/ExportsScreen";

const Tab = createBottomTabNavigator<RootTabParamList>();

const ICONS: Record<keyof RootTabParamList, string> = {
  Dashboard: "⌂",
  Library: "☰",
  Compose: "◈",
  Exports: "⇩",
};

export function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bgPanel,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.accentViolet,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color }) => (
          <Text style={{ color, fontSize: 20 }}>
            {ICONS[route.name as keyof RootTabParamList]}
          </Text>
        ),
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen
        name="Library"
        component={ModelLibraryScreen}
        options={{ title: "Models" }}
      />
      <Tab.Screen
        name="Compose"
        component={SceneComposerListScreen}
        options={{ title: "Scenes" }}
      />
      <Tab.Screen
        name="Exports"
        component={ExportsScreen}
        options={{ title: "Exports" }}
      />
    </Tab.Navigator>
  );
}
