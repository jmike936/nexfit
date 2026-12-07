/* NEXFIT | Read-only professional overview for explicitly authorized athletes. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitProfessionalAthleteOverview=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const DAY_MS=86400000;
 function validDate(value){
  if(typeof value!=='string'||!value.trim())return null;
  const date=new Date(value);
  return Number.isFinite(date.getTime())?date:null;
 }
 function normalizeAthletes(athletes=[]){
  const rows=new Map();
  (Array.isArray(athletes)?athletes:[]).forEach(item=>{
   const id=String(item?.athlete_id||item?.id||'').trim();
   if(!id)return;
   const name=String(item?.display_name||item?.name||'').normalize('NFC').replace(/\\s+/gu,' ').trim();
   const previous=rows.get(id);
   if(!previous||(!previous.displayName&&name))rows.set(id,{id,displayName:name});
  });
  const sorted=[...rows.values()].sort((a,b)=>a.displayName&&b.displayName
   ?a.displayName.localeCompare(b.displayName,'pt-BR')||a.id.localeCompare(b.id)
   :a.displayName?-1:b.displayName?1:a.id.localeCompare(b.id));
  const counts=new Map();
  sorted.forEach(row=>{if(row.displayName)counts.set(row.displayName,(counts.get(row.displayName)||0)+1)});
  return sorted.map((row,index)=>({
   athleteId:row.id,
   displayName:row.displayName
    ?(counts.get(row.displayName)>1?row.displayName+' · '+row.id.slice(-6):row.displayName)
    :'Atleta vinculado '+(index+1)
  }));
 }
 function summarizeProfessionalAthletes({athletes=[],sessions=[],now=new Date()}={}){
  const reference=now instanceof Date?now:new Date(now);
  if(!Number.isFinite(reference.getTime()))return {available:false,reason:'invalid-reference-date',athletes:[],totals:{athletes:0,sessions7d:0,sessions30d:0,withoutRecentSession:0}};
  const roster=normalizeAthletes(athletes),allowed=new Set(roster.map(item=>item.athleteId));
  const rows=Array.isArray(sessions)?sessions:[];
  const aggregates=new Map(roster.map(item=>[item.athleteId,{...item,sessions7d:0,sessions30d:0,lastSessionAt:null}]));
  rows.forEach(session=>{
   if(!session||session.status!=='completed')return;
   const athleteId=String(session.athlete_id||'');
   const aggregate=aggregates.get(athleteId);
   if(!allowed.has(athleteId)||!aggregate)return;
   const startedAt=validDate(session.started_at);
   if(!startedAt||startedAt>reference)return;
   const age=reference.getTime()-startedAt.getTime();
   if(age>30*DAY_MS)return;
   aggregate.sessions30d++;
   if(age<=7*DAY_MS)aggregate.sessions7d++;
   if(!aggregate.lastSessionAt||startedAt>aggregate.lastSessionAt)aggregate.lastSessionAt=startedAt;
  });
  const result=[...aggregates.values()];
  return {
   available:true,
   athletes:result,
   totals:{
    athletes:result.length,
    sessions7d:result.reduce((sum,item)=>sum+item.sessions7d,0),
    sessions30d:result.reduce((sum,item)=>sum+item.sessions30d,0),
    withoutRecentSession:result.filter(item=>item.sessions30d===0).length
   }
  };
 }
 function escapeHtml(value){
  return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 }
 function formatDate(value){
  if(!(value instanceof Date)||!Number.isFinite(value.getTime()))return 'Sem registro recente';
  return new Intl.DateTimeFormat('pt-BR',{dateStyle:'medium'}).format(value);
 }
 function renderProfessionalAthleteOverview({athletes=[],sessions=[],now=new Date(),error=false,adherenceByAthlete={},adherenceError=false,performanceByAthlete={},performanceError=false,exerciseDetailByAthlete={},exerciseDetailError=false,exerciseVolumeByAthlete={},exerciseVolumeError=false}={}){
  if(error)return '<section class="professional-athlete-overview" aria-labelledby="professionalAthleteOverviewTitle"><div class="professional-athlete-overview-head"><div><h3 id="professionalAthleteOverviewTitle">Acompanhamento dos atletas</h3><p>Não foi possível carregar os treinos recentes. Nenhum indicador parcial foi exibido.</p></div></div></section>';
  const summary=summarizeProfessionalAthletes({athletes,sessions,now});
  if(!summary.available)return '<section class="professional-athlete-overview" role="status">Não foi possível calcular o resumo de acompanhamento.</section>';
  if(!summary.athletes.length)return '';
  const cards=summary.athletes.map(item=>{const adherence=adherenceError?{status:'error'}:(adherenceByAthlete?.[item.athleteId]||{status:'unavailable'});let adherenceLabel='Aderência semanal indisponível';if(adherence.status==='timezone-missing')adherenceLabel='Aderência não calculada · fuso não confirmado';else if(adherence.status==='no-plan')adherenceLabel='Sem planejamento nesta semana';else if(adherence.status==='available')adherenceLabel='Aderência semanal: '+(adherence.percent===null?'—':adherence.percent+'%')+' · '+adherence.completedCount+'/'+adherence.dueCount+' treinos vencidos';const performance=performanceError?null:(performanceByAthlete?.[item.athleteId]||null);let performanceLabel='Evolução de força: histórico comparável insuficiente';if(performanceError)performanceLabel='Evolução de força indisponível';else if(performance?.status==='available')performanceLabel='Força estimada · '+performance.improved+' em evolução · '+performance.stable+' '+(performance.stable===1?'estável':'estáveis')+' · '+performance.declined+' em redução';const detail=globalThis.NexfitProfessionalAthleteExerciseDetail?.renderExerciseDetail({athleteId:item.athleteId,detailByAthlete:exerciseDetailByAthlete,volumeByAthlete:exerciseVolumeByAthlete,volumeError:exerciseVolumeError,error:exerciseDetailError})||'<p class="professional-athlete-detail-note">Detalhamento indisponível nesta versão.</p>';return '<article class="professional-athlete-overview-row"><div class="professional-athlete-overview-name"><strong>'+escapeHtml(item.displayName)+'</strong><small>Último treino: '+escapeHtml(formatDate(item.lastSessionAt))+'</small><small class="professional-athlete-overview-adherence">'+escapeHtml(adherenceLabel)+'</small><small class="professional-athlete-overview-performance">'+escapeHtml(performanceLabel)+'</small></div><div class="professional-athlete-overview-counts"><span><strong>'+item.sessions7d+'</strong><small>7 dias</small></span><span><strong>'+item.sessions30d+'</strong><small>30 dias</small></span></div><details class="professional-athlete-detail-disclosure"><summary>Ver evolução por exercício</summary>'+detail+'</details></article>'}).join('');
  return '<section class="professional-athlete-overview" aria-labelledby="professionalAthleteOverviewTitle"><div class="professional-athlete-overview-head"><div><h3 id="professionalAthleteOverviewTitle">Acompanhamento dos atletas</h3><p>Treinos concluídos · janela móvel de 7 e 30 dias</p></div><span class="professional-athlete-overview-total">'+summary.totals.athletes+' atletas</span></div><div class="professional-athlete-overview-metrics"><div><strong>'+summary.totals.sessions7d+'</strong><small>Treinos · 7 dias</small></div><div><strong>'+summary.totals.sessions30d+'</strong><small>Treinos · 30 dias</small></div><div><strong>'+summary.totals.withoutRecentSession+'</strong><small>Sem treino · 30 dias</small></div></div><div class="professional-athlete-overview-list">'+cards+'</div><p class="professional-athlete-overview-note">Consulta somente leitura. São exibidos apenas atletas com vínculo ativo e permissão de consulta ao histórico. A ausência de registros não indica, por si só, falta de adesão.</p></section>';
 }
 return Object.freeze({normalizeAthletes,summarizeProfessionalAthletes,renderProfessionalAthleteOverview});
});
