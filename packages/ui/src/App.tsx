import { useMemo } from 'react';
import { StoreProvider, ViewProvider, useView } from './state/store';
import { LocaleProvider } from './i18n';
import { ThemeProvider, cssVars, useTheme } from './theme';
import { TopBar } from './components/TopBar';
import { DisciplineRail, LayerChips } from './components/DisciplineRail';
import { KeyFigures } from './components/KeyFigures';
import { StackView } from './components/StackView';
import { Drawer } from './components/Drawer';
import { DecisionPanel } from './components/DecisionPanel';
import { CompanyStyleDialog } from './components/CompanyStyleDialog';

export function App() {
  return (
    <ThemeProvider>
      <StoreProvider>
        <ViewProvider>
          <Shell />
        </ViewProvider>
      </StoreProvider>
    </ThemeProvider>
  );
}

function Shell() {
  const { view } = useView();
  const theme = useTheme();
  const vars = useMemo(() => cssVars(theme), [theme]);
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
          <CompanyStyleDialog />
        </div>
      </div>
    </LocaleProvider>
  );
}
