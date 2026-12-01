'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const builder=require('../../src/workouts/workout-session-payload-builder.js');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const index=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const input={id:'session-1',athleteId:'athlete-1',programId:'program-1',versionId:'version-1',subworkoutId:'subworkout-1',startedAt:'2026-12-01T12:00:00.000Z'};

test('builds the exact persisted in-progress session shape',()=>{
 assert.deepEqual(builder.buildWorkoutSessionPayload(input),{
  id:'session-1',athlete_id:'athlete-1',program_id:'program-1',version_id:'version-1',subworkout_id:'subworkout-1',started_at:'2026-12-01T12:00:00.000Z',status:'in_progress'
 });
});

test('does not mutate the supplied input',()=>{
 const value={...input};
 builder.buildWorkoutSessionPayload(value);
 assert.deepEqual(value,input);
});

test('rejects incomplete session identity and timestamps',()=>{
 for(const key of Object.keys(input)){
  const invalid={...input,[key]:''};
  assert.throws(()=>builder.buildWorkoutSessionPayload(invalid),TypeError);
 }
 assert.throws(()=>builder.buildWorkoutSessionPayload(),TypeError);
});

test('exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutSessionPayloadBuilder,builder);
 assert.equal(Object.isFrozen(builder),true);
 assert.equal(typeof builder.buildWorkoutSessionPayload,'function');
});

test('loads and caches the module before the workout shell',()=>{
 const path='./src/workouts/workout-session-payload-builder.js?v='+release.build;
 assert.ok(index.indexOf('src="'+path+'"')<index.indexOf('src="./musculacao.js?v='+release.build+'"'));
 assert.ok(sw.includes(path));
 assert.match(shell,/NexfitWorkoutSessionPayloadBuilder/);
 assert.match(shell,/buildWorkoutSessionPayload\(/);
});