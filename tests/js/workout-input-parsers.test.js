'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const parsers=require('../../src/workouts/workout-input-parsers.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('rest parser accepts empty and numeric seconds',()=>{
 assert.equal(parsers.parseRestSeconds(''),0);
 assert.equal(parsers.parseRestSeconds('0'),0);
 assert.equal(parsers.parseRestSeconds('45'),45);
 assert.equal(parsers.parseRestSeconds('1,5'),2);
});

test('rest parser accepts localized minute and second units',()=>{
 assert.equal(parsers.parseRestSeconds('2 min'),120);
 assert.equal(parsers.parseRestSeconds('1,5 minutos'),90);
 assert.equal(parsers.parseRestSeconds('45 seg'),45);
 assert.equal(parsers.parseRestSeconds('30 segundos'),30);
});

test('rest parser accepts mm:ss and the sixty-minute boundary',()=>{
 assert.equal(parsers.parseRestSeconds('1:30'),90);
 assert.equal(parsers.parseRestSeconds('60:00'),3600);
});

test('rest parser rejects malformed values and values above sixty minutes',()=>{
 assert.throws(()=>parsers.parseRestSeconds('descanso'),/Informe o descanso/);
 assert.throws(()=>parsers.parseRestSeconds('-1'),/Informe o descanso/);
 assert.throws(()=>parsers.parseRestSeconds('1:60'),/Informe o descanso/);
 assert.throws(()=>parsers.parseRestSeconds('61:00'),/entre 0 e 60 minutos/);
 assert.throws(()=>parsers.parseRestSeconds('60,1 min'),/entre 0 e 60 minutos/);
});

test('rep parser expands a repeated fixed-repetition scheme',()=>{
 assert.deepEqual(parsers.parseRepScheme('3 x 10'),[10,10,10]);
 assert.deepEqual(parsers.parseRepScheme('4x8,5'),[8.5,8.5,8.5,8.5]);
});

test('rep parser normalizes MR and AMRAP in repeated schemes',()=>{
 assert.deepEqual(parsers.parseRepScheme('3 x MR'),['MR','MR','MR']);
 assert.deepEqual(parsers.parseRepScheme('2xAMRAP'),['MR','MR']);
});

test('rep parser accepts explicit sequences separated by comma, semicolon or spaces',()=>{
 assert.deepEqual(parsers.parseRepScheme('12, 10, 8'),[12,10,8]);
 assert.deepEqual(parsers.parseRepScheme('10;8;6'),[10,8,6]);
 assert.deepEqual(parsers.parseRepScheme('MR AMRAP 8'),['MR','MR',8]);
});

test('rep parser rejects empty, invalid and overlong series schemes',()=>{
 assert.throws(()=>parsers.parseRepScheme(''),/Use valores/);
 assert.throws(()=>parsers.parseRepScheme('0'),/Use valores/);
 assert.throws(()=>parsers.parseRepScheme('10, nope'),/Use valores/);
 assert.throws(()=>parsers.parseRepScheme('31 x 10'),/entre 1 e 30/);
});

test('parser API is shared through CommonJS and the browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutInputParsers,parsers);
 assert.equal(Object.isFrozen(parsers),true);
});

test('browser loads parsers after sync core and before musculacao and caches the new asset',()=>{
 const modulePath='./src/workouts/workout-input-parsers.js?v='+release.build;
 const syncPath='./src/workouts/workout-sync-core.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+syncPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.doesNotMatch(index,/src="\.\/workout-input-parsers\.js/);
 assert.doesNotMatch(serviceWorker,/\.\/workout-input-parsers\.js\?v=/);
});
