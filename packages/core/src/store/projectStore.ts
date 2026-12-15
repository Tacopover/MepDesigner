import type { Project } from '../model/types';
import { applyCommand, type Command } from './commands';

export interface StoreState {
  project: Project;
  canUndo: boolean;
  canRedo: boolean;
  /** Increments on every change, undo and redo. Views can use it to key "what changed" highlights. */
  revision: number;
  /** The last command applied (or undone/redone), for change highlighting. */
  lastCommand: Command | null;
}

export interface ProjectStore {
  getState(): StoreState;
  subscribe(listener: () => void): () => void;
  dispatch(cmd: Command): void;
  undo(): void;
  redo(): void;
}

interface Entry {
  project: Project;
  cmd: Command;
}

/** Headless project store with unlimited undo/redo (immutable snapshots). */
export function createProjectStore(initial: Project): ProjectStore {
  let project = initial;
  const past: Entry[] = []; // entries hold the state *before* cmd
  const future: Entry[] = []; // entries hold the state *after* cmd
  const listeners = new Set<() => void>();
  let state: StoreState = { project, canUndo: false, canRedo: false, revision: 0, lastCommand: null };

  const emit = (lastCommand: Command | null) => {
    state = { project, canUndo: past.length > 0, canRedo: future.length > 0, revision: state.revision + 1, lastCommand };
    listeners.forEach((l) => l());
  };

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispatch(cmd) {
      const next = applyCommand(project, cmd);
      if (next === project) return;
      past.push({ project, cmd });
      future.length = 0;
      project = next;
      emit(cmd);
    },
    undo() {
      const e = past.pop();
      if (!e) return;
      future.push({ project, cmd: e.cmd });
      project = e.project;
      emit(e.cmd);
    },
    redo() {
      const e = future.pop();
      if (!e) return;
      past.push({ project, cmd: e.cmd });
      project = e.project;
      emit(e.cmd);
    },
  };
}
