/* NEXFIT | Resolve exercise guidance with cached catalog metadata. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutExerciseGuidanceResolver=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function resolveWorkoutExerciseGuidance(exercise,libraryItems,exerciseSearchKey){
  if(!exercise||!Array.isArray(libraryItems)||typeof exerciseSearchKey!=='function')return exercise;
  const catalogId=String(exercise.catalog_exercise_id);
  const canonical=libraryItems.find(entry=>String(entry.id)===catalogId)||libraryItems.find(entry=>exerciseSearchKey(entry.name)===exerciseSearchKey(exercise.name));
  if(!canonical)return exercise;
  return {
   ...exercise,
   media_url:canonical.demonstration_image_url||exercise.media_url,
   media_end_url:canonical.demonstration_end_image_url||exercise.media_end_url,
   execution_instructions:canonical.execution_instructions||exercise.execution_instructions,
   primary_muscles:canonical.primary_muscles||exercise.primary_muscles,
   secondary_muscles:canonical.secondary_muscles||exercise.secondary_muscles
  };
 }
 return Object.freeze({resolveWorkoutExerciseGuidance});
});
