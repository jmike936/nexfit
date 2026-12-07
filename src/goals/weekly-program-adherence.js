/* NEXFIT | Pure weekly adherence calculation against an explicit athlete plan. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWeeklyProgramAdherence=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const DAY_MS=86400000;
 function parseDateOnly(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
  const [year,month,day]=value.split('-').map(Number);
  const date=new Date(0);
  date.setUTCHours(0,0,0,0);
  date.setUTCFullYear(year,month-1,day);
  return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day?date:null;
 }
 function dateKey(value,timeZone){
  if(typeof value==='string'&&parseDateOnly(value))return value;
  const date=new Date(value);
  if(!Number.isFinite(date.getTime()))return null;
  const parts=new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',era:'short'}).formatToParts(date);
  const fields=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  const displayedYear=Number(fields.year);
  const astronomicalYear=fields.era==='BC'?1-displayedYear:displayedYear;
  return String(astronomicalYear).padStart(4,'0')+'-'+fields.month+'-'+fields.day;
 }
 function mondayOf(date){
  const result=new Date(date.getTime());
  const day=(result.getUTCDay()+6)%7;
  result.setUTCDate(result.getUTCDate()-day);
  return result;
 }
 function formatDate(date){return date.toISOString().slice(0,10)}
 function summarizeWeeklyAdherence({plannedSessions,completedSessions,referenceDate=new Date(),timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}={}){
  if(!Array.isArray(plannedSessions)||!Array.isArray(completedSessions))return {available:false,reason:'incomplete-data'};
  if(typeof timeZone!=='string'||!timeZone.trim())throw new TypeError('Fuso horário inválido.');
  try{new Intl.DateTimeFormat('en-US',{timeZone}).format(new Date(0))}catch{throw new TypeError('Fuso horário inválido.')}
  const referenceKey=dateKey(referenceDate,timeZone);
  const reference=parseDateOnly(referenceKey);
  if(!reference)throw new TypeError('Data de referência inválida.');
  const weekStart=mondayOf(reference),weekEnd=new Date(weekStart.getTime()+6*DAY_MS);
  const startKey=formatDate(weekStart),endKey=formatDate(weekEnd),todayKey=formatDate(reference);
  const plan=new Map();
  for(const item of plannedSessions){
   const date=parseDateOnly(item?.date);
   const subworkoutId=String(item?.subworkoutId||item?.subworkout_id||'').trim();
   if(!date||!subworkoutId)continue;
   const key=formatDate(date);
   if(key<startKey||key>endKey)continue;
   plan.set(key+'|'+subworkoutId,{date:key,subworkoutId});
  }
  if(!plan.size)return {available:false,reason:'no-plan',weekStart:startKey,weekEnd:endKey};
  const due=[...plan.values()].filter(item=>item.date<=todayKey);
  const upcoming=plan.size-due.length;
  const dueKeys=new Set(due.map(item=>item.date+'|'+item.subworkoutId));
  const matched=new Set(),seenSessions=new Set();
  let extraCompletedCount=0;
  for(const session of Array.isArray(completedSessions)?completedSessions:[]){
   if(session?.status!=='completed')continue;
   const id=String(session.id||'').trim();
   if(!id||seenSessions.has(id))continue;
   seenSessions.add(id);
   const date=dateKey(session.started_at||session.finished_at,timeZone);
   if(!date||date<startKey||date>endKey||date>todayKey)continue;
   const subworkoutId=String(session.subworkout_id||session.subworkoutId||'').trim();
   if(!subworkoutId)continue;
   const key=date+'|'+subworkoutId;
   if(dueKeys.has(key)&&!matched.has(key))matched.add(key);
   else extraCompletedCount++;
  }
  const completedCount=matched.size,missedCount=due.length-completedCount;
  return {
   available:true,weekStart:startKey,weekEnd:endKey,plannedCount:plan.size,dueCount:due.length,
   upcomingCount:upcoming,completedCount,missedCount,extraCompletedCount,
   percent:due.length?Math.round(completedCount/due.length*100):null,
   matched:[...matched].map(key=>{const [date,subworkoutId]=key.split('|');return {date,subworkoutId}}),
   missed:due.filter(item=>!matched.has(item.date+'|'+item.subworkoutId))
  };
 }
 return Object.freeze({parseDateOnly,dateKey,mondayOf,summarizeWeeklyAdherence});
});
