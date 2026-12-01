/* NEXFIT | Pure human-readable workout text normalizer. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutHumanText=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function normalizeHumanText(value){
  const text=String(value??'').normalize('NFC').replace(/\s+/gu,' ').trim();
  if(!text)return '';
  const acronyms=new Set(['NEXFIT','HIIT','AMRAP','BCAA','TRX','MR','RM','PR','PB','ABC','API','CPF','CNPJ','URL','PDF']);
  const lower=text.toLocaleLowerCase('pt-BR');
  let first=true;
  return lower.replace(/[\p{L}\p{M}]+/gu,word=>{
   const upper=word.toLocaleUpperCase('pt-BR');
   if(acronyms.has(upper))return upper;
   if(first){first=false;return word.charAt(0).toLocaleUpperCase('pt-BR')+word.slice(1)}
   return word;
  });
 }
 return Object.freeze({normalizeHumanText});
});
