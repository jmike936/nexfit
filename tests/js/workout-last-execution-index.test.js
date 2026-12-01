'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-last-execution-index.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const workoutHistoryKey=(programId,type,identity)=>programId+':'+type+':'+identity;

test('last execution index prefers stable workout identity over legacy title',()=>{
 const result=view.buildLastExecutionIndex(
  [{id:'session-1',program_id:'program-1',subworkout_id:'workout-1'}],
  new Map([['session-1','2026-11-30']]),
  [{id:'workout-1',identity_id:'stable-1',title:'Supino reto'}],
  workoutHistoryKey
 );
 assert.deepEqual([...result.entries()],[['program-1:identity:stable-1','2026-11-30']]);
});

test('last execution index uses normalized legacy title only when stable identity is absent',()=>{
 const result=view.buildLastExecutionIndex(
  [{id:'session-1',program_id:'program-1',subworkout_id:'workout-1'}],
  new Map([['session-1','2026-11-30']]),
  [{id:'workout-1',identity_id:null,title:'  Supino RETO  '}],
  workoutHistoryKey
 );
 assert.deepEqual([...result.entries()],[['program-1:legacy-title:supino reto','2026-11-30']]);
});

test('last execution index keeps the latest date for repeated sessions of a workout',()=>{
 const result=view.buildLastExecutionIndex(
  [{id:'session-latest',program_id:'program-1',subworkout_id:'workout-1'},{id:'session-old',program_id:'program-1',subworkout_id:'workout-1'}],
  new Map([['session-latest','2026-11-30'],['session-old','2026-10-15']]),
  [{id:'workout-1',identity_id:'stable-1',title:'Supino'}],
  workoutHistoryKey
 );
 assert.deepEqual([...result.entries()],[['program-1:identity:stable-1','2026-11-30']]);
});

test('last execution index ignores missing sessions, dates and unmatched workouts',()=>{
 const result=view.buildLastExecutionIndex(
  [{id:'no-date',program_id:'p',subworkout_id:'w1'},{id:'missing-workout',program_id:'p',subworkout_id:'w2'},{id:'no-subworkout',program_id:'p',subworkout_id:null}],
  new Map([['no-date',null],['missing-workout','2026-11-30'],['no-subworkout','2026-11-30']]),
  [{id:'w1',identity_id:'stable-1',title:'Supino'}],
  workoutHistoryKey
 );
 assert.equal(result.size,0);
});

test('last execution index exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutLastExecutionIndex,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.buildLastExecutionIndex,'function');
});

test('browser loads and caches last execution index before the strength shell',()=>{
 const modulePath='./src/workouts/workout-last-execution-index.js?v='+release.build;
 const previousModulePath='./src/workouts/workout-activity-session-index.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+previousModulePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-last-execution-index.js'));
 assert.ok(!serviceWorker.includes('./workout-last-execution-index.js?v='));
 assert.match(shell,/window\.NexfitWorkoutLastExecutionIndex/);
 assert.match(shell,/buildLastExecutionIndex\(history\.data\|\|\[\],activityDateBySession,historicalSubworkouts\.data\|\|\[\],workoutHistoryKey\)/);
});
