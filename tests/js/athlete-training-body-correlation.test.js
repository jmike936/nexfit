'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const core=require('../../src/measurements/athlete-training-body-correlation.js');
const assessment=(id,date)=>({id,measured_at:date});
const session=(id,started,finished)=>({id,status:'completed',started_at:started,finished_at:finished});

test('pairs each body assessment with completed sessions from the preceding 28 calendar days',()=>{
 const rows=core.buildTrainingBodyCorrelation({
  assessments:[assessment('a2','2026-12-03'),assessment('a1','2026-11-05')],
  measurements:[
   {assessment_id:'a1',metric_key:'body_mass',value:80,unit:'kg'},
   {assessment_id:'a2',metric_key:'body_mass',value:79.5,unit:'kg'},
   {assessment_id:'a2',metric_key:'waist',value:82,unit:'cm'}
  ],
  sessions:[
   session('before-window','2026-11-04T09:00:00Z','2026-11-04T10:00:00Z'),
   session('outside-first-window','2026-10-07T09:00:00Z','2026-10-07T10:00:00Z'),
   session('first-day','2026-11-05T09:00:00Z','2026-11-05T10:00:00Z'),
   session('second','2026-11-20T09:00:00Z','2026-11-20T10:30:00Z'),
   session('assessment-day','2026-12-03T08:00:00Z','2026-12-03T09:00:00Z'),
   session('future','2026-12-04T08:00:00Z','2026-12-04T09:00:00Z')
  ],
  setLogs:[
   {session_id:'before-window',exercise_id:'e1',set_number:1,load_kg:80,reps_completed:10},
   {session_id:'first-day',exercise_id:'e1',set_number:1,load_kg:50,reps_completed:10},
   {session_id:'first-day',exercise_id:'e1',set_number:1,load_kg:50,reps_completed:10},
   {session_id:'second',exercise_id:'e2',set_number:1,load_kg:60,reps_completed:10},
   {session_id:'assessment-day',exercise_id:'e3',set_number:1,load_kg:100,reps_completed:10},
   {session_id:'second',exercise_id:'e3',set_number:2,load_kg:null,reps_completed:10},
   {session_id:'second',exercise_id:'e4',set_number:3,load_kg:20,reps_completed:0}
  ],
  timeZone:'UTC'
 });
 assert.deepEqual(rows.map(row=>row.assessmentId),['a1','a2']);
 assert.deepEqual(rows[0],{assessmentId:'a1',date:'2026-11-05',windowStart:'2026-10-08',metrics:{body_mass:{value:80,unit:'kg'}},sessionCount:1,trainingDays:1,totalDurationMinutes:60,volumeSets:1,externalVolumeKgReps:800});
 assert.equal(rows[1].windowStart,'2026-11-05');
 assert.equal(rows[1].sessionCount,2);
 assert.equal(rows[1].trainingDays,2);
 assert.equal(rows[1].totalDurationMinutes,150);
 assert.equal(rows[1].volumeSets,2);
 assert.equal(rows[1].externalVolumeKgReps,1100);
 assert.deepEqual(rows[1].metrics,{body_mass:{value:79.5,unit:'kg'},waist:{value:82,unit:'cm'}});
});

test('uses the athlete local calendar day for session boundaries',()=>{
 const rows=core.buildTrainingBodyCorrelation({
  assessments:[assessment('a','2026-12-03')],
  sessions:[
   session('local-previous','2026-12-03T01:00:00Z','2026-12-03T01:30:00Z'),
   session('local-same-day','2026-12-03T15:00:00Z','2026-12-03T15:30:00Z')
  ],
  timeZone:'America/Fortaleza'
 });
 assert.equal(rows[0].sessionCount,1);
 assert.equal(rows[0].totalDurationMinutes,30);
 assert.equal(rows[0].externalVolumeKgReps,null);
});

test('deduplicates sessions and ignores unfinished, invalid, and non-completed sessions',()=>{
 const valid=session('same','2026-12-01T09:00:00Z','2026-12-01T10:00:00Z');
 const rows=core.buildTrainingBodyCorrelation({
  assessments:[assessment('a','2026-12-03')],
  sessions:[
   valid,{...valid},
   {...session('unfinished','2026-12-01T09:00:00Z',null)},
   {...session('reversed','2026-12-01T10:00:00Z','2026-12-01T09:00:00Z')},
   {...session('cancelled','2026-12-01T09:00:00Z','2026-12-01T10:00:00Z'),status:'cancelled'},
   {...session('invalid','not-a-date','not-a-date')}
  ],
  timeZone:'UTC'
 });
 assert.equal(rows[0].sessionCount,1);
 assert.equal(rows[0].trainingDays,1);
 assert.equal(rows[0].totalDurationMinutes,60);
 assert.equal(rows[0].externalVolumeKgReps,null);
});

test('keeps assessments with no sessions and ignores malformed dates or measurements',()=>{
 const rows=core.buildTrainingBodyCorrelation({
  assessments:[assessment('valid','2026-12-03'),assessment('bad','2026-02-30')],
  measurements:[
   {assessment_id:'valid',metric_key:'body_mass',value:'not-number',unit:'kg'},
   {assessment_id:'valid',metric_key:'waist',value:80,unit:''}
  ],
  sessions:[],
  timeZone:'UTC'
 });
 assert.equal(rows.length,1);
 assert.equal(rows[0].sessionCount,0);
 assert.deepEqual(rows[0].metrics,{});
 assert.equal(rows[0].externalVolumeKgReps,null);
});

test('rejects invalid timezone and parses date-only values strictly',()=>{
 assert.throws(()=>core.buildTrainingBodyCorrelation({timeZone:'Not/AZone'}),TypeError);
 assert.equal(core.parseDateOnly('2026-02-30'),null);
 assert.equal(core.parseDateOnly('2026-12-03oops'),null);
 assert.equal(core.shiftDay('2026-12-03',-28),'2026-11-05');
});
