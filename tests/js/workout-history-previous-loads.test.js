'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const comparison=require('../../src/workouts/workout-history-previous-loads.js');

test('comparison aligns previous and current sets by exercise and set number',()=>{
 const rows=comparison.buildPreviousLoadRows({id:'e1',sets:[{},{},{}]},[
  {exercise_id:'e1',set_number:1,reps_completed:10,load_kg:40},
  {exercise_id:'e1',set_number:2,reps_completed:8,load_kg:45},
  {exercise_id:'other',set_number:3,reps_completed:8,load_kg:90}
 ],[
  {exercise_id:'e1',set_number:1,reps_completed:10,load_kg:42.5},
  {exercise_id:'e1',set_number:2,reps_completed:8,load_kg:45}
 ]);
 assert.equal(rows.length,3);
 assert.equal(rows[0].deltaKg,2.5);
 assert.equal(rows[1].deltaKg,0);
 assert.equal(rows[2].previous,null);
 assert.equal(rows[2].current,null);
});

test('comparison does not invent load differences for missing or timed values',()=>{
 const rows=comparison.buildPreviousLoadRows({id:'e1',sets:[{},{},{}]},[
  {exercise_id:'e1',set_number:1,reps_completed:10,load_kg:null},
  {exercise_id:'e1',set_number:2,duration_seconds:40,load_kg:null},
  {exercise_id:'e1',set_number:3,reps_completed:8,load_kg:0}
 ],[
  {exercise_id:'e1',set_number:1,reps_completed:10,load_kg:20},
  {exercise_id:'e1',set_number:2,duration_seconds:45,load_kg:null},
  {exercise_id:'e1',set_number:3,reps_completed:8,load_kg:5}
 ]);
 assert.equal(rows[0].deltaKg,null);
 assert.equal(rows[1].deltaKg,null);
 assert.equal(rows[2].deltaKg,5);
});

test('comparison returns an empty immutable result for missing data',()=>{
 const rows=comparison.buildPreviousLoadRows(null,null,null);
 assert.deepEqual(rows,[]);
 assert.equal(Object.isFrozen(rows),true);
});
