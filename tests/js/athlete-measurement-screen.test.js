'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const catalog=require('../../src/measurements/athlete-measurement-catalog.js');
const index=fs.readFileSync('index.html','utf8');
const assessmentUi=fs.readFileSync('src/measurements/athlete-assessment-ui.js','utf8');

test('defines stable body measurement keys, units and sensible input bounds',()=>{
 const keys=catalog.METRICS.map(metric=>metric.key);
 assert.equal(new Set(keys).size,keys.length);
 assert.equal(keys.length,25);
 assert.ok(keys.includes('body_mass'));
 assert.ok(keys.includes('body_fat_percent'));
 assert.ok(keys.includes('waist'));
 assert.ok(keys.includes('arm_left'));
 assert.ok(keys.includes('arm_right'));
 assert.ok(keys.includes('forearm_left'));
 assert.ok(keys.includes('forearm_right'));
 assert.ok(keys.includes('thigh_left'));
 assert.ok(keys.includes('thigh_right'));
 for(const metric of catalog.METRICS){
  assert.ok(metric.min>0);
  assert.ok(metric.max>metric.min);
  assert.ok(metric.unit);
 }
});

test('includes eleven individually recorded skinfold sites in millimeters',()=>{
 const folds=catalog.METRICS.filter(metric=>metric.group==='Dobras cutâneas');
 assert.deepEqual(folds.map(metric=>metric.key),[
  'skinfold_biceps','skinfold_iliac_crest','skinfold_supraspinale','skinfold_medial_calf',
  'skinfold_triceps','skinfold_subscapular','skinfold_chest',
  'skinfold_midaxillary','skinfold_suprailiac','skinfold_abdominal','skinfold_thigh'
 ]);
 assert.ok(folds.every(metric=>metric.unit==='mm'&&metric.min===1&&metric.max===80));
 const html=catalog.renderMetricFields();
 assert.match(html,/Bíceps/);
 assert.match(html,/Crista ilíaca/);
 assert.match(html,/Supraespinal/);
 assert.match(html,/Panturrilha medial/);
 assert.match(html,/Tríceps/);
 assert.match(html,/Subescapular/);
 assert.match(html,/Axilar média/);
 assert.match(html,/Supra-ilíaca/);
 assert.match(html,/Abdominal/);
 assert.match(html,/Coxa anterior/);
 assert.match(index,/Jackson-Pollock 3 pontos/);
 assert.match(index,/Jackson-Pollock 7 pontos/);
 assert.match(index,/Durnin-Womersley/);
 assert.match(index,/Faulkner/);
 assert.match(index,/ISAK/);
 assert.match(index,/registradas individualmente em milímetros/);
 assert.match(index,/sem todos os requisitos, o app não estima percentual de gordura/);
});

test('renders consistent measurement guidance without mixing anthropometry protocols',()=>{
 const html=catalog.renderMetricFields({disabled:false});
 assert.match(html,/Orientações para composição corporal/);
 assert.match(html,/Orientações para dobras cutâneas/);
 assert.match(html,/adipômetro calibrado/);
 assert.match(html,/Protocolos diferentes não devem ser misturados/);
 assert.match(html,/fita antropométrica inextensível/);
 assert.match(html,/Cintura e abdômen são medidas distintas/);
 assert.match(html,/não confundir com supra-ilíaca/);
 assert.match(html,/distinta da crista ilíaca e da supraespinal/);
 assert.match(html,/maior perímetro dos glúteos/);
});

test('renders disabled measurement fields by default and keeps units visible',()=>{
 const html=catalog.renderMetricFields();
 assert.match(html,/name="body_mass"/);
 assert.match(html,/name="body_fat_percent"/);
 assert.match(html,/name="waist"/);
 assert.match(html,/Braço esquerdo/);
 assert.match(html,/Braço direito/);
 assert.match(html,/Antebraço esquerdo/);
 assert.match(html,/Antebraço direito/);
 assert.match(html,/disabled aria-disabled="true"/);
 assert.match(html,/>\(kg\)</);
 assert.match(html,/>\(cm\)</);
});

test('athlete privacy screen manages granular consent by linked professional',()=>{
 assert.match(index,/data-profile-action="assessmentPrivacy"/);
 assert.match(index,/id="profileAssessmentPrivacy"/);
 assert.match(index,/Medidas corporais/);
 assert.match(index,/Testes de desempenho/);
 assert.match(index,/Fotos de progresso/);
 assert.match(index,/Saúde e frequência cardíaca/);
 assert.match(index,/Não configurado/);
 assert.match(index,/id="assessmentConsentProfessional"/);
 for(const category of ['body_measurements','performance_tests','progress_photos','health_metrics'])assert.match(index,new RegExp('data-assessment-consent="'+category+'"'));
 assert.match(index,/id="saveAssessmentConsents"/);
 assert.match(index,/NexfitAthleteAssessmentUI/);
 assert.match(index,/privacyButton\.hidden=isProfessional/);
 assert.match(index,/assessmentPrivacy:'profileAssessmentPrivacy'/);
});
 
