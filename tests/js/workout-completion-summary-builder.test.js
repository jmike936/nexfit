'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const builder=require('../../src/workouts/workout-completion-summary-builder.js');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const index=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');

test('builds the completion summary preserving workout totals, duration and share metrics',()=>{
 const personalRecords=[{type:'load',value:80}];
 const sessionExerciseRows=[
  {id:'e1',name:'Agachamento',sets:[{},{}]},
  {id:'e2',name:'Prancha',sets:[{}]}
 ];
 const sessionSetLogs=[
  {exercise_id:'e1',reps_completed:8,load_kg:80},
  {exercise_id:'e1',reps_completed:10,load_kg:60},
  {exercise_id:'e2',duration_seconds:30},
  {exercise_id:'e1',reps_completed:0,load_kg:100}
 ];
 const summary=builder.buildWorkoutCompletionSummary({
  workoutTitle:'Treino A',startedAt:'2026-12-01T10:00:00.000Z',finishedAt:'2026-12-01T10:45:30.000Z',
  totalSets:8,sessionSetLogs,sessionExerciseRows,sessionRpe:7,
  progress:[{status:'done'},{status:'done'},{status:'partial'}],personalRecords,synced:true
 });
 assert.equal(summary.durationSeconds,2730);
 assert.equal(summary.sessionRpe,7);
 assert.equal(summary.sessionLoad,318.5);
 assert.equal(summary.sessionLoad,require('../../src/wellness/session-load-core.js').calculateSessionLoad({rpe:7,durationSeconds:2730}).load);
 assert.equal(summary.completedSets,3);
 assert.equal(summary.totalVolumeKg,1240);
 assert.equal(summary.totalTimedSeconds,30);
 assert.deepEqual(summary.exerciseSummaries,[
  {exerciseId:'e1',exerciseName:'Agachamento',completedSets:2,totalSets:2,totalVolumeKg:1240,totalTimedSeconds:0,bestLoadKg:80},
  {exerciseId:'e2',exerciseName:'Prancha',completedSets:1,totalSets:1,totalVolumeKg:0,totalTimedSeconds:30,bestLoadKg:0}
 ]);
 assert.equal(summary.completedExercises,2);
 assert.equal(summary.totalExercises,3);
 assert.equal(summary.skippedExercises,1);
 assert.equal(summary.allExercisesDone,false);
 assert.equal(summary.personalRecords,personalRecords);
 assert.equal(summary.synced,true);
});

test('preserves fallback title, zero duration, empty progress and offline state',()=>{
 const summary=builder.buildWorkoutCompletionSummary({
  workoutTitle:'Treino',startedAt:null,finishedAt:'2026-12-01T10:00:00.000Z',
  totalSets:0,sessionSetLogs:[],sessionExerciseRows:[],progress:[],personalRecords:[],synced:false
 });
 assert.equal(summary.durationSeconds,0);
 assert.equal(summary.sessionRpe,null);
 assert.equal(summary.sessionLoad,null);
 assert.equal(summary.startedAt,summary.finishedAt);
 assert.equal(summary.completedSets,0);
 assert.equal(summary.totalVolumeKg,0);
 assert.equal(summary.totalTimedSeconds,0);
 assert.deepEqual(summary.exerciseSummaries,[]);
 assert.equal(summary.completedExercises,0);
 assert.equal(summary.totalExercises,0);
 assert.equal(summary.skippedExercises,0);
 assert.equal(summary.allExercisesDone,false);
 assert.equal(summary.synced,false);
});

test('uses the shared session-load core and rejects invalid or absent session RPE',()=>{
 const base={workoutTitle:'D',startedAt:'2026-12-01T10:00:00Z',finishedAt:'2026-12-01T10:30:00Z',totalSets:0,progress:[],synced:true};
 for(const sessionRpe of [null,0,11,'invalid','']){
  const summary=builder.buildWorkoutCompletionSummary({...base,sessionRpe});
  assert.equal(summary.sessionRpe,null);
  assert.equal(summary.sessionLoad,null);
 }
});

test('returns a safe zero duration when completion timestamps are invalid',()=>{
 const summary=builder.buildWorkoutCompletionSummary({workoutTitle:'D',startedAt:'invalid',finishedAt:'invalid',totalSets:0,progress:[],sessionRpe:7});
 assert.equal(summary.durationSeconds,0);
 assert.equal(summary.sessionLoad,null);
 assert.equal(summary.sessionRpe,null);
});

test('counts partial and skipped exercises as not completed',()=>{
 const progress=[{status:'done'},{status:'partial'},{status:'skipped'}];
 const summary=builder.buildWorkoutCompletionSummary({
  workoutTitle:'B',startedAt:'2026-12-01T10:00:00Z',finishedAt:'2026-12-01T10:01:00Z',
  totalSets:2,sessionSetLogs:[{duration_seconds:0,reps_completed:0},{duration_seconds:15,reps_completed:0}],
  progress,personalRecords:[],synced:0
 });
 assert.equal(summary.completedSets,1);
 assert.equal(summary.totalTimedSeconds,15);
 assert.equal(summary.completedExercises,1);
 assert.equal(summary.skippedExercises,2);
 assert.equal(summary.allExercisesDone,false);
 assert.equal(summary.synced,false);
});

test('marks all exercises done only for a non-empty fully completed list',()=>{
 const summary=builder.buildWorkoutCompletionSummary({
  workoutTitle:'C',startedAt:null,finishedAt:'2026-12-01T10:00:00Z',
  totalSets:1,sessionSetLogs:[{reps_completed:1}],progress:[{status:'done'}],personalRecords:[],synced:true
 });
 assert.equal(summary.allExercisesDone,true);
});

test('exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutCompletionSummaryBuilder,builder);
 assert.equal(Object.isFrozen(builder),true);
 assert.equal(typeof builder.buildWorkoutCompletionSummary,'function');
});

test('loads the shared session-load core before completion, history and workout modules',()=>{
 const corePath='./src/wellness/session-load-core.js?v='+release.build;
 const builderPath='./src/workouts/workout-completion-summary-builder.js?v='+release.build;
 const historyPath='./src/workouts/workout-history.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+corePath+'"')<index.indexOf('src="'+builderPath+'"'));
 assert.ok(index.indexOf('src="'+corePath+'"')<index.indexOf('src="'+historyPath+'"'));
 assert.ok(index.indexOf('src="'+corePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(sw.indexOf(corePath)<sw.indexOf(historyPath));
});

test('loads and caches the builder before the workout shell',()=>{
 const path='./src/workouts/workout-completion-summary-builder.js?v='+release.build;
 assert.ok(index.indexOf('src="'+path+'"')<index.indexOf('src="./musculacao.js?v='+release.build+'"'));
 assert.ok(sw.includes(path));
 assert.match(shell,/NexfitWorkoutCompletionSummaryBuilder/);
 assert.match(shell,/buildWorkoutCompletionSummary\(/);
});
