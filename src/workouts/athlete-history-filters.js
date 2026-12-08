/* NEXFIT | Safe client-side filters for the authenticated athlete's activity history. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitAthleteHistoryFilters=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function dateKey(value){
  const raw=String(value??'').trim();
  if(/^\d{4}-\d{2}-\d{2}$/.test(raw))return raw;
  const date=new Date(raw);
  if(Number.isNaN(date.getTime()))return '';
  return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
 }
 function filterAthleteHistory(items,{query='',sport='',period='all',now=new Date()}={}){
  const rows=Array.isArray(items)?items:[];
  const needle=String(query??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
  const selectedSport=String(sport??'').trim().toLocaleLowerCase('pt-BR');
  const days=({30:30,90:90,365:365})[String(period)]||0;
  const today=dateKey(now),cutoff=days?new Date(now.getFullYear(),now.getMonth(),now.getDate()-days+1):null;
  const cutoffKey=cutoff?dateKey(cutoff):'';
  return rows.filter(item=>{
   const itemSport=String(item?.sport||'Outras atividades').trim();
   if(selectedSport&&itemSport.toLocaleLowerCase('pt-BR')!==selectedSport)return false;
   const date=dateKey(item?.date);
   if(days&&(!date||date<cutoffKey||date>today))return false;
   if(needle){
    const haystack=[itemSport,item?.notes].map(value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR')).join(' ');
    if(!haystack.includes(needle))return false;
   }
   return true;
  }).sort((a,b)=>String(b?.date||'').localeCompare(String(a?.date||''))||String(b?.createdAt||'').localeCompare(String(a?.createdAt||'')));
 }
 return {filterAthleteHistory,dateKey};
});
