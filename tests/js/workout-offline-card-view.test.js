'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-offline-card-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalizeHumanText=value=>String(value??'').trim().replace(/\s+/g,' ');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dependencies={normalizeHumanText,escapeHtml};
const snapshot={subworkout:{id:'offline-1',title:'Treino <A>'},program:{title:'Programa & força'},exercises:[{id:1},{id:2},{id:3}]};

test('offline workout card preserves title, program, exercise count and delegated start ID',()=>{
 const html=view.renderOfflineWorkoutCardMarkup(snapshot,dependencies);
 assert.ok(html.includes('data-offline-workout="offline-1"'));
 assert.ok(html.includes('Treino &lt;A&gt;'));
 assert.ok(html.includes('Programa &amp; força'));
 assert.ok(html.includes('3 exercícios'));
 assert.ok(html.includes('training-card-placeholder">↻'));
 assert.ok(html.includes('training-chevron">›'));
});

test('offline workout card escapes dynamic IDs and uses existing fallback labels',()=>{
 const html=view.renderOfflineWorkoutCardMarkup({subworkout:{id:'x" onclick="bad',title:''},program:{title:''},exercises:[]},dependencies);
 assert.ok(html.includes('data-offline-workout="x&quot; onclick=&quot;bad"'));
 assert.ok(html.includes('>Treino</strong>'));
 assert.ok(html.includes('>Programa · 0 exercícios</small>'));
});

test('offline workout card exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutOfflineCardView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderOfflineWorkoutCardMarkup,'function');
});

test('browser loads and caches offline workout card view before the strength shell',()=>{
 const modulePath='./src/workouts/workout-offline-card-view.js?v='+release.build;
 const publicProgramPath='./src/workouts/public-program-card-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+publicProgramPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-offline-card-view.js'));
 assert.ok(!serviceWorker.includes('./workout-offline-card-view.js?v='));
 assert.match(shell,/window\.NexfitWorkoutOfflineCardView/);
 assert.match(shell,/renderOfflineWorkoutCardMarkup\(x,/);
});
