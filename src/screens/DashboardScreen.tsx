import React from "react";
import { ScrollView, Text, StyleSheet, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScaffold } from "@/components/ui/ScreenScaffold";
import { SystemPanel } from "@/components/ui/SystemPanel";
import { SystemButton } from "@/components/ui/SystemButton";
import { colors, spacing, typography } from "@/theme";
import { RootStackParamList } from "@/navigation/types";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function DashboardScreen() {
  const navigation = useNavigation<Nav>();

  return (
    <ScreenScaffold
      title="Solo Forge"
      subtitle="Build. Pose. Animate. Export."
    >
      <ScrollView contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xxl }}>
        <SystemPanel glow="violet">
          <Text style={styles.panelTitle}>New Model</Text>
          <Text style={styles.panelBody}>
            Start from the base rig and pose a fresh model — a yoga
            pose, a workout position, anything.
          </Text>
          <SystemButton
            label="Create Model"
            onPress={() => navigation.navigate("ModelEditor", {})}
            style={{ marginTop: spacing.md }}
          />
        </SystemPanel>

        <SystemPanel glow="cyan">
          <Text style={styles.panelTitle}>New Animation</Text>
          <Text style={styles.panelBody}>
            String saved poses into a keyframe sequence and preview the
            motion.
          </Text>
          <SystemButton
            label="Open Timeline"
            variant="secondary"
            onPress={() => navigation.navigate("TimelineEditor", {})}
            style={{ marginTop: spacing.md }}
          />
        </SystemPanel>

        <SystemPanel>
          <Text style={styles.panelTitle}>New Scene</Text>
          <Text style={styles.panelBody}>
            Place multiple posed/animated models together with props and
            a background — for group choreography like a dance.
          </Text>
          <SystemButton
            label="Open Scene Composer"
            variant="secondary"
            onPress={() => navigation.navigate("SceneComposer", {})}
            style={{ marginTop: spacing.md }}
          />
        </SystemPanel>

        <View style={styles.footerRow}>
          <SystemButton
            label="Settings"
            variant="ghost"
            onPress={() => navigation.navigate("Settings")}
          />
        </View>
      </ScrollView>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  panelTitle: {
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  panelBody: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    lineHeight: 19,
  },
  footerRow: {
    alignItems: "center",
    marginTop: spacing.sm,
  },
});
