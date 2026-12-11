'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

const source=fs.readFileSync('musculacao.js','utf8');
const start=source.indexOf(' async function completeCurrentSet(){');
const end=source.indexOf(' async function startSession(',start);
assert.ok(start>=0&&end>start,'completeCurrentSet must exist');
const complete=source.slice(start,end);

test('rest timer starts after local persistence and before remote set-log synchronization',()=>{
 const localPersist=complete.indexOf("if(!persistWorkoutState())throw new Error('Não há espaço disponível para guardar o treino neste aparelho.')");
 const startRest=complete.indexOf('continueAfterRecordedSet(item);',localPersist);
 const remoteSync=complete.indexOf('await saveSetLogOnce(row,db)',localPersist);
 assert.ok(localPersist>=0,'the set must be persisted locally first');
 assert.ok(startRest>localPersist,'the rest timer must start after local persistence');
 assert.ok(remoteSync>startRest,'remote synchronization must not delay the rest timer');
 assert.equal((complete.match(/continueAfterRecordedSet\(item\);/g)||[]).length,1,'the step must advance only once');
});

test('remote sync still confirms the saved row and preserves local fallback on failure',()=>{
 assert.ok(complete.includes('sessionSetLogs=sessionSetLogs.map(x=>x.exercise_id===savedRow.exercise_id'));
 assert.ok(complete.includes('Série guardada neste aparelho; sincronização pendente.'));
 assert.ok(complete.includes('persistWorkoutState();'));
});
