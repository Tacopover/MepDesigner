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

## Visual style: direction A "Drafting table" (2026-12-15)

Chosen from three directions (A drafting table, B Swiss engineering, C dark plant room) to get a look
that is purpose-made for this app instead of a generic AI-tool look (warm paper, Inter, soft rounded
cards). A is the **default company style**; every company can restyle it (next section).

- An engineer's drawing sheet: cool grey-blue paper with a faint 16 px drawing grid, navy title-block
  top bar, almost square corners (2 px), hairline borders instead of shadows.
- Type: IBM Plex Sans for text; IBM Plex Mono for numbers and the small caps labels (like a
  drawing's title block). All fonts are bundled (offline, desktop build).
- **Colour only means a discipline, or orange for a warning.** The brand colour is chrome only (top
  bar, buttons), never on the drawing.

| Role        | Default colour |
|-------------|----------------|
| Ventilation | `#0E9DBF` cyan |
| Heating     | `#CF3A40` red |
| Cooling     | `#25419B` dark blue |
| Electrical  | `#2A9152` green (yellow is unreadable on white and clashes with warnings) |
| Warning     | `#E8890C` orange, always with a "!" badge; not customisable |
| Brand       | `#0F2238` navy |

- Icons: one glyph grammar (24 grid, 1.75 stroke, round caps). Lucide for generic UI icons, custom
  MEP glyphs in `packages/ui/src/icons/glyphs.tsx`, referenced by id from content and derived views.
- Motion: springs (~350 ms) for plant moving, shafts resizing and tree reflow; things that appear
  emerge from the item they replace (per-floor AHUs drop from the roof AHU; per-section sub-panels
  split off the per-floor panel). Moved or new tiles get a short pulse ring.

## Company style (house style)

Consultancies present concepts to clients in their own style. The palette button in the top bar
opens a side sheet (not modal, so every change previews live on the real screen):

| Group | Settings |
|-------|----------|
| Identity | company name, logo (SVG/PNG/JPG/WebP ≤ 512 kB; logo alone in the top bar, else name + monogram) |
| Colours | brand colour (+ presets), top bar solid brand colour or light with a brand rule, sheet tone cool / neutral / warm, drawing grid on/off |
| Typography | 7 bundled fonts or an uploaded font file (≤ 2 MB), numbers and labels monospaced or same as text |
| Shape | corners square / soft / round |
| Discipline colours | per discipline, reset to default; colours too close to each other or to the warning orange get a warning (rules warn, never block) |

Fixed on purpose: layout, the warning colour, and the meaning of colour on the drawing. Top-bar text
colour is picked automatically for contrast.

- Code: `packages/ui/src/theme/` — `style.ts` (pure: `CompanyStyle`, defaults, neutral ramps per tone,
  `resolveTheme`, `cssVars`, `parseStyle`, colour maths; tested in `packages/ui/test/style.test.ts`),
  `fonts.ts` (bundled fonts), `ThemeProvider.tsx` (state, persistence, uploaded font registration).
  CSS uses only `var(--…)`; SVG components read `useTheme()`. No hard-coded colours in components.
- Storage: `localStorage` for now (one style per browser / install), plus **Export / Import** as a
  JSON file so an office can share one style. Later this becomes an organisation setting, and the
  concept report will use the same style.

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
