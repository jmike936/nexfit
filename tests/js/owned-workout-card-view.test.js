'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/owned-workout-card-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalizeHumanText=value=>String(value??'').trim().replace(/\s+/g,' ');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dependencies={normalizeHumanText,escapeHtml};
const data={program:{id:'program-1',title:'Programa <A>',current_version_id:'version-1'},workout:{id:'workout-1',title:'Treino <B>',description:'Foco & força'},exercises:[{},{}],thumbnail:'https://cdn.example/thumb?a=1&b=2',category:'Força',lastDate:'2026-11-30'};

test('owned workout card preserves image, escaped titles, description and exercise count',()=>{
 const html=view.renderOwnedWorkoutCardMarkup(data,dependencies);
 assert.ok(html.includes('src="https://cdn.example/thumb?a=1&amp;b=2"'));
 assert.ok(html.includes('Treino &lt;B&gt;'));
 assert.ok(html.includes('Programa &lt;A&gt; · Foco &amp; força · 2 exercícios'));
 assert.ok(html.includes('loading="lazy"'));
 assert.ok(html.includes('data-training-card'));
});

test('owned workout card preserves last execution label and delegated start attributes',()=>{
 const html=view.renderOwnedWorkoutCardMarkup(data,dependencies);
 assert.ok(html.includes('Última execução registrada'));
 assert.ok(html.includes('2026-11-30'));
 assert.ok(html.includes('data-start-training="program-1"'));
 assert.ok(html.includes('data-version="version-1"'));
 assert.ok(html.includes('data-workout="workout-1"'));
 assert.ok(html.includes('aria-label="Registrar atividade"'));
});

test('owned workout card preserves placeholder and omits last execution when absent',()=>{
 const html=view.renderOwnedWorkoutCardMarkup({...data,thumbnail:'',lastDate:null,exercises:[{}]},dependencies);
 assert.ok(html.includes('training-card-placeholder'));
 assert.ok(html.includes('1 exercício'));
 assert.ok(!html.includes('Última execução registrada'));
});

test('owned workout card exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitOwnedWorkoutCardView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderOwnedWorkoutCardMarkup,'function');
});

test('browser loads and caches owned workout card view before the strength shell',()=>{
 const modulePath='./src/workouts/owned-workout-card-view.js?v='+release.build;
 const offlinePath='./src/workouts/workout-offline-card-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+offlinePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./owned-workout-card-view.js'));
 assert.ok(!serviceWorker.includes('./owned-workout-card-view.js?v='));
 assert.match(shell,/window\.NexfitOwnedWorkoutCardView/);
 assert.match(shell,/renderOwnedWorkoutCardMarkup\(\{program:p,workout,exercises/);
 assert.match(shell,/querySelectorAll\('\[data-start-training\]'\)/);
});
