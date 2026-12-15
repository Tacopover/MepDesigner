import type { LocalizedText } from '../i18n';
import type { IconId } from '../model/icons';
import type { DisciplineId, Quantities, Unit } from '../model/types';
import type { PlantKind } from '../content/nl-office/names';
import type { RuleWarning } from '../content/nl-office/rules';

export interface Capacity {
  value: number;
  unit: Unit;
}

/** Where on a level a plant item sits, relative to its section. Abstract, not geometry. */
export type PlantPosition = 'core' | 'middle' | 'facade';

export interface PlantItem {
  /** Stable id: the same physical role keeps its id across concept changes (enables transitions). */
  id: string;
  discipline: DisciplineId;
  kind: PlantKind;
  icon: IconId;
  levelId: string;
  sectionId: string;
  position: PlantPosition;
  /** Suffix after the kind name, e.g. "3B" for sub-panel SP 3B. */
  tag?: string;
  capacity?: Capacity;
  /** Id of the plant item this one emerges from / collapses into when it appears or disappears. */
  anchorId?: string;
}

export type RiserRole = 'supply' | 'exhaust' | 'flow' | 'feeder';

export interface Riser {
  id: string;
  discipline: DisciplineId;
  role: RiserRole;
  shaftId: string;
  fromLevelId: string;
  toLevelId: string;
  /** Relative thickness 0..1, derived from the calculated shaft area. */
  weight: number;
}

export type TerminalKind =
  | 'diffusers' | 'facade-grilles' | 'ceiling-panels' | 'floor-heating' | 'fan-coils' | 'radiators' | 'air-cooling';

/** Emission / terminal units on a level, drawn per section. */
export interface Terminal {
  id: string;
  discipline: DisciplineId;
  kind: TerminalKind;
  levelId: string;
}

export interface ShaftClaim {
  shaftId: string;
  discipline: DisciplineId;
  /** m² per floor, from the calculation layer. */
  area: number;
}

export interface Wells {
  present: boolean;
}

export type ChainStage = 'source' | 'generation' | 'storage' | 'distribution' | 'emission';
export const CHAIN_STAGES: ChainStage[] = ['source', 'generation', 'storage', 'distribution', 'emission'];

export interface ChainStep {
  id: string;
  stage: ChainStage;
  icon: IconId;
  label: LocalizedText;
  detail?: string;
  empty?: boolean;
}

export interface EnergyChain {
  discipline: DisciplineId;
  steps: ChainStep[];
}

export interface TopoNode {
  id: string;
  kind: 'grid' | 'transformer' | 'msb' | 'sub-panel' | 'mcc';
  icon: IconId;
  label: LocalizedText;
  tag?: string;
  capacity?: Capacity;
  /** Grouping key for layout (e.g. the level id of a sub-panel). */
  group?: string;
  children: TopoNode[];
}

/** Everything the views need, derived from one project variant. */
export interface DerivedConcept {
  quantities: Quantities;
  plant: PlantItem[];
  risers: Riser[];
  terminals: Terminal[];
  shafts: ShaftClaim[];
  wells: Wells;
  chains: EnergyChain[];
  topology: TopoNode;
  warnings: RuleWarning[];
}
