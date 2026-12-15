# Main screen — look & feel decisions

Decided with the product owner on 2026-12-15. See [fundamentals](../fundamentals.md) for the product principles.

## Layout

```
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│ ◆ MEP Concept Designer  Office·template │ Variant [A|B] Duplicate Compare │ ↶ ↷  ⚠ n  EN|NL │
├──────┬──────────────────────────────────────────────────────────────┬─────────────────────┤
│ Vent │ Inputs (area, people) │ Central capacities │ Space claims     │ <Discipline>        │
│ Heat ├──────────────────────────────────────────────────────────────┤  Decision group     │
│ Cool │                                                              │   [card] [card]     │
│ Elec │            BUILDING STACK (schematic section)                │   [card] [card]     │
│      │                                       [layer chips]          │  ⚠ one-line warning │
│ rail │──────────────────────────────────────────────────────────────│                     │
│      │  Energy chain | Electrical topology   (collapsible drawer)   │  ▸ Assumptions &    │
│      │                                                              │    overrides        │
└──────┴──────────────────────────────────────────────────────────────┴─────────────────────┘
```

- **Rail (left):** pick the discipline to edit. Hovering a rail item or a card highlights that
  discipline on the stack (the others fade).
- **Key figures (top):** inputs are editable in place; capacities and space claims are calculated.
  Overridden values show in the discipline colour with a ✎ tag. Changed values tween and flash.
- **Stack (centre):** flat schematic section. Plant as tiles on levels, risers in the core's shafts,
  ATES wells below the basement. Layer controls: **All** (chips toggle each discipline; emission
  is drawn in full on one *typical floor*, the other floors show a thin hint line) or **Selected
  only** (only the selected discipline is drawn, with full emission on every floor; chips then
  switch the selection).
- **Drawer (bottom):** the secondary view of the selected discipline only: its energy chain
  (source → generation → storage → distribution → emission), or for electrical the topology tree
  with compact boards (tag + kVA; full name in the tooltip). Collapsible.
- **Decision panel (right):** decision cards with icon and 2–3 pros/cons. Rule warnings show on the
  chosen card, as a one-line message, on the stack and in the drawer. Cards that *would* cause a
  warning carry a soft orange dot before you click. "Assumptions & overrides" is the progressive
  disclosure layer.

## Visual style: "light drawing sheet"

- Warm paper background, building in quiet warm greys, flat orthographic section (no isometric).
- **Colour only means a discipline, or orange for a warning.** UI chrome stays neutral.

| Role        | Colour    |
|-------------|-----------|
| Ventilation | `#16A3C7` cyan |
| Heating     | `#D8434B` red |
| Cooling     | `#2747A8` dark blue |
| Electrical  | `#2E9B57` green (yellow is unreadable on white and clashes with warnings) |
| Warning     | `#F29A1A` orange, always with a "!" badge |

- Typography: Inter (variable), tabular numbers.
- Icons: one glyph grammar (24 grid, 1.75 stroke, round caps). Lucide for generic UI icons, custom
  MEP glyphs in `packages/ui/src/icons/glyphs.tsx`, referenced by id from content and derived views.
- Motion: springs (~350 ms) for plant moving, shafts resizing and tree reflow; things that appear
  emerge from the item they replace (per-floor AHUs drop from the roof AHU; per-section sub-panels
  split off the per-floor panel). Moved or new tiles get a short pulse ring.

## Rendering: SVG, not PixiJS

The schematic has tens to a few hundred elements, needs crisp text at any zoom, DOM hit-testing,
easy transitions and (later) vector export for reports. SVG does all of that out of the box; PixiJS
is built for scenes with thousands of objects (MEPSketcher's PDF overlay) and would make text and
vector export harder. To keep the layered architecture, `@mcd/render` is a **pure layout** layer
(model → positioned primitives). The SVG components in `@mcd/ui` only draw that scene, so a PixiJS
backend could be added later (e.g. for floor plans) without touching core or layout.

## Where placeholder content lives

| What | File |
|------|------|
| Decisions, options, pros/cons | `packages/core/src/content/nl-office/decisions.ts` |
| Compatibility rules | `packages/core/src/content/nl-office/rules.ts` |
| Default building, inputs and concept | `packages/core/src/content/nl-office/template.ts` |
| Plant/discipline names | `packages/core/src/content/nl-office/names.ts` |
| Rule-of-thumb numbers (NL) | `packages/core/src/standards/nl/placeholders.ts` |
| Calculation chain (NL) | `packages/core/src/standards/nl/calculate.ts` |
| Chain wording/temperatures | `packages/core/src/derive/chains.ts` |
| UI strings (EN; NL to do) | `packages/ui/src/i18n/en.ts`, `nl.ts` |
