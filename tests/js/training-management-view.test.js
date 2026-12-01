'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/training-management-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalizeHumanText=value=>String(value??'').trim().replace(/\s+/g,' ');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dependencies={normalizeHumanText,escapeHtml,programCategory:value=>String(value||'').replace(/^\[MODALIDADE:\s*([^\]]+)\].*$/i,'$1')||'Musculação',editIcon:'<svg class="edit"></svg>',trashIcon:'<svg class="trash"></svg>'};
const programByVersion=new Map([['version-1',{id:'program-1',title:'Programa <A>',description:'[MODALIDADE: Força] foco'}]]);
const workouts=[{id:'workout-1',version_id:'version-1',identity_id:'identity-1',title:'Treino <B>'},{id:'workout-2',version_id:'version-1',identity_id:'identity-2',title:'Treino B'},{id:'orphan',version_id:'missing',identity_id:'identity-x',title:'Não deve aparecer'}];

test('training management markup preserves intro, escaped titles and category',()=>{
 const html=view.renderTrainingManagementMarkup(workouts,programByVersion,dependencies);
 assert.ok(html.startsWith('<p class="muted">As alterações são preparadas em uma nova versão.'));
 assert.ok(html.includes('Treino &lt;B&gt;'));
 assert.ok(html.includes('Programa &lt;A&gt; · Força'));
 assert.ok(!html.includes('Não deve aparecer'));
});

test('training management markup preserves delegated edit/delete identities and labels',()=>{
 const html=view.renderTrainingManagementMarkup(workouts,programByVersion,dependencies);
 assert.ok(html.includes('data-edit-training="program-1" data-training-identity="identity-1"'));
 assert.ok(html.includes('data-delete-training="program-1" data-training-identity="identity-1"'));
 assert.ok(html.includes('title="Editar em uma nova versão"'));
 assert.ok(html.includes('aria-label="Remover em uma nova versão"'));
 assert.ok(html.includes('<svg class="edit"></svg>'));
 assert.ok(html.includes('<svg class="trash"></svg>'));
});

test('training management markup escapes delegated IDs and preserves empty state',()=>{
 const unsafe=new Map([['version-1',{id:'<program>',title:'Programa',description:''}]]);
 const html=view.renderTrainingManagementMarkup([{version_id:'version-1',identity_id:'<identity>'}],unsafe,dependencies);
 assert.ok(html.includes('data-edit-training="&lt;program&gt;" data-training-identity="&lt;identity&gt;"'));
 assert.equal(view.renderTrainingManagementMarkup([],programByVersion,dependencies),'<p class="muted">Nenhum treino nos programas vigentes.</p>');
});

test('training management view exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitTrainingManagementView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderTrainingManagementMarkup,'function');
});

test('browser loads and caches training management view before the strength shell',()=>{
 const modulePath='./src/workouts/training-management-view.js?v='+release.build;
 const previousModulePath='./src/workouts/program-management-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+previousModulePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./training-management-view.js'));
 assert.ok(!serviceWorker.includes('./training-management-view.js?v='));
 assert.match(shell,/window\.NexfitTrainingManagementView/);
 assert.match(shell,/renderTrainingManagementMarkup\(workouts,programByVersion,/);
 assert.match(shell,/querySelectorAll\('\[data-edit-training\]'\)/);
});
