'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const detail=require('../../src/workouts/professional-athlete-exercise-detail.js');
const now=new Date('2026-12-07T12:00:00.000Z');

test('builds exercise history only for authorized athletes and completed sessions',()=>{
 const result=detail.summarizeExerciseHistory({
  now,athletes:[{athlete_id:'a'}],
  sessions:[
   {id:'s1',athlete_id:'a',status:'completed',started_at:'2026-12-01T12:00:00.000Z'},
   {id:'s2',athlete_id:'a',status:'completed',started_at:'2026-12-05T12:00:00.000Z'},
   {id:'s3',athlete_id:'a',status:'in_progress',started_at:'2026-12-06T12:00:00.000Z'},
   {id:'s4',athlete_id:'outside',status:'completed',started_at:'2026-12-06T12:00:00.000Z'}
  ],
  logs:[
   {session_id:'s1',exercise_id:'e',load_kg:50,reps_completed:8},
   {session_id:'s2',exercise_id:'e',load_kg:60,reps_completed:8},
   {session_id:'s3',exercise_id:'e',load_kg:90,reps_completed:8},
   {session_id:'s4',exercise_id:'e',load_kg:100,reps_completed:8}
  ],
  exerciseById:new Map([['e',{name:'Supino reto'}]])
 });
 const athlete=result.byAthlete.a;
 assert.equal(athlete.status,'available');
 assert.equal(athlete.exercises.length,1);
 assert.equal(athlete.exercises[0].sessionCount,2);
 assert.equal(athlete.exercises[0].latest.loadKg,60);
 assert.equal(athlete.exercises[0].record.loadKg,60);
});

test('ignores invalid, future, old and out-of-range sets',()=>{
 const result=detail.summarizeExerciseHistory({
  now,days:30,athletes:[{athlete_id:'a'}],
  sessions:[
   {id:'old',athlete_id:'a',status:'completed',started_at:'2026-10-01T12:00:00.000Z'},
   {id:'future',athlete_id:'a',status:'completed',started_at:'2026-12-08T12:00:00.000Z'},
   {id:'bad',athlete_id:'a',status:'completed',started_at:'invalid'}
  ],
  logs:[
   {session_id:'old',exercise_id:'e',load_kg:50,reps_completed:8},
   {session_id:'future',exercise_id:'e',load_kg:50,reps_completed:8},
   {session_id:'bad',exercise_id:'e',load_kg:50,reps_completed:8}
  ],exerciseById:new Map([['e',{name:'Agachamento'}]])
 });
 assert.equal(result.byAthlete.a.status,'insufficient');
 assert.deepEqual(result.byAthlete.a.exercises,[]);
});

test('requires at least two valid sessions and caps the number of exercises and points',()=>{
 const sessions=[],logs=[];
 for(let i=0;i<16;i++){
  const id='s'+i;
  sessions.push({id,athlete_id:'a',status:'completed',started_at:new Date(Date.UTC(2026,11,1+i%6,12)).toISOString()});
  logs.push({session_id:id,exercise_id:'e',load_kg:40+i,reps_completed:8});
 }
 const result=detail.summarizeExerciseHistory({now,athletes:[{athlete_id:'a'}],sessions,logs,exerciseById:new Map([['e',{name:'Remada'}]]),maxSessions:5});
 assert.equal(result.byAthlete.a.exercises[0].sessionCount,16);
 assert.equal(result.byAthlete.a.exercises[0].points.length,5);
});

test('escapes exercise names and renders exercise volume metrics',()=>{
 const html=detail.renderExerciseDetail({athleteId:'a',detailByAthlete:{a:{status:'available',exercises:[{
  exerciseId:'e',name:'<img src=x>',sessionCount:2,latest:{loadKg:50,reps:8},record:{estimated1RM:63.3,date:'2026-12-05T12:00:00.000Z'},points:[{estimated1RM:60},{estimated1RM:63}]
 }]}},volumeByAthlete:{a:{exercises:[{exerciseId:'e',volume30dKg:1250,previous30dKg:1000,volumeChangePct:25}]}}});
 assert.match(html,/&lt;img src=x&gt;/);
 assert.doesNotMatch(html,/<img src=x>/);
 assert.match(html,/Melhor 1RM estimado/);
 assert.match(html,/1\.250 kg/);
 assert.match(html,/\+25%/);
});

