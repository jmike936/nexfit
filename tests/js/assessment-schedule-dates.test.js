'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const schedule=require('../../src/measurements/athlete-assessment-schedule-ui.js').NexfitAssessmentScheduleUI;

test('accepts valid calendar dates at the database minimum and across leap years',()=>{
 assert.equal(schedule.isValidCalendarDate('2000-01-01'),true);
 assert.equal(schedule.isValidCalendarDate('2024-02-29'),true);
 assert.equal(schedule.isValidCalendarDate('2026-12-31'),true);
});

test('rejects impossible dates instead of relying on JavaScript date normalization',()=>{
 for(const value of ['2026-02-29','2026-02-31','2026-04-31','2026-13-01','2026-00-10','2026-01-00','2026-01-32','1900-02-29']){
  assert.equal(schedule.isValidCalendarDate(value),false,value);
 }
});

test('enforces the same 2000 lower bound as the database constraint',()=>{
 assert.equal(schedule.isValidCalendarDate('1999-12-31'),false);
 assert.equal(schedule.isValidCalendarDate('2000-02-29'),true);
});

test('rejects malformed and non-string input safely',()=>{
 for(const value of [null,undefined,20261206,'2026-2-06','06/12/2026','2026-12-06T00:00:00','']){
  assert.equal(schedule.isValidCalendarDate(value),false,String(value));
 }
});
