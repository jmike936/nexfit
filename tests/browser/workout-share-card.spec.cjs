'use strict';
const {test,expect}=require('@playwright/test');
const path=require('node:path');

async function loadShareCard(page){
 await page.goto('about:blank');
 await page.addScriptTag({path:path.resolve(__dirname,'../../src/workouts/workout-share-card.js')});
}

function fixtureData(){
 return {
  summary:{
   workoutTitle:'Treino de teste',
   finishedAt:'2026-12-02T12:00:00.000Z',
   durationSeconds:3600,
   completedSets:2,
   personalRecords:[]
  },
  exercises:[{id:'squat',name:'Agachamento'}],
  setLogs:[
   {exercise_id:'squat',load_kg:50,reps_completed:10},
   {exercise_id:'squat',load_kg:50,reps_completed:8}
  ]
 };
}

test('Chromium creates a real 1080x1350 PNG from the workout summary',async({page})=>{
 await loadShareCard(page);
 const result=await page.evaluate(async(input)=>{
  const api=window.NexfitWorkoutShareCard;
  const data=api.buildWorkoutShareCardData(input);
  const blob=await api.createWorkoutShareCardBlob(data);
  const bitmap=await createImageBitmap(blob);
  const output={type:blob.type,size:blob.size,width:bitmap.width,height:bitmap.height,volumeKg:data.volumeKg};
  bitmap.close();
  return output;
 },fixtureData());
 expect(result.type).toBe('image/png');
 expect(result.size).toBeGreaterThan(0);
 expect(result.width).toBe(1080);
 expect(result.height).toBe(1350);
 expect(result.volumeKg).toBe(900);
});

test('Chromium downloads the generated PNG when native file sharing is unavailable',async({page})=>{
 await loadShareCard(page);
 const downloadPromise=page.waitForEvent('download');
 await page.evaluate(async(input)=>{
  const api=window.NexfitWorkoutShareCard;
  const data=api.buildWorkoutShareCardData(input);
  await api.shareOrDownloadWorkoutCard(data,{navigatorRef:{},FileCtor:null});
 },fixtureData());
 const download=await downloadPromise;
 expect(download.suggestedFilename()).toBe('nexfit-resumo-treino.png');
});
