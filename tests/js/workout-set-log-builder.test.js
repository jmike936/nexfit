'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const builder=require('../../src/workouts/workout-set-log-builder.js');
const index=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const item={exercise:{id:'exercise-1'},setIndex:1,set:{load_kg:20}};
const completedAt='2026-12-01T12:00:00.000Z';

test('builds repetition rows with entered load and RPE',()=>{
 assert.deepEqual(builder.buildWorkoutSetLogRow({sessionId:'session-1',item,reps:'8',load:'25',effortType:'rpe',effortNumber:8.5,completedAt}),{
  session_id:'session-1',exercise_id:'exercise-1',set_number:2,reps_completed:8,load_kg:25,duration_seconds:null,rpe:8.5,rir:null,completed_at:completedAt
 });
});

test('uses planned load when no override is entered',()=>{
 assert.equal(builder.buildWorkoutSetLogRow({sessionId:'s',item,reps:'10',load:'',completedAt}).load_kg,20);
});

test('keeps timed sets free of load and records duration and RIR',()=>{
 const row=builder.buildWorkoutSetLogRow({sessionId:'s',item,reps:'0',load:'40',isTimed:true,timedSeconds:45,effortType:'rir',effortNumber:2,completedAt});
 assert.equal(row.reps_completed,0);
 assert.equal(row.load_kg,null);
 assert.equal(row.duration_seconds,45);
 assert.equal(row.rpe,null);
 assert.equal(row.rir,2);
});

test('preserves null optional load and effort values',()=>{
 const row=builder.buildWorkoutSetLogRow({sessionId:'s',item:{exercise:{id:'e'},setIndex:0,set:{}},reps:'5',completedAt});
 assert.equal(row.load_kg,null);
 assert.equal(row.duration_seconds,null);
 assert.equal(row.rpe,null);
 assert.equal(row.rir,null);
});

test('rejects missing session, exercise, invalid set index or timestamp',()=>{
 for(const input of [{item,reps:'1',completedAt},{sessionId:'s',item:{setIndex:0},reps:'1',completedAt},{sessionId:'s',item:{exercise:{id:'e'},setIndex:-1},reps:'1',completedAt},{sessionId:'s',item,reps:'1'}]){
  assert.throws(()=>builder.buildWorkoutSetLogRow(input),TypeError);
 }
});

test('exposes frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutSetLogBuilder,builder);
 assert.equal(Object.isFrozen(builder),true);
 assert.equal(typeof builder.buildWorkoutSetLogRow,'function');
});

test('browser loads and caches the builder before the strength shell',()=>{
 const modulePath='./src/workouts/workout-set-log-builder.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(sw.includes(modulePath));
 assert.match(shell,/window\.NexfitWorkoutSetLogBuilder/);
 assert.match(shell,/buildWorkoutSetLogRow\(/);
});

test('includes normalized optional per-repetition velocities with an explicit source',()=>{
 const row=builder.buildWorkoutSetLogRow({sessionId:'s',item,reps:'8',completedAt,velocityReps:[{rep_number:2,mean_velocity_mps:0.82,peak_velocity_mps:1.04},{rep_number:1,mean_velocity_mps:0.96,peak_velocity_mps:null}]});
 assert.deepEqual(row.velocity_reps,[{rep_number:1,mean_velocity_mps:0.96,peak_velocity_mps:null},{rep_number:2,mean_velocity_mps:0.82,peak_velocity_mps:1.04}]);
 assert.equal(row.velocity_source,'manual');
});

test('rejects malformed velocity repetitions and unknown measurement sources',()=>{
 for(const velocityReps of [[{rep_number:1,mean_velocity_mps:0,peak_velocity_mps:null}],[{rep_number:1,mean_velocity_mps:'1.1',peak_velocity_mps:null}],[{rep_number:1,mean_velocity_mps:1,peak_velocity_mps:0.9}],[{rep_number:1,mean_velocity_mps:1,peak_velocity_mps:null},{rep_number:1,mean_velocity_mps:0.9,peak_velocity_mps:null}]])assert.throws(()=>builder.buildWorkoutSetLogRow({sessionId:'s',item,reps:'8',completedAt,velocityReps}));
 assert.throws(()=>builder.buildWorkoutSetLogRow({sessionId:'s',item,reps:'8',completedAt,velocityReps:[{rep_number:1,mean_velocity_mps:1,peak_velocity_mps:null}],velocitySource:'estimated'}));
});
