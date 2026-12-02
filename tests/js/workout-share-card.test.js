'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const share=require('../../src/workouts/workout-share-card.js');
const fs=require('node:fs');
const index=fs.readFileSync('index.html','utf8');
const serviceWorker=fs.readFileSync('sw.js','utf8');
const shell=fs.readFileSync('musculacao.js','utf8');
const release=JSON.parse(fs.readFileSync('version.json','utf8'));

const baseSummary={
 workoutTitle:'Treino A',
 finishedAt:'2026-12-02T12:00:00.000Z',
 durationSeconds:3600,
 completedSets:5,
 completedExercises:2,
 synced:false,
 personalRecords:[{exerciseName:'Supino reto',records:[{type:'load',label:'Carga',value:80}]}]
};

test('builds a compact card from completed sets and computes loaded volume only',()=>{
 const data=share.buildWorkoutShareCardData({
  summary:baseSummary,
  exercises:[{id:'a',name:'Supino reto'},{id:'b',name:'Remada baixa'},{id:'c',name:'Prancha'}],
  setLogs:[
   {exercise_id:'a',load_kg:50,reps_completed:8},
   {exercise_id:'a',load_kg:50,reps_completed:6},
   {exercise_id:'b',load_kg:30,reps_completed:10},
   {exercise_id:'c',duration_seconds:45},
   {exercise_id:'b',load_kg:0,reps_completed:10},
   {exercise_id:'unknown',load_kg:-5,reps_completed:10}
  ]
 });
 assert.equal(data.volumeKg,1000);
 assert.equal(share.formatDuration(3665),'1h 01min');
 assert.equal(share.formatDuration(65),'1min 05s');
 assert.equal(data.loadedSets,3);
 assert.deepEqual(data.exerciseNames,['Supino reto','Remada baixa','Prancha']);
 assert.equal(data.completedExercises,3);
 assert.equal(data.durationSeconds,3600);
 assert.equal(data.synced,false);
 assert.equal(data.personalRecords[0].exerciseName,'Supino reto');
});

test('deduplicates exercise names and tolerates empty or malformed inputs',()=>{
 const data=share.buildWorkoutShareCardData({
  summary:{workoutTitle:' ',finishedAt:'invalid'},
  exercises:[{id:'1',name:'Agachamento'},{id:'2',name:'Agachamento'}],
  setLogs:[{exercise_id:'1',reps_completed:5},{exercise_id:'2',reps_completed:4}]
 });
 assert.equal(data.workoutTitle,'Treino');
 assert.equal(data.dateLabel,'Treino concluído');
 assert.deepEqual(data.exerciseNames,['Agachamento']);
 assert.equal(data.volumeKg,0);
 assert.equal(data.completedSets,0);
 assert.deepEqual(share.buildWorkoutShareCardData({}),{
  brand:'NEXFIT',workoutTitle:'Treino',dateLabel:'Treino concluído',durationSeconds:0,
  completedSets:0,completedExercises:0,volumeKg:0,loadedSets:0,exerciseNames:[],personalRecords:[],synced:false
 });
});

test('card payload is allowlisted and never copies account or private profile fields',()=>{
 const data=share.buildWorkoutShareCardData({
  summary:{...baseSummary,email:'athlete@example.com',athleteName:'Nome privado',bodyWeightKg:90,notes:'anotação privada'},
  exercises:[{id:'1',name:'Supino',notes:'observação privada'}],
  setLogs:[{exercise_id:'1',load_kg:20,reps_completed:10,notes:'não compartilhar'}]
 });
 assert.deepEqual(Object.keys(data),['brand','workoutTitle','dateLabel','durationSeconds','completedSets','completedExercises','volumeKg','loadedSets','exerciseNames','personalRecords','synced']);
 const serialized=JSON.stringify(data);
 assert.doesNotMatch(serialized,/athlete@example\.com|Nome privado|anotação privada|observação privada|não compartilhar|bodyWeightKg/);
});

