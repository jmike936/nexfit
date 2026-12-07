'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const overview=require('../../src/workouts/professional-athlete-overview.js');
const performance=require('../../src/workouts/professional-athlete-performance.js');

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
 const end=source.indexOf('async function home(){',start);
 assert.ok(start>=0&&end>start);
 const schedule=source.slice(start,end);
 assert.match(schedule,/\.eq\('status','active'\)\.eq\('can_view_history',true\)/);
 assert.match(schedule,/\.in\('athlete_id',professionalAthleteIds\)\.eq\('status','completed'\)/);
 assert.match(schedule,/\.gte\('started_at',overviewSince\)/);
 assert.match(schedule,/renderProfessionalAthleteOverview/);
 assert.match(schedule,/isCurrent\(\)/);
});

 
test('renders weekly adherence only from explicit authorized athlete data',()=>{
 const html=overview.renderProfessionalAthleteOverview({
  now,athletes:[{athlete_id:'a',display_name:'Ana'}],
  sessions:[],
  adherenceByAthlete:{a:{status:'available',percent:75,completedCount:3,dueCount:4}}
 });
 assert.match(html,/Aderência semanal: 75%/);
 assert.match(html,/3\/4 treinos vencidos/);
});
 
test('does not infer adherence when timezone is missing or schedule data is incomplete',()=>{
 const missingZone=overview.renderProfessionalAthleteOverview({
  now,athletes:[{athlete_id:'a',display_name:'Ana'}],sessions:[],
  adherenceByAthlete:{a:{status:'timezone-missing'}}
 });
 assert.match(missingZone,/fuso não confirmado/);
 const failed=overview.renderProfessionalAthleteOverview({
  now,athletes:[{athlete_id:'a',display_name:'Ana'}],sessions:[],adherenceError:true
 });
 assert.match(failed,/Aderência semanal indisponível/);
 assert.doesNotMatch(failed,/Aderência semanal: [0-9]+%/);
});
 
