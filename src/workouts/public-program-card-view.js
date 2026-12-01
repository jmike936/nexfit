/* NEXFIT | Pure markup for a public program catalog card. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitPublicProgramCardView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderPublicProgramCardMarkup(program,workouts,dependencies){
  const {programCategory,normalizeHumanText,escapeHtml}=dependencies;
  const exerciseCount=workouts.reduce((count,workout)=>count+(workout.training_exercises||[]).length,0);
  const category=programCategory(program.description);
  const description=(program.description||'').replace(/\[MODALIDADE:[^\]]+\]\s*/i,'').trim();
  return '<article class="training-card model-program-card"><div class="training-card-main"><div class="training-card-placeholder" aria-hidden="true"><span>✦</span></div><span class="training-card-copy"><strong>'+escapeHtml(normalizeHumanText(program.title))+'</strong><span>'+escapeHtml(category)+(description?' · '+escapeHtml(description):'')+'</span><small>'+workouts.length+' '+(workouts.length===1?'treino':'treinos')+' · '+exerciseCount+' '+(exerciseCount===1?'exercício':'exercícios')+'</small></span></div><div class="model-workout-preview">'+workouts.slice(0,4).map((workout,index)=>'<span>'+escapeHtml(workout.title||'Treino '+(index+1))+'</span>').join('')+'</div><button class="btn model-copy-button" data-copy-public="'+escapeHtml(program.id)+'">Adicionar ao meu perfil</button></article>';
 }
 return Object.freeze({renderPublicProgramCardMarkup});
});
