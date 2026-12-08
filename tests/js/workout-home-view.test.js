'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-home-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const fieldCalls=[];
const field=(...args)=>{fieldCalls.push(args);return '<label>'+args[1]+'</label><input id="'+args[0]+'">'};

test('workout home view preserves tabs and active state',()=>{
 const html=view.renderWorkoutHomeMarkup('models',field);
 assert.ok(html.includes('class="active" data-training-tab="models"'));
 for(const tab of ['mine','evolution','agenda'])assert.ok(html.includes('data-training-tab="'+tab+'"'));
 assert.ok(html.includes('aria-label="Treinos"'));
});

test('calendar tab contains only calendar content and navigation',()=>{
 fieldCalls.length=0;
 const html=view.renderWorkoutHomeMarkup('agenda',field);
 assert.ok(html.includes('id="weeklyTrainingSchedule"'));
 assert.ok(!html.includes('programSearch'));
 assert.ok(!html.includes('programList'));
 assert.ok(!html.includes('Gerenciar Programas'));
 assert.ok(!html.includes('Gerenciar Treinos'));
 assert.ok(!html.includes('professionalAccessDetails'));
 assert.equal(fieldCalls.length,0);
});

test('evolution tab contains only evolution content and navigation',()=>{
 fieldCalls.length=0;
 const html=view.renderWorkoutHomeMarkup('evolution',field);
 assert.ok(html.includes('id="exerciseEvolution"'));
 assert.ok(!html.includes('weeklyTrainingSchedule'));
 assert.ok(!html.includes('programSearch'));
 assert.ok(!html.includes('Gerenciar Treinos'));
 assert.equal(fieldCalls.length,0);
});

test('models tab contains model search and listing, without management controls',()=>{
 fieldCalls.length=0;
 const html=view.renderWorkoutHomeMarkup('models',field);
 assert.ok(html.includes('Buscar modelo'));
 assert.ok(html.includes('id="programSearch"'));
 assert.ok(html.includes('id="programList"'));
 assert.ok(!html.includes('Gerenciar Programas'));
 assert.ok(!html.includes('Gerenciar Treinos'));
 assert.ok(!html.includes('professionalAccessDetails'));
 assert.equal(fieldCalls.length,0);
});

test('my workouts tab retains program list and management controls',()=>{
 fieldCalls.length=0;
 const html=view.renderWorkoutHomeMarkup('mine',field);
 for(const id of ['programSearch','programList','programCategory','programTitle','programDesc','createProgram','professionalProgramFields','athleteEmail','createForAthlete','programManagement','trainingManagementDetails','workoutProgram','workoutTitle','workoutDescription','createWorkout','trainingManagement','professionalAccessDetails','professionalEmail','accessType','requestAccess','accessList','notifications'])assert.ok(html.includes('id="'+id+'"'),id);
 assert.deepEqual(fieldCalls.map(args=>args[0]),['programTitle','athleteEmail','workoutTitle','professionalEmail']);
});

test('next workout suggestion belongs to the athlete dashboard and starts directly',()=>{
 assert.ok(index.includes('class="home-workout-card"'));
 assert.ok(index.includes('id="homeWorkoutName"'));
 assert.ok(index.includes('id="homeWorkoutProgram"'));
 assert.ok(index.includes('id="startHomeWorkout"'));
 assert.match(shell,/updateDashboardWorkoutSuggestion\(nextWorkout\?\.workout,nextWorkout\?\.program/);
 assert.doesNotMatch(shell,/next-workout-prompt|SEU PRÓXIMO TREINO/);
});

test('browser loads and caches workout home view before the strength shell',()=>{
 const modulePath='./src/workouts/workout-home-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.match(shell,/window\.NexfitWorkoutHomeView/);
 assert.match(shell,/renderWorkoutHomeMarkup\(activeTrainingTab,field\)/);
 assert.match(shell,/data-training-tab/);
 assert.match(shell,/event\.key==='ArrowRight'/);
 assert.match(shell,/event\.key==='ArrowLeft'/);
 assert.match(shell,/event\.key==='Home'/);
 assert.match(shell,/event\.key==='End'/);
 assert.match(shell,/activeTrainingTab==='agenda'[\s\S]*renderActivityCalendar\(\);return/);
 assert.match(shell,/activeTrainingTab==='evolution'[\s\S]*renderNexfitExerciseEvolution/);
});

test('workout tabs expose selected state and labelled tab panels',()=>{
 for(const tab of ['mine','models','evolution','agenda']){
  const html=view.renderWorkoutHomeMarkup(tab,field);
  assert.ok(html.includes('role="tablist"'));
  assert.ok(html.includes('id="workout-tab-'+tab+'" role="tab"'));
  assert.ok(html.includes('aria-selected="true" tabindex="0"'));
  assert.ok(html.includes('role="tabpanel" aria-labelledby="workout-tab-'+tab+'"'));
  for(const other of ['mine','models','evolution','agenda']){
   if(other===tab)continue;
   assert.ok(html.includes('id="workout-tab-'+other+'" role="tab"'));
  }
 }
});
