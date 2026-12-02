'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const access=require('../../src/workouts/workout-program-access.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('program owner can manage their own program',()=>{
 assert.equal(access.canManageProgramLocally({athlete_id:'athlete-1',created_by:'professional-1'},{id:'athlete-1'}),true);
});

test('program creator can manage a program created by them',()=>{
 assert.equal(access.canManageProgramLocally({athlete_id:'athlete-1',created_by:'professional-1'},{id:'professional-1'}),true);
});

test('assigned program source is readable/manageable but not directly editable by athlete',()=>{
 const source={athlete_id:'athlete-1',created_by:'professional-1'};
 const fork={athlete_id:'athlete-1',created_by:'athlete-1',source_program_id:'source-1'};
 assert.equal(access.isAssignedProgramSource(source,{id:'athlete-1'}),true);
 assert.equal(access.canManageProgramLocally(source,{id:'athlete-1'}),true);
 assert.equal(access.canEditProgramLocally(source,{id:'athlete-1'}),false);
 assert.equal(access.isAssignedProgramSource(source,{id:'professional-1'}),false);
 assert.equal(access.canEditProgramLocally(source,{id:'professional-1'}),true);
 assert.equal(access.isAssignedProgramSource(fork,{id:'athlete-1'}),false);
 assert.equal(access.canEditProgramLocally(fork,{id:'athlete-1'}),true);
});

test('unrelated user cannot manage a program locally',()=>{
 assert.equal(access.canManageProgramLocally({athlete_id:'athlete-1',created_by:'professional-1'},{id:'other-user'}),false);
});

test('missing user is never considered a local program manager',()=>{
 assert.equal(access.canManageProgramLocally({athlete_id:'athlete-1',created_by:'professional-1'},null),false);
 assert.equal(access.canManageProgramLocally(null,null),false);
});

test('program access API is frozen and shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitWorkoutProgramAccess,access);
 assert.equal(Object.isFrozen(access),true);
});

test('browser loads local program access before musculacao and caches the versioned asset',()=>{
 const modulePath='./src/workouts/workout-program-access.js?v='+release.build;
 const feedbackPath='./src/workouts/workout-feedback.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+feedbackPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-program-access.js'));
 assert.ok(!serviceWorker.includes('./workout-program-access.js?v='));
 assert.match(shell,/window\.NexfitWorkoutProgramAccess/);
 assert.match(shell,/if\(isAssignedProgramSource\(program,userId\)\)/);
 assert.match(shell,/const assignedSource=isAssignedProgramSource\(program,userId\)/);
 assert.match(shell,/renderSubworkouts\(userId,db,program.id,selectedVersion.id,subworkouts.slice\(\),assignedSource\)/);
 assert.match(shell,/canEditProgramLocally\(p,expectedUserId\)/);
 assert.match(shell,/canEditProgramLocally\(program,userId\)/);
 assert.match(shell,/!isAssignedProgramSource\(p,userRef\(\)\?\.id\)/);
 assert.match(shell,/copyAssignedProgram\(b\.dataset\.forkProgram/);
 assert.match(shell,/function canManageProgramLocally\(p\)\{return canManageProgram\(p,userRef\(\)\)\}/);
});
