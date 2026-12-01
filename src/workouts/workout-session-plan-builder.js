/* NEXFIT | Pure builder for the ordered plan of workout sets. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutSessionPlanBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildWorkoutSessionPlan(exercises=[]){
  if(!Array.isArray(exercises))throw new TypeError('A lista de exercícios deve ser um array.');
  const plan=[];
  exercises.forEach((exercise,exerciseIndex)=>(exercise?.sets||[]).forEach((set,setIndex)=>plan.push({exercise,exerciseIndex,set,setIndex})));
  return plan;
 }
 return Object.freeze({buildWorkoutSessionPlan});
});