'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const builder=require('../../src/workouts/workout-previous-loads-builder.js');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const index=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');

test('keeps the first valid load for each exercise identity and rep count',()=>{
 const rows=[
  {exercise_id:'a1',reps_completed:8,load_kg:60},
  {exercise_id:'a1',reps_completed:10,load_kg:50},
  {exercise_id:'a2',reps_completed:8,load_kg:62},
  {exercise_id:'a1',reps_completed:8,load_kg:65},
  {exercise_id:'b1',reps_completed:8,load_kg:30}
 ];
 const names=new Map([['a1','supino'],['a2','supino'],['b1','rosca']]);
 assert.deepEqual(builder.buildPreviousLoadsByExercise(rows,names),{
  supino:{8:60,10:50},rosca:{8:30}
 });
});

test('rejects invalid identities, repetitions and loads while accepting zero load',()=>{
 const rows=[
  {exercise_id:'a',reps_completed:8,load_kg:0},
  {exercise_id:'a',reps_completed:0,load_kg:20},
  {exercise_id:'a',reps_completed:-1,load_kg:20},
  {exercise_id:'a',reps_completed:NaN,load_kg:20},
  {exercise_id:'a',reps_completed:8,load_kg:-1},
  {exercise_id:'a',reps_completed:8,load_kg:Infinity},
  {exercise_id:'missing',reps_completed:8,load_kg:20},
  {exercise_id:'empty',reps_completed:8,load_kg:20}
 ];
 const names=new Map([['a','supino'],['empty','']]);
 assert.deepEqual(builder.buildPreviousLoadsByExercise(rows,names),{supino:{8:0}});
});

test('does not mutate source rows or the identity map',()=>{
 const row={exercise_id:'a',reps_completed:'12',load_kg:'42.5'};
 const names=new Map([['a','remada']]);
 const before={...row};
 const result=builder.buildPreviousLoadsByExercise([row],names);
 assert.deepEqual(row,before);
 assert.equal(names.get('a'),'remada');
 assert.deepEqual(result,{remada:{12:42.5}});
});

test('exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutPreviousLoadsBuilder,builder);
 assert.equal(Object.isFrozen(builder),true);
 assert.equal(typeof builder.buildPreviousLoadsByExercise,'function');
});

test('loads and caches the builder before the workout shell',()=>{
 const path='./src/workouts/workout-previous-loads-builder.js?v='+release.build;
 assert.ok(index.indexOf('src="'+path+'"')<index.indexOf('src="./musculacao.js?v='+release.build+'"'));
 assert.ok(sw.includes(path));
 assert.match(shell,/NexfitWorkoutPreviousLoadsBuilder/);
 assert.match(shell,/buildPreviousLoadsByExercise\(/);
});