test('professional assessment workspace is role-scoped and consent-first',()=>{
 assert.match(index,/data-profile-action="professionalMeasurements"/);
 assert.match(index,/id="profileProfessionalMeasurements"/);
 assert.match(index,/Acesso controlado pelo atleta/);
 assert.match(index,/id="professionalAssessmentList"/);
 assert.match(index,/professionalAssessmentSummaryAthletes/);
 assert.match(assessmentUi,/createSignedUrl\(photo\.object_path,300\)/);
 assert.match(index,/professionalMeasurements:'profileProfessionalMeasurements'/);
 assert.match(index,/professionalMeasurementButton\.hidden=!isProfessional/);
 assert.match(index,/measurementButton\.hidden=isProfessional/);
});
 
test('measurement workspace is connected to private persistence and history',()=>{
 assert.match(index,/data-profile-action="measurements"/);
 assert.match(index,/id="profileMeasurements"/);
 assert.match(index,/id="athleteAssessmentMetrics"/);
 assert.match(index,/id="saveAthleteAssessment"/);
 assert.match(index,/id="athleteAssessmentHistory"/);
 assert.match(assessmentUi,/from\('athlete_assessment_measurements'\)/);
 assert.match(assessmentUi,/protocol_label:/);
 assert.match(index,/athlete-measurement-catalog\.js/);
});

test('anthropometric protocols enforce their exact required skinfold sites and report sums only when complete',()=>{
 const sample=keys=>keys.map((metric_key,index)=>({metric_key,value:index+1,unit:'mm'}));
 const jp3Male=catalog.validateProtocolMeasurements('skinfold-jackson-pollock-3-male',sample(['skinfold_chest','skinfold_abdominal','skinfold_thigh']));
 assert.equal(jp3Male.valid,true);
 assert.equal(catalog.formatSkinfoldSum('skinfold-jackson-pollock-3-male',sample(['skinfold_chest','skinfold_abdominal','skinfold_thigh'])).value,6);
 const jp3Female=catalog.validateProtocolMeasurements('skinfold-jackson-pollock-3-female',sample(['skinfold_triceps','skinfold_suprailiac','skinfold_thigh']));
 assert.equal(jp3Female.valid,true);
 const jp7=catalog.validateProtocolMeasurements('skinfold-jackson-pollock-7',sample(catalog.PROTOCOL_REQUIREMENTS['skinfold-jackson-pollock-7']));
 assert.equal(jp7.valid,true);
 const dw=catalog.validateProtocolMeasurements('skinfold-durnin-womersley',sample(catalog.PROTOCOL_REQUIREMENTS['skinfold-durnin-womersley']));
 assert.equal(dw.valid,true);
 const faulkner=catalog.validateProtocolMeasurements('skinfold-faulkner',sample(catalog.PROTOCOL_REQUIREMENTS['skinfold-faulkner']));
 assert.equal(faulkner.valid,true);
 const isak=catalog.validateProtocolMeasurements('skinfold-isak',sample(catalog.PROTOCOL_REQUIREMENTS['skinfold-isak']));
 assert.equal(isak.valid,true);
 const incomplete=catalog.validateProtocolMeasurements('skinfold-isak',sample(['skinfold_triceps','skinfold_subscapular']));
 assert.equal(incomplete.valid,false);
 assert.ok(incomplete.missingLabels.includes('Panturrilha medial'));
 assert.equal(catalog.formatSkinfoldSum('skinfold-isak',sample(['skinfold_triceps'])),null);
 assert.equal(catalog.validateProtocolMeasurements('skinfold-jackson-pollock-3',sample([])).valid,false);
});

test('calculates fat and fat-free mass only when weight and measured body-fat percentage are present together',()=>{
 const result=catalog.calculateBodyComposition([{metric_key:'body_mass',value:80,unit:'kg'},{metric_key:'body_fat_percent',value:20,unit:'%'}]);
 assert.deepEqual(result,{bodyMassKg:80,bodyFatPercent:20,fatMassKg:16,fatFreeMassKg:64});
 assert.equal(catalog.calculateBodyComposition([{metric_key:'body_mass',value:80,unit:'kg'}]),null);
 assert.equal(catalog.calculateBodyComposition([{metric_key:'body_mass',value:80,unit:'kg'},{metric_key:'body_fat_percent',value:20,unit:'kg'}]),null);
 assert.equal(catalog.calculateBodyComposition([{metric_key:'body_mass',value:80,unit:'kg'},{metric_key:'body_fat_percent',value:90,unit:'%'}]),null);
});
