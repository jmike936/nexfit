/* NEXFIT | Pure weekly workout consistency calculations. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWeeklyConsistency=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';

 const DAY_MS=86400000;
 function parseDateOnly(value){
  if(typeof value!=='string')return null;
  const match=/^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if(!match)return null;
  const year=Number(match[1]),month=Number(match[2]),day=Number(match[3]);
  const timestamp=Date.UTC(year,month-1,day);
  const date=new Date(timestamp);
  if(date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day)return null;
  return Math.floor(timestamp/DAY_MS);
 }
 function formatDate(serial){
  const date=new Date(serial*DAY_MS);
  return date.getUTCFullYear()+'-'+String(date.getUTCMonth()+1).padStart(2,'0')+'-'+String(date.getUTCDate()).padStart(2,'0');
 }
 function mondayOf(serial){
  const weekday=new Date(serial*DAY_MS).getUTCDay();
  return serial-((weekday+6)%7);
 }
 function normalized(value){
  return String(value||'').trim().normalize('NFKC').toLocaleLowerCase('pt-BR');
 }
 function localToday(){
  const date=new Date();
  return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
 }
 function buildWeeklyConsistency({goal,activities=[],asOfDate=localToday()}={}){
  const target=Number(goal?.targetValue??goal?.targetPerWeek);
  const modality=normalized(goal?.modality);
  const createdSerial=parseDateOnly(String(goal?.createdAt||'').slice(0,10));
  const todaySerial=parseDateOnly(asOfDate);
  if(!(target>0)||!Number.isFinite(target)||!modality||createdSerial===null||todaySerial===null){
   return {eligible:false,reason:'invalid-goal',target:Number.isFinite(target)&&target>0?target:0,currentWeekCount:0,currentWeekPercent:0,streakWeeks:0,bestStreakWeeks:0,completedWeeks:0,eligibleWeeks:0,weeks:[]};
  }
  const currentWeekStart=mondayOf(todaySerial);
  const firstEligibleWeek=mondayOf(createdSerial)+7;
  const lastClosedWeek=currentWeekStart-7;
  const counts=new Map();
  const seenIds=new Set();
  for(const activity of Array.isArray(activities)?activities:[]){
   if(!activity||normalized(activity.sport)!==modality)continue;
   const activityDate=parseDateOnly(String(activity.date??activity.activity_date??'').slice(0,10));
   if(activityDate===null)continue;
   if(activity.id!==undefined&&activity.id!==null){
    const id=String(activity.id);
    if(seenIds.has(id))continue;
    seenIds.add(id);
   }
   const start=mondayOf(activityDate);
   counts.set(start,(counts.get(start)||0)+1);
  }
  let currentWeekCount=0;
  for(const activity of Array.isArray(activities)?activities:[]){
   if(!activity||normalized(activity.sport)!==modality)continue;
   const activityDate=parseDateOnly(String(activity.date??activity.activity_date??'').slice(0,10));
   if(activityDate===null||activityDate<currentWeekStart||activityDate>todaySerial)continue;
   if(activity.id!==undefined&&activity.id!==null){
    const id=String(activity.id);
    if(!seenIds.has(id))continue;
    // Count each persisted activity id once in the current week.
    seenIds.delete(id);
   }
   currentWeekCount++;
  }
  const weeks=[];
  for(let start=firstEligibleWeek;start<=lastClosedWeek&&weeks.length<2600;start+=7){
   const count=counts.get(start)||0;
   weeks.push({start:formatDate(start),end:formatDate(start+6),count,met:count>=target});
  }
  let streakWeeks=0;
  for(let index=weeks.length-1;index>=0&&weeks[index].met;index--)streakWeeks++;
  let bestStreakWeeks=0,running=0,completedWeeks=0;
  for(const week of weeks){
   if(week.met){completedWeeks++;running++;bestStreakWeeks=Math.max(bestStreakWeeks,running)}
   else running=0;
  }
  const lastMet=[...weeks].reverse().find(week=>week.met);
  return {
   eligible:true,target,currentWeekStart:formatDate(currentWeekStart),
   currentWeekCount,currentWeekPercent:Math.min(100,Math.round(currentWeekCount/target*100)),
   streakWeeks,bestStreakWeeks,completedWeeks,eligibleWeeks:weeks.length,
   lastCompletedWeekStart:lastMet?.start||null,
   weeks:weeks.slice(-12)
  };
 }
 return {buildWeeklyConsistency,parseDateOnly,mondayOf,formatDate};
});
