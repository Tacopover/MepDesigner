import type { LocalizedText } from '../i18n';

// ───────────────────────────── Disciplines ─────────────────────────────

export const DISCIPLINES = ['ventilation', 'heating', 'cooling', 'electrical'] as const;
export type DisciplineId = (typeof DISCIPLINES)[number];

// ───────────────────────────── Building ─────────────────────────────
// Abstract building stack: levels × sections, plus cores with shafts. No geometry.

export type LevelKind = 'basement' | 'floor' | 'roof';

export interface Level {
  id: string;
  /** Short display tag, e.g. "B1", "0", "4", "Roof" is localized via kind. */
  tag: string;
  kind: LevelKind;
  /** Elevation index, 0 = ground floor; basements negative. Used for ordering. */
  index: number;
}

export interface Section {
  id: string;
  tag: string;
  /** Relative share of the floor area; also used as relative width in schematics. */
  share: number;
}

export type ShaftUse = 'air' | 'hydronic' | 'electrical';

export interface Shaft {
  id: string;
  use: ShaftUse;
}

export interface Core {
  id: string;
  /** The core sits after this section index (0 = between section 0 and 1). */
  afterSection: number;
  shafts: Shaft[];
}

export interface Building {
  levels: Level[];
  sections: Section[];
  cores: Core[];
}

// ───────────────────────────── Concept decisions ─────────────────────────────
// The concept is a set of decisions per discipline. Everything visual is derived from it.

export type VentSystem = 'balanced-hr' | 'mech-exhaust' | 'natural';
export type AhuPlacement = 'central-roof' | 'per-floor';
export type HeatSource = 'hp-ates' | 'hp-air' | 'district' | 'gas-boiler';
export type HeatEmission = 'ceiling-panels' | 'floor-heating' | 'fan-coils' | 'radiators-ht';
export type CoolSource = 'ates' | 'chiller' | 'none';
export type CoolEmission = 'ceiling-panels' | 'fan-coils' | 'air';
export type GridConnection = 'mv-transformer' | 'lv';
export type ElecTopology = 'per-floor' | 'per-section';

export interface ConceptChoices {
  ventilation: { system: VentSystem; ahuPlacement: AhuPlacement };
  heating: { source: HeatSource; emission: HeatEmission };
  cooling: { source: CoolSource; emission: CoolEmission };
  electrical: { gridConnection: GridConnection; topology: ElecTopology };
}

export type DecisionKey<D extends DisciplineId> = keyof ConceptChoices[D] & string;

// ───────────────────────────── Project ─────────────────────────────

export interface ProjectInputs {
  /** Gross floor area of the whole building, m². */
  grossFloorArea: number;
  /** Design number of people. */
  occupants: number;
}

/** Ids of calculated quantities; each one can be overridden per variant. */
export type QuantityId =
  | 'vent.airflow'
  | 'vent.ahuCount'
  | 'vent.plantArea'
  | 'vent.shaftArea'
  | 'heat.capacity'
  | 'heat.flow'
  | 'heat.plantArea'
  | 'cool.capacity'
  | 'cool.plantArea'
  | 'hydronic.shaftArea'
  | 'elec.demand'
  | 'elec.transformer'
  | 'elec.plantArea'
  | 'elec.shaftArea';

export interface Variant {
  id: string;
  name: string;
  choices: ConceptChoices;
  overrides: Partial<Record<QuantityId, number>>;
}

export interface Project {
  id: string;
  name: string;
  buildingType: 'office';
  standardId: string;
  building: Building;
  inputs: ProjectInputs;
  variants: Variant[];
  activeVariantId: string;
}

// ───────────────────────────── Calculation results ─────────────────────────────

export type Unit = 'm3/h' | 'kW' | 'kVA' | 'm2' | 'm2/floor' | 'pcs' | 'm3/h-water';

export interface Quantity {
  id: QuantityId;
  discipline: DisciplineId;
  unit: Unit;
  calculated: number;
  /** Value in use: the override if present, otherwise the calculated value. */
  value: number;
  overridden: boolean;
  label: LocalizedText;
  /** True while the underlying rule of thumb is a placeholder. */
  placeholder: boolean;
}

export type Quantities = Record<QuantityId, Quantity>;
