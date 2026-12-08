'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-completion-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const dependencies={
 formatWorkoutTime:value=>'tempo:'+value,
 escapeHtml:value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])),
 normalizeHumanText:value=>String(value??'').trim().replace(/\s+/g,' ')
};
const summary={
 workoutTitle:'Treino <A> & B',
 durationSeconds:125,
 allExercisesDone:true,
 completedSets:8,totalSets:8,
 completedExercises:3,totalExercises:3,
 skippedExercises:0,
 sessionRpe:7,sessionLoad:14.6,
 synced:true,
 personalRecords:[{exerciseName:' Supino   reto ',records:[
  {type:'duration',value:65,label:'Tempo'},
  {type:'reps',value:12,label:'Repetições'},
  {type:'load',value:42.5,label:'Carga'}
 ]}]
};

test('completion markup preserves successful completion state and escaped workout title',()=>{
 const html=view.renderWorkoutCompletionMarkup(summary,dependencies);
 assert.match(html,/<div class="completion-screen">/);
 assert.match(html,/<h1>Parabéns!<\/h1>/);
 assert.match(html,/Treino &lt;A&gt; &amp; B/);
 assert.doesNotMatch(html,/Treino <A>/);
 assert.match(html,/Você concluiu todas as etapas deste treino/);
 assert.match(html,/tempo:125/);
 assert.match(html,/CARGA INTERNA DA SESSÃO/);
 assert.match(html,/7\/10 × 2,1 min/);
 assert.match(html,/14,6 UA/);
 assert.match(html,/Não representa peso levantado/);
 assert.match(html,/8\/8/);
 assert.match(html,/3\/3/);
 assert.match(html,/completion-sync "/);
 assert.match(html,/Treino sincronizado com seu histórico/);
 assert.match(html,/id="completionShareWorkout">Preparando resumo…/);
});

test('completion markup preserves partial completion and offline sync messaging',()=>{
 const html=view.renderWorkoutCompletionMarkup({...summary,allExercisesDone:false,synced:false,personalRecords:[],sessionRpe:null,sessionLoad:null},dependencies);
 assert.match(html,/<h1>Boa sessão!<\/h1>/);
 assert.match(html,/Seu treino foi finalizado e o que você realizou ficou registrado/);
 assert.match(html,/completion-sync pending/);
 assert.match(html,/A sincronização será concluída automaticamente/);
 assert.doesNotMatch(html,/Novos recordes pessoais/);
 assert.doesNotMatch(html,/CARGA INTERNA DA SESSÃO/);
});

test('personal record celebration formats duration, reps and load and escapes labels',()=>{
 const html=view.renderPersonalRecordCelebration(summary.personalRecords,dependencies);
 assert.match(html,/Novos recordes pessoais/);
 assert.match(html,/Supino reto/);
 assert.match(html,/Tempo · tempo:65/);
 assert.match(html,/Repetições · 12 reps/);
 assert.match(html,/Carga · 42,5 kg/);
 assert.equal(view.renderPersonalRecordCelebration([],dependencies),'');
});

test('completion view API is frozen and shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutCompletionView,view);
 assert.equal(Object.isFrozen(view),true);
});

test('browser loads completion view before musculacao and caches the versioned asset',()=>{
 const modulePath='./src/workouts/workout-completion-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 const sharePath='./src/workouts/workout-share-card-builder.js?v='+release.build;
 assert.ok(index.indexOf('src="'+sharePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(sharePath));
 assert.ok(!index.includes('src="./workout-completion-view.js'));
 assert.ok(!serviceWorker.includes('./workout-completion-view.js?v='));
 assert.match(shell,/window\.NexfitWorkoutCompletionView/);
 assert.match(shell,/renderWorkoutCompletionMarkup\(summary/);
 assert.match(shell,/completionShareWorkout/);
 assert.match(shell,/shareWorkoutImageFile\(artifact/);
 assert.match(shell,/createWorkoutShareImageFile\(summary\)\.then/);
 assert.doesNotMatch(shell,/function renderPersonalRecordCelebration\(/);
});
