/* NEXFIT | Pure workout program modality parser. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutProgramCategory=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function programCategory(description){
  return String(description||'').match(/\[MODALIDADE:\s*([^\]]+)\]/i)?.[1]?.trim()||'Musculação';
 }
 return Object.freeze({programCategory});
});
