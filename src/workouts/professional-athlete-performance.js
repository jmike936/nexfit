/* NEXFIT | Conservative performance comparison for authorized athletes. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.NexfitProfessionalAthletePerformance=api;})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const DAY_MS=86400000;
 const median=values=>{const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);if(!sorted.length)return null;const m=Math.floor(sorted.length/2);return sorted.length%2?sorted[m]:(sorted[m-1]+sorted[m])/2};
 const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLocaleLowerCase('pt-BR');
 function summarizePerformance({athletes=[],sessions=[],logs=[],exerciseById=new Map(),now=new Date(),minimumChange=0.025}={}){
  const reference=now instanceof Date?now:new Date(now);if(!Number.isFinite(reference.getTime()))return {available:false,reason:'invalid-reference-date',byAthlete:{}};
  const roster=new Set((Array.isArray(athletes)?athletes:[]).map(row=>String(row?.athlete_id||row?.id||'')).filter(Boolean));
  const sessionById=new Map(),currentStart=reference.getTime()-30*DAY_MS,previousStart=reference.getTime()-60*DAY_MS;
  (Array.isArray(sessions)?sessions:[]).forEach(session=>{const athleteId=String(session?.athlete_id||''),date=new Date(session?.started_at||'');if(!roster.has(athleteId)||session?.status!=='completed'||!Number.isFinite(date.getTime())||date>reference||date.getTime()<previousStart)return;sessionById.set(String(session.id),{athleteId,date,period:date.getTime()>=currentStart?'current':'previous'})});
  const bestBySessionExercise=new Map();
  (Array.isArray(logs)?logs:[]).forEach(log=>{const session=sessionById.get(String(log?.session_id||'')),exercise=exerciseById.get(String(log?.exercise_id||'')),name=String(exercise?.name||'').trim(),load=Number(log?.load_kg),reps=Number(log?.reps_completed);if(!session||!name||!Number.isFinite(load)||load<=0||!Number.isInteger(reps)||reps<1||reps>12)return;const exerciseKey=normalize(name);if(!exerciseKey)return;const key=session.athleteId+'|'+exerciseKey+'|'+session.period+'|'+String(log.session_id);const row=bestBySessionExercise.get(key)||{athleteId:session.athleteId,exerciseKey,period:session.period,estimate:0};row.estimate=Math.max(row.estimate,load*(1+reps/30));bestBySessionExercise.set(key,row)});
  const grouped=new Map();bestBySessionExercise.forEach(row=>{const key=row.athleteId+'|'+row.exerciseKey;if(!grouped.has(key))grouped.set(key,{athleteId:row.athleteId,current:[],previous:[]});grouped.get(key)[row.period].push(row.estimate)});
  const summaries={};roster.forEach(id=>summaries[id]={status:'insufficient',improved:0,stable:0,declined:0,comparedExercises:0});
  grouped.forEach(group=>{if(group.current.length<2||group.previous.length<2)return;const before=median(group.previous),after=median(group.current);if(!Number.isFinite(before)||before<=0||!Number.isFinite(after))return;const change=(after-before)/before,summary=summaries[group.athleteId];summary.comparedExercises++;if(change>minimumChange)summary.improved++;else if(change< -minimumChange)summary.declined++;else summary.stable++;summary.status='available'});
  return {available:true,byAthlete:summaries};
 }
 return Object.freeze({summarizePerformance});
});
