'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/program-management-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalizeHumanText=value=>String(value??'').trim().replace(/\s+/g,' ');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dependencies={normalizeHumanText,escapeHtml,programCategory:value=>String(value||'').replace(/^\[MODALIDADE:\s*([^\]]+)\].*$/i,'$1')||'Musculação',editIcon:'<svg class="edit"></svg>',trashIcon:'<svg class="trash"></svg>',isAssignedProgramSource:()=>false};
const programs=[{id:'program-1',title:'Programa <A>',description:'[MODALIDADE: Força] foco',is_public:true},{id:'program-2',title:'Programa B',description:'[MODALIDADE: Corrida]',is_public:false}];

test('program management markup preserves escaped titles, category and visibility',()=>{
 const html=view.renderProgramManagementMarkup(programs,dependencies);
 assert.ok(html.includes('Programa &lt;A&gt;'));
 assert.ok(html.includes('Força · Público'));
 assert.ok(html.includes('Corrida · Privado'));
});

test('program management markup preserves all delegated action attributes and labels',()=>{
 const html=view.renderProgramManagementMarkup(programs,dependencies);
 for(const attribute of ['data-manage-program','data-toggle-public','data-edit-program','data-archive-program'])assert.ok(html.includes(attribute+'="program-1"'));
 assert.ok(html.includes('Treinos e exercícios'));
 assert.ok(html.includes('Tornar privado'));
 assert.ok(html.includes('Tornar público'));
 assert.ok(html.includes('aria-label="Editar programa"'));
 assert.ok(html.includes('aria-label="Excluir programa"'));
 assert.ok(html.includes('<svg class="edit"></svg>'));
 assert.ok(html.includes('<svg class="trash"></svg>'));
});

test('assigned program source exposes only the personal-copy action',()=>{
 const html=view.renderProgramManagementMarkup([{id:'assigned-1',title:'Programa recebido',description:'[MODALIDADE: Força]',is_public:false}],{...dependencies,isAssignedProgramSource:()=>true});
 assert.ok(html.includes('Programa recebido do profissional · Original preservado'));
 assert.ok(html.includes('data-fork-program="assigned-1"'));
 assert.ok(html.includes('Criar cópia pessoal'));
 assert.ok(html.includes('data-manage-program="assigned-1"'));
 assert.ok(html.includes('Ver programa'));
 for(const attribute of ['data-toggle-public','data-edit-program','data-archive-program'])assert.ok(!html.includes(attribute+'="assigned-1"'));
});

test('program management markup escapes IDs and shows the empty state',()=>{
 const html=view.renderProgramManagementMarkup([{...programs[0],id:'<unsafe>'}],dependencies);
 assert.ok(html.includes('data-manage-program="&lt;unsafe&gt;"'));
 assert.equal(view.renderProgramManagementMarkup([],dependencies),'<p class="muted">Nenhum programa vigente.</p>');
});

test('program management view exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitProgramManagementView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderProgramManagementMarkup,'function');
});

test('browser loads and caches program management view before the strength shell',()=>{
 const modulePath='./src/workouts/program-management-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./program-management-view.js'));
 assert.ok(!serviceWorker.includes('./program-management-view.js?v='));
 assert.match(shell,/window\.NexfitProgramManagementView/);
 assert.match(shell,/renderProgramManagementMarkup\(active,/);
 assert.match(shell,/querySelectorAll\('\[data-manage-program\]'\)/);
 assert.match(shell,/querySelectorAll\('\[data-fork-program\]'\)/);
 assert.match(shell,/copyAssignedProgram\(/);
});
