/* NEXFIT | Local program ownership predicate (not a server authorization boundary). */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutProgramAccess=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function canManageProgramLocally(program,user){
  return !!user&&(program.athlete_id===user.id||program.created_by===user.id);
 }
 return Object.freeze({canManageProgramLocally});
});
