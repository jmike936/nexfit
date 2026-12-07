'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {summarizeWeeklyAdherence}=require('../../src/goals/weekly-program-adherence.js');

const plan=[
 {date:'2026-12-01',subworkoutId:'workout-a'},
 {date:'2026-12-03',subworkoutId:'workout-b'},
 {date:'2026-12-05',subworkoutId:'workout-c'}
];
const session=(id,subworkout_id,started_at,status='completed')=>({id,subworkout_id,started_at,status});

test('does not report zero adherence when no weekly plan exists',()=>{
 assert.deepEqual(summarizeWeeklyAdherence({plannedSessions:[],completedSessions:[],referenceDate:'2026-12-03'}).available,false);
 assert.deepEqual(summarizeWeeklyAdherence({plannedSessions:null,completedSessions:[],referenceDate:'2026-12-03T12:00:00-03:00'}),{available:false,reason:'incomplete-data'});
 assert.deepEqual(summarizeWeeklyAdherence({plannedSessions:[],referenceDate:'2026-12-03'}),{available:false,reason:'incomplete-data'});
 assert.deepEqual(summarizeWeeklyAdherence({plannedSessions:[],completedSessions:null,referenceDate:'2026-12-03'}),{available:false,reason:'incomplete-data'});
});

test('matches completed sessions by exact local date and stable workout identity',()=>{
 const result=summarizeWeeklyAdherence({
  plannedSessions:plan,
  completedSessions:[
   session('s1','workout-a','2026-12-01T13:00:00Z'),
   session('s2','workout-b','2026-12-03T20:00:00-03:00')
  ],
  referenceDate:'2026-12-03T22:00:00-03:00',
  timeZone:'America/Fortaleza'
 });
 assert.equal(result.available,true);
 assert.equal(result.weekStart,'2026-11-30');
 assert.equal(result.weekEnd,'2026-12-06');
 assert.equal(result.plannedCount,3);
 assert.equal(result.dueCount,2);
 assert.equal(result.upcomingCount,1);
 assert.equal(result.completedCount,2);
 assert.equal(result.missedCount,0);
 assert.equal(result.percent,100);
});

test('does not count future planned sessions in the current progress denominator',()=>{
 const result=summarizeWeeklyAdherence({plannedSessions:plan,completedSessions:[],referenceDate:'2026-12-02',timeZone:'UTC'});
 assert.equal(result.dueCount,1);
 assert.equal(result.upcomingCount,2);
 assert.equal(result.percent,0);
 assert.equal(result.missedCount,1);
});

test('uses one completion per planned slot and deduplicates repeated session rows',()=>{
 const result=summarizeWeeklyAdherence({
  plannedSessions:[{date:'2026-12-01',subworkoutId:'workout-a'}],
  completedSessions:[
   session('same','workout-a','2026-12-01T10:00:00Z'),
   session('same','workout-a','2026-12-01T10:00:00Z'),
   session('extra','workout-a','2026-12-01T12:00:00Z')
  ],
  referenceDate:'2026-12-02T12:00:00Z',timeZone:'UTC'
 });
 assert.equal(result.completedCount,1);
 assert.equal(result.percent,100);
 assert.equal(result.extraCompletedCount,1);
});

test('ignores abandoned, in-progress, future, unrelated and invalid sessions',()=>{
 const result=summarizeWeeklyAdherence({
  plannedSessions:[{date:'2026-12-01',subworkoutId:'workout-a'}],
  completedSessions:[
   session('abandoned','workout-a','2026-12-01T10:00:00Z','abandoned'),
   session('running','workout-a','2026-12-01T10:00:00Z','in_progress'),
   session('future','workout-a','2026-12-02T10:00:00Z'),
   session('other','workout-x','2026-12-01T10:00:00Z'),
   session('bad','workout-a','invalid')
  ],
  referenceDate:'2026-12-01T12:00:00Z',timeZone:'UTC'
 });
 assert.equal(result.completedCount,0);
 assert.equal(result.missedCount,1);
});

test('rejects invalid calendar dates in plans and handles year boundaries',()=>{
 const result=summarizeWeeklyAdherence({
  plannedSessions:[{date:'2026-02-31',subworkoutId:'bad'},{date:'2025-12-29',subworkoutId:'valid'}],
  completedSessions:[],
  referenceDate:'2026-01-01T12:00:00Z',timeZone:'UTC'
 });
 assert.equal(result.weekStart,'2025-12-29');
 assert.equal(result.plannedCount,1);
});

test('does not count sessions outside the selected local week',()=>{
 const result=summarizeWeeklyAdherence({
  plannedSessions:[{date:'2026-12-01',subworkoutId:'workout-a'}],
  completedSessions:[session('previous','workout-a','2026-11-30T23:59:00Z'),session('next','workout-a','2026-12-08T00:01:00Z')],
  referenceDate:'2026-12-02T12:00:00Z',timeZone:'UTC'
 });
 assert.equal(result.completedCount,0);
 assert.equal(result.missedCount,1);
});

test('rejects invalid timezones',()=>{
 assert.throws(()=>summarizeWeeklyAdherence({plannedSessions:plan,referenceDate:'2026-12-03',timeZone:'Invalid/Timezone'}),TypeError);
});

test('loads the adherence engine as an offline app-shell asset',()=>{
 const fs=require('node:fs');
 const index=fs.readFileSync('index.html','utf8');
 const serviceWorker=fs.readFileSync('sw.js','utf8');
 const release=JSON.parse(fs.readFileSync('version.json','utf8'));
 const asset='./src/goals/weekly-program-adherence.js?v='+release.build;
 assert.ok(index.includes('src="'+asset+'"'));
 assert.ok(serviceWorker.includes(asset));
 assert.match(serviceWorker,/nexfit-app-shell-v232/);
});

test('preserves valid early calendar years without Date.UTC year coercion',()=>{
 const {parseDateOnly}=require('../../src/goals/weekly-program-adherence.js');
 for(const value of ['0000-01-01','0001-01-01','0099-12-30']){
  const date=parseDateOnly(value);
  assert.ok(date,value);
  assert.equal(date.toISOString().slice(0,10),value);
 }
});

test('validates date-only calendar keys without timezone drift',()=>{
 const {parseDateOnly}=require('../../src/goals/weekly-program-adherence.js');
 assert.ok(parseDateOnly('2026-12-03'));
 assert.equal(parseDateOnly('2026-02-31'),null);
 assert.equal(parseDateOnly('2026-13-01'),null);
 assert.equal(parseDateOnly('2026-12-03-extra'),null);
});

test('formats early-year timestamps as four-digit astronomical ISO calendar dates',()=>{
 const {dateKey}=require('../../src/goals/weekly-program-adherence.js');
 assert.equal(dateKey('0000-01-01T12:00:00Z','UTC'),'0000-01-01');
 assert.equal(dateKey('0001-01-01T12:00:00Z','UTC'),'0001-01-01');
 assert.equal(dateKey('0099-12-30T12:00:00Z','UTC'),'0099-12-30');
 assert.equal(dateKey('0100-01-01T12:00:00Z','UTC'),'0100-01-01');
});

test('matches completed sessions whose timestamps fall in early calendar years',()=>{
 const result=summarizeWeeklyAdherence({
  plannedSessions:[{date:'0001-01-01',subworkoutId:'workout-a'}],
  completedSessions:[session('early','workout-a','0001-01-01T12:00:00Z')],
  referenceDate:'0001-01-02T12:00:00Z',timeZone:'UTC'
 });
 assert.equal(result.available,true);
 assert.equal(result.completedCount,1);
 assert.equal(result.percent,100);
});
