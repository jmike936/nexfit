const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const ui = fs.readFileSync('src/measurements/athlete-assessment-ui.js', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');
const cat = fs.readFileSync('src/measurements/athlete-measurement-catalog.js', 'utf8');
const worker = fs.readFileSync('sw.js', 'utf8');
const release = JSON.parse(fs.readFileSync('version.json', 'utf8'));
const migration = fs.readFileSync('supabase/migrations/20261204184250_athlete_assessment_persistence.sql', 'utf8');
const preferencesMigration = fs.readFileSync('supabase/migrations/202612060003_assessment_measurement_preferences.sql', 'utf8');
const notesMigration = fs.readFileSync('supabase/migrations/20261204185940_assessment_notes_protocol_label.sql', 'utf8');
const photoPositionMigration = fs.readFileSync('supabase/migrations/20261204221502_progress_photo_view_positions.sql', 'utf8');
const performanceTestMigration = fs.readFileSync('supabase/migrations/20261204223844_athlete_performance_test_results.sql', 'utf8');
const performanceIndexMigration = fs.readFileSync('supabase/migrations/20261204224058_performance_test_fk_indexes.sql', 'utf8');
const professionalEntryMigration = fs.readFileSync('supabase/migrations/202612060005_professional_assessment_entry.sql', 'utf8');

test('assessment UI persists only through the dedicated private assessment tables', () => {
  for (const table of ['athlete_assessments', 'athlete_assessment_measurements', 'athlete_assessment_consents', 'athlete_assessment_photos']) {
    assert.ok(ui.includes("from('" + table + "')"), 'UI must use ' + table);
  }
  assert.ok(!ui.includes('localStorage'), 'sensitive assessments must not be persisted in browser local storage');
});

test('consent UI supports per-professional categories and athlete-only revocation', () => {
  for (const category of ['body_measurements', 'performance_tests', 'progress_photos', 'health_metrics']) {
    assert.ok(index.includes('data-assessment-consent="' + category + '"'), 'missing consent control for ' + category);
  }
  assert.ok(ui.includes("revoked_by:state.userId"), 'revocation must be attributed to the athlete');
  assert.ok(ui.includes("revocation_reason:"), 'revocation must have a reason');
  assert.ok(ui.includes("selectedLink?.status!=='active'"), 'new grants require an active relationship');
});

test('assessment UI clears sensitive form and history when account changes', () => {
  assert.ok(ui.includes('resetAssessmentForm()'));
  assert.ok(ui.includes("athleteAssessmentHistory').innerHTML"));
  assert.ok(ui.includes("professionalAssessmentList').innerHTML"));
  for (const position of ['Front','Side','Back']) assert.ok(ui.includes("assessmentPhoto"+position));
});

test('athlete can edit and delete only their own assessment history', () => {
  assert.ok(index.includes('id="assessmentFormTitle"'));
  assert.ok(index.includes('id="cancelAssessmentEdit"'));
  assert.ok(ui.includes("rpc('nexfit_update_assessment'"));
  assert.ok(ui.includes('data-edit-assessment'));
  assert.ok(ui.includes('data-delete-assessment'));
  assert.ok(ui.includes("storage.from('athlete-progress-photos').remove(paths)"));
});

test('quick weight check-in saves a single private body-mass measurement', () => {
  assert.ok(index.includes('id="assessmentWeightForm"'));
  assert.ok(index.includes('id="assessmentWeightDate"'));
  assert.ok(index.includes('id="assessmentWeightValue"'));
  assert.ok(index.includes('id="assessmentWeightAverage"'));
  assert.ok(ui.includes('async function saveQuickWeight'));
  assert.ok(ui.includes("metric_key:'body_mass',value,unit:'kg'"));
  assert.ok(ui.includes("protocol_label:'Pesagem rápida'"));
  assert.ok(index.includes('<option value="quick-weight">Pesagem rápida</option>'));
  assert.ok(ui.includes('resetWeightForm()'));
  assert.ok(ui.includes("assessmentWeightForm')?.addEventListener('submit',saveQuickWeight)"));
});

test('weight rolling average uses the complete trailing calendar window', () => {
  assert.ok(ui.includes("new Date(date+'T12:00:00')"));
  assert.ok(ui.includes('rollingStart.setDate(rollingStart.getDate()-6)'));
  assert.ok(ui.includes("filter(([key])=>key>=from&&key<=date)"));
  assert.equal([...index.matchAll(/id="assessmentComparison"/g)].length, 1);
});

test('weight trend reports a seven-day rolling average without imputing missing days', () => {
  assert.ok(ui.includes('function renderWeightTracker()'));
  assert.ok(ui.includes('dailyAverages'));
  assert.ok(ui.includes('dia(s) com pesagem'));
  assert.ok(ui.includes('Últimos 14 dias'));
  assert.ok(ui.includes('sem preencher dias sem registro'));
});

test('progress photo comparison is private, date-selectable and supports a reveal slider', () => {
  assert.ok(index.includes('id="assessmentPhotoComparePanel"'));
  assert.ok(index.includes('id="assessmentPhotoComparePosition"'));
  assert.ok(index.includes('id="assessmentPhotoCompareBefore"'));
  assert.ok(index.includes('id="assessmentPhotoCompareAfter"'));
  assert.ok(index.includes('id="assessmentPhotoCompareSlider"'));
  assert.ok(index.includes('id="assessmentPhotoCompareOverlay"'));
  assert.ok(index.includes('id="assessmentPhotoCompareSideMode"'));
  assert.ok(index.includes('id="assessmentPhotoCompareSideBySide"'));
  assert.ok(index.includes('id="assessmentPhotoCompareMetricsList"'));
  assert.ok(index.includes('id="assessmentPeriodComparison"'));
  assert.ok(index.includes('id="assessmentPeriodBefore"'));
  assert.ok(index.includes('id="assessmentPeriodAfter"'));
  assert.ok(index.includes('id="assessmentPeriodMetrics"'));
  assert.ok(index.includes('id="athletePerformanceTestForm"'));
  assert.ok(index.includes('id="athletePerformanceTestFields"'));
  assert.ok(index.includes('id="athletePerformanceTestHistory"'));
  assert.ok(ui.includes('function renderPhotoComparison()'));
  assert.ok(ui.includes('eligiblePositions'));
  assert.ok(ui.includes("photo.view_position||'unclassified'"));
  assert.ok(ui.includes("dateInputValue(photo.assessment.measured_at)!==beforeDate"));
  assert.ok(ui.includes('photo.signedUrl&&photo.assessment'));
  assert.ok(ui.includes("overlay.style.clipPath='inset(0 0 0 '+value+'%)'"));
  assert.ok(ui.includes("assessmentPhotoCompareSlider')?.addEventListener('input',updatePhotoComparePosition)"));
  assert.ok(ui.includes("assessmentPhotoComparePanel').hidden=true"));
});

test('assessment history compares matching metrics without assigning improvement labels', () => {
  assert.ok(index.includes('id="assessmentComparison"'));
  assert.ok(ui.includes('Variação desde a avaliação anterior'));
  assert.ok(ui.includes('previousMap'));
  assert.ok(ui.includes('beforeMap.get(row.metric_key).unit===row.unit'));
  assert.ok(ui.includes('Diferenças numéricas entre registros'));
  assert.ok(!ui.includes('melhora automática'));
});

test('progress photo uploads strip image metadata and use the private Storage bucket', () => {
  for (const position of ['Front','Side','Back']) assert.ok(index.includes('id="assessmentPhoto'+position+'"'));
  assert.ok(ui.includes('async function prepareProgressPhoto'));
  assert.ok(ui.includes('createImageBitmap'));
  assert.ok(ui.includes("canvas.toBlob(resolve,'image/webp',0.86)"));
  assert.ok(ui.includes("from('athlete-progress-photos').upload"));
  assert.ok(ui.includes("createSignedUrl(photo.object_path,300)"));
  assert.ok(ui.includes("view_position:position"));
  assert.ok(ui.includes("includes(position)"));
  assert.ok(ui.includes("assessmentPhotoComparePosition')?.addEventListener('change',renderPhotoComparison)"));
});

test('assessment directory RPC resolves display names without exposing email', () => {
  assert.ok(ui.includes("rpc('nexfit_assessment_parties')"));
  assert.ok(ui.includes("display_name"));
  assert.ok(!ui.includes("row.email"));
});

test('professional photos use a short-lived signed URL and separate consent scope', () => {
  assert.match(ui, /createSignedUrl\(photo\.object_path,300\)/);
  assert.ok(migration.includes("consent.category='progress_photos'"), 'photo access must use its own consent category');
  assert.ok(migration.includes('athlete_assessment_photos'), 'photo metadata must be separate from body measurements');
});

test('assessment notes and protocol labels are persisted under the assessment RLS boundary', () => {
  assert.ok(ui.includes('protocol_label:'));
  assert.ok(ui.includes('notes:$(' + "'assessmentNotes'" + ')?.value.trim()||null'));
  assert.match(notesMigration, /ADD COLUMN IF NOT EXISTS protocol_label text/);
  assert.match(notesMigration, /ADD COLUMN IF NOT EXISTS notes text/);
});

test('assessment UI module is loaded and cached by the PWA', () => {
  assert.ok(index.includes('athlete-assessment-ui.js?v=' + release.build));
  assert.ok(worker.includes('athlete-assessment-ui.js?v=' + release.build));
});


test('guided progress photos persist a nullable, constrained anatomical position', () => {
  assert.match(photoPositionMigration, /ADD COLUMN IF NOT EXISTS view_position text/);
  assert.match(photoPositionMigration, /view_position IS NULL OR view_position IN \('front','side','back'\)/);
  assert.ok(ui.includes("select('id,assessment_id,object_path,captured_at,view_position')"));
  assert.ok(ui.includes("view_position:photo.view_position"));
  assert.ok(index.includes('Captura guiada de fotos de progresso'));
  assert.ok(index.includes('Corpo de frente'));
  assert.ok(index.includes('Perfil lateral'));
  assert.ok(index.includes('De costas'));
});


test('photo comparison supports side-by-side view and date-linked measurement differences', () => {
  assert.ok(ui.includes("updatePhotoCompareMode('side')"));
  assert.ok(ui.includes('assessmentPhotoCompareSideBefore'));
  assert.ok(ui.includes('function renderPhotoComparisonMetrics(beforeAssessment,afterAssessment)'));
  assert.ok(ui.includes('state.measurements.filter(row=>row.assessment_id===beforeAssessment.id)'));
  assert.ok(ui.includes('state.measurements.filter(row=>row.assessment_id===afterAssessment.id)'));
  assert.ok(ui.includes('previousMap.get(row.metric_key).unit===row.unit'));
  assert.ok(ui.includes('Diferenças numéricas entre avaliações'));
  assert.ok(index.includes('Medidas nas datas selecionadas'));
});


test('athletes can compare any two assessment dates using matching metric keys and units', () => {
  assert.ok(ui.includes('function renderAssessmentPeriodComparison()'));
  assert.ok(ui.includes('const distinctDates=new Set(ordered.map(row=>dateInputValue(row.measured_at)))'));
  assert.ok(ui.includes('function buildAssessmentMetricDeltaTable(beforeAssessment,afterAssessment,emptyMessage)'));
  assert.ok(ui.includes('beforeMap.get(row.metric_key).unit===row.unit'));
  assert.ok(ui.includes("assessmentPeriodBefore')?.addEventListener('change',renderAssessmentPeriodComparison)"));
  assert.ok(ui.includes("assessmentPeriodAfter')?.addEventListener('change',renderAssessmentPeriodComparison)"));
  assert.ok(index.includes('Escolha duas avaliações para comparar'));
  assert.ok(ui.includes('Não há medidas em comum nas duas avaliações selecionadas.'));
});

 
test('athletes can export or delete an individual private progress photo', () => {
  assert.ok(ui.includes('async function downloadProgressPhoto(photoId)'));
  assert.ok(ui.includes("createSignedUrl(photo.object_path,300)"));
  assert.ok(ui.includes('anchor.download='));
  assert.ok(ui.includes('async function deleteProgressPhoto(photoId)'));
  assert.ok(ui.includes("from('athlete_assessment_photos').delete()"));
  assert.ok(ui.includes("from('athlete-progress-photos').remove([photo.object_path])"));
  assert.ok(ui.includes('data-download-progress-photo'));
  assert.ok(ui.includes('data-delete-progress-photo'));
  assert.ok(ui.includes('Foto de progresso excluída com segurança.'));
});

 
test('performance test results use their own consent category and measured values', () => {
  assert.ok(ui.includes("category:'performance_tests',purpose_key:'performance_evaluation'"));
  assert.ok(ui.includes("from('athlete_assessment_performance_tests').insert"));
  assert.ok(ui.includes("from('athlete_assessment_performance_tests').select"));
  assert.ok(ui.includes('performanceTestLabel(test.test_key)'));
  assert.ok(ui.includes('state.performanceTests=results.data||[]'));
  assert.ok(performanceTestMigration.includes('athlete_assessment_performance_tests_select_owner_or_consented_professional'));
  assert.ok(performanceTestMigration.includes("consent.category='performance_tests'"));
  assert.ok(performanceTestMigration.includes("'performance_test_created'"));
  assert.ok(performanceIndexMigration.includes('ON public.athlete_assessment_performance_tests(assessment_id,athlete_id)'));
  assert.ok(performanceIndexMigration.includes('ON public.athlete_assessment_performance_tests(created_by)'));
  assert.ok(index.includes('Registre resultados medidos diretamente'));
  assert.ok(index.includes('não estima 1RM'));
});


test('athletes can configure which body measurements appear in their assessment form', () => {
  assert.ok(index.includes('id="assessmentMetricSettings"'));
  assert.ok(index.includes('id="assessmentMetricSettingsFields"'));
  assert.ok(ui.includes("from('athlete_measurement_preferences').upsert"));
  assert.ok(ui.includes("select('enabled_metric_keys')"));
  assert.ok(ui.includes('renderMeasurementFields'));
  assert.ok(ui.includes('renderMeasurementSettings'));
  assert.ok(ui.includes('saveMeasurementPreferences'));
  assert.ok(cat.includes('renderMetricSettings'));
  assert.ok(preferencesMigration.includes('athlete_measurement_preferences'));
  assert.ok(preferencesMigration.includes("'body_mass'"));
  assert.ok(preferencesMigration.includes("'calf_right'"));
  assert.ok(preferencesMigration.includes('enable row level security'));
  assert.ok(preferencesMigration.includes('auth.uid()) = athlete_id'));
});


test('professional can record new body measurements only after a separate athlete consent', () => {
  assert.ok(index.includes('id="professionalAssessmentAthlete"'));
  assert.ok(index.includes('id="professionalAssessmentMetrics"'));
  assert.ok(index.includes('data-assessment-consent="body_measurements_entry"'));
  assert.ok(ui.includes("purpose:'professional_entry'"));
  assert.ok(ui.includes("rpc('nexfit_professional_create_assessment'"));
  assert.ok(ui.includes('professionalWritableAthletes'));
  assert.ok(professionalEntryMigration.includes('professional_entry'));
  assert.ok(professionalEntryMigration.includes('security invoker'));
  assert.ok(professionalEntryMigration.includes('created_by=(select auth.uid())'));
  assert.ok(professionalEntryMigration.includes('athlete_professional_access'));
  assert.ok(professionalEntryMigration.includes('athlete_assessment_consents'));
  assert.ok(professionalEntryMigration.includes('athlete_measurement_preferences_select_consented_entry'));
});

test('athlete and professional entry validate protocol-required skinfolds before persistence',()=>{
 assert.ok(ui.includes('validateProtocolMeasurements(protocolValue,measurements)'));
 assert.ok(ui.includes('formatSkinfoldSum(protocolValue,measurements)'));
 assert.ok(cat.includes('Este protocolo exige estas dobras em milímetros'));
 assert.ok(index.includes('Jackson-Pollock 3 pontos · masculino'));
 assert.ok(index.includes('Jackson-Pollock 3 pontos · feminino'));
});

test('shows derived body composition in athlete and professional history and period comparisons',()=>{
 assert.ok(cat.includes('calculateBodyComposition'));
 assert.ok(ui.includes('compositionForAssessment'));
 assert.ok(ui.includes('Massa gorda (calculada)'));
 assert.ok(ui.includes('Massa livre de gordura (calculada)'));
 assert.ok(ui.includes('compositionValues+testValues'));
});

test('athlete can generate a private printable report from loaded assessment data',()=>{
 assert.ok(index.includes('id="exportAssessmentReport"'));
 assert.ok(ui.includes('function exportAssessmentReport()'));
 assert.ok(ui.includes('NexfitAthleteAssessmentReport'));
 assert.ok(ui.includes("addEventListener('click',exportAssessmentReport)"));
});

test('athlete-only body comparison uses bounded completed-session history and clearly avoids causal claims',()=>{
 const asset='./src/measurements/athlete-training-body-correlation.js?v='+release.build;
 const uiAsset='./src/measurements/athlete-assessment-ui.js?v='+release.build;
 assert.ok(index.includes('id="assessmentTrainingBodyCorrelationContent"'));
 assert.ok(index.includes('Treinos e medidas corporais'));
 assert.ok(index.indexOf('src="'+asset+'"')<index.indexOf('src="'+uiAsset+'"'));
 assert.ok(worker.includes(asset));
 assert.ok(ui.includes("from('training_sessions').select('id,started_at,finished_at,status')"));
 assert.ok(ui.includes(".eq('athlete_id',userId).eq('status','completed')"));
 assert.ok(ui.includes("state.assessments.slice(0,12)"));
 assert.ok(ui.includes('Volume externo'));
 assert.ok(ui.includes("from('training_set_logs').select('session_id,exercise_id,set_number,reps_completed,load_kg')"));
 assert.ok(ui.includes('setLogs:state.trainingSetLogs'));
 assert.ok(ui.includes('não comprova causalidade'));
 assert.ok(ui.includes('trainingSessionsError'));
});

test('unavailable set-log reads are not displayed as zero external training volume',()=>{
 assert.ok(ui.includes("state.trainingSetLogsError?'—':row.volumeSets"));
 assert.ok(ui.includes("state.trainingSetLogsError||row.externalVolumeKgReps===null?'—'"));
});
