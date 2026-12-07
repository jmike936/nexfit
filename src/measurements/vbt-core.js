/* NEXFIT | Pure velocity-based training calculations. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitVbtCore=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const round=(value,digits=3)=>Number(value.toFixed(digits));
 function normalizeRepetitions(rows){
  if(!Array.isArray(rows)||rows.length<1||rows.length>50)throw new TypeError('Informe entre 1 e 50 repetições.');
  const seen=new Set();
  return rows.map(row=>{
   if(!row||typeof row!=='object'||Array.isArray(row))throw new TypeError('Repetição inválida.');
   const number=row.rep_number,mean=row.mean_velocity_mps,peak=row.peak_velocity_mps;
   if(!Number.isInteger(number)||number<1||number>50||seen.has(number))throw new TypeError('Número de repetição inválido ou duplicado.');
   if(typeof mean!=='number'||!Number.isFinite(mean)||mean<=0||mean>5)throw new TypeError('Velocidade média deve estar entre 0 e 5 m/s.');
   if(peak!==null&&peak!==undefined&&(typeof peak!=='number'||!Number.isFinite(peak)||peak<=0||peak>6||peak<mean))throw new TypeError('Velocidade pico deve ser positiva, até 6 m/s e não inferior à média.');
   seen.add(number);
   return {rep_number:number,mean_velocity_mps:mean,peak_velocity_mps:peak??null};
  }).sort((a,b)=>a.rep_number-b.rep_number);
 }
 function calculateVelocityLoss(rows){
  const repetitions=normalizeRepetitions(rows);
  if(repetitions.length<2)return {available:false,reason:'insufficient_repetitions',repetitions_count:1,velocity_loss_pct:null};
  const velocities=repetitions.map(row=>row.mean_velocity_mps);
  const fastest=Math.max(...velocities),slowest=Math.min(...velocities);
  return {
   available:true,
   reason:null,
   repetitions_count:repetitions.length,
   fastest_velocity_mps:round(fastest),
   slowest_velocity_mps:round(slowest),
   velocity_loss_pct:round((fastest-slowest)/fastest*100,1)
  };
 }
 function fitLoadVelocityProfile(observations){
  if(!Array.isArray(observations))throw new TypeError('As observações devem ser uma lista.');
  const groups=new Map();
  for(const row of observations){
   if(!row||typeof row!=='object'||Array.isArray(row))throw new TypeError('Observação inválida.');
   const load=row.load_kg,velocity=row.mean_velocity_mps;
   if(typeof load!=='number'||!Number.isFinite(load)||load<=0||load>1500)throw new TypeError('Carga deve estar entre 0 e 1500 kg.');
   if(typeof velocity!=='number'||!Number.isFinite(velocity)||velocity<=0||velocity>5)throw new TypeError('Velocidade média deve estar entre 0 e 5 m/s.');
   if(!groups.has(load))groups.set(load,[]);
   groups.get(load).push(velocity);
  }
  const points=[...groups.entries()].map(([load,values])=>({load_kg:load,mean_velocity_mps:values.reduce((sum,value)=>sum+value,0)/values.length})).sort((a,b)=>a.load_kg-b.load_kg);
  if(points.length<3)return {available:false,reason:'insufficient_loads',load_levels:points.length,points,slope:null,intercept:null,r_squared:null};
  const meanX=points.reduce((sum,p)=>sum+p.load_kg,0)/points.length;
  const meanY=points.reduce((sum,p)=>sum+p.mean_velocity_mps,0)/points.length;
  const numerator=points.reduce((sum,p)=>sum+(p.load_kg-meanX)*(p.mean_velocity_mps-meanY),0);
  const denominator=points.reduce((sum,p)=>sum+(p.load_kg-meanX)**2,0);
  if(denominator===0)return {available:false,reason:'insufficient_loads',load_levels:points.length,points,slope:null,intercept:null,r_squared:null};
  const slope=numerator/denominator,intercept=meanY-slope*meanX;
  const total=points.reduce((sum,p)=>sum+(p.mean_velocity_mps-meanY)**2,0);
  const residual=points.reduce((sum,p)=>sum+(p.mean_velocity_mps-(intercept+slope*p.load_kg))**2,0);
  const rSquared=total===0?(residual===0?1:0):Math.max(0,Math.min(1,1-residual/total));
  const reason=slope>=0?'non_decreasing':rSquared<0.7?'low_fit':null;
  return {
   available:reason===null,
   reason,
   load_levels:points.length,
   points:points.map(p=>({load_kg:round(p.load_kg,1),mean_velocity_mps:round(p.mean_velocity_mps)})),
   slope:round(slope,6),
   intercept:round(intercept,4),
   r_squared:round(rSquared,3),
   min_load_kg:points[0].load_kg,
   max_load_kg:points[points.length-1].load_kg,
   min_velocity_mps:round(Math.min(...points.map(p=>p.mean_velocity_mps))),
   max_velocity_mps:round(Math.max(...points.map(p=>p.mean_velocity_mps)))
  };
 }
 function estimateLoadAtVelocity(profile,targetVelocity){
  if(!profile?.available||typeof targetVelocity!=='number'||!Number.isFinite(targetVelocity)||targetVelocity<=0)return null;
  if(targetVelocity<profile.min_velocity_mps||targetVelocity>profile.max_velocity_mps)return null;
  if(typeof profile.slope!=='number'||profile.slope>=0||typeof profile.intercept!=='number')return null;
  const load=(targetVelocity-profile.intercept)/profile.slope;
  if(!Number.isFinite(load)||load<profile.min_load_kg||load>profile.max_load_kg)return null;
  return round(load,1);
 }
 return Object.freeze({normalizeRepetitions,calculateVelocityLoss,fitLoadVelocityProfile,estimateLoadAtVelocity});
});
