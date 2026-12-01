'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const category=require('../../src/workouts/workout-program-category.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('program category extracts the modality marker from descriptions',()=>{
 assert.equal(category.programCategory('[MODALIDADE: Natação] treino técnico'),'Natação');
 assert.equal(category.programCategory('Objetivo do bloco [MODALIDADE: Corrida]'),'Corrida');
});

test('program category marker is case insensitive and trims surrounding whitespace',()=>{
 assert.equal(category.programCategory('[modalidade:   Ciclismo   ]'),'Ciclismo');
 assert.equal(category.programCategory('[MoDaLiDaDe: Funcional]'),'Funcional');
});

test('program category defaults to musculação when the marker is absent or empty',()=>{
 assert.equal(category.programCategory(null),'Musculação');
 assert.equal(category.programCategory(''),'Musculação');
 assert.equal(category.programCategory('Treino para resistência'),'Musculação');
 assert.equal(category.programCategory('[MODALIDADE:   ]'),'Musculação');
});

test('program category API is shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutProgramCategory,category);
 assert.equal(Object.isFrozen(category),true);
});

test('browser loads program category after exercise identity and before musculacao and caches it',()=>{
 const modulePath='./src/workouts/workout-program-category.js?v='+release.build;
 const identityPath='./src/workouts/workout-exercise-identity.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+identityPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-program-category.js'));
 assert.ok(!serviceWorker.includes('./workout-program-category.js?v='));
});
