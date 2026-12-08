'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-dialog-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

test('dialog markup preserves accessible structure and default confirmation actions',()=>{
 const html=view.renderWorkoutDialogMarkup({title:'Confirmar ação',message:'Deseja continuar?'},escapeHtml);
 assert.match(html,/<section class="workout-dialog" role="dialog" aria-modal="true"/);
 assert.match(html,/aria-labelledby="workoutDialogTitle"/);
 assert.match(html,/aria-describedby="workoutDialogMessage"/);
 assert.match(html,/workout-dialog-mark ">✓<\/div>/);
 assert.match(html,/Confirmar/);
 assert.match(html,/Cancelar/);
 assert.doesNotMatch(html,/workoutDialogInput/);
});

test('dialog markup escapes content and preserves danger presentation',()=>{
 const html=view.renderWorkoutDialogMarkup({title:'<Excluir>',message:'A&B',confirmLabel:'<Sim>',cancelLabel:'Não',danger:true},escapeHtml);
 assert.match(html,/workout-dialog-mark danger">!<\/div>/);
 assert.match(html,/&lt;Excluir&gt;/);
 assert.match(html,/A&amp;B/);
 assert.match(html,/&lt;Sim&gt;/);
 assert.doesNotMatch(html,/<Excluir>/);
});

test('text dialog input keeps maxlength, autocomplete and escaped attributes',()=>{
 const html=view.renderWorkoutDialogMarkup({title:'Nota',message:'Informe',input:{type:'text',label:'Resumo <curto>',maxLength:180,placeholder:'<Exemplo>',value:'A&B'}},escapeHtml);
 assert.match(html,/type="text" maxlength="180" autocomplete="off"/);
 assert.match(html,/placeholder="&lt;Exemplo&gt;"/);
 assert.match(html,/value="A&amp;B"/);
 assert.match(html,/Resumo &lt;curto&gt;/);
});

test('numeric dialog input keeps min, step and decimal input mode',()=>{
 const html=view.renderWorkoutDialogMarkup({title:'Carga',message:'Informe',input:{type:'number',label:'Peso',min:0,step:0.5,placeholder:'kg'}},escapeHtml);
 assert.match(html,/type="number" min="0" step="0\.5" inputmode="decimal"/);
 assert.match(html,/placeholder="kg"/);
});

test('numeric dialog confirmation determines its input type in the dialog scope',()=>{
 assert.match(shell,/function showWorkoutDialog\([\s\S]*?const inputType=input\?\.type==='text'\?'text':'number';[\s\S]*?if\(inputType==='number'/);
 assert.match(shell,/if\(inputType==='text'&&!value&&!input\.allowEmpty\)/);
});

test('dialog view API is frozen and shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutDialogView,view);
 assert.equal(Object.isFrozen(view),true);
});

test('browser loads dialog view before musculacao and caches the versioned asset',()=>{
 const modulePath='./src/workouts/workout-dialog-view.js?v='+release.build;
 const completionPath='./src/workouts/workout-completion-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+completionPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-dialog-view.js'));
 assert.ok(!serviceWorker.includes('./workout-dialog-view.js?v='));
 assert.match(shell,/window\.NexfitWorkoutDialogView/);
 assert.match(shell,/renderWorkoutDialogMarkup\(\{title,message,confirmLabel,cancelLabel,danger,input\},esc\)/);
});
