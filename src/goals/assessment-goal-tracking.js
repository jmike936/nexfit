'use strict';
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitAssessmentGoalTracking=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 function normalize(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase()}
 function metricForGoal(goal,catalog){
  const objective=normalize(goal.objective);
  if(objective==='perder peso'||objective==='ganhar peso')return 'body_mass';
  if(objective==='reduzir percentual de gordura')return 'body_fat_percent';
  const label=normalize(goal.metric);
  return (catalog?.METRICS||[]).find(metric=>normalize(metric.label)===label)?.key||'';
 }
 function calculate(goal,snapshot,catalog){
  if(!goal||goal.type!=='objective'||!snapshot||!Array.isArray(snapshot.assessments)||!Array.isArray(snapshot.measurements))return null;
  const metricKey=metricForGoal(goal,catalog),metric=(catalog?.METRICS||[]).find(item=>item.key===metricKey);
  if(!metric)return null;
  const unit=normalize(goal.targetUnit),metricUnit=normalize(metric.unit);
  if(!unit||unit!==metricUnit)return null;
  const target=Number(goal.targetValue??goal.targetPerWeek);
  if(!Number.isFinite(target)||target<=0)return null;
  const objective=normalize(goal.objective);
  const direction=/^(perder|reduzir|diminuir|baixar)/.test(objective)?'decrease':/^(ganhar|aumentar|subir|elevar)/.test(objective)?'increase':'';
  if(!direction)return null;
  const assessments=snapshot.assessments.slice().filter(item=>item?.id).sort((a,b)=>String(a.measured_at).localeCompare(String(b.measured_at))||String(a.created_at||'').localeCompare(String(b.created_at||'')));
  const entries=assessments.map(assessment=>{
   const row=snapshot.measurements.find(item=>item.assessment_id===assessment.id&&item.metric_key===metricKey&&normalize(item.unit)===metricUnit);
   const value=Number(row?.value);
   return row&&Number.isFinite(value)?{date:assessment.measured_at,value}:null;
  }).filter(Boolean);
  if(!entries.length)return null;
  const baseline=entries[0],latest=entries[entries.length-1],change=direction==='decrease'?baseline.value-latest.value:latest.value-baseline.value;
  const progress=Math.max(0,change),percent=Math.max(0,Math.min(100,Math.round(progress/target*100)));
  const number=value=>Number(value).toLocaleString('pt-BR',{maximumFractionDigits:2});
  const changeLabel=direction==='decrease'?'redução':'aumento';
  return Object.freeze({
   tracked:true,metricKey,metricLabel:metric.label,unit:metric.unit,direction,baseline:baseline.value,current:latest.value,change,percent,
   target,targetText:number(target)+' '+metric.unit,currentText:number(Math.abs(change))+' '+metric.unit+' de '+changeLabel+' desde '+new Date(baseline.date).toLocaleDateString('pt-BR'),
   complete:change>=target,assessmentCount:entries.length,latestDate:latest.date
  });
 }
 return Object.freeze({calculate,metricForGoal});
});