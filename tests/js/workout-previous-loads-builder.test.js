'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const builder=require('../../src/workouts/workout-previous-loads-builder.js');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const index=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');

test('restores the latest load independently for each set number',()=>{
 const rows=[
  {exercise_id:'a1',set_number:1,load_kg:20,completed_at:'2026-12-01T10:00:00Z'},
  {exercise_id:'a1',set_number:2,load_kg:25,completed_at:'2026-12-01T10:02:00Z'},
  {exercise_id:'a1',set_number:3,load_kg:30,completed_at:'2026-12-01T10:04:00Z'},
  {exercise_id:'a1',set_number:1,load_kg:22,completed_at:'2026-11-30T10:00:00Z'},
  {exercise_id:'a2',set_number:1,load_kg:40,completed_at:'2026-12-01T09:00:00Z'}
 ];
 const identities=new Map([['a1','identity:stable-press'],['a2','identity:stable-row']]);
 assert.deepEqual(builder.buildPreviousLoadsByExercise(rows,identities),{
  'identity:stable-press':{1:20,2:25,3:30},
  'identity:stable-row':{1:40}
 });
});

test('does not confuse equal rep counts with different series or actual reps',()=>{
 const rows=[
  {exercise_id:'a',set_number:1,reps_completed:8,load_kg:20},
  {exercise_id:'a',set_number:2,reps_completed:8,load_kg:22},
  {exercise_id:'a',set_number:3,reps_completed:6,load_kg:24}
 ];
 const identities=new Map([['a','name:supino reto']]);
 assert.deepEqual(builder.buildPreviousLoadsByExercise(rows,identities),{
  'name:supino reto':{1:20,2:22,3:24}
 });
});

test('rejects invalid identities, set numbers and loads while accepting zero load',()=>{
 const rows=[
  {exercise_id:'a',set_number:1,load_kg:0},
  {exercise_id:'a',set_number:0,load_kg:20},
  {exercise_id:'a',set_number:-1,load_kg:20},
  {exercise_id:'a',set_number:1.5,load_kg:20},
  {exercise_id:'a',set_number:1,load_kg:-1},
  {exercise_id:'a',set_number:1,load_kg:Infinity},
  {exercise_id:'missing',set_number:1,load_kg:20},
  {exercise_id:'empty',set_number:1,load_kg:20}
 ];
 const identities=new Map([['a','identity:valid'],['empty','']]);
 assert.deepEqual(builder.buildPreviousLoadsByExercise(rows,identities),{'identity:valid':{1:0}});
});

test('does not mutate source rows or the identity map',()=>{
 const row={exercise_id:'a',set_number:'2',load_kg:'42.5'};
 const identities=new Map([['a','identity:row']]);
 const before={...row};
 const result=builder.buildPreviousLoadsByExercise([row],identities);
 assert.deepEqual(row,before);
 assert.equal(identities.get('a'),'identity:row');
 assert.deepEqual(result,{'identity:row':{2:42.5}});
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

test('queries the most recent logged load by stable exercise identity and set number',()=>{
 assert.match(shell,/select\('id,identity_id,name'\)/);
 assert.match(shell,/select\('exercise_id,set_number,load_kg,completed_at,session_id'\)/);
 assert.match(shell,/exerciseLoadIdentity\(e\)/);
 assert.match(shell,/exerciseLoadNameIdentity\(e\)/);
 assert.match(shell,/previousLoadForExerciseSet\(e,setNo\)/);
 assert.match(shell,/previousLoadForExerciseSet\(next\.exercise,nextSetNumber\)/);
 assert.match(shell,/exercises\.flatMap\(e=>\[exerciseLoadIdentity\(e\),exerciseLoadNameIdentity\(e\)\]\)/);
 assert.doesNotMatch(shell,/previousLoadsByExercise\[identity\]\?\.\[planned\]/);
});
