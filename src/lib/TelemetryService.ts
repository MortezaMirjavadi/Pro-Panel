import * as Sentry from "@sentry/react";

// ── Event Types ───────────────────────────────────────────────────────

export type TelemetryEventName =
  | "WINDOW_OPENED"
  | "WINDOW_CLOSED"
  | "WINDOW_FOCUSED"
  | "APP_PINNED"
  | "APP_UNPINNED"
  | "SEARCH_USED"
  | "THEME_CHANGED"
  | "ROLE_SWITCHED"
  | "DRAG_OPACITY_CHANGED"
  | "WINDOW_SNAPPED"
  | "LAYOUT_APPLIED"
  | "LAYOUT_RESTORED"
  | "WORKSPACE_SAVED"
  | "WORKSPACE_LOADED";

export interface TelemetryPayload {
  [key: string]: string | number | boolean | undefined;
}

// ── Sentry Initialization ─────────────────────────────────────────────

/**
 * Initialize Sentry for error tracking.
 * Call once at app startup (main.tsx).
 *
 * Replace `dsn` with your real Sentry DSN before going to production.
 */
export function initSentry(): void {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN ?? "", // Empty = disabled in dev
    enabled: !!import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    tracesSampleRate: 0.2,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 1.0,
    integrations: [
      Sentry.browserTracingIntegration(),
    ],
  });
}

/**
 * Send an error to Sentry with additional context (e.g., which app crashed).
 */
export function captureError(error: Error, context?: Record<string, string>): void {
  if (context) {
    Sentry.withScope((scope) => {
      for (const [key, value] of Object.entries(context)) {
        scope.setTag(key, value);
      }
      Sentry.captureException(error);
    });
  } else {
    Sentry.captureException(error);
  }
}

// ── Telemetry Service (mocked, ready for real providers) ──────────────

/**
 * Track a user interaction or system event.
 *
 * In development: logs to console.
 * In production: replace the body with your analytics provider
 * (Mixpanel, GA4, PostHog, etc.).
 */
export function trackEvent(
  eventName: TelemetryEventName,
  payload?: TelemetryPayload
): void {
  const timestamp = new Date().toISOString();
  const enriched = { ...payload, timestamp };

  // ── Dev: console log ──
  if (import.meta.env.DEV) {
    console.debug(
      `%c[Telemetry]%c ${eventName}`,
      "color: #6c5ce7; font-weight: bold",
      "color: inherit",
      enriched
    );
  }

  // ── Sentry breadcrumbs (always active when Sentry is enabled) ──
  Sentry.addBreadcrumb({
    category: "telemetry",
    message: eventName,
    data: enriched,
    level: "info",
  });

  // ── Production: hook in your analytics provider here ──
  // Example:
  // mixpanel.track(eventName, enriched);
  // gtag("event", eventName, enriched);
}
