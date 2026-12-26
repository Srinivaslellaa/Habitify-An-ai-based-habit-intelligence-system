/**
 * Application Entry Point
 * Initializes the React application
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

// Initialize database
import { initializeDatabase } from './lib/db'

// Simple debug overlay to surface uncaught errors in the UI (helps diagnose blank page)
function createDebugOverlay() {
  const id = 'debug-overlay';
  if (document.getElementById(id)) return;
  const el = document.createElement('div');
  el.id = id;
  Object.assign(el.style, {
    position: 'fixed',
    left: '12px',
    bottom: '12px',
    zIndex: '99999',
    background: 'rgba(0,0,0,0.75)',
    color: 'white',
    padding: '8px 12px',
    borderRadius: '6px',
    fontSize: '12px',
    maxWidth: 'min(95vw, 420px)',
    maxHeight: '40vh',
    overflow: 'auto'
  });
  el.innerText = 'Debug overlay initialized';
  document.body.appendChild(el);
}

function showDebugError(msg: string) {
  try { createDebugOverlay(); } catch {}
  const el = document.getElementById('debug-overlay');
  if (el) el.innerText = `Error: ${msg}`;
  console.error(msg);
}

window.addEventListener('error', (e) => {
  showDebugError((e && (e as ErrorEvent).message) || 'Unknown error');
});

window.addEventListener('unhandledrejection', (e) => {
  const reason = (e as any).reason;
  showDebugError(typeof reason === 'string' ? reason : JSON.stringify(reason));
});

// Expose for other modules to report errors into the overlay
(window as any).__showDebugError = showDebugError;

console.log('Bootstrapping React app (dynamic import)');

async function boot() {
  try {
    await initializeDatabase();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    showDebugError('Database initialization failed: ' + String(error));
    // continue to attempt to render UI so overlay displays
  }

  try {
    const AppModule = await import('./App');
    const App = AppModule.default;
    ReactDOM.createRoot(document.getElementById('root')!).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (err) {
    showDebugError('Failed to load App: ' + String(err));
  }
}

boot();
