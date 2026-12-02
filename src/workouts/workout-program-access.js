/* NEXFIT | Local program ownership predicate (not a server authorization boundary). */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutProgramAccess=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function canManageProgramLocally(program,user){
  return !!user&&!!program&&(program.athlete_id===user.id||program.created_by===user.id);
 }
 function isAssignedProgramSource(program,user){
  return !!user&&!!program&&String(program.athlete_id)===String(user.id)&&String(program.created_by)!==String(user.id)&&!program.source_program_id;
 }
 function canEditProgramLocally(program,user){
  return canManageProgramLocally(program,user)&&!isAssignedProgramSource(program,user);
 }
 return Object.freeze({canManageProgramLocally,isAssignedProgramSource,canEditProgramLocally});
});
