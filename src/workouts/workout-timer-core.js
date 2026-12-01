/* NEXFIT | Pure elapsed-time calculation for workout timers. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutTimerCore=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function exerciseTimerElapsed(activeExerciseTimer,now=Date.now()){
  if(!activeExerciseTimer)return 0;
  return Math.max(0,(Number(activeExerciseTimer.elapsedSeconds)||0)+(activeExerciseTimer.running?Math.floor((now-activeExerciseTimer.startedAt)/1000):0));
 }
 return Object.freeze({exerciseTimerElapsed});
});
