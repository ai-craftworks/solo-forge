import React, { useCallback, useState } from "react";
import { FlatList, Text, View, StyleSheet, Image, Pressable } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenScaffold } from "@/components/ui/ScreenScaffold";
import { SystemButton } from "@/components/ui/SystemButton";
import { colors, spacing, typography, radii } from "@/theme";
import { RootStackParamList } from "@/navigation/types";
import { ModelPose } from "@/types/domain";
import { loadAllModels, removeModel } from "@/services/modelStorage";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ModelLibraryScreen() {
  const navigation = useNavigation<Nav>();
  const [poses, setPoses] = useState<ModelPose[]>([]);

  useFocusEffect(
    useCallback(() => {
      setPoses(loadAllModels());
    }, [])
  );

  function handleDelete(id: string) {
    removeModel(id);
    setPoses(loadAllModels());
  }

  return (
    <ScreenScaffold title="Model Library" subtitle={`${poses.length} saved poses`}>
      <FlatList
        data={poses}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ gap: spacing.md }}
        contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xxl }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              No models yet. Create one from the Dashboard.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => navigation.navigate("ModelEditor", { poseId: item.id })}
          >
            {item.thumbnailUri ? (
              <Image source={{ uri: item.thumbnailUri }} style={styles.thumb} />
            ) : (
              <View style={[styles.thumb, styles.thumbPlaceholder]}>
                <Text style={styles.thumbPlaceholderText}>◈</Text>
              </View>
            )}
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.name}
            </Text>
            {item.tags.length > 0 && (
              <Text style={styles.cardTags} numberOfLines={1}>
                {item.tags.join(" · ")}
              </Text>
            )}
            <SystemButton
              label="Delete"
              variant="danger"
              onPress={() => handleDelete(item.id)}
              style={{ marginTop: spacing.xs }}
            />
          </Pressable>
        )}
      />
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.bgPanel,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.sm,
  },
  thumb: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: radii.md,
    backgroundColor: colors.bgVoid,
    marginBottom: spacing.xs,
  },
  thumbPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  thumbPlaceholderText: {
    color: colors.textMuted,
    fontSize: 28,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
    fontSize: typography.sizes.sm,
  },
  cardTags: {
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
  },
});
