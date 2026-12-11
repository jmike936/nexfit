'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const calendar=fs.readFileSync('src/workouts/activity-calendar-view.js','utf8');
const homeView=require('../../src/workouts/workout-home-view.js');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const field=(id,label,placeholder,type='text')=>'<label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" placeholder="'+placeholder+'">';

test('activity calendar module loads before the strength shell and is cached by the service worker',()=>{
 const modulePath='./src/workouts/activity-calendar-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.includes('src="'+modulePath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes("'"+modulePath+"'"));
 assert.match(serviceWorker,/nexfit-app-shell-v\\d+/);
});

test('training tab presents historical calendar instead of future planning',()=>{
 const markup=homeView.renderWorkoutHomeMarkup('agenda',field);
 assert.match(markup,/data-training-tab="agenda"/);
 assert.ok(markup.includes('Calendário'));
 assert.match(markup,/role="tab" aria-controls="workout-panel" aria-selected=/);
 assert.match(markup,/role="tabpanel" aria-labelledby="workout-tab-agenda"/);
 assert.match(shell,/renderActivityCalendarMarkup/);
 assert.match(shell,/from\('activities'\)\.select\('id,sport,activity_date,duration_minutes,distance_km,notes,created_at'\)/);
 assert.doesNotMatch(shell,/await renderWeeklySchedule\(\)/);
});

test('each workout tab renders only its own content',()=>{
 const calendarMarkup=homeView.renderWorkoutHomeMarkup('agenda',field);
 const modelsMarkup=homeView.renderWorkoutHomeMarkup('models',field);
 const evolutionMarkup=homeView.renderWorkoutHomeMarkup('evolution',field);
 const mineMarkup=homeView.renderWorkoutHomeMarkup('mine',field);
 assert.match(calendarMarkup,/weeklyTrainingSchedule/);
 assert.doesNotMatch(calendarMarkup,/programSearch|Gerenciar Treinos|programManagement/);
 assert.match(modelsMarkup,/Buscar modelo/);
 assert.doesNotMatch(modelsMarkup,/Gerenciar Treinos|weeklyTrainingSchedule/);
 assert.match(evolutionMarkup,/exerciseEvolution/);
 assert.doesNotMatch(evolutionMarkup,/programSearch|weeklyTrainingSchedule|Gerenciar Treinos/);
 assert.match(mineMarkup,/Gerenciar Treinos/);
 assert.match(mineMarkup,/Buscar treino/);
});

test('home workout recommendation uses the least recently executed workout first',()=>{
 assert.match(shell,/sortWorkoutsByLastExecution\(workouts,lastExecution,lastExecutionForWorkout\)/);
 assert.match(shell,/const nextWorkout=workouts\[0\]/);
 assert.match(index,/class="home-workout-card"[\s\S]*?id="homeWorkoutName"[\s\S]*?id="startHomeWorkout"/);
 assert.doesNotMatch(shell,/SEU PRÓXIMO TREINO|next-workout-prompt/);
});

test('dashboard loads the next-workout suggestion without requiring the athlete to open Treinos',()=>{
 assert.match(index,/renderAthleteHomeConsistency\(\);window\.refreshDashboardWorkoutSuggestion\?\.\(\)/);
 assert.ok(index.includes('musculacao.js?v='+release.build+'" onload="window.refreshDashboardWorkoutSuggestion?.()'));
 assert.match(index,/if\(target==='home'\)window\.refreshDashboardWorkoutSuggestion\?\.\(true\)/);
 assert.match(shell,/window\.refreshDashboardWorkoutSuggestion=refreshDashboardWorkoutSuggestion/);
 assert.match(shell,/from\('training_programs'\)\.select\('\*'\)/);
 assert.match(shell,/from\('training_subworkouts'\)[\s\S]*?from\('training_program_versions'\)/);
 assert.match(shell,/sortWorkoutsByLastExecution\(workouts,lastExecution,lastExecutionForWorkout\)/);
 assert.match(shell,/dashboardSuggestionLoadedUserId=renderUserId/);
});

test('dashboard program query hydrates the shared program cache before the home card can start a workout',()=>{
 const loader=shell.slice(shell.indexOf('async function refreshDashboardWorkoutSuggestion'),shell.indexOf('window.refreshDashboardWorkoutSuggestion=refreshDashboardWorkoutSuggestion'));
 const hydration=loader.indexOf('plans=Array.isArray(programsQuery.data)?programsQuery.data:[]');
 const selection=loader.indexOf('filterProgramsForPersonalForks(plans,renderUserId)');
 const suggestion=loader.indexOf('updateDashboardWorkoutSuggestion(nextWorkout?.workout,nextWorkout?.program');
 assert.ok(hydration>=0,'the home suggestion must hydrate the shared plans state');
 assert.ok(selection>hydration,'program filtering must use the hydrated state');
 assert.ok(suggestion>selection,'the card must be wired only after programs are available');
 assert.match(loader,/nexfit-offline-programs:'\+String\(renderUserId\)/);
 assert.match(shell,/plans\.find\(p=>String\(p\.id\)===String\(programId\)&&canManageProgramLocally\(p\)&&p\.status==='active'\)/);
});

test('dashboard suggestion leaves loading state on empty programs and offers retry on read errors',()=>{
 assert.match(shell,/Você ainda não tem um programa ativo com treinos/);
 assert.match(shell,/Seu programa ativo ainda não possui treinos cadastrados/);
 assert.match(shell,/Tentar novamente →/);
 assert.match(shell,/refreshDashboardWorkoutSuggestion\(true\)/);
});

test('calendar ignores stale month requests after navigation or account changes',()=>{
 assert.match(shell,/activityCalendarRenderGeneration=0/);
 assert.match(shell,/const renderGeneration=\+\+activityCalendarRenderGeneration/);
 assert.match(shell,/const renderMonth=activityCalendarMonth,renderSelectedDate=activityCalendarSelectedDate/);
 assert.match(shell,/renderGeneration===activityCalendarRenderGeneration&&activityCalendarMonth===renderMonth/);
 assert.match(shell,/if\(!isCurrent\(\)\)return;[\s\S]*?if\(query\.error\)/);
 assert.match(shell,/host\.innerHTML=renderActivityCalendarMarkup\(\{month:renderMonth,activities,selectedDate:renderSelectedDate\}\)/);
 assert.match(shell,/button\.onclick=\(\)=>\{\s*if\(!isCurrent\(\)\)return;/);
});

test('calendar date selection opens the activity detail and strength history actions use activity ids',()=>{
 assert.match(shell,/\[data-calendar-date\]/);
 assert.match(calendar,/data-view-workout/);
});


test('athlete home does not show a hardcoded monthly activity goal',()=>{
 assert.doesNotMatch(index,/class="home-progress"|goalPct|goalBar|weeklyChart/);
 assert.doesNotMatch(index,/Registrar 12 atividades no mês|monthCount/);
 assert.match(index,/id="athleteWeeklyConsistency"/);
 assert.match(index,/function renderAthleteHomeConsistency\(\)/);
});
