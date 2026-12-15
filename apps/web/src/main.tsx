/** Web platform entry. (A Tauri desktop entry comes later and reuses @mcd/ui unchanged.) */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import { App } from '@mcd/ui';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
