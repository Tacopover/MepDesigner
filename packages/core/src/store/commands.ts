import type { ConceptChoices, DisciplineId, Project, ProjectInputs, QuantityId } from '../model/types';
import { activeVariant } from '../derive';

export type Command =
  | { type: 'setChoice'; discipline: DisciplineId; key: string; value: string }
  | { type: 'setInput'; key: keyof ProjectInputs; value: number }
  | { type: 'setOverride'; quantity: QuantityId; value: number | undefined }
  | { type: 'duplicateVariant' }
  | { type: 'switchVariant'; variantId: string };

/** Applies a command immutably. Returns the same object when nothing changes. */
export function applyCommand(project: Project, cmd: Command): Project {
  const variant = activeVariant(project);
  const replaceVariant = (next: typeof variant): Project => ({
    ...project,
    variants: project.variants.map((v) => (v.id === variant.id ? next : v)),
  });

  switch (cmd.type) {
    case 'setChoice': {
      const group = variant.choices[cmd.discipline] as unknown as Record<string, string>;
      if (group[cmd.key] === cmd.value) return project;
      const choices = { ...variant.choices, [cmd.discipline]: { ...group, [cmd.key]: cmd.value } } as ConceptChoices;
      return replaceVariant({ ...variant, choices });
    }
    case 'setInput': {
      if (project.inputs[cmd.key] === cmd.value || !(cmd.value > 0)) return project;
      return { ...project, inputs: { ...project.inputs, [cmd.key]: cmd.value } };
    }
    case 'setOverride': {
      const overrides = { ...variant.overrides };
      if (cmd.value === undefined) {
        if (!(cmd.quantity in overrides)) return project;
        delete overrides[cmd.quantity];
      } else {
        if (overrides[cmd.quantity] === cmd.value) return project;
        overrides[cmd.quantity] = cmd.value;
      }
      return replaceVariant({ ...variant, overrides });
    }
    case 'duplicateVariant': {
      const used = new Set(project.variants.map((v) => v.name));
      let code = 65;
      while (used.has(String.fromCharCode(code))) code++;
      const name = String.fromCharCode(code);
      const id = `v-${name.toLowerCase()}-${project.variants.length + 1}`;
      return {
        ...project,
        variants: [...project.variants, { id, name, choices: structuredClone(variant.choices), overrides: { ...variant.overrides } }],
        activeVariantId: id,
      };
    }
    case 'switchVariant':
      if (cmd.variantId === project.activeVariantId) return project;
      return { ...project, activeVariantId: cmd.variantId };
  }
}
