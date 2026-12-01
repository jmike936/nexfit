'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const fields=require('../../src/workouts/workout-form-fields.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalizeHumanText=value=>String(value??'').trim().replace(/\s+/g,' ');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const dependencies={normalizeHumanText,escapeHtml};

test('basic form field builder preserves the existing label and input markup',()=>{
 assert.equal(fields.renderBasicField('programTitle','Nome do programa','Ex.: Hipertrofia'),
  '<label for="programTitle">Nome do programa</label><input id="programTitle" type="text" placeholder="Ex.: Hipertrofia">');
 assert.equal(fields.renderBasicField('athleteEmail','E-mail','aluno@email.com','email'),
  '<label for="athleteEmail">E-mail</label><input id="athleteEmail" type="email" placeholder="aluno@email.com">');
});

test('editor field normalizes title/name values and escapes dynamic content',()=>{
 const html=fields.renderEditorField('editorProgramTitle','Nome <programa>','  Treino   A & B ','text','<Exemplo>',dependencies);
 assert.match(html,/label for="editorProgramTitle">Nome &lt;programa&gt;/);
 assert.match(html,/value="Treino A &amp; B"/);
 assert.match(html,/placeholder="&lt;Exemplo&gt;"/);
 assert.match(html,/required/);
 assert.doesNotMatch(html,/value="  Treino/);
});

test('editor field leaves non-title values unchanged while escaping them',()=>{
 const html=fields.renderEditorField('editorLoad','Carga','  10 & 20  ','number','kg',dependencies);
 assert.match(html,/value="  10 &amp; 20  "/);
 assert.match(html,/type="number"/);
});

test('editor textarea builder escapes its label and content',()=>{
 const html=fields.renderEditorArea('editorDescription','Descrição <livre>','A&B <teste>',escapeHtml);
 assert.match(html,/<label for="editorDescription">Descrição &lt;livre&gt;<\/label>/);
 assert.match(html,/<textarea id="editorDescription" rows="3">A&amp;B &lt;teste&gt;<\/textarea>/);
});

test('workout form fields API is frozen and shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutFormFields,fields);
 assert.equal(Object.isFrozen(fields),true);
});

test('browser loads form field builders before musculacao and caches the versioned asset',()=>{
 const modulePath='./src/workouts/workout-form-fields.js?v='+release.build;
 const imagePath='./src/exercises/exercise-representative-image.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+imagePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-form-fields.js'));
 assert.ok(!serviceWorker.includes('./workout-form-fields.js?v='));
 assert.match(shell,/window\.NexfitWorkoutFormFields/);
 assert.match(shell,/renderBasicField\(id,label,placeholder,type\)/);
 assert.match(shell,/renderEditorField\(id,label,value,type,placeholder,\{normalizeHumanText,escapeHtml:esc\}\)/);
 assert.match(shell,/renderEditorArea\(id,label,value,esc\)/);
});
