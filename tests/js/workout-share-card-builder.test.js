'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const builder=require('../../src/workouts/workout-share-card-builder.js');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));
const index=fs.readFileSync('index.html','utf8');
const sw=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');

test('builds a compact share card model with private-safe workout metrics',()=>{
 const model=builder.buildWorkoutShareCardModel({
  workoutTitle:'Treino A · Peito e tríceps',
  finishedAt:'2026-12-03T12:00:00.000Z',
  durationSeconds:3600,
  totalVolumeKg:1234.5,
  completedSets:8,totalSets:10,
  completedExercises:4,totalExercises:5,
  exerciseSummaries:[
   {exerciseName:'Supino reto',completedSets:3,totalSets:3,totalVolumeKg:720,totalTimedSeconds:0},
   {exerciseName:'Crucifixo',completedSets:2,totalSets:3,totalVolumeKg:240,totalTimedSeconds:0},
   {exerciseName:'Tríceps corda',completedSets:2,totalSets:2,totalVolumeKg:274,totalTimedSeconds:0},
   {exerciseName:'Prancha',completedSets:1,totalSets:1,totalVolumeKg:0,totalTimedSeconds:30},
   {exerciseName:'Abdominal',completedSets:1,totalSets:1,totalVolumeKg:0,totalTimedSeconds:45}
  ],
  personalRecords:[{exerciseName:'Supino reto',records:[{type:'load',label:'Carga',value:80.5},{type:'reps',label:'Repetições',value:12}]}],
  synced:true
 });
 assert.equal(model.title,'Treino A · Peito e tríceps');
 assert.equal(model.durationLabel,'1h 00min');
 assert.equal(model.volumeLabel,'1.234,5 kg');
 assert.equal(model.setsLabel,'8/10');
 assert.equal(model.exercisesLabel,'4/5');
 assert.equal(model.exerciseLines.length,4);
 assert.equal(model.exerciseLines[3].metric,'30s');
 assert.equal(model.moreExercises,1);
 assert.deepEqual(model.recordLines,[
  {exerciseName:'Supino reto',label:'Carga',value:'80,5 kg'},
  {exerciseName:'Supino reto',label:'Repetições',value:'12 reps'}
 ]);
 assert.equal(model.syncedLabel,'TREINO SINCRONIZADO');
 assert.match(model.filename,/^nexfit-treino-\d{8}\.png$/);
});

test('handles empty workouts, offline state and invalid dates without exposing profile data',()=>{
 const model=builder.buildWorkoutShareCardModel({
  workoutTitle:'Treino',finishedAt:'invalid-date',durationSeconds:0,
  totalVolumeKg:0,completedSets:0,totalSets:0,completedExercises:0,totalExercises:0,
  exerciseSummaries:[],personalRecords:[],synced:false
 });
 assert.equal(model.title,'Treino');
 assert.equal(model.dateLabel,'');
 assert.equal(model.volumeLabel,'—');
 assert.equal(model.exerciseLines.length,0);
 assert.equal(model.moreExercises,0);
 assert.equal(model.syncedLabel,'SALVO NO APARELHO');
 assert.match(model.filename,/^nexfit-treino-treino\.png$/);
 assert.equal(Object.hasOwn(model,'athleteName'),false);
});

test('renders a PNG file with the centered local brand logo',async()=>{
 const gradient={addColorStop(){}};
 const context={
  createLinearGradient:()=>gradient,fillRect(){},beginPath(){},arc(){},fill(){},
  moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},stroke(){},fillText(){},drawImage(){},
  measureText:()=>({width:1})
 };
 const canvas={width:0,height:0,getContext:()=>context,toDataURL:()=> 'data:image/png;base64,AA=='};
 class MockFile{
  constructor(parts,name,options){this.parts=parts;this.name=name;this.type=options.type}
 }
 class MockImage{set src(value){this.source=value;queueMicrotask(()=>this.onload?.())}}
 const result=await builder.createWorkoutShareImageFile({workoutTitle:'Treino',finishedAt:'2026-12-03T12:00:00Z'},{
  document:{createElement:()=>canvas},Image:MockImage,atob:()=>'\u0000',File:MockFile
 });
 assert.equal(canvas.width,1080);
 assert.equal(canvas.height,1350);
 assert.equal(result.file.type,'image/png');
 assert.equal(result.blob.type,'image/png');
 assert.equal(result.filename,result.file.name);
});

test('exposes a frozen browser/CommonJS API and is cached before the workout shell',()=>{
 assert.equal(globalThis.NexfitWorkoutShareCardBuilder,builder);
 assert.equal(Object.isFrozen(builder),true);
 assert.equal(typeof builder.buildWorkoutShareCardModel,'function');
 const path='./src/workouts/workout-share-card-builder.js?v='+release.build;
 assert.ok(index.indexOf('src="'+path+'"')<index.indexOf('src="./musculacao.js?v='+release.build+'"'));
 assert.ok(sw.includes(path));
 assert.ok(sw.includes('./assets/nexfit-neon-logo.svg'));
 assert.match(shell,/NexfitWorkoutShareCardBuilder/);
});
