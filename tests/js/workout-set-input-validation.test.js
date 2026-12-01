'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const validation=require('../../src/workouts/workout-set-input-validation.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('validates repetitions before load and effort, preserving focus targets',()=>{
 assert.deepEqual(validation.validateWorkoutSetInput({reps:'',load:'abc',effortType:'rpe',effortRaw:''}),{valid:false,error:'Informe as repetições realizadas.',focusField:'reps',rememberLoad:false,effortNumber:null});
 assert.equal(validation.validateWorkoutSetInput({reps:'8',load:'abc'}).focusField,'load');
 assert.equal(validation.validateWorkoutSetInput({reps:'8',load:'20',effortType:'rir',effortRaw:''}).focusField,'effort');
});

test('accepts timed sets only after at least one elapsed second',()=>{
 assert.equal(validation.validateWorkoutSetInput({isTimed:true,timedSeconds:0,reps:'0'}).valid,false);
 assert.equal(validation.validateWorkoutSetInput({isTimed:true,timedSeconds:1,reps:'0'}).valid,true);
});

test('validates optional load and remembers it before effort errors, matching the existing flow',()=>{
 const result=validation.validateWorkoutSetInput({reps:'10',load:'25',effortType:'rpe',effortRaw:''});
 assert.equal(result.rememberLoad,true);
 assert.equal(result.focusField,'effort');
 assert.equal(validation.validateWorkoutSetInput({reps:'10',load:''}).rememberLoad,false);
});

test('validates RPE/RIR ranges and half-point increments',()=>{
 for(const value of ['0','10.5','7.2','abc'])assert.equal(validation.validateWorkoutSetInput({reps:'8',effortType:'rpe',effortRaw:value}).valid,false);
 assert.equal(validation.validateWorkoutSetInput({reps:'8',effortType:'rpe',effortRaw:'1'}).valid,true);
 assert.equal(validation.validateWorkoutSetInput({reps:'8',effortType:'rir',effortRaw:'0'}).valid,true);
 assert.equal(validation.validateWorkoutSetInput({reps:'8',effortType:'rir',effortRaw:'10'}).valid,true);
 assert.equal(validation.validateWorkoutSetInput({reps:'8',effortType:'rir',effortRaw:'0.5'}).valid,true);
});

test('preserves optional effort and timed-set output',()=>{
 assert.deepEqual(validation.validateWorkoutSetInput({isTimed:true,timedSeconds:45,load:'',effortType:'none',effortRaw:''}),{valid:true,error:null,focusField:null,rememberLoad:false,effortNumber:null});
 assert.equal(validation.validateWorkoutSetInput({reps:'8',load:'20',effortType:'rpe',effortRaw:'8.5'}).effortNumber,8.5);
});

test('exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutSetInputValidation,validation);
 assert.equal(Object.isFrozen(validation),true);
 assert.equal(typeof validation.validateWorkoutSetInput,'function');
});

test('browser loads and caches the validation module before the strength shell',()=>{
 const modulePath='./src/workouts/workout-set-input-validation.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.match(shell,/window\.NexfitWorkoutSetInputValidation/);
 assert.match(shell,/validateWorkoutSetInput\(/);
});