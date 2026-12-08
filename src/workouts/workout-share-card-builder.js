/* NEXFIT | Shareable workout completion card model and PNG renderer. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutShareCardBuilder=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function numberLabel(value){
  return new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(Math.max(0,Number(value)||0));
 }
 function truncate(value,max=42){
  const text=String(value||'').replace(/\s+/g,' ').trim();
  return text.length>max?text.slice(0,max-1).trimEnd()+'…':text;
 }
 function durationLabel(seconds){
  const total=Math.max(0,Math.floor(Number(seconds)||0));
  if(total<60)return total+'s';
  const hours=Math.floor(total/3600),minutes=Math.floor((total%3600)/60);
  return hours?hours+'h '+String(minutes).padStart(2,'0')+'min':minutes+' min';
 }
 function timeMetricLabel(seconds){
  const value=Math.max(0,Math.floor(Number(seconds)||0));
  return value<60?value+'s':durationLabel(value);
 }
 function recordValue(record){
  const value=Number(record.value)||0;
  if(record.type==='duration'){
   const minutes=Math.floor(value/60),seconds=Math.floor(value%60);
   return minutes+':'+String(seconds).padStart(2,'0');
  }
  if(record.type==='reps')return numberLabel(value)+' reps';
  return numberLabel(value)+' kg';
 }
 function buildWorkoutShareCardModel(summary={}){
  const finishedAt=new Date(summary.finishedAt||Date.now());
  const validDate=Number.isFinite(finishedAt.getTime());
  const dateLabel=validDate?finishedAt.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
  const dateKey=validDate?[finishedAt.getFullYear(),String(finishedAt.getMonth()+1).padStart(2,'0'),String(finishedAt.getDate()).padStart(2,'0')].join(''): 'treino';
  const rawExerciseSummaries=Array.isArray(summary.exerciseSummaries)?summary.exerciseSummaries:[];
  const seenExerciseIds=new Set();
  const exerciseSummaries=rawExerciseSummaries.filter(item=>{
   if(item?.exerciseId===null||item?.exerciseId===undefined||item.exerciseId==='')return true;
   const id=String(item.exerciseId);
   if(seenExerciseIds.has(id))return false;
   seenExerciseIds.add(id);return true;
  });
  const records=Array.isArray(summary.personalRecords)?summary.personalRecords:[];
  const recordLines=records.flatMap(item=>(item.records||[]).map(record=>({
   exerciseName:truncate(item.exerciseName,30),
   label:truncate(record.label||'Recorde',24),
   value:recordValue(record)
  }))).slice(0,3);
  return {
   title:truncate(summary.workoutTitle||'Meu treino',48),
   dateLabel,
   durationLabel:durationLabel(summary.durationSeconds),
   volumeLabel:Number(summary.totalVolumeKg)>0?numberLabel(summary.totalVolumeKg)+' kg':'—',
   setsLabel:String(Number(summary.completedSets)||0)+'/'+String(Number(summary.totalSets)||0),
   exercisesLabel:String(Number(summary.completedExercises)||0)+'/'+String(Number(summary.totalExercises)||0),
   exerciseLines:exerciseSummaries.slice(0,4).map(item=>({
    name:truncate(item.exerciseName||'Exercício',34),
    detail:(Number(item.completedSets)||0)+'/'+(Number(item.totalSets)||0)+' séries',
    metric:Number(item.totalVolumeKg)>0?numberLabel(item.totalVolumeKg)+' kg':(Number(item.totalTimedSeconds)>0?timeMetricLabel(item.totalTimedSeconds):'')
   })),
   moreExercises:Math.max(0,exerciseSummaries.length-4),
   recordLines,
   syncedLabel:summary.synced?'TREINO SINCRONIZADO':'SALVO NO APARELHO',
   filename:'nexfit-treino-'+dateKey+'.png'
  };
 }
 function roundedRect(ctx,x,y,width,height,radius){
  const r=Math.min(radius,width/2,height/2);
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+width-r,y);ctx.quadraticCurveTo(x+width,y,x+width,y+r);
  ctx.lineTo(x+width,y+height-r);ctx.quadraticCurveTo(x+width,y+height,x+width-r,y+height);
  ctx.lineTo(x+r,y+height);ctx.quadraticCurveTo(x,y+height,x,y+height-r);
  ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
 }
 function drawWrappedText(ctx,value,x,y,maxWidth,lineHeight,maxLines=2){
  const words=String(value||'').split(/\s+/).filter(Boolean),lines=[];let line='';
  for(const word of words){
   const candidate=line?line+' '+word:word;
   if(line&&ctx.measureText(candidate).width>maxWidth){lines.push(line);line=word}else line=candidate;
  }
  if(line)lines.push(line);
  const visible=lines.slice(0,maxLines);
  if(lines.length>maxLines&&visible.length){
   let last=visible[visible.length-1];
   while(last&&ctx.measureText(last+'…').width>maxWidth)last=last.slice(0,-1);
   visible[visible.length-1]=last+'…';
  }
  visible.forEach((text,index)=>ctx.fillText(text,x,y+index*lineHeight));
  return visible.length;
 }
 function drawWorkoutShareCard(ctx,model,logo){
  const width=1080,height=1350;
  const background=ctx.createLinearGradient(0,0,width,height);
  background.addColorStop(0,'#101a14');background.addColorStop(1,'#1b2920');
  ctx.fillStyle=background;ctx.fillRect(0,0,width,height);
  ctx.fillStyle='#b7f34a';ctx.fillRect(0,0,width,14);
  ctx.globalAlpha=.08;ctx.fillStyle='#b7f34a';ctx.beginPath();ctx.arc(1000,180,230,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;

  const logoWidth=210,logoHeight=140;
  ctx.drawImage(logo,(width-logoWidth)/2,18,logoWidth,logoHeight);
  ctx.fillStyle='#a0a99c';ctx.font='700 22px Arial,sans-serif';ctx.textAlign='center';ctx.fillText('TREINO CONCLUÍDO',width/2,190);ctx.textAlign='left';
  ctx.fillStyle='#f4f7fa';ctx.font='800 54px Arial,sans-serif';
  drawWrappedText(ctx,model.title,76,270,920,64,2);
  ctx.fillStyle='#a0a99c';ctx.font='24px Arial,sans-serif';ctx.fillText(model.dateLabel,76,350);

  const stats=[
   {label:'TEMPO DE TREINO',value:model.durationLabel},
   {label:'VOLUME TOTAL',value:model.volumeLabel},
   {label:'SÉRIES REGISTRADAS',value:model.setsLabel},
   {label:'EXERCÍCIOS CONCLUÍDOS',value:model.exercisesLabel}
  ];
  stats.forEach((item,index)=>{
   const x=76+(index%2)*474,y=390+Math.floor(index/2)*164;
   roundedRect(ctx,x,y,448,140,22);ctx.fillStyle='#1d2b22';ctx.fill();
   ctx.strokeStyle='#354b37';ctx.lineWidth=2;ctx.stroke();
   ctx.fillStyle='#a0a99c';ctx.font='700 18px Arial,sans-serif';ctx.fillText(item.label,x+26,y+42);
   ctx.fillStyle='#d5ff7b';ctx.font='800 42px Arial,sans-serif';ctx.fillText(item.value,x+26,y+100);
  });

  roundedRect(ctx,76,720,928,340,22);ctx.fillStyle='#17231b';ctx.fill();
  ctx.strokeStyle='#354b37';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#b7f34a';ctx.font='800 24px Arial,sans-serif';ctx.fillText('EXERCÍCIOS',108,770);
  if(!model.exerciseLines.length){
   ctx.fillStyle='#a0a99c';ctx.font='24px Arial,sans-serif';ctx.fillText('Séries registradas no seu ritmo.',108,836);
  }else{
   model.exerciseLines.forEach((item,index)=>{
    const y=824+index*48;
    ctx.fillStyle='#f4f7fa';ctx.font='700 23px Arial,sans-serif';ctx.fillText(item.name,108,y);
    ctx.fillStyle='#a0a99c';ctx.font='20px Arial,sans-serif';
    const detail=item.metric?item.detail+' · '+item.metric:item.detail;
    ctx.textAlign='right';ctx.fillText(detail,968,y);ctx.textAlign='left';
   });
   if(model.moreExercises){ctx.fillStyle='#a0a99c';ctx.font='19px Arial,sans-serif';ctx.fillText('+'+model.moreExercises+' exercícios',108,1030)}
  }

  roundedRect(ctx,76,1090,928,150,22);ctx.fillStyle='#202d20';ctx.fill();
  ctx.strokeStyle='#526b32';ctx.lineWidth=2;ctx.stroke();
  if(model.recordLines.length){
   ctx.fillStyle='#d5ff7b';ctx.font='800 22px Arial,sans-serif';ctx.fillText('🏆 NOVOS RECORDES',108,1136);
   model.recordLines.forEach((item,index)=>{
    const y=1178+index*28;
    ctx.fillStyle='#f4f7fa';ctx.font='19px Arial,sans-serif';
    ctx.fillText(truncate(item.exerciseName+' · '+item.label+' · '+item.value,72),108,y);
   });
  }else{
   ctx.fillStyle='#d5ff7b';ctx.font='800 23px Arial,sans-serif';ctx.fillText('CONSISTÊNCIA CONTA.',108,1150);
   ctx.fillStyle='#a0a99c';ctx.font='20px Arial,sans-serif';ctx.fillText('Cada sessão é mais um passo na sua evolução.',108,1192);
  }

  ctx.fillStyle='#b7f34a';ctx.font='700 18px Arial,sans-serif';ctx.fillText(model.syncedLabel,76,1290);
  ctx.fillStyle='#a0a99c';ctx.font='18px Arial,sans-serif';ctx.textAlign='right';ctx.fillText('Evolua no seu ritmo.',1004,1290);ctx.textAlign='left';
 }
 function shareWorkoutImageFile(artifact,environment={}){
  const navigatorLike=environment.navigator||(typeof navigator!=='undefined'?navigator:null);
  const download=typeof environment.download==='function'?environment.download:()=>{};
  const onFallback=typeof environment.onFallback==='function'?environment.onFallback:()=>{};
  const fallback=error=>{
   if(error?.name==='AbortError')return;
   download(artifact.blob,artifact.filename);
   onFallback(error||null);
  };
  let canShareFile=false;
  try{canShareFile=!!artifact?.file&&typeof navigatorLike?.share==='function'&&typeof navigatorLike?.canShare==='function'&&navigatorLike.canShare({files:[artifact.file]})}catch{}
  if(!canShareFile){fallback(null);return 'download'}
  try{
   // Call share synchronously during the click handler to preserve transient user activation.
   Promise.resolve(navigatorLike.share({files:[artifact.file],title:'Treino NEXFIT',text:'Treino concluído no NEXFIT.'})).catch(fallback);
  }catch(error){fallback(error)}
  return 'share';
 }
 function loadShareCardLogo(environment){
  const ImageCtor=environment.Image||globalThis.Image;
  if(typeof ImageCtor!=='function')return Promise.reject(new Error('A logomarca não está disponível neste dispositivo.'));
  return new Promise((resolve,reject)=>{
   const logo=new ImageCtor();
   logo.onload=()=>resolve(logo);
   logo.onerror=()=>reject(new Error('Não foi possível carregar a logomarca para o compartilhamento.'));
   logo.src=environment.logoUrl||'/assets/nexfit-neon-logo.svg';
  });
 }
 async function createWorkoutShareImageFile(summary,environment=globalThis){
  const doc=environment.document;
  if(!doc?.createElement)throw new Error('A geração de imagem não está disponível neste dispositivo.');
  const model=buildWorkoutShareCardModel(summary);
  const logo=await loadShareCardLogo(environment);
  const canvas=doc.createElement('canvas');canvas.width=1080;canvas.height=1350;
  const context=canvas.getContext('2d');
  if(!context)throw new Error('Não foi possível preparar a imagem do treino.');
  drawWorkoutShareCard(context,model,logo);
  const dataUrl=canvas.toDataURL('image/png');
  const base64=dataUrl.split(',')[1]||'';
  const binary=environment.atob?environment.atob(base64):atob(base64);
  const bytes=new Uint8Array(binary.length);
  for(let index=0;index<binary.length;index++)bytes[index]=binary.charCodeAt(index);
  const blob=new Blob([bytes],{type:'image/png'});
  const FileCtor=environment.File||globalThis.File;
  const file=typeof FileCtor==='function'?new FileCtor([blob],model.filename,{type:'image/png'}):null;
  return {blob,file,filename:model.filename,model};
 }
 return Object.freeze({buildWorkoutShareCardModel,drawWorkoutShareCard,createWorkoutShareImageFile,shareWorkoutImageFile});
});
