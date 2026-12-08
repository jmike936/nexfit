'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {
 canonicalMuscle,
 weekStartKey,
 aggregateWeeklyActivity,
 aggregateWeeklyVolume,
 estimateOneRepMax,
 compareCalendarActivity,
 summarizeRecentTrend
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
  {week:'2026-11-30',sessions:2,exercises:3,sets:5}
 ]);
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

test('calendar summaries compare the same elapsed days in the previous month and year',()=>{
 const logs=[
  {session_id:'dec-1',exercise_id:'e1'},
  {session_id:'dec-1',exercise_id:'e2'},
  {session_id:'dec-2',exercise_id:'e1'},
  {session_id:'nov-1',exercise_id:'e1'},
  {session_id:'nov-1',exercise_id:'e1'},
  {session_id:'year-1',exercise_id:'e3'},
  {session_id:'last-year-1',exercise_id:'e4'}
 ];
 const result=compareCalendarActivity({
  asOfDate:'2026-12-03',
  sessionDateById:new Map([
   ['dec-1','2026-12-01'],['dec-2','2026-12-03'],
   ['nov-1','2026-11-03'],['year-1','2026-01-10'],
   ['last-year-1','2025-12-03']
  ]),
  logs
 });
 assert.equal(result.eligible,true);
 assert.deepEqual(result.month.current,{sessions:2,exercises:2,sets:3});
 assert.deepEqual(result.month.previous,{sessions:1,exercises:1,sets:2});
 assert.deepEqual(result.year.current,{sessions:3,exercises:3,sets:4});
 assert.deepEqual(result.year.previous,{sessions:1,exercises:1,sets:1});
});

test('calendar summaries clamp comparison dates for short months and leap years',()=>{
 const result=compareCalendarActivity({
  asOfDate:'2024-03-31',
  sessionDateById:new Map([
   ['current','2024-03-31'],['previous-month','2024-02-29'],
   ['previous-year','2023-03-28'],['too-late','2023-03-29']
  ]),
  logs:[
   {session_id:'current',exercise_id:'e1'},
   {session_id:'previous-month',exercise_id:'e2'},
   {session_id:'previous-year',exercise_id:'e3'},
   {session_id:'too-late',exercise_id:'e4'}
  ]
 });
 assert.deepEqual(result.month.previous,{sessions:1,exercises:1,sets:1});
 assert.deepEqual(result.year.previous,{sessions:1,exercises:1,sets:1});
});

test('calendar summaries reject impossible dates instead of normalizing them',()=>{
 const result=compareCalendarActivity({asOfDate:'2026-02-30',logs:[]});
 assert.equal(result.eligible,false);
 assert.deepEqual(result.month.current,{sessions:0,exercises:0,sets:0});
});


test('recent trend compares the last three sessions with the previous three',()=>{
 const points=[
  {sessionId:'s1',date:'2026-01-01',value:40},{sessionId:'s2',date:'2026-01-02',value:42},
  {sessionId:'s3',date:'2026-01-03',value:38},{sessionId:'s4',date:'2026-01-04',value:45},
  {sessionId:'s5',date:'2026-01-05',value:48},{sessionId:'s6',date:'2026-01-06',value:47}
 ];
 const result=summarizeRecentTrend(points);
 assert.equal(result.eligible,true);
 assert.equal(result.direction,'increase');
 assert.equal(result.previousSessions,3);
 assert.equal(result.recentSessions,3);
 assert.ok(result.changePercent>10);
 assert.equal(result.previousAverage,40);
 assert.equal(result.recentAverage,46.666666666666664);
});

test('recent trend detects decline and neutral variation',()=>{
 const base=Array.from({length:6},(_,i)=>({sessionId:'s'+i,date:'2026-01-0'+(i+1),value:i<3?100:90}));
 assert.equal(summarizeRecentTrend(base).direction,'decrease');
 const stable=base.map((point,i)=>({...point,value:i<3?100:101}));
 assert.equal(summarizeRecentTrend(stable).direction,'stable');
});

test('recent trend requires six unique valid sessions and a positive baseline',()=>{
 assert.equal(summarizeRecentTrend([{sessionId:'a',value:10},{sessionId:'b',value:11}]).eligible,false);
 assert.equal(summarizeRecentTrend(Array.from({length:6},(_,i)=>({sessionId:'s'+i,date:'2026-01-0'+(i+1),value:0}))).eligible,false);
 const duplicated=Array.from({length:5},(_,i)=>({sessionId:'s'+i,date:'2026-01-0'+(i+1),value:10}));
 duplicated.push({...duplicated[4],value:20});
 assert.equal(summarizeRecentTrend(duplicated).eligible,false);
});


test('zero change remains stable even when the neutral threshold is zero',()=>{
 const points=Array.from({length:6},(_,i)=>({sessionId:'s'+i,date:'2026-01-0'+(i+1),value:50}));
 assert.equal(summarizeRecentTrend(points,3,0).direction,'stable');
});

test('recent trend applies the neutral threshold symmetrically',()=>{
 const points=[
  ...[100,100,100].map((value,i)=>({sessionId:'p'+i,date:'2026-01-0'+(i+1),value})),
  ...[103,103,103].map((value,i)=>({sessionId:'r'+i,date:'2026-01-0'+(i+4),value}))
 ];
 assert.equal(summarizeRecentTrend(points,3,3).direction,'increase');
 assert.equal(summarizeRecentTrend(points.map(point=>({...point,value:point.sessionId[0]==='p'?100:97})),3,3).direction,'decrease');
 assert.equal(summarizeRecentTrend(points.map(point=>({...point,value:point.sessionId[0]==='p'?100:102.9})),3,3).direction,'stable');
});


test('recent trend ignores missing and empty values instead of treating them as zero',()=>{
 const points=[
  {sessionId:'a',date:'2026-01-01',value:100},
  {sessionId:'b',date:'2026-01-02',value:100},
  {sessionId:'c',date:'2026-01-03',value:100},
  {sessionId:'d',date:'2026-01-04',value:null},
  {sessionId:'e',date:'2026-01-05',value:''},
  {sessionId:'f',date:'2026-01-06',value:'   '}
 ];
 const result=summarizeRecentTrend(points);
 assert.equal(result.eligible,false);
 assert.equal(result.recentSessions,3);
 assert.equal(result.previousSessions,0);
});

test('recent trend keeps numeric strings and real zero values valid',()=>{
 const points=[
  {sessionId:'a',date:'2026-01-01',value:'10'},
  {sessionId:'b',date:'2026-01-02',value:'10'},
  {sessionId:'c',date:'2026-01-03',value:'10'},
  {sessionId:'d',date:'2026-01-04',value:0},
  {sessionId:'e',date:'2026-01-05',value:0},
  {sessionId:'f',date:'2026-01-06',value:0}
 ];
 const result=summarizeRecentTrend(points);
 assert.equal(result.eligible,true);
 assert.equal(result.direction,'decrease');
});
