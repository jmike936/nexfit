/* NEXFIT | Pure builder for a completed workout set log row. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutSetLogBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildWorkoutSetLogRow({sessionId,item,reps,load='',isTimed=false,timedSeconds=0,effortType='none',effortNumber=null,completedAt,velocityReps=null,velocitySource=null}={}){
  if(!sessionId||!item?.exercise?.id||!Number.isInteger(item.setIndex)||item.setIndex<0)throw new TypeError('Sessão e série atual são obrigatórias.');
  if(typeof completedAt!=='string'||!completedAt)throw new TypeError('Data de conclusão é obrigatória.');
  let normalizedVelocityReps=null;
  if(velocityReps!==null&&velocityReps!==undefined){
   if(!Array.isArray(velocityReps)||velocityReps.length>50)throw new TypeError('Informe até 50 medições de velocidade.');
   const seen=new Set();
   normalizedVelocityReps=velocityReps.map(rep=>{
    if(!rep||typeof rep!=='object'||Array.isArray(rep))throw new TypeError('Medição de velocidade inválida.');
    const number=rep.rep_number,mean=rep.mean_velocity_mps,peak=rep.peak_velocity_mps;
    if(!Number.isInteger(number)||number<1||number>50||seen.has(number))throw new TypeError('Número de repetição inválido ou duplicado.');
    if(typeof mean!=='number'||!Number.isFinite(mean)||mean<=0||mean>5)throw new TypeError('Velocidade média deve estar entre 0 e 5 m/s.');
    if(peak!==null&&peak!==undefined&&(typeof peak!=='number'||!Number.isFinite(peak)||peak<=0||peak>6||peak<mean))throw new TypeError('Velocidade pico deve ser positiva, até 6 m/s e não inferior à média.');
    seen.add(number);return {rep_number:number,mean_velocity_mps:mean,peak_velocity_mps:peak??null};
   }).sort((a,b)=>a.rep_number-b.rep_number);
   if(normalizedVelocityReps.length&&!['manual','bluetooth','camera'].includes(velocitySource??'manual'))throw new TypeError('Origem da medição de velocidade inválida.');
  }
  const row={
   session_id:sessionId,
   exercise_id:item.exercise.id,
   set_number:item.setIndex+1,
   reps_completed:Number(reps),
   load_kg:isTimed?null:(load===''?(item.set?.load_kg??null):Number(load)),
   duration_seconds:isTimed?timedSeconds:null,
   rpe:effortType==='rpe'?effortNumber:null,
   rir:effortType==='rir'?effortNumber:null,
   completed_at:completedAt
  };
  if(normalizedVelocityReps?.length){row.velocity_reps=normalizedVelocityReps;row.velocity_source=velocitySource??'manual'}
  return row;
 }
 return Object.freeze({buildWorkoutSetLogRow});
});