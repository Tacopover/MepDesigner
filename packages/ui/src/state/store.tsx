import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import {
  activeVariant, createDefaultProject, createProjectStore, deriveConcept,
  type DerivedConcept, type DisciplineId, type Locale, type ProjectStore, type StoreState,
} from '@mcd/core';

const StoreContext = createContext<ProjectStore | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => createProjectStore(createDefaultProject()));
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): ProjectStore {
  const s = useContext(StoreContext);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}

export function useStoreState(): StoreState {
  const store = useStore();
  return useSyncExternalStore(store.subscribe, store.getState);
}

/** Project + active variant + everything derived from it (memoised per project snapshot). */
export function useConcept() {
  const { project, ...rest } = useStoreState();
  const variant = activeVariant(project);
  const derived: DerivedConcept = useMemo(() => deriveConcept(project), [project]);
  return { project, variant, derived, ...rest };
}

// ── View state: not part of the model, not undoable ──

export type DrawerTab = 'chain' | 'topology';

export interface ViewState {
  selected: DisciplineId;
  hovered: DisciplineId | null;
  layers: Record<DisciplineId, boolean>;
  locale: Locale;
  drawerTab: DrawerTab;
  drawerOpen: boolean;
}

interface ViewApi {
  view: ViewState;
  setView: (patch: Partial<ViewState>) => void;
}

const ViewContext = createContext<ViewApi | null>(null);

export function ViewProvider({ children }: { children: ReactNode }) {
  const [view, set] = useState<ViewState>({
    selected: 'ventilation',
    hovered: null,
    layers: { ventilation: true, heating: true, cooling: true, electrical: true },
    locale: 'en',
    drawerTab: 'chain',
    drawerOpen: true,
  });
  const api = useMemo<ViewApi>(() => ({ view, setView: (patch) => set((v) => ({ ...v, ...patch })) }), [view]);
  return <ViewContext.Provider value={api}>{children}</ViewContext.Provider>;
}

export function useView(): ViewApi {
  const v = useContext(ViewContext);
  if (!v) throw new Error('ViewProvider missing');
  return v;
}
