(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.NexfitExerciseEvolutionCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim().toLocaleLowerCase('pt-BR');
 function canonicalMuscle(value){
  const key=normalize(value);
  if(!key)return '';
  if(/peito|peitoral|pector/.test(key))return 'Peito';
  if(/costas|dorsal|latissimo|latissimus|trapezio/.test(key))return 'Costas';
  if(/ombro|deltoid/.test(key))return 'Ombros';
  if(/biceps/.test(key))return 'Bíceps';
  if(/triceps/.test(key))return 'Tríceps';
  if(/quadriceps|coxa anterior/.test(key))return 'Quadríceps';
  if(/posterior|isquiotib|hamstring|femoral/.test(key))return 'Posterior de coxa';
  if(/glute/.test(key))return 'Glúteos';
  if(/panturrilha|gastrocnemio|soleo|calf/.test(key))return 'Panturrilhas';
  if(/abdomen|obliquo|core/.test(key))return 'Abdômen';
  if(/antebraco|forearm/.test(key))return 'Antebraços';
  return String(value).trim().replace(/\s+/g,' ');
 }
 function estimateOneRepMax(load,reps,formula='epley'){
  const weight=Number(load),count=Number(reps);
  if(!Number.isFinite(weight)||weight<=0||!Number.isInteger(count)||count<1)return null;
  if(formula==='epley')return count<=12?weight*(1+count/30):null;
  if(formula==='brzycki')return count<=10?36*weight/(37-count):null;
  return null;
 }
 function weekStartKey(value){
  const raw=parseCalendarDate(value);
  if(!raw)return '';
  const date=new Date(raw+'T12:00:00Z');
  date.setUTCDate(date.getUTCDate()-((date.getUTCDay()+6)%7));
  return date.toISOString().slice(0,10);
 }
 function parseCalendarDate(value){
  const raw=String(value??'').slice(0,10);
  const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if(!match)return null;
  const year=Number(match[1]),month=Number(match[2]),day=Number(match[3]);
  const date=new Date(Date.UTC(year,month-1,day));
  if(date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day)return null;
  return raw;
 }
 function aggregateDateRange(logs,sessionDateById,start,end){
  const sessions=new Set(),exercises=new Set();let sets=0;
  for(const log of logs){
   if(!log?.session_id)continue;
   const date=parseCalendarDate(sessionDateById.get(String(log.session_id))||log.completed_at);
   if(!date||date<start||date>end)continue;
   sessions.add(String(log.session_id));
   if(log.exercise_id)exercises.add(String(log.exercise_id));
   sets+=1;
  }
  return {sessions:sessions.size,exercises:exercises.size,sets};
 }
 function compareCalendarActivity({logs=[],sessionDateById=new Map(),asOfDate}={}){
  const today=parseCalendarDate(asOfDate);
  if(!today)return {eligible:false,month:{current:{sessions:0,exercises:0,sets:0},previous:{sessions:0,exercises:0,sets:0}},year:{current:{sessions:0,exercises:0,sets:0},previous:{sessions:0,exercises:0,sets:0}}};
  const [year,month,day]=today.split('-').map(Number);
  const monthStart=year+'-'+String(month).padStart(2,'0')+'-01';
  const previousMonthDate=new Date(Date.UTC(year,month-1,0));
  const previousMonthDay=Math.min(day,previousMonthDate.getUTCDate());
  const previousMonthEnd=previousMonthDate.getUTCFullYear()+'-'+String(previousMonthDate.getUTCMonth()+1).padStart(2,'0')+'-'+String(previousMonthDay).padStart(2,'0');
  const previousMonthStart=previousMonthDate.getUTCFullYear()+'-'+String(previousMonthDate.getUTCMonth()+1).padStart(2,'0')+'-01';
  const previousYear=year-1;
  const previousYearLastDay=new Date(Date.UTC(previousYear,month,0)).getUTCDate();
  const previousYearDay=Math.min(day,previousYearLastDay);
  const previousYearEnd=previousYear+'-'+String(month).padStart(2,'0')+'-'+String(previousYearDay).padStart(2,'0');
  return {
   eligible:true,
   month:{
    current:aggregateDateRange(logs,sessionDateById,monthStart,today),
    previous:aggregateDateRange(logs,sessionDateById,previousMonthStart,previousMonthEnd)
   },
   year:{
    current:aggregateDateRange(logs,sessionDateById,String(year)+'-01-01',today),
    previous:aggregateDateRange(logs,sessionDateById,String(previousYear)+'-01-01',previousYearEnd)
   }
  };
 }
 function aggregateWeeklyActivity({logs=[],sessionDateById=new Map()}={}){
  const weeks=new Map();
  for(const log of logs){
   const date=sessionDateById.get(String(log.session_id))||log.completed_at||'';
   const week=weekStartKey(date);if(!week||!log.session_id)continue;
   if(!weeks.has(week))weeks.set(week,{week,sessions:new Set(),exercises:new Set(),sets:0});
   const summary=weeks.get(week);
   summary.sessions.add(String(log.session_id));
   if(log.exercise_id)summary.exercises.add(String(log.exercise_id));
   summary.sets+=1;
  }
  return [...weeks.values()].map(x=>({week:x.week,sessions:x.sessions.size,exercises:x.exercises.size,sets:x.sets})).sort((a,b)=>a.week.localeCompare(b.week));
 }
 function aggregateWeeklyVolume({logs=[],exerciseById=new Map(),catalogById=new Map(),sessionDateById=new Map()}={}){
  const groups=new Map(),weekSet=new Set();
  for(const log of logs){
   const load=Number(log.load_kg),reps=Number(log.reps_completed),timed=Number(log.duration_seconds)>0;
   if(!timed&&(!Number.isFinite(load)||load<=0||!Number.isFinite(reps)||reps<=0))continue;
   const exercise=exerciseById.get(String(log.exercise_id));
   if(!exercise?.catalogId)continue;
   const catalog=catalogById.get(String(exercise.catalogId));
   const rawMuscles=Array.isArray(catalog?.primary_muscles)?catalog.primary_muscles:[];
   const muscles=[...new Set(rawMuscles.map(canonicalMuscle).filter(Boolean))];
   if(!muscles.length)continue;
   const date=sessionDateById.get(String(log.session_id))||log.completed_at||'';
   const week=weekStartKey(date);if(!week)continue;
   weekSet.add(week);
   const share=1/muscles.length;
   for(const muscle of muscles){
    if(!groups.has(muscle))groups.set(muscle,{muscle,totalSets:0,weeks:{}});
    const group=groups.get(muscle);
    if(!group.weeks[week])group.weeks[week]={sets:0};
    group.weeks[week].sets+=share;
    group.totalSets+=share;
   }
  }
  const weeks=[...weekSet].sort();
  return {weeks,groups:[...groups.values()].sort((a,b)=>b.totalSets-a.totalSets||a.muscle.localeCompare(b.muscle,'pt-BR'))};
 }
 function summarizeRecentTrend(points=[],windowSize=3,neutralThresholdPercent=3){
  const size=Number.isInteger(windowSize)&&windowSize>0?windowSize:3;
  const threshold=Number.isFinite(Number(neutralThresholdPercent))&&Number(neutralThresholdPercent)>=0?Number(neutralThresholdPercent):3;
  const bySession=new Map();
  for(const point of Array.isArray(points)?points:[]){
   const id=String(point?.sessionId??''),rawValue=point?.value;
   if(!id||rawValue===null||rawValue===undefined||(typeof rawValue==='string'&&!rawValue.trim()))continue;
   const value=Number(rawValue);
   if(!Number.isFinite(value)||value<0)continue;
   const previous=bySession.get(id);
   if(!previous||String(point.date||'')>String(previous.date||''))bySession.set(id,{sessionId:id,date:String(point.date||''),value});
  }
  const ordered=[...bySession.values()].sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  if(ordered.length<size*2)return Object.freeze({eligible:false,direction:'insufficient',changePercent:null,recentAverage:null,previousAverage:null,recentSessions:Math.min(size,ordered.length),previousSessions:Math.max(0,ordered.length-size)});
  const previous=ordered.slice(-(size*2),-size),recent=ordered.slice(-size);
  const average=rows=>rows.reduce((sum,row)=>sum+row.value,0)/rows.length;
  const previousAverage=average(previous),recentAverage=average(recent);
  if(previousAverage<=0)return Object.freeze({eligible:false,direction:'insufficient',changePercent:null,recentAverage,previousAverage,recentSessions:size,previousSessions:size});
  const changePercent=(recentAverage-previousAverage)/previousAverage*100;
  const direction=changePercent>0&&changePercent>=threshold?'increase':changePercent<0&&changePercent<=-threshold?'decrease':'stable';
  return Object.freeze({eligible:true,direction,changePercent,recentAverage,previousAverage,recentSessions:size,previousSessions:size});
 }
 return {canonicalMuscle,weekStartKey,aggregateWeeklyActivity,aggregateWeeklyVolume,estimateOneRepMax,compareCalendarActivity,summarizeRecentTrend};
});
