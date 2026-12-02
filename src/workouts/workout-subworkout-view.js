/* NEXFIT | Pure markup for a workout inside a program. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutSubworkoutView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderWorkoutSubworkoutMarkup(workout,sessionCount,exercises,dependencies){
  const {normalizeHumanText,escapeHtml,formatWorkoutTime,editIcon,trashIcon,readOnly=false}=dependencies;
  const workoutActions=readOnly?'':'<button class="icon-action" data-edit-sub="'+workout.id+'" data-workout-identity="'+escapeHtml(workout.identity_id)+'" title="Editar em nova versão" aria-label="Editar em nova versão">'+editIcon+'</button><button class="icon-action danger" data-delete-sub="'+workout.id+'" data-workout-identity="'+escapeHtml(workout.identity_id)+'" title="Remover em nova versão" aria-label="Remover em nova versão">'+trashIcon+'</button>';
  const addExerciseAction=readOnly?'':'<button class="btn alt" data-add-ex="'+workout.id+'" data-workout-identity="'+escapeHtml(workout.identity_id)+'">Adicionar exercício</button>';
  return '<div class="panel"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3>'+escapeHtml(normalizeHumanText(workout.title))+'</h3><span class="tag">'+sessionCount+' '+(sessionCount===1?'treino registrado':'treinos registrados')+'</span>'+workoutActions+'</div><p class="muted">'+escapeHtml(workout.description||'')+'</p>'+exercises.map((e,i)=>'<div class="item"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><strong>'+ (i+1)+'. '+escapeHtml(normalizeHumanText(e.name))+'</strong>'+(readOnly?'':'<span><button class="icon-action" data-edit-ex="'+e.id+'" data-workout-identity="'+escapeHtml(workout.identity_id)+'" data-exercise-identity="'+escapeHtml(e.identity_id)+'" title="Editar em nova versão" aria-label="Editar em nova versão">'+editIcon+'</button><button class="icon-action danger" data-delete-ex="'+e.id+'" data-workout-identity="'+escapeHtml(workout.identity_id)+'" data-exercise-identity="'+escapeHtml(e.identity_id)+'" title="Remover em nova versão" aria-label="Remover em nova versão">'+trashIcon+'</button></span>')+'</div><div class="muted">'+(e.sets||[]).map(x=>(x.mode==='countdown'?formatWorkoutTime(x.target_seconds)+' alvo':x.mode==='stopwatch'?'Cronômetro livre':(x.reps??'—')+' reps'+(x.load_kg!=null?' · '+x.load_kg+' kg':''))).join(' / ')+' · descanso '+e.rest_seconds+'s</div></div>').join('')+addExerciseAction+'<button class="btn" data-start="'+workout.id+'">Iniciar treino</button></div>';
 }
 return Object.freeze({renderWorkoutSubworkoutMarkup});
});