test('professional adherence queries only authorized athlete IDs and requires explicit time zones',()=>{
 const source=fs.readFileSync('musculacao.js','utf8');
 const start=source.indexOf('async function renderWeeklySchedule(){');
 const end=source.indexOf('async function home(){',start);
 const schedule=source.slice(start,end);
 assert.match(schedule,/from\('training_schedule_slots'\)\.select\('athlete_id,planned_for,subworkout_id,status'\)/);
 assert.match(schedule,/from\('athlete_time_zone_preferences'\)\.select\('athlete_id,time_zone'\)/);
 assert.match(schedule,/\.in\('athlete_id',professionalAthleteIds\)/);
 assert.match(schedule,/if\(!timeZone\)\{adherenceByAthlete\[athleteId\]=\{status:'timezone-missing'\}/);
 assert.match(schedule,/summarizeWeeklyAdherence\(/);
});

 
test('compares strength estimates for the same exercise across two 30-day periods',()=>{
 const result=performance.summarizePerformance({
  now:new Date('2026-12-07T12:00:00.000Z'),athletes:[{athlete_id:'a'}],
  sessions:[
   {id:'p1',athlete_id:'a',status:'completed',started_at:'2026-10-15T12:00:00.000Z'},
   {id:'p2',athlete_id:'a',status:'completed',started_at:'2026-10-25T12:00:00.000Z'},
   {id:'c1',athlete_id:'a',status:'completed',started_at:'2026-11-15T12:00:00.000Z'},
   {id:'c2',athlete_id:'a',status:'completed',started_at:'2026-11-25T12:00:00.000Z'}
  ],
  logs:[
   {session_id:'p1',exercise_id:'e',load_kg:50,reps_completed:8},
   {session_id:'p2',exercise_id:'e',load_kg:52,reps_completed:8},
   {session_id:'c1',exercise_id:'e',load_kg:60,reps_completed:8},
   {session_id:'c2',exercise_id:'e',load_kg:62,reps_completed:8}
  ],exerciseById:new Map([['e',{name:'Supino reto'}]])
 });
 assert.deepEqual(result.byAthlete.a,{status:'available',improved:1,stable:0,declined:0,comparedExercises:1});
});
 
test('requires two valid sessions in each period and excludes outsiders and future sessions',()=>{
 const result=performance.summarizePerformance({
  now:new Date('2026-12-07T12:00:00.000Z'),athletes:[{athlete_id:'a'}],
  sessions:[
   {id:'p1',athlete_id:'a',status:'completed',started_at:'2026-10-15T12:00:00.000Z'},
   {id:'c1',athlete_id:'a',status:'completed',started_at:'2026-11-15T12:00:00.000Z'},
   {id:'c2',athlete_id:'outsider',status:'completed',started_at:'2026-11-25T12:00:00.000Z'},
   {id:'future',athlete_id:'a',status:'completed',started_at:'2026-12-08T12:00:00.000Z'}
  ],
  logs:[
   {session_id:'p1',exercise_id:'e',load_kg:50,reps_completed:8},
   {session_id:'c1',exercise_id:'e',load_kg:60,reps_completed:8},
   {session_id:'c2',exercise_id:'e',load_kg:90,reps_completed:8},
   {session_id:'future',exercise_id:'e',load_kg:90,reps_completed:8},
   {session_id:'c1',exercise_id:'e',load_kg:0,reps_completed:8},
   {session_id:'c1',exercise_id:'e',load_kg:90,reps_completed:20}
  ],exerciseById:new Map([['e',{name:'Supino reto'}]])
 });
 assert.deepEqual(result.byAthlete.a,{status:'insufficient',improved:0,stable:0,declined:0,comparedExercises:0});
});
 
test('classifies changes under 2.5 percent as stable',()=>{
 const result=performance.summarizePerformance({
  now:new Date('2026-12-07T12:00:00.000Z'),athletes:[{athlete_id:'a'}],
  sessions:[
   {id:'p1',athlete_id:'a',status:'completed',started_at:'2026-10-15T12:00:00.000Z'},
   {id:'p2',athlete_id:'a',status:'completed',started_at:'2026-10-25T12:00:00.000Z'},
   {id:'c1',athlete_id:'a',status:'completed',started_at:'2026-11-15T12:00:00.000Z'},
   {id:'c2',athlete_id:'a',status:'completed',started_at:'2026-11-25T12:00:00.000Z'}
  ],
  logs:[
   {session_id:'p1',exercise_id:'e',load_kg:50,reps_completed:8},
   {session_id:'p2',exercise_id:'e',load_kg:50,reps_completed:8},
   {session_id:'c1',exercise_id:'e',load_kg:50.5,reps_completed:8},
   {session_id:'c2',exercise_id:'e',load_kg:50.5,reps_completed:8}
  ],exerciseById:new Map([['e',{name:'Supino reto'}]])
 });
 assert.deepEqual(result.byAthlete.a,{status:'available',improved:0,stable:1,declined:0,comparedExercises:1});
});
 
test('performance history uses the permission-checked RPC and authorized athlete IDs',()=>{
 const source=fs.readFileSync('musculacao.js','utf8');
 const start=source.indexOf('async function renderWeeklySchedule(){');
 const end=source.indexOf('async function home(){',start);
 const schedule=source.slice(start,end);
 assert.match(schedule,/rpc\('nexfit_professional_history_session_links'/);
 assert.match(schedule,/p_athlete_ids:professionalAthleteIds,p_since:performanceSince/);
 assert.match(schedule,/from\('training_sessions'\)/);
 assert.match(schedule,/from\('training_set_logs'\)/);
 assert.match(schedule,/from\('training_exercises'\)/);
 assert.match(schedule,/NexfitProfessionalAthletePerformance/);
 assert.match(schedule,/linkedSessions\.has\(/);
 assert.doesNotMatch(schedule,/from\('activities'\)\.select\('user_id,notes'\)/);
});

 
test('renders performance comparison as exercise counts without claiming unavailable progress',()=>{
 const html=overview.renderProfessionalAthleteOverview({
  now,athletes:[{athlete_id:'a',display_name:'Ana'}],sessions:[],
  performanceByAthlete:{a:{status:'available',improved:2,stable:1,declined:0,comparedExercises:3}}
 });
 assert.match(html,/2 em evolução/);
 assert.match(html,/1 estável/);
 const unavailable=overview.renderProfessionalAthleteOverview({
  now,athletes:[{athlete_id:'a',display_name:'Ana'}],sessions:[],performanceError:true
 });
 assert.match(unavailable,/Evolução de força indisponível/);
});

 
test('professional history reference RPC enforces active history permission and returns no activity details',()=>{
 const sql=fs.readFileSync('supabase/migrations/20261207160000_professional_history_session_links.sql','utf8');
 assert.match(sql,/security definer/i);
 assert.match(sql,/link\.status = 'active'/);
 assert.match(sql,/link\.can_view_history = true/);
 assert.match(sql,/session\.status = 'completed'/);
 assert.match(sql,/returns table\(athlete_id uuid, session_id uuid\)/);
 assert.doesNotMatch(sql,/returns table\([^)]*notes/i);
 assert.match(sql,/revoke all on function public\.nexfit_professional_history_session_links/);
 assert.match(sql,/grant execute on function public\.nexfit_professional_history_session_links\(uuid\[\], timestamptz\) to authenticated/);
 assert.match(sql,/session\.started_at >= pg_catalog\.greatest\(p_since/);
});
