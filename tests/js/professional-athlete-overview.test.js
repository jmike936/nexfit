'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const overview=require('../../src/workouts/professional-athlete-overview.js');

const now=new Date('2026-12-07T12:00:00.000Z');

test('summarizes only completed sessions belonging to the authorized athlete roster',()=>{
 const result=overview.summarizeProfessionalAthletes({
  now,
  athletes:[{athlete_id:'a',display_name:'Ana'},{athlete_id:'b',display_name:'Bruna'}],
  sessions:[
   {athlete_id:'a',status:'completed',started_at:'2026-12-06T12:00:00.000Z'},
   {athlete_id:'a',status:'in_progress',started_at:'2026-12-07T10:00:00.000Z'},
   {athlete_id:'b',status:'completed',started_at:'2026-11-20T12:00:00.000Z'},
   {athlete_id:'outsider',status:'completed',started_at:'2026-12-07T11:00:00.000Z'}
  ]
 });
 assert.deepEqual(result.totals,{athletes:2,sessions7d:1,sessions30d:2,withoutRecentSession:0});
 assert.equal(result.athletes[0].sessions7d,1);
 assert.equal(result.athletes[1].sessions7d,0);
 assert.equal(result.athletes[1].sessions30d,1);
});

test('excludes future, invalid and older-than-30-day sessions from moving windows',()=>{
 const result=overview.summarizeProfessionalAthletes({
  now,athletes:[{athlete_id:'a',display_name:'Ana'}],
  sessions:[
   {athlete_id:'a',status:'completed',started_at:'2026-12-08T00:00:00.000Z'},
   {athlete_id:'a',status:'completed',started_at:'not-a-date'},
   {athlete_id:'a',status:'completed',started_at:'2026-11-06T11:59:59.999Z'}
  ]
 });
 assert.equal(result.athletes[0].sessions7d,0);
 assert.equal(result.athletes[0].sessions30d,0);
 assert.equal(result.athletes[0].lastSessionAt,null);
 assert.equal(result.totals.withoutRecentSession,1);
});

test('normalizes duplicate roster IDs, sorts names and disambiguates equal names',()=>{
 const rows=overview.normalizeAthletes([
  {athlete_id:'id-000001',display_name:'Alex'},
  {athlete_id:'id-000002',display_name:'Alex'},
  {athlete_id:'id-000001',display_name:''},
  {athlete_id:'id-000003',display_name:''}
 ]);
 assert.equal(rows.length,3);
 assert.deepEqual(rows.slice(0,2).map(row=>row.displayName),['Alex · 000001','Alex · 000002']);
 assert.equal(rows[2].displayName,'Atleta vinculado 3');
});

test('renders escaped names and explicit read-only privacy context',()=>{
 const html=overview.renderProfessionalAthleteOverview({
  now,athletes:[{athlete_id:'a',display_name:'<img src=x>'}],
  sessions:[{athlete_id:'a',status:'completed',started_at:'2026-12-06T12:00:00.000Z'}]
 });
 assert.match(html,/&lt;img src=x&gt;/);
 assert.doesNotMatch(html,/<img src=x>/);
 assert.match(html,/Consulta somente leitura/);
 assert.match(html,/1 atleta/);
 assert.match(html,/Último treino:/);
});

test('does not show partial metrics when the authorized session query fails',()=>{
 const html=overview.renderProfessionalAthleteOverview({athletes:[{athlete_id:'a'}],sessions:[],error:true});
 assert.match(html,/Não foi possível carregar os treinos recentes/);
 assert.doesNotMatch(html,/Treinos · 7 dias/);
});

test('professional agenda queries session history only for active history-authorized athlete IDs',()=>{
 const source=fs.readFileSync('musculacao.js','utf8');
 const start=source.indexOf('async function renderWeeklySchedule(){');
 const end=source.indexOf('\\n async function home(){',start);
 assert.ok(start>=0&&end>start);
 const schedule=source.slice(start,end);
 assert.match(schedule,/\.eq\('status','active'\)\.eq\('can_view_history',true\)/);
 assert.match(schedule,/\.in\('athlete_id',professionalAthleteIds\)\.eq\('status','completed'\)/);
 assert.match(schedule,/\.gte\('started_at',overviewSince\)/);
 assert.match(schedule,/renderProfessionalAthleteOverview/);
 assert.match(schedule,/isCurrent\(\)/);
});
