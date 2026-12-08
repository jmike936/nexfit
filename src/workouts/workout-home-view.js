/* NEXFIT | Focused content for each athlete workout tab. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutHomeView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderWorkoutHomeMarkup(activeTrainingTab,field){
  const tabs=[
   '<div class="training-tabs" role="tablist" aria-label="Treinos">',
   '<button type="button" class="'+(activeTrainingTab==='mine'?'active':'')+'" data-training-tab="mine">Meus Treinos</button>',
   '<button type="button" class="'+(activeTrainingTab==='models'?'active':'')+'" data-training-tab="models">Modelos</button>',
   '<button type="button" class="'+(activeTrainingTab==='evolution'?'active':'')+'" data-training-tab="evolution">Evolução</button>',
   '<button type="button" class="'+(activeTrainingTab==='agenda'?'active':'')+'" data-training-tab="agenda">Calendário</button>',
   '</div>'
  ].join('');
  if(activeTrainingTab==='agenda')return tabs+'<div id="weeklyTrainingSchedule"></div>';
  if(activeTrainingTab==='evolution')return tabs+'<div id="exerciseEvolution" class="training-programs">Carregando evolução…</div>';
  if(activeTrainingTab==='models')return tabs+
   '<div class="training-toolbar"><label for="programSearch">Buscar modelo</label><input id="programSearch" type="search" placeholder="Nome do programa"></div>'+
   '<div id="programList" class="training-programs">Carregando modelos…</div>';
  return tabs+
   '<div class="training-toolbar"><label for="programSearch">Buscar treino</label><input id="programSearch" type="search" placeholder="Nome do treino"></div>'+
   '<div id="programList" class="training-programs">Carregando treinos…</div>'+
   '<details class="training-secondary"><summary>Gerenciar Programas de Treino</summary>'+
   '<div class="panel training-form-panel"><h3>Criar programa</h3><label for="programCategory">Categoria</label><select id="programCategory"><option>Musculação</option><option>Natação</option><option>Corrida</option><option>Pedal</option><option>Ciclismo</option><option>Caminhada</option><option>Funcional</option><option>Cross training</option><option>Outra</option></select>'+field('programTitle','Nome do programa','Ex.: Hipertrofia — bloco 1')+'<label for="programDesc">Descrição</label><textarea id="programDesc" rows="2" placeholder="Objetivo e observações"></textarea><button class="btn" id="createProgram">Criar programa</button><div id="professionalProgramFields" style="display:none"><hr><h3>Enviar programa a outro atleta</h3>'+field('athleteEmail','E-mail do atleta','aluno@email.com','email')+'<button class="btn alt" id="createForAthlete" type="button">Enviar programa</button></div></div>'+
   '<div id="programManagement" class="training-program-management"></div></details>'+
   '<details class="training-secondary" id="trainingManagementDetails"><summary>Gerenciar Treinos</summary>'+
   '<div class="panel training-form-panel"><h3>Criar treino dentro de um programa</h3><label for="workoutProgram">Programa vigente</label><select id="workoutProgram"><option value="">Selecione um programa</option></select>'+field('workoutTitle','Nome do treino','Ex.: Treino A — Peito e tríceps')+'<label for="workoutDescription">Descrição (opcional)</label><textarea id="workoutDescription" rows="2" placeholder="Observações"></textarea><button class="btn" id="createWorkout" type="button">Criar treino</button></div>'+
   '<div id="trainingManagement" class="training-program-management"></div></details>'+
   '<details class="training-secondary" id="professionalAccessDetails"><summary>Acessos profissionais e notificações</summary><div class="panel" id="professionalAccessPanel"><div id="professionalRequestControls"><div class="rowf"><div>'+field('professionalEmail','Solicitar acesso como profissional','personal@email.com','email')+'</div><div><label for="accessType">Permissão solicitada</label><select id="accessType"><option value="view">Visualizar histórico</option><option value="manage">Gerenciar meus programas</option></select></div></div><button class="btn alt" id="requestAccess">Solicitar acesso ao atleta</button></div><div id="accessList"></div><h3>Notificações</h3><div id="notifications" class="muted">Carregando…</div></div></details>';
 }
 return Object.freeze({renderWorkoutHomeMarkup});
});
