# AGENTS.md

Expo SDK 54 + react-three-fiber mobile app for building/posing/animating
rigged humanoids. **Scaffold stage**: navigation, SQLite schema, theme, and
stubbed screens exist; the 3D posing/animation logic (joint manipulation,
keyframe interpolation, GIF capture) is stubbed with `// TODO` markers.
See README.md for architecture rationale.

## Commands

- No lint, typecheck, or test scripts are configured. Verification is
  `npx tsc --noEmit` (uses `expo/tsconfig.base` with `strict: true`).
- Run the app: `npm install` then `npx expo start` (or `--android`/`--ios`).

## Key facts an agent will likely miss

- **Path alias** `@/*` maps to `src/*` (tsconfig paths). Use `@/...`
  imports, not relative `../` paths. `three` / r3f / drei must be imported
  from their **native** entrypoints (e.g. `@react-three/fiber/native`,
  `@react-three/drei/native`).
- **Base rig GLB is not bundled.** The app poses one shared rigged humanoid.
  Phil must be placed at `src/assets/models/base_humanoid_v1.glb` and
  registered in `ModelEditorScreen.tsx` (`BASE_RIG_URI`). `HumanoidViewer`
  renders a placeholder until that exists. Bone names in `applyBoneTransforms`
  (`src/components/3d/HumanoidViewer.tsx:22`) must match the GLB's skeleton
  (Mixamo uses `mixamorig:*`). See `src/assets/models/README.md`.
- **"Raw model" = pose/skeleton JSON, not a mesh export.** A saved
  `ModelPose` stores bone quaternions + BodyProportions as JSON in SQLite,
  not a re-exported GLB.
- **DB migrations are non-destructive.** `safeAlter()` in
  `src/db/database.ts:19` adds columns if missing; never write breaking
  `DROP`/destructive migrations. New tables are created idempotently in
  `initDatabase()`.
- **GIF export is the heavy path** (CPU-bound capture + client-side gifenc
  encode). `GIF_EXPORT_LIMITS` in `src/services/gifExport.ts:22` caps
  resolution/fps/duration. The `encodeFramesToGif` function exists and works;
  the actual GL frame-capture loop is the `// TODO` part.
- **Theme**: all colors/typography come from `@/theme` ("Hunter System",
  dark navy/violet). Colors are `as const` literal unions - use theme tokens,
  never hardcode hex in components.
- `App.tsx` must stay wrapped in `GestureHandlerRootView` + `SafeAreaProvider`
  (required by react-native-gesture-handler / safe-area-context).
- `babel.config.js` must NOT manually add any reanimated/worklets plugin —
  `babel-preset-expo` auto-adds `react-native-worklets/plugin` when Reanimated
  4 / `react-native-worklets` is installed (reanimated 4 removed the old
  `react-native-reanimated/plugin`). Keep `plugins` empty or preset-managed.
- `babel-preset-expo` must be a **top-level `devDependency`** (pinned to
  `~54.0.12`), not only a transitive dep of `expo`. Babel resolves presets
  relative to the root `babel.config.js`, so if it's missing from root
  `node_modules` you get `Cannot find module 'babel-preset-expo'` at bundle
  time.
- Fix `npm install` dependency conflicts by running `npx expo install --fix`
  (aligns all expo/sdk modules), not `--force`/`--legacy-peer-deps`. The
  original manifest was drifted: `react` must be `19.1.0` for `react-native@0.81.5`,
  and `@react-three/drei` needs `^10` (the 9.x line only supports fiber 8).
- **`.glb` files won't `require()` without Metro config.** Metro's default
  `assetExts` omits `glb`/`gltf`, so `require(".../X.glb")` throws
  `Unable to resolve`. `metro.config.js` extends `expo/metro-config` and pushes
  `"glb", "gltf"` onto `resolver.assetExts`. Without it, bundling any GLB fails.
