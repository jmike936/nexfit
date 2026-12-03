'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const formatters=require('../../src/workouts/workout-time-formatters.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('workout duration formatter handles zero and invalid values',()=>{
 assert.equal(formatters.formatWorkoutTime(0),'00:00:00');
 assert.equal(formatters.formatWorkoutTime(null),'00:00:00');
 assert.equal(formatters.formatWorkoutTime('invalid'),'00:00:00');
});

test('workout duration formatter renders seconds with two-digit fields',()=>{
 assert.equal(formatters.formatWorkoutTime(5),'00:00:05');
 assert.equal(formatters.formatWorkoutTime(61),'00:01:01');
 assert.equal(formatters.formatWorkoutTime(90),'00:01:30');
});

test('workout duration formatter floors fractional seconds',()=>{
 assert.equal(formatters.formatWorkoutTime(61.9),'00:01:01');
 assert.equal(formatters.formatWorkoutTime('90.8'),'00:01:30');
});

test('workout duration formatter clamps negative durations to zero',()=>{
 assert.equal(formatters.formatWorkoutTime(-1),'00:00:00');
 assert.equal(formatters.formatWorkoutTime(-120),'00:00:00');
});

test('workout duration formatter switches to hours after sixty minutes',()=>{
 assert.equal(formatters.formatWorkoutTime(3600),'01:00:00');
 assert.equal(formatters.formatWorkoutTime(3725),'01:02:05');
});

test('workout time formatter API is shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutTimeFormatters,formatters);
 assert.equal(Object.isFrozen(formatters),true);
});

test('browser loads duration formatters after catalog keys and before musculacao and caches the asset',()=>{
 const modulePath='./src/workouts/workout-time-formatters.js?v='+release.build;
 const catalogPath='./src/exercises/exercise-catalog-keys.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+catalogPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-time-formatters.js'));
 assert.ok(!serviceWorker.includes('./workout-time-formatters.js?v='));
});
