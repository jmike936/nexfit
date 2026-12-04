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
 function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
 function renderMetricFields(options={}){
  const disabled=options.disabled!==false,groups=[...new Set(METRICS.map(metric=>metric.group))];
  return groups.map(group=>{
   const fields=METRICS.filter(metric=>metric.group===group).map(metric=>'<div class="field assessment-metric"><label for="assessment-'+escapeHtml(metric.key)+'">'+escapeHtml(metric.label)+' <span class="assessment-unit">('+escapeHtml(metric.unit)+')</span></label><input id="assessment-'+escapeHtml(metric.key)+'" name="'+escapeHtml(metric.key)+'" type="number" inputmode="decimal" min="'+metric.min+'" max="'+metric.max+'" step="'+metric.step+'" placeholder="'+escapeHtml(metric.placeholder)+'"'+(disabled?' disabled aria-disabled="true"':'')+'></div>').join('');
   return '<section class="assessment-metric-group"><h3>'+escapeHtml(group)+'</h3><div class="assessment-metric-grid">'+fields+'</div></section>';
  }).join('');
 }
 return Object.freeze({METRICS,renderMetricFields});
});
