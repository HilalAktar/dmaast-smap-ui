import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { applyStoredTheme } from './theme/theme';
import './index.css';

// Kayitli tema React'ten once uygulanir; koyu temada sayfa acilirken beyaz "flas" olmaz.
applyStoredTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
