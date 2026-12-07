/* NEXFIT | Read-only exercise history for explicitly authorized professional athletes. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitProfessionalAthleteExerciseDetail=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const DAY_MS=86400000;
 const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLocaleLowerCase('pt-BR');
 const median=values=>{const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);if(!sorted.length)return null;const mid=Math.floor(sorted.length/2);return sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2};
 function summarizeExerciseHistory({athletes=[],sessions=[],logs=[],exerciseById=new Map(),now=new Date(),days=90,maxExercises=20,maxSessions=12}={}){
  const reference=now instanceof Date?now:new Date(now);
  if(!Number.isFinite(reference.getTime()))return {available:false,reason:'invalid-reference-date',byAthlete:{}};
  const allowed=new Set((Array.isArray(athletes)?athletes:[]).map(row=>String(row?.athlete_id||row?.id||'')).filter(Boolean));
  const since=reference.getTime()-Math.min(90,Math.max(7,Number(days)||90))*DAY_MS;
  const sessionIndex=new Map();
  (Array.isArray(sessions)?sessions:[]).forEach(row=>{
   const athleteId=String(row?.athlete_id||''),id=String(row?.id||''),date=new Date(row?.started_at||'');
   if(!allowed.has(athleteId)||!id||row?.status!=='completed'||!Number.isFinite(date.getTime())||date>reference||date.getTime()<since)return;
   sessionIndex.set(id,{athleteId,date});
  });
  const perSession=new Map();
  (Array.isArray(logs)?logs:[]).forEach(log=>{
   const session=sessionIndex.get(String(log?.session_id||'')),exerciseId=String(log?.exercise_id||''),exercise=exerciseById.get(exerciseId);
   const name=String(exercise?.name||'').trim(),load=Number(log?.load_kg),reps=Number(log?.reps_completed);
   if(!session||!exerciseId||!name||!Number.isFinite(load)||load<=0||!Number.isInteger(reps)||reps<1||reps>12)return;
   const key=session.athleteId+'|'+normalize(name)+'|'+String(log.session_id);
   const e1rm=load*(1+reps/30),old=perSession.get(key);
   if(!old||e1rm>old.estimated1RM)perSession.set(key,{athleteId:session.athleteId,exerciseId,name,sessionId:String(log.session_id),date:session.date.toISOString(),loadKg:load,reps,estimated1RM:e1rm});
  });
  const grouped=new Map();
  perSession.forEach(point=>{
   const key=point.athleteId+'|'+normalize(point.name);
   if(!grouped.has(key))grouped.set(key,{athleteId:point.athleteId,exerciseId:point.exerciseId,name:point.name,points:[]});
   grouped.get(key).points.push(point);
  });
  const byAthlete={};
  allowed.forEach(id=>byAthlete[id]={status:'insufficient',exercises:[]});
  grouped.forEach(group=>{
   const points=group.points.sort((a,b)=>a.date.localeCompare(b.date));
   if(points.length<2)return;
   const latest=points[points.length-1],best=points.reduce((a,b)=>b.estimated1RM>a.estimated1RM?b:a,points[0]);
   const trimmed=points.slice(-Math.min(12,Math.max(2,Number(maxSessions)||12)));
   byAthlete[group.athleteId].exercises.push({
    exerciseId:group.exerciseId,name:group.name,sessionCount:points.length,
    latest:{date:latest.date,loadKg:latest.loadKg,reps:latest.reps,estimated1RM:latest.estimated1RM},
    record:{date:best.date,loadKg:best.loadKg,reps:best.reps,estimated1RM:best.estimated1RM},
    points:trimmed.map(({date,loadKg,reps,estimated1RM})=>({date,loadKg,reps,estimated1RM}))
   });
  });
  Object.values(byAthlete).forEach(summary=>{
   summary.exercises.sort((a,b)=>b.latest.date.localeCompare(a.latest.date)||a.name.localeCompare(b.name,'pt-BR'));
   summary.exercises=summary.exercises.slice(0,Math.min(20,Math.max(1,Number(maxExercises)||20)));
   if(summary.exercises.length)summary.status='available';
  });
  return {available:true,byAthlete};
 }
 function summarizeExerciseVolume({athletes=[],sessions=[],logs=[],exerciseById=new Map(),now=new Date(),days=60,maxExercises=20}={}){
  const reference=now instanceof Date?now:new Date(now);
  if(!Number.isFinite(reference.getTime()))return {available:false,reason:'invalid-reference-date',byAthlete:{}};
  const allowed=new Set((Array.isArray(athletes)?athletes:[]).map(row=>String(row?.athlete_id||row?.id||'')).filter(Boolean));
  const windowDays=Math.min(60,Math.max(30,Number(days)||60)),since=reference.getTime()-windowDays*DAY_MS;
  const sessionIndex=new Map();
  (Array.isArray(sessions)?sessions:[]).forEach(row=>{
   const athleteId=String(row?.athlete_id||''),id=String(row?.id||''),date=new Date(row?.started_at||'');
   if(!allowed.has(athleteId)||!id||row?.status!=='completed'||!Number.isFinite(date.getTime())||date>reference||date.getTime()<since)return;
   sessionIndex.set(id,{athleteId,date});
  });
  const bySessionExercise=new Map();
  (Array.isArray(logs)?logs:[]).forEach(log=>{
   const session=sessionIndex.get(String(log?.session_id||'')),exerciseId=String(log?.exercise_id||''),exercise=exerciseById.get(exerciseId);
   const name=String(exercise?.name||'').trim(),load=Number(log?.load_kg),reps=Number(log?.reps_completed);
   if(!session||!exerciseId||!name||!Number.isFinite(load)||load<=0||!Number.isInteger(reps)||reps<1||reps>100)return;
   const key=session.athleteId+'|'+exerciseId+'|'+String(log.session_id);
   let aggregate=bySessionExercise.get(key);
   if(!aggregate){aggregate={athleteId:session.athleteId,exerciseId,name,sessionId:String(log.session_id),date:session.date,volumeKg:0,setCount:0,maxLoadKg:0,maxLoadReps:0};bySessionExercise.set(key,aggregate)}
   aggregate.volumeKg+=load*reps;
   aggregate.setCount++;
   if(load>aggregate.maxLoadKg){aggregate.maxLoadKg=load;aggregate.maxLoadReps=reps}
  });
  const grouped=new Map();
  bySessionExercise.forEach(point=>{
   const key=point.athleteId+'|'+point.exerciseId;
   if(!grouped.has(key))grouped.set(key,{athleteId:point.athleteId,exerciseId:point.exerciseId,name:point.name,sessions:[]});
   grouped.get(key).sessions.push(point);
  });
  const byAthlete={};
  allowed.forEach(id=>byAthlete[id]={status:'insufficient',exercises:[]});
  grouped.forEach(group=>{
   const rows=group.sessions.sort((a,b)=>a.date-b.date);
   if(rows.length<2)return;
   const cutoff30=reference.getTime()-30*DAY_MS,cutoff60=reference.getTime()-60*DAY_MS;
   const recent=rows.filter(row=>row.date.getTime()>=cutoff30);
   const previous=rows.filter(row=>row.date.getTime()>=cutoff60&&row.date.getTime()<cutoff30);
   const sum=items=>items.reduce((total,row)=>total+row.volumeKg,0);
   const recentVolumeKg=sum(recent),previousVolumeKg=sum(previous);
   const record=rows.reduce((best,row)=>row.maxLoadKg>best.maxLoadKg?row:best,rows[0]);
   const latest=rows[rows.length-1];
   byAthlete[group.athleteId].exercises.push({
    exerciseId:group.exerciseId,name:group.name,sessionCount:rows.length,
    volume30dKg:recentVolumeKg,previous30dKg:previousVolumeKg,
    volumeChangePct:previousVolumeKg>0?((recentVolumeKg-previousVolumeKg)/previousVolumeKg)*100:null,
    sets30d:recent.reduce((total,row)=>total+row.setCount,0),
    recordLoadKg:record.maxLoadKg,recordLoadReps:record.maxLoadReps,
    latestLoadKg:latest.maxLoadKg,latestLoadReps:latest.maxLoadReps
   });
  });
  Object.values(byAthlete).forEach(summary=>{
   summary.exercises.sort((a,b)=>b.volume30dKg-a.volume30dKg||a.name.localeCompare(b.name,'pt-BR'));
   summary.exercises=summary.exercises.slice(0,Math.min(20,Math.max(1,Number(maxExercises)||20)));
   if(summary.exercises.length)summary.status='available';
  });
  return {available:true,byAthlete};
 }
 function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
 function renderExerciseDetail({athleteId,detailByAthlete={},volumeByAthlete={},volumeError=false,error=false}={}){
  if(error)return '<p class="professional-athlete-detail-note">Histórico por exercício indisponível no momento.</p>';
  const summary=detailByAthlete?.[String(athleteId||'')];
  if(!summary||summary.status!=='available')return '<p class="professional-athlete-detail-note">Ainda não há sessões suficientes com cargas válidas para detalhar os exercícios.</p>';
  const fmt=value=>Number(value).toLocaleString('pt-BR',{maximumFractionDigits:1});
  return '<div class="professional-athlete-detail-list">'+summary.exercises.map(item=>{
   const values=item.points.map(point=>point.estimated1RM),min=Math.min(...values),max=Math.max(...values),range=max-min||1;
   const coords=values.map((value,index)=>{const x=8+(index/(Math.max(1,values.length-1)))*184,y=48-((value-min)/range)*34;return {x,y}});
   const polyline=coords.map(point=>point.x+','+point.y).join(' ');
   const latest=item.latest,record=item.record,volume=volumeByAthlete?.[String(athleteId||'')]?.exercises?.find(entry=>String(entry.exerciseId)===String(item.exerciseId));
   const recordLoadLabel=volumeError?'Indisponível':volume?fmt(volume.recordLoadKg)+' kg × '+volume.recordLoadReps:'—',volumeLabel=volumeError?'Indisponível':volume?fmt(volume.volume30dKg)+' kg':'—',previousLabel=volumeError?'Indisponível':volume&&volume.previous30dKg>0?fmt(volume.previous30dKg)+' kg':'Sem base anterior',changeLabel=volumeError?'Indisponível':volume&&volume.volumeChangePct!==null?(volume.volumeChangePct>0?'+':'')+fmt(volume.volumeChangePct)+'%':'—';
   return '<article class="professional-athlete-detail-exercise"><div class="professional-athlete-detail-heading"><strong>'+escapeHtml(item.name)+'</strong><small>'+item.sessionCount+' sessões · '+item.points.length+' recentes</small></div><svg class="professional-athlete-detail-chart" viewBox="0 0 200 56" role="img" aria-label="Tendência da força estimada de '+escapeHtml(item.name)+'"><line x1="8" y1="49" x2="192" y2="49"></line><polyline points="'+polyline+'"></polyline>'+coords.map(point=>'<circle cx="'+point.x+'" cy="'+point.y+'" r="2.8"></circle>').join('')+'</svg><div class="professional-athlete-detail-metrics"><span><small>Última carga</small><b>'+fmt(latest.loadKg)+' kg × '+latest.reps+'</b></span><span><small>Melhor 1RM estimado</small><b>'+fmt(record.estimated1RM)+' kg</b></span><span><small>Recorde de carga</small><b>'+recordLoadLabel+'</b></span><span><small>Volume · 30 dias</small><b>'+volumeLabel+'</b></span><span><small>30 dias anteriores</small><b>'+previousLabel+'</b></span><span><small>Variação de volume</small><b>'+changeLabel+'</b></span></div><small class="professional-athlete-detail-foot">Melhor marca em '+new Intl.DateTimeFormat('pt-BR',{dateStyle:'medium'}).format(new Date(record.date))+' · estimativa Epley · volume = carga × repetições</small></article>';
  }).join('')+'</div>';
 }
 return Object.freeze({summarizeExerciseHistory,summarizeExerciseVolume,renderExerciseDetail});
});
