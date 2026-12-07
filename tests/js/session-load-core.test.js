'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {calculateSessionLoad,summarizeLoad}=require('../../src/wellness/session-load-core.js');

test('calculates session load as sRPE multiplied by duration in minutes',()=>{
 const result=calculateSessionLoad({rpe:7,durationSeconds:3600});
 assert.equal(result.durationMinutes,60);
 assert.equal(result.load,420);
});
test('accepts RPE boundaries and rejects invalid effort or duration',()=>{
 assert.equal(calculateSessionLoad({rpe:1,durationSeconds:60}).load,1);
 assert.throws(()=>calculateSessionLoad({rpe:0,durationSeconds:60}),RangeError);
 assert.equal(calculateSessionLoad({rpe:10,durationSeconds:60}).load,10);
 assert.throws(()=>calculateSessionLoad({rpe:10.1,durationSeconds:60}),RangeError);
 assert.throws(()=>calculateSessionLoad({rpe:-1,durationSeconds:60}),RangeError);
 assert.throws(()=>calculateSessionLoad({rpe:5,durationSeconds:0}),RangeError);
});
test('summarizes acute seven-day load and four-week chronic weekly average',()=>{
 const reference='2026-12-03T12:00:00Z';
 const result=summarizeLoad([
  {date:'2026-12-03T09:00:00Z',rpe:5,durationSeconds:3600},
  {date:'2026-11-30T09:00:00Z',rpe:5,durationSeconds:3600},
  {date:'2026-11-20T09:00:00Z',rpe:5,durationSeconds:3600},
  {date:'2026-11-06T09:00:00Z',rpe:5,durationSeconds:3600},
  {date:'2026-11-01T09:00:00Z',rpe:10,durationSeconds:3600}
 ],reference);
 assert.equal(result.acuteLoad,600);
 assert.equal(result.total28DayLoad,1200);
 assert.equal(result.chronicWeeklyAverage,200);
 assert.equal(result.acuteToChronicRatio,3);
 assert.equal(result.hasFourWeekHistory,true);
 assert.equal(result.historyDays,28);
 assert.equal(result.weekly.length,4);
});
test('ignores invalid, future and older-than-28-day records',()=>{
 const result=summarizeLoad([
  {date:'2026-12-04T09:00:00Z',rpe:8,durationSeconds:3600},
  {date:'2026-10-01T09:00:00Z',rpe:8,durationSeconds:3600},
  {date:'2026-12-02T09:00:00Z',rpe:12,durationSeconds:3600}
 ],'2026-12-03T12:00:00Z');
 assert.equal(result.acuteLoad,0);
 assert.equal(result.total28DayLoad,0);
 assert.equal(result.acuteToChronicRatio,null);
});
test('rejects invalid reference dates',()=>{
 assert.throws(()=>summarizeLoad([],'not-a-date'),TypeError);
});

test('groups session load by the athlete local calendar day when a timezone is supplied',()=>{
 const result=summarizeLoad([
  {date:'2026-12-03T23:00:00-03:00',rpe:5,durationSeconds:3600},
  {date:'2026-11-27T23:00:00-03:00',rpe:5,durationSeconds:3600},
  {date:'2026-11-26T23:00:00-03:00',rpe:5,durationSeconds:3600}
 ],'2026-12-04T02:00:00Z','America/Fortaleza');
 assert.equal(result.acuteLoad,600);
 assert.equal(result.total28DayLoad,900);
 assert.equal(result.weekly[0].load,600);
 assert.equal(result.weekly[1].load,300);
});
test('rejects an invalid timezone instead of silently shifting dates',()=>{
 assert.throws(()=>summarizeLoad([],'2026-12-03T12:00:00Z','Invalid/Timezone'),TypeError);
});

test('uses the runtime local timezone when no timezone argument is provided',()=>{
 const previous=process.env.TZ;
 try{
  process.env.TZ='America/Fortaleza';
  const sessions=[{date:'2026-12-03T23:00:00-03:00',rpe:5,durationSeconds:3600}];
  const reference='2026-12-04T02:00:00Z';
  const local=summarizeLoad(sessions,reference);
  const explicit=summarizeLoad(sessions,reference,'America/Fortaleza');
  assert.deepEqual(local,explicit);
  assert.equal(local.acuteLoad,300);
 }finally{
  if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous;
 }
});