test('draws a portrait PNG canvas without external assets',()=>{
 const calls=[];
 const ctx={
  createLinearGradient:()=>({addColorStop() {}}),
  fillRect:(...args)=>calls.push(['fillRect',...args]),
  fillText:(...args)=>calls.push(['fillText',...args]),
  beginPath(){},moveTo(){},arcTo(){},closePath(){},fill(){}
 };
 const canvas={getContext:()=>ctx};
 const result=share.drawWorkoutShareCard(share.buildWorkoutShareCardData({summary:baseSummary,exercises:[{id:'1',name:'Supino reto'}],setLogs:[{exercise_id:'1',load_kg:50,reps_completed:8}]}),canvas);
 assert.equal(result,canvas);
 assert.equal(canvas.width,1080);
 assert.equal(canvas.height,1350);
 assert.ok(calls.some(call=>call[0]==='fillText'&&call[1]==='NEXFIT'));
 assert.ok(calls.some(call=>call[0]==='fillText'&&String(call[1]).includes('Supino reto')));
});

test('uses native file sharing when the device supports shared files',async()=>{
 let shared=false,downloaded=false;
 class FakeFile{constructor(parts,name,options){this.parts=parts;this.name=name;this.type=options.type}}
 const result=await share.shareOrDownloadWorkoutCard({},{
  navigatorRef:{canShare:({files})=>files[0].type==='image/png',share:async({files})=>{shared=files[0].name==='nexfit-resumo-treino.png'}},
  documentRef:{createElement:()=>({click(){downloaded=true},remove(){}}),body:{append(){}}},
  URLRef:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},
  FileCtor:FakeFile,
  createBlob:async()=>({type:'image/png'})
 });
 assert.equal(result,'shared');
 assert.equal(shared,true);
 assert.equal(downloaded,false);
});

test('invokes native sharing synchronously when a prebuilt blob is supplied',async()=>{
 let called=false;
 class FakeFile{constructor(parts,name,options){this.parts=parts;this.name=name;this.type=options.type}}
 const pending=share.shareOrDownloadWorkoutCardBlob({type:'image/png'},{
  navigatorRef:{canShare:()=>true,share:()=>{called=true;return Promise.resolve()}},
  FileCtor:FakeFile
 });
 assert.equal(called,true,'navigator.share must be called before the helper yields');
 assert.equal(await pending,'shared');
});

test('downloads the PNG when file sharing is unavailable',async()=>{
 let clicked=false,appended=false,revoked=false;
 const link={style:{},click(){clicked=true},remove(){}};
 const result=await share.shareOrDownloadWorkoutCard({},{
  navigatorRef:{},
  documentRef:{createElement:()=>link,body:{append(){appended=true}}},
  URLRef:{createObjectURL:()=> 'blob:test',revokeObjectURL:()=>{revoked=true}},
  setTimeoutRef:callback=>callback(),
  FileCtor:null,
  createBlob:async()=>({type:'image/png'})
 });
 assert.equal(result,'downloaded');
 assert.equal(clicked,true);
 assert.equal(appended,true);
 assert.equal(revoked,true);
 assert.equal(link.download,'nexfit-resumo-treino.png');
});

test('does not trigger a download when the user cancels native sharing',async()=>{
 let downloaded=false;
 class FakeFile{constructor(_parts,name,options){this.name=name;this.type=options.type}}
 const error=Object.assign(new Error('cancelled'),{name:'AbortError'});
 await assert.rejects(share.shareOrDownloadWorkoutCard({},{
  navigatorRef:{canShare:()=>true,share:async()=>{throw error}},
  documentRef:{createElement:()=>({click(){downloaded=true},remove(){}}),body:{append(){}}},
  URLRef:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},
  FileCtor:FakeFile,
  createBlob:async()=>({type:'image/png'})
 }),e=>e.name==='AbortError');
 assert.equal(downloaded,false);
});

test('PWA loads the share module before musculacao and caches the same versioned asset',()=>{
 const modulePath='./src/workouts/workout-share-card.js?v='+release.build;
 const strengthPath='./musculacao.js?v='+release.build;
 assert.ok(index.indexOf('src="'+modulePath+'"')<index.indexOf('src="'+strengthPath+'"'));
 assert.ok(serviceWorker.includes(modulePath));
 assert.match(shell,/NexfitWorkoutShareCard/);
 assert.match(shell,/completionShareSummary/);
 assert.match(shell,/createWorkoutShareCardBlob\(shareCardData\)/);
 assert.match(shell,/shareOrDownloadWorkoutCardBlob\(preparedShareBlob\)/);
 const capture=shell.indexOf('const shareCardData=workoutShareCard?.buildWorkoutShareCardData');
 const reset=shell.indexOf('session=null;sessionPlan=[];sessionExerciseRows=[];sessionSetLogs=[];',capture);
 assert.ok(capture>=0&&reset>capture,'share data must be captured before session arrays are cleared');
});
