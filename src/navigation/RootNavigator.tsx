import React from "react";
import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { colors } from "@/theme";
import { RootStackParamList } from "./types";
import { TabNavigator } from "./TabNavigator";

import { ModelEditorScreen } from "@/screens/ModelEditorScreen";
import { TimelineEditorScreen } from "@/screens/TimelineEditorScreen";
import { SceneComposerScreen } from "@/screens/SceneComposerScreen";
import { SettingsScreen } from "@/screens/SettingsScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bgBase,
    card: colors.bgPanel,
    border: colors.borderSubtle,
    primary: colors.accentViolet,
    text: colors.textPrimary,
  },
};

export function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.bgPanel },
          headerTintColor: colors.textPrimary,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bgBase },
        }}
      >
        <Stack.Screen
          name="Tabs"
          component={TabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ModelEditor"
          component={ModelEditorScreen}
          options={{ title: "Pose Editor" }}
        />
        <Stack.Screen
          name="TimelineEditor"
          component={TimelineEditorScreen}
          options={{ title: "Animation Timeline" }}
        />
        <Stack.Screen
          name="SceneComposer"
          component={SceneComposerScreen}
          options={{ title: "Scene Composer" }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: "Settings" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
