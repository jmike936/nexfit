/* NEXFIT | Local, opt-in workout share card. No account/profile data is accepted. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutShareCard=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function buildWorkoutShareCardData({summary={},exercises=[],setLogs=[]}={}){
  const exerciseById=new Map((Array.isArray(exercises)?exercises:[]).map(row=>[String(row.id),row]));
  const usedIds=new Set();
  let volumeKg=0;
  let loadedSets=0;
  for(const log of Array.isArray(setLogs)?setLogs:[]){
   const load=Number(log.load_kg),reps=Number(log.reps_completed);
   if(Number.isFinite(load)&&load>0&&Number.isFinite(reps)&&reps>0){
    volumeKg+=load*reps;
    loadedSets++;
   }
   if(log.exercise_id!=null&&(Number(log.duration_seconds)>0||reps>0))usedIds.add(String(log.exercise_id));
  }
  const exerciseNames=[];
  for(const id of usedIds){
   const name=String(exerciseById.get(id)?.name||'').trim();
   if(name&&!exerciseNames.includes(name))exerciseNames.push(name);
  }
  const date=summary.finishedAt?new Date(summary.finishedAt):null;
  const dateLabel=!date||Number.isNaN(date.getTime())?'Treino concluído':new Intl.DateTimeFormat('pt-BR',{dateStyle:'long'}).format(date);
  const durationSeconds=Math.max(0,Number(summary.durationSeconds)||0);
  const personalRecords=(Array.isArray(summary.personalRecords)?summary.personalRecords:[]).slice(0,4).map(item=>({
   exerciseName:String(item.exerciseName||'Exercício').trim().slice(0,48),
   records:(Array.isArray(item.records)?item.records:[]).slice(0,2).map(record=>({
    label:String(record.label||'Recorde').trim().slice(0,24),
    value:Number.isFinite(Number(record.value))?Number(record.value):null,
    type:String(record.type||'').slice(0,24)
   }))
  })).filter(item=>item.records.length);
  return Object.freeze({
   brand:'NEXFIT',
   workoutTitle:String(summary.workoutTitle||'Treino').trim().slice(0,64)||'Treino',
   dateLabel,
   durationSeconds,
   completedSets:Math.max(0,Number(summary.completedSets)||0),
   completedExercises:exerciseNames.length,
   volumeKg:Math.round(volumeKg*10)/10,
   loadedSets,
   exerciseNames:exerciseNames.slice(0,8),
   personalRecords,
   synced:!!summary.synced
  });
 }
 function formatDuration(seconds){
  const total=Math.max(0,Math.floor(Number(seconds)||0));
  const hours=Math.floor(total/3600),minutes=Math.floor(total%3600/60),remaining=total%60;
  if(hours)return hours+'h '+String(minutes).padStart(2,'0')+'min';
  if(minutes)return minutes+'min '+String(remaining).padStart(2,'0')+'s';
  return remaining+'s';
 }
 function roundedRect(ctx,x,y,width,height,radius){
  ctx.beginPath();ctx.moveTo(x+radius,y);ctx.arcTo(x+width,y,x+width,y+height,radius);ctx.arcTo(x+width,y+height,x,y+height,radius);ctx.arcTo(x,y+height,x,y,radius);ctx.arcTo(x,y,x+width,y,radius);ctx.closePath();
 }
 function drawWorkoutShareCard(data,canvas){
  if(!canvas||typeof canvas.getContext!=='function')throw new Error('Canvas indisponível neste navegador.');
  canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Não foi possível preparar a imagem.');
  const bg=ctx.createLinearGradient(0,0,1080,1350);bg.addColorStop(0,'#263626');bg.addColorStop(.55,'#151f1b');bg.addColorStop(1,'#10151d');
  ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350);
  ctx.fillStyle='#b7f34a';ctx.font='900 42px Inter,Arial,sans-serif';ctx.fillText('NEXFIT',76,100);
  ctx.fillStyle='#9cae99';ctx.font='500 24px Inter,Arial,sans-serif';ctx.fillText(data.dateLabel,78,154);
  ctx.fillStyle='#f4f7fa';ctx.font='800 58px Inter,Arial,sans-serif';
  const title=String(data.workoutTitle||'Treino').slice(0,42);ctx.fillText(title,76,260,920);
  const stats=[['DURAÇÃO',formatDuration(data.durationSeconds)],['SÉRIES',String(data.completedSets)],['VOLUME DE CARGA',data.volumeKg.toLocaleString('pt-BR',{maximumFractionDigits:1})+' kg'],['EXERCÍCIOS',String(data.completedExercises)]];
  const cardW=448,cardH=176,startY=330;
  stats.forEach((item,index)=>{
   const x=76+(index%2)*(cardW+24),y=startY+Math.floor(index/2)*(cardH+24);
   roundedRect(ctx,x,y,cardW,cardH,22);ctx.fillStyle='#202d26';ctx.fill();
   ctx.fillStyle='#a6b49f';ctx.font='700 22px Inter,Arial,sans-serif';ctx.fillText(item[0],x+28,y+48);
   ctx.fillStyle='#d5ff7b';ctx.font='800 48px Inter,Arial,sans-serif';ctx.fillText(item[1],x+28,y+116,cardW-56);
  });
  let y=770;
  if(data.exerciseNames.length){
   ctx.fillStyle='#f4f7fa';ctx.font='800 30px Inter,Arial,sans-serif';ctx.fillText('EXERCÍCIOS',76,y);y+=48;
   ctx.fillStyle='#c7d1c3';ctx.font='500 25px Inter,Arial,sans-serif';
   for(const name of data.exerciseNames.slice(0,6)){ctx.fillText('• '+name.slice(0,48),82,y);y+=40}
  }
  if(data.personalRecords.length){
   y=Math.max(y+18,1070);ctx.fillStyle='#d5ff7b';ctx.font='800 26px Inter,Arial,sans-serif';ctx.fillText('🏆 NOVOS RECORDES',76,y);y+=42;
   ctx.fillStyle='#f4f7fa';ctx.font='600 21px Inter,Arial,sans-serif';
   for(const item of data.personalRecords.slice(0,3)){
    const values=item.records.map(record=>record.label+(record.value==null?'':' · '+(record.type==='duration'?formatDuration(record.value):record.value+(record.type==='reps'?' reps':' kg')))).join(' / ');
    ctx.fillText((item.exerciseName+': '+values).slice(0,78),80,y);y+=34;
   }
  }
  ctx.fillStyle='#83917e';ctx.font='500 19px Inter,Arial,sans-serif';ctx.fillText('Seu progresso, no seu ritmo.',76,1280);
  ctx.fillStyle='#b7f34a';ctx.fillRect(76,1308,928,4);
  return canvas;
 }
 function createWorkoutShareCardBlob(data,{documentRef=globalThis.document}={}){
  if(!documentRef?.createElement)return Promise.reject(new Error('Geração de imagem indisponível.'));
  const canvas=documentRef.createElement('canvas');
  drawWorkoutShareCard(data,canvas);
  return new Promise((resolve,reject)=>{
   if(typeof canvas.toBlob!=='function'){reject(new Error('Este navegador não permite exportar a imagem.'));return}
   canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Não foi possível gerar o resumo em imagem.')),'image/png');
  });
 }
 async function shareOrDownloadWorkoutCardBlob(blob,{navigatorRef=globalThis.navigator,documentRef=globalThis.document,URLRef=globalThis.URL,FileCtor=globalThis.File,setTimeoutRef=globalThis.setTimeout}={}){
  if(!blob)throw new Error('A imagem do resumo ainda não está pronta.');
  const fileName='nexfit-resumo-treino.png';
  if(typeof FileCtor==='function'&&navigatorRef?.share&&navigatorRef?.canShare){
   const file=new FileCtor([blob],fileName,{type:'image/png'});
   let canShare=false;
   try{canShare=!!navigatorRef.canShare({files:[file]})}catch(_error){}
   if(canShare){
    try{
     // Call share synchronously before the first await to preserve transient user activation.
     const pendingShare=navigatorRef.share({files:[file],title:'Meu treino no NEXFIT',text:'Resumo do meu treino.'});
     await pendingShare;
     return 'shared';
    }catch(error){
     if(error?.name==='AbortError')throw error;
     if(error?.name!=='NotAllowedError')throw error;
    }
   }
  }
  if(!documentRef?.createElement||!URLRef?.createObjectURL)throw new Error('Compartilhamento e download não estão disponíveis neste navegador.');
  const url=URLRef.createObjectURL(blob),link=documentRef.createElement('a');
  link.href=url;link.download=fileName;link.style.display='none';documentRef.body.append(link);link.click();link.remove();
  if(typeof URLRef.revokeObjectURL==='function'){const revoke=()=>URLRef.revokeObjectURL(url);if(typeof setTimeoutRef==='function')setTimeoutRef(revoke,1000);else revoke()}
  return 'downloaded';
 }
 async function shareOrDownloadWorkoutCard(data,options={}){
  const createBlob=options.createBlob||createWorkoutShareCardBlob;
  const blob=await createBlob(data,{documentRef:options.documentRef||globalThis.document});
  return shareOrDownloadWorkoutCardBlob(blob,options);
 }
 return Object.freeze({buildWorkoutShareCardData,drawWorkoutShareCard,createWorkoutShareCardBlob,shareOrDownloadWorkoutCard,shareOrDownloadWorkoutCardBlob,formatDuration});
});
