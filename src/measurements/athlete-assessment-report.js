'use strict';
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitAthleteAssessmentReport=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 function escapeHtml(value){
  return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 }
 function formatDate(value){
  if(!value)return '—';
  const date=new Date(value);
  return Number.isNaN(date.getTime())?'—':date.toLocaleDateString('pt-BR');
 }
 function formatNumber(value,digits=2){
  const number=Number(value);
  return Number.isFinite(number)?number.toLocaleString('pt-BR',{maximumFractionDigits:digits}):'—';
 }
 function formatDelta(first,last,unit,digits=2){
  const before=Number(first),after=Number(last);
  if(!Number.isFinite(before)||!Number.isFinite(after)||!unit)return '—';
  const delta=after-before,sign=delta>0?'+':'';
  return sign+formatNumber(delta,digits)+(unit==='%'?' p.p.':' '+escapeHtml(unit));
 }
 function metricDelta(rows,key){
  const entries=rows.map(group=>group.find(row=>row.metric_key===key)).filter(row=>row&&Number.isFinite(Number(row.value)));
  if(entries.length<2)return '—';
  const first=entries[0],last=entries[entries.length-1];
  if(String(first.unit||'').trim().toLowerCase()!==String(last.unit||'').trim().toLowerCase())return '—';
  return formatDelta(first.value,last.value,first.unit);
 }
 function protocolInputValue(assessment){
  const key=assessment?.protocol_key,label=String(assessment?.protocol_label||'');
  if(key==='jackson_pollock_3'){
   if(/masculino/i.test(label))return 'skinfold-jackson-pollock-3-male';
   if(/feminino/i.test(label))return 'skinfold-jackson-pollock-3-female';
   return 'skinfold-jackson-pollock-3';
  }
  return ({
   jackson_pollock_7:'skinfold-jackson-pollock-7',
   durnin_womersley_4:'skinfold-durnin-womersley',
   faulkner_4:'skinfold-faulkner',
   isak:'skinfold-isak'
  })[key]||'';
 }
 function buildHtml(options={}){
  const assessments=(Array.isArray(options.assessments)?options.assessments:[])
   .filter(row=>row&&row.id)
   .sort((a,b)=>String(a.measured_at).localeCompare(String(b.measured_at)));
  const measurements=Array.isArray(options.measurements)?options.measurements:[];
  const photos=Array.isArray(options.photos)?options.photos.filter(photo=>photo?.signedUrl):[];
  const performanceTests=Array.isArray(options.performanceTests)?options.performanceTests:[];
  const catalog=options.catalog||null;
  const athleteName=escapeHtml(options.athleteName||'Atleta');
  const returnUrl=escapeHtml(options.returnUrl||'./');
  const logoUrl=escapeHtml(options.logoUrl||'./assets/nexfit-neon-logo-black.webp');
  const metricRows=assessments.map(assessment=>measurements.filter(row=>row.assessment_id===assessment.id));
  const knownMetrics=catalog?.METRICS||[];
  const metricKeys=[...new Set(metricRows.flat().map(row=>row.metric_key))];
  metricKeys.sort((a,b)=>{
   const ai=knownMetrics.findIndex(item=>item.key===a),bi=knownMetrics.findIndex(item=>item.key===b);
   return (ai<0?999:ai)-(bi<0?999:bi);
  });
  const labelFor=key=>knownMetrics.find(item=>item.key===key)?.label||String(key).replaceAll('_',' ');
  const metricTableRows=metricKeys.map(key=>{
   const cells=assessments.map((assessment,index)=>{
    const row=metricRows[index].find(item=>item.metric_key===key);
    return row?formatNumber(row.value)+' '+escapeHtml(row.unit):'—';
   });
   return '<tr><th scope="row">'+escapeHtml(labelFor(key))+'</th>'+cells.map(value=>'<td>'+value+'</td>').join('')+'<td>'+metricDelta(metricRows,key)+'</td></tr>';
  });
  const compositionRows=[];
  if(catalog?.calculateBodyComposition){
   for(const [key,label] of [['fatMassKg','Massa gorda calculada'],['fatFreeMassKg','Massa livre de gordura calculada']]){
    const values=assessments.map((assessment,index)=>catalog.calculateBodyComposition(metricRows[index])?.[key]);
    if(values.some(value=>Number.isFinite(value))){
     const validValues=values.filter(Number.isFinite);
     compositionRows.push('<tr><th scope="row">'+label+'</th>'+values.map(value=>'<td>'+(Number.isFinite(value)?formatNumber(value)+' kg':'—')+'</td>').join('')+'<td>'+(validValues.length>=2?formatDelta(validValues[0],validValues[validValues.length-1],'kg'):'—')+'</td></tr>');
    }
   }
  }
  const foldSums=assessments.map((assessment,index)=>{
   if(!catalog?.formatSkinfoldSum)return null;
   return catalog.formatSkinfoldSum(protocolInputValue(assessment),metricRows[index]);
  });
  if(foldSums.some(Boolean)){
   const validSums=foldSums.map((value,index)=>value?{value,protocol:protocolInputValue(assessments[index])}:null).filter(Boolean);
   const first=validSums[0],last=validSums[validSums.length-1];
   metricTableRows.push('<tr><th scope="row">Soma das dobras do protocolo</th>'+foldSums.map(value=>'<td>'+(value?formatNumber(value.value,1)+' mm':'—')+'</td>').join('')+'<td>'+(validSums.length>=2&&first.protocol===last.protocol?formatDelta(first.value.value,last.value.value,'mm',1):'—')+'</td></tr>');
  }
  const metricTable=metricTableRows.length||compositionRows.length
   ?'<div class="table-wrap"><table><thead><tr><th>Medida</th>'+assessments.map(row=>'<th>'+escapeHtml(formatDate(row.measured_at))+'</th>').join('')+'<th>Variação no período</th></tr></thead><tbody>'+metricTableRows.join('')+compositionRows.join('')+'</tbody></table></div>'
   :'<p class="muted">Não há medidas registradas nas avaliações selecionadas.</p>';
  const notes=assessments.filter(row=>row.notes).map(row=>'<article class="note"><strong>'+escapeHtml(formatDate(row.measured_at))+' · '+escapeHtml(row.protocol_label||'Protocolo não informado')+'</strong><p>'+escapeHtml(row.notes)+'</p></article>').join('');
  const photoCards=photos.map(photo=>{
   const position=({front:'Frente',side:'Lado',back:'Costas'}[photo.view_position]||'Posição não informada');
   const assessment=assessments.find(row=>row.id===photo.assessment_id);
   return '<figure><img src="'+escapeHtml(photo.signedUrl)+'" alt="Foto de progresso · '+position+'"><figcaption>'+position+' · '+escapeHtml(formatDate(photo.captured_at||assessment?.measured_at))+'</figcaption></figure>';
  }).join('');
  const performanceRows=performanceTests.map(test=>{
   const assessment=assessments.find(row=>row.id===test.assessment_id)||options.performanceAssessments?.find(row=>row.id===test.assessment_id);
   const label=String(test.test_key||'Teste').replaceAll('_',' ');
   return '<tr><td>'+escapeHtml(formatDate(assessment?.measured_at||test.created_at))+'</td><th scope="row">'+escapeHtml(label+(test.exercise_name?' · '+test.exercise_name:''))+'</th><td>'+formatNumber(test.result_value)+'</td><td>'+escapeHtml(test.unit||'')+'</td></tr>';
  }).join('');
  const period=assessments.length?formatDate(assessments[0].measured_at)+' a '+formatDate(assessments[assessments.length-1].measured_at):'Sem período';
  return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relatório de evolução física · NEXFIT</title><style>'+
   ' *{box-sizing:border-box}body{margin:0;padding:28px;color:#17212b;background:#fff;font:14px/1.5 Arial,sans-serif}main{max-width:1180px;margin:auto}.brand{font-weight:900;letter-spacing:3px;color:#344b18}.header{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;border-bottom:2px solid #b7f34a;padding-bottom:16px;margin-bottom:20px}.header h1{font-size:27px;line-height:1.15;margin:8px 0}.muted,small{color:#596575}.meta{font-size:12px;text-align:right}.section{margin:24px 0;break-inside:avoid}.section h2{font-size:17px;margin:0 0 10px}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:11px}th,td{padding:8px 7px;border:1px solid #d8dee5;text-align:right;white-space:nowrap}th:first-child,td:first-child{text-align:left}thead th{background:#f1f4f6;font-weight:700}tbody th{font-weight:700}.note{padding:10px 12px;border-left:3px solid #b7f34a;background:#f6f8f3;margin:8px 0}.note p{white-space:pre-wrap;margin:5px 0 0}.brand-logo{display:block;width:190px;height:78px;object-fit:contain;object-position:left center;margin:0 0 8px}.photos{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.photos figure{margin:0;break-inside:avoid}.photos img{display:block;width:100%;max-height:300px;object-fit:contain;background:#f1f4f6}.photos figcaption{font-size:11px;margin-top:5px}.actions{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-bottom:18px}.actions button,.actions a{border:0;border-radius:8px;background:#b7f34a;padding:10px 16px;font-weight:700;cursor:pointer;text-decoration:none;color:#17212b}.actions .return-link{background:#eef1f4}.disclaimer{border-top:1px solid #d8dee5;padding-top:12px;font-size:11px;color:#596575}.empty{padding:16px;background:#f5f7f8;border-radius:8px}.performance{max-width:760px}@media(max-width:700px){body{padding:16px}.header{display:block}.meta{text-align:left}.photos{grid-template-columns:repeat(2,minmax(0,1fr))}}@page{size:landscape;margin:12mm}@media print{body{padding:0}.actions{display:none}.section{break-inside:auto}.photos figure{break-inside:avoid}thead{display:table-header-group}tr{break-inside:avoid}}'+
   '</style></head><body><main><div class="actions no-print"><a class="return-link" href="'+returnUrl+'" id="returnToApp">Voltar ao NEXFIT</a><button type="button" id="printReport">Imprimir / salvar PDF</button></div>'+
   '<header class="header"><div><img class="brand-logo" src="'+logoUrl+'" alt="NEXFIT"><h1>Relatório de evolução física</h1><strong>'+athleteName+'</strong><div class="muted">Período: '+escapeHtml(period)+'</div></div><div class="meta">Gerado em '+escapeHtml(formatDate(new Date()))+'<br>'+assessments.length+' avaliações incluídas</div></header>'+
   '<section class="section"><h2>Medidas e composição corporal</h2>'+metricTable+'</section>'+
   (performanceRows?'<section class="section"><h2>Testes de desempenho</h2><div class="table-wrap"><table class="performance"><thead><tr><th>Data</th><th>Teste</th><th>Resultado</th><th>Unidade</th></tr></thead><tbody>'+performanceRows+'</tbody></table></div></section>':'')+
   (notes?'<section class="section"><h2>Observações registradas</h2>'+notes+'</section>':'')+
   (photoCards?'<section class="section"><h2>Fotos de progresso</h2><div class="photos">'+photoCards+'</div></section>':'')+
   '<p class="disclaimer">Relatório informativo gerado a partir dos registros disponíveis no NEXFIT. Massa gorda e massa livre de gordura são cálculos derivados do peso e do percentual de gordura informado. O aplicativo não estima percentual de gordura nem realiza diagnóstico. Diferenças numéricas não representam, isoladamente, melhora ou piora.</p>'+
   '</main></body></html>';
 }
 return Object.freeze({buildHtml,escapeHtml,protocolInputValue});
});