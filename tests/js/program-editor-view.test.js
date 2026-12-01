'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/program-editor-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

test('program editor markup preserves escaped title and supplied fields',()=>{
 const html=view.renderProgramEditorMarkup('Editar <Programa>', '<label for="field">Campo</label><input id="field">',escapeHtml);
 assert.ok(html.includes('<h2>Editar &lt;Programa&gt;</h2>'));
 assert.ok(html.includes('<label for="field">Campo</label><input id="field">'));
});

test('program editor markup preserves close, cancel and save controls',()=>{
 const html=view.renderProgramEditorMarkup('Editar programa','<input>',escapeHtml);
 assert.ok(html.includes('id="editorClose"'));
 assert.ok(html.includes('id="programEditorForm"'));
 assert.ok(html.includes('id="editorCancel"'));
 assert.ok(html.includes('id="editorSave"'));
 assert.ok(html.includes('type="submit" class="primary"'));
 assert.ok(html.includes('Cancelar'));
 assert.ok(html.includes('Salvar alterações'));
});

test('program editor view exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitProgramEditorView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderProgramEditorMarkup,'function');
});

test('browser loads and caches program editor view before the strength shell',()=>{
 const modulePath='./src/workouts/program-editor-view.js?v='+release.build;
 const previousModulePath='./src/workouts/training-management-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+previousModulePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./program-editor-view.js'));
 assert.ok(!serviceWorker.includes('./program-editor-view.js?v='));
 assert.match(shell,/window\.NexfitProgramEditorView/);
 assert.match(shell,/renderProgramEditorMarkup\(title,fields,esc\)/);
 assert.match(shell,/programEditorForm/);
});
