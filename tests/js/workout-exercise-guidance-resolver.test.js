'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const resolver=require('../../src/workouts/workout-exercise-guidance-resolver.js');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const index=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const key=value=>String(value||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').trim().toLowerCase();

test('prefers the catalog exercise ID and fills available guidance fields',()=>{
 const exercise={catalog_exercise_id:'7',name:'Supino',media_url:'old.jpg',execution_instructions:'old',primary_muscles:['old']};
 const library=[
  {id:'8',name:'Supino',demonstration_image_url:'name.jpg'},
  {id:7,name:'Outro',demonstration_image_url:'id.jpg',demonstration_end_image_url:'end.jpg',execution_instructions:'Nova instrução',primary_muscles:['Peito'],secondary_muscles:['Tríceps']}
 ];
 const result=resolver.resolveWorkoutExerciseGuidance(exercise,library,key);
 assert.deepEqual(result,{...exercise,media_url:'id.jpg',media_end_url:'end.jpg',execution_instructions:'Nova instrução',primary_muscles:['Peito'],secondary_muscles:['Tríceps']});
 assert.notEqual(result,exercise);
});

test('falls back to normalized exercise name when catalog IDs do not match',()=>{
 const exercise={catalog_exercise_id:'missing',name:'Remada Curvada',media_url:'old.jpg'};
 const result=resolver.resolveWorkoutExerciseGuidance(exercise,[{id:'other',name:'remada curvada',demonstration_image_url:'fallback.jpg'}],key);
 assert.equal(result.media_url,'fallback.jpg');
});

test('keeps existing values when cached metadata is empty and returns original without a match',()=>{
 const exercise={catalog_exercise_id:'1',name:'Agachamento',media_url:'old.jpg',execution_instructions:'Manter'};
 const result=resolver.resolveWorkoutExerciseGuidance(exercise,[{id:'1',name:'Agachamento',demonstration_image_url:'',execution_instructions:null}],key);
 assert.equal(result.media_url,'old.jpg');
 assert.equal(result.execution_instructions,'Manter');
 assert.equal(resolver.resolveWorkoutExerciseGuidance(exercise,[],key),exercise);
 assert.equal(resolver.resolveWorkoutExerciseGuidance(exercise,null,key),exercise);
});

test('does not mutate the exercise or cached catalog entries',()=>{
 const exercise={catalog_exercise_id:'1',name:'Puxada',media_url:'old.jpg'};
 const entry={id:'1',name:'Puxada',demonstration_image_url:'new.jpg'};
 const before={...exercise},entryBefore={...entry};
 resolver.resolveWorkoutExerciseGuidance(exercise,[entry],key);
 assert.deepEqual(exercise,before);
 assert.deepEqual(entry,entryBefore);
});

test('exposes a frozen CommonJS and browser-global API',()=>{
 assert.equal(globalThis.NexfitWorkoutExerciseGuidanceResolver,resolver);
 assert.equal(Object.isFrozen(resolver),true);
 assert.equal(typeof resolver.resolveWorkoutExerciseGuidance,'function');
});

test('loads and caches the resolver before the workout shell',()=>{
 const path='./src/workouts/workout-exercise-guidance-resolver.js?v='+release.build;
 assert.ok(index.indexOf('src="'+path+'"')<index.indexOf('src="./musculacao.js?v='+release.build+'"'));
 assert.ok(sw.includes(path));
 assert.match(shell,/NexfitWorkoutExerciseGuidanceResolver/);
 assert.match(shell,/resolveWorkoutExerciseGuidance\(/);
});
