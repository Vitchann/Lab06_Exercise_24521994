import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { initObservability, observeCoreWebVitals } from './lib/observability';

initObservability();
observeCoreWebVitals();
const root = document.getElementById('root');
if (!root) throw new Error('Root container #root was not found.');
createRoot(root).render(<StrictMode><App /></StrictMode>);
