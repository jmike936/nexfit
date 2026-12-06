'use strict';
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitAthleteMeasurementCatalog=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const METRICS=Object.freeze([
  {key:'body_mass',label:'Peso corporal',group:'Composição corporal',unit:'kg',min:20,max:500,step:0.1,placeholder:'Ex.: 75,5'},
  {key:'body_fat_percent',label:'Percentual de gordura',group:'Composição corporal',unit:'%',min:1,max:75,step:0.1,placeholder:'Ex.: 18,5'},
  {'key':'skinfold_biceps','label':'Bíceps','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 7'},
  {'key':'skinfold_iliac_crest','label':'Crista ilíaca','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 15'},
  {'key':'skinfold_supraspinale','label':'Supraespinal','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 11'},
  {'key':'skinfold_medial_calf','label':'Panturrilha medial','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 9'},
  {'key':'skinfold_triceps','label':'Tríceps','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 12,5'},
  {'key':'skinfold_subscapular','label':'Subescapular','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 14'},
  {'key':'skinfold_chest','label':'Peitoral (tórax)','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 8'},
  {'key':'skinfold_midaxillary','label':'Axilar média','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 10'},
  {'key':'skinfold_suprailiac','label':'Supra-ilíaca','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 13'},
  {'key':'skinfold_abdominal','label':'Abdominal','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 18'},
  {'key':'skinfold_thigh','label':'Coxa anterior','group':'Dobras cutâneas','unit':'mm','min':1,'max':80,'step':0.1,'placeholder':'Ex.: 16'},
  {key:'waist',label:'Cintura',group:'Circunferências',unit:'cm',min:20,max:250,step:0.1,placeholder:'Ex.: 82'},
  {key:'abdomen',label:'Abdômen',group:'Circunferências',unit:'cm',min:20,max:250,step:0.1,placeholder:'Ex.: 88'},
  {key:'hip',label:'Quadril',group:'Circunferências',unit:'cm',min:20,max:250,step:0.1,placeholder:'Ex.: 98'},
  {key:'chest',label:'Tórax',group:'Circunferências',unit:'cm',min:20,max:250,step:0.1,placeholder:'Ex.: 100'},
  {key:'arm_left',label:'Braço esquerdo',group:'Circunferências',unit:'cm',min:5,max:100,step:0.1,placeholder:'Ex.: 34'},
  {key:'arm_right',label:'Braço direito',group:'Circunferências',unit:'cm',min:5,max:100,step:0.1,placeholder:'Ex.: 35'},
  {key:'forearm_left',label:'Antebraço esquerdo',group:'Circunferências',unit:'cm',min:5,max:100,step:0.1,placeholder:'Ex.: 28'},
  {key:'forearm_right',label:'Antebraço direito',group:'Circunferências',unit:'cm',min:5,max:100,step:0.1,placeholder:'Ex.: 28'},
  {key:'thigh_left',label:'Coxa esquerda',group:'Circunferências',unit:'cm',min:10,max:150,step:0.1,placeholder:'Ex.: 56'},
  {key:'thigh_right',label:'Coxa direita',group:'Circunferências',unit:'cm',min:10,max:150,step:0.1,placeholder:'Ex.: 57'},
  {key:'calf_left',label:'Panturrilha esquerda',group:'Circunferências',unit:'cm',min:10,max:80,step:0.1,placeholder:'Ex.: 38'},
  {key:'calf_right',label:'Panturrilha direita',group:'Circunferências',unit:'cm',min:10,max:80,step:0.1,placeholder:'Ex.: 38'}
 ]);
 const GROUP_GUIDANCE=Object.freeze({
  'Composição corporal':'Use balança nivelada, sem calçados e em condições semelhantes. Para percentual de gordura, transcreva o resultado do método/equipamento e registre o protocolo; o app não calcula esse percentual.',
  'Dobras cutâneas':'Aferição com adipômetro calibrado e, preferencialmente, avaliador treinado. Marque os pontos e a orientação conforme o protocolo escolhido, repita as leituras e use a média prevista pelo método. Protocolos diferentes não devem ser misturados.',
  'Circunferências':'Use fita antropométrica inextensível, nivelada e encostada sem comprimir a pele. Mantenha postura, lado, posição muscular e ponto anatômico constantes. Cintura e abdômen são medidas distintas.'
 });
 const METRIC_GUIDANCE=Object.freeze({
  waist:'Use o marco anatômico definido pelo protocolo e mantenha o mesmo ponto nas reavaliações.',
  abdomen:'Escolha um nível anatômico consistente, como o umbilical quando previsto pelo protocolo.',
  hip:'Mantenha a fita horizontal no maior perímetro dos glúteos.',
  chest:'Use o nível torácico estabelecido pelo protocolo, mantendo postura e respiração consistentes.',
  arm_left:'Defina se o braço será medido relaxado ou flexionado e mantenha a mesma posição.',
  arm_right:'Defina se o braço será medido relaxado ou flexionado e mantenha a mesma posição.',
  forearm_left:'Use o ponto definido pelo protocolo (frequentemente o maior perímetro) e mantenha a posição do antebraço.',
  forearm_right:'Use o ponto definido pelo protocolo (frequentemente o maior perímetro) e mantenha a posição do antebraço.',
  thigh_left:'Use o ponto definido pelo protocolo, como o meio da coxa quando aplicável, e repita no mesmo lado.',
  thigh_right:'Use o ponto definido pelo protocolo, como o meio da coxa quando aplicável, e repita no mesmo lado.',
  calf_left:'Use o maior perímetro ou o ponto definido pelo protocolo, com o peso distribuído igualmente.',
  calf_right:'Use o maior perímetro ou o ponto definido pelo protocolo, com o peso distribuído igualmente.',
  skinfold_biceps:'Face anterior do braço; o ponto exato e a orientação dependem do protocolo.',
  skinfold_triceps:'Face posterior do braço; o ponto exato e a orientação dependem do protocolo.',
  skinfold_subscapular:'Região inferior à escápula; marque o ponto conforme o protocolo.',
  skinfold_chest:'Região peitoral; o ponto e a orientação variam entre protocolos.',
  skinfold_midaxillary:'Linha axilar média; a altura exata é definida pelo protocolo.',
  skinfold_iliac_crest:'Região da crista ilíaca; siga o ponto e a orientação do protocolo.',
  skinfold_supraspinale:'Ponto supraespinal do protocolo; não confundir com supra-ilíaca.',
  skinfold_suprailiac:'Região supra-ilíaca conforme o protocolo; é distinta da crista ilíaca e da supraespinal.',
  skinfold_abdominal:'Região abdominal; use o ponto e a orientação definidos pelo protocolo.',
  skinfold_thigh:'Face anterior da coxa; o ponto exato depende do protocolo.',
  skinfold_medial_calf:'Face medial da panturrilha; use o ponto definido pelo protocolo.'
 });
 function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
 function renderMetricSettings(options={}){
  const enabled=new Set(Array.isArray(options.enabledKeys)?options.enabledKeys:METRICS.map(metric=>metric.key));
  const groups=[...new Set(METRICS.map(metric=>metric.group))];
  return groups.map(group=>'<fieldset class="assessment-metric-settings-group"><legend>'+escapeHtml(group)+'</legend>'+METRICS.filter(metric=>metric.group===group).map(metric=>'<label class="assessment-metric-toggle"><input type="checkbox" data-measurement-metric="'+escapeHtml(metric.key)+'"'+(enabled.has(metric.key)?' checked':'')+'><span>'+escapeHtml(metric.label)+'</span><small>'+escapeHtml(metric.unit)+'</small></label>').join('')+'</fieldset>').join('');
 }
 function renderMetricFields(options={}){
  const disabled=options.disabled!==false,enabled=new Set(Array.isArray(options.enabledKeys)?options.enabledKeys:METRICS.map(metric=>metric.key)),groups=[...new Set(METRICS.filter(metric=>enabled.has(metric.key)).map(metric=>metric.group))];
  return groups.map(group=>{
   const fields=METRICS.filter(metric=>metric.group===group&&enabled.has(metric.key)).map(metric=>'<div class="field assessment-metric"><label for="assessment-'+escapeHtml(metric.key)+'">'+escapeHtml(metric.label)+' <span class="assessment-unit">('+escapeHtml(metric.unit)+')</span></label><input id="assessment-'+escapeHtml(metric.key)+'" name="'+escapeHtml(metric.key)+'" type="number" inputmode="decimal" min="'+metric.min+'" max="'+metric.max+'" step="'+metric.step+'" placeholder="'+escapeHtml(metric.placeholder)+'"'+(disabled?' disabled aria-disabled="true"':'')+'>'+(METRIC_GUIDANCE[metric.key]?'<small class="assessment-metric-help">'+escapeHtml(METRIC_GUIDANCE[metric.key])+'</small>':'')+'</div>').join('');
   return '<section class="assessment-metric-group"><h3>'+escapeHtml(group)+'</h3><details class="assessment-measurement-guide"><summary>Orientações para '+escapeHtml(group.toLowerCase())+'</summary><p>'+escapeHtml(GROUP_GUIDANCE[group]||'Siga o protocolo definido para esta medida e mantenha a mesma técnica nas reavaliações.')+'</p></details><div class="assessment-metric-grid">'+fields+'</div></section>';
  }).join('');
 }
 const PROTOCOL_REQUIREMENTS=Object.freeze({
  'skinfold-jackson-pollock-3':null,
  'skinfold-jackson-pollock-3-male':['skinfold_chest','skinfold_abdominal','skinfold_thigh'],
  'skinfold-jackson-pollock-3-female':['skinfold_triceps','skinfold_suprailiac','skinfold_thigh'],
  'skinfold-jackson-pollock-7':['skinfold_chest','skinfold_midaxillary','skinfold_triceps','skinfold_subscapular','skinfold_abdominal','skinfold_suprailiac','skinfold_thigh'],
  'skinfold-durnin-womersley':['skinfold_biceps','skinfold_triceps','skinfold_subscapular','skinfold_suprailiac'],
  'skinfold-faulkner':['skinfold_triceps','skinfold_subscapular','skinfold_suprailiac','skinfold_abdominal'],
  'skinfold-isak':['skinfold_triceps','skinfold_subscapular','skinfold_biceps','skinfold_iliac_crest','skinfold_supraspinale','skinfold_abdominal','skinfold_thigh','skinfold_medial_calf']
 });
 function validateProtocolMeasurements(protocolValue,measurements){
  const required=PROTOCOL_REQUIREMENTS[protocolValue];
  if(protocolValue==='skinfold-jackson-pollock-3')return {valid:false,missingKeys:[],message:'O protocolo Jackson-Pollock de 3 pontos depende da variante. Selecione a versão masculina ou feminina.'};
  if(!required)return {valid:true,missingKeys:[],sumMm:null};
  const values=new Map((Array.isArray(measurements)?measurements:[]).map(item=>[item.metric_key,Number(item.value)]));
  const missingKeys=required.filter(key=>!Number.isFinite(values.get(key))||values.get(key)<=0);
  if(missingKeys.length)return {valid:false,missingKeys,missingLabels:missingKeys.map(key=>METRICS.find(metric=>metric.key===key)?.label||key),message:'Este protocolo exige estas dobras em milímetros: '+missingKeys.map(key=>METRICS.find(metric=>metric.key===key)?.label||key).join(', ')+'. Ative os campos necessários e preencha todos antes de salvar.'};
  return {valid:true,missingKeys:[],sumMm:required.reduce((sum,key)=>sum+values.get(key),0),requiredKeys:[...required]};
 }
 function formatSkinfoldSum(protocolValue,measurements){
  const result=validateProtocolMeasurements(protocolValue,measurements);
  if(!result.valid||!Number.isFinite(result.sumMm))return null;
  return {value:Math.round(result.sumMm*10)/10,unit:'mm',count:result.requiredKeys.length};
 }
 function calculateBodyComposition(measurements){
  const values=new Map((Array.isArray(measurements)?measurements:[]).map(item=>[item.metric_key,{value:Number(item.value),unit:item.unit}]));
  const mass=values.get('body_mass'),bodyFat=values.get('body_fat_percent');
  if(!mass||mass.unit!=='kg'||!Number.isFinite(mass.value)||mass.value<=0)return null;
  if(!bodyFat||bodyFat.unit!=='%'||!Number.isFinite(bodyFat.value)||bodyFat.value<=0||bodyFat.value>75)return null;
  const fatMass=mass.value*bodyFat.value/100;
  return {bodyMassKg:mass.value,bodyFatPercent:bodyFat.value,fatMassKg:Math.round(fatMass*100)/100,fatFreeMassKg:Math.round((mass.value-fatMass)*100)/100};
 }
 return Object.freeze({METRICS,renderMetricFields,renderMetricSettings,PROTOCOL_REQUIREMENTS,validateProtocolMeasurements,formatSkinfoldSum,calculateBodyComposition});
});
