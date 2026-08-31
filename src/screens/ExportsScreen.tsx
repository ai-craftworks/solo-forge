import React, { useCallback, useState } from "react";
import { FlatList, Text, View, StyleSheet } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { ScreenScaffold } from "@/components/ui/ScreenScaffold";
import { colors, spacing, typography, radii } from "@/theme";
import { ExportRecord } from "@/types/domain";
import { listExports } from "@/db/exportRepository";

export function ExportsScreen() {
  const [exports, setExports] = useState<ExportRecord[]>([]);

  useFocusEffect(
    useCallback(() => {
      setExports(listExports());
    }, [])
  );

  return (
    <ScreenScaffold title="Exports" subtitle={`${exports.length} saved files`}>
      <FlatList
        data={exports}
        keyExtractor={(e) => e.id}
        contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.xxl }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              Nothing exported yet. Save a pose as an image, or an
              animation as a GIF, and it'll show up here.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.kindBadge}>
              <Text style={styles.kindBadgeText}>{item.kind.toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fileName} numberOfLines={1}>
                {item.fileUri.split("/").pop()}
              </Text>
              <Text style={styles.date}>
                {new Date(item.createdAt).toLocaleString()}
              </Text>
            </View>
          </View>
        )}
      />
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.bgPanel,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    padding: spacing.md,
  },
  kindBadge: {
    backgroundColor: colors.accentVioletDim,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  kindBadgeText: {
    color: colors.textPrimary,
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  fileName: {
    color: colors.textPrimary,
    fontSize: typography.sizes.sm,
  },
  date: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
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
