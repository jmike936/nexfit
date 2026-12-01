'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const focus=require('../../src/exercises/exercise-muscle-focus.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('muscle normalizer removes accents and folds case',()=>{
 assert.equal(focus.normalizeMuscle('PÉITO'),'peito');
 assert.equal(focus.normalizeMuscle('TRÍCEPS'),'triceps');
 assert.equal(focus.normalizeMuscle(null),'');
});

test('muscle focus maps chest and triceps from workout title',()=>{
 assert.deepEqual(focus.muscleFocus({title:'Peito e tríceps',description:''}),[
  ['peito','peitoral','pector'],
  ['triceps','tríceps']
 ]);
});

test('muscle focus maps legs, glutes and calves in canonical group order',()=>{
 assert.deepEqual(focus.muscleFocus({title:'Pernas',description:'Glúteos e panturrilhas'}),[
  ['quadriceps','quadríceps','coxa'],
  ['gluteo','glúteo'],
  ['panturrilha','gastrocnemio','gastrocnêmio','soleo','sóleo']
 ]);
});

test('muscle focus maps back and abdomen aliases',()=>{
 assert.deepEqual(focus.muscleFocus({title:'Costas',description:'Abdômen'}),[
  ['costas','dorsal','latissimo','latíssimo'],
  ['abdomen','abdômen','obliquo','oblíquo']
 ]);
});

test('muscle focus returns no groups when workout metadata has no match',()=>{
 assert.deepEqual(focus.muscleFocus({title:'Treino geral',description:'Condicionamento'}),[]);
});

test('muscle focus API is shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitExerciseMuscleFocus,focus);
 assert.equal(Object.isFrozen(focus),true);
});

test('browser loads muscle focus after human text and before musculacao and caches it',()=>{
 const modulePath='./src/exercises/exercise-muscle-focus.js?v='+release.build;
 const humanTextPath='./src/workouts/workout-human-text.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+humanTextPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./exercise-muscle-focus.js'));
 assert.ok(!serviceWorker.includes('./exercise-muscle-focus.js?v='));
});
