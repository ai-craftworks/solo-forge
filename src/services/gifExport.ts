import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import { GIFEncoder, quantize, applyPalette } from "gifenc";
import { recordExport } from "@/db/exportRepository";
import { Animation } from "@/types/domain";

const EXPORTS_DIR = `${FileSystem.documentDirectory}exports/gifs/`;

async function ensureExportsDir() {
  const info = await FileSystem.getInfoAsync(EXPORTS_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(EXPORTS_DIR, { intermediates: true });
  }
}

/**
 * GIF export is the heaviest operation in the app — capturing N raw RGBA
 * frames off the GL context and encoding them client-side is CPU-bound on
 * a phone. These caps keep exports from freezing the UI or producing
 * multi-hundred-MB files. Tune once you've profiled on a real device.
 */
export const GIF_EXPORT_LIMITS = {
  maxWidth: 480,
  maxHeight: 480,
  maxFps: 15,
  maxDurationMs: 6000,
};

export interface CapturedFrame {
  data: Uint8Array; // RGBA pixels
  width: number;
  height: number;
}

/**
 * TODO (next build pass): drive this from the actual GLView.
 *
 * The real capture loop looks like:
 *   1. Seek the animation to time t (apply interpolated bone transforms).
 *   2. Render one frame to the offscreen/onscreen GL context.
 *   3. `gl.readPixels(...)` into a Uint8Array.
 *   4. Push that into `frames`.
 *   5. Advance t by (1000 / fps) and repeat until durationMs is covered.
 *
 * This function assumes that capture loop has already produced `frames`
 * and focuses purely on the encode + save step, which is the part that's
 * stable regardless of how frames get captured.
 */
export async function encodeFramesToGif(
  frames: CapturedFrame[],
  fps: number,
  sourceAnimationId: string
): Promise<string> {
  if (frames.length === 0) {
    throw new Error("No frames to encode");
  }

  await ensureExportsDir();

  const gif = GIFEncoder();
  const delayMs = Math.round(1000 / fps);

  for (const frame of frames) {
    const palette = quantize(frame.data, 256);
    const index = applyPalette(frame.data, palette);
    gif.writeFrame(index, frame.width, frame.height, {
      palette,
      delay: delayMs,
    });
  }
  gif.finish();

  const bytes = gif.bytes();
  const filename = `anim_${sourceAnimationId}_${Date.now()}.gif`;
  const dest = `${EXPORTS_DIR}${filename}`;

  // expo-file-system writes strings, so base64-encode the buffer.
  const base64 = arrayBufferToBase64(bytes);
  await FileSystem.writeAsStringAsync(dest, base64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const permission = await MediaLibrary.requestPermissionsAsync();
  if (permission.granted) {
    await MediaLibrary.saveToLibraryAsync(dest);
  }

  recordExport({
    id: `export_${Date.now()}`,
    kind: "gif",
    sourceId: sourceAnimationId,
    fileUri: dest,
    createdAt: new Date().toISOString(),
  });

  return dest;
}

export function clampAnimationForGifExport(animation: Animation) {
  return {
    ...animation,
    durationMs: Math.min(animation.durationMs, GIF_EXPORT_LIMITS.maxDurationMs),
  };
}

function arrayBufferToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  // React Native has global btoa via Expo's polyfills.
  return btoa(binary);
}
