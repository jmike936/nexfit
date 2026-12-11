const CACHE_NAME = 'nexfit-app-shell-v307';
const APP_FILES = [
  './',
  './index.html',
  './manifest.json',
  './src/measurements/athlete-measurement-catalog.js?v=20261211.182',
  './src/measurements/athlete-assessment-report.js?v=20261211.182',
  './src/measurements/athlete-training-body-correlation.js?v=20261211.182',
  './src/measurements/athlete-assessment-ui.js?v=20261211.182',
  './src/measurements/athlete-assessment-schedule-ui.js?v=20261211.182',
  './src/goals/weekly-consistency.js?v=20261211.182',
  './src/goals/athlete-home-consistency.js?v=20261211.182',
  './src/goals/assessment-goal-tracking.js?v=20261211.182',
  './src/goals/weekly-program-adherence.js?v=20261211.182',
  './src/workouts/workout-personal-records.js?v=20261211.182',
  './src/workouts/workout-sync-core.js?v=20261211.182',
  './src/workouts/workout-input-parsers.js?v=20261211.182',
  './src/exercises/exercise-catalog-keys.js?v=20261211.182',
  './src/workouts/workout-time-formatters.js?v=20261211.182',
  './src/workouts/workout-exercise-identity.js?v=20261211.182',
  './src/workouts/workout-program-category.js?v=20261211.182',
  './src/workouts/workout-human-text.js?v=20261211.182',
  './src/exercises/exercise-muscle-focus.js?v=20261211.182',
  './src/workouts/workout-history-helpers.js?v=20261211.182',
  './src/workouts/workout-previous-loads-builder.js?v=20261211.182',
  './src/workouts/workout-exercise-guidance-resolver.js?v=20261211.182',
  './src/workouts/workout-timer-core.js?v=20261211.182',
  './src/workouts/workout-rest-alerts.js?v=20261211.182',
  './src/workouts/workout-progress.js?v=20261211.182',
  './src/exercises/exercise-muscle-map.js?v=20261211.182',
  './src/exercises/exercise-guidance-view.js?v=20261211.182',
  './src/workouts/workout-execution-view.js?v=20261211.182',
  './src/workouts/workout-subworkout-view.js?v=20261211.182',
  './src/workouts/public-program-card-view.js?v=20261211.182',
  './src/workouts/workout-offline-card-view.js?v=20261211.182',
  './src/workouts/owned-workout-card-view.js?v=20261211.182',
  './src/workouts/program-management-view.js?v=20261211.182',
  './src/workouts/training-management-view.js?v=20261211.182',
  './src/workouts/program-editor-view.js?v=20261211.182',
  './src/workouts/workout-program-selector-view.js?v=20261211.182',
  './src/workouts/workout-home-view.js?v=20261211.182',
  './src/workouts/weekly-schedule-view.js?v=20261211.182',
  './src/workouts/activity-calendar-view.js?v=20261211.182',
  './src/workouts/workout-list-sorting.js?v=20261211.182',
  './src/workouts/workout-activity-session-index.js?v=20261211.182',
  './src/workouts/workout-last-execution-index.js?v=20261211.182',
  './src/workouts/workout-offline-snapshot-builder.js?v=20261211.182',
  './src/workouts/workout-set-input-validation.js?v=20261211.182',
  './src/workouts/workout-set-log-builder.js?v=20261211.182',
  './src/workouts/workout-session-payload-builder.js?v=20261211.182',
  './src/workouts/workout-session-plan-builder.js?v=20261211.182',
  './src/workouts/workout-completion-summary-builder.js?v=20261211.182',
  './src/workouts/workout-completion-view.js?v=20261211.182','./src/workouts/workout-share-card-builder.js?v=20261211.182',
  './src/workouts/workout-dialog-view.js?v=20261211.182',
  './src/workouts/workout-feedback.js?v=20261211.182',
  './src/workouts/workout-program-access.js?v=20261211.182',
  './src/exercises/exercise-catalog-options.js?v=20261211.182',
  './src/exercises/exercise-representative-image.js?v=20261211.182',
  './src/workouts/workout-form-fields.js?v=20261211.182',
  './src/exercises/exercise-catalog-picker.js?v=20261211.182',
  './src/workouts/workout-exercise-picker-view.js?v=20261211.182',
  './musculacao.js?v=20261211.182',
  './src/measurements/vbt-core.js?v=20261211.182',
  './src/workouts/workout-history-summary.js?v=20261211.182',
  './src/workouts/workout-history-previous-loads.js?v=20261211.182',
  './src/workouts/athlete-history-filters.js?v=20261211.182',
  './src/wellness/session-load-core.js?v=20261211.182',
  './src/workouts/workout-history.js?v=20261211.182',
  './src/evolution/evolution-periods.js?v=20261211.182',
  './src/evolution/exercise-evolution-core.js?v=20261211.182',
  './src/evolution/exercise-plateau.js?v=20261211.182',
  './src/evolution/exercise-evolution.js?v=20261211.182',
  './src/exercises/exercise-library.js?v=20261211.182',
  './src/integrations/provider-catalog.js?v=20261211.182',
  './src/integrations/integrations-hub-view.js?v=20261211.182',
  './src/community/community-prototype.js?v=20261211.182',
  './version.json',
  './favicon.ico',
  './assets/nexfit-pwa.svg',
  './assets/nexfit-neon-logo.svg',
  './assets/nexfit-apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all([cache.addAll(APP_FILES), cache.add('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2').catch(() => null)]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('nexfit-app-shell-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin && request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(response => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
        return response;
      }).catch(async () => (await caches.match(request)) || (await caches.match('./index.html')))
    );
    return;
  }

  const isSupabaseSdk = url.hostname === 'cdn.jsdelivr.net' && url.pathname.startsWith('/npm/@supabase/supabase-js@2');
  const isAppAsset = url.origin === self.location.origin && /\.(?:js|json|svg|png|ico|css|webp)$/i.test(url.pathname);
  if (!isSupabaseSdk && !isAppAsset) return;

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) {
        fetch(request).then(response => {
          if (response && (response.ok || response.type === 'opaque')) {
            caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
          }
        }).catch(() => {});
        return cached;
      }
      return fetch(request).then(response => {
        if (response && (response.ok || response.type === 'opaque')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
