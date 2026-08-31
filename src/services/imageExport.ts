import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import { captureRef } from "react-native-view-shot";
import { recordExport } from "@/db/exportRepository";

const EXPORTS_DIR = `${FileSystem.documentDirectory}exports/images/`;

async function ensureExportsDir() {
  const info = await FileSystem.getInfoAsync(EXPORTS_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(EXPORTS_DIR, { intermediates: true });
  }
}

/**
 * Captures the given view ref (should wrap the <Canvas>) as a PNG,
 * saves it into app storage + the device gallery, and records it.
 */
export async function exportViewAsImage(
  viewRef: React.RefObject<any>,
  sourceId: string
): Promise<string> {
  await ensureExportsDir();

  const tempUri = await captureRef(viewRef, {
    format: "png",
    quality: 1,
  });

  const filename = `pose_${sourceId}_${Date.now()}.png`;
  const dest = `${EXPORTS_DIR}${filename}`;
  await FileSystem.copyAsync({ from: tempUri, to: dest });

  const permission = await MediaLibrary.requestPermissionsAsync();
  if (permission.granted) {
    await MediaLibrary.saveToLibraryAsync(dest);
  }

  recordExport({
    id: `export_${Date.now()}`,
    kind: "image",
    sourceId,
    fileUri: dest,
    createdAt: new Date().toISOString(),
  });

  return dest;
}