test('calculates loaded training volume across rolling 30-day windows',()=>{
 const result=detail.summarizeExerciseVolume({
  now,athletes:[{athlete_id:'a'}],
  sessions:[
   {id:'prev1',athlete_id:'a',status:'completed',started_at:'2026-11-01T12:00:00.000Z'},
   {id:'prev2',athlete_id:'a',status:'completed',started_at:'2026-11-05T12:00:00.000Z'},
   {id:'recent1',athlete_id:'a',status:'completed',started_at:'2026-12-01T12:00:00.000Z'},
   {id:'recent2',athlete_id:'a',status:'completed',started_at:'2026-12-05T12:00:00.000Z'},
   {id:'future',athlete_id:'a',status:'completed',started_at:'2026-12-08T12:00:00.000Z'},
   {id:'outside',athlete_id:'other',status:'completed',started_at:'2026-12-05T12:00:00.000Z'}
  ],
  logs:[
   {session_id:'prev1',exercise_id:'e',load_kg:40,reps_completed:10},
   {session_id:'prev1',exercise_id:'e',load_kg:40,reps_completed:10},
   {session_id:'prev2',exercise_id:'e',load_kg:50,reps_completed:8},
   {session_id:'recent1',exercise_id:'e',load_kg:50,reps_completed:10},
   {session_id:'recent1',exercise_id:'e',load_kg:50,reps_completed:10},
   {session_id:'recent2',exercise_id:'e',load_kg:60,reps_completed:8},
   {session_id:'future',exercise_id:'e',load_kg:100,reps_completed:10},
   {session_id:'outside',exercise_id:'e',load_kg:100,reps_completed:10}
  ],
  exerciseById:new Map([['e',{name:'Supino reto'}]])
 });
 const exercise=result.byAthlete.a.exercises[0];
 assert.equal(exercise.previous30dKg,1200);
 assert.equal(exercise.volume30dKg,1480);
 assert.equal(exercise.sets30d,3);
 assert.ok(Math.abs(exercise.volumeChangePct-23.333333333333332)<0.000001);
 assert.equal(exercise.recordLoadKg,60);
 assert.equal(exercise.recordLoadReps,8);
});

test('does not invent a volume percentage without a previous-period baseline',()=>{
 const result=detail.summarizeExerciseVolume({
  now,athletes:[{athlete_id:'a'}],
  sessions:[
   {id:'s1',athlete_id:'a',status:'completed',started_at:'2026-12-01T12:00:00.000Z'},
   {id:'s2',athlete_id:'a',status:'completed',started_at:'2026-12-05T12:00:00.000Z'}
  ],
  logs:[
   {session_id:'s1',exercise_id:'e',load_kg:30,reps_completed:12},
   {session_id:'s2',exercise_id:'e',load_kg:35,reps_completed:10}
  ],exerciseById:new Map([['e',{name:'Puxada'}]])
 });
 assert.equal(result.byAthlete.a.exercises[0].previous30dKg,0);
 assert.equal(result.byAthlete.a.exercises[0].volumeChangePct,null);
});

test('professional schedule sends only the permission-filtered session history to volume analysis',()=>{
 const source=fs.readFileSync('musculacao.js','utf8');
 const start=source.indexOf('async function renderWeeklySchedule(){');
 const end=source.indexOf('async function home(){',start);
 const schedule=source.slice(start,end);
 assert.match(schedule,/summarizeExerciseVolume/);
 assert.match(schedule,/sessions:performanceSessions,logs:performanceLogs,exerciseById:performanceExerciseById/);
 assert.match(schedule,/exerciseVolumeByAthlete,exerciseVolumeError/);
});

test('professional detail reuses the permission-filtered session and set-log query',()=>{
 const source=fs.readFileSync('musculacao.js','utf8');
 const start=source.indexOf('async function renderWeeklySchedule(){');
 const end=source.indexOf('async function home(){',start);
 const schedule=source.slice(start,end);
 assert.match(schedule,/sessions:performanceSessions,logs:performanceLogs,exerciseById:performanceExerciseById/);
 assert.match(schedule,/summarizeExerciseHistory/);
 assert.match(schedule,/exerciseDetailByAthlete,exerciseDetailError/);
 assert.match(schedule,/linkedSessions\.has\(/);
 assert.match(source,/exerciseDetailByAthlete,exerciseDetailError/);
});
