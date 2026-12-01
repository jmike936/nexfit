'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const timer=require('../../src/workouts/workout-timer-core.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('elapsed time is zero when no timer exists',()=>{
 assert.equal(timer.exerciseTimerElapsed(null,5000),0);
 assert.equal(timer.exerciseTimerElapsed(undefined,5000),0);
});

test('paused timer returns the stored elapsed duration unchanged',()=>{
 assert.equal(timer.exerciseTimerElapsed({elapsedSeconds:12,running:false,startedAt:1000},5000),12);
 assert.equal(timer.exerciseTimerElapsed({elapsedSeconds:2.5,running:false,startedAt:1000},5000),2.5);
});

test('running timer adds only whole elapsed seconds since its start marker',()=>{
 assert.equal(timer.exerciseTimerElapsed({elapsedSeconds:12,running:true,startedAt:1000},2500),13);
 assert.equal(timer.exerciseTimerElapsed({elapsedSeconds:2.5,running:true,startedAt:1000},2999),3.5);
});

test('elapsed time never becomes negative when the clock or stored value is behind',()=>{
 assert.equal(timer.exerciseTimerElapsed({elapsedSeconds:2,running:true,startedAt:5000},3000),0);
 assert.equal(timer.exerciseTimerElapsed({elapsedSeconds:-5,running:false,startedAt:0},3000),0);
});

test('invalid stored elapsed values fall back to zero',()=>{
 assert.equal(timer.exerciseTimerElapsed({elapsedSeconds:'invalid',running:false,startedAt:0},3000),0);
 assert.equal(timer.exerciseTimerElapsed({elapsedSeconds:null,running:false,startedAt:0},3000),0);
});

test('timer core API is shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutTimerCore,timer);
 assert.equal(Object.isFrozen(timer),true);
});

test('browser loads timer core after history helpers and before musculacao and caches it',()=>{
 const modulePath='./src/workouts/workout-timer-core.js?v='+release.build;
 const historyPath='./src/workouts/workout-history-helpers.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+historyPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-timer-core.js'));
 assert.ok(!serviceWorker.includes('./workout-timer-core.js?v='));
});
