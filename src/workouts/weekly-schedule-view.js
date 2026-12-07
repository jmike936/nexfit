/* NEXFIT | Weekly training schedule markup and date-only helpers. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWeeklyScheduleView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const DAY_MS=86400000;
 function parseDateOnly(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
  const [year,month,day]=value.split('-').map(Number),date=new Date(0);
  date.setUTCHours(0,0,0,0);date.setUTCFullYear(year,month-1,day);
  return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day?date:null;
 }
 function dateKey(date,timeZone){
  if(typeof date==='string'&&parseDateOnly(date))return date;
  const value=date instanceof Date?date:new Date(date);
  if(!Number.isFinite(value.getTime()))return null;
  if(typeof timeZone==='string'&&timeZone.trim()){
   const parts=new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(value);
   const fields=Object.fromEntries(parts.map(part=>[part.type,part.value]));
   return fields.year+'-'+fields.month+'-'+fields.day;
  }
  return String(value.getFullYear()).padStart(4,'0')+'-'+String(value.getMonth()+1).padStart(2,'0')+'-'+String(value.getDate()).padStart(2,'0');
 }
 function shiftDate(dateOnly,days){
  const date=parseDateOnly(dateOnly);if(!date)return null;
  date.setTime(date.getTime()+days*DAY_MS);return date.toISOString().slice(0,10);
 }
 function getWeekRange(referenceDate=new Date(),offset=0,timeZone){
  const today=dateKey(referenceDate,timeZone);if(!today)throw new TypeError('Data de referência inválida.');
  const date=parseDateOnly(today),day=(date.getUTCDay()+6)%7;
  date.setUTCDate(date.getUTCDate()-day+Number(offset||0)*7);
  const start=date.toISOString().slice(0,10);
  return {start,end:shiftDate(start,6),today};
 }
 function formatDateLabel(value,options={}){
  const date=parseDateOnly(value);if(!date)return '';
  return new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC',weekday:options.weekday?'short':undefined,day:'2-digit',month:'short'}).format(date);
 }
 function escapeHtml(value){
  return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 }
 function renderProfessionalAthleteSelector(athletes=[],selectedAthleteId=''){
  const byId=new Map();
  (Array.isArray(athletes)?athletes:[]).forEach(item=>{
   const id=String(typeof item==='string'?item:(item?.athlete_id||item?.id)||'').trim();
   if(!id)return;
   const displayName=String(typeof item==='object'?(item?.display_name||item?.name||''):'').normalize('NFC').replace(/\s+/gu,' ').trim();
   const previous=byId.get(id);
   if(!previous||(!previous.displayName&&displayName))byId.set(id,{id,displayName});
  });
  const rows=[...byId.values()].sort((a,b)=>a.displayName&&b.displayName?a.displayName.localeCompare(b.displayName,'pt-BR')||a.id.localeCompare(b.id):a.displayName?-1:b.displayName?1:a.id.localeCompare(b.id));
  if(!rows.length)return '';
  const nameCounts=new Map();rows.forEach(row=>{if(row.displayName)nameCounts.set(row.displayName,(nameCounts.get(row.displayName)||0)+1)});
  const options=rows.map((row,index)=>{
   const label=row.displayName?(nameCounts.get(row.displayName)>1?row.displayName+' · '+row.id.slice(-6):row.displayName):'Atleta vinculado '+(index+1);
   return '<option value="'+escapeHtml(row.id)+'"'+(row.id===selectedAthleteId?' selected':'')+'>'+escapeHtml(label)+'</option>';
  }).join('');
  return '<div class="weekly-agenda-athlete-picker"><label for="weeklyScheduleAthleteSelect">Agenda do atleta<select id="weeklyScheduleAthleteSelect">'+options+'</select></label><small>Consulta somente leitura conforme o vínculo profissional ativo.</small></div>';
 }
 function renderWeeklyScheduleMarkup({week,slots=[],programs=[],workouts=[],canEdit=false,canManageExisting=false,notice='',timeZone='',detectedTimeZone='',showTimeZoneSetup=false,timeZoneReadOnly=false,adherence=null}={}){
  if(!week||!parseDateOnly(week.start)||!parseDateOnly(week.end))throw new TypeError('Semana inválida.');
  const programOptions=programs.map(program=>'<option value="'+escapeHtml(program.id)+'" data-version-id="'+escapeHtml(program.current_version_id)+'">'+escapeHtml(program.title||'Programa')+'</option>').join('');
  const workoutOptions=workouts.map(workout=>'<option value="'+escapeHtml(workout.id)+'" data-program-id="'+escapeHtml(workout.program_id)+'" data-version-id="'+escapeHtml(workout.version_id)+'">'+escapeHtml(workout.title||'Treino')+'</option>').join('');
  const rows=slots.slice().sort((a,b)=>String(a.planned_for).localeCompare(String(b.planned_for))).map(slot=>{
   const cancelled=slot.status==='cancelled';
   const actions=canManageExisting&&!cancelled&&slot.planned_for>week.today
    ?'<div class="weekly-agenda-actions"><form data-agenda-reschedule="'+escapeHtml(slot.id)+'"><input type="date" data-agenda-reschedule-date min="'+escapeHtml(shiftDate(week.today,1))+'" max="'+escapeHtml(week.end)+'" value="'+escapeHtml(slot.planned_for)+'" aria-label="Nova data do treino"><button type="submit">Remarcar</button></form><button type="button" class="weekly-agenda-cancel" data-agenda-cancel="'+escapeHtml(slot.id)+'">Cancelar</button></div>'
    :cancelled?'<small class="weekly-agenda-cancelled">Cancelado</small>':'';
   return '<article class="weekly-agenda-slot"><div><strong>'+escapeHtml(formatDateLabel(slot.planned_for,{weekday:true}))+'</strong><span>'+escapeHtml(slot.workout_title||'Treino')+'</span><small>'+escapeHtml(slot.program_title||'Programa')+'</small></div>'+actions+'</article>';
  }).join('');
  const tomorrow=week.today?shiftDate(week.today,1):week.start;
  const editableStart=week.start>tomorrow?week.start:tomorrow;
  const form=canEdit?'<form id="weeklyScheduleForm" class="weekly-agenda-form"><div class="weekly-agenda-fields"><label>Data<input id="weeklyScheduleDate" name="planned_for" type="date" min="'+escapeHtml(editableStart)+'" max="'+escapeHtml(week.end)+'" value="'+escapeHtml(week.start)+'" required></label><label>Programa<select id="weeklyScheduleProgram" required><option value="">Selecione</option>'+programOptions+'</select></label><label>Treino<select id="weeklyScheduleWorkout" required><option value="">Selecione</option>'+workoutOptions+'</select></label><label>Repetir<select id="weeklyScheduleRepeat" name="repeat_weeks"><option value="1">Não repetir</option><option value="2">2 semanas</option><option value="4">4 semanas</option><option value="8">8 semanas</option><option value="12">12 semanas</option></select></label></div><button class="btn" id="weeklyScheduleSave" type="submit" '+(!programs.length||!workouts.length?'disabled':'')+'>Adicionar à agenda</button></form>':'';
  const noPrograms=canEdit&&!programs.length?'<p class="muted">Para montar a agenda, primeiro crie um programa ativo com pelo menos um treino.</p>':'';
  const timezoneForm=showTimeZoneSetup?'<form id="weeklyScheduleTimeZoneForm" class="weekly-timezone-form"><label>Fuso horário IANA<input id="weeklyScheduleTimeZone" name="time_zone" type="text" maxlength="64" value="'+escapeHtml(timeZone||detectedTimeZone)+'" placeholder="America/Fortaleza" required></label><button class="btn alt" type="submit">Salvar fuso horário</button><small>Confirme o fuso usado para converter os horários das sessões em datas locais</small></form>':'';
  let adherenceMarkup='';
  if(adherence?.available){
   const percent=adherence.percent===null?'—':adherence.percent+'%';
   adherenceMarkup='<section class="weekly-adherence-card"><div><span class="eyebrow">ADERÊNCIA DA SEMANA</span><strong>'+escapeHtml(percent)+'</strong><small>'+adherence.completedCount+' de '+adherence.dueCount+' treinos vencidos concluídos</small></div><div class="weekly-adherence-stats"><span>Próximos <b>'+adherence.upcomingCount+'</b></span><span>Não realizados <b>'+adherence.missedCount+'</b></span><span>Extras <b>'+adherence.extraCompletedCount+'</b></span></div></section>';
  }else if(adherence?.reason==='no-plan'){
   adherenceMarkup='<section class="weekly-adherence-card"><strong>Sem planejamento cadastrado</strong><small>Inclua os treinos previstos para calcular a aderência. Dias de descanso não entram no cálculo.</small></section>';
  }else if(adherence?.reason==='incomplete-data'){
   adherenceMarkup='<section class="weekly-adherence-card"><strong>Aderência indisponível</strong><small>Não foi possível confirmar todos os dados da semana. Nenhum percentual parcial foi calculado.</small></section>';
  }else{
   adherenceMarkup='<section class="weekly-adherence-card"><strong>'+(timeZoneReadOnly?'Fuso horário do atleta não confirmado':'Configure seu fuso horário')+'</strong><small>'+(timeZoneReadOnly?'A aderência não será calculada até que o atleta confirme o fuso local.':'O percentual só aparece depois que o fuso local do atleta estiver confirmado.')+'</small></section>';
  }
  const content=rows?'<div class="weekly-agenda-list">'+rows+'</div>':'<div class="weekly-agenda-empty"><strong>Nenhum treino planejado nesta semana</strong><span>Adicione os treinos nas datas em que pretende realizá-los. Dias sem treino ficam livres.</span></div>';
  return '<section class="weekly-agenda"><header class="weekly-agenda-header"><div><div class="eyebrow">PLANEJAMENTO</div><h3>Agenda semanal</h3><p>'+escapeHtml(formatDateLabel(week.start))+' – '+escapeHtml(formatDateLabel(week.end))+'</p></div><div class="weekly-agenda-nav"><button type="button" data-agenda-week="-1" aria-label="Semana anterior">‹</button><button type="button" data-agenda-week="0">Hoje</button><button type="button" data-agenda-week="1" aria-label="Próxima semana">›</button></div></header>'+(notice?'<p class="weekly-agenda-notice" role="status">'+escapeHtml(notice)+'</p>':'')+timezoneForm+adherenceMarkup+form+noPrograms+content+'</section>';
 }
 return Object.freeze({parseDateOnly,dateKey,shiftDate,getWeekRange,formatDateLabel,renderProfessionalAthleteSelector,renderWeeklyScheduleMarkup});
});
