/* NEXFIT | Pure builder for a completed workout set log row. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutSetLogBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildWorkoutSetLogRow({sessionId,item,reps,load='',isTimed=false,timedSeconds=0,effortType='none',effortNumber=null,completedAt}={}){
  if(!sessionId||!item?.exercise?.id||!Number.isInteger(item.setIndex)||item.setIndex<0)throw new TypeError('Sessão e série atual são obrigatórias.');
  if(typeof completedAt!=='string'||!completedAt)throw new TypeError('Data de conclusão é obrigatória.');
  return {
   session_id:sessionId,
   exercise_id:item.exercise.id,
   set_number:item.setIndex+1,
   reps_completed:Number(reps),
   load_kg:isTimed?null:(load===''?(item.set?.load_kg??null):Number(load)),
   duration_seconds:isTimed?timedSeconds:null,
   rpe:effortType==='rpe'?effortNumber:null,
   rir:effortType==='rir'?effortNumber:null,
   completed_at:completedAt
  };
 }
 return Object.freeze({buildWorkoutSetLogRow});
});