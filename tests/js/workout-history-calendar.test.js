'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

test('calendar history can load an activity missing from the preloaded list with owner scoping',()=>{
 const source=fs.readFileSync('src/workouts/workout-history.js','utf8');
 const start=source.indexOf('async function show(id,editing=false)');
 const end=source.indexOf(" const m=modal();",start);
 assert.ok(start>=0&&end>start);
 const show=source.slice(start,end);
 assert.match(show,/from\('activities'\)\.select\('id,user_id,sport,activity_date,duration_minutes,distance_km,notes,created_at'\)/);
 assert.match(show,/\.eq\('id',String\(id\)\)\.eq\('user_id',userId\)\.maybeSingle\(\)/);
 assert.match(show,/if\(!isCurrent\(\)\)return/);
 assert.match(show,/String\(activity\.user_id\|\|userId\)!==String\(userId\)/);
 assert.match(show,/date:activity\.date\|\|activity\.activity_date/);
 assert.match(show,/duration:activity\.duration\?\?activity\.duration_minutes/);
 assert.match(show,/activeActivity=normalizedActivity;activeSession=null/);
});