test('rejects missing or blank effort instead of silently treating it as zero',()=>{
 for(const rpe of [null,undefined,'','   ']){
  assert.throws(()=>calculateSessionLoad({rpe,durationSeconds:3600}),RangeError);
 }
});
test('rejects missing or blank duration',()=>{
 for(const durationSeconds of [null,undefined,'','   ']){
  assert.throws(()=>calculateSessionLoad({rpe:5,durationSeconds}),RangeError);
 }
});
test('rejects non-numeric input types instead of coercing them to numbers',()=>{
 for(const rpe of [true,false,[],{},Symbol('rpe')]){
  assert.throws(()=>calculateSessionLoad({rpe,durationSeconds:3600}),RangeError);
 }
 for(const durationSeconds of [true,false,[],{},Symbol('duration')]){
  assert.throws(()=>calculateSessionLoad({rpe:5,durationSeconds}),RangeError);
 }
});

test('accepts explicit numeric strings from form payloads',()=>{
 const result=calculateSessionLoad({rpe:'7',durationSeconds:'1800'});
 assert.equal(result.load,210);
});

test('keeps date-only session values on their calendar day in the athlete timezone',()=>{
 const result=summarizeLoad([
  {date:'2026-12-03',rpe:5,durationSeconds:3600}
 ],'2026-12-04T02:00:00Z','America/Fortaleza');
 assert.equal(result.acuteLoad,300);
 assert.equal(result.weekly[0].load,300);
});

test('rejects impossible date-only session values',()=>{
 const result=summarizeLoad([
  {date:'2026-02-31',rpe:5,durationSeconds:3600}
 ],'2026-03-10T12:00:00Z','America/Fortaleza');
 assert.equal(result.total28DayLoad,0);
});


test('preserves valid ISO calendar years from 0000 through 0099',()=>{
 for(const [date,reference] of [['0001-01-01','0001-01-02'],['0099-12-30','0099-12-31']]){
  const result=summarizeLoad([{date,rpe:5,durationSeconds:3600}],reference,'UTC');
  assert.equal(result.acuteLoad,300,date);
  assert.equal(result.weekly[0].load,300,date);
 }
});


test('preserves timestamp buckets across ISO years 0099 to 0100',()=>{
 const result=summarizeLoad([
  {date:'0099-12-31T12:00:00Z',rpe:5,durationSeconds:3600}
 ],'0100-01-01T12:00:00Z','UTC');
 assert.equal(result.acuteLoad,300);
 assert.equal(result.total28DayLoad,300);
 assert.equal(result.weekly[0].load,300);
});

test('preserves timestamp buckets across the BCE/CE calendar boundary',()=>{
 const result=summarizeLoad([
  {date:'0000-12-31T12:00:00Z',rpe:5,durationSeconds:3600}
 ],'0001-01-01T12:00:00Z','UTC');
 assert.equal(result.acuteLoad,300);
 assert.equal(result.total28DayLoad,300);
});

test('ignores null and non-object entries in session history',()=>{
 const result=summarizeLoad([
  null,
  undefined,
  'invalid',
  42,
  {date:'2026-12-03T09:00:00Z',rpe:5,durationSeconds:3600}
 ],'2026-12-03T12:00:00Z','UTC');
 assert.equal(result.acuteLoad,300);
 assert.equal(result.total28DayLoad,300);
});

test('treats a malformed top-level session collection as empty',()=>{
 for(const sessions of [null,undefined,{},'invalid',42]){
  const result=summarizeLoad(sessions,'2026-12-03T12:00:00Z','UTC');
  assert.equal(result.acuteLoad,0);
  assert.equal(result.total28DayLoad,0);
  assert.equal(result.acuteToChronicRatio,null);
 }
});

test('rejects impossible calendar dates inside ISO timestamps',()=>{
 const result=summarizeLoad([
  {date:'2026-02-31T09:00:00Z',rpe:5,durationSeconds:3600},
  {date:'2026-13-01T09:00:00Z',rpe:5,durationSeconds:3600},
  {date:'2026-02-28T09:00:00Z',rpe:5,durationSeconds:3600}
 ],'2026-03-10T12:00:00Z','UTC');
 assert.equal(result.total28DayLoad,300);
 assert.equal(result.acuteLoad,0);
});

test('withholds the acute-to-chronic comparison until a full 28-day history exists',()=>{
 const result=summarizeLoad([
  {date:'2026-12-03',rpe:7,durationSeconds:3600},
  {date:'2026-11-20',rpe:5,durationSeconds:3600}
 ],'2026-12-03','UTC');
 assert.equal(result.historyDays,14);
 assert.equal(result.hasFourWeekHistory,false);
 assert.equal(result.acuteToChronicRatio,null);
 assert.equal(result.sessionCount,2);
});
