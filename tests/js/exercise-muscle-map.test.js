'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const muscleMap=require('../../src/exercises/exercise-muscle-map.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const escapeHtml=value=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

test('muscle map renders the activation section, summary and accessible SVG',()=>{
 const html=muscleMap.renderExecutionMuscleMap(['Peito'],['Costas'],escapeHtml);
 assert.match(html,/<section class="execution-muscle-map">/);
 assert.match(html,/<h3>Mapa de ativação muscular<\/h3>/);
 assert.match(html,/Principais/);
 assert.match(html,/Secundários/);
 assert.match(html,/data-muscle-svg="true"/);
 assert.match(html,/aria-label="Mapa muscular/);
});

test('muscle map assigns primary and secondary classes from catalog labels',()=>{
 const html=muscleMap.renderExecutionMuscleMap(['Pectoral'],['Dorsai'],escapeHtml);
 assert.match(html,/<g class="muscle-region primary"><path d="M78 61/);
 assert.match(html,/<g class="muscle-region secondary"><path d="M244 57/);
});

test('muscle map reports when no muscle metadata is available',()=>{
 const html=muscleMap.renderExecutionMuscleMap([],[],escapeHtml);
 assert.match(html,/Este exercício ainda não possui grupos musculares cadastrados/);
});

test('muscle map reports labels that do not map to an anatomical region',()=>{
 const html=muscleMap.renderExecutionMuscleMap(['Músculo sem alias'],[],escapeHtml);
 assert.match(html,/Alguns grupos cadastrados ainda não possuem uma região correspondente no mapa/);
});

test('muscle map escapes labels before inserting them into HTML',()=>{
 const html=muscleMap.renderExecutionMuscleMap(['<script>alert(1)</script>'],[],escapeHtml);
 assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
 assert.ok(!html.includes('<script>alert(1)</script>'));
});

test('muscle map API is shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitExerciseMuscleMap,muscleMap);
 assert.equal(Object.isFrozen(muscleMap),true);
});

test('browser loads muscle map after workout progress and before musculacao and caches it',()=>{
 const modulePath='./src/exercises/exercise-muscle-map.js?v='+release.build;
 const progressPath='./src/workouts/workout-progress.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+progressPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./exercise-muscle-map.js'));
 assert.ok(!serviceWorker.includes('./exercise-muscle-map.js?v='));
});
