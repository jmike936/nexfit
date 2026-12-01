const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const workout = fs.readFileSync('musculacao.js', 'utf8');
const muscleMapSource = fs.readFileSync('src/exercises/exercise-muscle-map.js', 'utf8');
const guidanceViewSource = fs.readFileSync('src/exercises/exercise-guidance-view.js', 'utf8');
const guidanceResolverSource = fs.readFileSync('src/workouts/workout-exercise-guidance-resolver.js', 'utf8');
const guidanceView = require('../../src/exercises/exercise-guidance-view.js');

test('workout execution keeps exercise images out of the default session markup', () => {
  assert.match(guidanceViewSource, /data-guidance-src=/);
  assert.match(guidanceViewSource, /Ver execução/);
  assert.match(guidanceViewSource, /id="exerciseGuidanceModal"/);
  assert.doesNotMatch(guidanceViewSource, /class="execution-media"\s+src=/);
});

test('exercise guidance loads only after an explicit user action', () => {
  assert.match(workout, /guidanceButton\.onclick=async\(\)=>/);
  assert.match(workout, /querySelectorAll\('\.execution-media'\)\]\.map\(loadGuidanceImage\)/);
});

test('exercise guidance reuses cached images and provides an offline fallback', () => {
  assert.match(workout, /nexfit-exercise-library-images-v1/);
  assert.match(workout, /nexfit-exercise-library:v2:/);
  assert.match(workout, /NexfitWorkoutExerciseGuidanceResolver/);
  assert.match(workout, /resolveWorkoutExerciseGuidance\(e,libraryItems,exerciseSearchKey\)/);
  assert.match(guidanceResolverSource, /String\(entry\.id\)===catalogId/);
  assert.match(guidanceResolverSource, /exerciseSearchKey\(entry\.name\)===exerciseSearchKey\(exercise\.name\)/);
  assert.doesNotMatch(guidanceResolverSource, /const normalizeLookupName=/);
  assert.match(workout, /if\(!navigator\.onLine\)\{showGuidanceImageFallback\(img\);return\}/);
  assert.match(workout, /Demonstração visual indisponível offline/);
  assert.match(workout, /parsed\.protocol==='https:'/);
  assert.match(workout, /parsed\.pathname\.startsWith\('\/exercise-images\/'\)/);
});

test('exercise guidance modal is replaced between exercises and starts at the top', () => {
  assert.match(workout, /querySelectorAll\('body > #exerciseGuidanceModal'\)\.forEach\(previousModal=>previousModal\.remove\(\)\)/);
  assert.match(workout, /guidanceModal\.scrollTop=0/);
  assert.match(workout, /dialog\.scrollTop=0/);
});

test('exercise guidance keeps both demonstration images side by side after moving the modal to body', () => {
  const index = fs.readFileSync('index.html', 'utf8');
  assert.match(index, /\.execution-guidance-modal \.execution-media-pair\s*\{[^}]*display:grid!important;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/s);
});

