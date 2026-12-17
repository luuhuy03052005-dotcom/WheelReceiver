import React from 'react';
import { hydrateRoot, createRoot } from 'react-dom/client';
import './styles.css';
import App from './App.jsx';

const rootEl = document.getElementById('root');
if (rootEl) {
  if (rootEl.hasChildNodes() && rootEl.innerHTML.trim() !== '<!--ssr-outlet-->') {
    hydrateRoot(rootEl, <App />);
  } else {
    createRoot(rootEl).render(<App />);
  }
}
