/* NEXFIT | Activity dates indexed by their linked workout session. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutActivitySessionIndex=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildActivityDateBySession(activities){
  return new Map((activities||[]).map(activity=>({
   sessionId:(activity.notes||'').match(/\[NEXFIT_SESSION:([a-f0-9-]+)\]/i)?.[1],
   date:String(activity.activity_date||'').slice(0,10)
  })).filter(item=>item.sessionId&&/^\d{4}-\d{2}-\d{2}$/.test(item.date)).map(item=>[item.sessionId,item.date]));
 }
 return Object.freeze({buildActivityDateBySession});
});
