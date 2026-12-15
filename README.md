# MEP Concept Designer

Visual MEP concept designer for MEP consultants — the phase before drafting.
Start with [docs/fundamentals.md](docs/fundamentals.md) and [docs/design/main-screen.md](docs/design/main-screen.md).

## Run

Requires Node 22+ and pnpm 10.

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # core + layout tests
pnpm typecheck
pnpm build
```

## Packages

| Package | Role |
|---------|------|
| `packages/core` (`@mcd/core`) | Headless domain model: building stack, concept decisions, NL standard (calculations), rules, derivation, undoable project store. No DOM. |
| `packages/render` (`@mcd/render`) | Pure layout: derived concept → positioned scene for the stack, energy chain and topology tree. Renderer-agnostic. |
| `packages/ui` (`@mcd/ui`) | React UI. Draws the scenes as SVG with `motion` transitions. Tokens, icons, i18n. |
| `apps/web` (`@mcd/web`) | Web platform entry (Vite). A Tauri desktop entry comes later. |

Data flow: `Project` (store, undo/redo) → `deriveConcept()` (quantities, plant, risers, chains,
topology, warnings) → `layout*()` → SVG. Every view is generated from the model.
