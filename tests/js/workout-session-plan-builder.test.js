'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const builder=require('../../src/workouts/workout-session-plan-builder.js');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const index=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');

test('builds a stable exercise-major plan with zero-based indices',()=>{
 const first={id:'a',sets:[{reps:8},{reps:10}]},second={id:'b',sets:[{reps:5}]};
 const plan=builder.buildWorkoutSessionPlan([first,second]);
 assert.deepEqual(plan.map(x=>[x.exercise.id,x.exerciseIndex,x.set.reps,x.setIndex]),[['a',0,8,0],['a',0,10,1],['b',1,5,0]]);
});

test('preserves original exercise and set references',()=>{
 const set={reps:8},exercise={id:'a',sets:[set]};
 const [entry]=builder.buildWorkoutSessionPlan([exercise]);
 assert.equal(entry.exercise,exercise);
 assert.equal(entry.set,set);
});

test('preserves empty and missing sets as no plan entries',()=>{
 assert.deepEqual(builder.buildWorkoutSessionPlan([{sets:[]},{},{sets:null}]),[]);
 assert.deepEqual(builder.buildWorkoutSessionPlan(),[]);
});

test('rejects a non-array exercise collection',()=>{
 assert.throws(()=>builder.buildWorkoutSessionPlan(null),TypeError);
 assert.throws(()=>builder.buildWorkoutSessionPlan({}),TypeError);
});

test('exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutSessionPlanBuilder,builder);
 assert.equal(Object.isFrozen(builder),true);
 assert.equal(typeof builder.buildWorkoutSessionPlan,'function');
});

test('loads and caches the builder before the workout shell',()=>{
 const path='./src/workouts/workout-session-plan-builder.js?v='+release.build;
 assert.ok(index.indexOf('src="'+path+'"')<index.indexOf('src="./musculacao.js?v='+release.build+'"'));
 assert.ok(sw.includes(path));
 assert.match(shell,/NexfitWorkoutSessionPlanBuilder/);
 assert.match(shell,/buildWorkoutSessionPlan\(/);
});