'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const calendar=fs.readFileSync('src/workouts/activity-calendar-view.js','utf8');
const homeView=fs.readFileSync('src/workouts/workout-home-view.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('activity calendar module loads before the strength shell and is cached by the service worker',()=>{
 const modulePath='./src/workouts/activity-calendar-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.includes('src="'+modulePath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes("'"+modulePath+"'"));
 assert.match(serviceWorker,/nexfit-app-shell-v288/);
});

test('training tab presents historical calendar instead of future planning',()=>{
 assert.ok(homeView.includes('data-training-tab=\\"agenda\\"'));
 assert.ok(homeView.includes("['agenda','Calendário']"));
 assert.match(homeView,/role="tab" aria-controls="workout-panel" aria-selected=/);
 assert.match(shell,/renderActivityCalendarMarkup/);
 assert.match(shell,/from\('activities'\)\.select\('id,sport,activity_date,duration_minutes,distance_km,notes,created_at'\)/);
 assert.doesNotMatch(shell,/await renderWeeklySchedule\(\)/);
});

test('home workout recommendation uses the least recently executed workout first',()=>{
 assert.match(shell,/sortWorkoutsByLastExecution\(workouts,lastExecution,lastExecutionForWorkout\)/);
 assert.match(shell,/const nextWorkout=workouts\[0\]/);
 assert.match(shell,/SEU PRÓXIMO TREINO/);
 assert.match(shell,/cards\.slice\(1\)\.join\(''\)/);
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
