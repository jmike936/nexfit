'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/exercises/exercise-catalog-options.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const dependencies={
 normalizeHumanText:value=>String(value??'').trim().replace(/\s+/g,' '),
 escapeHtml:value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))
};

test('catalog options groups categories and sorts categories and exercises in pt-BR order',()=>{
 const html=view.renderExerciseCatalogOptions([
  {id:'2',name:'Supino reto',category:'Peito'},
  {id:'1',name:'Agachamento',category:'Peito'},
  {id:'3',name:'Remada',category:'Costas'}
 ],'',dependencies);
 assert.ok(html.indexOf('<optgroup label="Costas">')<html.indexOf('<optgroup label="Peito">'));
 assert.ok(html.indexOf('Agachamento')<html.indexOf('Supino reto'));
});

test('catalog options preserve selected exercise and initial empty option',()=>{
 const html=view.renderExerciseCatalogOptions([
  {id:'a',name:'Supino',category:'Peito'},
  {id:'b',name:'Remada',category:'Costas'}
 ],'a',dependencies);
 assert.ok(html.startsWith('<option value="">Selecione um exercício…</option>'));
 assert.match(html,/<option value="a" selected>Supino<\/option>/);
 assert.doesNotMatch(html,/<option value="b" selected>/);
});

test('catalog options escape category, exercise labels and option identifiers',()=>{
 const html=view.renderExerciseCatalogOptions([
  {id:'x" onclick="alert(1)',name:'Supino <forte> & seguro',category:'<Peito>'}
 ],'',dependencies);
 assert.match(html,/optgroup label="&lt;Peito&gt;"/);
 assert.match(html,/value="x&quot; onclick=&quot;alert\(1\)"/);
 assert.match(html,/Supino &lt;forte&gt; &amp; seguro/);
 assert.doesNotMatch(html,/<Peito>/);
});

test('catalog options handle missing categories and empty input',()=>{
 const html=view.renderExerciseCatalogOptions([{id:'1',name:'Prancha'}],'',dependencies);
 assert.match(html,/<optgroup label="Outros">/);
 assert.equal(view.renderExerciseCatalogOptions([], '', dependencies),'<option value="">Selecione um exercício…</option>');
 assert.equal(view.renderExerciseCatalogOptions(null, '', dependencies),'<option value="">Selecione um exercício…</option>');
});

test('exercise catalog options API is frozen and shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitExerciseCatalogOptions,view);
 assert.equal(Object.isFrozen(view),true);
});

test('browser loads catalog options before musculacao and caches the versioned asset',()=>{
 const modulePath='./src/exercises/exercise-catalog-options.js?v='+release.build;
 const accessPath='./src/workouts/workout-program-access.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+accessPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./exercise-catalog-options.js'));
 assert.ok(!serviceWorker.includes('./exercise-catalog-options.js?v='));
 assert.match(shell,/window\.NexfitExerciseCatalogOptions/);
 assert.match(shell,/function exerciseCatalogOptions\(items,selectedId=''\)\{return renderExerciseCatalogOptions\(items,selectedId,\{normalizeHumanText,escapeHtml:esc\}\)\}/);
});
