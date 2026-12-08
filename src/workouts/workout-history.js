(()=>{if(window.__nexfitWorkoutHistory)return;window.__nexfitWorkoutHistory=true;
const normalizeHumanText=s=>{const text=String(s??'').normalize('NFC').replace(/\s+/gu,' ').trim();if(!text)return '';const acronyms=new Set(['NEXFIT','HIIT','AMRAP','BCAA','TRX','MR','RM','PR','PB','ABC']);let first=true;return text.toLocaleLowerCase('pt-BR').replace(/[\p{L}\p{M}]+/gu,word=>{const upper=word.toLocaleUpperCase('pt-BR');if(acronyms.has(upper))return upper;if(first){first=false;return word.charAt(0).toLocaleUpperCase('pt-BR')+word.slice(1)}return word})};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const client=()=>window.db||db,user=()=>window.currentUser||currentUser;
async function notify(message,title='Não foi possível salvar as alterações',danger=true){const dialog=window.nexfitShowWorkoutDialog;if(typeof dialog==='function')return dialog({title,message,confirmLabel:'Entendi',danger});console.error('[NEXFIT] Diálogo de treino indisponível:',message);return false}
let activeActivity=null,activeSession=null,showGeneration=0;
function velocitySummaryMarkup(log){
 const reps=(Array.isArray(log?.velocity_reps)?log.velocity_reps:[]).filter(row=>row&&Number.isFinite(Number(row.mean_velocity_mps))&&Number(row.mean_velocity_mps)>0).sort((a,b)=>(Number(a.rep_number)||0)-(Number(b.rep_number)||0));
 const means=reps.map(row=>Number(row.mean_velocity_mps)),peaks=reps.map(row=>Number(row.peak_velocity_mps)).filter(value=>Number.isFinite(value)&&value>0);
 if(!means.length)return '';
 const fmt=value=>value.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}),average=means.reduce((sum,value)=>sum+value,0)/means.length,peak=peaks.length?Math.max(...peaks):null,loss=means.length>1?((Math.max(...means)-Math.min(...means))/Math.max(...means))*100:null,source=({manual:'Manual',bluetooth:'Bluetooth',camera:'Câmera'})[log.velocity_source]||'Origem não informada',maxVelocity=Math.max(...means);
 const chart=reps.map((row,index)=>{const velocity=Number(row.mean_velocity_mps),number=Number.isInteger(row.rep_number)&&row.rep_number>0?row.rep_number:index+1,width=Math.max(4,Math.min(100,velocity/maxVelocity*100));return '<div style="display:grid;grid-template-columns:22px minmax(0,1fr) 58px;align-items:center;gap:6px;margin:3px 0" title="Repetição '+number+': '+fmt(velocity)+' m/s"><small style="color:#91a0af;text-align:right">'+number+'</small><span style="display:block;height:7px;background:#263442;border-radius:6px;overflow:hidden"><span style="display:block;width:'+width.toFixed(1)+'%;height:7px;background:#b7f34a;border-radius:6px"></span></span><small style="color:#d5e0ea;text-align:right">'+fmt(velocity)+'</small></div>'}).join('');
 return '<small style="display:block;color:#b7f34a;margin-top:4px">VBT · média '+fmt(average)+' m/s'+(peak!==null?' · pico '+fmt(peak)+' m/s':'')+(loss!==null?' · perda '+fmt(loss)+'%':'')+' · '+source+'</small><div role="img" aria-label="Velocidade média por repetição em metros por segundo" style="max-width:320px;margin:7px 0 2px;padding:7px 9px;background:#18222d;border-radius:8px"><small style="display:block;color:#91a0af;margin-bottom:5px">Velocidade por repetição · m/s</small>'+chart+'</div>';
}
function activityDateLabel(value){const raw=String(value||'');const m=raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+'/'+m[2]+'/'+m[1]:'—'}
function saoPauloDateKey(value){if(!value)return '';if(/^\d{4}-\d{2}-\d{2}$/.test(value))return value;const d=new Date(value);if(Number.isNaN(d.getTime()))return '';const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);const get=k=>parts.find(x=>x.type===k)?.value||'';return get('year')+'-'+get('month')+'-'+get('day')}
function modal(){let m=document.getElementById('workoutHistoryModal');if(m)return m;m=document.createElement('div');m.id='workoutHistoryModal';m.style.cssText='position:fixed;inset:0;z-index:40;background:#05080ddd;display:none;align-items:center;justify-content:center;padding:16px';m.innerHTML='<div style="width:min(760px,100%);max-height:90vh;overflow:auto;background:#1a232e;border:1px solid #354454;border-radius:18px;padding:20px"><header style="display:flex;justify-content:space-between;align-items:center;gap:12px"><div><div style="color:#b7f34a;font-size:11px;letter-spacing:2px">HISTÓRICO DE MUSCULAÇÃO</div><h2 id="whTitle"></h2></div><button class="secondary" id="whClose">Fechar</button></header><div id="whBody"></div><footer style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px"><button class="secondary wh-icon-action" id="whEditTimes" type="button" title="Editar horários" aria-label="Editar horários">⏱</button><button class="secondary wh-icon-action" id="whEdit" title="Editar séries" aria-label="Editar séries"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></button><button class="primary" id="whSave" style="display:none">Salvar alterações</button></footer></div>';document.body.append(m);m.onclick=e=>{if(e.target===m){showGeneration++;m.style.display='none'}};m.querySelector('#whClose').onclick=()=>{showGeneration++;m.style.display='none'};const iconStyle=document.createElement('style');iconStyle.textContent='.wh-icon-action{width:42px;height:42px;padding:10px;display:grid;place-items:center}.wh-icon-action svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';document.head.append(iconStyle);return m}
async function findSession(activity,expectedUserId,expectedDb,isCurrent){
 const dbx=expectedDb,tag=(activity.notes||'').match(/\[NEXFIT_SESSION:([a-f0-9-]+)\]/i);
 if(!dbx||!expectedUserId||!isCurrent())return null;
 if(tag){
  const direct=await dbx.from('training_sessions').select('id,athlete_id,program_id,subworkout_id,started_at,finished_at,session_rpe').eq('id',tag[1]).eq('athlete_id',expectedUserId).maybeSingle();
  if(!isCurrent())return null;
  if(direct.data?.athlete_id===expectedUserId)return direct.data;
 }
 const q=await dbx.from('training_sessions').select('id,athlete_id,program_id,subworkout_id,started_at,finished_at,session_rpe').eq('athlete_id',expectedUserId).eq('status','completed').order('started_at',{ascending:false}).limit(300);
 if(!isCurrent()||q.error||!q.data?.length)return null;
 const sessions=q.data,programIds=[...new Set(sessions.map(x=>x.program_id).filter(Boolean))],subIds=[...new Set(sessions.map(x=>x.subworkout_id).filter(Boolean))];
 const [programs,subs]=await Promise.all([
  programIds.length?dbx.from('training_programs').select('id,title').in('id',programIds):Promise.resolve({data:[],error:null}),
  subIds.length?dbx.from('training_subworkouts').select('id,title').in('id',subIds):Promise.resolve({data:[],error:null})
 ]);
 if(!isCurrent())return null;
 const pMap=new Map((programs.data||[]).map(x=>[x.id,x.title])),sMap=new Map((subs.data||[]).map(x=>[x.id,x.title]));
 const note=(activity.notes||'').replace(/\s*\[NEXFIT_SESSION:[^\]]+\]/,'').toLocaleLowerCase('pt-BR');
 const sameDay=sessions.filter(x=>saoPauloDateKey(x.started_at)===activity.date);
 const candidates=sessions.map(x=>{
  const p=pMap.get(x.program_id)||'',sub=sMap.get(x.subworkout_id)||'';
  const namesMatch=!!p&&!!sub&&note.includes(p.toLocaleLowerCase('pt-BR'))&&note.includes(sub.toLocaleLowerCase('pt-BR'));
  const day=saoPauloDateKey(x.started_at),elapsed=x.finished_at&&x.started_at?Math.max(1,Math.round((Date.parse(x.finished_at)-Date.parse(x.started_at))/60000)):0;
  const score=(day===activity.date?0:10000)+Math.abs(elapsed-Number(activity.duration||0));
  return {session:x,namesMatch,score};
 });
 const named=candidates.filter(x=>x.namesMatch).sort((a,b)=>a.score-b.score);
 if(named.length)return named[0].session;
 const dated=candidates.filter(x=>sameDay.some(s=>s.id===x.session.id)).sort((a,b)=>a.score-b.score);
 return dated[0]?.session||null;
}
function toDateTimeLocal(value){
 const date=new Date(value);if(Number.isNaN(date.getTime()))return '';
 const local=new Date(date.getTime()-date.getTimezoneOffset()*60000);
 return local.toISOString().slice(0,16);
}
function localDateKey(value){
 const date=new Date(value);if(Number.isNaN(date.getTime()))return '';
 return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
}
async function showTimeEditor(id){
 const userId=user()?.id,dbx=client(),activity=(typeof activities!=='undefined'?activities:[]).find(x=>String(x.id)===String(id)),session=activeSession,generation=++showGeneration;
 const isCurrent=()=>!!userId&&!!dbx&&user()?.id===userId&&showGeneration===generation&&activeSession?.id===session?.id;
 if(!isCurrent()||!activity||!session?.id)return;
 const m=modal();m.style.display='flex';m.querySelector('#whTitle').textContent='Ajustar horários do treino';
 m.querySelector('#whEdit').style.display='none';m.querySelector('#whEditTimes').style.display='none';m.querySelector('#whSave').style.display='none';
 m.querySelector('#whBody').innerHTML='<p style="color:#91a0af">Ajuste o início e o término reais. A duração do histórico será recalculada automaticamente.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><label style="display:grid;gap:6px;color:#91a0af;font-size:12px">Início<input id="whStartedAt" type="datetime-local" value="'+toDateTimeLocal(session.started_at)+'" style="width:100%;background:#111922;border:1px solid #354454;border-radius:10px;padding:11px;color:#f4f7fa"></label><label style="display:grid;gap:6px;color:#91a0af;font-size:12px">Término<input id="whFinishedAt" type="datetime-local" value="'+toDateTimeLocal(session.finished_at)+'" style="width:100%;background:#111922;border:1px solid #354454;border-radius:10px;padding:11px;color:#f4f7fa"></label></div><p id="whTimePreview" style="color:#b7f34a;font-size:13px;margin-top:12px"></p>';
 m.querySelector('#whSave').style.display='inline-block';m.querySelector('#whSave').textContent='Salvar horários';
 const startInput=m.querySelector('#whStartedAt'),endInput=m.querySelector('#whFinishedAt'),preview=m.querySelector('#whTimePreview'),save=m.querySelector('#whSave');
 const updatePreview=()=>{const start=new Date(startInput.value),end=new Date(endInput.value),seconds=Math.round((end-start)/1000);preview.textContent=Number.isFinite(seconds)&&seconds>0?'Nova duração: '+Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'min':'Informe um intervalo válido, com término após o início.'};
 startInput.addEventListener('input',updatePreview);endInput.addEventListener('input',updatePreview);updatePreview();
 const oldSave=save,button=oldSave.cloneNode(true);oldSave.replaceWith(button);
 button.addEventListener('click',async()=>{
  if(!isCurrent()||button.hasAttribute('disabled'))return;
  const start=new Date(startInput.value),end=new Date(endInput.value),seconds=Math.round((end-start)/1000);
  if(!Number.isFinite(seconds)||seconds<60||seconds>86400){await notify('Informe horários válidos. A duração deve ser de pelo menos 1 minuto e no máximo 24 horas.','Horários inválidos',false);return}
  button.setAttribute('disabled','');
  const original={started_at:session.started_at,finished_at:session.finished_at};
  const startedAt=start.toISOString(),finishedAt=end.toISOString(),date=localDateKey(finishedAt),duration=Math.max(1,Math.round(seconds/60));
  try{
   const sessionResult=await dbx.from('training_sessions').update({started_at:startedAt,finished_at:finishedAt,status:'completed'}).eq('id',session.id).eq('athlete_id',userId).select('id,athlete_id,started_at,finished_at').maybeSingle();
   if(!isCurrent()){if(sessionResult.data?.id===session.id&&sessionResult.data?.athlete_id===userId)await dbx.from('training_sessions').update(original).eq('id',session.id).eq('athlete_id',userId);return}
   if(sessionResult.error||!sessionResult.data||sessionResult.data.id!==session.id||sessionResult.data.athlete_id!==userId){await notify(sessionResult.error?.message||'Não foi possível confirmar a sessão do treino. Nenhuma alteração no histórico foi feita.');return}
   const activityResult=await dbx.from('activities').update({activity_date:date,duration_minutes:duration}).eq('id',activity.id).eq('user_id',userId).select('id').maybeSingle();
   if(!isCurrent())return;
   if(activityResult.error||!activityResult.data){
    const rollback=await dbx.from('training_sessions').update(original).eq('id',session.id).eq('athlete_id',userId);
    if(!isCurrent())return;
    await notify((activityResult.error?.message||'A atividade não foi localizada.')+(rollback.error?' A restauração dos horários originais também falhou; confira o histórico antes de editar novamente.':' Os horários originais da sessão foram restaurados.'));
    return;
   }
   const index=(typeof activities!=='undefined'?activities:[]).findIndex(item=>String(item.id)===String(activity.id));
   if(index>=0)activities[index]={...activities[index],date,duration};
   if(isCurrent())await show(id,false);
  }finally{button.removeAttribute('disabled')}
 });
}
async function show(id,editing=false){
 const userId=user()?.id,dbx=client(),generation=++showGeneration;
 const isCurrent=()=>!!userId&&!!dbx&&user()?.id===userId&&showGeneration===generation;
 if(!isCurrent())return;
 const cachedActivity=(typeof activities!=='undefined'?activities:[]).find(x=>String(x.id)===String(id));
 const lookup=cachedActivity?null:await dbx.from('activities').select('id,user_id,sport,activity_date,duration_minutes,distance_km,notes,created_at').eq('id',String(id)).eq('user_id',userId).maybeSingle();
 if(!isCurrent())return;
 if(lookup&&(lookup.error||!lookup.data))return;
 const activity=cachedActivity||lookup.data;
 if(!isCurrent()||String(activity.user_id||userId)!==String(userId))return;
 const normalizedActivity={...activity,date:activity.date||activity.activity_date,duration:activity.duration??activity.duration_minutes};
 activeActivity=normalizedActivity;activeSession=null;
 const m=modal();m.style.display='flex';m.querySelector('#whTitle').textContent='Carregando…';m.querySelector('#whBody').textContent='Buscando séries e cargas.';m.querySelector('#whEdit').style.display='none';m.querySelector('#whEditTimes').style.display='none';m.querySelector('#whSave').style.display='none';
 const session=await findSession(activity,userId,dbx,isCurrent);
 if(!isCurrent())return;
 activeSession=session;
 if(!session){m.querySelector('#whTitle').textContent='Detalhes do treino';m.querySelector('#whBody').innerHTML='<p>Não encontrei uma sessão vinculada a esta atividade.</p>';return}
 const [p,s,ex,logs]=await Promise.all([
  dbx.from('training_programs').select('title').eq('id',session.program_id),
  dbx.from('training_subworkouts').select('title').eq('id',session.subworkout_id),
  dbx.from('training_exercises').select('id,name,sets,rest_seconds,position').eq('subworkout_id',session.subworkout_id).order('position'),
  dbx.from('training_set_logs').select('exercise_id,set_number,reps_completed,load_kg,duration_seconds,rpe,rir,velocity_reps,velocity_source').eq('session_id',session.id)
 ]);
 if(!isCurrent())return;
 if(ex.error||logs.error){m.querySelector('#whBody').textContent=(ex.error||logs.error).message;return}
 m.querySelector('#whTitle').textContent=(s.data?.[0]?.title||'Treino')+' · '+(p.data?.[0]?.title||'Programa');
 const logBySet=new Map((logs.data||[]).map(log=>[String(log.exercise_id)+'_'+Number(log.set_number),log]));
 const entries=[];const groups=(ex.data||[]).map(e=>{const rows=(e.sets||[]).map((plan,i)=>{const no=i+1,log=logBySet.get(String(e.id)+'_'+no)||null,key=e.id+'_'+no,entry={exercise:e,plan,index:i,log,key};entries.push(entry);
 const timed=plan.mode&&plan.mode!=='reps';
 if(editing)return '<div style="display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center;padding:10px 0;border-top:1px solid #354454"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-wh-done="'+key+'" '+(log?'checked':'')+'> Executada</label>'+(timed?'<input type="number" min="1" max="86400" data-wh-duration="'+key+'" value="'+(log?.duration_seconds??'')+'" placeholder="Tempo realizado (segundos)">':'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input type="number" min="1" data-wh-reps="'+key+'" value="'+(log?.reps_completed??'')+'" placeholder="Repetições"><input type="number" min="0" step="0.25" data-wh-load="'+key+'" value="'+(log?.load_kg??'')+'" placeholder="Carga kg"></div>')+'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;grid-column:1/-1"><select data-wh-effort-type="'+key+'"><option value="none" '+(!log?.rpe&&!log?.rir?'selected':'')+'>Sem RPE/RIR</option><option value="rpe" '+(log?.rpe!=null?'selected':'')+'>RPE</option><option value="rir" '+(log?.rir!=null?'selected':'')+'>RIR</option></select><input type="number" min="0" max="10" step="0.5" data-wh-effort-value="'+key+'" value="'+(log?.rpe??log?.rir??'')+'" placeholder="Valor 0–10"></div>'+'<small style="grid-column:1/-1;color:#91a0af">Série '+no+' · previsto '+(timed?(plan.mode==='countdown'?Math.floor((plan.target_seconds||0)/60)+':'+String((plan.target_seconds||0)%60).padStart(2,'0')+' alvo':'Cronômetro livre'):(plan.reps==='MR'?'MR':plan.reps+' reps')+(plan.load_kg!=null?' · '+plan.load_kg+' kg':''))+'</small></div>';
 if(!editing)return '<tr><td><strong>'+esc(normalizeHumanText(e.name))+'</strong><small style="display:block;color:#91a0af">Série '+no+' · '+(log?'Executada':'Não executada')+(log?.rpe!=null?' · RPE '+log.rpe:log?.rir!=null?' · RIR '+log.rir:'')+'</small>'+velocitySummaryMarkup(log)+'</td><td>'+(log?(timed?((Math.floor((Number(log.duration_seconds)||0)/60))+':'+String((Number(log.duration_seconds)||0)%60).padStart(2,'0')):(log.reps_completed??'—')):'—')+'</td><td>'+(log&&!timed&&log.load_kg!=null?Number(log.load_kg).toLocaleString('pt-BR')+' kg':'—')+'</td></tr>';return '<div style="padding:10px 0;border-top:1px solid #354454"><strong>Série '+no+'</strong> · '+(log?'<span style="color:#b7f34a">Executada</span>':'<span style="color:#91a0af">Não executada</span>')+'<div style="color:#91a0af">Previsto: '+(timed?(plan.mode==='countdown'?plan.target_seconds+' s':'Cronômetro livre'):(plan.reps==='MR'?'MR':plan.reps+' reps')+(plan.load_kg!=null?' · '+plan.load_kg+' kg':''))+' · descanso '+(e.rest_seconds||0)+' s</div>'+(log?'<div>Realizado: '+(timed?((Math.floor((Number(log.duration_seconds)||0)/60))+':'+String((Number(log.duration_seconds)||0)%60).padStart(2,'0')):(log.reps_completed??'—')+' reps'+(log.load_kg!=null?' · '+log.load_kg+' kg':''))+(log.rpe!=null?' · RPE '+log.rpe:log.rir!=null?' · RIR '+log.rir:'')+'</div>'+velocitySummaryMarkup(log):'')+'</div>'}).join('');return '<section style="margin:14px 0;padding:14px;background:#202b37;border:1px solid #354454;border-radius:12px"><h3>'+esc(normalizeHumanText(e.name))+'</h3>'+(editing?'':'<button type="button" data-wh-previous-load="'+esc(e.id)+'" style="margin:8px 6px 8px 0;padding:7px 10px">Comparar com treino anterior</button><div data-wh-previous-result="'+esc(e.id)+'" hidden style="margin:8px 0;padding:12px;border:1px solid #354454;border-radius:10px"></div><button type="button" data-vbt-profile="'+esc(e.id)+'" style="margin:8px 0;padding:7px 10px">Perfil carga–velocidade</button><div data-vbt-profile-result="'+esc(e.id)+'" hidden style="margin:8px 0;padding:12px;border:1px solid #354454;border-radius:10px"></div>')+(editing?rows:'<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;text-align:left;font-size:13px"><thead><tr><th style="padding:9px 6px;color:#b7f34a">Exercício</th><th style="padding:9px 6px;color:#b7f34a">Repetições</th><th style="padding:9px 6px;color:#b7f34a">Carga</th></tr></thead><tbody>'+rows+'</tbody></table></div>')+'</section>'}).join('');

  const historySummary=window.NexfitWorkoutHistorySummary?.buildWorkoutHistorySummary(ex.data||[],logs.data||[]);
  const historySummaryMarkup=historySummary?'<div><strong style="display:block;margin:10px 0 6px">Resumo da sessão</strong><section aria-label="Resumo da sessão" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px;margin:12px 0"><div style="padding:11px;background:#202b37;border:1px solid #354454;border-radius:10px"><small style="display:block;color:#91a0af">Exercícios</small><strong>'+historySummary.exerciseCount+'</strong></div><div style="padding:11px;background:#202b37;border:1px solid #354454;border-radius:10px"><small style="display:block;color:#91a0af">Séries executadas</small><strong>'+historySummary.completedSetCount+' / '+historySummary.plannedSetCount+'</strong></div><div style="padding:11px;background:#202b37;border:1px solid #354454;border-radius:10px"><small style="display:block;color:#91a0af">Conclusão do treino</small><strong>'+historySummary.completionPercent+'%</strong><div role="progressbar" aria-label="Conclusão do treino" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+historySummary.completionPercent+'" style="height:6px;background:#354454;border-radius:8px;overflow:hidden;margin-top:8px"><span style="display:block;width:'+historySummary.completionPercent+'%;height:100%;background:#b7f34a;border-radius:8px"></span></div></div>'+(historySummary.volumeSetCount?'<div style="padding:11px;background:#202b37;border:1px solid #354454;border-radius:10px"><small style="display:block;color:#91a0af">Volume registrado</small><strong>'+historySummary.volumeKg.toLocaleString('pt-BR',{maximumFractionDigits:2})+' kg</strong><small style="display:block;color:#91a0af">Carga × repetições</small></div>':'')+(historySummary.timedSetCount?'<div style="padding:11px;background:#202b37;border:1px solid #354454;border-radius:10px"><small style="display:block;color:#91a0af">Séries por tempo</small><strong>'+historySummary.timedSetCount+'</strong></div>':'')+'</section></div>':'';
  const sessionDurationSeconds=(Date.parse(session.finished_at)-Date.parse(session.started_at))/1000,sessionLoadCore=window.NexfitSessionLoadCore;
  const sessionRpeLoadMarkup=current=>{let load=null;if(sessionLoadCore){try{load=sessionLoadCore.calculateSessionLoad({rpe:current.session_rpe,durationSeconds:sessionDurationSeconds}).load}catch{}}return load!==null?'<p style="margin:10px 0 0;color:#b7f34a;font-size:13px"><strong>Carga interna estimada: '+Number(load).toLocaleString('pt-BR',{maximumFractionDigits:1})+' UA</strong><small style="display:block;color:#91a0af">sRPE × duração registrada da sessão · unidade arbitrária, não medida por sensor</small></p>':''};
  m.querySelector('#whBody').innerHTML='<p style="color:#91a0af">'+esc(activityDateLabel(activity.date))+' · '+activity.duration+' min</p>'+historySummaryMarkup+'<div id="whSessionLoad">'+sessionRpeLoadMarkup(session)+'</div>'+(!editing?'<section style="margin:12px 0;padding:12px;background:#202b37;border:1px solid #354454;border-radius:12px"><strong>Esforço geral da sessão (sRPE)</strong><p style="font-size:12px;color:#91a0af;margin:4px 0 10px">Nota opcional de 1 a 10 · diferente do RPE de cada série</p><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><select id="whSessionRpe" aria-label="Esforço geral da sessão" style="background:#111922;color:#f4f7fa;border:1px solid #354454;border-radius:9px;padding:9px"><option value="">Sem registro</option>'+Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'" '+(Number(session.session_rpe)===(i+1)?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select>'+(session.athlete_id===userId?'<button type="button" id="whSaveSessionRpe" class="secondary">Salvar sRPE</button>':'')+'<span id="whSessionRpeStatus" role="status" style="font-size:12px;color:#91a0af"></span></div></section>':'')+groups;
  const rpeSave=m.querySelector('#whSaveSessionRpe');if(rpeSave)rpeSave.addEventListener('click',async()=>{const setRpeSaveDisabled=disabled=>{const button=m.querySelector('#whSaveSessionRpe');if(button)button.disabled=disabled};if(!isCurrent()||rpeSave.disabled)return;const value=m.querySelector('#whSessionRpe').value;setRpeSaveDisabled(true);const update=await dbx.from('training_sessions').update({session_rpe:value===''?null:Number(value)}).eq('id',session.id).eq('athlete_id',userId).select('id,session_rpe').maybeSingle();if(!isCurrent())return;setRpeSaveDisabled(false);if(update.error||!update.data?.id){m.querySelector('#whSessionRpeStatus').textContent='Não foi possível salvar a nota.';return}activeSession={...activeSession,session_rpe:update.data.session_rpe};const loadHost=m.querySelector('#whSessionLoad');if(loadHost)loadHost.innerHTML=sessionRpeLoadMarkup(activeSession);m.querySelector('#whSessionRpeStatus').textContent='Nota salva.';});
  m.querySelectorAll('[data-wh-previous-load]').forEach(button=>button.addEventListener('click',async()=>{
   if(!isCurrent()||button.disabled)return;
   const exerciseId=button.dataset.whPreviousLoad,exercise=(ex.data||[]).find(row=>String(row.id)===String(exerciseId));
   const resultBox=Array.from(m.querySelectorAll('[data-wh-previous-result]')).find(node=>node.dataset.whPreviousResult===exerciseId);
   if(!exercise||!resultBox)return;
   const setButtonState=(disabled,label)=>{const currentButton=Array.from(m.querySelectorAll('[data-wh-previous-load]')).find(node=>node.dataset.whPreviousLoad===exerciseId);if(currentButton){currentButton.disabled=disabled;currentButton.textContent=label}};
   setButtonState(true,'Buscando sessão anterior…');resultBox.hidden=false;resultBox.textContent='Consultando seu último treino concluído deste mesmo exercício…';
   try{
    const priorSession=await dbx.from('training_sessions').select('id,started_at').eq('athlete_id',userId).eq('subworkout_id',session.subworkout_id).eq('status','completed').lt('started_at',session.started_at).order('started_at',{ascending:false}).limit(1).maybeSingle();
    if(!isCurrent())return;
    if(priorSession.error){resultBox.textContent='Não foi possível consultar o treino anterior: '+priorSession.error.message;return}
    if(!priorSession.data?.id){resultBox.textContent='Ainda não existe uma sessão concluída anterior deste mesmo treino.';return}
    const priorLogs=await dbx.from('training_set_logs').select('exercise_id,set_number,reps_completed,load_kg,duration_seconds').eq('session_id',priorSession.data.id).eq('exercise_id',exerciseId);
    if(!isCurrent())return;
    if(priorLogs.error){resultBox.textContent='Não foi possível consultar as séries anteriores: '+priorLogs.error.message;return}
    const core=window.NexfitWorkoutHistoryPreviousLoads;
    if(!core){resultBox.textContent='O comparador de cargas está indisponível nesta versão.';return}
    const rows=core.buildPreviousLoadRows(exercise,priorLogs.data||[],logs.data||[]);
    const fmt=log=>{if(!log)return '—';if(Number(log.duration_seconds)>0)return Math.floor(Number(log.duration_seconds)/60)+'m '+String(Number(log.duration_seconds)%60).padStart(2,'0')+'s';const reps=log.reps_completed==null?'—':Number(log.reps_completed)+' reps';return reps+(log.load_kg==null?'':' · '+Number(log.load_kg).toLocaleString('pt-BR')+' kg')};
    const delta=value=>value===null?'—':(value>0?'+':'')+Number(value).toLocaleString('pt-BR',{maximumFractionDigits:2})+' kg';
    resultBox.innerHTML='<strong>Última sessão · '+new Date(priorSession.data.started_at).toLocaleDateString('pt-BR')+'</strong><div style="overflow-x:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;font-size:12px;text-align:left"><thead><tr><th style="padding:7px;color:#b7f34a">Série</th><th style="padding:7px;color:#b7f34a">Anterior</th><th style="padding:7px;color:#b7f34a">Atual</th><th style="padding:7px;color:#b7f34a">Diferença</th></tr></thead><tbody>'+rows.map(row=>'<tr><td style="padding:7px;border-top:1px solid #354454">'+row.setNumber+'</td><td style="padding:7px;border-top:1px solid #354454">'+esc(fmt(row.previous))+'</td><td style="padding:7px;border-top:1px solid #354454">'+esc(fmt(row.current))+'</td><td style="padding:7px;border-top:1px solid #354454">'+esc(delta(row.deltaKg))+'</td></tr>').join('')+'</tbody></table></div><small style="display:block;color:#91a0af;margin-top:7px">Comparação com a sessão concluída anterior do mesmo treino. Diferença de carga só aparece quando os dois registros possuem carga válida.</small>';
   }catch(error){if(isCurrent())resultBox.textContent='Não foi possível comparar as sessões: '+String(error?.message||error)}
   finally{if(isCurrent())setButtonState(false,'Atualizar comparação')}
  }));
  m.querySelectorAll('[data-vbt-profile]').forEach(button=>button.addEventListener('click',async()=>{
   if(!isCurrent()||button.disabled)return;
   const exerciseId=button.dataset.vbtProfile,resultBox=m.querySelector('[data-vbt-profile-result="'+exerciseId+'"]');
   if(!resultBox)return;
   const setProfileButtonState=(disabled,label)=>{const currentButton=m.querySelector('[data-vbt-profile="'+exerciseId+'"]');if(currentButton){currentButton.disabled=disabled;currentButton.textContent=label}};
   setProfileButtonState(true,'Calculando perfil…');resultBox.hidden=false;resultBox.textContent='Buscando séries com velocidade registrada…';
   try{
    const query=await dbx.from('training_set_logs').select('load_kg,velocity_reps,velocity_source').eq('exercise_id',exerciseId).not('velocity_reps','is',null).not('load_kg','is',null);
    if(!isCurrent())return;
    if(query.error){resultBox.textContent='Não foi possível carregar o histórico: '+query.error.message;return}
    const observations=[],sources=new Set();
    for(const log of query.data||[]){
     const load=Number(log.load_kg);if(!Number.isFinite(load)||load<=0||!Array.isArray(log.velocity_reps))continue;
     if(log.velocity_source)sources.add(({manual:'Manual',bluetooth:'Bluetooth',camera:'Câmera'})[log.velocity_source]||'Outra origem');
     for(const rep of log.velocity_reps){const velocity=Number(rep?.mean_velocity_mps);if(Number.isFinite(velocity)&&velocity>0)observations.push({load_kg:load,mean_velocity_mps:velocity})}
    }
    const core=window.NexfitVbtCore;
    if(!core){resultBox.textContent='O módulo de cálculo do perfil está indisponível nesta versão.';return}
    if(!observations.length){resultBox.textContent='Ainda não há séries com velocidade registrada para este exercício.';return}
    const profile=core.fitLoadVelocityProfile(observations);
    if(!profile.available){
     resultBox.textContent=profile.reason==='insufficient_loads'?'Registre velocidades em pelo menos 3 cargas distintas. Níveis encontrados: '+profile.load_levels+'.':profile.reason==='non_decreasing'?'A velocidade não diminuiu conforme a carga aumentou. O perfil não é confiável para estimativas.':'O ajuste do perfil está fraco (R² '+Number(profile.r_squared||0).toLocaleString('pt-BR',{maximumFractionDigits:3})+'). Não use este perfil para estimar cargas.';
     return;
    }
    const fmt=value=>Number(value).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:2});
    resultBox.innerHTML='<strong>Perfil calculado · R² '+fmt(profile.r_squared)+'</strong><p style="font-size:12px;color:#91a0af;margin:5px 0">Base: '+observations.length+' repetições · '+profile.load_levels+' cargas distintas · origem: '+[...sources].join(', ')+'</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:7px;margin:10px 0">'+profile.points.map(point=>'<div style="padding:8px;background:#18222d;border-radius:8px"><strong>'+fmt(point.load_kg)+' kg</strong><small style="display:block;color:#91a0af">'+fmt(point.mean_velocity_mps)+' m/s</small></div>').join('')+'</div><label style="display:block;font-size:12px">Velocidade-alvo (m/s)<input type="text" inputmode="decimal" maxlength="8" min="'+profile.min_velocity_mps+'" max="'+profile.max_velocity_mps+'" data-vbt-target style="width:100%;box-sizing:border-box;margin-top:5px" placeholder="'+fmt(profile.min_velocity_mps)+' a '+fmt(profile.max_velocity_mps)+'"></label><button type="button" data-vbt-estimate style="margin-top:8px;padding:8px 12px">Estimar carga</button><p data-vbt-estimate-result role="status" style="font-size:13px;margin:8px 0 0">A estimativa só funciona dentro da faixa de velocidades medida.</p>';
    const target=resultBox.querySelector('[data-vbt-target]'),estimate=resultBox.querySelector('[data-vbt-estimate]'),output=resultBox.querySelector('[data-vbt-estimate-result]');
    estimate.onclick=()=>{const value=Number(String(target.value).replace(',','.'));if(!target.value.trim()||!Number.isFinite(value)){output.textContent='Informe uma velocidade-alvo válida.';return}const load=core.estimateLoadAtVelocity(profile,value);output.textContent=load===null?'Velocidade fora da faixa medida. Não será feita extrapolação.':'Carga estimada: '+fmt(load)+' kg. Use como referência do modelo, não como prescrição automática.'};
   }catch(error){if(isCurrent())resultBox.textContent='Não foi possível calcular o perfil: '+String(error?.message||error)}
   finally{if(isCurrent())setProfileButtonState(false,'Atualizar perfil carga–velocidade')}
  }));
 m.querySelector('#whEdit').style.display=editing?'none':'inline-block';m.querySelector('#whEditTimes').style.display=editing?'none':'inline-grid';m.querySelector('#whSave').style.display=editing?'inline-block':'none';m.querySelector('#whEdit').onclick=()=>{if(isCurrent())show(id,true)};m.querySelector('#whEditTimes').style.display=editing?'none':'inline-grid';m.querySelector('#whEditTimes').onclick=()=>{if(isCurrent())showTimeEditor(id)};
 const previousSaveButton=m.querySelector('#whSave');
 const saveButton=previousSaveButton.cloneNode(true);
 previousSaveButton.replaceWith(saveButton);
 saveButton.addEventListener('click',async()=>{
  if(!isCurrent()||activeActivity?.id!==activity.id||activeSession?.id!==session.id||saveButton.disabled)return;
  saveButton.setAttribute('disabled','');
  try{
   for(const x of entries){
    if(!isCurrent()||activeSession?.id!==session.id)return;
    const done=m.querySelector('[data-wh-done="'+x.key+'"]')?.checked;
    if(done===undefined){await notify('O formulário de edição não está mais disponível.');return}
    if(done){
     const timed=x.plan.mode&&x.plan.mode!=='reps';let vals;
     const effortType=m.querySelector('[data-wh-effort-type="'+x.key+'"]').value,effortRaw=m.querySelector('[data-wh-effort-value="'+x.key+'"]').value.trim(),effort=effortRaw===''?null:Number(effortRaw);if(effortType!=='none'&&(effort===null||!Number.isFinite(effort)||effort<(effortType==='rir'?0:1)||effort>10||Math.round(effort*2)!==effort*2)){await notify('Informe RPE entre 1 e 10 ou RIR entre 0 e 10, em passos de 0,5.','RPE/RIR inválido',false);return}const effortValues={rpe:effortType==='rpe'?effort:null,rir:effortType==='rir'?effort:null};
     if(timed){const duration=Number(m.querySelector('[data-wh-duration="'+x.key+'"]').value);if(!Number.isInteger(duration)||duration<1||duration>86400){await notify('Informe o tempo realizado entre 1 segundo e 24 horas.','Tempo inválido',false);return}vals={reps_completed:0,load_kg:null,duration_seconds:duration,...effortValues}}
     else{const reps=Number(m.querySelector('[data-wh-reps="'+x.key+'"]').value),raw=m.querySelector('[data-wh-load="'+x.key+'"]').value;if(!Number.isFinite(reps)||reps<1){await notify('Informe as repetições para toda série marcada como executada.','Repetições inválidas',false);return}const load=raw===''?null:Number(raw);if(load!==null&&(!Number.isFinite(load)||load<0)){await notify('Informe uma carga válida.','Carga inválida',false);return}vals={reps_completed:reps,load_kg:load,duration_seconds:null,...effortValues}}
     const result=x.log?await dbx.from('training_set_logs').update(vals).eq('session_id',session.id).eq('exercise_id',x.exercise.id).eq('set_number',x.index+1):await dbx.from('training_set_logs').insert({session_id:session.id,exercise_id:x.exercise.id,set_number:x.index+1,...vals});
     if(!isCurrent())return;
     if(result.error){await notify(result.error.message,'Não foi possível salvar a série');return}
    }else if(x.log){
     const result=await dbx.from('training_set_logs').delete().eq('session_id',session.id).eq('exercise_id',x.exercise.id).eq('set_number',x.index+1);
     if(!isCurrent())return;
     if(result.error){await notify(result.error.message,'Não foi possível salvar a série');return}
    }
   }
   if(isCurrent())await show(id,false);
  }finally{if(isCurrent())saveButton.removeAttribute('disabled')}
 });
}
window.resetWorkoutHistoryUserState=function(){
 showGeneration++;activeActivity=null;activeSession=null;
 const m=document.getElementById('workoutHistoryModal');if(m){m.style.display='none';m.querySelector('#whTitle').textContent='';m.querySelector('#whBody').replaceChildren();m.querySelector('#whEdit').style.display='none';m.querySelector('#whEditTimes').style.display='none';m.querySelector('#whSave').style.display='none'}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-view-workout]');if(b){e.preventDefault();show(b.dataset.viewWorkout,false)}});
})();