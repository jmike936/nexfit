'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-execution-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalizeHumanText=value=>String(value??'').trim().replace(/\\s+/g,' ');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const formatWorkoutTime=seconds=>{const value=Math.max(0,Math.floor(Number(seconds)||0));return String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0')};
const dependencies={normalizeHumanText,escapeHtml,formatWorkoutTime,exerciseTimerElapsed:timer=>timer.elapsedSeconds};
const baseState={
 currentTitle:'Treino <A>',exerciseName:'Supino <reto>',exerciseNotes:'Controlar a descida & respirar',
 exerciseIndex:1,exerciseCount:4,loggedSets:3,allSets:8,guidance:'<section id="guidance">Orientação</section>',
 set:{mode:'countdown',target_seconds:90},setNo:2,total:4,planned:'MR',loadValue:'25.5',previousLoad:20,
 activeExerciseTimer:{mode:'countdown',targetSeconds:90,elapsedSeconds:30,running:true}
};

test('execution view preserves header, progress, exercise text, rest panel and injected guidance',()=>{
 const html=view.renderWorkoutExecutionMarkup(baseState,dependencies);
 assert.ok(html.includes('Treino &lt;A&gt;'));
 assert.ok(html.includes('Supino &lt;reto&gt;'));
 assert.ok(html.includes('Controlar a descida &amp; respirar'));
 assert.ok(html.includes('2 / 4'));
 assert.ok(html.includes('width:38%'));
 assert.ok(html.includes('id="restPanel"'));
 assert.ok(html.includes('id="restDial"'));
 assert.ok(html.includes('<section id="guidance">Orientação</section>'));
});

test('execution view preserves countdown timer, MR input, previous load and effort controls',()=>{
 const html=view.renderWorkoutExecutionMarkup(baseState,dependencies);
 assert.ok(html.includes('Duração-alvo'));
 assert.ok(html.includes('id="exerciseClock"'));
 assert.ok(html.includes('00:30'));
 assert.ok(html.includes('>Pausar</button>'));
 assert.ok(html.includes('2/4'));
 assert.ok(html.includes('>MR</strong>'));
 assert.ok(html.includes('value="25.5"'));
 assert.ok(html.includes('Última carga registrada'));
 assert.ok(html.includes('id="sessionReps"'));
 assert.ok(html.includes('id="sessionEffortType"'));
 assert.ok(html.includes('id="sessionEffortValue"'));
 assert.ok(html.includes('id="sessionEffortHelp"'));
 assert.ok(html.includes('acompanhar seu esforço'));
 assert.ok(html.includes('Registrar tempo'));
 assert.ok(html.includes('Não realizar série'));
 assert.ok(html.includes('Pular exercício'));
});

test('execution view omits timer and MR input for repetition sets and keeps legacy fallbacks',()=>{
 const state={...baseState,exerciseNotes:'',set:{mode:'reps'},planned:8,previousLoad:null,activeExerciseTimer:null};
 const html=view.renderWorkoutExecutionMarkup(state,dependencies);
 assert.ok(html.includes('Exercício 2 do treino'));
 assert.ok(html.includes('>8</strong>'));
 assert.ok(!html.includes('id="exerciseClock"'));
 assert.ok(!html.includes('id="sessionReps"'));
 assert.ok(html.includes('>kg</small>'));
 assert.ok(html.includes('Registrar carga'));
});

test('execution view preserves stopwatch label and paused timer state',()=>{
 const state={...baseState,set:{mode:'stopwatch'},planned:10,activeExerciseTimer:{elapsedSeconds:65,running:false}};
 const html=view.renderWorkoutExecutionMarkup(state,dependencies);
 assert.ok(html.includes('Cronômetro livre'));
 assert.ok(html.includes('01:05'));
 assert.ok(html.includes('>Continuar</button>'));
});

test('execution view exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutExecutionView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderWorkoutExecutionMarkup,'function');
});

test('browser loads and caches execution view before the strength shell',()=>{
 const modulePath='./src/workouts/workout-execution-view.js?v='+release.build;
 const guidancePath='./src/exercises/exercise-guidance-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+guidancePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-execution-view.js'));
 assert.ok(!serviceWorker.includes('./workout-execution-view.js?v='));
 assert.match(shell,/window\.NexfitWorkoutExecutionView/);
 assert.match(shell,/renderWorkoutExecutionMarkup\(\{/);
});


test('execution view adds a compact optional VBT section only for repetition-based sets',()=>{
 const reps=view.renderWorkoutExecutionMarkup({...baseState,set:{mode:'reps'},planned:8},dependencies);
 assert.ok(reps.includes('Velocidade da barra'));
 assert.ok(reps.includes('id="vbtRepInputs"'));
 assert.ok(reps.includes('A medição manual não representa leitura de sensor.'));
 const timed=view.renderWorkoutExecutionMarkup(baseState,dependencies);
 assert.ok(!timed.includes('id="vbtPanel"'));
});


test('execution shell persists manual VBT drafts and syncs velocity without overwriting existing server data',()=>{
 assert.match(shell,/sessionVelocityDrafts/);
 assert.match(shell,/renderVelocityInputs\(/);
 assert.match(shell,/velocitySource:'manual'/);
 assert.match(shell,/delete sessionVelocityDrafts\[/);
 assert.match(shell,/\.is\('velocity_reps',null\)/);
});


test('effort guidance stays optional and explains RPE and RIR in athlete-friendly language',()=>{
 const html=view.renderWorkoutExecutionMarkup(baseState,dependencies);
 assert.match(html,/Opcional/);
 assert.match(html,/id="sessionEffortType"/);
 assert.match(html,/id="sessionEffortHelp"/);
 assert.doesNotMatch(html,/RPE: 1–10 · RIR/);
});
