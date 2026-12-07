const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/weekly-schedule-view.js');

test('builds Monday to Sunday range without UTC date drift',()=>{
 assert.deepEqual(view.getWeekRange(new Date(2026,11,7,0,15)),{start:'2026-12-07',end:'2026-12-13',today:'2026-12-07'});
 assert.deepEqual(view.getWeekRange('2026-12-06',0),{start:'2026-11-30',end:'2026-12-06',today:'2026-12-06'});
});
test('calculates the athlete-local week from an explicit IANA time zone',()=>{
 const instant=new Date('2026-12-07T02:00:00.000Z');
 assert.deepEqual(view.getWeekRange(instant,0,'America/Fortaleza'),{start:'2026-11-30',end:'2026-12-06',today:'2026-12-06'});
 assert.deepEqual(view.getWeekRange(instant,0,'Asia/Tokyo'),{start:'2026-12-07',end:'2026-12-13',today:'2026-12-07'});
});

test('shifts date-only weeks across month and year boundaries',()=>{
 assert.equal(view.shiftDate('2026-12-31',1),'2027-01-01');
 assert.equal(view.shiftDate('invalid',1),null);
 assert.deepEqual(view.getWeekRange('2027-01-01',-1),{start:'2026-12-21',end:'2026-12-27',today:'2027-01-01'});
});
test('renders escaped program and workout data and keeps date-only values',()=>{
 const html=view.renderWeeklyScheduleMarkup({
  week:{start:'2026-12-07',end:'2026-12-13'},
  programs:[{id:'p1',current_version_id:'v1',title:'Plano <A>'}],
  workouts:[{id:'w1',program_id:'p1',version_id:'v1',title:'Treino & força'}],
  slots:[{id:'s1',planned_for:'2026-12-09',workout_title:'Treino & força',program_title:'Plano <A>'}],
  canEdit:true
 });
 assert.match(html,/Plano &lt;A&gt;/);
 assert.match(html,/Treino &amp; força/);
 assert.match(html,/type="date" min="2026-12-07" max="2026-12-13"/);
 assert.match(html,/id="weeklyScheduleRepeat"/);
 assert.match(html,/12 semanas/);
 assert.match(html,/data-agenda-week="-1"/);
});
test('renders an explicit timezone confirmation form and adherence summary',()=>{
 const html=view.renderWeeklyScheduleMarkup({
  week:{start:'2026-12-07',end:'2026-12-13',today:'2026-12-07'},
  timeZone:'America/Fortaleza',detectedTimeZone:'America/Sao_Paulo',showTimeZoneSetup:true,
  adherence:{available:true,percent:75,completedCount:3,dueCount:4,upcomingCount:2,missedCount:1,extraCompletedCount:1}
 });
 assert.match(html,/weeklyScheduleTimeZoneForm/);
 assert.match(html,/value="America\/Fortaleza"/);
 assert.match(html,/75%/);
 assert.match(html,/3 de 4 treinos vencidos concluídos/);
 assert.match(html,/Não realizados/);
});
test('shows reschedule and cancel controls only for future active slots with timezone permission',()=>{
 const html=view.renderWeeklyScheduleMarkup({
  week:{start:'2026-12-07',end:'2026-12-13',today:'2026-12-07'},
  canManageExisting:true,
  slots:[
   {id:'future-1',planned_for:'2026-12-09',status:'planned',workout_title:'Treino A'},
   {id:'cancelled-1',planned_for:'2026-12-10',status:'cancelled',workout_title:'Treino B'},
   {id:'today-1',planned_for:'2026-12-07',status:'planned',workout_title:'Treino C'}
  ]
 });
 assert.match(html,/data-agenda-reschedule="future-1"/);
 assert.match(html,/data-agenda-cancel="future-1"/);
 assert.match(html,/min="2026-12-08" max="2026-12-13"/);
 assert.match(html,/Cancelado/);
 assert.doesNotMatch(html,/data-agenda-reschedule="cancelled-1"/);
 assert.doesNotMatch(html,/data-agenda-cancel="today-1"/);
});
test('does not expose lifecycle controls without a confirmed timezone',()=>{
 const html=view.renderWeeklyScheduleMarkup({
  week:{start:'2026-12-07',end:'2026-12-13',today:'2026-12-07'},
  canManageExisting:false,
  slots:[{id:'future-1',planned_for:'2026-12-09',status:'planned'}]
 });
 assert.doesNotMatch(html,/data-agenda-reschedule/);
 assert.doesNotMatch(html,/data-agenda-cancel/);
});

