/* NEXFIT | Compact athlete-home summary for an existing weekly goal. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitAthleteHomeConsistency=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const sessions=new Set(['vezes','treinos','sessões']);
 function weeklyGoal(goal){
  if(!goal||goal.type!=='objective'||goal.completedAt)return false;
  const period=String(goal.targetPeriod||'');
  const target=Number(goal.targetValue??goal.targetPerWeek);
  const unit=String(goal.targetUnit||'treinos').trim().toLocaleLowerCase('pt-BR');
  return (period==='week'||(!period&&Number(goal.targetPerWeek)>0))&&Number.isFinite(target)&&target>0&&sessions.has(unit);
 }
 function buildAthleteHomeConsistency({goals=[],activities=[],engine,asOfDate}={}){
  const calculator=engine?.buildWeeklyConsistency;
  if(typeof calculator!=='function')return '';
  const goal=(Array.isArray(goals)?goals:[]).find(weeklyGoal);
  if(!goal)return '<section class="athlete-weekly-card athlete-weekly-empty" aria-label="Meta de atividade"><div><strong>Crie sua meta</strong><p>Defina seu objetivo e escolha a frequência que combina com sua rotina: por dia, semana ou mês.</p></div><button type="button" class="athlete-weekly-action" onclick="openProfileSection(\'goals\')">Definir meta</button></section>';
  const result=calculator({goal,activities,asOfDate});
  if(!result?.eligible)return '';
  const target=Number(result.target)||0;
  if(!(target>0))return '';
  const count=Math.max(0,Number(result.currentWeekCount)||0);
  const percent=Math.max(0,Math.min(100,Number(result.currentWeekPercent)||0));
  const modality=String(goal.modality||'treino').trim();
  const label=String(goal.objective||('Treinos de '+modality));
  const streak=Number(result.streakWeeks)||0;
  const streakLabel=streak?streak+' '+(streak===1?'semana seguida':'semanas seguidas'):'Sua próxima sequência começa aqui';
  return '<section class="athlete-weekly-card" aria-label="Consistência semanal"><div class="athlete-weekly-head"><div><small>CONSISTÊNCIA DA SEMANA</small><strong>'+esc(label)+'</strong></div><span class="athlete-weekly-streak">🔥 '+esc(streakLabel)+'</span></div><div class="athlete-weekly-progress-label"><span>'+count+' de '+target+' '+esc(modality.toLocaleLowerCase('pt-BR'))+'</span><strong>'+percent+'%</strong></div><div class="athlete-weekly-track" role="progressbar" aria-label="Progresso da meta semanal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+percent+'"><span style="width:'+percent+'%"></span></div><p>'+ (percent>=100?'Meta semanal concluída. Parabéns!':'Continue no seu ritmo. Cada treino conta.')+'</p></section>';
 }
 return {buildAthleteHomeConsistency,weeklyGoal};
});
