'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const view=require('../../src/workouts/activity-calendar-view.js');

test('month helpers calculate leap-year bounds and navigate months',()=>{
 assert.deepEqual(view.monthBounds('2024-02'),{start:'2024-02-01',end:'2024-02-29',days:29});
 assert.equal(view.shiftMonth('2026-12',1),'2027-01');
 assert.equal(view.shiftMonth('2027-01',-1),'2026-12');
 assert.equal(view.monthBounds('2026-13'),null);
});

test('activities are grouped by local activity date and invalid dates are ignored',()=>{
 const grouped=view.groupActivities([
  {id:'a',activity_date:'2026-12-01',sport:'Natação'},
  {id:'b',activity_date:'2026-12-01',sport:'Musculação'},
  {id:'c',activity_date:'invalid',sport:'Corrida'},
  {id:'d',activity_date:'2026-02-30',sport:'Corrida'},
  {id:'e',activity_date:'2026-13-01',sport:'Corrida'},
  {id:'f',activity_date:'2024-02-29T12:00:00Z',sport:'Corrida'}
 ]);
 assert.equal(grouped.get('2026-12-01').length,2);
 assert.equal(grouped.size,2);
 assert.equal(grouped.get('2024-02-29').length,1);
 assert.equal(view.isValidDate('2024-02-29'),true);
 assert.equal(view.isValidDate('2026-02-29'),false);
 assert.equal(view.isValidDate('2026-02-30'),false);
});

test('calendar uses modality icon for one activity and NEXFIT mark for multiple activities',()=>{
 const html=view.renderActivityCalendarMarkup({
  month:'2026-12',
  activities:[
   {id:'a',activity_date:'2026-12-01',sport:'Natação'},
   {id:'b',activity_date:'2026-12-02',sport:'Musculação'},
   {id:'c',activity_date:'2026-12-02',sport:'Corrida'}
  ]
 });
 assert.match(html,/🏊/);
 assert.match(html,/🏋️/);
 assert.ok(html.includes('class="activity-calendar-marker nexfit" src="./assets/nexfit-pwa.svg"'));
 assert.match(html,/data-calendar-date="2026-12-02"/);
 assert.match(html,/data-calendar-refresh/);
});

test('selected date shows activity summaries and opens strength history by activity id',()=>{
 const html=view.renderActivityCalendarMarkup({
  month:'2026-12',selectedDate:'2026-12-02',
  activities:[
   {id:'strength-id',activity_date:'2026-12-02',sport:'Musculação',duration_minutes:55,notes:'Treino A [NEXFIT_SESSION:abc] [NEXFIT_DURATION_SECONDS:3720]'},
   {id:'swim-id',activity_date:'2026-12-02',sport:'Natação',duration_minutes:30,distance_km:1.2}
  ]
 });
 assert.match(html,/data-view-workout="strength-id"/);
 assert.match(html,/55 min/);
 assert.match(html,/1,2 km/);
 assert.doesNotMatch(html,/NEXFIT_(?:SESSION|DURATION_SECONDS)/);\n assert.match(html,/Treino A/);
});

test('sport icons recognize the supported activity categories',()=>{
 assert.equal(view.sportIcon('Natação'),'🏊');
 assert.equal(view.sportIcon('Musculação'),'🏋️');
 assert.equal(view.sportIcon('Corrida'),'🏃');
 assert.equal(view.sportIcon('Ciclismo'),'🚴');
 assert.equal(view.sportIcon('Caminhada'),'🚶');
 assert.equal(view.sportIcon('Futebol'),'⚽');
 assert.equal(view.sportIcon('Basquete'),'🏀');
 assert.equal(view.sportIcon('Vôlei'),'🏐');
 assert.equal(view.sportIcon('Tênis'),'🎾');
 assert.equal(view.sportIcon('Boxe'),'🥊');
 assert.equal(view.sportIcon('Yoga'),'🧘');
 assert.equal(view.sportIcon('Modalidade personalizada'),'🏅');
});

test('calendar dates expose localized accessible labels and selected state',()=>{
 const html=view.renderActivityCalendarMarkup({
  month:'2026-12',selectedDate:'2026-12-01',
  activities:[{id:'a',activity_date:'2026-12-01',sport:'Musculação'}]
 });
 assert.match(html,/aria-label="terça-feira, 1 de dezembro de 2026, 1 atividade\(s\)" aria-pressed="true"/);
 assert.match(html,/aria-pressed="false"/);
 assert.match(html,/role="group" aria-label="Dias do mês"/);
 assert.doesNotMatch(html,/role="grid"/);
});

test('empty months explain that no activity has been registered yet',()=>{
 const html=view.renderActivityCalendarMarkup({month:'2026-12',activities:[]});
 assert.match(html,/Nenhuma atividade registrada neste mês/);
});
