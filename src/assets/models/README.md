# Base rig setup

The app poses one shared rigged humanoid rather than sculpting meshes from
scratch (see the root README for why). You need to supply that base GLB.

## Where to get a free rigged humanoid

- **Mixamo** (mixamo.com, free with Adobe account) — download any
  character in **T-pose**, FBX format, then convert to GLB (e.g. with
  [Blender](https://www.blender.org/) or an online FBX→GLB converter).
  Mixamo characters use a consistent, well-documented bone naming scheme
  (`mixamorig:Hips`, `mixamorig:Spine`, etc.) which makes bone lookup in
  `HumanoidViewer.tsx` straightforward.
- **Ready Player Me** (readyplayer.me) — generates a rigged GLB directly,
  no conversion needed. Good if you also want quick avatar customization
  later.
- **Sketchfab** — search "rigged humanoid CC0" or "CC-BY" and filter by
  downloadable + rigged. Check the license before bundling in-app.

## Keep it lightweight

- Aim for **under 5MB** per base rig GLB, ideally 1–2MB.
- Target **5,000–15,000 triangles**. Higher looks nicer in a still
  screenshot but will hurt frame rate once multiple models are in one
  scene (Requirement 2).
- Use a single 1K or 2K texture atlas rather than many separate maps.
- Bake normal/roughness maps rather than relying on high geometric detail
  for realism — this is how you get "realistic" without "heavy."

## Registering it

1. Place the file at `src/assets/models/base_humanoid_v1.glb`.
2. In `src/screens/ModelEditorScreen.tsx`, set:
   ```ts
   const BASE_RIG_URI = require("../assets/models/base_humanoid_v1.glb");
   ```
   (`useGLTF` from drei accepts both bundled `require()` assets and
   remote/file URIs, which is also how you'd load user-imported props.)
3. Confirm the bone names in `applyBoneTransforms` (in
   `HumanoidViewer.tsx`) match your rig's actual skeleton — open the GLB
   in Blender or a GLB inspector to check names if they're not Mixamo's.

## Adding more rigs later

Multiple base rigs (different body types) are supported by the schema
already — `ModelPose.baseRigId` just needs to point at a different
registered rig ID. Keep a small lookup map (rig ID → asset URI) once you
have more than one.
