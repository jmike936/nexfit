'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-exercise-picker-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalizeHumanText=value=>String(value??'').trim().replace(/\\s+/g,' ');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const exercises=[
 {name:'Supino <reto>',sets:[{mode:'countdown',target_seconds:90},{mode:'stopwatch'},{mode:'reps',reps:'MR',load_kg:42}],rest_seconds:60},
 {name:'Agachamento & livre',sets:[{mode:'reps',reps:8,load_kg:null}],rest_seconds:0},
 {name:'Remada baixa',sets:[],rest_seconds:45},
 {name:'Prancha',sets:[{mode:'reps',reps:10,load_kg:42}],rest_seconds:30}
];
const progress=[
 {status:'done',done:3,total:3},
 {status:'partial',done:1,total:3},
 {status:'skipped',done:0,total:2},
 {status:'pending',done:0,total:1}
];
const dependencies={
 exerciseProgress:(index,rows,logs,skipped)=>{assert.equal(rows,exercises);assert.equal(logs,sessionLogs);assert.equal(skipped,skippedKeys);return progress[index]},
 formatWorkoutTime:seconds=>seconds===90?'01:30':String(seconds),
 normalizeHumanText,
 escapeHtml
};
const sessionLogs=[];
const skippedKeys=new Set([2]);

test('exercise picker cards preserve status labels, progress, timing and set summaries',()=>{
 const html=view.renderWorkoutExercisePickerCards(exercises,sessionLogs,skippedKeys,dependencies);
 assert.match(html,/1\. Supino &lt;reto&gt;/);
 assert.match(html,/Feito/);
 assert.match(html,/3\/3 séries/);
 assert.ok(html.includes('01:30 alvo / Cronômetro livre / MR'));
 assert.match(html,/42 kg/);
 assert.match(html,/2\. Agachamento &amp; livre/);
 assert.match(html,/1\/3 séries/);
 assert.match(html,/3\. Remada baixa/);
 assert.match(html,/Não executado/);
 assert.match(html,/4\. Prancha/);
 assert.match(html,/Pendente/);
 assert.match(html,/descanso 0 s/);
});

test('exercise picker cards preserve action attributes and status-specific button labels',()=>{
 const html=view.renderWorkoutExercisePickerCards(exercises,sessionLogs,skippedKeys,dependencies);
 assert.doesNotMatch(html,/data-begin-ex="0"/);
 assert.match(html,/data-begin-ex="1">Continuar exercício/);
 assert.match(html,/data-mark-done="1"/);
 assert.match(html,/data-mark-skipped="1"/);
 assert.match(html,/data-begin-ex="2">Continuar exercício/);
 assert.match(html,/data-begin-ex="3">Iniciar exercício/);
});

test('exercise picker renderer escapes names and returns an empty string for no exercises',()=>{
 const html=view.renderWorkoutExercisePickerCards([{name:'<img src=x onerror=alert(1)>',sets:[],rest_seconds:0}],[],new Set(),{
  exerciseProgress:()=>({status:'pending',done:0,total:0}),
  formatWorkoutTime:seconds=>String(seconds),
  normalizeHumanText,
  escapeHtml
 });
 assert.match(html,/&lt;img src=x onerror=alert\(1\)&gt;/);
 assert.doesNotMatch(html,/<img/);
 assert.equal(view.renderWorkoutExercisePickerCards([],[],new Set(),dependencies),'');
});

test('exercise picker view exposes the same frozen API to CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutExercisePickerView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderWorkoutExercisePickerCards,'function');
});

test('browser loads and caches exercise picker view before the strength shell',()=>{
 const modulePath='./src/workouts/workout-exercise-picker-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-exercise-picker-view.js'));
 assert.ok(!serviceWorker.includes('./workout-exercise-picker-view.js?v='));
 assert.match(shell,/window\.NexfitWorkoutExercisePickerView/);
 assert.match(shell,/renderWorkoutExercisePickerCards\(sessionExerciseRows,sessionSetLogs,skippedSetKeys/);
});
