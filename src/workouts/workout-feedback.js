/* NEXFIT | Execution feedback controller with injectable browser dependencies. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutFeedback=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function createExecutionFeedbackController({getElement,setTimeoutFn,clearTimeoutFn}){
  let feedbackTimer=null;
  function setExecutionFeedback(message,state='info'){
   const feedback=getElement('executionFeedback');if(!feedback)return;
   feedback.textContent=message;feedback.dataset.state=state;
   if(feedbackTimer)clearTimeoutFn(feedbackTimer);
   if(state!=='error')feedbackTimer=setTimeoutFn(()=>{if(feedback.isConnected)feedback.textContent=''},6500);
  }
  return Object.freeze({setExecutionFeedback});
 }
 return Object.freeze({createExecutionFeedbackController});
});
