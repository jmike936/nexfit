'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const report=require('../../src/measurements/athlete-assessment-report.js');
const catalog=require('../../src/measurements/athlete-measurement-catalog.js');

test('builds a private printable evolution report with derived composition and protocol skinfold sum',()=>{
 const html=report.buildHtml({
  athleteName:'Atleta <Teste>',
  catalog,
  assessments:[{id:'a1',measured_at:'2026-01-01',protocol_key:'jackson_pollock_3',protocol_label:'Jackson-Pollock 3 pontos · masculino',notes:'Primeira avaliação'}],
  measurements:[
   {assessment_id:'a1',metric_key:'body_mass',value:80,unit:'kg'},
   {assessment_id:'a1',metric_key:'body_fat_percent',value:20,unit:'%'},
   {assessment_id:'a1',metric_key:'skinfold_chest',value:10,unit:'mm'},
   {assessment_id:'a1',metric_key:'skinfold_abdominal',value:20,unit:'mm'},
   {assessment_id:'a1',metric_key:'skinfold_thigh',value:30,unit:'mm'}
  ]
 });
 assert.match(html,/Atleta &lt;Teste&gt;/);
 assert.match(html,/Massa gorda calculada/);
 assert.match(html,/Massa livre de gordura calculada/);
 assert.match(html,/Soma das dobras do protocolo/);
 assert.match(html,/60 mm/);
 assert.match(html,/Imprimir \/ salvar PDF/);
 assert.match(html,/não estima percentual de gordura/i);
 assert.doesNotMatch(html,/<script src=/i);
});

test('escapes athlete notes, photo URLs and labels before placing them in the report',()=>{
 const html=report.buildHtml({
  athleteName:'Nome <img src=x onerror=alert(1)>',
  assessments:[{id:'a1',measured_at:'2026-02-01',notes:'<script>alert(1)</script>'}],
  measurements:[],
  photos:[{assessment_id:'a1',signedUrl:'https://example.test/photo?a=1&b=2',view_position:'front',captured_at:'2026-02-01'}]
 });
 assert.doesNotMatch(html,/<script>alert\(1\)<\/script>/i);
 assert.match(html,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/i);
 assert.match(html,/&amp;b=2/);
 assert.match(html,/onerror=alert/);
});

test('returns an explicit empty-state report when no measurements or photos exist',()=>{
 const html=report.buildHtml({assessments:[{id:'a1',measured_at:'2026-03-01'}]});
 assert.match(html,/Não há medidas registradas/);
 assert.match(html,/Relatório de evolução física/);
 assert.match(html,/class="brand-logo" src="\.\/assets\/nexfit-neon-logo-black\.webp" alt="NEXFIT"/);
 assert.doesNotMatch(html,/<div class="brand">NEXFIT<\/div>/);
});


test('shows first-to-latest deltas only for matching metric units and percentage points',()=>{
 const html=report.buildHtml({
  catalog,
  assessments:[{id:'a1',measured_at:'2026-01-01'},{id:'a2',measured_at:'2026-02-01'}],
  measurements:[
   {assessment_id:'a1',metric_key:'body_mass',value:80,unit:'kg'},
   {assessment_id:'a2',metric_key:'body_mass',value:78,unit:'kg'},
   {assessment_id:'a1',metric_key:'body_fat_percent',value:20,unit:'%'},
   {assessment_id:'a2',metric_key:'body_fat_percent',value:18,unit:'%'},
   {assessment_id:'a1',metric_key:'waist',value:90,unit:'cm'},
   {assessment_id:'a2',metric_key:'waist',value:85,unit:'mm'}
  ]
 });
 assert.match(html,/Variação no período/);
 assert.ok(html.includes('-2 kg'));
 assert.ok(html.includes('-2 p.p.'));
 assert.ok(html.includes('<th scope="row">Cintura</th><td>90 cm</td><td>85 mm</td><td>—</td>'));
});


test('compares the first and latest available measurement when intermediate assessments omit it',()=>{
 const html=report.buildHtml({
  catalog,
  assessments:[
   {id:'a1',measured_at:'2026-01-01'},
   {id:'a2',measured_at:'2026-02-01'},
   {id:'a3',measured_at:'2026-03-01'}
  ],
  measurements:[
   {assessment_id:'a2',metric_key:'body_mass',value:80,unit:'kg'},
   {assessment_id:'a3',metric_key:'body_mass',value:77,unit:'kg'},
   {assessment_id:'a2',metric_key:'body_fat_percent',value:22,unit:'%'},
   {assessment_id:'a3',metric_key:'body_fat_percent',value:20,unit:'%'}
  ]
 });
 assert.ok(html.includes('<th scope="row">Peso corporal</th><td>—</td><td>80 kg</td><td>77 kg</td><td>-3 kg</td>'));
 assert.ok(html.includes('<th scope="row">Percentual de gordura</th><td>—</td><td>22 %</td><td>20 %</td><td>-2 p.p.</td>'));
});
