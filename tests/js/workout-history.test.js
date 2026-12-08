'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const history=fs.readFileSync('src/workouts/workout-history.js','utf8');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('history session lookup selects only the fields needed for matching and display',()=>{
 assert.match(history,/select\('id,athlete_id,program_id,subworkout_id,started_at,finished_at,session_rpe'\)/);
 assert.doesNotMatch(history,/training_sessions'\)\.select\('\*'\)/);
});

test('history details fetch only exercise and set-log fields used by the view',()=>{
 assert.match(history,/training_exercises'\)\.select\('id,name,sets,rest_seconds,position'\)/);
 assert.match(history,/training_set_logs'\)\.select\('exercise_id,set_number,reps_completed,load_kg,duration_seconds,rpe,rir,velocity_reps,velocity_source'\)/);
});

test('history matches set logs through a prebuilt map instead of scanning all logs for each set',()=>{
 assert.match(history,/const logBySet=new Map/);
 assert.match(history,/logBySet\.get\(String\(e\.id\)\+'_'\+no\)/);
 assert.doesNotMatch(history,/\(logs\.data\|\|\[\]\)\.find\(/);
});

test('history fallback avoids empty IN queries',()=>{
 assert.match(history,/programIds\.length\?dbx\.from\('training_programs'\)/);
 assert.match(history,/subIds\.length\?dbx\.from\('training_subworkouts'\)/);
});


test('history displays and edits optional RPE/RIR values per set',()=>{
 assert.match(history,/log\.rpe!=null\?' · RPE '/);
 assert.match(history,/log\.rir!=null\?' · RIR '/);
 assert.match(history,/data-wh-effort-type=/);
 assert.match(history,/data-wh-effort-value=/);
 assert.match(history,/effortValues=\{rpe:/);
});

test('history details use the requested per-set table columns',()=>{
 assert.ok(history.includes('>Exercício</th>'));
 assert.ok(history.includes('>Repetições</th>'));
 assert.ok(history.includes('>Carga</th>'));
 assert.ok(history.includes("if(!editing)return '<tr><td><strong>'+esc(normalizeHumanText(e.name))"));
});

test('history interface remains after the strength app and is available offline from src',()=>{
 const previousLoadsPath='./src/workouts/workout-history-previous-loads.js?v='+release.build;
 const modulePath='./src/workouts/workout-history.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+previousLoadsPath+'"'));
 assert.ok(index.indexOf('src="'+previousLoadsPath+'"')>index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(serviceWorker.includes(previousLoadsPath));
 assert.doesNotMatch(index,/src="\.\/workout-history\.js/);
 assert.doesNotMatch(serviceWorker,/\.\/workout-history\.js\?v=/);
 assert.match(history,/window\.__nexfitWorkoutHistory/);
 assert.match(history,/window\.resetWorkoutHistoryUserState=function/);
});


test('history offers a previous completed session comparison scoped to the athlete and same workout',()=>{
 assert.match(history,/data-wh-previous-load=/);
 assert.match(history,/data-wh-previous-result=/);
 assert.match(history,/\.eq\('athlete_id',userId\)\.eq\('subworkout_id',session\.subworkout_id\)\.eq\('status','completed'\)/);
 assert.match(history,/\.lt\('started_at',session\.started_at\)/);
 assert.match(history,/NexfitWorkoutHistoryPreviousLoads/);
 assert.match(history,/Diferença de carga só aparece quando os dois registros possuem carga válida/);
});

test('history fetches and displays per-repetition VBT summary and source',()=>{
 assert.match(history,/velocity_reps,velocity_source/);
 assert.match(history,/velocitySummaryMarkup\(log\)/);
 assert.match(history,/VBT · média/);
 assert.match(history,/perda '\+fmt\(loss\)/);
});


test('history loads the VBT profile engine before workout history and offers in-range load estimation',()=>{
 const corePath='./src/measurements/vbt-core.js?v='+release.build;
 assert.ok(index.includes('src="'+corePath+'"'));
 assert.ok(index.indexOf('src="'+corePath+'"')<index.indexOf('src="./src/workouts/workout-history.js?v='+release.build+'"'));
 assert.ok(serviceWorker.includes(corePath));
 assert.match(history,/fitLoadVelocityProfile\(observations\)/);
 assert.match(history,/estimateLoadAtVelocity\(profile,value\)/);
 assert.match(history,/Não será feita extrapolação/);
});


test('history renders an accessible per-repetition velocity bar chart with stable rep order',()=>{
 assert.match(history,/Velocidade por repetição · m\/s/);
 assert.match(history,/aria-label="Velocidade média por repetição em metros por segundo"/);
 assert.match(history,/sort\(\(a,b\)=>\(Number\(a\.rep_number\)\|\|0\)-\(Number\(b\.rep_number\)\|\|0\)\)/);
 assert.match(history,/width\.toFixed\(1\)/);
});


test('history calculates internal session load only from valid session RPE and duration and limits edits to the athlete',()=>{
 assert.match(history,/sessionLoadCore\.calculateSessionLoad\(\{rpe:current\.session_rpe,durationSeconds:sessionDurationSeconds\}\)/);
 assert.match(history,/Date\.parse\(session\.finished_at\)-Date\.parse\(session\.started_at\)/);
 assert.doesNotMatch(history,/Number\(session\.session_rpe\)\*Number\(activity\.duration\)/);
 assert.match(history,/Carga interna estimada:/);
 assert.match(history,/sRPE × duração registrada da sessão/);
 assert.match(history,/id="whSessionLoad"/);
 assert.match(history,/loadHost\.innerHTML=sessionRpeLoadMarkup\(activeSession\)/);
 assert.match(history,/session\.athlete_id===userId/);
 assert.match(history,/update\(\{session_rpe:value===''\?null:Number\(value\)\}\)/);
});
