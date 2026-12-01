/* NEXFIT | Pure workout input parsers (browser + Node tests). */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutInputParsers=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function parseRestSeconds(value){
  const text=String(value??'').trim().toLocaleLowerCase('pt-BR');
  if(!text)return 0;
  const clock=text.match(/^(\\d{1,2}):([0-5]?\\d)$/);
  if(clock){const seconds=Number(clock[1])*60+Number(clock[2]);if(seconds>3600)throw new Error('O descanso deve ficar entre 0 e 60 minutos.');return seconds}
  const match=text.match(/^(\\d+(?:[.,]\\d+)?)\\s*(min|minuto|minutos|m|s|seg|segundo|segundos)?$/);
  if(!match)throw new Error('Informe o descanso em segundos, minutos ou mm:ss.');
  const amount=Number(match[1].replace(',','.'));
  const unit=match[2]||'s';
  const seconds=/^(min|minuto|minutos|m)$/.test(unit)?amount*60:amount;
  if(!Number.isFinite(seconds)||seconds<0||seconds>3600)throw new Error('O descanso deve ficar entre 0 e 60 minutos.');
  return Math.round(seconds);
 }
 function parseRepScheme(raw){
  const text=String(raw||'').trim().toUpperCase();
  const multi=text.match(/^(\\d+)\\s*X\\s*(MR|AMRAP|\\d+(?:[.,]\\d+)?)$/);
  if(multi){const n=Number(multi[1]),rep=/^(MR|AMRAP)$/.test(multi[2])?'MR':Number(multi[2].replace(',','.'));if(n<1||n>30)throw Error('O número de séries deve ficar entre 1 e 30.');return Array(n).fill(rep)}
  const parts=text.split(/[,;\\s]+/).filter(Boolean),out=parts.map(x=>/^(MR|AMRAP)$/.test(x)?'MR':Number(x.replace(',','.')));
  if(!out.length||out.some(x=>x!=='MR'&&(!Number.isFinite(x)||x<=0)))throw Error('Use valores como 3 x 10, 3 x MR ou 12, 10, 8.');
  return out;
 }
 return Object.freeze({parseRestSeconds,parseRepScheme});
});
