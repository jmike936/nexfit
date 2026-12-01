'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const keys=require('../../src/exercises/exercise-catalog-keys.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('exercise search key removes accents, lowercases and normalizes whitespace',()=>{
 assert.equal(keys.exerciseSearchKey('  PUXADA   ALTA  '),'puxada alta');
 assert.equal(keys.exerciseSearchKey('Ação  TRX'),'acao trx');
 assert.equal(keys.exerciseSearchKey('Leg-Press 45°'),'leg-press 45°');
});

test('exercise search key safely handles nullish and empty values',()=>{
 assert.equal(keys.exerciseSearchKey(null),'');
 assert.equal(keys.exerciseSearchKey(undefined),'');
 assert.equal(keys.exerciseSearchKey('   '),'');
});

test('catalog key removes accents and punctuation for canonical matching',()=>{
 assert.equal(keys.exerciseCatalogKey('Leg Press 45°'),'legpress45');
 assert.equal(keys.exerciseCatalogKey('Ação / Puxada'),'acaopuxada');
 assert.equal(keys.exerciseCatalogKey(''),'');
});

test('catalog key preserves established aliases for leg press and squat',()=>{
 assert.equal(keys.exerciseCatalogKey('leg45'),'legpress45');
 assert.equal(keys.exerciseCatalogKey('legpress45grau'),'legpress45');
 assert.equal(keys.exerciseCatalogKey('legpress45graus'),'legpress45');
 assert.equal(keys.exerciseCatalogKey('agachamento'),'agachamentolivre');
});

test('catalog key matching is case and accent insensitive',()=>{
 assert.equal(keys.exerciseCatalogKey('AGACHAMENTO'),'agachamentolivre');
 assert.equal(keys.exerciseCatalogKey('LÉG PRESS 45 GRAUS'),'legpress45');
});

test('catalog key API is shared through CommonJS and the browser global',()=>{
 assert.equal(globalThis.NexfitExerciseCatalogKeys,keys);
 assert.equal(Object.isFrozen(keys),true);
});

test('browser loads catalog keys after input parsers and before musculacao and caches the asset',()=>{
 const modulePath='./src/exercises/exercise-catalog-keys.js?v='+release.build;
 const parserPath='./src/workouts/workout-input-parsers.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+parserPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.doesNotMatch(index,/src="\.\/exercise-catalog-keys\.js/);
 assert.doesNotMatch(serviceWorker,/\.\/exercise-catalog-keys\.js\?v=/);
});
