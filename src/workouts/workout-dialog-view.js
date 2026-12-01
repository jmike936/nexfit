/* NEXFIT | Pure markup for the workout action dialog. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutDialogView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderWorkoutDialogMarkup({title,message,confirmLabel='Confirmar',cancelLabel='Cancelar',danger=false,input=null},escapeHtml){
  const inputType=input?.type==='text'?'text':'number';
  const inputAttrs=input?(' type="'+inputType+'"'+(inputType==='number'?' min="'+escapeHtml(input.min??'')+'" step="'+escapeHtml(input.step??'any')+'" inputmode="decimal"':' maxlength="'+escapeHtml(input.maxLength??160)+'" autocomplete="off"')+' placeholder="'+escapeHtml(input.placeholder||'')+'" value="'+escapeHtml(input.value??'')+'"'):'';
  return '<section class="workout-dialog" role="dialog" aria-modal="true" aria-labelledby="workoutDialogTitle" aria-describedby="workoutDialogMessage"><div class="workout-dialog-mark '+(danger?'danger':'')+'">'+(danger?'!':'✓')+'</div><h2 id="workoutDialogTitle">'+escapeHtml(title)+'</h2><p id="workoutDialogMessage">'+escapeHtml(message)+'</p>'+(input?'<label class="workout-dialog-input-label" for="workoutDialogInput">'+escapeHtml(input.label)+'</label><input id="workoutDialogInput" class="workout-dialog-input"'+inputAttrs+' required>' : '')+'<div class="workout-dialog-actions"><button type="button" class="workout-dialog-cancel">'+escapeHtml(cancelLabel)+'</button><button type="button" class="workout-dialog-confirm '+(danger?'danger':'')+'">'+escapeHtml(confirmLabel)+'</button></div></section>';
 }
 return Object.freeze({renderWorkoutDialogMarkup});
});
