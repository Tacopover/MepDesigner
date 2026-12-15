import type { DisciplineId, Project } from './model/types';
import { applyCommand } from './store/commands';
import { deriveConcept } from './derive';
import type { RuleWarning } from './content/nl-office/rules';

/** Warnings that choosing `value` for a decision would cause on that same decision ("rules warn before you click"). */
export function warningsIfChosen(project: Project, discipline: DisciplineId, key: string, value: string): RuleWarning[] {
  const next = applyCommand(project, { type: 'setChoice', discipline, key, value });
  return deriveConcept(next).warnings.filter((w) => w.discipline === discipline && w.decisionKey === key);
}
