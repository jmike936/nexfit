const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const index = fs.readFileSync('index.html', 'utf8');
const library = fs.readFileSync('src/exercises/exercise-library.js', 'utf8');
const serviceWorker = fs.readFileSync('sw.js', 'utf8');
const release = JSON.parse(fs.readFileSync('version.json', 'utf8'));

test('exercise library has its own authenticated app page and navigation entry', () => {
  assert.match(index, /data-page="exerciseLibraryPage"/);
  assert.match(index, /id="exerciseLibraryPage"/);
  assert.match(index, /<script src="\.\/src\/exercises\/exercise-library\.js\?v=/);
});

test('exercise library reads the canonical catalog and scopes its offline cache by account', () => {
  assert.match(library, /from\('training_exercise_catalog'\)/);
  assert.match(library, /CACHE_KEY_PREFIX\+activeUserId/);
  assert.match(library, /if\(!currentUser\?\.id\)/);
  assert.match(library, /demonstration_image_url/);
  assert.match(library, /execution_instructions/);
});

test('exercise library accepts HTTPS and same-origin self-hosted exercise assets only', () => {
  assert.match(library, /url\.protocol==='https:'/);
  assert.match(library, /url\.pathname\.startsWith\('\/assets\/exercises\/'\)/);
  assert.match(library, /url\.pathname\.startsWith\('\/exercise-images\/'\)/);
  assert.match(library, /url\.origin===window\.location\.origin/);
  assert.match(library, /split\('\/'\)\.includes\('\.\.'\)/);
  assert.match(library, /caches\.open\(IMAGE_CACHE\)/);
  assert.match(library, /if\(!navigator\.onLine\)/);
});

test('exercise library detail modal is moved to body and scrolls within a centered mobile viewport', () => {
  assert.match(library, /document\.body\.appendChild\(detailModal\)/);
  assert.match(index, /body \.exercise-library-modal[\s\S]*align-items:center/);
  assert.match(index, /body \.exercise-library-dialog[\s\S]*overflow-y:auto/);
  assert.match(index, /body \.nav\{z-index:15!important\}/);
});

test('exercise library formats all-uppercase exercise names without changing stored catalog values', () => {
  assert.match(library, /function formatExerciseName/);
  assert.match(library, /formatExerciseName\(item\.name\)/);
  assert.match(library, /EXERCISE_ACRONYMS/);
  assert.match(library, /SMALL_NAME_WORDS/);
});

test('exercise library loads all structured taxonomy relations when available and falls back safely when absent', () => {
  assert.match(library, /from\('training_exercise_catalog_groups'\)/);
  assert.match(library, /from\('training_exercise_catalog_modalities'\)/);
  assert.match(library, /from\('training_exercise_catalog_equipment'\)/);
  assert.match(library, /from\('training_exercise_catalog_movement_patterns'\)/);
  assert.match(library, /Taxonomia estruturada indisponível; usando category legado/);
});

test('exercise library exposes filters for group, modality, equipment, and movement pattern', () => {
  assert.match(index, /id="exerciseLibraryCategory"/);
  assert.match(index, /id="exerciseLibraryModality"/);
  assert.match(index, /id="exerciseLibraryEquipment"/);
  assert.match(index, /id="exerciseLibraryPattern"/);
  assert.match(library, /function renderFilter/);
  assert.match(library, /function filteredItems/);
  assert.match(library, /exerciseLibraryTaxonomySummary/);
});


test('exercise library preserves equipment roles and labels primary, accessories, and alternatives in details', () => {
  assert.match(library, /equipment_role/);
  assert.ok(library.includes("role:row.equipment_role||''"));
  assert.match(library, /function equipmentSummary/);
  assert.match(library, /Equipamento principal/);
  assert.match(library, /Acessórios/);
  assert.match(library, /Alternativas/);
});

test('exercise library remains compatible with cached legacy equipment names without role metadata', () => {
  assert.ok(library.includes("typeof entry==='string'||!entry?.role"));
  assert.match(library, /Outros equipamentos/);
});

test('exercise library renders only populated structured guidance using text nodes', () => {
  for (const field of ['execution_tips','common_mistakes','stabilizer_muscles','safety_notes']) assert.ok(library.includes(field));
  assert.match(library, /function renderGuidanceSections/);
  assert.match(library, /entry\.textContent=value\.trim\(\)/);
  assert.match(library, /host\.hidden=host\.childElementCount===0/);
  assert.match(index, /id="exerciseLibraryGuidanceSections" hidden/);
});


test('exercise library closes the exercise detail before a navigation menu changes page', () => {
  assert.match(library, /document\.querySelectorAll\('\.nav button'\)\.forEach\(button=>button\.addEventListener\('click',closeDetail,\{capture:true\}\)\)/);
});


test('exercise library exposes an explicit accessible clear-search button on mobile', () => {
  assert.match(index, /id="exerciseLibrarySearchClear"/);
  assert.match(index, /\.exercise-library-search-clear\.is-visible/);
  assert.ok(library.includes("clearSearch?.addEventListener('click'"));
  assert.match(library, /search\.value=''/);
  assert.match(index, /aria-label="Limpar pesquisa"/);
});

test('exercise library remains after workout history and is cached from its new path', () => {
  const modulePath = './src/exercises/exercise-library.js?v=' + release.build;
  const historyPath = './src/workouts/workout-history.js?v=' + release.build;
  assert.ok(index.indexOf('src="' + modulePath + '"') > index.indexOf('src="' + historyPath + '"'));
  assert.ok(serviceWorker.includes(modulePath));
  assert.doesNotMatch(index, /src="\.\/exercise-library\.js/);
  assert.doesNotMatch(serviceWorker, /\.\/exercise-library\.js\?v=/);
});
