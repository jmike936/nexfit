'use strict';
(function(root){
 const state={db:null,user:null,userId:null,ready:false,loading:false,token:0,assessments:[],measurements:[],performanceAssessments:[],performanceTests:[],links:[],consents:[],parties:[],photos:[],trainingSessions:[],trainingSessionsError:false,trainingSetLogs:[],trainingSetLogsError:false,enabledMetricKeys:[],professionalWritableAthletes:[],selectedProfessionalAthleteId:''};
 let bound=false,editingAssessmentId=null,photoCompareMode='slider';
 const $=id=>document.getElementById(id);
 const CATEGORIES=[
  {key:'body_measurements',purpose:'progress_tracking',label:'Medidas corporais'},
  {key:'body_measurements',controlKey:'body_measurements_entry',purpose:'professional_entry',label:'Permitir que o profissional registre medidas'},
  {key:'performance_tests',purpose:'performance_evaluation',label:'Testes de desempenho'},
  {key:'progress_photos',purpose:'progress_tracking',label:'Fotos de progresso'},
  {key:'health_metrics',purpose:'health_monitoring',label:'Saúde e frequência cardíaca'}
 ];
 const PERFORMANCE_TESTS=Object.freeze([
  {key:'one_rep_max',label:'Força máxima (1RM)',unit:'kg',min:1,max:1000,step:0.5,exercise:true,placeholder:'Ex.: 120'},
  {key:'vertical_jump',label:'Salto vertical',unit:'cm',min:1,max:200,step:0.1,placeholder:'Ex.: 42'},
  {key:'horizontal_jump',label:'Salto horizontal',unit:'cm',min:1,max:500,step:0.1,placeholder:'Ex.: 220'},
  {key:'sprint_10m',label:'Velocidade · 10 m',unit:'s',min:0.1,max:120,step:0.01,placeholder:'Ex.: 1,85'},
  {key:'sprint_20m',label:'Velocidade · 20 m',unit:'s',min:0.1,max:120,step:0.01,placeholder:'Ex.: 3,20'},
  {key:'cooper_12min',label:'Cooper · 12 minutos',unit:'m',min:100,max:5000,step:1,placeholder:'Ex.: 2400'},
  {key:'plank_hold',label:'Prancha isométrica',unit:'s',min:1,max:3600,step:1,placeholder:'Ex.: 90'},
  {key:'pushups_1min',label:'Flexões · 1 minuto',unit:'reps',min:1,max:500,step:1,placeholder:'Ex.: 35'}
 ]);
 const PROTOCOL_KEYS={
  'skinfold-jackson-pollock-3':'jackson_pollock_3',
  'skinfold-jackson-pollock-3-male':'jackson_pollock_3',
  'skinfold-jackson-pollock-3-female':'jackson_pollock_3',
  'skinfold-jackson-pollock-7':'jackson_pollock_7',
  'skinfold-durnin-womersley':'durnin_womersley_4',
  'skinfold-faulkner':'faulkner_4',
  'skinfold-isak':'isak'
 };
 const PROTOCOL_LABELS={
  jackson_pollock_3:'Jackson-Pollock 3 pontos',
  jackson_pollock_7:'Jackson-Pollock 7 pontos',
  durnin_womersley_4:'Durnin-Womersley (4 pontos)',
  faulkner_4:'Faulkner (4 pontos)',
  isak:'ISAK'
 };
 function esc(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
 function localDate(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
 function shortId(id){return String(id||'').replace(/-/g,'').slice(-8).toUpperCase()}
 function message(id,value,error=false){const node=$(id);if(!node)return;node.textContent=value||'';node.dataset.state=error?'error':'success';node.hidden=!value}
 function dateLabel(value){if(!value)return '—';const d=new Date(value);return Number.isNaN(d.getTime())?'—':d.toLocaleDateString('pt-BR')}
 function protocolLabel(row){return row.protocol_label||PROTOCOL_LABELS[row.protocol_key]||'Método não informado'}
 function metricLabel(key){return root.NexfitAthleteMeasurementCatalog?.METRICS?.find(metric=>metric.key===key)?.label||String(key).replaceAll('_',' ')}
 function current(){return !!state.db&&!!state.userId&&state.user?.id===state.userId}
 function reset(){
  state.token++;state.db=null;state.user=null;state.userId=null;state.ready=false;state.loading=false;
  state.assessments=[];state.measurements=[];state.performanceAssessments=[];state.performanceTests=[];state.links=[];state.consents=[];state.parties=[];state.photos=[];state.trainingSessions=[];state.trainingSessionsError=false;state.trainingSetLogs=[];state.trainingSetLogsError=false;state.enabledMetricKeys=[];state.professionalWritableAthletes=[];state.selectedProfessionalAthleteId='';editingAssessmentId=null;
  resetAssessmentForm();resetWeightForm();resetPerformanceTestForm();
  if($('assessmentPhotoComparePanel'))$('assessmentPhotoComparePanel').hidden=true;
  ['assessmentPhotoCompareBase','assessmentPhotoCompareOverlay','assessmentPhotoCompareSideBefore','assessmentPhotoCompareSideAfter'].forEach(id=>$(id)?.removeAttribute('src'));
  ['assessmentPhotoCompareBefore','assessmentPhotoCompareAfter'].forEach(id=>{if($(id))$(id).innerHTML=''});
  photoCompareMode='slider';updatePhotoCompareMode('slider');
  if($('assessmentPhotoCompareMetricsList'))$('assessmentPhotoCompareMetricsList').innerHTML='';
  if($('assessmentPhotoCompareMetricsDates'))$('assessmentPhotoCompareMetricsDates').textContent='';
  ['assessmentPeriodBefore','assessmentPeriodAfter'].forEach(id=>{if($(id)){ $(id).innerHTML='';$(id).value='';$(id).disabled=true }});
  if($('assessmentPeriodMetrics'))$('assessmentPeriodMetrics').innerHTML='<p class="muted">O comparativo aparecerá quando houver avaliações em datas diferentes.</p>';
  if($('assessmentPeriodDates'))$('assessmentPeriodDates').textContent='';
  if($('assessmentWeightHistory'))$('assessmentWeightHistory').innerHTML='';
  if($('assessmentWeightChart'))$('assessmentWeightChart').innerHTML='';
  if($('assessmentTrainingBodyCorrelationContent'))$('assessmentTrainingBodyCorrelationContent').innerHTML='';
  ['assessmentWeightLatest','assessmentWeightAverage','assessmentWeightCount'].forEach(id=>{if($(id))$(id).textContent='—'});
  if($('assessmentWeightLatestDate'))$('assessmentWeightLatestDate').textContent='Sem pesagens';
  if($('assessmentWeightAverageCount'))$('assessmentWeightAverageCount').textContent='Aguardando registros';
  if($('athleteAssessmentHistory'))$('athleteAssessmentHistory').innerHTML='<div class="assessment-empty-state"><strong>Nenhuma avaliação registrada</strong></div>';
  if($('athletePerformanceTestHistory'))$('athletePerformanceTestHistory').innerHTML='<div class="assessment-empty-state"><strong>Nenhum teste de desempenho registrado</strong></div>';
  if($('professionalAssessmentList'))$('professionalAssessmentList').innerHTML='<div class="assessment-empty-state"><strong>Nenhuma avaliação compartilhada</strong></div>';
  ['assessmentSummaryCount','assessmentSummaryTrend','assessmentSummaryMetrics','professionalAssessmentSummaryAthletes','professionalAssessmentSummaryCount'].forEach(id=>{if($(id))$(id).textContent='—'});
  if($('assessmentComparison'))$('assessmentComparison').innerHTML='<strong>Variação desde a avaliação anterior</strong><p>O comparativo aparecerá depois de uma segunda avaliação com medidas registradas.</p>';
  if($('assessmentConsentProfessional'))$('assessmentConsentProfessional').innerHTML='<option value="">Selecione um profissional vinculado</option>';
  if($('assessmentConsentControls'))$('assessmentConsentControls').innerHTML='';
  message('assessmentFormFeedback','');message('assessmentConsentFeedback','');
 }
 function setOwnerFormEnabled(enabled){
  ['assessmentDate','assessmentProtocol','assessmentNotes','saveAthleteAssessment'].forEach(id=>{const el=$(id);if(el)el.disabled=!enabled});
  ['assessmentWeightDate','assessmentWeightValue','saveAssessmentWeight','assessmentPhotoFront','assessmentPhotoSide','assessmentPhotoBack','performanceTestDate','performanceTestProtocol','saveAthletePerformanceTests'].forEach(id=>{const el=$(id);if(el)el.disabled=!enabled});
  const host=$('athleteAssessmentMetrics');host?.querySelectorAll('input').forEach(input=>{input.disabled=!enabled});
  $('athletePerformanceTestFields')?.querySelectorAll('input').forEach(input=>{input.disabled=!enabled});
 }
 function renderPerformanceTestFields(){
  return PERFORMANCE_TESTS.map(test=>'<div class="field performance-test-field">'+(test.exercise?'<label for="performance-'+esc(test.key)+'-exercise">Exercício</label><input id="performance-'+esc(test.key)+'-exercise" type="text" maxlength="80" placeholder="Ex.: Agachamento livre">':'')+'<label for="performance-'+esc(test.key)+'">'+esc(test.label)+' <span class="assessment-unit">('+esc(test.unit)+')</span></label><input id="performance-'+esc(test.key)+'" type="number" inputmode="decimal" min="'+test.min+'" max="'+test.max+'" step="'+test.step+'" placeholder="'+esc(test.placeholder)+'"></div>').join('');
 }
 function resetPerformanceTestForm(){
  if($('performanceTestDate'))$('performanceTestDate').value=localDate();
  if($('performanceTestProtocol'))$('performanceTestProtocol').value='';
  $('athletePerformanceTestFields')?.querySelectorAll('input').forEach(input=>{input.value=''});
  message('performanceTestFeedback','');
 }
 function renderMeasurementFields(){
  const host=$('athleteAssessmentMetrics'),catalog=root.NexfitAthleteMeasurementCatalog;if(!host||!catalog)return;
  const values=new Map([...host.querySelectorAll('input[name]')].map(input=>[input.name,input.value]));
  host.innerHTML=catalog.renderMetricFields({disabled:false,enabledKeys:state.enabledMetricKeys});
  host.dataset.ready='true';
  host.querySelectorAll('input[name]').forEach(input=>{if(values.has(input.name))input.value=values.get(input.name)});
 }
 function renderMeasurementSettings(){
  const host=$('assessmentMetricSettingsFields'),catalog=root.NexfitAthleteMeasurementCatalog;if(!host||!catalog)return;
  host.innerHTML=catalog.renderMetricSettings({enabledKeys:state.enabledMetricKeys});
 }
 async function saveMeasurementPreferences(){
  if(!current()||state.user?.user_metadata?.account_type==='professional')return;
  const host=$('assessmentMetricSettingsFields');
  const keys=[...(host?.querySelectorAll('[data-measurement-metric]:checked')||[])].map(input=>input.getAttribute('data-measurement-metric'));
  const valid=new Set((root.NexfitAthleteMeasurementCatalog?.METRICS||[]).map(metric=>metric.key));
  const selected=[...new Set(keys.filter(key=>valid.has(key)))];
  if(!selected.length){message('assessmentMetricSettingsFeedback','Ative pelo menos uma medida para acompanhar.',true);return}
  const button=$('saveAssessmentMetricSettings');if(button)button.disabled=true;
  try{
   const result=await state.db.from('athlete_measurement_preferences').upsert({athlete_id:state.userId,enabled_metric_keys:selected},{onConflict:'athlete_id'});
   if(result.error)throw result.error;
   state.enabledMetricKeys=selected;renderMeasurementFields();
   message('assessmentMetricSettingsFeedback','Configuração de medidas salva. Os registros antigos continuam no histórico.');
  }catch(error){message('assessmentMetricSettingsFeedback','Não foi possível salvar a configuração. '+(error.message||''),true)}
  finally{if(button)button.disabled=false}
 }
 function initializeMetrics(){
  renderMeasurementFields();renderMeasurementSettings();
  if($('assessmentDate')&&!$('assessmentDate').value)$('assessmentDate').value=localDate();
  const performanceHost=$('athletePerformanceTestFields');
  if(performanceHost&&!performanceHost.dataset.ready){performanceHost.innerHTML=renderPerformanceTestFields();performanceHost.dataset.ready='true'}
  if($('assessmentWeightDate')&&!$('assessmentWeightDate').value)$('assessmentWeightDate').value=localDate();
  if($('performanceTestDate')&&!$('performanceTestDate').value)$('performanceTestDate').value=localDate();
  setOwnerFormEnabled(true);
 }
 async function loadOwner(){
  if(!current()||state.loading)return;
  state.loading=true;const token=++state.token,db=state.db,userId=state.userId;
  try{
   const [assessments,performanceAssessments,links,consents,parties]=await Promise.all([
    db.from('athlete_assessments').select('id,athlete_id,category,purpose_key,measured_at,protocol_key,protocol_version,protocol_label,notes,created_at').eq('athlete_id',userId).eq('category','body_measurements').order('measured_at',{ascending:false}).order('created_at',{ascending:false}),
    db.from('athlete_assessments').select('id,athlete_id,category,purpose_key,measured_at,protocol_label,created_at').eq('athlete_id',userId).eq('category','performance_tests').order('measured_at',{ascending:false}).order('created_at',{ascending:false}),
    db.from('athlete_professional_access').select('professional_id,status').eq('athlete_id',userId),
    db.from('athlete_assessment_consents').select('id,professional_id,category,purpose_key,granted_at,revoked_at').eq('athlete_id',userId),
    db.rpc('nexfit_assessment_parties')
   ]);
   if(!current()||state.token!==token||state.db!==db)return;
   if(assessments.error)throw assessments.error;
   if(performanceAssessments.error)throw performanceAssessments.error;
   if(links.error)throw links.error;
   if(consents.error)throw consents.error;
   if(parties.error)throw parties.error;
   state.assessments=assessments.data||[];state.performanceAssessments=performanceAssessments.data||[];state.links=links.data||[];state.consents=consents.data||[];state.parties=parties.data||[];
   const ids=state.assessments.map(row=>row.id);
   if(ids.length){
    const rows=await db.from('athlete_assessment_measurements').select('assessment_id,metric_key,value,unit').in('assessment_id',ids);
    if(!current()||state.token!==token||state.db!==db)return;
    if(rows.error)throw rows.error;
    state.measurements=rows.data||[];
   }else state.measurements=[];
   const performanceIds=state.performanceAssessments.map(row=>row.id);
   if(performanceIds.length){
    const results=await db.from('athlete_assessment_performance_tests').select('id,assessment_id,test_key,exercise_name,result_value,unit,protocol_label,created_at').in('assessment_id',performanceIds).order('created_at',{ascending:false});
    if(!current()||state.token!==token||state.db!==db)return;
    if(results.error)throw results.error;
    state.performanceTests=results.data||[];
   }else state.performanceTests=[];
   const photoRows=await db.from('athlete_assessment_photos').select('id,assessment_id,object_path,captured_at,view_position').eq('athlete_id',userId).order('captured_at',{ascending:false});
   if(!current()||state.token!==token||state.db!==db)return;
   if(photoRows.error)throw photoRows.error;
   const signedPhotos=await Promise.all((photoRows.data||[]).slice(0,30).map(async photo=>{
    const signed=await db.storage.from('athlete-progress-photos').createSignedUrl(photo.object_path,300);
    return signed.data?.signedUrl?{...photo,signedUrl:signed.data.signedUrl}:null;
   }));
   if(!current()||state.token!==token||state.db!==db)return;
   state.photos=signedPhotos.filter(Boolean);
   state.trainingSessions=[];state.trainingSessionsError=false;state.trainingSetLogs=[];state.trainingSetLogsError=false;
   const correlationCore=root.NexfitAthleteTrainingBodyCorrelation;
   const assessmentDates=state.assessments.slice(0,12).map(row=>String(row.measured_at||'')).filter(value=>correlationCore?.parseDateOnly(value)!==null).sort();
   if(assessmentDates.length&&correlationCore){
    const queryStart=correlationCore.shiftDay(assessmentDates[0],-29),queryEnd=correlationCore.shiftDay(assessmentDates[assessmentDates.length-1],2);
    const trainingRows=await db.from('training_sessions').select('id,started_at,finished_at,status').eq('athlete_id',userId).eq('status','completed').gte('finished_at',queryStart+'T00:00:00.000Z').lt('finished_at',queryEnd+'T00:00:00.000Z').order('finished_at',{ascending:true}).limit(1000);
    if(!current()||state.token!==token||state.db!==db)return;
    if(trainingRows.error)state.trainingSessionsError=true;else state.trainingSessions=trainingRows.data||[];
    const sessionIds=state.trainingSessions.map(session=>session.id).filter(Boolean);
    if(sessionIds.length){
     const collected=[];
     for(let offset=0;offset<=10000;offset+=1000){
      const page=await db.from('training_set_logs').select('session_id,exercise_id,set_number,reps_completed,load_kg').in('session_id',sessionIds).order('session_id',{ascending:true}).order('exercise_id',{ascending:true}).order('set_number',{ascending:true}).range(offset,offset+999);
      if(!current()||state.token!==token||state.db!==db)return;
      if(page.error){state.trainingSetLogsError=true;break}
      const pageRows=page.data||[];
      if(offset===10000&&pageRows.length){state.trainingSetLogsError=true;collected.length=0;break}
      collected.push(...pageRows);
      if(pageRows.length<1000)break;
     }
     if(!state.trainingSetLogsError)state.trainingSetLogs=collected;
    }
   }
   renderOwner();
   if(root.dispatchEvent&&typeof root.Event==='function')root.dispatchEvent(new root.Event('nexfit:assessments-updated'));
   renderConsentControls();
  }catch(error){
   if(current()&&state.token===token){
    message('assessmentFormFeedback','Não foi possível carregar as avaliações. '+(error.message||''),true);
    message('assessmentConsentFeedback','Não foi possível carregar os compartilhamentos. '+(error.message||''),true);
   }
  }finally{if(state.token===token)state.loading=false}
 }
 function renderWeightTracker(){
  const history=$('assessmentWeightHistory'),chart=$('assessmentWeightChart');
  const entries=state.assessments.flatMap(assessment=>state.measurements
   .filter(item=>item.assessment_id===assessment.id&&item.metric_key==='body_mass'&&item.unit==='kg')
   .map(item=>({date:dateInputValue(assessment.measured_at),value:Number(item.value),measuredAt:assessment.measured_at,createdAt:assessment.created_at})))
   .filter(item=>Number.isFinite(item.value)&&item.value>0)
   .sort((a,b)=>b.date.localeCompare(a.date)||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  const latest=entries[0],today=new Date();today.setHours(12,0,0,0);
  const dayKey=dateInputValue(today),start=new Date(today);start.setDate(start.getDate()-6);
  const startKey=dateInputValue(start);
  const daily=new Map();
  entries.forEach(item=>{if(!daily.has(item.date))daily.set(item.date,[]);daily.get(item.date).push(item.value)});
  const recentDays=[...daily.entries()].filter(([date])=>date>=startKey&&date<=dayKey);
  const dailyAverages=new Map([...daily.entries()].map(([date,values])=>[date,values.reduce((sum,value)=>sum+value,0)/values.length]));
  const averageValues=recentDays.map(([,value])=>value.reduce((sum,n)=>sum+n,0)/value.length);
  const average=averageValues.length?averageValues.reduce((sum,value)=>sum+value,0)/averageValues.length:null;
  if($('assessmentWeightLatest'))$('assessmentWeightLatest').textContent=latest?Number(latest.value).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2})+' kg':'—';
  if($('assessmentWeightLatestDate'))$('assessmentWeightLatestDate').textContent=latest?dateLabel(latest.measuredAt):'Sem pesagens';
  if($('assessmentWeightAverage'))$('assessmentWeightAverage').textContent=average===null?'—':average.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2})+' kg';
  if($('assessmentWeightAverageCount'))$('assessmentWeightAverageCount').textContent=average===null?'Nenhum registro nos últimos 7 dias':'Média de '+recentDays.length+' dia(s) com pesagem';
  if($('assessmentWeightCount'))$('assessmentWeightCount').textContent=String(recentDays.length);
  if(history)history.innerHTML=entries.length?entries.slice(0,6).map(item=>'<div class="assessment-weight-entry"><small>'+esc(dateLabel(item.measuredAt))+'</small><strong>'+esc(item.value.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2}))+' kg</strong></div>').join(''):'<div class="assessment-empty-state"><strong>Nenhuma pesagem registrada</strong><p>Registre o primeiro peso para iniciar seu acompanhamento.</p></div>';
  if(!chart)return;
  if(!entries.length){chart.innerHTML='';return}
  const dates=[];
  for(let offset=13;offset>=0;offset--){const date=new Date(today);date.setDate(date.getDate()-offset);dates.push(dateInputValue(date))}
  const raw=dates.map((date,index)=>dailyAverages.has(date)?{index,value:dailyAverages.get(date)}:null).filter(Boolean);
  const moving=dates.map((date,index)=>{
   const rollingStart=new Date(date+'T12:00:00');rollingStart.setDate(rollingStart.getDate()-6);
   const from=dateInputValue(rollingStart);
   const values=[...dailyAverages.entries()].filter(([key])=>key>=from&&key<=date).map(([,value])=>value);
   return values.length?{index,value:values.reduce((sum,value)=>sum+value,0)/values.length}:null;
  }).filter(Boolean);
  const allValues=[...raw,...moving].map(point=>point.value),minimum=Math.min(...allValues),maximum=Math.max(...allValues),range=Math.max(maximum-minimum,1);
  const point=(item)=>({x:20+item.index*560/13,y:14+(maximum-item.value)/range*86});
  const rawPoints=raw.map(item=>{const p=point(item);return p.x.toFixed(1)+','+p.y.toFixed(1)}).join(' ');
  const movingPoints=moving.map(item=>{const p=point(item);return p.x.toFixed(1)+','+p.y.toFixed(1)}).join(' ');
  const rawDots=raw.map(item=>{const p=point(item);return '<circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="3.5"></circle>'}).join('');
  const avgDots=moving.filter((item,index)=>index===0||index===moving.length-1).map(item=>{const p=point(item);return '<circle class="weight-average-dot" cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="3.5"></circle>'}).join('');
  chart.innerHTML='<svg viewBox="0 0 600 116" preserveAspectRatio="none" aria-hidden="true"><line x1="20" y1="106" x2="580" y2="106" stroke="currentColor" opacity=".15"></line>'+(raw.length>1?'<polyline class="weight-series" points="'+rawPoints+'"></polyline>':'')+(moving.length>1?'<polyline class="weight-average-series" points="'+movingPoints+'"></polyline>':'')+rawDots+avgDots+'</svg><div class="assessment-weight-legend"><span><i></i>Peso diário</span><span><i class="average-key"></i>Média móvel de 7 dias</span></div><small class="muted">Últimos 14 dias. A média considera a média diária dos dias com pesagem, sem preencher dias sem registro.</small>';
 }
 async function saveQuickWeight(event){
  event?.preventDefault();
  if(!current())return;
  const date=$('assessmentWeightDate')?.value,value=Number($('assessmentWeightValue')?.value);
  if(!date||Number.isNaN(new Date(date+'T12:00:00').getTime())){message('assessmentWeightFeedback','Informe uma data válida.',true);return}
  if(!Number.isFinite(value)||value<1||value>500){message('assessmentWeightFeedback','Informe um peso entre 1 e 500 kg.',true);return}
  const button=$('saveAssessmentWeight');if(button)button.disabled=true;
  const db=state.db,userId=state.userId;let assessmentId=null;
  try{
   const created=await db.from('athlete_assessments').insert({
    athlete_id:userId,category:'body_measurements',purpose_key:'progress_tracking',
    measured_at:new Date(date+'T12:00:00').toISOString(),protocol_key:null,protocol_version:null,
    protocol_label:'Pesagem rápida',notes:null
   }).select('id').single();
   if(created.error)throw created.error;
   assessmentId=created.data.id;
   const saved=await db.from('athlete_assessment_measurements').insert({
    assessment_id:assessmentId,athlete_id:userId,metric_key:'body_mass',value,unit:'kg'
   });
   if(saved.error)throw saved.error;
   if($('assessmentWeightValue'))$('assessmentWeightValue').value='';
   if($('assessmentWeightDate'))$('assessmentWeightDate').value=localDate();
   message('assessmentWeightFeedback','Peso registrado com segurança.');
   await loadOwner();
  }catch(error){
   if(assessmentId)await db.from('athlete_assessments').delete().eq('id',assessmentId).eq('athlete_id',userId);
   message('assessmentWeightFeedback','Não foi possível registrar o peso. '+(error.message||''),true);
  }finally{if(button)button.disabled=false}
 }
 function updatePhotoComparePosition(){
  const slider=$('assessmentPhotoCompareSlider'),overlay=$('assessmentPhotoCompareOverlay'),divider=$('assessmentPhotoCompareDivider');
  const value=Math.max(0,Math.min(100,Number(slider?.value??50)));
  if(overlay)overlay.style.clipPath='inset(0 0 0 '+value+'%)';
  if(divider)divider.style.left=value+'%';
 }
 function updatePhotoCompareMode(mode){
  photoCompareMode=mode==='side'? 'side':'slider';
  const side=photoCompareMode==='side';
  const stage=$('assessmentPhotoCompareStage'),sideStage=$('assessmentPhotoCompareSideBySide');
  const control=$('assessmentPhotoCompareSlider')?.closest('.assessment-photo-compare-control');
  if(stage)stage.hidden=side;
  if(sideStage)sideStage.hidden=!side;
  if(control)control.hidden=side;
  const sliderButton=$('assessmentPhotoCompareSliderMode'),sideButton=$('assessmentPhotoCompareSideMode');
  if(sliderButton)sliderButton.setAttribute('aria-pressed',String(!side));
  if(sideButton)sideButton.setAttribute('aria-pressed',String(side));
 }
 function compositionForAssessment(assessment){
  const measurements=state.measurements.filter(row=>row.assessment_id===assessment.id);
  return root.NexfitAthleteMeasurementCatalog?.calculateBodyComposition(measurements)||null;
 }
 function buildAssessmentMetricDeltaTable(beforeAssessment,afterAssessment,emptyMessage){
  const beforeRows=state.measurements.filter(row=>row.assessment_id===beforeAssessment.id);
  const afterRows=state.measurements.filter(row=>row.assessment_id===afterAssessment.id);
  const beforeMap=new Map(beforeRows.map(row=>[row.metric_key,row]));
  const changes=afterRows.filter(row=>beforeMap.has(row.metric_key)&&beforeMap.get(row.metric_key).unit===row.unit).map(row=>{
   const previous=beforeMap.get(row.metric_key),beforeValue=Number(previous.value),afterValue=Number(row.value);
   if(!Number.isFinite(beforeValue)||!Number.isFinite(afterValue))return null;
   const delta=afterValue-beforeValue,sign=delta>0?'+':delta<0?'−':'';
   const format=value=>value.toLocaleString('pt-BR',{maximumFractionDigits:2});
   return '<tr><th scope="row">'+esc(metricLabel(row.metric_key))+'</th><td>'+esc(format(beforeValue))+' '+esc(row.unit)+'</td><td>'+esc(format(afterValue))+' '+esc(row.unit)+'</td><td>'+sign+esc(format(Math.abs(delta)))+' '+esc(row.unit)+'</td></tr>';
  }).filter(Boolean);
  const beforeComposition=compositionForAssessment(beforeAssessment),afterComposition=compositionForAssessment(afterAssessment);
  const derivedRows=[];
  if(beforeComposition&&afterComposition){
   for(const [key,label] of [['fatMassKg','Massa gorda (calculada)'],['fatFreeMassKg','Massa livre de gordura (calculada)']]){
    const beforeValue=beforeComposition[key],afterValue=afterComposition[key],delta=afterValue-beforeValue,sign=delta>0?'+':delta<0?'−':'';
    const format=value=>value.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
    derivedRows.push('<tr><th scope="row">'+label+'</th><td>'+format(beforeValue)+' kg</td><td>'+format(afterValue)+' kg</td><td>'+sign+format(Math.abs(delta))+' kg</td></tr>');
   }
  }
  const allChanges=[...changes,...derivedRows];
  return allChanges.length?'<div class="assessment-photo-metrics-table-wrap"><table class="assessment-photo-metrics-table"><thead><tr><th>Medida</th><th>Anterior</th><th>Posterior</th><th>Diferença</th></tr></thead><tbody>'+allChanges.join('')+'</tbody></table></div><p class="muted">Diferenças numéricas entre avaliações; valores de composição são derivados do peso e do percentual de gordura informado. Não representam, isoladamente, melhora ou piora.</p>':'<p class="muted">'+esc(emptyMessage||'Não há medidas em comum nas duas avaliações selecionadas.')+'</p>';
 }
 function renderPhotoComparisonMetrics(beforeAssessment,afterAssessment){
  const host=$('assessmentPhotoCompareMetricsList'),dates=$('assessmentPhotoCompareMetricsDates');
  if(!host)return;
  if(dates)dates.textContent=dateLabel(beforeAssessment.measured_at)+' → '+dateLabel(afterAssessment.measured_at);
  host.innerHTML=buildAssessmentMetricDeltaTable(beforeAssessment,afterAssessment,'Não há medidas em comum nas duas avaliações associadas às fotos selecionadas.');
 }
 function renderAssessmentPeriodComparison(){
  const panel=$('assessmentPeriodComparison'),beforeSelect=$('assessmentPeriodBefore'),afterSelect=$('assessmentPeriodAfter'),host=$('assessmentPeriodMetrics'),dates=$('assessmentPeriodDates');
  if(!panel||!beforeSelect||!afterSelect||!host)return;
  const ordered=[...state.assessments].sort((a,b)=>dateInputValue(a.measured_at).localeCompare(dateInputValue(b.measured_at))||String(a.id).localeCompare(String(b.id)));
  const distinctDates=new Set(ordered.map(row=>dateInputValue(row.measured_at)));
  if(distinctDates.size<2){
   beforeSelect.disabled=true;afterSelect.disabled=true;
   beforeSelect.innerHTML='';afterSelect.innerHTML='';
   host.innerHTML='<p class="muted">Registre avaliações em pelo menos duas datas diferentes para comparar períodos.</p>';
   if(dates)dates.textContent='';
   return;
  }
  beforeSelect.disabled=false;afterSelect.disabled=false;
  const options=ordered.map(row=>'<option value="'+esc(row.id)+'">'+esc(dateLabel(row.measured_at))+' · '+esc(protocolLabel(row))+' · '+esc(shortId(row.id))+'</option>').join('');
  const previousBefore=beforeSelect.value,previousAfter=afterSelect.value;
  let before=ordered.find(row=>row.id===previousBefore)||ordered[0];
  let after=ordered.find(row=>row.id===previousAfter)||ordered[ordered.length-1];
  if(dateInputValue(before.measured_at)===dateInputValue(after.measured_at)){
   after=ordered.find(row=>dateInputValue(row.measured_at)!==dateInputValue(before.measured_at))||ordered[ordered.length-1];
  }
  beforeSelect.innerHTML=options;afterSelect.innerHTML=options;
  beforeSelect.value=before.id;afterSelect.value=after.id;
  before=ordered.find(row=>row.id===beforeSelect.value)||before;
  after=ordered.find(row=>row.id===afterSelect.value)||after;
  if(dates)dates.textContent=dateLabel(before.measured_at)+' → '+dateLabel(after.measured_at);
  host.innerHTML=buildAssessmentMetricDeltaTable(before,after,'Não há medidas em comum nas duas avaliações selecionadas.');
 }
 function renderPhotoComparison(){
  const panel=$('assessmentPhotoComparePanel'),beforeSelect=$('assessmentPhotoCompareBefore'),afterSelect=$('assessmentPhotoCompareAfter');
  if(!panel||!beforeSelect||!afterSelect)return;
  const positionSelect=$('assessmentPhotoComparePosition');
  if(!panel||!beforeSelect||!afterSelect||!positionSelect)return;
  const allPhotos=state.photos.map(photo=>({...photo,assessment:state.assessments.find(row=>row.id===photo.assessment_id)}))
   .filter(photo=>photo.signedUrl&&photo.assessment)
   .sort((a,b)=>String(a.captured_at||a.assessment.measured_at).localeCompare(String(b.captured_at||b.assessment.measured_at))||String(a.id).localeCompare(String(b.id)));
  const positionLabels={front:'Frente',side:'Lado',back:'Costas',unclassified:'Sem posição'};
  const eligiblePositions=[...new Set(allPhotos.map(photo=>photo.view_position||'unclassified'))]
   .filter(position=>new Set(allPhotos.filter(photo=>(photo.view_position||'unclassified')===position).map(photo=>dateInputValue(photo.assessment.measured_at))).size>=2);
  if(!eligiblePositions.length){
   panel.hidden=true;
   ['assessmentPhotoCompareBase','assessmentPhotoCompareOverlay','assessmentPhotoCompareSideBefore','assessmentPhotoCompareSideAfter'].forEach(id=>$(id)?.removeAttribute('src'));
   if($('assessmentPhotoCompareMetricsList'))$('assessmentPhotoCompareMetricsList').innerHTML='';
   return;
  }
  const previousPosition=positionSelect.value;
  const selectedPosition=eligiblePositions.includes(previousPosition)?previousPosition:eligiblePositions[0];
  positionSelect.innerHTML=eligiblePositions.map(position=>'<option value="'+esc(position)+'">'+esc(positionLabels[position]||position)+'</option>').join('');
  positionSelect.value=selectedPosition;
  const photos=allPhotos.filter(photo=>(photo.view_position||'unclassified')===selectedPosition);
  const distinctDates=new Set(photos.map(photo=>dateInputValue(photo.assessment.measured_at)));
  if(distinctDates.size<2){panel.hidden=true;return}
  const previousBefore=beforeSelect.value,previousAfter=afterSelect.value,ids=new Set(photos.map(photo=>photo.id));
  let beforeId=ids.has(previousBefore)?previousBefore:photos[0].id;
  const before=photos.find(photo=>photo.id===beforeId),beforeDate=dateInputValue(before.assessment.measured_at);
  let after=photos.find(photo=>photo.id===previousAfter&&dateInputValue(photo.assessment.measured_at)!==beforeDate);
  if(!after)after=[...photos].reverse().find(photo=>dateInputValue(photo.assessment.measured_at)!==beforeDate);
  const afterId=after?.id||'';
  const options=photos.map(photo=>'<option value="'+esc(photo.id)+'">'+esc(dateLabel(photo.captured_at||photo.assessment.measured_at))+' · '+esc(shortId(photo.id))+'</option>').join('');
  beforeSelect.innerHTML=options;afterSelect.innerHTML=options;
  beforeSelect.value=beforeId;afterSelect.value=afterId;
  after=photos.find(photo=>photo.id===afterId);
  const base=$('assessmentPhotoCompareBase'),overlay=$('assessmentPhotoCompareOverlay'),stage=$('assessmentPhotoCompareStage');
  if(!before||!after||!base||!overlay)return;
  base.src=before.signedUrl;overlay.src=after.signedUrl;
  base.alt='Foto anterior de '+dateLabel(before.assessment.measured_at);
  overlay.alt='Foto posterior de '+dateLabel(after.assessment.measured_at);
  const sideBefore=$('assessmentPhotoCompareSideBefore'),sideAfter=$('assessmentPhotoCompareSideAfter');
  if(sideBefore){sideBefore.src=before.signedUrl;sideBefore.alt=base.alt}
  if(sideAfter){sideAfter.src=after.signedUrl;sideAfter.alt=overlay.alt}
  const sideBeforeDate=$('assessmentPhotoCompareSideBeforeDate'),sideAfterDate=$('assessmentPhotoCompareSideAfterDate');
  if(sideBeforeDate)sideBeforeDate.textContent='Anterior · '+dateLabel(before.assessment.measured_at);
  if(sideAfterDate)sideAfterDate.textContent='Posterior · '+dateLabel(after.assessment.measured_at);
  if(stage)stage.setAttribute('aria-label','Comparando '+dateLabel(before.assessment.measured_at)+' com '+dateLabel(after.assessment.measured_at));
  renderPhotoComparisonMetrics(before.assessment,after.assessment);
  panel.hidden=false;updatePhotoCompareMode(photoCompareMode);updatePhotoComparePosition();
 }
 function performanceTestLabel(key){return PERFORMANCE_TESTS.find(test=>test.key===key)?.label||String(key||'Teste').replaceAll('_',' ')}
 function renderPerformanceTestHistory(){
  const host=$('athletePerformanceTestHistory');if(!host)return;
  if(!state.performanceAssessments.length){host.innerHTML='<div class="assessment-empty-state"><strong>Nenhum teste de desempenho registrado</strong><p>Os resultados salvos aparecerão aqui, separados das medidas corporais.</p></div>';return}
  host.innerHTML=state.performanceAssessments.map(assessment=>{
   const results=state.performanceTests.filter(row=>row.assessment_id===assessment.id);
   const values=results.map(row=>'<span class="assessment-history-metric"><strong>'+esc(performanceTestLabel(row.test_key))+(row.exercise_name?' · '+esc(row.exercise_name):'')+'</strong> '+esc(Number(row.result_value).toLocaleString('pt-BR',{maximumFractionDigits:2}))+' '+esc(row.unit)+'</span>').join('');
   return '<article class="assessment-history-card"><div class="assessment-history-card-head"><div><strong>'+esc(dateLabel(assessment.measured_at))+'</strong><small>'+esc(assessment.protocol_label||'Protocolo não informado')+'</small></div><span>'+results.length+' testes</span></div><div class="assessment-history-metrics">'+(values||'<span class="muted">Nenhum resultado registrado.</span>')+'</div><div class="assessment-history-actions"><button type="button" class="secondary" data-delete-performance-assessment="'+esc(assessment.id)+'">Excluir testes</button></div></article>';
  }).join('');
 }
 function closeAssessmentEditor(){const dialog=$('assessmentEditorDialog');if(dialog?.open)dialog.close()}
 function openAssessmentEditor(){const dialog=$('assessmentEditorDialog');if(dialog&&!dialog.open)dialog.showModal();$('assessmentDate')?.focus({preventScroll:true})}
 function exportAssessmentReport(){
  if(!current())return;
  if(!state.assessments.length){message('assessmentFormFeedback','Registre ao menos uma avaliação antes de gerar o relatório.',true);return}
  const builder=root.NexfitAthleteAssessmentReport;
  if(!builder?.buildHtml){message('assessmentFormFeedback','O módulo de relatórios ainda está carregando. Tente novamente.',true);return}
  let html;
  try{
   html=builder.buildHtml({
    athleteName:state.user?.user_metadata?.full_name||state.user?.email||'Atleta',
    assessments:state.assessments.slice(0,12),measurements:state.measurements,photos:state.photos,
    performanceAssessments:state.performanceAssessments,performanceTests:state.performanceTests,
    catalog:root.NexfitAthleteMeasurementCatalog,returnUrl:root.location?.href||'./',logoUrl:new URL('./assets/nexfit-neon-logo.svg',root.location?.href||'./').href
   });
  }catch(error){message('assessmentFormFeedback','Não foi possível montar o relatório. '+(error.message||''),true);return}
  const reportWindow=root.open('','_blank');
  if(!reportWindow){message('assessmentFormFeedback','Permita a abertura de uma nova aba para gerar o relatório.',true);return}
  reportWindow.document.open();reportWindow.document.write(html);reportWindow.document.close();
  reportWindow.document.getElementById('printReport')?.addEventListener('click',()=>{reportWindow.focus?.();reportWindow.print?.()});
  reportWindow.focus?.();
  message('assessmentFormFeedback','Relatório aberto em nova aba. Use “Imprimir / salvar PDF” e escolha “Salvar como PDF”.');
 }
 function renderTrainingBodyCorrelation(){
  const host=$('assessmentTrainingBodyCorrelationContent');if(!host)return;
  if(state.trainingSessionsError){host.innerHTML='<p class="assessment-feedback" role="status">Não foi possível carregar o histórico de treinos para esta comparação. Suas avaliações continuam disponíveis normalmente.</p>';return}
  const core=root.NexfitAthleteTrainingBodyCorrelation,catalog=root.NexfitAthleteMeasurementCatalog?.METRICS||[];
  if(!core){host.innerHTML='<p class="muted">O comparativo está indisponível nesta versão.</p>';return}
  let rows=[];
  try{rows=core.buildTrainingBodyCorrelation({assessments:state.assessments,measurements:state.measurements,sessions:state.trainingSessions,setLogs:state.trainingSetLogs,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'})}catch{host.innerHTML='<p class="muted">Não foi possível calcular a comparação com segurança.</p>';return}
  const metricKeys=['body_mass','waist','abdomen','hip','body_fat_percent'].filter(key=>rows.some(row=>row.metrics[key]));
  if(!rows.length||!metricKeys.length){host.innerHTML='<div class="assessment-empty-state"><strong>Comparação ainda não disponível</strong><p>Registre avaliações com medidas corporais para relacionar os períodos com seu histórico de treinos.</p></div>';return}
  const metricFor=key=>catalog.find(metric=>metric.key===key),formatAssessmentDate=value=>{const date=new Date(value+'T12:00:00');return Number.isNaN(date.getTime())?'—':date.toLocaleDateString('pt-BR')};
  const headers=metricKeys.map(key=>'<th scope="col">'+esc(metricFor(key)?.label||key)+'</th>').join('');
  const body=rows.map(row=>{
   const metricCells=metricKeys.map(key=>{const value=row.metrics[key];return '<td>'+(value?esc(Number(value.value).toLocaleString('pt-BR',{maximumFractionDigits:2}))+' '+esc(value.unit):'—')+'</td>'}).join('');
   return '<tr><th scope="row">'+esc(formatAssessmentDate(row.date))+'</th>'+metricCells+'<td>'+row.sessionCount+'</td><td>'+row.trainingDays+'</td><td>'+row.totalDurationMinutes.toLocaleString('pt-BR',{maximumFractionDigits:1})+' min</td><td>'+(state.trainingSetLogsError?'—':row.volumeSets)+'</td><td>'+(state.trainingSetLogsError||row.externalVolumeKgReps===null?'—':row.externalVolumeKgReps.toLocaleString('pt-BR',{maximumFractionDigits:1})+' kg·reps')+'</td></tr>';
  }).join('');
  host.innerHTML='<div class="assessment-photo-metrics-table-wrap"><table class="assessment-photo-metrics-table"><thead><tr><th scope="col">Avaliação</th>'+headers+'<th scope="col">Treinos · 28 dias</th><th scope="col">Dias ativos</th><th scope="col">Duração total</th><th scope="col">Séries com carga</th><th scope="col">Volume externo</th></tr></thead><tbody>'+body+'</tbody></table></div>'+(state.trainingSetLogsError?'<p class="assessment-feedback" role="status">O volume externo não pôde ser carregado integralmente; frequência e duração continuam disponíveis.</p>':'')+'<p class="assessment-comparison-footnote">Considera os 28 dias de calendário anteriores a cada avaliação. Volume externo é a soma de carga × repetições das séries válidas (kg·reps); exercícios sem carga registrada ficam fora. A comparação descreve períodos e não comprova causalidade.</p>';
 }
 function renderOwner(){
  const summary=$('assessmentSummaryLast'),count=$('assessmentSummaryCount'),trend=$('assessmentSummaryTrend');
  const latest=state.assessments[0];
  const reportButton=$('exportAssessmentReport');if(reportButton)reportButton.disabled=!state.assessments.length;
  renderWeightTracker();
  renderTrainingBodyCorrelation();
  renderPhotoComparison();
  renderPerformanceTestHistory();
  renderAssessmentPeriodComparison();
  if(summary)summary.textContent=latest?dateLabel(latest.measured_at):'—';
  if(count)count.textContent=String(state.measurements.length?new Set(state.measurements.map(x=>x.metric_key)).size:0);
  if(trend)trend.textContent=state.assessments.length?String(state.assessments.length):'0';
  const comparison=$('assessmentComparison');
  if(comparison){
   const previous=state.assessments[1];
   if(!latest||!previous)comparison.innerHTML='<strong>Variação desde a avaliação anterior</strong><p>O comparativo aparecerá depois de uma segunda avaliação com medidas registradas.</p>';
   else{
    const currentValues=state.measurements.filter(row=>row.assessment_id===latest.id);
    const previousValues=state.measurements.filter(row=>row.assessment_id===previous.id);
    const previousMap=new Map(previousValues.map(row=>[row.metric_key,row]));
    const deltas=currentValues.filter(row=>previousMap.has(row.metric_key)&&previousMap.get(row.metric_key).unit===row.unit).map(row=>{
     const delta=Number(row.value)-Number(previousMap.get(row.metric_key).value);
     const sign=delta>0?'+':delta<0?'−':'';
     return '<span class="assessment-history-metric"><strong>'+esc(metricLabel(row.metric_key))+'</strong> '+sign+esc(Math.abs(delta).toLocaleString('pt-BR',{maximumFractionDigits:2}))+' '+esc(row.unit)+'</span>';
    });
    const currentComposition=compositionForAssessment(latest),previousComposition=compositionForAssessment(previous);
    if(currentComposition&&previousComposition){
     for(const [key,label] of [['fatMassKg','Massa gorda calculada'],['fatFreeMassKg','Massa livre de gordura calculada']]){
      const delta=currentComposition[key]-previousComposition[key],sign=delta>0?'+':delta<0?'−':'';
      deltas.push('<span class="assessment-history-metric"><strong>'+label+'</strong> '+sign+Math.abs(delta).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' kg</span>');
     }
    }
    comparison.innerHTML='<div class="assessment-comparison-head"><strong>Variação desde a avaliação anterior</strong><small>'+esc(dateLabel(previous.measured_at))+' → '+esc(dateLabel(latest.measured_at))+'</small></div>'+(deltas.length?'<div class="assessment-history-metrics">'+deltas.join('')+'</div>':'<p>Não há medidas em comum entre as duas avaliações.</p>')+'<p class="assessment-comparison-footnote">Diferenças numéricas entre registros; não representam, isoladamente, melhora ou piora.</p>';
   }
  }
  const host=$('athleteAssessmentHistory');if(!host)return;
  if(!state.assessments.length){host.innerHTML='<div class="assessment-empty-state"><span class="assessment-empty-icon">↗</span><strong>Seu histórico começa na primeira avaliação</strong><p>As avaliações salvas aparecerão aqui com seus protocolos e medidas originais.</p></div>';return}
  const rows=state.assessments.map(assessment=>{
   const values=state.measurements.filter(item=>item.assessment_id===assessment.id);
   const metrics=values.map(item=>'<span class="assessment-history-metric"><strong>'+esc(metricLabel(item.metric_key))+'</strong> '+esc(Number(item.value).toLocaleString('pt-BR',{maximumFractionDigits:2}))+' '+esc(item.unit)+'</span>').join('');
   const composition=compositionForAssessment(assessment);
   const derivedMetrics=composition?'<span class="assessment-history-metric"><strong>Massa gorda calculada</strong> '+composition.fatMassKg.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' kg</span><span class="assessment-history-metric"><strong>Massa livre de gordura calculada</strong> '+composition.fatFreeMassKg.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' kg</span>':'';
   const photos=state.photos.filter(photo=>photo.assessment_id===assessment.id).map(photo=>{const position=({front:'Frente',side:'Lado',back:'Costas'}[photo.view_position]||'Posição não informada');return '<figure class="assessment-progress-photo-card"><img class="assessment-progress-photo" loading="lazy" alt="Foto de progresso · '+esc(position)+'" src="'+esc(photo.signedUrl)+'"><figcaption>'+esc(position)+' · '+esc(dateLabel(photo.captured_at))+'</figcaption><div class="assessment-progress-photo-actions"><button type="button" class="secondary" data-download-progress-photo="'+esc(photo.id)+'">Baixar</button><button type="button" class="secondary" data-delete-progress-photo="'+esc(photo.id)+'">Excluir</button></div></figure>'}).join('');
   const actions='<div class="assessment-history-actions"><button type="button" class="secondary" data-edit-assessment="'+esc(assessment.id)+'">Editar</button><button type="button" class="secondary" data-delete-assessment="'+esc(assessment.id)+'">Excluir</button></div>';
   return '<article class="assessment-history-card"><div class="assessment-history-card-head"><div><strong>'+esc(dateLabel(assessment.measured_at))+'</strong><small>'+esc(protocolLabel(assessment))+'</small></div><span>'+values.length+' medidas</span></div><div class="assessment-history-metrics">'+metrics+derivedMetrics+'</div>'+(assessment.notes?'<p class="assessment-history-notes">'+esc(assessment.notes)+'</p>':'')+(photos?'<div class="assessment-professional-photos">'+photos+'</div>':'')+actions+'</article>';
  }).join('');
  host.innerHTML=rows;
 }
 function dateInputValue(value){
  const date=new Date(value);if(Number.isNaN(date.getTime()))return localDate();
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
 }
 function resetWeightForm(){
  if($('assessmentWeightDate'))$('assessmentWeightDate').value=localDate();
  if($('assessmentWeightValue'))$('assessmentWeightValue').value='';
  message('assessmentWeightFeedback','');
 }
 function resetAssessmentForm(){
  editingAssessmentId=null;
  if($('assessmentFormTitle'))$('assessmentFormTitle').textContent='Nova avaliação';
  if($('saveAthleteAssessment'))$('saveAthleteAssessment').textContent='Salvar avaliação';
  if($('cancelAssessmentEdit'))$('cancelAssessmentEdit').hidden=true;
  if($('assessmentDate'))$('assessmentDate').value=localDate();
  if($('assessmentProtocol'))$('assessmentProtocol').value='';
  if($('assessmentNotes'))$('assessmentNotes').value='';
  $('athleteAssessmentMetrics')?.querySelectorAll('input[name]').forEach(input=>{input.value=''});
  ['Front','Side','Back'].forEach(position=>{const input=$('assessmentPhoto'+position);if(input){input.value='';input.disabled=false}});
  if($('assessmentPhotosHint'))$('assessmentPhotosHint').textContent='Uma foto por posição. Use sempre distância, iluminação e postura semelhantes; as imagens serão preparadas em WebP sem metadados EXIF.';
 }
 function startEditAssessment(id){
  if(!current())return;
  const assessment=state.assessments.find(row=>row.id===id);if(!assessment)return;
  editingAssessmentId=id;
  if($('assessmentFormTitle'))$('assessmentFormTitle').textContent='Editar avaliação';
  if($('saveAthleteAssessment'))$('saveAthleteAssessment').textContent='Salvar alterações';
  if($('cancelAssessmentEdit'))$('cancelAssessmentEdit').hidden=false;
  if($('assessmentDate'))$('assessmentDate').value=dateInputValue(assessment.measured_at);
  const protocol=$('assessmentProtocol');
  if(protocol){
   const labelOption=[...protocol.options].find(item=>item.textContent.trim()===assessment.protocol_label);
   const keyEntry=Object.entries(PROTOCOL_KEYS).find(([,key])=>key===assessment.protocol_key);
   protocol.value=labelOption?.value||keyEntry?.[0]||'';
  }
  if($('assessmentNotes'))$('assessmentNotes').value=assessment.notes||'';
  const values=state.measurements.filter(row=>row.assessment_id===id);
  $('athleteAssessmentMetrics')?.querySelectorAll('input[name]').forEach(input=>{
   const value=values.find(row=>row.metric_key===input.name);input.value=value?String(value.value):'';
  });
  ['Front','Side','Back'].forEach(position=>{const input=$('assessmentPhoto'+position);if(input){input.value='';input.disabled=true}});
  if($('assessmentPhotosHint'))$('assessmentPhotosHint').textContent='As fotos já anexadas serão mantidas. Para adicionar novas fotos, crie uma nova avaliação.';
  message('assessmentFormFeedback','Editando avaliação de '+dateLabel(assessment.measured_at)+'.');
  openAssessmentEditor();
 }
 async function downloadProgressPhoto(photoId){
  if(!current())return;
  const photo=state.photos.find(row=>row.id===photoId);if(!photo)return;
  const db=state.db,userId=state.userId;let fallbackUrl=null;
  try{
   const signed=await db.storage.from('athlete-progress-photos').createSignedUrl(photo.object_path,300);
   if(signed.error)throw signed.error;
   fallbackUrl=signed.data.signedUrl;
   if(!current()||state.userId!==userId||state.db!==db)return;
   const response=await root.fetch(fallbackUrl,{credentials:'omit'});
   if(!response.ok)throw new Error('Não foi possível baixar a imagem.');
   const blob=await response.blob();
   if(!current()||state.userId!==userId||state.db!==db)return;
   const url=root.URL.createObjectURL(blob),anchor=document.createElement('a');
   const extension=blob.type==='image/png'?'png':blob.type==='image/jpeg'?'jpg':'webp';
   const position=photo.view_position||'sem-posicao';
   anchor.href=url;anchor.download='nexfit-progresso-'+dateInputValue(photo.captured_at)+'-'+position+'.'+extension;
   document.body.appendChild(anchor);anchor.click();anchor.remove();
   root.setTimeout(()=>root.URL.revokeObjectURL(url),1000);
   message('assessmentFormFeedback','Foto exportada.');
  }catch(error){if(current()&&state.userId===userId){if(fallbackUrl)root.open(fallbackUrl,'_blank','noopener,noreferrer');message('assessmentFormFeedback',fallbackUrl?'A foto foi aberta em uma nova aba; use o menu do navegador para salvá-la.':'Não foi possível exportar a foto. '+(error.message||''),!fallbackUrl)}}
 }
 async function deleteProgressPhoto(photoId){
  if(!current())return;
  const photo=state.photos.find(row=>row.id===photoId);if(!photo)return;
  const confirmed=typeof root.openAppDialog==='function'
   ?await root.openAppDialog({title:'Excluir foto de progresso?',message:'A imagem e seu registro serão removidos. Esta ação não pode ser desfeita.',confirmText:'Excluir foto',cancelText:'Manter'})
   :root.confirm('Excluir esta foto de progresso?');
  if(!confirmed||!current())return;
  const db=state.db,userId=state.userId;
  try{
   const deleted=await db.from('athlete_assessment_photos').delete().eq('id',photo.id).eq('athlete_id',userId).select('id');
   if(deleted.error)throw deleted.error;
   if(!deleted.data?.length)throw new Error('A foto não foi encontrada ou não pertence a esta conta.');
   const removed=await db.storage.from('athlete-progress-photos').remove([photo.object_path]);
   if(!current()||state.userId!==userId||state.db!==db)return;
   state.photos=state.photos.filter(row=>row.id!==photo.id);
   renderOwner();
   message('assessmentFormFeedback',removed.error?'O registro foi removido, mas a limpeza do arquivo precisa ser repetida.':'Foto de progresso excluída com segurança.',!!removed.error);
  }catch(error){if(current()&&state.userId===userId)message('assessmentFormFeedback','Não foi possível excluir a foto. '+(error.message||''),true)}
 }
 async function deleteAssessment(id){
  if(!current())return;
  const assessment=state.assessments.find(row=>row.id===id);if(!assessment)return;
  const confirmed=typeof root.openAppDialog==='function'
   ?await root.openAppDialog({title:'Excluir avaliação?',message:'A avaliação, suas medidas e os vínculos com fotos serão removidos. Esta ação não pode ser desfeita.',confirmText:'Excluir avaliação',cancelText:'Manter'})
   :root.confirm('Excluir esta avaliação e suas medidas?');
  if(!confirmed)return;
  const db=state.db,userId=state.userId;
  const photos=await db.from('athlete_assessment_photos').select('object_path').eq('assessment_id',id).eq('athlete_id',userId);
  if(photos.error){message('assessmentFormFeedback','Não foi possível preparar a exclusão. '+(photos.error.message||''),true);return}
  const deleted=await db.from('athlete_assessments').delete().eq('id',id).eq('athlete_id',userId);
  if(deleted.error){message('assessmentFormFeedback','Não foi possível excluir a avaliação. '+(deleted.error.message||''),true);return}
  let warning='';
  const paths=(photos.data||[]).map(row=>row.object_path);
  if(paths.length){
   const removed=await db.storage.from('athlete-progress-photos').remove(paths);
   if(removed.error)warning=' A avaliação foi excluída, mas algumas imagens podem exigir limpeza posterior.';
  }
  if(editingAssessmentId===id)resetAssessmentForm();
  message('assessmentFormFeedback',warning||'Avaliação excluída com segurança.',!!warning);
  await loadOwner();
 }
 function renderConsentControls(){
  const select=$('assessmentConsentProfessional');if(!select)return;
  const previous=select.value,options=[...state.links];
  state.consents.forEach(consent=>{if(!options.some(link=>link.professional_id===consent.professional_id))options.push({professional_id:consent.professional_id,status:'missing'})});
  select.innerHTML='<option value="">Selecione um profissional vinculado</option>'+options.map(link=>{const party=state.parties.find(row=>row.party_id===link.professional_id&&row.party_role==='professional');return '<option value="'+esc(link.professional_id)+'">'+esc(party?.display_name||('Profissional '+shortId(link.professional_id)))+' · '+esc(link.status==='active'?'ativo':link.status==='pending'?'pendente':link.status==='missing'?'sem vínculo':'encerrado')+'</option>'}).join('');
  if(options.some(link=>link.professional_id===previous))select.value=previous;
  else if(options.length===1)select.value=options[0].professional_id;
  const hasLinks=options.length>0,hasActive=state.links.some(link=>link.status==='active');
  select.disabled=!hasLinks;
  const save=$('saveAssessmentConsents');if(save)save.disabled=!hasLinks;
  const hint=$('assessmentConsentProfessionalHint');
  if(hint)hint.textContent=hasActive?'As permissões são separadas por profissional e categoria. Vínculos encerrados permanecem disponíveis para revogação.':'Não há vínculo ativo. Você ainda pode revogar permissões anteriores.';
  applySelectedConsents();
 }
 function applySelectedConsents(){
  const select=$('assessmentConsentProfessional');if(!select)return;
  const professionalId=select.value;
  CATEGORIES.forEach(category=>{
   const controlKey=category.controlKey||category.key;
   const checkbox=document.querySelector('[data-assessment-consent="'+controlKey+'"]');
   const status=$('assessmentConsentStatus-'+controlKey);
   const record=state.consents.filter(row=>row.professional_id===professionalId&&row.category===category.key&&row.purpose_key===category.purpose).sort((a,b)=>String(b.granted_at).localeCompare(String(a.granted_at)))[0];
   const active=!!record&&!record.revoked_at;
   const selectedLink=state.links.find(link=>link.professional_id===professionalId);
   if(checkbox){checkbox.checked=active;checkbox.disabled=!professionalId||(!active&&selectedLink?.status!=='active')}
   if(status)status.textContent=active?'Compartilhado':record?.revoked_at?'Revogado':'Não configurado';
  });
 }
 async function saveConsents(){
  if(!current())return;
  const professionalId=$('assessmentConsentProfessional')?.value;
  const selectedLink=state.links.find(link=>link.professional_id===professionalId);
  if(!professionalId||(!selectedLink&&!state.consents.some(row=>row.professional_id===professionalId&&!row.revoked_at))){message('assessmentConsentFeedback','Selecione um profissional vinculado ou com permissão anterior para revogar.',true);return}
  const button=$('saveAssessmentConsents');if(button)button.disabled=true;
  try{
   for(const category of CATEGORIES){
    const controlKey=category.controlKey||category.key;
    const checkbox=document.querySelector('[data-assessment-consent="'+controlKey+'"]');
    const active=state.consents.find(row=>row.professional_id===professionalId&&row.category===category.key&&row.purpose_key===category.purpose&&!row.revoked_at);
    if(checkbox?.checked&&!active){
     if(selectedLink?.status!=='active')throw new Error('Só é possível conceder novas permissões a um profissional com vínculo ativo.');
     const {error}=await state.db.from('athlete_assessment_consents').insert({athlete_id:state.userId,professional_id:professionalId,category:category.key,purpose_key:category.purpose,policy_version:'nexfit-assessment-consent-v1',granted_by:state.userId});
     if(error)throw error;
    }else if(!checkbox?.checked&&active){
     const {error}=await state.db.from('athlete_assessment_consents').update({revoked_at:new Date().toISOString(),revoked_by:state.userId,revocation_reason:'Revogado pelo atleta no painel de privacidade'}).eq('id',active.id).is('revoked_at',null);
     if(error)throw error;
    }
   }
   message('assessmentConsentFeedback','Compartilhamentos atualizados. As novas permissões já estão valendo.');
   await loadOwner();
  }catch(error){message('assessmentConsentFeedback','Não foi possível atualizar as permissões. '+(error.message||''),true)}
  finally{if(button)button.disabled=!(state.links.length||state.consents.length)}
 }
 async function prepareProgressPhoto(file){
  const allowed=['image/jpeg','image/png','image/webp'];
  if(!allowed.includes(file.type))throw new Error('Use imagens JPEG, PNG ou WebP.');
  if(file.size>20*1024*1024)throw new Error('Cada imagem original deve ter até 20 MB.');
  if(typeof root.createImageBitmap!=='function')throw new Error('Este navegador não oferece conversão segura de imagens. Atualize o navegador para continuar.');
  const bitmap=await root.createImageBitmap(file);
  const scale=Math.min(1,2000/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));
  canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const context=canvas.getContext('2d');
  if(!context){bitmap.close?.();throw new Error('Não foi possível preparar a imagem.')}
  context.drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close?.();
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',0.86));
  if(!blob)throw new Error('Não foi possível converter a imagem para WebP.');
  if(blob.size>10*1024*1024)throw new Error('A imagem preparada ultrapassou o limite de 10 MB.');
  return new File([blob],'progress.webp',{type:'image/webp',lastModified:Date.now()});
 }
 async function uploadProgressPhotos(db,userId,assessmentId,files){
  const registered=[],uploaded=[];
  try{
   for(const entry of files){
    const file=entry.file,position=entry.position;
    if(!['front','side','back'].includes(position))throw new Error('Posição de foto inválida.');
    const prepared=await prepareProgressPhoto(file);
    const token=root.crypto?.randomUUID?.()||[Date.now().toString(36),Math.random().toString(36).slice(2),Math.random().toString(36).slice(2)].join('-');
    const objectPath=userId+'/'+assessmentId+'/'+position+'/'+token+'.webp';
    const metadata=await db.from('athlete_assessment_photos').insert({assessment_id:assessmentId,athlete_id:userId,object_path:objectPath,view_position:position}).select('id').single();
    if(metadata.error)throw metadata.error;
    registered.push({id:metadata.data.id,path:objectPath});
    const result=await db.storage.from('athlete-progress-photos').upload(objectPath,prepared,{cacheControl:'60',upsert:false,contentType:'image/webp'});
    if(result.error)throw result.error;
    uploaded.push(objectPath);
   }
   return uploaded.length;
  }catch(error){
   if(uploaded.length)await db.storage.from('athlete-progress-photos').remove(uploaded);
   const ids=registered.map(item=>item.id);
   if(ids.length)await db.from('athlete_assessment_photos').delete().in('id',ids);
   throw error;
  }
 }
 async function savePerformanceTestAssessment(){
  if(!current())return;
  const date=$('performanceTestDate')?.value,protocol=$('performanceTestProtocol')?.value.trim()||'';
  if(!date||Number.isNaN(new Date(date+'T12:00:00').getTime())){message('performanceTestFeedback','Informe uma data válida.',true);return}
  const results=[];
  for(const test of PERFORMANCE_TESTS){
   const raw=$('performance-'+test.key)?.value.trim()||'';
   if(!raw)continue;
   const value=Number(raw);
   if(!Number.isFinite(value)||value<test.min||value>test.max){message('performanceTestFeedback','Confira o resultado de '+test.label+' ('+test.min+' a '+test.max+' '+test.unit+').',true);return}
   const exerciseName=test.exercise?$('performance-'+test.key+'-exercise')?.value.trim()||'':null;
   if(test.exercise&&(!exerciseName||exerciseName.length<2)){message('performanceTestFeedback','Informe o exercício para o resultado de 1RM.',true);return}
   results.push({test_key:test.key,exercise_name:exerciseName||null,result_value:value,unit:test.unit,protocol_label:protocol||null});
  }
  if(!results.length){message('performanceTestFeedback','Informe ao menos um resultado de desempenho.',true);return}
  const button=$('saveAthletePerformanceTests');if(button)button.disabled=true;
  const db=state.db,userId=state.userId;let assessmentId=null;
  try{
   const created=await db.from('athlete_assessments').insert({
    athlete_id:userId,category:'performance_tests',purpose_key:'performance_evaluation',
    measured_at:new Date(date+'T12:00:00').toISOString(),protocol_label:protocol||null
   }).select('id').single();
   if(created.error)throw created.error;
   assessmentId=created.data.id;
   const saved=await db.from('athlete_assessment_performance_tests').insert(results.map(row=>({...row,assessment_id:assessmentId,athlete_id:userId,created_by:userId})));
   if(saved.error)throw saved.error;
   resetPerformanceTestForm();
   message('performanceTestFeedback','Testes de desempenho salvos com segurança.');
   await loadOwner();
  }catch(error){
   if(assessmentId)await db.from('athlete_assessments').delete().eq('id',assessmentId).eq('athlete_id',userId);
   message('performanceTestFeedback','Não foi possível salvar os testes. '+(error.message||''),true);
  }finally{if(button)button.disabled=false}
 }
 async function deletePerformanceTestAssessment(id){
  if(!current())return;
  const assessment=state.performanceAssessments.find(row=>row.id===id);if(!assessment)return;
  const confirmed=typeof root.openAppDialog==='function'
   ?await root.openAppDialog({title:'Excluir resultados?',message:'Os resultados de desempenho desta data serão removidos. Esta ação não pode ser desfeita.',confirmText:'Excluir resultados',cancelText:'Manter'})
   :root.confirm('Excluir estes resultados de desempenho?');
  if(!confirmed||!current())return;
  const db=state.db,userId=state.userId;
  const deleted=await db.from('athlete_assessments').delete().eq('id',id).eq('athlete_id',userId);
  if(deleted.error){message('performanceTestFeedback','Não foi possível excluir os testes. '+(deleted.error.message||''),true);return}
  message('performanceTestFeedback','Resultados de desempenho excluídos.');
  await loadOwner();
 }
 async function saveAssessment(){
  if(!current())return;
  const date=$('assessmentDate')?.value,protocolValue=$('assessmentProtocol')?.value||'',protocolKey=PROTOCOL_KEYS[protocolValue]||null;
  if(!date||Number.isNaN(new Date(date+'T12:00:00').getTime())){message('assessmentFormFeedback','Informe uma data válida.',true);return}
  const host=$('athleteAssessmentMetrics'),editingId=editingAssessmentId,photoFiles=editingId?[]:[
   {position:'front',file:$('assessmentPhotoFront')?.files?.[0]},
   {position:'side',file:$('assessmentPhotoSide')?.files?.[0]},
   {position:'back',file:$('assessmentPhotoBack')?.files?.[0]}
  ].filter(entry=>entry.file);
  const measurements=[...(host?.querySelectorAll('input[name]')||[])].filter(input=>input.value.trim()!=='').map(input=>({metric_key:input.name,value:Number(input.value),unit:input.closest('.assessment-metric')?.querySelector('.assessment-unit')?.textContent?.replace(/[()]/g,'').trim()||''}));
  if(photoFiles.length>3){message('assessmentFormFeedback','Selecione no máximo uma foto por posição.',true);return}
  if(!measurements.length||measurements.some(item=>!Number.isFinite(item.value)||item.value<=0)){message('assessmentFormFeedback','Informe ao menos uma medida válida.',true);return}
  const protocolCheck=root.NexfitAthleteMeasurementCatalog?.validateProtocolMeasurements(protocolValue,measurements);
  if(protocolCheck&&!protocolCheck.valid){message('assessmentFormFeedback',protocolCheck.message,true);return}
  const skinfoldSummary=root.NexfitAthleteMeasurementCatalog?.formatSkinfoldSum(protocolValue,measurements);
  const selected=$('assessmentProtocol')?.selectedOptions?.[0];
  const payload={
   athlete_id:state.userId,category:'body_measurements',purpose_key:'progress_tracking',
   measured_at:new Date(date+'T12:00:00').toISOString(),protocol_key:protocolKey,
   protocol_version:protocolKey?'1':null,protocol_label:selected?.value?selected.textContent.trim():null,
   notes:$('assessmentNotes')?.value.trim()||null
  };
  const button=$('saveAthleteAssessment');if(button)button.disabled=true;
  const db=state.db,userId=state.userId;let assessmentId=null;
  try{
   if(editingId){
    const updated=await db.rpc('nexfit_update_assessment',{
     p_assessment_id:editingId,p_measured_at:payload.measured_at,p_protocol_key:payload.protocol_key,
     p_protocol_version:payload.protocol_version,p_protocol_label:payload.protocol_label,p_notes:payload.notes,
     p_measurements:measurements
    });
    if(updated.error)throw updated.error;
    resetAssessmentForm();closeAssessmentEditor();
    message('assessmentFormFeedback','Avaliação atualizada com segurança.');
    await loadOwner();
    return;
   }
   const created=await db.from('athlete_assessments').insert(payload).select('id').single();
   if(created.error)throw created.error;
   assessmentId=created.data.id;
   const rows=measurements.map(item=>({...item,assessment_id:assessmentId,athlete_id:userId}));
   const saved=await db.from('athlete_assessment_measurements').insert(rows);
   if(saved.error)throw saved.error;
   const photoCount=photoFiles.length?await uploadProgressPhotos(db,userId,assessmentId,photoFiles):0;
   resetAssessmentForm();closeAssessmentEditor();
   const sumText=skinfoldSummary?' Soma das '+skinfoldSummary.count+' dobras do protocolo: '+skinfoldSummary.value.toLocaleString('pt-BR',{maximumFractionDigits:1})+' mm.':'';
   message('assessmentFormFeedback',(photoCount?'Avaliação e '+photoCount+' foto(s) salvas com segurança.':'Avaliação salva com segurança.')+sumText);
   await loadOwner();
  }catch(error){
   if(assessmentId)await db.from('athlete_assessments').delete().eq('id',assessmentId).eq('athlete_id',userId);
   message('assessmentFormFeedback','Não foi possível salvar a avaliação. '+(error.message||''),true);
  }
  finally{if(button)button.disabled=false}
 }
 function renderProfessionalEntry(){
  const select=$('professionalAssessmentAthlete');if(!select)return;
  const previous=state.selectedProfessionalAthleteId;
  select.innerHTML='<option value="">Selecione um atleta que autorizou lançamentos</option>'+state.professionalWritableAthletes.map(item=>'<option value="'+esc(item.athlete_id)+'">'+esc(item.display_name)+'</option>').join('');
  if(state.professionalWritableAthletes.some(item=>item.athlete_id===previous))select.value=previous;
  else state.selectedProfessionalAthleteId='';
  const athlete=state.professionalWritableAthletes.find(item=>item.athlete_id===select.value);
  const settings=$('professionalAssessmentMetricSettingsFields'),host=$('professionalAssessmentMetrics');
  if(settings&&host){
   const catalog=root.NexfitAthleteMeasurementCatalog;
   if(athlete){
    state.selectedProfessionalAthleteId=athlete.athlete_id;state.enabledMetricKeys=athlete.enabled_metric_keys;
    settings.innerHTML=catalog?.renderMetricSettings({enabledKeys:state.enabledMetricKeys})||'';
    host.innerHTML=catalog?.renderMetricFields({disabled:false,enabledKeys:state.enabledMetricKeys})||'';
    host.querySelectorAll('input').forEach(input=>input.disabled=false);
   }else{
    state.selectedProfessionalAthleteId='';settings.innerHTML='<p class="muted">Selecione um atleta autorizado para configurar os campos.</p>';
    host.innerHTML='<div class="assessment-empty-state"><strong>Nenhum atleta selecionado</strong><p>O formulário será liberado após a seleção.</p></div>';
   }
  }
  const enabled=!!athlete;
  ['professionalAssessmentDate','professionalAssessmentProtocol','professionalAssessmentNotes','saveProfessionalAssessment','applyProfessionalMetricSettings'].forEach(id=>{const el=$(id);if(el)el.disabled=!enabled});
  if($('professionalAssessmentEntryHint'))$('professionalAssessmentEntryHint').textContent=enabled?'Lançamento autorizado pelo atleta. A configuração de campos será aplicada somente a este formulário.':'O atleta precisa conceder a permissão específica em Privacidade das avaliações.';
 }
 function applyProfessionalMetricSettings(){
  const host=$('professionalAssessmentMetricSettingsFields'),catalog=root.NexfitAthleteMeasurementCatalog;
  const selected=[...(host?.querySelectorAll('[data-measurement-metric]:checked')||[])].map(input=>input.getAttribute('data-measurement-metric'));
  const valid=new Set((catalog?.METRICS||[]).map(metric=>metric.key));
  const keys=[...new Set(selected.filter(key=>valid.has(key)))];
  if(!keys.length){message('professionalAssessmentEntryFeedback','Selecione pelo menos uma medida.',true);return}
  const athlete=state.professionalWritableAthletes.find(item=>item.athlete_id===state.selectedProfessionalAthleteId);
  if(!athlete)return;
  const fields=$('professionalAssessmentMetrics');
  const values=new Map([...(fields?.querySelectorAll('input[name]')||[])].map(input=>[input.name,input.value]));
  state.enabledMetricKeys=keys;
  if(fields){fields.innerHTML=catalog.renderMetricFields({disabled:false,enabledKeys:keys});fields.querySelectorAll('input[name]').forEach(input=>{if(values.has(input.name))input.value=values.get(input.name)})}
  message('professionalAssessmentEntryFeedback','Campos atualizados para este lançamento. As preferências permanentes continuam sob controle do atleta.');
 }
 async function saveProfessionalAssessment(){
  if(!current()||state.user?.user_metadata?.account_type!=='professional')return;
  const athlete=state.professionalWritableAthletes.find(item=>item.athlete_id===state.selectedProfessionalAthleteId);
  if(!athlete){message('professionalAssessmentEntryFeedback','Selecione um atleta com autorização ativa para lançamento.',true);return}
  const date=$('professionalAssessmentDate')?.value;
  if(!date||Number.isNaN(new Date(date+'T12:00:00').getTime())){message('professionalAssessmentEntryFeedback','Informe uma data válida.',true);return}
  const host=$('professionalAssessmentMetrics');
  const measurements=[...(host?.querySelectorAll('input[name]')||[])].filter(input=>input.value.trim()!=='').map(input=>({metric_key:input.name,value:Number(input.value),unit:input.closest('.assessment-metric')?.querySelector('.assessment-unit')?.textContent?.replace(/[()]/g,'').trim()||''}));
  if(!measurements.length||measurements.some(item=>!Number.isFinite(item.value)||item.value<=0)){message('professionalAssessmentEntryFeedback','Informe ao menos uma medida válida.',true);return}
  const protocolValue=$('professionalAssessmentProtocol')?.value||'';
  const protocolCheck=root.NexfitAthleteMeasurementCatalog?.validateProtocolMeasurements(protocolValue,measurements);
  if(protocolCheck&&!protocolCheck.valid){message('professionalAssessmentEntryFeedback',protocolCheck.message,true);return}
  const skinfoldSummary=root.NexfitAthleteMeasurementCatalog?.formatSkinfoldSum(protocolValue,measurements);
  const selected=$('professionalAssessmentProtocol')?.selectedOptions?.[0];
  const button=$('saveProfessionalAssessment');if(button)button.disabled=true;
  try{
   const result=await state.db.rpc('nexfit_professional_create_assessment',{
    p_athlete_id:athlete.athlete_id,p_measured_at:new Date(date+'T12:00:00').toISOString(),
    p_protocol_key:PROTOCOL_KEYS[protocolValue]||null,p_protocol_version:PROTOCOL_KEYS[protocolValue]?'1':null,
    p_protocol_label:selected?.value?selected.textContent.trim():null,
    p_notes:$('professionalAssessmentNotes')?.value.trim()||null,p_measurements:measurements
   });
   if(result.error)throw result.error;
   if(host)host.querySelectorAll('input[name]').forEach(input=>{input.value=''});
   if($('professionalAssessmentNotes'))$('professionalAssessmentNotes').value='';
   if($('professionalAssessmentDate'))$('professionalAssessmentDate').value=localDate();
   const sumText=skinfoldSummary?' Soma das '+skinfoldSummary.count+' dobras do protocolo: '+skinfoldSummary.value.toLocaleString('pt-BR',{maximumFractionDigits:1})+' mm.':'';
   message('professionalAssessmentEntryFeedback','Avaliação registrada no histórico do atleta com autorização.'+sumText);await loadProfessional();
  }catch(error){message('professionalAssessmentEntryFeedback','Não foi possível registrar a avaliação. '+(error.message||''),true)}
  finally{if(button)button.disabled=!state.selectedProfessionalAthleteId}
 }
 async function loadProfessional(){
  if(!current()||state.user?.user_metadata?.account_type!=='professional')return;
  const db=state.db,userId=state.userId,token=++state.token;
  try{
   const [links,consents,parties]=await Promise.all([
    db.from('athlete_professional_access').select('athlete_id').eq('professional_id',userId).eq('status','active'),
    db.from('athlete_assessment_consents').select('athlete_id,category,purpose_key').eq('professional_id',userId).is('revoked_at',null),
    db.rpc('nexfit_assessment_parties')
   ]);
   if(!current()||state.token!==token||state.db!==db)return;
   if(links.error)throw links.error;if(consents.error)throw consents.error;if(parties.error)throw parties.error;
   state.parties=parties.data||[];
   const activeLinks=new Set((links.data||[]).map(row=>row.athlete_id));
   const activeConsents=(consents.data||[]).filter(row=>activeLinks.has(row.athlete_id));
   const athleteIds=[...new Set(activeConsents.map(row=>row.athlete_id))];
   const writableIds=[...new Set(activeConsents.filter(row=>row.category==='body_measurements'&&row.purpose_key==='professional_entry').map(row=>row.athlete_id))];
   let preferenceRows=[];
   if(writableIds.length){
    const preferences=await db.from('athlete_measurement_preferences').select('athlete_id,enabled_metric_keys').in('athlete_id',writableIds);
    if(preferences.error)throw preferences.error;preferenceRows=preferences.data||[];
   }
   state.professionalWritableAthletes=writableIds.map(athleteId=>{
    const party=state.parties.find(row=>row.party_id===athleteId&&row.party_role==='athlete');
    const preferences=preferenceRows.find(row=>row.athlete_id===athleteId);
    const valid=new Set((root.NexfitAthleteMeasurementCatalog?.METRICS||[]).map(metric=>metric.key));
    const selected=Array.isArray(preferences?.enabled_metric_keys)?preferences.enabled_metric_keys.filter(key=>valid.has(key)):[];
    return {athlete_id:athleteId,display_name:party?.display_name||('Atleta '+shortId(athleteId)),enabled_metric_keys:selected.length?[...new Set(selected)]:(root.NexfitAthleteMeasurementCatalog?.METRICS||[]).map(metric=>metric.key)};
   });
   renderProfessionalEntry();
   if($('professionalAssessmentSummaryAthletes'))$('professionalAssessmentSummaryAthletes').textContent=String(athleteIds.length);
   if(!athleteIds.length){if($('professionalAssessmentSummaryCount'))$('professionalAssessmentSummaryCount').textContent='0';if($('professionalAssessmentList'))$('professionalAssessmentList').innerHTML='<div class="assessment-empty-state"><span class="assessment-empty-icon">♙</span><strong>Nenhuma avaliação compartilhada</strong><p>Atletas aparecerão aqui somente depois de concederem acesso específico.</p></div>';return}
   const assessments=await db.from('athlete_assessments').select('id,athlete_id,category,purpose_key,measured_at,protocol_label,protocol_key,notes').in('athlete_id',athleteIds).order('measured_at',{ascending:false});
   if(!current()||state.token!==token||state.db!==db)return;
   if(assessments.error)throw assessments.error;
   const records=assessments.data||[],ids=records.map(row=>row.id);
   let metrics=[],performanceTests=[];
   if(ids.length){
    const result=await db.from('athlete_assessment_measurements').select('assessment_id,metric_key,value,unit').in('assessment_id',ids);if(result.error)throw result.error;metrics=result.data||[];
    const tests=await db.from('athlete_assessment_performance_tests').select('assessment_id,test_key,exercise_name,result_value,unit,protocol_label').in('assessment_id',ids);if(tests.error)throw tests.error;performanceTests=tests.data||[];
   }
   if(!current()||state.token!==token||state.db!==db)return;
   if($('professionalAssessmentSummaryCount'))$('professionalAssessmentSummaryCount').textContent=String(records.length);
   const photosConsent=activeConsents.some(row=>row.category==='progress_photos'&&row.purpose_key==='progress_tracking');
   let photos=[];
   if(photosConsent){const result=await db.from('athlete_assessment_photos').select('athlete_id,object_path,captured_at,view_position').in('athlete_id',athleteIds);if(!result.error)photos=result.data||[]}
   const photoUrls=[];
   for(const photo of photos.slice(0,20)){
    const signed=await db.storage.from('athlete-progress-photos').createSignedUrl(photo.object_path,300);
    if(signed.data?.signedUrl)photoUrls.push({athlete_id:photo.athlete_id,url:signed.data.signedUrl,captured_at:photo.captured_at,view_position:photo.view_position});
   }
   if(!current()||state.token!==token||state.db!==db)return;
   const host=$('professionalAssessmentList');if(!host)return;
   const grouped=new Map();
   [...new Set([...records.map(row=>row.athlete_id),...photoUrls.map(photo=>photo.athlete_id)])].forEach(athleteId=>grouped.set(athleteId,[]));
   records.forEach(row=>grouped.get(row.athlete_id)?.push(row));
   host.innerHTML=[...grouped.entries()].map(([athleteId,items])=>{
    const body=items.map(row=>{
     const values=metrics.filter(metric=>metric.assessment_id===row.id);
     const tests=performanceTests.filter(test=>test.assessment_id===row.id);
     const testValues=tests.map(test=>'<span class="assessment-history-metric"><strong>'+esc(performanceTestLabel(test.test_key))+(test.exercise_name?' · '+esc(test.exercise_name):'')+'</strong> '+esc(Number(test.result_value).toLocaleString('pt-BR',{maximumFractionDigits:2}))+' '+esc(test.unit)+'</span>').join('');
     const composition=root.NexfitAthleteMeasurementCatalog?.calculateBodyComposition(values);
     const compositionValues=composition?'<span class="assessment-history-metric"><strong>Massa gorda calculada</strong> '+composition.fatMassKg.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' kg</span><span class="assessment-history-metric"><strong>Massa livre de gordura calculada</strong> '+composition.fatFreeMassKg.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' kg</span>':'';
     return '<article class="assessment-history-card"><div class="assessment-history-card-head"><div><strong>'+esc(dateLabel(row.measured_at))+'</strong><small>'+esc(row.protocol_label||PROTOCOL_LABELS[row.protocol_key]||row.category)+'</small></div><span>'+values.length+' medidas · '+tests.length+' testes</span></div><div class="assessment-history-metrics">'+values.map(item=>'<span class="assessment-history-metric"><strong>'+esc(item.metric_key.replaceAll('_',' '))+'</strong> '+esc(Number(item.value).toLocaleString('pt-BR',{maximumFractionDigits:2}))+' '+esc(item.unit)+'</span>').join('')+compositionValues+testValues+'</div></article>';
    }).join('');
    const athletePhotos=photoUrls.filter(photo=>photo.athlete_id===athleteId).map(photo=>'<figure class="assessment-progress-photo-card"><img class="assessment-progress-photo" loading="lazy" alt="Foto de progresso · '+esc(({front:'frente',side:'lado',back:'costas'}[photo.view_position]||'posição não informada'))+'" src="'+esc(photo.url)+'"><figcaption>'+esc(({front:'Frente',side:'Lado',back:'Costas'}[photo.view_position]||'Posição não informada'))+' · '+esc(dateLabel(photo.captured_at))+'</figcaption></figure>').join('');
    const categories=activeConsents.filter(row=>row.athlete_id===athleteId).map(row=>CATEGORIES.find(category=>category.key===row.category)?.label||row.category);
    const partyName=state.parties.find(row=>row.party_id===athleteId&&row.party_role==='athlete')?.display_name||('Atleta '+shortId(athleteId));
    return '<section class="professional-assessment-athlete"><header><strong>'+esc(partyName)+'</strong><small>'+esc([...new Set(categories)].join(' · '))+'</small></header>'+(body||'<p class="muted">Nenhuma avaliação corporal compartilhada.</p>')+(athletePhotos?'<div class="assessment-professional-photos">'+athletePhotos+'</div>':'')+'</section>';
   }).join('');
  }catch(error){message('professionalAssessmentFeedback','Não foi possível carregar as avaliações autorizadas. '+(error.message||''),true)}
 }
 function bind(){
  if(bound)return;bound=true;
  $('saveAthleteAssessment')?.addEventListener('click',saveAssessment);
  $('exportAssessmentReport')?.addEventListener('click',exportAssessmentReport);
  $('openNewAssessment')?.addEventListener('click',()=>{resetAssessmentForm();message('assessmentFormFeedback','');openAssessmentEditor()});
  $('closeAssessmentEditor')?.addEventListener('click',()=>{closeAssessmentEditor();if(!editingAssessmentId)resetAssessmentForm()});
  $('assessmentEditorDialog')?.addEventListener('click',event=>{if(event.target===$('assessmentEditorDialog'))closeAssessmentEditor()});
  $('saveAssessmentMetricSettings')?.addEventListener('click',saveMeasurementPreferences);
  $('professionalAssessmentAthlete')?.addEventListener('change',()=>{state.selectedProfessionalAthleteId=$('professionalAssessmentAthlete')?.value||'';renderProfessionalEntry();message('professionalAssessmentEntryFeedback','')});
  $('applyProfessionalMetricSettings')?.addEventListener('click',applyProfessionalMetricSettings);
  $('saveProfessionalAssessment')?.addEventListener('click',saveProfessionalAssessment);
  $('assessmentWeightForm')?.addEventListener('submit',saveQuickWeight);
  $('athletePerformanceTestForm')?.addEventListener('submit',event=>{event.preventDefault();savePerformanceTestAssessment()});
  $('athletePerformanceTestHistory')?.addEventListener('click',event=>{const remove=event.target.closest?.('[data-delete-performance-assessment]');if(remove)deletePerformanceTestAssessment(remove.getAttribute('data-delete-performance-assessment'))});
  $('assessmentPhotoCompareBefore')?.addEventListener('change',renderPhotoComparison);
  $('assessmentPhotoCompareAfter')?.addEventListener('change',renderPhotoComparison);
  $('assessmentPhotoComparePosition')?.addEventListener('change',renderPhotoComparison);
  $('assessmentPhotoCompareSlider')?.addEventListener('input',updatePhotoComparePosition);
  $('assessmentPhotoCompareSliderMode')?.addEventListener('click',()=>updatePhotoCompareMode('slider'));
  $('assessmentPhotoCompareSideMode')?.addEventListener('click',()=>updatePhotoCompareMode('side'));
  $('assessmentPeriodBefore')?.addEventListener('change',renderAssessmentPeriodComparison);
  $('assessmentPeriodAfter')?.addEventListener('change',renderAssessmentPeriodComparison);
  $('cancelAssessmentEdit')?.addEventListener('click',()=>{resetAssessmentForm();closeAssessmentEditor();message('assessmentFormFeedback','Edição cancelada.')});
  $('athleteAssessmentHistory')?.addEventListener('click',event=>{
   const photoDownload=event.target.closest?.('[data-download-progress-photo]'),photoDelete=event.target.closest?.('[data-delete-progress-photo]');
   if(photoDownload){downloadProgressPhoto(photoDownload.getAttribute('data-download-progress-photo'));return}
   if(photoDelete){deleteProgressPhoto(photoDelete.getAttribute('data-delete-progress-photo'));return}
   const edit=event.target.closest?.('[data-edit-assessment]'),remove=event.target.closest?.('[data-delete-assessment]');
   if(edit)startEditAssessment(edit.getAttribute('data-edit-assessment'));
   else if(remove)deleteAssessment(remove.getAttribute('data-delete-assessment'));
  });
  $('athleteAssessmentForm')?.addEventListener('submit',event=>{event.preventDefault();saveAssessment()});
  $('saveAssessmentConsents')?.addEventListener('click',saveConsents);
  $('assessmentConsentProfessional')?.addEventListener('change',applySelectedConsents);
  ['Front','Side','Back'].forEach(position=>{
   $('assessmentPhoto'+position)?.addEventListener('change',()=>{
    const selected=['Front','Side','Back'].filter(key=>$('assessmentPhoto'+key)?.files?.length).length;
    if($('assessmentPhotosHint'))$('assessmentPhotosHint').textContent=selected?selected+' de 3 posições selecionadas. As imagens serão convertidas para WebP sem EXIF.':'Fotos opcionais; escolha frente, lado e/ou costas.';
   });
  });
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden||!current())return;
   const professional=state.user?.user_metadata?.account_type==='professional';
   const panelVisible=professional?!$('profileProfessionalMeasurements')?.hidden:(!$('profileMeasurements')?.hidden||!$('profileAssessmentPrivacy')?.hidden);
   if(panelVisible)root.NexfitAthleteAssessmentUI?.refresh();
  });
 }
 async function initialize(options){
  const db=options?.db,user=options?.user;if(!db||!user?.id)return;
  if(state.userId!==user.id||state.db!==db){reset();state.db=db;state.user=user;state.userId=user.id;bind()}
  if(state.ready)return;
  state.ready=true;
  const catalog=root.NexfitAthleteMeasurementCatalog;
  state.enabledMetricKeys=(catalog?.METRICS||[]).map(metric=>metric.key);
  if(user.user_metadata?.account_type!=='professional'){
   try{
    const preferences=await db.from('athlete_measurement_preferences').select('enabled_metric_keys').eq('athlete_id',user.id).maybeSingle();
    if(!current())return;
    if(preferences.error)throw preferences.error;
    const valid=new Set((catalog?.METRICS||[]).map(metric=>metric.key));
    if(Array.isArray(preferences.data?.enabled_metric_keys)){
     const selected=preferences.data.enabled_metric_keys.filter(key=>valid.has(key));
     if(selected.length)state.enabledMetricKeys=[...new Set(selected)];
    }
   }catch(error){message('assessmentMetricSettingsFeedback','Não foi possível carregar suas preferências; exibindo todas as medidas. '+(error.message||''),true)}
  }
  initializeMetrics();
  if(user.user_metadata?.account_type==='professional'){setOwnerFormEnabled(false);await loadProfessional()}
  else await loadOwner();
 }
 root.NexfitAthleteAssessmentUI={initialize,reset,refresh:()=>state.user?.user_metadata?.account_type==='professional'?loadProfessional():loadOwner(),getGoalSnapshot:()=>current()&&state.user?.user_metadata?.account_type!=='professional'?{assessments:state.assessments,measurements:state.measurements}:null};
})(typeof window!=='undefined'?window:this);
