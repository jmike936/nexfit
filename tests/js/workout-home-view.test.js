'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-home-view.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const fieldCalls=[];
const field=(...args)=>{fieldCalls.push(args);return '<label>'+args[1]+'</label><input id="'+args[0]+'">'};

test('workout home view preserves tabs and active state',()=>{
 const html=view.renderWorkoutHomeMarkup('models',field);
 assert.ok(html.includes('class="active" data-training-tab="models"'));
 assert.ok(html.includes('data-training-tab="mine"'));
 assert.ok(html.includes('data-training-tab="evolution"'));
 assert.ok(html.includes('data-training-tab="agenda"'));
 assert.ok(html.includes('aria-label="Treinos"'));
});

test('workout home view preserves search, program management and access controls',()=>{
 const html=view.renderWorkoutHomeMarkup('mine',field);
 for(const id of ['exerciseEvolution','weeklyTrainingSchedule','programSearch','programList','programCategory','programTitle','programDesc','createProgram','professionalProgramFields','athleteEmail','createForAthlete','programManagement','trainingManagementDetails','workoutProgram','workoutTitle','workoutDescription','createWorkout','trainingManagement','professionalAccessDetails','professionalEmail','accessType','requestAccess','accessList','notifications'])assert.ok(html.includes('id="'+id+'"'),id);
});

test('workout home view delegates the four dynamic fields to the supplied field renderer',()=>{
 fieldCalls.length=0;
 view.renderWorkoutHomeMarkup('mine',field);
 assert.deepEqual(fieldCalls.map(args=>args[0]),['programTitle','athleteEmail','workoutTitle','professionalEmail']);
 assert.equal(fieldCalls[1][3],'email');
 assert.equal(fieldCalls[3][3],'email');
});

test('workout home view exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutHomeView,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.renderWorkoutHomeMarkup,'function');
});

test('activity calendar module is loaded and cached before the strength shell',()=>{
 const modulePath='./src/workouts/activity-calendar-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.match(shell,/NexfitActivityCalendarView/);
 assert.match(shell,/renderActivityCalendarMarkup/);
 assert.doesNotMatch(shell,/renderWeeklySchedule\(\)/);
});

test('browser loads and caches workout home view before the strength shell',()=>{
 const modulePath='./src/workouts/workout-home-view.js?v='+release.build;
 const previousModulePath='./src/workouts/workout-program-selector-view.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+previousModulePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-home-view.js'));
 assert.ok(!serviceWorker.includes('./workout-home-view.js?v='));
 assert.match(shell,/window\.NexfitWorkoutHomeView/);
 assert.match(shell,/renderWorkoutHomeMarkup\(activeTrainingTab,field\)/);
 assert.match(shell,/data-training-tab/);
});
