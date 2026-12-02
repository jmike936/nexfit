'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-list-sorting.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

function createWorkout(id,title,executionDate=null){
 return {program:{id:'program-'+id},workout:{id,title},executionDate};
}
function lastExecutionForWorkout(programId,workout,lastExecution,sourceProgramId){
 return items.find(item=>item.program.id===programId&&item.workout.id===workout.id)?.executionDate||items.find(item=>item.program.id===sourceProgramId&&item.workout.id===workout.id)?.executionDate||null;
}
let items=[];

test('workout list sorting places workouts without history first',()=>{
 items=[createWorkout('a','Zebra'),createWorkout('b','Água'),createWorkout('c','Bike','2026-01-01')];
 const sorted=view.sortWorkoutsByLastExecution(items,new Map(),lastExecutionForWorkout);
 assert.deepEqual(sorted.map(item=>item.workout.title),['Água','Zebra','Bike']);
});

test('workout list sorting orders execution dates ascending and titles on ties',()=>{
 items=[createWorkout('a','Zebra','2026-02-01'),createWorkout('b','Árvore','2026-01-01'),createWorkout('c','Bike','2026-01-01')];
 const sorted=view.sortWorkoutsByLastExecution(items,new Map(),lastExecutionForWorkout);
 assert.deepEqual(sorted.map(item=>item.workout.title),['Árvore','Bike','Zebra']);
});

test('workout list sorting uses source program history when a personal fork has no execution yet',()=>{
 items=[{program:{id:'fork-1',source_program_id:'source-1'},workout:{id:'same-workout',title:'Treino A'}},{program:{id:'other'},workout:{id:'other',title:'Treino B'}}];
 const sourceHistory={program:{id:'source-1'},workout:{id:'same-workout'},executionDate:'2026-11-30'};
 items.push(sourceHistory);
 const sorted=view.sortWorkoutsByLastExecution(items,new Map(),lastExecutionForWorkout);
 assert.equal(sorted[0].workout.id,'other');
 assert.equal(sorted[1].workout.id,'same-workout');
});

test('workout list sorting keeps the existing array reference and title fallback',()=>{
 items=[{program:{id:'p'},workout:{id:'a',title:''}},{program:{id:'p'},workout:{id:'b',title:'ABC'}}];
 const original=items;
 const sorted=view.sortWorkoutsByLastExecution(items,new Map(),()=>null);
 assert.strictEqual(sorted,original);
 assert.deepEqual(sorted.map(item=>item.workout.title),['ABC','']);
});

test('workout list sorting exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutListSorting,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.sortWorkoutsByLastExecution,'function');
});

test('browser loads and caches workout list sorting before the strength shell',()=>{
 const modulePath='./src/workouts/workout-list-sorting.js?v='+release.build;
 const previousModulePath='./src/workouts/workout-home-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+previousModulePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-list-sorting.js'));
 assert.ok(!serviceWorker.includes('./workout-list-sorting.js?v='));
 assert.match(shell,/window\.NexfitWorkoutListSorting/);
 assert.match(shell,/sortWorkoutsByLastExecution\(workouts,lastExecution,lastExecutionForWorkout\)/);
 assert.match(shell,/lastExecutionForWorkout\(p\.id,workout,lastExecution,p\.source_program_id\)/);
});
