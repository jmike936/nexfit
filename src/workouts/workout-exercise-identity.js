/* NEXFIT | Stable normalized identity for matching workout exercises. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutExerciseIdentity=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function exerciseIdentity(name){
  return String(name??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLocaleLowerCase('pt-BR');
 }
 return Object.freeze({exerciseIdentity});
});