test('exercise muscle map displays both front and back views together without toggle buttons', () => {
  assert.match(muscleMapSource, /viewBox="0 0 354 224"/);
  assert.match(muscleMapSource, /vistas frontal e posterior/);
  assert.doesNotMatch(muscleMapSource, /data-muscle-view=/);
  assert.doesNotMatch(muscleMapSource, /muscle-map-view-toggle/);
  const index = fs.readFileSync('index.html', 'utf8');
  assert.match(index, /\.execution-guidance-modal \.muscle-map-svg\{width:100%;max-width:420px;height:auto;max-height:none;aspect-ratio:354 \/ 224/);
  assert.doesNotMatch(index, /\.execution-guidance-modal \.muscle-map-view-toggle/);
});

test('exercise muscle map keeps its visual styles after the modal is moved to body', () => {
  const index = fs.readFileSync('index.html', 'utf8');
  assert.match(index, /\.execution-guidance-modal \.muscle-map-svg \.muscle-region\.primary/);
  assert.match(index, /\.execution-guidance-modal \.muscle-map-svg \.body-base/);
  assert.match(index, /\.execution-guidance-modal \.execution-muscle-summary/);
});

test('exercise muscle map remains visible when catalog muscle labels are not mapped', () => {
  const start = muscleMapSource.indexOf('function renderExecutionMuscleMap');
  const end = muscleMapSource.indexOf('return Object.freeze({renderExecutionMuscleMap})', start);
  const renderer = muscleMapSource.slice(start, end);
  assert.match(renderer, /replace\(\/\[\\u0300-\\u036f\]\/g/);
  assert.match(renderer, /dorsai\|dorsal\|latissim/);
  assert.doesNotMatch(renderer, /if\(!p\.size&&!s\.size\)return ''/);
  assert.match(renderer, /const mappingNotice=/);
  assert.match(renderer, /class="muscle-map-svg"/);
});

test('exercise guidance view preserves initial/final lazy images and escapes dynamic text',()=>{
 const html=guidanceView.renderExerciseGuidanceMarkup({
  name:'Supino <reto>',
  media_url:'https://cdn.example/start?a=1&b=2',
  media_end_url:'https://cdn.example/end.png',
  primary_muscles:['Peitoral'],
  secondary_muscles:['Tríceps']
 },{renderExecutionMuscleMap:()=>'<svg class="muscle-map-svg"></svg>',normalizeHumanText:value=>String(value??'').trim(),escapeHtml:value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))});
 assert.ok(html.includes('data-guidance-src="https://cdn.example/start?a=1&amp;b=2"'));
 assert.ok(html.includes('data-guidance-src="https://cdn.example/end.png"'));
 assert.ok(html.includes('Posição inicial'));
 assert.ok(html.includes('Posição final'));
 assert.ok(html.includes('Supino &lt;reto&gt;'));
 assert.ok(html.includes('muscle-map-svg'));
 assert.ok(!html.includes('class="execution-media" src='));
});

test('exercise guidance view preserves muscle labels, instructions and injected muscle map',()=>{
 let received;
 const html=guidanceView.renderExerciseGuidanceMarkup({
  name:'Agachamento',
  execution_instructions:'Mantenha a coluna neutra',
  primary_muscles:['Quadríceps'],
  secondary_muscles:['Glúteos']
 },{renderExecutionMuscleMap:(primary,secondary,escapeHtml)=>{received={primary,secondary,escapeHtml};return '<svg>mapa</svg>'},normalizeHumanText:value=>String(value??'').trim(),escapeHtml:value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))});
 assert.deepEqual(received.primary,['Quadríceps']);
 assert.deepEqual(received.secondary,['Glúteos']);
 assert.equal(typeof received.escapeHtml,'function');
 assert.ok(html.includes('GRUPO MUSCULAR'));
 assert.ok(html.includes('Principais:</strong> Quadríceps'));
 assert.ok(html.includes('Secundários:</strong> Glúteos'));
 assert.ok(html.includes('Como executar'));
 assert.ok(html.includes('Mantenha a coluna neutra'));
 assert.ok(html.includes('<svg>mapa</svg>'));
});

test('exercise guidance view exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitExerciseGuidanceView,guidanceView);
 assert.equal(Object.isFrozen(guidanceView),true);
 assert.equal(typeof guidanceView.renderExerciseGuidanceMarkup,'function');
});

test('browser loads and caches the guidance view before the strength shell',()=>{
 const index=fs.readFileSync('index.html','utf8');
 const serviceWorker=fs.readFileSync('sw.js','utf8');
 const release=JSON.parse(fs.readFileSync('version.json','utf8'));
 const modulePath='./src/exercises/exercise-guidance-view.js?v='+release.build;
 const muscleMapPath='./src/exercises/exercise-muscle-map.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+muscleMapPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.match(workout,/renderExerciseGuidanceMarkup\(guidanceExercise/);
});
