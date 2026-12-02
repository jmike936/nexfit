'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const builder=require('../../src/workouts/workout-completion-summary-builder.js');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const index=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');

test('builds the completion summary preserving workout totals and duration',()=>{
 const personalRecords=[{type:'load',value:80}];
 const summary=builder.buildWorkoutCompletionSummary({
  workoutTitle:'Treino A',startedAt:'2026-12-01T10:00:00.000Z',finishedAt:'2026-12-01T10:45:30.000Z',
  totalSets:8,sessionSetLogs:[{reps_completed:8},{duration_seconds:30},{reps_completed:0},{reps_completed:10,duration_seconds:0}],
  progress:[{status:'done'},{status:'done'},{status:'partial'}],personalRecords,synced:true
 });
 assert.deepEqual(summary,{
  workoutTitle:'Treino A',finishedAt:'2026-12-01T10:45:30.000Z',durationSeconds:2730,completedSets:3,totalSets:8,
  completedExercises:2,totalExercises:3,skippedExercises:1,allExercisesDone:false,
  personalRecords,synced:true
 });
 assert.equal(summary.personalRecords,personalRecords);
});

test('preserves fallback title, zero duration, empty progress and offline state',()=>{
 const summary=builder.buildWorkoutCompletionSummary({
  workoutTitle:'Treino',startedAt:null,finishedAt:'2026-12-01T10:00:00.000Z',
  totalSets:0,sessionSetLogs:[],progress:[],personalRecords:[],synced:false
 });
 assert.deepEqual(summary,{
  workoutTitle:'Treino',finishedAt:'2026-12-01T10:00:00.000Z',durationSeconds:0,completedSets:0,totalSets:0,
  completedExercises:0,totalExercises:0,skippedExercises:0,allExercisesDone:false,
  personalRecords:[],synced:false
 });
});

test('counts partial and skipped exercises as not completed',()=>{
 const progress=[{status:'done'},{status:'partial'},{status:'skipped'}];
 const summary=builder.buildWorkoutCompletionSummary({
  workoutTitle:'B',startedAt:'2026-12-01T10:00:00Z',finishedAt:'2026-12-01T10:01:00Z',
  totalSets:2,sessionSetLogs:[{duration_seconds:0,reps_completed:0},{duration_seconds:15,reps_completed:0}],
  progress,personalRecords:[],synced:0
 });
 assert.equal(summary.completedSets,1);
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

test('loads and caches the builder before the workout shell',()=>{
 const path='./src/workouts/workout-completion-summary-builder.js?v='+release.build;
 assert.ok(index.indexOf('src="'+path+'"')<index.indexOf('src="./musculacao.js?v='+release.build+'"'));
 assert.ok(sw.includes(path));
 assert.match(shell,/NexfitWorkoutCompletionSummaryBuilder/);
 assert.match(shell,/buildWorkoutCompletionSummary\(/);
});
