/* NEXFIT | Pure options markup for the workout program selector. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitProgramSelectorView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderWorkoutProgramSelectorOptions(programs,dependencies){
  const {escapeHtml,programCategory,normalizeHumanText}=dependencies;
  return '<option value="">Selecione um programa</option>'+programs.map(program=>'<option value="'+escapeHtml(program.id)+'">'+escapeHtml(programCategory(program.description)+' · '+normalizeHumanText(program.title))+'</option>').join('');
 }
 return Object.freeze({renderWorkoutProgramSelectorOptions});
});
