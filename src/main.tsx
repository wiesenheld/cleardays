import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/manrope/index.css';
import './styles.css';
import App from './App';

// Offline support is for the web/PWA. Inside the Capacitor shell the app is
// already bundled locally, so skip service-worker registration there.
if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
  registerSW({ immediate: true });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
