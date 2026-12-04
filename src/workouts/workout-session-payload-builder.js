/* NEXFIT | Pure builder for a new workout session payload. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutSessionPayloadBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildWorkoutSessionPayload({id,athleteId,programId,versionId,subworkoutId,startedAt}={}){
  if(!id||!athleteId||!programId||!versionId||!subworkoutId||!startedAt)throw new TypeError('Identidade, programa, versão, treino e data de início são obrigatórios.');
  return {id,athlete_id:athleteId,program_id:programId,version_id:versionId,subworkout_id:subworkoutId,started_at:startedAt,status:'in_progress',session_rpe:null};
 }
 return Object.freeze({buildWorkoutSessionPayload});
});