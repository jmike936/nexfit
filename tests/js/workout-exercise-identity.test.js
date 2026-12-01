'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const identity=require('../../src/workouts/workout-exercise-identity.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('exercise identity normalizes accents and case for stable matching',()=>{
 assert.equal(identity.exerciseIdentity('Supino Reto'),'supino reto');
 assert.equal(identity.exerciseIdentity('SUPINO RETO'),'supino reto');
 assert.equal(identity.exerciseIdentity('Remada Curváda'),'remada curvada');
});

test('exercise identity collapses whitespace and trims both ends',()=>{
 assert.equal(identity.exerciseIdentity('  Puxada   Alta  '),'puxada alta');
 assert.equal(identity.exerciseIdentity('\nAgachamento\tLivre  '),'agachamento livre');
});

test('exercise identity preserves punctuation while removing diacritics',()=>{
 assert.equal(identity.exerciseIdentity('Leg-Press 45°'),'leg-press 45°');
 assert.equal(identity.exerciseIdentity('Crossover / Polia'),'crossover / polia');
});

test('exercise identity safely handles nullish and empty values',()=>{
 assert.equal(identity.exerciseIdentity(null),'');
 assert.equal(identity.exerciseIdentity(undefined),'');
 assert.equal(identity.exerciseIdentity('   '),'');
});

test('exercise identity API is shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutExerciseIdentity,identity);
 assert.equal(Object.isFrozen(identity),true);
});

test('browser loads exercise identity after time formatters and before musculacao and caches it',()=>{
 const modulePath='./src/workouts/workout-exercise-identity.js?v='+release.build;
 const timePath='./src/workouts/workout-time-formatters.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+timePath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-exercise-identity.js'));
 assert.ok(!serviceWorker.includes('./workout-exercise-identity.js?v='));
});
