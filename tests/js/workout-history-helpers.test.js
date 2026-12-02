'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const helpers=require('../../src/workouts/workout-history-helpers.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('workout history key keeps program, key type and value separated',()=>{
 assert.equal(helpers.workoutHistoryKey('program-1','identity','workout-9'),'program-1|identity|workout-9');
 assert.equal(helpers.workoutHistoryKey(12,'legacy-title','upper body'),'12|legacy-title|upper body');
});

test('last execution lookup prefers stable workout identity',()=>{
 const history=new Map([[helpers.workoutHistoryKey('p1','identity','w1'),'2026-11-30']]);
 assert.equal(helpers.lastExecutionForWorkout('p1',{identity_id:'w1',title:'Old title'},history),'2026-11-30');
});

test('last execution lookup falls back to normalized legacy title only without identity',()=>{
 const history=new Map([[helpers.workoutHistoryKey('p1','legacy-title','treino de pernas'),'2026-11-28']]);
 assert.equal(helpers.lastExecutionForWorkout('p1',{identity_id:'',title:'  TREINO DE PERNAS  '},history),'2026-11-28');
});

test('last execution lookup does not fall back to title when stable identity exists',()=>{
 const history=new Map([[helpers.workoutHistoryKey('p1','legacy-title','treino de pernas'),'2026-11-28']]);
 assert.equal(helpers.lastExecutionForWorkout('p1',{identity_id:'w2',title:'Treino de pernas'},history),null);
});

test('last execution lookup falls back to source program for a personal fork',()=>{
 const history=new Map([
  [helpers.workoutHistoryKey('source-1','identity','workout-1'),'2026-11-30'],
  [helpers.workoutHistoryKey('fork-1','identity','workout-1'),'2026-12-01']
 ]);
 assert.equal(helpers.lastExecutionForWorkout('fork-1',{identity_id:'workout-1',title:'Treino'},history,'source-1'),'2026-12-01');
 history.delete(helpers.workoutHistoryKey('fork-1','identity','workout-1'));
 assert.equal(helpers.lastExecutionForWorkout('fork-1',{identity_id:'workout-1',title:'Treino'},history,'source-1'),'2026-11-30');
 const legacy=new Map([[helpers.workoutHistoryKey('source-1','legacy-title','treino a'),'2026-11-29']]);
 assert.equal(helpers.lastExecutionForWorkout('fork-1',{identity_id:'',title:'Treino A'},legacy,'source-1'),'2026-11-29');
});

test('last execution lookup returns null when no history exists',()=>{
 assert.equal(helpers.lastExecutionForWorkout('p1',{identity_id:'w3',title:'Treino'},new Map()),null);
 assert.equal(helpers.lastExecutionForWorkout('p1',{identity_id:'',title:''},new Map()),null);
});

test('date label formats ISO calendar dates without timezone conversion',()=>{
 assert.equal(helpers.dateLabel('2026-12-01'),'01/12/2026');
 assert.equal(helpers.dateLabel('2026-02-30'),'30/02/2026');
});

test('date label returns empty for non-string and non-ISO values',()=>{
 assert.equal(helpers.dateLabel(null),'');
 assert.equal(helpers.dateLabel(20261201),'');
 assert.equal(helpers.dateLabel('01/12/2026'),'');
 assert.equal(helpers.dateLabel('2026-2-01'),'');
});

test('workout history helpers are shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutHistoryHelpers,helpers);
 assert.equal(Object.isFrozen(helpers),true);
});

test('browser loads history helpers after muscle focus and before musculacao and caches them',()=>{
 const modulePath='./src/workouts/workout-history-helpers.js?v='+release.build;
 const focusPath='./src/exercises/exercise-muscle-focus.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+focusPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-history-helpers.js'));
 assert.ok(!serviceWorker.includes('./workout-history-helpers.js?v='));
});
