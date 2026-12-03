'use strict';
const {test,expect}=require('@playwright/test');

test('renders the workout share card as a real PNG file in Chromium',async({page})=>{
 await page.goto('/tests/browser/fixtures/offline-sync.html');
 await page.addScriptTag({path:'src/workouts/workout-share-card-builder.js'});
 const result=await page.evaluate(async()=>{
  const artifact=await window.NexfitWorkoutShareCardBuilder.createWorkoutShareImageFile({
   workoutTitle:'Treino de validação',
   finishedAt:'2026-12-03T12:00:00.000Z',
   durationSeconds:2730,
   totalVolumeKg:1240.5,
   completedSets:8,
   totalSets:10,
   completedExercises:4,
   totalExercises:5,
   exerciseSummaries:[{
    exerciseName:'Agachamento',
    completedSets:3,
    totalSets:3,
    totalVolumeKg:1240.5,
    totalTimedSeconds:0
   }],
   personalRecords:[{
    exerciseName:'Agachamento',
    records:[{type:'load',label:'Carga',value:80.5}]
   }],
   synced:false
  });
  const bytes=Array.from(new Uint8Array(await artifact.blob.arrayBuffer()).slice(0,8));
  return {
   filename:artifact.filename,
   fileName:artifact.file?.name||null,
   fileType:artifact.file?.type||null,
   blobType:artifact.blob.type,
   size:artifact.blob.size,
   bytes
  };
 });
 expect(result.filename).toMatch(/^nexfit-treino-\d{8}\.png$/);
 expect(result.fileName).toBe(result.filename);
 expect(result.fileType).toBe('image/png');
 expect(result.blobType).toBe('image/png');
 expect(result.size).toBeGreaterThan(10000);
 expect(result.bytes).toEqual([137,80,78,71,13,10,26,10]);
});
