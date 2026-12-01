'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const progress=require('../../src/workouts/workout-progress.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('hasSetLog compares exercise identity and numeric set number',()=>{
 const logs=[{exercise_id:'ex1',set_number:'2'},{exercise_id:'ex2',set_number:1}];
 assert.equal(progress.hasSetLog('ex1',2,logs),true);
 assert.equal(progress.hasSetLog('ex2','1',logs),true);
 assert.equal(progress.hasSetLog('ex1',1,logs),false);
 assert.equal(progress.hasSetLog('ex3',2,logs),false);
});

test('exercise progress is done when every repetition set has completed reps',()=>{
 const rows=[{id:'ex1',sets:[{mode:'reps'},{mode:'reps'}]}];
 const logs=[
  {exercise_id:'ex1',set_number:1,reps_completed:10},
  {exercise_id:'ex1',set_number:2,reps_completed:8}
 ];
 assert.deepEqual(progress.exerciseProgress(0,rows,logs,new Set()),{done:2,total:2,skipped:0,status:'done'});
});

test('exercise progress is partial when completed and skipped sets are mixed',()=>{
 const rows=[{id:'ex1',sets:[{mode:'reps'},{mode:'reps'},{mode:'reps'}]}];
 const logs=[{exercise_id:'ex1',set_number:1,reps_completed:10}];
 const skipped=new Set(['ex1:2','ex1:3']);
 assert.deepEqual(progress.exerciseProgress(0,rows,logs,skipped),{done:1,total:3,skipped:2,status:'partial'});
});

test('exercise progress is skipped when every set was marked as skipped',()=>{
 const rows=[{id:'ex1',sets:[{mode:'reps'},{mode:'reps'}]}];
 const skipped=new Set(['ex1:1','ex1:2']);
 assert.deepEqual(progress.exerciseProgress(0,rows,[],skipped),{done:0,total:2,skipped:2,status:'skipped'});
});

test('zero-repetition logs count as skipped sets',()=>{
 const rows=[{id:'ex1',sets:[{mode:'reps'}]}];
 const logs=[{exercise_id:'ex1',set_number:1,reps_completed:0}];
 assert.deepEqual(progress.exerciseProgress(0,rows,logs,new Set()),{done:0,total:1,skipped:1,status:'skipped'});
});

test('timed sets are complete when a positive duration was recorded',()=>{
 const rows=[{id:'ex1',sets:[{mode:'countdown'}]}];
 const logs=[{exercise_id:'ex1',set_number:1,duration_seconds:30}];
 assert.deepEqual(progress.exerciseProgress(0,rows,logs,new Set()),{done:1,total:1,skipped:0,status:'done'});
});

test('missing exercise rows produce an empty pending progress result',()=>{
 assert.deepEqual(progress.exerciseProgress(4,[],[],new Set()),{done:0,total:0,skipped:0,status:'pending'});
});

test('workout progress API is shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutProgress,progress);
 assert.equal(Object.isFrozen(progress),true);
});

test('browser loads workout progress after timer core and before musculacao and caches it',()=>{
 const modulePath='./src/workouts/workout-progress.js?v='+release.build;
 const timerPath='./src/workouts/workout-timer-core.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+timerPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-progress.js'));
 assert.ok(!serviceWorker.includes('./workout-progress.js?v='));
});
