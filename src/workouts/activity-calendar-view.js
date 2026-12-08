/* NEXFIT | Calendar of completed athlete activities. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitActivityCalendarView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const pad=value=>String(value).padStart(2,'0');
 const parseMonth=value=>{
  const match=/^(\d{4})-(\d{2})$/.exec(String(value||''));
  if(!match)return null;
  const year=Number(match[1]),month=Number(match[2]);
  return month>=1&&month<=12?{year,month}:null;
 };
 const dateKey=(year,month,day)=>String(year).padStart(4,'0')+'-'+pad(month)+'-'+pad(day);
 const shiftMonth=(value,delta)=>{
  const parsed=parseMonth(value);if(!parsed)return null;
  const date=new Date(Date.UTC(parsed.year,parsed.month-1+Number(delta||0),1));
  return dateKey(date.getUTCFullYear(),date.getUTCMonth()+1,1).slice(0,7);
 };
 const monthBounds=value=>{
  const parsed=parseMonth(value);if(!parsed)return null;
  const last=new Date(Date.UTC(parsed.year,parsed.month,0)).getUTCDate();
  return {start:dateKey(parsed.year,parsed.month,1),end:dateKey(parsed.year,parsed.month,last),days:last};
 };
 const sportIcon=value=>{
  const sport=String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
  if(sport.includes('natacao'))return '🏊';
  if(sport.includes('musculacao')||sport.includes('forca'))return '🏋️';
  if(sport.includes('corrida')||sport.includes('run'))return '🏃';
  if(sport.includes('pedal')||sport.includes('ciclismo')||sport.includes('bike'))return '🚴';
  if(sport.includes('caminhada')||sport.includes('walk'))return '🚶';
  if(sport.includes('futebol'))return '⚽';
  if(sport.includes('basquete'))return '🏀';
  if(sport.includes('volei'))return '🏐';
  if(sport.includes('tenis'))return '🎾';
  if(sport.includes('boxe')||sport.includes('luta')||sport.includes('artes marciais'))return '🥊';
  if(sport.includes('yoga')||sport.includes('pilates')||sport.includes('alongamento'))return '🧘';
  if(sport.includes('funcional')||sport.includes('cross'))return '⚡';
  return '🏅';
 };
 const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const isValidDate=value=>{
  const date=String(value||'').slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
  const timestamp=Date.parse(date+'T00:00:00.000Z');
  return Number.isFinite(timestamp)&&new Date(timestamp).toISOString().slice(0,10)===date;
 };
 const groupActivities=activities=>{
  const grouped=new Map();
  for(const activity of Array.isArray(activities)?activities:[]){
   const date=String(activity?.activity_date||'').slice(0,10);
   if(!isValidDate(date))continue;
   if(!grouped.has(date))grouped.set(date,[]);
   grouped.get(date).push(activity);
  }
  return grouped;
 };
 const formatMonth=value=>{
  const parsed=parseMonth(value);if(!parsed)return '';
  return new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(parsed.year,parsed.month-1,1)));
 };
 const formatDate=value=>{
  const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value||''));
  return match?match[3]+'/'+match[2]+'/'+match[1]:'';
 };
 const formatAccessibleDate=value=>{
  if(!isValidDate(value))return '';
  const [year,month,day]=String(value).slice(0,10).split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR',{dateStyle:'full',timeZone:'UTC'}).format(new Date(Date.UTC(year,month-1,day)));
 };
 const renderActivityCalendarMarkup=({month,activities=[],selectedDate='',notice=''}={})=>{
  const bounds=monthBounds(month);if(!bounds)throw new TypeError('Mês inválido.');
  const grouped=groupActivities(activities),first=new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5,7))-1,1));
  const offset=(first.getUTCDay()+6)%7,cellCount=Math.ceil((offset+bounds.days)/7)*7;
  const headers=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
  const cells=Array.from({length:cellCount},(_,index)=>{
   const day=index-offset+1;
   if(day<1||day>bounds.days)return '<span class="activity-calendar-day outside" aria-hidden="true"></span>';
   const date=dateKey(Number(month.slice(0,4)),Number(month.slice(5,7)),day),rows=grouped.get(date)||[],multi=rows.length>1,icon=multi?'N':rows.length?sportIcon(rows[0].sport):'';
   const accessibleDate=formatAccessibleDate(date),activityLabel=rows.length?', '+rows.length+' atividade(s)':'';
   return '<button type="button" class="activity-calendar-day'+(rows.length?' has-activity':'')+(date===selectedDate?' selected':'')+'" data-calendar-date="'+date+'" aria-label="'+escape(accessibleDate+activityLabel)+'" aria-pressed="'+(date===selectedDate?'true':'false')+'"><span class="activity-calendar-number">'+day+'</span>'+(rows.length?(multi?'<img class="activity-calendar-marker nexfit" src="./assets/nexfit-pwa.svg" alt="NEXFIT">':'<span class="activity-calendar-marker" aria-hidden="true">'+escape(icon)+'</span>'):'')+'</button>';
  }).join('');
  const selected=grouped.get(selectedDate)||[];
  const details=selectedDate?'<section class="activity-calendar-details"><header><div><span class="eyebrow">HISTÓRICO DO DIA</span><h3>'+escape(formatDate(selectedDate))+'</h3></div><span>'+selected.length+' atividade(s)</span></header>'+(selected.length?selected.map(activity=>{
   const sport=String(activity.sport||'Atividade'),sportKey=sport.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR'),duration=Number(activity.duration_minutes),distance=Number(activity.distance_km),strength=/musculacao|forca/.test(sportKey);
   const summary=[Number.isFinite(duration)&&duration>0?duration+' min':'',Number.isFinite(distance)&&distance>0?distance.toLocaleString('pt-BR',{maximumFractionDigits:2})+' km':''].filter(Boolean).join(' · ');
   const notes=String(activity.notes||'').replace(/\s*\[NEXFIT_(?:SESSION|DURATION_SECONDS):[^\]]+\]/gi,'').trim();
   return '<article class="activity-calendar-entry"><span class="activity-calendar-entry-icon">'+escape(sportIcon(sport))+'</span><div><strong>'+escape(sport)+'</strong><small>'+escape(summary||'Registro de atividade')+'</small>'+(notes?'<p>'+escape(notes)+'</p>':'')+'</div>'+(strength?'<button type="button" data-view-workout="'+escape(activity.id)+'">Ver resumo</button>':'<span class="activity-calendar-entry-done">Registrado</span>')+'</article>';
  }).join(''):'<p class="muted">Nenhuma atividade registrada nesta data.</p>')+'</section>':'<p class="activity-calendar-hint">Toque em um dia marcado para consultar o histórico e o resumo das atividades.</p>';
  return '<section class="activity-calendar"><header class="activity-calendar-header"><div><span class="eyebrow">SEU HISTÓRICO</span><h3>Calendário de atividades</h3><p>'+escape(formatMonth(month))+'</p></div><div class="activity-calendar-nav"><button type="button" data-calendar-refresh aria-label="Atualizar atividades">Atualizar</button><button type="button" data-calendar-month="-1" aria-label="Mês anterior">‹</button><button type="button" data-calendar-month="0">Hoje</button><button type="button" data-calendar-month="1" aria-label="Próximo mês">›</button></div></header>'+(notice?'<p class="activity-calendar-notice" role="status">'+escape(notice)+'</p>':'')+'<div class="activity-calendar-grid" role="group" aria-label="Dias do mês">'+headers.map(day=>'<span class="activity-calendar-weekday" aria-hidden="true">'+day+'</span>').join('')+cells+'</div>'+(grouped.size===0?'<p class="activity-calendar-empty">Nenhuma atividade registrada neste mês. Quando você registrar um treino, ele aparecerá aqui.</p>':'')+'<div class="activity-calendar-legend"><span>🏊 Natação</span><span>🏋️ Musculação</span><span>🚴 Ciclismo</span><span><b>N</b> Mais de uma atividade</span></div>'+details+'</section>';
 };
 return Object.freeze({parseMonth,shiftMonth,monthBounds,sportIcon,isValidDate,groupActivities,renderActivityCalendarMarkup});
});
