# MEP Concept Designer — Fundamentals

Working name: **MEP Concept Designer**.
Status: fundamentals settled on 2026-12-15. This document is the reference for every design and build
decision. Change it deliberately (and in a commit of its own) when a fundamental changes.

## 1. What it is

A visual MEP concept designer for MEP consultants. It covers the phase **before any drafting**: the
consultant chooses which MEP disciplines go into the building and defines a concept per discipline
(ventilation strategy, heating/cooling, where the main plant goes, electrical topology, etc.).

MEPSketcher (app.mepsketcher.com, PDF-based MEP drafting) is set aside for now. Any connection between the
two products is worked out later; do not design for MEPSketcher compatibility yet.

## 2. Product

- **Target:** small and mid-sized Dutch MEP consultancies. Netherlands first; other countries later.
- **Business case:** give the whole market the kind of internal concept tooling that large consultancies have.
- **Positioning:** existing tools (Vabi, TVVL Klimaatinstallatiecheck, Hysopt) are technical and need a lot
  of input. This product must be usable immediately and be very visual.

## 3. UX principles

Check every UI and feature decision against these.

1. **Start right away.** The app opens on a default building template with a full concept already visible.
   No empty screen, no setup forms.
2. **Defaults are expert content.** The default concept must look like something a Dutch consultant would
   actually propose.
3. **Every choice is reflected visually and instantly**, ideally with a short transition so you see *what*
   changed.
4. **Little text at the top level.** Decisions are visual cards with icons and 2–3 pros/cons. One consistent
   icon language.
5. **Progressive disclosure.** Easy on top; any element can be opened to see and override its assumptions.
6. **Rules warn, never block.** Incompatible choices get an orange marker and a one-line explanation.
7. **Safe to experiment.** Unlimited undo, "duplicate as variant", compare variants side by side.
8. **Polished, presentation-quality visuals.** Shown to architects, clients and office management; the
   product has to sell itself.

## 4. Proof-of-concept scope

### In scope
- **Building type:** office only.
- **Disciplines:** climate (ventilation, heating, cooling) and electrical distribution.
- **Geometry:** an abstract building stack — floors × sections, cores/shafts, technical spaces such as roof
  and basement. No floor plans.
- **Concept + calculation:** qualitative concept decisions plus a hidden calculation layer:
  floor area + number of people → loads/airflows → total capacities of central equipment (AHUs, panels,
  pumps) → space claims (plant-room m², shaft sizes).
  - Per discipline the user can override a calculated value.
  - Calculated and overridden values are shown differently.
- **Top-level project inputs:** total floor area and number of people (template defaults).
- **Standards:** calculations and regulations follow Dutch standards, behind a swappable country-standard
  layer.
- **Language:** English code and data model. UI in English with a switch to Dutch. No hard-coded UI strings.
- **Platform:** single user, web app, tested in Chrome/Edge only.
- **Storage:** auto-save in the browser (IndexedDB) plus export/import of one file holding all projects.
- **Content** (decision trees, rules, default concepts, rule-of-thumb values) is supplied by the product
  owner. Until delivered, use **clearly marked placeholders** that are easy to replace.

### Out of scope (for now)
Concept report, BENG/Bbl checks, collaboration, other building types and disciplines, floor plans,
MEPSketcher integration, online storage.

### Validation goal
A consultant builds an office concept they would present, **in under 15 minutes, without training**.

## 5. Core idea of the model

**Model the decisions, not geometry.** There is one model, and every view is generated from it — never drawn
by hand.

Views derived from the model:
- **Building stack / schematic section** (main canvas): plant placed on floors, risers through the cores,
  disciplines as toggleable layers.
- **Energy chain:** source → generation → storage → distribution → emission, as icon blocks.
- **Electrical topology tree**, generated from the topology choice.
- **Decision cards** per choice.

## 6. Tech stack

Same stack as MEPSketcher:
- TypeScript everywhere.
- PixiJS v8 (WebGPU with WebGL fallback) where a GPU scene is warranted.
- pnpm workspaces + Turborepo.
- Layered architecture:
  - `core` — headless domain model (no DOM, no rendering).
  - `render` — scene rendering of the model.
  - `ui` — React.
  - `platform` — web vs desktop.
- Tauri 2 for desktop comes later; do not build it now.
