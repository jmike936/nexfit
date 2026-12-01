'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const images=require('../../src/exercises/exercise-representative-image.js');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');

test('representative image rejects candidates without HTTPS media',()=>{
 const exercises=[{catalog_exercise_id:'c1',media_url:'http://example.com/exercise.jpg'}];
 const catalog=new Map([['c1',{demonstration_image_url:'http://example.com/catalog.jpg',primary_muscles:['peito']}]]);
 assert.equal(images.representativeImage({title:'Peito'},exercises,catalog,()=>[['peito']],normalize),'');
});

test('representative image prefers a candidate whose primary muscles match the workout focus',()=>{
 const exercises=[
  {catalog_exercise_id:'back',media_url:'https://cdn.example/back.jpg'},
  {catalog_exercise_id:'chest',media_url:'https://cdn.example/chest-exercise.jpg'}
 ];
 const catalog=new Map([
  ['back',{demonstration_image_url:'https://cdn.example/back-catalog.jpg',primary_muscles:['costas']}],
  ['chest',{demonstration_image_url:'https://cdn.example/chest-catalog.jpg',primary_muscles:['Peitoral']}]
 ]);
 const focus=()=>[['peito','peitoral']];
 assert.equal(images.representativeImage({title:'Peito'},exercises,catalog,focus,normalize),'https://cdn.example/chest-catalog.jpg');
});

test('representative image falls back to exercise media for a matching catalog muscle',()=>{
 const exercises=[{catalog_exercise_id:'c1',media_url:'https://cdn.example/exercise.jpg'}];
 const catalog=new Map([['c1',{demonstration_image_url:'',primary_muscles:['peito']}]]);
 assert.equal(images.representativeImage({title:'Peito'},exercises,catalog,()=>[['peito']],normalize),'https://cdn.example/exercise.jpg');
});

test('representative image falls back to the first catalog image when focus has no match',()=>{
 const exercises=[
  {catalog_exercise_id:'c1',media_url:'https://cdn.example/first-exercise.jpg'},
  {catalog_exercise_id:'c2',media_url:'https://cdn.example/second-exercise.jpg'}
 ];
 const catalog=new Map([
  ['c1',{demonstration_image_url:'https://cdn.example/first-catalog.jpg',primary_muscles:['costas']}],
  ['c2',{demonstration_image_url:'https://cdn.example/second-catalog.jpg',primary_muscles:['ombro']}]
 ]);
 assert.equal(images.representativeImage({title:'Peito'},exercises,catalog,()=>[['peito']],normalize),'https://cdn.example/first-catalog.jpg');
});

test('representative image falls back to the first exercise media when no catalog image exists',()=>{
 const exercises=[
  {catalog_exercise_id:'c1',media_url:'https://cdn.example/first.jpg'},
  {catalog_exercise_id:'c2',media_url:'https://cdn.example/second.jpg'}
 ];
 const catalog=new Map([['c1',{primary_muscles:[]}],['c2',{primary_muscles:[]}]]);
 assert.equal(images.representativeImage({title:'Geral'},exercises,catalog,()=>[],normalize),'https://cdn.example/first.jpg');
});

test('representative image returns empty when there are no exercises',()=>{
 assert.equal(images.representativeImage({title:'Peito'},[],new Map(),()=>[['peito']],normalize),'');
});

test('representative image API is shared through CommonJS and browser global',()=>{
 assert.equal(globalThis.NexfitExerciseRepresentativeImage,images);
 assert.equal(Object.isFrozen(images),true);
});

test('browser loads representative image helper after muscle map and before musculacao and caches it',()=>{
 const modulePath='./src/exercises/exercise-representative-image.js?v='+release.build;
 const mapPath='./src/exercises/exercise-muscle-map.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')>index.indexOf('src="'+mapPath+'"'));
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.ok(!index.includes('src="./exercise-representative-image.js'));
 assert.ok(!serviceWorker.includes('./exercise-representative-image.js?v='));
});