test('distinguishes no plan from incomplete adherence data',()=>{
 const week={start:'2026-12-07',end:'2026-12-13',today:'2026-12-07'};
 const noPlan=view.renderWeeklyScheduleMarkup({week,adherence:{available:false,reason:'no-plan'}});
 const incomplete=view.renderWeeklyScheduleMarkup({week,adherence:{available:false,reason:'incomplete-data'}});
 assert.match(noPlan,/Sem planejamento cadastrado/);
 assert.match(incomplete,/Aderência indisponível/);
 assert.match(incomplete,/Nenhum percentual parcial/);
});

test('does not expose editor for read-only or missing schema states',()=>{
 const html=view.renderWeeklyScheduleMarkup({week:{start:'2026-12-07',end:'2026-12-13'},notice:'Agenda indisponível',canEdit:false});
 assert.doesNotMatch(html,/weeklyScheduleForm/);
 assert.match(html,/Agenda indisponível/);
});

test('renders names only for authorized professional athletes and escapes display data',()=>{
 const html=view.renderProfessionalAthleteSelector([
  {athlete_id:'athlete-b',display_name:'Bruna'},
  {athlete_id:'athlete-a',display_name:'Ana'},
  {athlete_id:'athlete-a',display_name:'Ana'},
  {athlete_id:'athlete-x',display_name:'<img src=x>'}
 ],'athlete-b');
 assert.match(html,/Ana/);
 assert.match(html,/Bruna/);
 assert.match(html,/value="athlete-b" selected/);
 assert.equal((html.match(/<option/g)||[]).length,3);
 assert.match(html,/&lt;img src=x&gt;/);
 assert.doesNotMatch(html,/<img src=x>/);
 assert.ok(html.indexOf('Ana')<html.indexOf('Bruna'));
 assert.equal(view.renderProfessionalAthleteSelector([],''),'');
});
test('uses neutral fallback labels and disambiguates equal display names',()=>{
 const html=view.renderProfessionalAthleteSelector([
  {athlete_id:'athlete-000001',display_name:'Alex'},
  {athlete_id:'athlete-000002',display_name:'Alex'},
  {athlete_id:'athlete-000003',display_name:''}
 ]);
 assert.match(html,/Alex · 000001/);
 assert.match(html,/Alex · 000002/);
 assert.match(html,/Atleta vinculado 3/);
});

test('explains missing athlete timezone without asking the professional to configure it',()=>{
 const html=view.renderWeeklyScheduleMarkup({
  week:{start:'2026-12-07',end:'2026-12-13'},timeZoneReadOnly:true
 });
 assert.match(html,/Fuso horário do atleta não confirmado/);
 assert.match(html,/até que o atleta confirme/);
 assert.doesNotMatch(html,/Configure seu fuso horário/);
});

test('professional schedule wiring is limited to active history-authorized athlete links',()=>{
 const source=fs.readFileSync('musculacao.js','utf8');
 const start=source.indexOf('async function renderWeeklySchedule(){');
 const end=source.indexOf('\n async function home(){',start);
 assert.ok(start>=0&&end>start);
 const schedule=source.slice(start,end);
 assert.match(schedule,/\.eq\('professional_id',renderUserId\)\.eq\('status','active'\)\.eq\('can_view_history',true\)/);
 assert.match(schedule,/db\.rpc\('nexfit_assessment_parties'\)/);
 assert.match(schedule,/party\?\.party_role==='athlete'/);
 assert.match(schedule,/allowedAthleteIds\.has\(String\(party\.party_id\|\|' '\)\)/);
 assert.match(schedule,/targetAthleteId=weeklyScheduleAthleteId/);
 assert.match(schedule,/weeklyScheduleRenderGeneration/);
 assert.match(schedule,/isCurrent=\(\)=>userRef\(\)\?\.id===renderUserId&&weeklyScheduleRenderGeneration===renderGeneration/);
 assert.match(schedule,/\.eq\('athlete_id',targetAthleteId\)\.gte\('planned_for'/);
 assert.match(schedule,/\.eq\('athlete_id',targetAthleteId\)\.eq\('status','completed'\)/);
 assert.match(schedule,/!isProfessional&&allVersionIds\.length/);
 assert.match(schedule,/canEdit=!isProfessional/);
 assert.match(schedule,/canManageExisting:!isProfessional/);
 assert.match(schedule,/showTimeZoneSetup:!isProfessional/);
 assert.match(schedule,/workout_title:isProfessional\?'Treino planejado'/);
});
