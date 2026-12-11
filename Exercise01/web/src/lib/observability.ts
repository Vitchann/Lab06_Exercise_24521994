import * as Sentry from '@sentry/react';
import { onCLS, onINP, onLCP } from 'web-vitals';

export function initObservability(): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return;
  Sentry.init({ dsn, integrations: [Sentry.browserTracingIntegration()], tracesSampleRate: 0.1 });
}

export function trackCoreWebVital(name: 'LCP' | 'INP' | 'CLS', value: number): void {
  if (!import.meta.env.VITE_SENTRY_DSN || !Number.isFinite(value)) return;
  Sentry.setMeasurement(name, value, name === 'CLS' ? 'none' : 'millisecond');
}

export function observeCoreWebVitals(): void {
  if (!import.meta.env.VITE_SENTRY_DSN) return;
  onLCP(({ value }) => trackCoreWebVital('LCP', value));
  onINP(({ value }) => trackCoreWebVital('INP', value));
  onCLS(({ value }) => trackCoreWebVital('CLS', value));
}
