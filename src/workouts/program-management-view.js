/* NEXFIT | Pure markup for program management rows. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitProgramManagementView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderProgramManagementMarkup(programs,dependencies){
  const {normalizeHumanText,escapeHtml,programCategory,editIcon,trashIcon,isAssignedProgramSource}=dependencies;
  return programs.length?programs.map(p=>{
   if(typeof isAssignedProgramSource==='function'&&isAssignedProgramSource(p)){
    return '<div class="training-management-row"><div><strong>'+escapeHtml(normalizeHumanText(p.title))+'</strong><small>'+escapeHtml(programCategory(p.description))+' · Programa recebido do profissional · Original preservado</small></div><div class="training-row-actions"><button class="btn alt" data-manage-program="'+escapeHtml(p.id)+'">Ver programa</button><button class="btn" data-fork-program="'+escapeHtml(p.id)+'">Criar cópia pessoal</button></div></div>';
   }
   return '<div class="training-management-row"><div><strong>'+escapeHtml(normalizeHumanText(p.title))+'</strong><small>'+escapeHtml(programCategory(p.description))+' · '+(p.source_program_id?'Cópia pessoal · ':'')+(p.is_public?'Público':'Privado')+'</small></div><div class="training-row-actions"><button class="btn alt" data-manage-program="'+escapeHtml(p.id)+'">Treinos e exercícios</button><button class="btn alt" data-toggle-public="'+escapeHtml(p.id)+'">'+(p.is_public?'Tornar privado':'Tornar público')+'</button><button class="icon-action" data-edit-program="'+escapeHtml(p.id)+'" title="Editar programa" aria-label="Editar programa">'+editIcon+'</button><button class="icon-action danger" data-archive-program="'+escapeHtml(p.id)+'" title="Excluir programa" aria-label="Excluir programa">'+trashIcon+'</button></div></div>';
  }).join(''):'<p class="muted">Nenhum programa vigente.</p>';
 }
 return Object.freeze({renderProgramManagementMarkup});
});
