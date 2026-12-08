'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const core=require('../../src/goals/weekly-consistency.js');
const fs=require('node:fs');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

function activity(id,sport,date){return {id,sport,date}}

test('starts the consistency history after the goal creation week',()=>{
 const result=core.buildWeeklyConsistency({
  goal:{createdAt:'2026-11-18',modality:'Musculação',targetValue:2},
  asOfDate:'2026-12-02',
  activities:[
   activity('partial-1','Musculação','2026-11-16'),
   activity('partial-2','Musculação','2026-11-17'),
   activity('eligible-1','Musculação','2026-11-23'),
   activity('eligible-2','Musculação','2026-11-28')
  ]
 });
 assert.equal(result.eligible,true);
 assert.equal(result.eligibleWeeks,1);
 assert.equal(result.completedWeeks,1);
 assert.equal(result.streakWeeks,1);
 assert.equal(result.bestStreakWeeks,1);
 assert.equal(result.weeks[0].start,'2026-11-23');
});

test('treats the entire goal creation week as partial, even when created on Monday',()=>{
 const result=core.buildWeeklyConsistency({
  goal:{createdAt:'2026-11-16',modality:'Musculação',targetValue:2},
  asOfDate:'2026-12-02',
  activities:[
   activity('creation-week-1','Musculação','2026-11-16'),
   activity('creation-week-2','Musculação','2026-11-20'),
   activity('first-full-week-1','Musculação','2026-11-23'),
   activity('first-full-week-2','Musculação','2026-11-28')
  ]
 });
 assert.equal(result.eligibleWeeks,1);
 assert.equal(result.completedWeeks,1);
 assert.equal(result.streakWeeks,1);
 assert.equal(result.weeks[0].start,'2026-11-23');
});


test('formats goal creation dates using the athlete device local calendar date',()=>{
 const previousTimeZone=process.env.TZ;
 process.env.TZ='America/Sao_Paulo';
 try{
  const lateEvening=new Date(2026,11,7,23,30,0);
  assert.equal(core.formatLocalDate(lateEvening),'2026-12-07');
 }finally{
  if(previousTimeZone===undefined)delete process.env.TZ;
  else process.env.TZ=previousTimeZone;
 }
});

test('starts eligibility on the Monday after a Sunday goal creation',()=>{
 const result=core.buildWeeklyConsistency({
  goal:{createdAt:'2026-11-22',modality:'Musculação',targetValue:2},
  asOfDate:'2026-12-02',
  activities:[
   activity('creation-sunday','Musculação','2026-11-22'),
   activity('first-monday','Musculação','2026-11-23'),
   activity('first-saturday','Musculação','2026-11-28')
  ]
 });
 assert.equal(result.eligibleWeeks,1);
 assert.equal(result.completedWeeks,1);
 assert.equal(result.streakWeeks,1);
 assert.equal(result.weeks[0].start,'2026-11-23');
});

test('counts the current week separately and does not close it early',()=>{
 const result=core.buildWeeklyConsistency({
  goal:{createdAt:'2026-11-10',modality:'Musculação',targetValue:3},
  asOfDate:'2026-12-02',
  activities:[
   activity('w1-a','Musculação','2026-11-16'),
   activity('w1-b','Musculação','2026-11-18'),
   activity('w2-a','Musculação','2026-11-23'),
   activity('w2-b','Musculação','2026-11-27'),
   activity('now-a','Musculação','2026-11-30'),
   activity('now-b','Musculação','2026-12-02')
  ]
 });
 assert.equal(result.streakWeeks,0);
 assert.equal(result.completedWeeks,0);
 assert.equal(result.currentWeekCount,2);
 assert.equal(result.currentWeekPercent,67);
 assert.equal(result.eligibleWeeks,2);
});

