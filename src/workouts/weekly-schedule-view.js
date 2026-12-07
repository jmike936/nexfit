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
 function dateKey(date){
  if(typeof date==='string'&&parseDateOnly(date))return date;
  const value=date instanceof Date?date:new Date(date);
  if(!Number.isFinite(value.getTime()))return null;
  return String(value.getFullYear()).padStart(4,'0')+'-'+String(value.getMonth()+1).padStart(2,'0')+'-'+String(value.getDate()).padStart(2,'0');
 }
 function shiftDate(dateOnly,days){
  const date=parseDateOnly(dateOnly);if(!date)return null;
  date.setTime(date.getTime()+days*DAY_MS);return date.toISOString().slice(0,10);
 }
 function getWeekRange(referenceDate=new Date(),offset=0){
  const today=dateKey(referenceDate);if(!today)throw new TypeError('Data de referência inválida.');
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
 function renderWeeklyScheduleMarkup({week,slots=[],programs=[],workouts=[],canEdit=false,notice=''}={}){
  if(!week||!parseDateOnly(week.start)||!parseDateOnly(week.end))throw new TypeError('Semana inválida.');
  const programOptions=programs.map(program=>'<option value="'+escapeHtml(program.id)+'" data-version-id="'+escapeHtml(program.current_version_id)+'">'+escapeHtml(program.title||'Programa')+'</option>').join('');
  const workoutOptions=workouts.map(workout=>'<option value="'+escapeHtml(workout.id)+'" data-program-id="'+escapeHtml(workout.program_id)+'" data-version-id="'+escapeHtml(workout.version_id)+'">'+escapeHtml(workout.title||'Treino')+'</option>').join('');
  const rows=slots.slice().sort((a,b)=>String(a.planned_for).localeCompare(String(b.planned_for))).map(slot=>'<article class="weekly-agenda-slot"><div><strong>'+escapeHtml(formatDateLabel(slot.planned_for,{weekday:true}))+'</strong><span>'+escapeHtml(slot.workout_title||'Treino')+'</span><small>'+escapeHtml(slot.program_title||'Programa')+'</small></div></article>').join('');
  const editableStart=week.start<week.today?week.today:week.start;
  const form=canEdit?'<form id="weeklyScheduleForm" class="weekly-agenda-form"><div class="weekly-agenda-fields"><label>Data<input id="weeklyScheduleDate" name="planned_for" type="date" min="'+escapeHtml(editableStart)+'" max="'+escapeHtml(week.end)+'" value="'+escapeHtml(week.start)+'" required></label><label>Programa<select id="weeklyScheduleProgram" required><option value="">Selecione</option>'+programOptions+'</select></label><label>Treino<select id="weeklyScheduleWorkout" required><option value="">Selecione</option>'+workoutOptions+'</select></label></div><button class="btn" id="weeklyScheduleSave" type="submit" '+(!programs.length||!workouts.length?'disabled':'')+'>Adicionar à agenda</button></form>':'';
  const noPrograms=canEdit&&!programs.length?'<p class="muted">Para montar a agenda, primeiro crie um programa ativo com pelo menos um treino.</p>':'';
  const content=rows?'<div class="weekly-agenda-list">'+rows+'</div>':'<div class="weekly-agenda-empty"><strong>Nenhum treino planejado nesta semana</strong><span>Adicione os treinos nas datas em que pretende realizá-los. Dias sem treino ficam livres.</span></div>';
  return '<section class="weekly-agenda"><header class="weekly-agenda-header"><div><div class="eyebrow">PLANEJAMENTO</div><h3>Agenda semanal</h3><p>'+escapeHtml(formatDateLabel(week.start))+' – '+escapeHtml(formatDateLabel(week.end))+'</p></div><div class="weekly-agenda-nav"><button type="button" data-agenda-week="-1" aria-label="Semana anterior">‹</button><button type="button" data-agenda-week="0">Hoje</button><button type="button" data-agenda-week="1" aria-label="Próxima semana">›</button></div></header>'+(notice?'<p class="weekly-agenda-notice" role="status">'+escapeHtml(notice)+'</p>':'')+form+noPrograms+content+'</section>';
 }
 return Object.freeze({parseDateOnly,dateKey,shiftDate,getWeekRange,formatDateLabel,renderWeeklyScheduleMarkup});
});
