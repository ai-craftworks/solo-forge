import React, { useCallback, useState } from "react";
import { FlatList, Text, View, StyleSheet, Pressable } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScaffold } from "@/components/ui/ScreenScaffold";
import { SystemButton } from "@/components/ui/SystemButton";
import { colors, spacing, typography, radii } from "@/theme";
import { RootStackParamList } from "@/navigation/types";
import { Scene } from "@/types/domain";
import { listScenes } from "@/db/sceneRepository";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function SceneComposerListScreen() {
  const navigation = useNavigation<Nav>();
  const [scenes, setScenes] = useState<Scene[]>([]);

  useFocusEffect(
    useCallback(() => {
      setScenes(listScenes());
    }, [])
  );

  return (
    <ScreenScaffold
      title="Scenes"
      subtitle="Group choreography — multiple models, props, backgrounds"
    >
      <SystemButton
        label="New Scene"
        onPress={() => navigation.navigate("SceneComposer", {})}
        style={{ marginBottom: spacing.md }}
      />
      <FlatList
        data={scenes}
        keyExtractor={(s) => s.id}
        contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.xxl }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              No scenes yet. A scene is where you bring multiple posed or
              animated models together — e.g. a group dance.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              navigation.navigate("SceneComposer", { sceneId: item.id })
            }
          >
            <Text style={styles.rowTitle}>{item.name}</Text>
            <Text style={styles.rowMeta}>
              {item.models.length} model{item.models.length !== 1 ? "s" : ""} ·{" "}
              {item.props.length} prop{item.props.length !== 1 ? "s" : ""}
            </Text>
          </Pressable>
        )}
      />
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.bgPanel,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.md,
  },
  rowTitle: {
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
    fontSize: typography.sizes.md,
  },
  rowMeta: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    marginTop: 2,
  },
  empty: {
    padding: spacing.xxl,
    alignItems: "center",
  },
  emptyText: {
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
});