test('calculates consecutive completed weeks and breaks a streak after a missed week',()=>{
 const goal={createdAt:'2026-11-10',modality:'Corrida',targetValue:2};
 const achieved=core.buildWeeklyConsistency({
  goal,asOfDate:'2026-12-02',
  activities:[
   activity('a','Corrida','2026-11-09'),activity('b','Corrida','2026-11-12'),
   activity('c','Corrida','2026-11-16'),activity('d','Corrida','2026-11-21'),
   activity('e','Corrida','2026-11-23'),activity('f','Corrida','2026-11-28')
  ]
 });
 assert.equal(achieved.streakWeeks,2);
 assert.equal(achieved.bestStreakWeeks,2);
 assert.equal(achieved.completedWeeks,2);
 const broken=core.buildWeeklyConsistency({
  goal,asOfDate:'2026-12-02',
  activities:[
   activity('a','Corrida','2026-11-09'),activity('b','Corrida','2026-11-12'),
   activity('c','Corrida','2026-11-16'),activity('d','Corrida','2026-11-21'),
   activity('e','Corrida','2026-11-23')
  ]
 });
 assert.equal(broken.streakWeeks,0);
 assert.equal(broken.bestStreakWeeks,1);
 assert.equal(broken.completedWeeks,1);
});

test('deduplicates persisted activity IDs and keeps modalities independent',()=>{
 const result=core.buildWeeklyConsistency({
  goal:{createdAt:'2026-11-02',modality:'Musculação',targetValue:2},
  asOfDate:'2026-11-25',
  activities:[
   activity('same','Musculação','2026-11-16'),
   activity('same','Musculação','2026-11-16'),
   activity('run','Corrida','2026-11-17'),
   activity('second','Musculação','2026-11-18'),
   activity('today','Musculação','2026-11-24'),
   activity('today','Musculação','2026-11-24')
  ]
 });
 assert.equal(result.completedWeeks,1);
 assert.equal(result.streakWeeks,1);
 assert.equal(result.currentWeekCount,1);
});

test('handles calendar week boundaries and year transitions without UTC offset drift',()=>{
 assert.equal(core.formatDate(core.mondayOf(core.parseDateOnly('2026-03-08'))),'2026-03-02');
 assert.equal(core.formatDate(core.mondayOf(core.parseDateOnly('2026-03-09'))),'2026-03-09');
 const result=core.buildWeeklyConsistency({
  goal:{createdAt:'2025-12-23',modality:'Musculação',targetValue:1},
  asOfDate:'2026-01-07',
  activities:[activity('year-end','Musculação','2025-12-29')]
 });
 assert.equal(result.weeks[0].start,'2025-12-29');
 assert.equal(result.streakWeeks,1);
});

test('ignores malformed dates and does not count future activities',()=>{
 const result=core.buildWeeklyConsistency({
  goal:{createdAt:'2026-11-02',modality:'Musculação',targetValue:1},
  asOfDate:'2026-11-25',
  activities:[
   activity('invalid','Musculação','2026-02-30'),
   activity('future','Musculação','2026-11-26'),
   activity('valid','Musculação','2026-11-24')
  ]
 });
 assert.equal(result.currentWeekCount,1);
 assert.equal(result.completedWeeks,0);
});

test('rejects goals without a valid weekly target, modality, or creation date',()=>{
 const invalid=core.buildWeeklyConsistency({goal:{createdAt:'invalid',targetValue:2,modality:'Musculação'},asOfDate:'2026-12-02'});
 assert.equal(invalid.eligible,false);
 assert.equal(invalid.streakWeeks,0);
});

test('profile loads the consistency engine and the service worker caches it offline',()=>{
 const asset='./src/goals/weekly-consistency.js?v='+release.build;
 assert.ok(index.includes('src="'+asset+'"'));
 assert.ok(index.indexOf('src="'+asset+'"')<index.indexOf('function renderFitnessGoalCard'));
 assert.ok(serviceWorker.includes(asset));
 assert.match(index,/profile-goal-consistency/);
 assert.match(index,/profile-goal-week-history/);
 assert.match(index,/consistency\.weeks\.slice\(-4\)/);
 assert.match(index,/buildWeeklyConsistency/);
 assert.match(index,/start=goal\.createdAt&&created>weekStart\?created:weekStart/);
 assert.match(serviceWorker,/nexfit-app-shell-v\d+/);
 assert.ok(index.includes('v='+release.build),'profile assets should use the current release build');
});

