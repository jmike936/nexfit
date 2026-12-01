'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const humanText=require('../../src/workouts/workout-human-text.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('human text normalizer title-cases the first regular word only',()=>{
 assert.equal(humanText.normalizeHumanText('supino reto inclinado'),'Supino reto inclinado');
 assert.equal(humanText.normalizeHumanText('TREINO de força'),'Treino de força');
});

test('human text normalizer preserves the supported workout and product acronyms',()=>{
 assert.equal(humanText.normalizeHumanText('nexfit hiit amrap bcaa trx mr rm pr pb abc api cpf cnpj url pdf'),'NEXFIT HIIT AMRAP BCAA TRX MR RM PR PB ABC API CPF CNPJ URL PDF');
});

test('leading acronym keeps the legacy capitalization behavior for the next word',()=>{
 assert.equal(humanText.normalizeHumanText('HIIT avançado'),'HIIT Avançado');
 assert.equal(humanText.normalizeHumanText('Treino HIIT avançado'),'Treino HIIT avançado');
});

test('human text normalizer composes Unicode and collapses whitespace',()=>{
 assert.equal(humanText.normalizeHumanText('  AÇÃO   com  TRX  '),'Ação com TRX');
 assert.equal(humanText.normalizeHumanText('Ação   funcional'),'Ação funcional');
});

test('human text normalizer preserves punctuation and safely handles empty values',()=>{
 assert.equal(humanText.normalizeHumanText('supino, reto!'),'Supino, reto!');
 assert.equal(humanText.normalizeHumanText(null),'');
 assert.equal(humanText.normalizeHumanText(undefined),'');
 assert.equal(humanText.normalizeHumanText('   '),'');
});

test('human text API is shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutHumanText,humanText);
 assert.equal(Object.isFrozen(humanText),true);
});

test('browser loads human text after program category and before musculacao and caches it',()=>{
 const modulePath='./src/workouts/workout-human-text.js?v='+release.build;
 const categoryPath='./src/workouts/workout-program-category.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+categoryPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-human-text.js'));
 assert.ok(!serviceWorker.includes('./workout-human-text.js?v='));
});
