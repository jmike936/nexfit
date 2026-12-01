'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-program-selector-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dependencies={escapeHtml,programCategory:value=>String(value||'').replace(/^\[MODALIDADE:\s*([^\]]+)\].*$/i,'$1')||'Musculação',normalizeHumanText:value=>String(value??'').trim().replace(/\s+/g,' ')};
const programs=[{id:'program-1',title:'Hipertrofia <A>',description:'[MODALIDADE: Força] bloco 1'},{id:'program-2',title:'Corrida',description:'[MODALIDADE: Corrida]'}];

test('program selector preserves placeholder, category and normalized title',()=>{
 const html=view.renderWorkoutProgramSelectorOptions(programs,dependencies);
 assert.ok(html.startsWith('<option value="">Selecione um programa</option>'));
 assert.ok(html.includes('Força · Hipertrofia &lt;A&gt;'));
 assert.ok(html.includes('Corrida · Corrida'));
});

test('program selector escapes option values and handles an empty list',()=>{
 const html=view.renderWorkoutProgramSelectorOptions([{id:'<unsafe>',title:'Treino',description:''}],dependencies);
 assert.ok(html.includes('value="&lt;unsafe&gt;"'));
 assert.equal(view.renderWorkoutProgramSelectorOptions([],dependencies),'<option value="">Selecione um programa</option>');
});

test('program selector view exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitProgramSelectorView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderWorkoutProgramSelectorOptions,'function');
});

test('browser loads and caches program selector view before the strength shell',()=>{
 const modulePath='./src/workouts/workout-program-selector-view.js?v='+release.build;
 const previousModulePath='./src/workouts/program-editor-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+previousModulePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-program-selector-view.js'));
 assert.ok(!serviceWorker.includes('./workout-program-selector-view.js?v='));
 assert.match(shell,/window\.NexfitProgramSelectorView/);
 assert.match(shell,/renderWorkoutProgramSelectorOptions\(active,/);
 assert.match(shell,/canManageProgramLocally\(p\)&&p\.status==='active'/);
});