test('supports legacy targetPerWeek goals without a creation date conservatively',()=>{
 const result=core.buildWeeklyConsistency({
  goal:{targetPerWeek:2,modality:'Musculação'},
  asOfDate:'2026-12-02',
  activities:[activity('past','Musculação','2026-11-30'),activity('today','Musculação','2026-12-02')]
 });
 assert.equal(result.eligible,true);
 assert.equal(result.eligibleWeeks,0);
 assert.equal(result.streakWeeks,0);
 assert.equal(result.currentWeekCount,2);
});

test('does not start a consistency history for a future-created goal',()=>{
 const result=core.buildWeeklyConsistency({
  goal:{createdAt:'2026-12-03',modality:'Musculação',targetValue:2},
  asOfDate:'2026-12-02',
  activities:[activity('future','Musculação','2026-11-30')]
 });
 assert.equal(result.eligible,false);
 assert.equal(result.reason,'invalid-goal');
 assert.equal(result.eligibleWeeks,0);
});

test('counts current-week progress only from the goal creation date',()=>{
 const result=core.buildWeeklyConsistency({
  goal:{createdAt:'2026-12-02',modality:'Musculação',targetValue:2},
  asOfDate:'2026-12-03',
  activities:[
   activity('before-goal','Musculação','2026-12-01'),
   activity('after-goal','Musculação','2026-12-03')
  ]
 });
 assert.equal(result.eligibleWeeks,0);
 assert.equal(result.currentWeekCount,1);
 assert.equal(result.currentWeekPercent,50);
});

test('keeps date-only weekly boundaries stable across spring-forward and fall-back DST transitions',()=>{
 const previousTimeZone=process.env.TZ;
 process.env.TZ='America/New_York';
 try{
  const spring=core.buildWeeklyConsistency({
   goal:{createdAt:'2026-02-24',modality:'Musculação',targetValue:2},
   asOfDate:'2026-03-16',
   activities:[
    activity('spring-a','Musculação','2026-03-02'),
    activity('spring-b','Musculação','2026-03-05'),
    activity('spring-c','Musculação','2026-03-09'),
    activity('spring-d','Musculação','2026-03-14')
   ]
  });
  assert.deepEqual(spring.weeks.map(week=>week.start),['2026-03-02','2026-03-09']);
  assert.equal(spring.streakWeeks,2);
  const fall=core.buildWeeklyConsistency({
   goal:{createdAt:'2026-10-20',modality:'Musculação',targetValue:2},
   asOfDate:'2026-11-09',
   activities:[
    activity('fall-a','Musculação','2026-10-26'),
    activity('fall-b','Musculação','2026-10-29'),
    activity('fall-c','Musculação','2026-11-02'),
    activity('fall-d','Musculação','2026-11-07')
   ]
  });
  assert.deepEqual(fall.weeks.map(week=>week.start),['2026-10-26','2026-11-02']);
  assert.equal(fall.streakWeeks,2);
 }finally{
  if(previousTimeZone===undefined)delete process.env.TZ;
  else process.env.TZ=previousTimeZone;
 }
});

test('rejects date strings with non-date suffixes',()=>{assert.equal(core.parseDateOnly('2026-11-25oops'),null)});


test('session load calculator is loaded before evolution and cached for offline use',()=>{
 const asset='./src/wellness/session-load-core.js?v='+release.build;
 const evolution='./src/evolution/exercise-evolution.js?v='+release.build;
 assert.ok(index.includes('src="'+asset+'"'));
 assert.ok(serviceWorker.includes(asset));
 assert.ok(index.indexOf('src="'+asset+'"')<index.indexOf('src="'+evolution+'"'));
 assert.match(serviceWorker,/nexfit-app-shell-v\d+/);
});
