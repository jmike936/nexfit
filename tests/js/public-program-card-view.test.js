'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/public-program-card-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalizeHumanText=value=>String(value??'').trim().replace(/\s+/g,' ');
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const program={id:'public-"1',title:'Programa <A>',description:'[MODALIDADE: FORÇA] Hipertrofia & resistência'};
const workouts=[
 {title:'Treino <A>',training_exercises:[{},{}]},
 {title:'Treino B',training_exercises:[{}]},
 {title:'Treino C',training_exercises:[]},
 {title:'Treino D',training_exercises:[{},{},{},{}]},
 {title:'Treino E',training_exercises:[{},{},{}]}
];
const dependencies={programCategory:()=> 'Força',normalizeHumanText,escapeHtml};

test('public program card preserves escaped title, category, description and exercise totals',()=>{
 const html=view.renderPublicProgramCardMarkup(program,workouts,dependencies);
 assert.ok(html.includes('Programa &lt;A&gt;'));
 assert.ok(html.includes('Força · Hipertrofia &amp; resistência'));
 assert.ok(!html.includes('[MODALIDADE:'));
 assert.ok(html.includes('5 treinos · 10 exercícios'));
});

test('public program card previews only the first four workouts and escapes their titles',()=>{
 const html=view.renderPublicProgramCardMarkup(program,workouts,dependencies);
 assert.ok(html.includes('Treino &lt;A&gt;'));
 assert.ok(html.includes('Treino B'));
 assert.ok(html.includes('Treino D'));
 assert.ok(!html.includes('Treino E'));
});

test('public program card preserves copy action and singular count labels',()=>{
 const html=view.renderPublicProgramCardMarkup({id:'p1',title:'Força',description:''},[{title:'A',training_exercises:[{}]}],dependencies);
 assert.ok(html.includes('data-copy-public="p1"'));
 assert.ok(html.includes('Adicionar ao meu perfil'));
 assert.ok(html.includes('1 treino · 1 exercício'));
});

test('public program card exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitPublicProgramCardView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderPublicProgramCardMarkup,'function');
});

test('browser loads and caches public program card view before the strength shell',()=>{
 const modulePath='./src/workouts/public-program-card-view.js?v='+release.build;
 const subworkoutPath='./src/workouts/workout-subworkout-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+subworkoutPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./public-program-card-view.js'));
 assert.ok(!serviceWorker.includes('./public-program-card-view.js?v='));
 assert.match(shell,/window\.NexfitPublicProgramCardView/);
 assert.match(shell,/renderPublicProgramCardMarkup\(p,workouts/);
});
