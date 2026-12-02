'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-subworkout-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalizeHumanText=value=>String(value??'').trim().replace(/\s+/g,' ');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const formatWorkoutTime=seconds=>String(Math.floor((Number(seconds)||0)/60)).padStart(2,'0')+':'+String((Number(seconds)||0)%60).padStart(2,'0');
const editIcon='<svg data-icon="edit"></svg>',trashIcon='<svg data-icon="trash"></svg>';
const dependencies={normalizeHumanText,escapeHtml,formatWorkoutTime,editIcon,trashIcon};
const workout={id:'sub-1',title:'Treino <A>',description:'Força & controle',identity_id:'stable-sub'};
const exercises=[
 {id:'ex-1',name:'Supino <reto>',identity_id:'stable-ex',rest_seconds:90,sets:[{mode:'countdown',target_seconds:60},{mode:'stopwatch'},{mode:'reps',reps:8,load_kg:25}]},
 {id:'ex-2',name:'Agachamento',identity_id:'stable-ex-2',rest_seconds:0,sets:[{mode:'reps',reps:'MR',load_kg:null}]}
];

test('subworkout view preserves title, description, count and escaped exercise names',()=>{
 const html=view.renderWorkoutSubworkoutMarkup(workout,2,exercises,dependencies);
 assert.ok(html.includes('Treino &lt;A&gt;'));
 assert.ok(html.includes('Força &amp; controle'));
 assert.ok(html.includes('2 treinos registrados'));
 assert.ok(html.includes('1. Supino &lt;reto&gt;'));
 assert.ok(html.includes('2. Agachamento'));
});

test('subworkout view preserves exercise set summaries and rest periods',()=>{
 const html=view.renderWorkoutSubworkoutMarkup(workout,1,exercises,dependencies);
 assert.ok(html.includes('1 treino registrado'));
 assert.ok(html.includes('01:00 alvo / Cronômetro livre / 8 reps · 25 kg'));
 assert.ok(html.includes('MR'));
 assert.ok(html.includes('descanso 90s'));
 assert.ok(html.includes('descanso 0s'));
});

test('subworkout view preserves delegated action attributes and icon markup',()=>{
 const html=view.renderWorkoutSubworkoutMarkup(workout,0,exercises,dependencies);
 assert.ok(html.includes('data-edit-sub="sub-1"'));
 assert.ok(html.includes('data-delete-sub="sub-1"'));
 assert.ok(html.includes('data-edit-ex="ex-1"'));
 assert.ok(html.includes('data-delete-ex="ex-1"'));
 assert.ok(html.includes('data-add-ex="sub-1"'));
 assert.ok(html.includes('data-start="sub-1"'));
 assert.ok(html.includes('data-workout-identity="stable-sub"'));
 assert.ok(html.includes('data-exercise-identity="stable-ex"'));
 assert.ok(html.includes('data-icon="edit"'));
 assert.ok(html.includes('data-icon="trash"'));
});

test('read-only subworkout view hides all edit actions but preserves start',()=>{
 const html=view.renderWorkoutSubworkoutMarkup(workout,2,exercises,{...dependencies,readOnly:true});
 for(const attribute of ['data-edit-sub','data-delete-sub','data-edit-ex','data-delete-ex','data-add-ex'])assert.ok(!html.includes(attribute));
 assert.ok(html.includes('data-start="sub-1"'));
 assert.ok(html.includes('Treino &lt;A&gt;'));
});

test('subworkout view exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutSubworkoutView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderWorkoutSubworkoutMarkup,'function');
});

test('browser shell passes read-only state into assigned workout cards',()=>{
 assert.match(shell,/renderWorkoutSubworkoutMarkup\(s,total,exercises,\{normalizeHumanText,escapeHtml:esc,formatWorkoutTime,editIcon,trashIcon,readOnly\}\)/);
});

test('browser loads and caches subworkout view before the strength shell',()=>{
 const modulePath='./src/workouts/workout-subworkout-view.js?v='+release.build;
 const executionPath='./src/workouts/workout-execution-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+executionPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-subworkout-view.js'));
 assert.ok(!serviceWorker.includes('./workout-subworkout-view.js?v='));
 assert.match(shell,/window\.NexfitWorkoutSubworkoutView/);
 assert.match(shell,/renderWorkoutSubworkoutMarkup\(s,total,exercises/);
});
