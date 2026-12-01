/* NEXFIT | Pure markup for training management rows. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitTrainingManagementView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderTrainingManagementMarkup(workouts,programByVersion,dependencies){
  const {normalizeHumanText,escapeHtml,programCategory,editIcon,trashIcon}=dependencies;
  const rows=[];
  for(const workout of workouts){
   const program=programByVersion.get(String(workout.version_id));
   if(!program)continue;
   rows.push('<div class="training-management-row"><div><strong>'+escapeHtml(normalizeHumanText(workout.title||'Treino'))+'</strong><small>'+escapeHtml(normalizeHumanText(program.title))+' · '+escapeHtml(programCategory(program.description))+'</small></div><div class="training-row-actions"><button class="icon-action" data-edit-training="'+escapeHtml(program.id)+'" data-training-identity="'+escapeHtml(workout.identity_id)+'" title="Editar em uma nova versão" aria-label="Editar em uma nova versão">'+editIcon+'</button><button class="icon-action danger" data-delete-training="'+escapeHtml(program.id)+'" data-training-identity="'+escapeHtml(workout.identity_id)+'" title="Remover em uma nova versão" aria-label="Remover em uma nova versão">'+trashIcon+'</button></div></div>');
  }
  return rows.length?'<p class="muted">As alterações são preparadas em uma nova versão. O programa vigente só muda após a confirmação do atleta.</p>'+rows.join(''):'<p class="muted">Nenhum treino nos programas vigentes.</p>';
 }
 return Object.freeze({renderTrainingManagementMarkup});
});
