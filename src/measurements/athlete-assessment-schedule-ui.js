'use strict';
(function(root){
 const state={db:null,user:null,userId:null,role:'athlete',busy:false,ready:false};
 const $=id=>document.getElementById(id);
 const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 function isValidCalendarDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const [year,month,day]=value.split('-').map(Number);
  if(year<2000||month<1||month>12||day<1)return false;
  const leap=year%4===0&&(year%100!==0||year%400===0);
  const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  return day<=days[month-1];
 }
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const dateLabel=value=>{if(!value)return '—';const d=new Date(value+'T12:00:00');return Number.isNaN(d.getTime())?'—':d.toLocaleDateString('pt-BR')};
 const cadenceLabel=value=>({monthly:'Mensal',quarterly:'Trimestral',custom:'Personalizada'}[value]||'Personalizada');
 const statusLabel=(status,due)=>status==='completed'?'Realizada':status==='cancelled'?'Cancelada':due<today()?'Atrasada':'Agendada';
 const feedback=(id,message,error=false)=>{const node=$(id);if(!node)return;node.textContent=message||'';node.hidden=!message;node.dataset.state=error?'error':'success'};
 const current=()=>!!state.db&&!!state.userId&&state.user?.id===state.userId;
 function reset(){state.db=null;state.user=null;state.userId=null;state.role='athlete';state.busy=false;state.ready=false;['athleteAssessmentScheduleList','professionalAssessmentScheduleList'].forEach(id=>{if($(id))$(id).innerHTML=''});feedback('assessmentScheduleFeedback','');}
 function renderAthlete(rows){
  const host=$('athleteAssessmentScheduleList');if(!host)return;
  if(!rows.length){host.innerHTML='<div class="assessment-empty-state"><strong>Nenhuma reavaliação programada</strong><p>Defina uma data para manter a rotina de acompanhamento.</p></div>';return}
  host.innerHTML=rows.map(row=>'<article class="assessment-schedule-item"><div><strong>'+esc(dateLabel(row.scheduled_for))+'</strong><small>'+esc(cadenceLabel(row.cadence))+' · '+esc(statusLabel(row.status,row.scheduled_for))+'</small>'+(row.notes?'<p>'+esc(row.notes)+'</p>':'')+'</div>'+(row.status==='scheduled'?'<div class="assessment-schedule-actions"><button type="button" class="secondary" data-schedule-status="completed" data-schedule-id="'+esc(row.id)+'">Marcar realizada</button><button type="button" class="secondary" data-schedule-status="cancelled" data-schedule-id="'+esc(row.id)+'">Cancelar</button></div>':'')+'</article>').join('');
 }
 function renderProfessional(rows,parties){
  const host=$('professionalAssessmentScheduleList');if(!host)return;
  if(!rows.length){host.innerHTML='<div class="assessment-empty-state"><strong>Nenhuma reavaliação próxima</strong><p>Os agendamentos compartilhados por atletas com consentimento ativo aparecerão aqui.</p></div>';return}
  host.innerHTML=rows.map(row=>{const name=parties.find(p=>p.party_id===row.athlete_id&&p.party_role==='athlete')?.display_name||'Atleta';return '<article class="assessment-schedule-item"><div><strong>'+esc(name)+'</strong><small>'+esc(dateLabel(row.scheduled_for))+' · '+esc(statusLabel(row.status,row.scheduled_for))+' · '+esc(cadenceLabel(row.cadence))+'</small>'+(row.notes?'<p>'+esc(row.notes)+'</p>':'')+'</div></article>'}).join('');
 }
 async function loadAthlete(){
  if(!current()||state.role!=='athlete'||state.busy)return;
  state.busy=true;
  try{
   const result=await state.db.from('athlete_assessment_schedules').select('id,scheduled_for,cadence,status,notes,created_at').eq('athlete_id',state.userId).order('scheduled_for',{ascending:true}).limit(100);
   if(result.error)throw result.error;
   if(!current())return;
   renderAthlete(result.data||[]);
  }catch(error){feedback('assessmentScheduleFeedback','Não foi possível carregar os agendamentos. '+(error.message||''),true)}
  finally{state.busy=false}
 }
 async function loadProfessional(){
  if(!current()||state.role!=='professional'||state.busy)return;
  state.busy=true;
  try{
   const [links,consents,parties]=await Promise.all([
    state.db.from('athlete_professional_access').select('athlete_id').eq('professional_id',state.userId).eq('status','active'),
    state.db.from('athlete_assessment_consents').select('athlete_id').eq('professional_id',state.userId).eq('category','body_measurements').eq('purpose_key','progress_tracking').is('revoked_at',null),
    state.db.rpc('nexfit_assessment_parties')
   ]);
   if(links.error)throw links.error;if(consents.error)throw consents.error;if(parties.error)throw parties.error;
   const active=new Set((links.data||[]).map(x=>x.athlete_id));
   const ids=[...new Set((consents.data||[]).map(x=>x.athlete_id).filter(id=>active.has(id)))];
   if(!ids.length){renderProfessional([],parties.data||[]);return}
   const result=await state.db.from('athlete_assessment_schedules').select('athlete_id,scheduled_for,cadence,status,notes').in('athlete_id',ids).eq('status','scheduled').order('scheduled_for',{ascending:true}).limit(100);
   if(result.error)throw result.error;
   if(!current())return;
   renderProfessional(result.data||[],parties.data||[]);
  }catch(error){feedback('professionalAssessmentScheduleFeedback','Não foi possível carregar os agendamentos autorizados. '+(error.message||''),true)}
  finally{state.busy=false}
 }
 async function save(event){
  event?.preventDefault();if(!current()||state.role!=='athlete')return;
  const date=$('assessmentScheduleDate')?.value,cadence=$('assessmentScheduleCadence')?.value||'custom',notes=$('assessmentScheduleNotes')?.value.trim()||'';
  if(!isValidCalendarDate(date)){feedback('assessmentScheduleFeedback','Informe uma data válida.',true);return}
  if(date<today()){feedback('assessmentScheduleFeedback','A data da reavaliação deve ser hoje ou futura.',true);return}
  if(notes.length>500){feedback('assessmentScheduleFeedback','As observações devem ter até 500 caracteres.',true);return}
  const button=$('saveAssessmentSchedule');if(button)button.disabled=true;
  try{
   const result=await state.db.from('athlete_assessment_schedules').insert({athlete_id:state.userId,scheduled_for:date,cadence,status:'scheduled',notes:notes||null,created_by:state.userId});
   if(result.error)throw result.error;
   if($('assessmentScheduleNotes'))$('assessmentScheduleNotes').value='';
   if($('assessmentScheduleDate'))$('assessmentScheduleDate').value='';
   feedback('assessmentScheduleFeedback','Reavaliação programada com sucesso.');
   await loadAthlete();
  }catch(error){feedback('assessmentScheduleFeedback','Não foi possível programar a reavaliação. '+(error.message||''),true)}
  finally{if(button)button.disabled=false}
 }
 async function updateStatus(id,status){
  if(!current()||state.role!=='athlete'||!['completed','cancelled'].includes(status))return;
  if(status==='completed'){
   const result=await state.db.rpc('nexfit_complete_assessment_schedule',{p_schedule_id:id});
   if(result.error){feedback('assessmentScheduleFeedback','Não foi possível concluir o agendamento. '+(result.error.message||''),true);return}
   const nextDate=result.data?.next_scheduled_for;
   feedback('assessmentScheduleFeedback',nextDate?'Reavaliação concluída. Próxima data programada: '+dateLabel(nextDate)+'.':'Reavaliação marcada como realizada.');
  }else{
   const result=await state.db.from('athlete_assessment_schedules').update({status:'cancelled'}).eq('id',id).eq('athlete_id',state.userId).eq('status','scheduled').select('id');
   if(result.error){feedback('assessmentScheduleFeedback','Não foi possível cancelar o agendamento. '+(result.error.message||''),true);return}
   if(!result.data?.length){feedback('assessmentScheduleFeedback','O agendamento já foi alterado ou não está disponível.',true);return}
   feedback('assessmentScheduleFeedback','Agendamento cancelado.');
  }
  await loadAthlete();
 }
 function bind(){
  $('assessmentScheduleForm')?.addEventListener('submit',save);
  $('athleteAssessmentScheduleList')?.addEventListener('click',event=>{const button=event.target.closest?.('[data-schedule-status]');if(button)updateStatus(button.getAttribute('data-schedule-id'),button.getAttribute('data-schedule-status'))});
  document.addEventListener('visibilitychange',()=>{if(document.hidden||!current())return;const visible=state.role==='professional'?!$('profileProfessionalMeasurements')?.hidden:!$('profileMeasurements')?.hidden;if(visible)refresh()});
 }
 function initialize(options){
  const db=options?.db,user=options?.user;if(!db||!user?.id)return;
  if(state.userId!==user.id||state.db!==db){reset();state.db=db;state.user=user;state.userId=user.id;state.role=user.user_metadata?.account_type==='professional'?'professional':'athlete';bind()}
  if(state.role==='professional'){loadProfessional();return}
  if($('assessmentScheduleDate')&&!$('assessmentScheduleDate').value)$('assessmentScheduleDate').min=today();
  loadAthlete();
 }
 function refresh(){return state.role==='professional'?loadProfessional():loadAthlete()}
 root.NexfitAssessmentScheduleUI={initialize,reset,refresh,isValidCalendarDate};
})(typeof window!=='undefined'?window:this);
