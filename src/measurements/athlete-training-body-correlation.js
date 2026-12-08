'use strict';
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitAthleteTrainingBodyCorrelation=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const DAY_MS=86400000;
 function calendarDay(year,month,day){
  const date=new Date(0);date.setUTCHours(0,0,0,0);date.setUTCFullYear(year,month-1,day);return date.getTime();
 }
 function parseDateOnly(value){
  if(typeof value!=='string')return null;
  const match=value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!match)return null;
  const year=Number(match[1]),month=Number(match[2]),day=Number(match[3]),stamp=calendarDay(year,month,day),date=new Date(stamp);
  return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day?stamp:null;
 }
 function formatDay(stamp){
  const date=new Date(stamp);
  return String(date.getUTCFullYear()).padStart(4,'0')+'-'+String(date.getUTCMonth()+1).padStart(2,'0')+'-'+String(date.getUTCDate()).padStart(2,'0');
 }
 function shiftDay(value,offset){
  const stamp=parseDateOnly(value);
  return stamp===null?null:formatDay(stamp+offset*DAY_MS);
 }
 function validTimeZone(timeZone){
  try{new Intl.DateTimeFormat('en-US',{timeZone}).format(new Date(0));return true}catch{return false}
 }
 function localDayKey(value,timeZone){
  const date=new Date(value);
  if(!Number.isFinite(date.getTime()))return null;
  const parts=new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',era:'short'}).formatToParts(date);
  const fields=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  const year=Number(fields.year),astronomicalYear=fields.era==='BC'?1-year:year;
  return formatDay(calendarDay(astronomicalYear,Number(fields.month),Number(fields.day)));
 }
 function buildTrainingBodyCorrelation({assessments=[],measurements=[],sessions=[],setLogs=[],timeZone='UTC'}={}){
  if(typeof timeZone!=='string'||!timeZone.trim()||!validTimeZone(timeZone))throw new TypeError('Fuso horário inválido.');
  const assessmentRows=Array.isArray(assessments)?assessments:[];
  const measurementRows=Array.isArray(measurements)?measurements:[];
  const sessionRows=Array.isArray(sessions)?sessions:[];
  return assessmentRows.filter(row=>row&&row.id&&parseDateOnly(String(row.measured_at||''))!==null)
   .sort((a,b)=>String(a.measured_at).localeCompare(String(b.measured_at))||String(a.id).localeCompare(String(b.id)))
   .map(assessment=>{
    const date=String(assessment.measured_at),windowStart=shiftDay(date,-28),trainingDays=new Set(),seenSessions=new Set(),windowSessionIds=new Set();
    let sessionCount=0,totalDurationMinutes=0;
    for(const session of sessionRows){
     if(!session||session.status!=='completed'||!session.id||seenSessions.has(String(session.id)))continue;
     seenSessions.add(String(session.id));
     const started=Date.parse(session.started_at),finished=Date.parse(session.finished_at);
     if(!Number.isFinite(started)||!Number.isFinite(finished)||finished<=started)continue;
     const sessionDay=localDayKey(session.finished_at,timeZone);
     if(sessionDay===null||sessionDay<windowStart||sessionDay>=date)continue;
     sessionCount++;trainingDays.add(sessionDay);windowSessionIds.add(String(session.id));totalDurationMinutes+=(finished-started)/60000;
    }
    const validSetLogs=Array.isArray(setLogs)?setLogs:[],seenSets=new Set();let externalVolumeKgReps=0,volumeSets=0;
    for(const log of validSetLogs){
     if(!log||!windowSessionIds.has(String(log.session_id)))continue;
     const setKey=[log.session_id,log.exercise_id,log.set_number].map(value=>String(value??'')).join(':');
     if(seenSets.has(setKey))continue;seenSets.add(setKey);
     const reps=Number(log.reps_completed),load=Number(log.load_kg);
     if(!Number.isFinite(reps)||reps<=0||!Number.isFinite(load)||load<=0)continue;
     externalVolumeKgReps+=reps*load;volumeSets++;
    }
    const metrics={};
    for(const row of measurementRows){
     if(!row||row.assessment_id!==assessment.id||typeof row.metric_key!=='string')continue;
     const value=Number(row.value),unit=String(row.unit||'').trim();
     if(!Number.isFinite(value)||!unit)continue;
     metrics[row.metric_key]={value,unit};
    }
    return {assessmentId:assessment.id,date,windowStart,metrics,sessionCount,trainingDays:trainingDays.size,totalDurationMinutes:Math.round(totalDurationMinutes*10)/10,volumeSets,externalVolumeKgReps:volumeSets?Math.round(externalVolumeKgReps*10)/10:null};
   });
 }
 return Object.freeze({parseDateOnly,shiftDay,buildTrainingBodyCorrelation});
});
