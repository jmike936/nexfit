'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const shell=fs.readFileSync('musculacao.js','utf8');
const completion=fs.readFileSync('src/workouts/workout-completion-view.js','utf8');

test('completed pending snapshots are surfaced on the workout home screen',()=>{
 assert.match(shell,/function pendingCompletedWorkout\(userId=userRef\(\)\?\.id\)/);
 assert.match(shell,/saved\.session\.status==='completed'\|\|!!saved\.session\.finished_at/);
 assert.match(shell,/id='workoutSyncStatus'/);
 assert.match(shell,/A sincronização ainda não foi confirmada/);
});

test('successful background sync updates both the home banner and completion status',()=>{
 assert.match(shell,/function updateWorkoutSyncFeedback\(status\)/);
 assert.match(shell,/updateWorkoutSyncFeedback\('synced'\)/);
 assert.match(shell,/Treino sincronizado e confirmado no histórico/);
 assert.match(shell,/completion\.classList\.toggle\('pending',!synced\)/);
});

test('sync feedback never removes the pending snapshot before server confirmation',()=>{
 const success=shell.indexOf("if(result.completed){");
 const update=shell.indexOf("updateWorkoutSyncFeedback('synced')",success);
 const remove=shell.indexOf("localStorage.removeItem(storageKey)",success);
 assert.ok(success>=0&&update>success&&remove>update);
 assert.match(shell,/parseOwnedSessionSnapshot\(localStorage\.getItem\(sessionStorageKeyFor\(userId\)\),userId\)/);
});

test('completion view retains explicit pending messaging for offline completion',()=>{
 assert.match(completion,/class="completion-sync '/);
 assert.match(completion,/summary\\.synced\\?'':'pending'/);
 assert.match(completion,/Não apague os dados do navegador antes disso/);
});
