/* NEXFIT | Pure workout duration formatters. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutTimeFormatters=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function formatWorkoutTime(seconds){
  const value=Math.max(0,Math.floor(Number(seconds)||0));
  return String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');
 }
 return Object.freeze({formatWorkoutTime});
});
