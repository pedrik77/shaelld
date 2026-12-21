# Expressive Dialogue Lab

A small Svelte 5 + Three.js browser prototype for reactive character dialogue and facial-expression experimentation.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

## What is included

- Svelte 5 runes (`$state`, `$props`) for character state.
- A Three.js portrait rendered inside a dialogue card.
- Semantic expression presets: neutral, curious, amused, sad, angry, embarrassed and skeptical.
- Live sliders for brow, eye, mouth, jaw and gaze parameters.
- Smooth interpolation in the Three.js render loop (not 60fps Svelte state updates).
- Simple dialogue choices that change the character's line and expression.

## Important prototype limitation

The current portrait is a procedural, stylised 3D head made from simple Three.js meshes. Its controls animate facial elements independently; this is a working interaction prototype, **not yet a production facial rig or an ARKit/FACS-compatible morph-target character**.

The next step is to replace the procedural head with a properly rigged GLB character whose morph targets are mapped to a stable expression vocabulary. Keep `Character` as the semantic state layer and implement a GLB-specific renderer adapter behind `CharacterPortrait`.

## Suggested next steps

1. Load a licensed GLB head with facial morph targets.
2. Map ARKit-style channels or FACS-inspired controls to its morph target dictionary.
3. Add blink and gaze behaviours with independent animation tracks.
4. Add per-character identity and personality parameters.
5. Connect dialogue events to expression timelines.
