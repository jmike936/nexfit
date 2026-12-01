'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-activity-session-index.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('activity session index extracts case-insensitive session markers and ISO date prefixes',()=>{
 const result=view.buildActivityDateBySession([
  {notes:'Session [NEXFIT_SESSION:ABCDEF12-3456] finished',activity_date:'2026-11-30T23:45:00Z'},
  {notes:'[nexfit_session:1234abcd]',activity_date:'2026-12-01'}
 ]);
 assert.deepEqual([...result.entries()],[['ABCDEF12-3456','2026-11-30'],['1234abcd','2026-12-01']]);
});

test('activity session index ignores missing markers and malformed date formats',()=>{
 const result=view.buildActivityDateBySession([
  {notes:'No session id',activity_date:'2026-11-30'},
  {notes:'[NEXFIT_SESSION:abcdef]',activity_date:'not-a-date'},
  {notes:'[NEXFIT_SESSION:123456]',activity_date:'2026-1-01'},
  {notes:'[NEXFIT_SESSION:654321]',activity_date:''}
 ]);
 assert.equal(result.size,0);
});

test('activity session index preserves Map last-write behavior for duplicate session IDs',()=>{
 const result=view.buildActivityDateBySession([
  {notes:'[NEXFIT_SESSION:abcdef]',activity_date:'2026-11-29'},
  {notes:'[NEXFIT_SESSION:abcdef]',activity_date:'2026-11-30'}
 ]);
 assert.deepEqual([...result.entries()],[['abcdef','2026-11-30']]);
 assert.equal(view.buildActivityDateBySession(null).size,0);
});

test('activity session index exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutActivitySessionIndex,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.buildActivityDateBySession,'function');
});

test('browser loads and caches activity session index before the strength shell',()=>{
 const modulePath='./src/workouts/workout-activity-session-index.js?v='+release.build;
 const previousModulePath='./src/workouts/workout-list-sorting.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+previousModulePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-activity-session-index.js'));
 assert.ok(!serviceWorker.includes('./workout-activity-session-index.js?v='));
 assert.match(shell,/window\.NexfitWorkoutActivitySessionIndex/);
 assert.match(shell,/buildActivityDateBySession\(activitiesQ\.data\|\|\[\]\)/);
});
