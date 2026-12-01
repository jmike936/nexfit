/* NEXFIT | Pure renderer for grouped exercise catalog options. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitExerciseCatalogOptions=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderExerciseCatalogOptions(items,selectedId='',{normalizeHumanText,escapeHtml}){
  const grouped=new Map();
  const uncategorized='Outros';
  for(const item of items||[]){
   const category=normalizeHumanText(item.category||uncategorized);
   if(!grouped.has(category))grouped.set(category,[]);
   grouped.get(category).push(item);
  }
  const groups=[...grouped.entries()].sort((a,b)=>a[0].localeCompare(b[0],'pt-BR',{sensitivity:'base'}));
  const options=groups.map(([category,groupItems])=>{
   const rows=groupItems.slice().sort((a,b)=>normalizeHumanText(a.name).localeCompare(normalizeHumanText(b.name),'pt-BR',{sensitivity:'base'}))
    .map(item=>'<option value="'+escapeHtml(item.id)+'" '+(String(item.id)===String(selectedId)?'selected':'')+'>'+escapeHtml(normalizeHumanText(item.name))+'</option>').join('');
   return '<optgroup label="'+escapeHtml(category)+'">'+rows+'</optgroup>';
  }).join('');
  return '<option value="">Selecione um exercício…</option>'+options;
 }
 return Object.freeze({renderExerciseCatalogOptions});
});
