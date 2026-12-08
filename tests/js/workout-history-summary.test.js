'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const summary=require('../../src/workouts/workout-history-summary.js');
const history=fs.readFileSync('src/workouts/workout-history.js','utf8');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('summary counts exercises, planned sets, completed sets and volume',()=>{
 const result=summary.buildWorkoutHistorySummary([{id:'e1',sets:[{},{},{}]},{id:'e2',sets:[{},{}]}],[
  {exercise_id:'e1',set_number:1,reps_completed:10,load_kg:20},
  {exercise_id:'e1',set_number:2,reps_completed:8,load_kg:22.5},
  {exercise_id:'e2',set_number:1,reps_completed:12,load_kg:10}
 ]);
 assert.deepEqual(result,{exerciseCount:2,plannedSetCount:5,completedSetCount:3,completionPercent:60,volumeKg:500,volumeSetCount:3,timedSetCount:0});
});

test('summary ignores duplicate, unknown and malformed logs',()=>{
 const result=summary.buildWorkoutHistorySummary([{id:'e1',sets:[{}]}],[
  {exercise_id:'e1',set_number:1,reps_completed:10,load_kg:5},
  {exercise_id:'e1',set_number:1,reps_completed:20,load_kg:5},
  {exercise_id:'other',set_number:1,reps_completed:10,load_kg:50},
  {exercise_id:'e1',set_number:0,reps_completed:10,load_kg:50}
 ]);
 assert.equal(result.completedSetCount,1);
 assert.equal(result.completionPercent,100);
 assert.equal(result.volumeKg,100);
});

test('summary separates timed sets and excludes incomplete volume inputs',()=>{
 const result=summary.buildWorkoutHistorySummary([{id:'e1',sets:[{},{},{}]}],[
  {exercise_id:'e1',set_number:1,duration_seconds:45,reps_completed:0,load_kg:null},
  {exercise_id:'e1',set_number:2,reps_completed:10,load_kg:null},
  {exercise_id:'e1',set_number:3,reps_completed:8,load_kg:0}
 ]);
 assert.equal(result.timedSetCount,1);
 assert.equal(result.volumeSetCount,1);
 assert.equal(result.volumeKg,0);
 assert.equal(result.completedSetCount,3);
 assert.equal(result.completionPercent,100);
});

test('summary handles missing collections and returns immutable results',()=>{
 assert.deepEqual(summary.buildWorkoutHistorySummary(null,null),{exerciseCount:0,plannedSetCount:0,completedSetCount:0,completionPercent:0,volumeKg:0,volumeSetCount:0,timedSetCount:0});
 assert.equal(Object.isFrozen(summary.buildWorkoutHistorySummary([],[])),true);
});


test('summary ignores logs outside the planned set range and reports completion rate',()=>{
 const result=summary.buildWorkoutHistorySummary([{id:'e1',sets:[{},{}]},{id:'e2',sets:[{}]}],[
  {exercise_id:'e1',set_number:1,reps_completed:10,load_kg:10},
  {exercise_id:'e1',set_number:3,reps_completed:10,load_kg:10},
  {exercise_id:'e2',set_number:1,duration_seconds:30}
 ]);
 assert.equal(result.plannedSetCount,3);
 assert.equal(result.completedSetCount,2);
 assert.equal(result.completionPercent,67);
});

test('history detail presents summary metrics and loads helper before history UI',()=>{
 assert.match(history,/NexfitWorkoutHistorySummary/);
 assert.match(history,/Resumo da sessão/);
 assert.match(history,/Séries executadas/);
 assert.match(history,/Volume registrado/);
 assert.match(history,/Conclusão do treino/);
 assert.match(history,/completionPercent/);
 assert.ok(index.indexOf('src="./src/workouts/workout-history-summary.js?v='+release.build+'"')<index.indexOf('src="./src/workouts/workout-history.js?v='+release.build+'"'));
 assert.ok(serviceWorker.includes('./src/workouts/workout-history-summary.js?v='+release.build));
});
