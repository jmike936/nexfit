/* NEXFIT | Pure aggregation of previous exercise loads by stable identity and set number. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutPreviousLoadsBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildPreviousLoadsByExercise(logRows,identityByExerciseId){
  const nextLoads={};
  for(const row of logRows){
   const identity=identityByExerciseId.get(row.exercise_id),setNumber=Number(row.set_number),load=Number(row.load_kg);
   if(!identity||!Number.isInteger(setNumber)||setNumber<1||!Number.isFinite(load)||load<0)continue;
   if(!nextLoads[identity])nextLoads[identity]={};
   if(nextLoads[identity][setNumber]===undefined)nextLoads[identity][setNumber]=load;
  }
  return nextLoads;
 }
 return Object.freeze({buildPreviousLoadsByExercise});
});
