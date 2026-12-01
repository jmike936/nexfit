/* NEXFIT | Pure markup for an owned workout card. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitOwnedWorkoutCardView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderOwnedWorkoutCardMarkup(data,dependencies){
  const {normalizeHumanText,escapeHtml}=dependencies;
  const {program,workout,exercises,thumbnail,category,lastDate}=data;
  const image=thumbnail?'<img src="'+escapeHtml(thumbnail)+'" alt="" loading="lazy">':'<div class="training-card-placeholder" aria-hidden="true"><span>✦</span></div>';
  const executionInfo=lastDate?' <span style="font-size:10px;font-weight:500;color:#a0a99c">· Última execução registrada</span> <span style="font-size:11px;font-weight:600;color:#B7F34A">'+escapeHtml(lastDate)+'</span>':'';
  const description=(normalizeHumanText(program.title)||category)+(workout.description?' · '+normalizeHumanText(workout.description):'');
  return '<article class="training-card" data-training-card><button class="training-card-main" data-start-training="'+escapeHtml(program.id)+'" data-version="'+escapeHtml(program.current_version_id)+'" data-workout="'+escapeHtml(workout.id)+'">'+image+'<span class="training-card-copy"><strong>'+escapeHtml(normalizeHumanText(workout.title||'Treino'))+executionInfo+'</strong><small>'+escapeHtml(description)+' · '+exercises.length+' '+(exercises.length===1?'exercício':'exercícios')+'</small></span><span class="training-chevron" aria-label="Registrar atividade">›</span></button></article>';
 }
 return Object.freeze({renderOwnedWorkoutCardMarkup});
});
