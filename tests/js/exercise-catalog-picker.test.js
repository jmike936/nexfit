'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const picker=require('../../src/exercises/exercise-catalog-picker.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dependencies={exerciseSearchKey:normalize,normalizeHumanText:value=>String(value??'').trim().replace(/\s+/g,' '),escapeHtml};
const catalog=[
 {id:'supino',name:'Supino reto',category:'Peito',taxonomy_groups:['Peito'],taxonomy_modalities:['Força'],taxonomy_equipment:['Barra'],taxonomy_patterns:['Empurrar'],primary_muscles:['Peitoral'],secondary_muscles:['Tríceps']},
 {id:'crucifixo',name:'Crucifixo',category:'Peito',taxonomy_groups:['Peito'],taxonomy_modalities:['Força'],taxonomy_equipment:['Halteres'],taxonomy_patterns:['Empurrar'],primary_muscles:['Peitoral'],secondary_muscles:['Ombro']},
 {id:'agachamento',name:'Agachamento',category:'Pernas',taxonomy_groups:[{name:'Pernas'}],taxonomy_modalities:['Força'],taxonomy_equipment:['Barra'],taxonomy_patterns:['Agachar'],primary_muscles:['Quadríceps'],secondary_muscles:['Glúteos']},
 {id:'remada',name:'Remada baixa',category:'Costas',taxonomy_groups:[],taxonomy_modalities:['Força'],taxonomy_equipment:['Cabo'],taxonomy_patterns:['Puxar'],primary_muscles:['Dorsal'],secondary_muscles:['Bíceps']}
];

test('filter values collect unique strings and object names and sort in Portuguese',()=>{
 const values=picker.collectExerciseFilterValues([
  {taxonomy_groups:['Peito',{name:'Costas'},'Peito',null]},
  {taxonomy_groups:[{name:'Ombro'},'Costas','']}
 ],'taxonomy_groups');
 assert.deepEqual(values,['Costas','Ombro','Peito']);
});

test('catalog picker groups categories and sorts exercises within each group',()=>{
 const html=picker.renderExerciseCatalogPicker(catalog,'',{},dependencies);
 assert.ok(html.indexOf('Costas')<html.indexOf('Pernas'));
 assert.ok(html.indexOf('Peito')<html.indexOf('Pernas'));
 assert.ok(html.indexOf('Crucifixo')<html.indexOf('Supino reto'));
 assert.match(html,/data-catalog-pick="supino"/);
 assert.match(html,/data-catalog-pick="agachamento"/);
});

test('catalog picker applies search and all taxonomy filters',()=>{
 const html=picker.renderExerciseCatalogPicker(catalog,'triceps',{group:'Peito',modality:'Força',equipment:'Barra',pattern:'Empurrar'},dependencies);
 assert.match(html,/Supino reto/);
 assert.doesNotMatch(html,/Agachamento|Remada baixa/);
 const groupFallback=picker.renderExerciseCatalogPicker(catalog,'',{group:'Costas'},dependencies);
 assert.match(groupFallback,/Remada baixa/);
 assert.doesNotMatch(groupFallback,/Supino reto|Agachamento/);
});

test('catalog picker escapes category, exercise name and ID in generated markup',()=>{
 const html=picker.renderExerciseCatalogPicker([
  {id:'x" onclick="alert(1)',name:'Supino <forte> & seguro',category:'<Peito>',taxonomy_groups:[]}
 ],'',{},dependencies);
 assert.match(html,/&lt;Peito&gt;/);
 assert.match(html,/data-catalog-pick="x&quot; onclick=&quot;alert\(1\)"/);
 assert.match(html,/Supino &lt;forte&gt; &amp; seguro/);
 assert.doesNotMatch(html,/<Peito>/);
});

test('catalog picker returns the existing empty-results message',()=>{
 assert.equal(picker.renderExerciseCatalogPicker([], '', {}, dependencies),'<p class="muted" style="padding:8px">Nenhum exercício encontrado.</p>');
});

test('catalog picker API is frozen and shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitExerciseCatalogPicker,picker);
 assert.equal(Object.isFrozen(picker),true);
});

test('browser loads catalog picker before musculacao and caches the versioned asset',()=>{
 const modulePath='./src/exercises/exercise-catalog-picker.js?v='+release.build;
 const fieldsPath='./src/workouts/workout-form-fields.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+fieldsPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./exercise-catalog-picker.js'));
 assert.ok(!serviceWorker.includes('./exercise-catalog-picker.js?v='));
 assert.match(shell,/window\.NexfitExerciseCatalogPicker/);
 assert.match(shell,/collectExerciseFilterValues\(catalog,field\)/);
 assert.match(shell,/renderExerciseCatalogPicker\(catalog,query,filters,\{exerciseSearchKey,normalizeHumanText,escapeHtml:esc\}\)/);
});


test('edit catalog picker preserves object-valued taxonomy filters and its dedicated selection attribute',()=>{
 const editCatalog=[
  {id:'supino-edit',name:'Supino <reto>',category:'Peito',taxonomy_groups:[{name:'Peito'}],taxonomy_modalities:[{name:'Força'}],taxonomy_equipment:[{name:'Barra'}],taxonomy_patterns:[{name:'Empurrar'}],primary_muscles:['Peitoral'],secondary_muscles:['Tríceps']},
  {id:'remada-edit',name:'Remada baixa',category:'Costas',taxonomy_groups:[],taxonomy_modalities:['Força'],taxonomy_equipment:['Cabo'],taxonomy_patterns:['Puxar'],primary_muscles:['Dorsal'],secondary_muscles:['Bíceps']}
 ];
 const html=picker.renderEditExerciseCatalogPicker(editCatalog,'triceps',{group:'Peito',modality:'Força',equipment:'Barra',pattern:'Empurrar'},dependencies);
 assert.match(html,/data-edit-catalog-pick="supino-edit"/);
 assert.match(html,/Supino &lt;reto&gt;/);
 assert.doesNotMatch(html,/Remada baixa/);
 const fallback=picker.renderEditExerciseCatalogPicker(editCatalog,'',{group:'Costas'},dependencies);
 assert.match(fallback,/data-edit-catalog-pick="remada-edit"/);
 assert.doesNotMatch(fallback,/Supino/);
});

test('edit catalog picker preserves category, ID and name escaping and empty-results copy',()=>{
 const html=picker.renderEditExerciseCatalogPicker([
  {id:'x" onclick="alert(1)',name:'Exercício <forte>',category:'<Peito>',taxonomy_groups:[],taxonomy_modalities:[],taxonomy_equipment:[],taxonomy_patterns:[]}
 ],'',{},dependencies);
 assert.match(html,/&lt;Peito&gt;/);
 assert.match(html,/data-edit-catalog-pick="x&quot; onclick=&quot;alert\(1\)"/);
 assert.match(html,/Exercício &lt;forte&gt;/);
 assert.equal(picker.renderEditExerciseCatalogPicker([], '', {}, dependencies),'<p class="muted" style="padding:8px">Nenhum exercício encontrado.</p>');
});
