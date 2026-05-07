# Scene Engine

> An AI-native cinematic web experience engine. Prompts and motion-brush doodles become interactive 3D scenes.

This is the Phase 0–2 prototype: a working SceneGraph runtime, three example scenes, AI prompt-to-scene generation, AI natural-language scene edits, and the **Motion Brush** — draw on the canvas to choreograph behavior.

## Quick start

```bash
cp .env.example .env.local       # add ANTHROPIC_API_KEY
npm install
npm run dev                      # http://localhost:3000
```

## Modes

- **View** — watch the cinematic. Scroll the page or drag the bottom scrubber.
- **Draw** — pick a motion brush from the left rail, doodle on the canvas. The brain converts your stroke into scene-graph edits.
- **Inspect** — click any object to select it, type natural-language tweaks like "slower" or "more glow".

## Architecture

```
engine/
  types.ts             # zod-validated SceneGraph schema
  runtime/
    SceneRuntime.tsx   # R3F canvas
    SceneObjectView.tsx
    Geometry.tsx, Material.tsx
    CameraRig.tsx, Lights.tsx, PostFx.tsx
    BrushStrokes.tsx
    cameraBridge.ts    # 2D→3D unprojection for Motion Brush
    resolveState.ts    # timeline progress → object state lerp
    easing.ts
    patch.ts
    store.ts           # zustand
  ai/
    sceneSchemaPrompt.ts
    anthropic.ts
  scenes/              # built-in example scenes
app/
  api/generate-scene/route.ts   # prompt → SceneGraph
  api/edit-scene/route.ts       # NL → JSON patch
  api/brush-to-patch/route.ts   # (brush, stroke, caption) → JSON patch
  page.tsx, layout.tsx, globals.css
components/
  Studio.tsx, PromptBar.tsx, SceneSwitcher.tsx,
  ModeToggle.tsx, BrushPalette.tsx, DrawingOverlay.tsx,
  Inspector.tsx, Scrubber.tsx, ScrollDriver.tsx
```

## SceneGraph (the core abstraction)

Every scene is a JSON document validated by `engine/types.ts`. The R3F runtime renders any valid SceneGraph, so the AI never touches Three.js — it only emits/edits JSON.

Key concepts:

- **objects[]** — primitives (`box`, `sphere`, `torus`, `torusKnot`, `icosahedron`, …) with materials (`chrome`, `glow`, `glass`, `plasma`, `matte`, `obsidian`, `hologram`, `wireframe`).
- **alive{}** — continuous behaviors (`breathe`, `float`, `spin`, `hop`, `wobble`, `pulse`, `jitter`) that make primitives feel sentient.
- **morph{}** — `targetGeometry` + `progress` 0..1; runtime cross-fades between source and target geometry.
- **timeline[]** — events with `at` (0..1 scroll progress), `duration`, `target`, eased lerps to position/rotation/scale/opacity/emissiveIntensity/morphProgress.
- **camera.scrollPath** — keyframed dolly that re-frames the scene as the user scrolls.
- **postFx** — bloom, chromatic aberration, vignette.
- **brushStrokes[]** — Motion Brush polylines stored on the scene for replay.

## Motion Brush (Phase 2)

Eight brushes:

- **Path** — object follows your stroke as scroll progresses.
- **Swirl** — orbit around the stroke's centroid.
- **Pulse** — paint a rhythm zone (breathe / hop / glitch).
- **Glow** — add bloom & emissive intensity along the stroke.
- **Crack** — fracture nearby geometry along the stroke.
- **Morph** — sweep target geometry along the stroke.
- **Scatter** — spawn particles distributed across the stroke.
- **Anchor** — pin object so AI can't move it.

The drawing layer captures pointer polylines, projects them into 3D via `unprojectToPlaneZ0` (raycast onto the z=0 plane using the live camera matrix), then `POST /api/brush-to-patch` returns a SceneGraph patch which is applied immediately.

## Roadmap

- **Phase 0 ✓** — SceneGraph, runtime, alive primitives, three example scenes.
- **Phase 1 ✓** — AI generation + NL edits.
- **Phase 2 ✓** — Motion Brush.
- **Phase 3** — Visual inspector tweaks (numeric sliders, gizmos), undo/redo UI.
- **Phase 4** — Performance pass (instancing, mobile fallbacks), export to standalone Next.js codebase.

## License

Private prototype.
