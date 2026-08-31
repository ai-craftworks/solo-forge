# Solo Forge — 3D Pose & Animation Studio

A mobile app for building rigged human models, posing them, animating them
(solo or in groups), and exporting the results as images / GIFs / reusable
model data. Built with Expo, react-three-fiber, and SQLite. UI theme is
"Hunter System" — the same Solo Leveling-inspired dark/navy/violet aesthetic
as the Beyond app, reused here for visual consistency across your projects.

## Status

This is the **full scaffold**: navigation, database schema, theming, and
stubbed screens for every feature in the spec. The 3D posing/animation logic
itself (joint manipulation, keyframe interpolation, GIF frame capture) is
stubbed with clear `// TODO` markers and a working-but-minimal 3D viewer —
that's the next build pass once the shape of the app feels right.

## Why this architecture

- **No mesh sculpting.** True freeform 3D sculpting (Blender-style) isn't
  realistic on-device. Instead, the app ships with a rigged base humanoid
  (GLB + skeleton) and lets you customize proportions and pose joints. This
  is how every mobile "create a 3D character" app actually works under the
  hood (Mixamo, Ready Player Me, etc. all use this pattern).
- **"Raw model" = pose/skeleton data, not a re-exported mesh.** Since every
  model shares the same base rig, saving a model means saving bone
  transforms + customization params as JSON in SQLite, not a full GLB
  export. This is dramatically lighter and faster.
- **GIFs are the expensive part.** Frame-by-frame capture off a GLView and
  client-side GIF encoding is CPU-bound on phones. The export screen caps
  resolution/frame count for this reason — see `src/services/gifExport.ts`.
- **Realism vs. weight.** "As realistic as possible" is scoped to mean a
  well-optimized mid-poly rig with good normal/roughness maps, not
  photorealistic PBR — that would tank frame rate on mid-range Android
  devices, especially with multiple models in a scene.

## Tech stack

| Concern | Library |
|---|---|
| Framework | Expo SDK 54, React 19, React Native 0.81 |
| Navigation | @react-navigation v6 (stack + bottom tabs) |
| 3D rendering | expo-gl, @react-three/fiber, @react-three/drei, three |
| Database | expo-sqlite (same `safeAlter` migration pattern as Beyond) |
| Image export | react-native-view-shot |
| GIF export | gifenc |
| File storage | expo-file-system |

## Project structure

```
solo-forge/
├── App.tsx
├── src/
│   ├── theme/          # Hunter System color/typography tokens
│   ├── navigation/      # Tab + stack navigators, route types
│   ├── db/              # SQLite schema + safeAlter migrations
│   ├── screens/          # One screen per major feature
│   ├── components/3d/    # HumanoidViewer, JointGizmo, SceneStage
│   ├── components/ui/    # System-themed Button/Panel/Card primitives
│   ├── services/         # modelStorage, gifExport, imageExport
│   └── types/            # Shared TS types (Pose, Keyframe, Scene, etc.)
```

## Setup

```bash
npm install
npx expo start
```

You'll need to drop a rigged base humanoid GLB into `src/assets/models/`
(see `src/assets/models/README.md`) — I didn't bundle one since license
terms vary by source (Mixamo / Ready Player Me / Sketchfab CC models all
work, as long as they use a standard humanoid bone hierarchy).

## Roadmap (suggested next passes)

1. **Pose editor** — load the base rig, add tap-to-select-bone + rotation
   gizmo, save current pose to SQLite.
2. **Timeline** — string saved poses into keyframes with duration +
   interpolation, scrub/play the result.
3. **Scene composer** — place multiple posed models + prop GLBs in one
   scene, position/scale each.
4. **Export pipeline** — wire up `imageExport.ts` and `gifExport.ts` to the
   actual GLView content.
5. **Model library polish** — thumbnails, search/filter, folders/tags.
