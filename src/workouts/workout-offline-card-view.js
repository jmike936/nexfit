/* NEXFIT | Pure markup for an offline workout card. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutOfflineCardView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderOfflineWorkoutCardMarkup(snapshot,dependencies){
  const {normalizeHumanText,escapeHtml}=dependencies;
  const subworkout=snapshot.subworkout||{},program=snapshot.program||{},exercises=snapshot.exercises||[];
  return '<article class="training-card"><button class="training-card-main" data-offline-workout="'+escapeHtml(subworkout.id)+'"><div class="training-card-placeholder">↻</div><span class="training-card-copy"><strong>'+escapeHtml(normalizeHumanText(subworkout.title||'Treino'))+'</strong><small>'+escapeHtml(normalizeHumanText(program.title||'Programa'))+' · '+exercises.length+' exercícios</small></span><span class="training-chevron">›</span></button></article>';
 }
 return Object.freeze({renderOfflineWorkoutCardMarkup});
});
