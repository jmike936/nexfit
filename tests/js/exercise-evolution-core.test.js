'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {
 canonicalMuscle,
 weekStartKey,
 aggregateWeeklyActivity,
 aggregateWeeklyVolume,
 estimateOneRepMax
}=require('../../src/evolution/exercise-evolution-core.js');

test('weekStartKey groups Sunday and Monday on the correct Monday-based weeks',()=>{
 assert.equal(weekStartKey('2026-11-30'),'2026-11-30');
 assert.equal(weekStartKey('2026-11-29'),'2026-11-23');
 assert.equal(weekStartKey('2026-12-01'),'2026-11-30');
 assert.equal(weekStartKey('invalid'),'');
});

test('weekly activity counts unique sessions and exercises but every recorded set',()=>{
 const rows=aggregateWeeklyActivity({
  sessionDateById:new Map([['s1','2026-11-30'],['s2','2026-12-06']]),
  logs:[
   {session_id:'s1',exercise_id:'e1'},
   {session_id:'s1',exercise_id:'e1'},
   {session_id:'s1',exercise_id:'e2'},
   {session_id:'s2',exercise_id:'e1'},
   {session_id:'s2',exercise_id:'e3'}
  ]
 });
 assert.deepEqual(rows,[
  {week:'2026-11-30',sessions:1,exercises:2,sets:3},
  {week:'2026-11-30',sessions:1,exercises:2,sets:2}
 ].filter((row,index,array)=>index===0||row.week!==array[index-1].week));
});

test('weekly activity falls back to completed_at when session date is unavailable',()=>{
 const rows=aggregateWeeklyActivity({logs:[
  {session_id:'s1',exercise_id:'e1',completed_at:'2026-12-02T12:00:00Z'},
  {session_id:'s2',exercise_id:'e2',completed_at:'2026-12-08T12:00:00Z'},
  {session_id:'s3',exercise_id:'e3'}
 ]});
 assert.deepEqual(rows,[
  {week:'2026-11-30',sessions:1,exercises:1,sets:1},
  {week:'2026-12-07',sessions:1,exercises:1,sets:1}
 ]);
});

test('canonicalMuscle normalizes synonyms before volume is distributed',()=>{
 assert.equal(canonicalMuscle('Peitoral'),'Peito');
 assert.equal(canonicalMuscle('Dorsal'),'Costas');
 assert.equal(canonicalMuscle('Glúteo'),'Glúteos');
 assert.equal(canonicalMuscle('  '),'');
});

test('weekly volume distributes each set equally across distinct primary muscles',()=>{
 const rows=aggregateWeeklyVolume({
  exerciseById:new Map([
   ['e1',{catalogId:'c1'}],
   ['e2',{catalogId:'c2'}],
   ['e3',{catalogId:'missing'}]
  ]),
  catalogById:new Map([
   ['c1',{primary_muscles:['Peito','Peitoral','Tríceps']}],
   ['c2',{primary_muscles:['Costas']}]
  ]),
  sessionDateById:new Map([['s1','2026-11-30'],['s2','2026-12-01']]),
  logs:[
   {session_id:'s1',exercise_id:'e1',load_kg:40,reps_completed:10},
   {session_id:'s1',exercise_id:'e1',duration_seconds:30},
   {session_id:'s2',exercise_id:'e2',load_kg:50,reps_completed:8},
   {session_id:'s2',exercise_id:'e1',load_kg:0,reps_completed:0},
   {session_id:'s2',exercise_id:'e3',load_kg:20,reps_completed:10}
  ]
 });
 assert.deepEqual(rows.weeks,['2026-11-30']);
 const byMuscle=new Map(rows.groups.map(group=>[group.muscle,group]));
 assert.equal(byMuscle.get('Peito').weeks['2026-11-30'].sets,1);
 assert.equal(byMuscle.get('Tríceps').weeks['2026-11-30'].sets,1);
 assert.equal(byMuscle.get('Costas').weeks['2026-11-30'].sets,1);
 assert.equal(byMuscle.get('Peito').totalSets,1);
 assert.equal(byMuscle.get('Tríceps').totalSets,1);
 assert.equal(byMuscle.get('Costas').totalSets,1);
 assert.equal(rows.groups.reduce((sum,group)=>sum+group.totalSets,0),3);
});

test('weekly volume ignores invalid sets, missing catalog metadata and missing dates',()=>{
 const rows=aggregateWeeklyVolume({
  exerciseById:new Map([['e1',{catalogId:'c1'}],['e2',{catalogId:'c2'}]]),
  catalogById:new Map([['c1',{primary_muscles:['Peito']}],['c2',{primary_muscles:[]}]]),
  logs:[
   {session_id:'s1',exercise_id:'e1',load_kg:0,reps_completed:10},
   {session_id:'s2',exercise_id:'e2',load_kg:20,reps_completed:10,completed_at:'2026-12-01'},
   {session_id:'s3',exercise_id:'e1',duration_seconds:20}
  ]
 });
 assert.deepEqual(rows,{weeks:[],groups:[]});
});

test('Epley and Brzycki estimates enforce their supported repetition ranges',()=>{
 assert.equal(estimateOneRepMax(100,10,'epley'),100*(1+10/30));
 assert.equal(estimateOneRepMax(100,10,'brzycki'),3600/27);
 assert.equal(estimateOneRepMax(100,12,'epley'),140);
 assert.equal(estimateOneRepMax(100,13,'epley'),null);
 assert.equal(estimateOneRepMax(100,11,'brzycki'),null);
 assert.equal(estimateOneRepMax(0,5,'epley'),null);
 assert.equal(estimateOneRepMax(100,0,'epley'),null);
 assert.equal(estimateOneRepMax(100,2.5,'epley'),null);
});
