import { useMemo } from 'react';
import { StoreProvider, ViewProvider, useView } from './state/store';
import { LocaleProvider } from './i18n';
import { cssVars } from './theme';
import { TopBar } from './components/TopBar';
import { DisciplineRail, LayerChips } from './components/DisciplineRail';
import { KeyFigures } from './components/KeyFigures';
import { StackView } from './components/StackView';
import { Drawer } from './components/Drawer';
import { DecisionPanel } from './components/DecisionPanel';

export function App() {
  return (
    <StoreProvider>
      <ViewProvider>
        <Shell />
      </ViewProvider>
    </StoreProvider>
  );
}

function Shell() {
  const { view } = useView();
  const vars = useMemo(() => cssVars(), []);
  return (
    <LocaleProvider locale={view.locale}>
      <div className="app" style={vars}>
        <TopBar />
        <div className="body">
          <DisciplineRail />
          <main className="main">
            <KeyFigures />
            <div className="canvas">
              <StackView />
              <LayerChips />
            </div>
            <Drawer />
          </main>
          <DecisionPanel />
        </div>
      </div>
    </LocaleProvider>
  );
}
