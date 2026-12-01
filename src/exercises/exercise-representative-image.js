/* NEXFIT | Pure selector for representative exercise images. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitExerciseRepresentativeImage=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function selectRepresentativeImage(workout,exercises,catalogById,{muscleFocus,normalizeMuscle}){
  const focus=muscleFocus(workout);
  const candidates=exercises.map(exercise=>({exercise,catalog:catalogById.get(String(exercise.catalog_exercise_id||''))}))
   .filter(item=>/^https:\/\//i.test(item.catalog?.demonstration_image_url||'')||/^https:\/\//i.test(item.exercise?.media_url||''));
  if(!candidates.length)return '';
  if(focus.length){
   const matching=candidates.find(item=>{
    const muscles=(item.catalog?.primary_muscles||[]).map(normalizeMuscle);
    return muscles.some(muscle=>focus.some(group=>group.some(alias=>muscle.includes(normalizeMuscle(alias)))));
   });
   if(matching)return matching.catalog?.demonstration_image_url||matching.exercise.media_url||'';
  }
  const catalogImage=candidates.find(item=>item.catalog?.demonstration_image_url)?.catalog?.demonstration_image_url;
  return catalogImage||candidates.find(item=>item.exercise?.media_url)?.exercise.media_url||'';
 }
 return Object.freeze({selectRepresentativeImage});
});
