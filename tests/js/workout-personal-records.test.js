'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {detectNewRecords}=require('../../src/workouts/workout-personal-records.js');
const fs=require('node:fs');
const workout=fs.readFileSync('musculacao.js','utf8');
const exercise={id:'current',identity_id:'stable-1',name:'Supino reto'};
test('detects load, reps and Epley estimated 1RM records against prior sessions',()=>{
 const result=detectNewRecords({currentExercises:[exercise],currentLogs:[{exercise_id:'current',load_kg:80,reps_completed:8}],historicalExercises:[{id:'old',identity_id:'stable-1'}],historicalLogs:[{exercise_id:'old',load_kg:75,reps_completed:8}]});
 assert.deepEqual(result[0].records.map(x=>x.type),['load','estimated1RM']);
});
test('detects a repetitions record even when load does not improve',()=>{
 const result=detectNewRecords({currentExercises:[exercise],currentLogs:[{exercise_id:'current',load_kg:40,reps_completed:12}],historicalExercises:[{id:'old',identity_id:'stable-1'}],historicalLogs:[{exercise_id:'old',load_kg:40,reps_completed:10}]});
 assert.deepEqual(result[0].records.map(x=>x.type),['reps','estimated1RM']);
});
test('detects duration records and does not compare exercises without stable identity',()=>{
 const result=detectNewRecords({currentExercises:[{id:'timed',identity_id:'timed-1',name:'Prancha'},{id:'legacy',name:'Rosca'}],currentLogs:[{exercise_id:'timed',duration_seconds:60},{exercise_id:'legacy',load_kg:100,reps_completed:10}],historicalExercises:[{id:'old',identity_id:'timed-1'}],historicalLogs:[{exercise_id:'old',duration_seconds:45}]});
 assert.equal(result.length,1);
 assert.equal(result[0].records[0].type,'duration');
});
test('does not celebrate unchanged or lower results',()=>{
 const result=detectNewRecords({currentExercises:[exercise],currentLogs:[{exercise_id:'current',load_kg:70,reps_completed:8}],historicalExercises:[{id:'old',identity_id:'stable-1'}],historicalLogs:[{exercise_id:'old',load_kg:75,reps_completed:10}]});
 assert.deepEqual(result,[]);
});
test('does not create estimated 1RM from sets above twelve reps',()=>{
 const result=detectNewRecords({currentExercises:[exercise],currentLogs:[{exercise_id:'current',load_kg:40,reps_completed:15}],historicalExercises:[{id:'old',identity_id:'stable-1'}],historicalLogs:[{exercise_id:'old',load_kg:40,reps_completed:14}]});
 assert.deepEqual(result[0].records.map(x=>x.type),['reps']);
});

test('workout completion passes detected personal records to the celebration screen',()=>{
 assert.match(workout,/buildWorkoutCompletionSummary\([\s\S]*?personalRecords,[\s\S]*?synced:!!synced/);
 assert.match(workout,/renderWorkoutCompletionMarkup\(summary,\{formatWorkoutTime,escapeHtml:esc,normalizeHumanText\}\)/);
});

test('first completed workout can create personal records without a prior session',()=>{
 assert.match(workout,/let historicalLogs=\[\]/);
 assert.match(workout,/if\(sessionIds\.length&&exerciseIds\.length\)/);
 assert.doesNotMatch(workout,/!sessionsQ\.data\?\.length/);
 assert.match(workout,/historicalLogs,historicalExercises:exercisesQ\.data\|\|\[\]/);
});

const index = fs.readFileSync('index.html', 'utf8');
const serviceWorker = fs.readFileSync('sw.js', 'utf8');
const release = JSON.parse(fs.readFileSync('version.json', 'utf8'));

test('browser entry point loads personal records before the strength app and caches the relocated module', () => {
 const modulePath = './src/workouts/workout-personal-records.js?v=' + release.build;
 const strengthPath = './musculacao.js?v=' + release.build;
 assert.ok(index.indexOf('src="' + modulePath + '"') < index.indexOf('src="' + strengthPath + '"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.doesNotMatch(index, /src="\.\/workout-personal-records\.js/);
 assert.doesNotMatch(serviceWorker, /\.\/workout-personal-records\.js\?v=/);
});

test('detects a personal training-volume record by summing valid sets within each session',()=>{
 const result=detectNewRecords({
  currentSessionId:'current-session',
  currentExercises:[exercise],
  currentLogs:[
   {exercise_id:'current',set_number:1,load_kg:40,reps_completed:10},
   {exercise_id:'current',set_number:2,load_kg:40,reps_completed:8},
   {exercise_id:'current',set_number:3,load_kg:0,reps_completed:20},
   {exercise_id:'current',set_number:4,load_kg:40,reps_completed:0}
  ],
  historicalExercises:[{id:'old',identity_id:'stable-1'}],
  historicalLogs:[
   {session_id:'old-session-a',exercise_id:'old',set_number:1,load_kg:40,reps_completed:10},
   {session_id:'old-session-a',exercise_id:'old',set_number:2,load_kg:40,reps_completed:5},
   {session_id:'old-session-b',exercise_id:'old',set_number:1,load_kg:50,reps_completed:10}
  ]
 });
 const record=result[0].records.find(item=>item.type==='volume');
 assert.equal(record.value,720);
 assert.equal(record.label,'Volume por treino');
});
test('compares the best historical session rather than lifetime accumulated volume',()=>{
 const result=detectNewRecords({
  currentSessionId:'current-session',
  currentExercises:[exercise],
  currentLogs:[{exercise_id:'current',set_number:1,load_kg:40,reps_completed:8}],
  historicalExercises:[{id:'old',identity_id:'stable-1'}],
  historicalLogs:[
   {session_id:'day-1',exercise_id:'old',set_number:1,load_kg:50,reps_completed:10},
   {session_id:'day-2',exercise_id:'old',set_number:1,load_kg:50,reps_completed:10},
   {session_id:'day-3',exercise_id:'old',set_number:1,load_kg:50,reps_completed:10}
  ]
 });
 assert.deepEqual(result,[]);
});
test('does not double count duplicate set rows or combine exercises without stable identity',()=>{
 const result=detectNewRecords({
  currentSessionId:'current-session',
  currentExercises:[exercise,{id:'legacy',name:'Rosca'}],
  currentLogs:[
   {exercise_id:'current',set_number:1,load_kg:30,reps_completed:10},
   {exercise_id:'current',set_number:1,load_kg:30,reps_completed:10},
   {exercise_id:'legacy',set_number:1,load_kg:100,reps_completed:20}
  ],
  historicalExercises:[],
  historicalLogs:[]
 });
 const record=result.find(item=>item.identityId==='stable-1')?.records.find(item=>item.type==='volume');
 assert.equal(record.value,300);
 assert.equal(result.some(item=>item.exerciseName==='Rosca'),false);
});
test('personal-record lookup selects session ids for volume grouping and passes the current session id',()=>{
 assert.match(workout,/select\('session_id,exercise_id,set_number,reps_completed,load_kg,duration_seconds'\)/);
 assert.match(workout,/currentSessionId:completedSessionId/);
});
