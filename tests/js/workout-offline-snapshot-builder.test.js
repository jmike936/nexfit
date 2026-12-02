'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const view=require('../../src/workouts/workout-offline-snapshot-builder.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

test('offline snapshot builder creates workout cards and removes exercise details from cached subworkouts',()=>{
 const program={id:'program-1',current_version_id:'version-1'};
 const version={id:'version-1',version_number:2};
 const exercises=[{id:'exercise-1',catalog_exercise_id:'catalog-1'}];
 const workout={id:'workout-1',version_id:'version-1',title:'Treino A',description:'Força',position:1,training_exercises:exercises};
 const result=view.buildWorkoutOfflineSnapshots([program],new Map([['version-1',[workout]]]),new Map([['version-1',version]]),[]);
 assert.equal(result.workouts.length,1);
 assert.strictEqual(result.workouts[0].program,program);
 assert.strictEqual(result.workouts[0].workout,workout);
 assert.strictEqual(result.workouts[0].exercises,exercises);
 assert.deepEqual(result.offlineSnapshots[0].subworkout,{id:'workout-1',title:'Treino A',description:'Força',position:1});
 assert.strictEqual(result.offlineSnapshots[0].version,version);
 assert.strictEqual(result.offlineSnapshots[0].exercises,exercises);
 assert.ok(!Object.hasOwn(result.offlineSnapshots[0].subworkouts[0],'training_exercises'));
});

test('offline snapshot builder replaces only snapshots for the same subworkout ID',()=>{
 const old={subworkout:{id:'workout-1'},cached:true};
 const unrelated={subworkout:{id:'workout-2'},cached:true};
 const program={id:'program-1',current_version_id:'version-1'};
 const workout={id:'workout-1',version_id:'version-1',title:'Treino A',position:1,training_exercises:[]};
 const result=view.buildWorkoutOfflineSnapshots([program],new Map([['version-1',[workout]]]),new Map([['version-1',{id:'version-1'}]]),[old,unrelated]);
 assert.equal(result.offlineSnapshots.length,2);
 assert.ok(!result.offlineSnapshots.includes(old));
 assert.ok(result.offlineSnapshots.includes(unrelated));
 assert.equal(result.offlineSnapshots[1].subworkout.id,'workout-1');
});

test('offline snapshot builder skips programs without a matching version and preserves empty inputs',()=>{
 const program={id:'program-1',current_version_id:'missing'};
 const existing=[{subworkout:{id:'cached'}}];
 const result=view.buildWorkoutOfflineSnapshots([program],new Map(),new Map(),existing);
 assert.equal(result.workouts.length,0);
 assert.strictEqual(result.offlineSnapshots,existing);
 assert.deepEqual(view.buildWorkoutOfflineSnapshots([],new Map(),new Map(),null),{workouts:[],offlineSnapshots:[]});
});

test('offline snapshot builder exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutOfflineSnapshotBuilder,view);
 assert.equal(Object.isFrozen(view),true);
 assert.equal(typeof view.buildWorkoutOfflineSnapshots,'function');
});

test('browser loads and caches offline snapshot builder before the strength shell',()=>{
 const modulePath='./src/workouts/workout-offline-snapshot-builder.js?v='+release.build;
 const previousModulePath='./src/workouts/workout-last-execution-index.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+previousModulePath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./workout-offline-snapshot-builder.js'));
 assert.ok(!serviceWorker.includes('./workout-offline-snapshot-builder.js?v='));
 assert.match(shell,/window\.NexfitWorkoutOfflineSnapshotBuilder/);
 assert.match(shell,/buildWorkoutOfflineSnapshots\(programs,workoutsByVersion,versionById,offlineSnapshots\)/);
 assert.match(shell,/filterOfflineSnapshotsForPersonalForks\(cached,plans,renderUserId\)/);
 assert.match(shell,/filterOfflineSnapshotsForPersonalForks\(offlineSnapshots,plans,renderUserId\)/);
 assert.match(shell,/filterProgramsForPersonalForks\(plans,renderUserId\)\.filter/);
});

test('active personal forks hide only the assigned source program from the athlete list',()=>{
 const source={id:'assigned-1',athlete_id:'athlete-1',created_by:'coach-1',status:'active'};
 const fork={id:'fork-1',athlete_id:'athlete-1',created_by:'athlete-1',source_program_id:'assigned-1',status:'active'};
 const otherAthleteSource={id:'assigned-2',athlete_id:'athlete-2',created_by:'coach-2',status:'active'};
 const publicSource={id:'public-1',athlete_id:'coach-3',created_by:'coach-3',status:'active',is_public:true};
 const rows=[source,fork,otherAthleteSource,publicSource];
 assert.deepEqual(view.filterProgramsForPersonalForks(rows,'athlete-1'),[fork,otherAthleteSource,publicSource]);
 assert.deepEqual([...view.activePersonalForkSourceIds(rows,'athlete-1')],['assigned-1']);
});

test('archived personal forks no longer hide their assigned source program',()=>{
 const source={id:'assigned-1',athlete_id:'athlete-1',created_by:'coach-1',status:'active'};
 const archivedFork={id:'fork-1',athlete_id:'athlete-1',created_by:'athlete-1',source_program_id:'assigned-1',status:'archived'};
 assert.deepEqual(view.filterProgramsForPersonalForks([source,archivedFork],'athlete-1'),[source,archivedFork]);
});

test('offline snapshots remove cached source workouts when a personal fork is active',()=>{
 const source={id:'assigned-1',athlete_id:'athlete-1',created_by:'coach-1',status:'active'};
 const fork={id:'fork-1',athlete_id:'athlete-1',created_by:'athlete-1',source_program_id:'assigned-1',status:'active'};
 const sourceSnapshot={program:source,subworkout:{id:'source-workout'}};
 const forkSnapshot={program:fork,subworkout:{id:'fork-workout'}};
 const unrelatedSnapshot={program:{id:'other',athlete_id:'athlete-1',created_by:'athlete-1'},subworkout:{id:'other-workout'}};
 assert.deepEqual(view.filterOfflineSnapshotsForPersonalForks([sourceSnapshot,forkSnapshot,unrelatedSnapshot],[source,fork],'athlete-1'),[forkSnapshot,unrelatedSnapshot]);
});

test('personal fork cache filtering fails open for unrelated and unowned source programs',()=>{
 const foreignSource={id:'assigned-1',athlete_id:'athlete-2',created_by:'coach-1',status:'active'};
 const fork={id:'fork-1',athlete_id:'athlete-1',created_by:'athlete-1',source_program_id:'assigned-1',status:'active'};
 assert.deepEqual(view.filterProgramsForPersonalForks([foreignSource,fork],'athlete-1'),[foreignSource,fork]);
 assert.deepEqual(view.filterProgramsForPersonalForks([foreignSource,fork],null),[foreignSource,fork]);
});
