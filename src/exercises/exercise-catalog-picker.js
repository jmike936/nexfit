/* NEXFIT | Pure filtering and markup for the exercise catalog picker. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitExerciseCatalogPicker=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function collectExerciseFilterValues(catalog,field){
  return [...new Set(catalog.flatMap(item=>(item[field]||[]).map(value=>typeof value==='string'?value:value?.name).filter(Boolean)))]
   .sort((a,b)=>a.localeCompare(b,'pt-BR'));
 }
 function renderEditExerciseCatalogPicker(catalog,query='',filters={},dependencies){
  const {exerciseSearchKey,normalizeHumanText,escapeHtml}=dependencies;
  const key=exerciseSearchKey(query),group=filters.group||'',modality=filters.modality||'',equipment=filters.equipment||'',pattern=filters.pattern||'';
  const filtered=catalog.filter(item=>{
   const groups=(item.taxonomy_groups||[]).map(value=>typeof value==='string'?value:value?.name);
   const modalities=(item.taxonomy_modalities||[]).map(value=>typeof value==='string'?value:value?.name);
   const equipments=(item.taxonomy_equipment||[]).map(value=>typeof value==='string'?value:value?.name);
   const patterns=(item.taxonomy_patterns||[]).map(value=>typeof value==='string'?value:value?.name);
   const text=[item.name,item.category,...groups,...modalities,...equipments,...patterns,...(item.primary_muscles||[]),...(item.secondary_muscles||[])].join(' ');
   return (!key||exerciseSearchKey(text).includes(key))&&(!group||groups.includes(group)||(!groups.length&&item.category===group))&&(!modality||modalities.includes(modality))&&(!equipment||equipments.includes(equipment))&&(!pattern||patterns.includes(pattern));
  });
  const grouped=new Map();
  filtered.forEach(item=>{const category=normalizeHumanText(item.category||'Outros');if(!grouped.has(category))grouped.set(category,[]);grouped.get(category).push(item)});
  const html=[...grouped.entries()].sort((a,b)=>a[0].localeCompare(b[0],'pt-BR',{sensitivity:'base'})).map(([category,items])=>
   '<div style="font-weight:700;padding:7px 5px 3px;color:var(--text-muted,#9aa8b7)">'+escapeHtml(category)+'</div>'+
   items.sort((a,b)=>normalizeHumanText(a.name).localeCompare(normalizeHumanText(b.name),'pt-BR',{sensitivity:'base'})).map(item=>
    '<button type="button" data-edit-catalog-pick="'+escapeHtml(item.id)+'" style="display:block;width:100%;text-align:left;padding:9px 8px;border:0;border-radius:6px;background:transparent;color:inherit">'+escapeHtml(normalizeHumanText(item.name))+'</button>'
   ).join('')
  ).join('');
  return html||'<p class="muted" style="padding:8px">Nenhum exercício encontrado.</p>';
 }
 function renderExerciseCatalogPicker(catalog,query='',filters={},dependencies){
  const {exerciseSearchKey,normalizeHumanText,escapeHtml}=dependencies;
  const key=exerciseSearchKey(query),group=filters.group||'',modality=filters.modality||'',equipment=filters.equipment||'',pattern=filters.pattern||'';
  const filtered=catalog.filter(item=>{
   const groups=(item.taxonomy_groups||[]).map(value=>typeof value==='string'?value:value.name);
   const text=[item.name,item.category,...groups,...(item.taxonomy_modalities||[]),...(item.taxonomy_equipment||[]),...(item.taxonomy_patterns||[]),...(item.primary_muscles||[]),...(item.secondary_muscles||[])].join(' ');
   return (!key||exerciseSearchKey(text).includes(key))&&(!group||groups.includes(group)||(!groups.length&&item.category===group))&&(!modality||(item.taxonomy_modalities||[]).includes(modality))&&(!equipment||(item.taxonomy_equipment||[]).includes(equipment))&&(!pattern||(item.taxonomy_patterns||[]).includes(pattern));
  });
  const grouped=new Map();
  filtered.forEach(item=>{const category=normalizeHumanText(item.category||'Outros');if(!grouped.has(category))grouped.set(category,[]);grouped.get(category).push(item)});
  const html=[...grouped.entries()].sort((a,b)=>a[0].localeCompare(b[0],'pt-BR',{sensitivity:'base'})).map(([category,items])=>
   '<div style="font-weight:700;padding:7px 5px 3px;color:var(--text-muted,#9aa8b7)">'+escapeHtml(category)+'</div>'+
   items.sort((a,b)=>normalizeHumanText(a.name).localeCompare(normalizeHumanText(b.name),'pt-BR',{sensitivity:'base'})).map(item=>
    '<button type="button" data-catalog-pick="'+escapeHtml(item.id)+'" style="display:block;width:100%;text-align:left;padding:9px 8px;border:0;border-radius:6px;background:transparent;color:inherit">'+escapeHtml(normalizeHumanText(item.name))+'</button>'
   ).join('')
  ).join('');
  return html||'<p class="muted" style="padding:8px">Nenhum exercício encontrado.</p>';
 }
 return Object.freeze({collectExerciseFilterValues,renderExerciseCatalogPicker,renderEditExerciseCatalogPicker});
});
