'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const selector=require('../../src/exercises/exercise-representative-image.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalizeMuscle=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const deps={muscleFocus:()=>[['peito','peitoral']],normalizeMuscle};

test('representative image prefers an exercise matching the workout muscle focus',()=>{
 const exercises=[
  {id:'back',catalog_exercise_id:'back',media_url:'https://cdn.test/back.jpg'},
  {id:'chest',catalog_exercise_id:'chest',media_url:'https://cdn.test/chest-fallback.jpg'}
 ];
 const catalog=new Map([
  ['back',{demonstration_image_url:'https://cdn.test/back-catalog.jpg',primary_muscles:['Costas']}],
  ['chest',{demonstration_image_url:'https://cdn.test/chest-catalog.jpg',primary_muscles:['Peitoral']}]
 ]);
 assert.equal(selector.selectRepresentativeImage({title:'Supino'},exercises,catalog,deps),'https://cdn.test/chest-catalog.jpg');
});

test('representative image falls back to the first catalog image when focus does not match',()=>{
 const exercises=[
  {id:'a',catalog_exercise_id:'a',media_url:'https://cdn.test/a-exercise.jpg'},
  {id:'b',catalog_exercise_id:'b',media_url:'https://cdn.test/b-exercise.jpg'}
 ];
 const catalog=new Map([
  ['a',{demonstration_image_url:'https://cdn.test/a-catalog.jpg',primary_muscles:['Costas']}],
  ['b',{demonstration_image_url:'https://cdn.test/b-catalog.jpg',primary_muscles:['Ombro']}]
 ]);
 const noFocus={muscleFocus:()=>[],normalizeMuscle};
 assert.equal(selector.selectRepresentativeImage({},exercises,catalog,noFocus),'https://cdn.test/a-catalog.jpg');
});

test('representative image falls back to exercise media when no catalog image exists',()=>{
 const exercises=[{id:'a',catalog_exercise_id:'a',media_url:'https://cdn.test/a.jpg'}];
 assert.equal(selector.selectRepresentativeImage({},exercises,new Map(),{muscleFocus:()=>[],normalizeMuscle}),'https://cdn.test/a.jpg');
});

test('representative image ignores non-HTTPS sources and returns empty when none qualify',()=>{
 const exercises=[
  {id:'a',media_url:'http://cdn.test/a.jpg'},
  {id:'b',media_url:'/assets/b.jpg'},
  {id:'c',catalog_exercise_id:'c'}
 ];
 const catalog=new Map([['c',{demonstration_image_url:'http://cdn.test/c.jpg'}]]);
 assert.equal(selector.selectRepresentativeImage({},exercises,catalog,{muscleFocus:()=>[],normalizeMuscle}),'');
});

test('representative image selector API is frozen and shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitExerciseRepresentativeImage,selector);
 assert.equal(Object.isFrozen(selector),true);
});

test('browser loads representative image selector before musculacao and caches the versioned asset',()=>{
 const modulePath='./src/exercises/exercise-representative-image.js?v='+release.build;
 const catalogPath='./src/exercises/exercise-catalog-options.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+catalogPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./exercise-representative-image.js'));
 assert.ok(!serviceWorker.includes('./exercise-representative-image.js?v='));
 assert.match(shell,/window\.NexfitExerciseRepresentativeImage/);
 assert.match(shell,/selectRepresentativeImage\(workout,exercises,catalogById,\{muscleFocus,normalizeMuscle\}\)/);
});
