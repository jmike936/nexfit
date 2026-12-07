(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitSessionLoadCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const DAY_MS=86400000;
 function utcCalendarDay(year,month,day){
  const date=new Date(0);
  date.setUTCHours(0,0,0,0);
  date.setUTCFullYear(year,month-1,day);
  return date.getTime();
 }
 function calculateSessionLoad({rpe,durationSeconds}={}){
  const missing=value=>value===null||value===undefined||(typeof value==='string'&&!value.trim());
  const numericInput=value=>typeof value==='number'||typeof value==='string';
  if(missing(rpe)||!numericInput(rpe))throw new RangeError('A percepção de esforço (sRPE) deve estar entre 1 e 10.');
  if(missing(durationSeconds)||!numericInput(durationSeconds))throw new RangeError('A duração da sessão deve ser maior que zero.');
  const effort=Number(rpe),duration=Number(durationSeconds);
  if(!Number.isFinite(effort)||effort<1||effort>10)throw new RangeError('A percepção de esforço (sRPE) deve estar entre 1 e 10.');
  if(!Number.isFinite(duration)||duration<=0)throw new RangeError('A duração da sessão deve ser maior que zero.');
  return {rpe:effort,durationMinutes:duration/60,load:effort*(duration/60)};
 }
 function isValidCalendarDate(year,month,day){
  const calendarDate=new Date(utcCalendarDay(year,month,day));
  return calendarDate.getUTCFullYear()===year&&calendarDate.getUTCMonth()===month-1&&calendarDate.getUTCDate()===day;
 }
 function dayKey(value,timeZone){
  if(typeof value==='string'){
   const dateOnly=value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
   const isoTimestamp=value.match(/^(\d{4})-(\d{2})-(\d{2})T/);
   const calendarMatch=dateOnly||isoTimestamp;
   if(calendarMatch){
    const year=Number(calendarMatch[1]),month=Number(calendarMatch[2]),day=Number(calendarMatch[3]);
    if(!isValidCalendarDate(year,month,day))return null;
    if(dateOnly)return utcCalendarDay(year,month,day);
   }
  }
  const date=new Date(value);
  if(!Number.isFinite(date.getTime()))return null;
  const parts=new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',era:'short'}).formatToParts(date);
  const calendar=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  const displayedYear=Number(calendar.year);
  const astronomicalYear=calendar.era==='BC'?1-displayedYear:displayedYear;
  return utcCalendarDay(astronomicalYear,Number(calendar.month),Number(calendar.day));
 }
 function summarizeLoad(sessions,referenceDate=new Date(),timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'){
  if(typeof timeZone!=='string'||!timeZone.trim())throw new TypeError('Fuso horário inválido.');
  try{new Intl.DateTimeFormat('en-US',{timeZone}).format(new Date(0))}catch{throw new TypeError('Fuso horário inválido.')}
  const reference=dayKey(referenceDate,timeZone);
  if(reference===null)throw new TypeError('Data de referência inválida.');
  const daily=new Map();let oldestDay=null,sessionCount=0;
  const sessionList=Array.isArray(sessions)?sessions:[];
  for(const session of sessionList){
   if(!session||typeof session!=='object')continue;
   const day=dayKey(session.date||session.completedAt,timeZone);
   if(day===null||day>reference||day<reference-27*DAY_MS)continue;
   let calculated;
   try{calculated=calculateSessionLoad(session)}catch{continue}
   daily.set(day,(daily.get(day)||0)+calculated.load);sessionCount++;if(oldestDay===null||day<oldestDay)oldestDay=day;
  }
  let acuteLoad=0,total28DayLoad=0;
  const weekly=[];
  for(let offset=0;offset<28;offset++){
   const day=reference-offset*DAY_MS,load=daily.get(day)||0;
   total28DayLoad+=load;
   if(offset<7)acuteLoad+=load;
  }
  for(let week=0;week<4;week++){
   let load=0;
   for(let offset=week*7;offset<(week+1)*7;offset++)load+=daily.get(reference-offset*DAY_MS)||0;
   weekly.push({daysAgo:week*7,load});
  }
  let previousThreeWeekLoad=0;for(let offset=7;offset<28;offset++)previousThreeWeekLoad+=daily.get(reference-offset*DAY_MS)||0;
  const chronicWeeklyAverage=previousThreeWeekLoad/3,historyDays=oldestDay===null?0:Math.floor((reference-oldestDay)/DAY_MS)+1,hasFourWeekHistory=historyDays>=28;
  return {acuteLoad,chronicWeeklyAverage,acuteToChronicRatio:hasFourWeekHistory&&chronicWeeklyAverage>0?acuteLoad/chronicWeeklyAverage:null,total28DayLoad,weekly,historyDays,hasFourWeekHistory,sessionCount};
 }
 return Object.freeze({calculateSessionLoad,summarizeLoad});
});
