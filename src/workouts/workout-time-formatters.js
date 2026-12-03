/* NEXFIT | Pure workout duration formatters. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutTimeFormatters=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function formatWorkoutTime(seconds){
  const value=Math.max(0,Math.floor(Number(seconds)||0));
  const hours=Math.floor(value/3600),minutes=Math.floor((value%3600)/60),remainingSeconds=value%60;
  return [hours,minutes,remainingSeconds].map(part=>String(part).padStart(2,'0')).join(':');
 }
 return Object.freeze({formatWorkoutTime});
});
