/* NEXFIT | Pure markup for workout completion and personal records. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutCompletionView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderPersonalRecordCelebration(records,{formatWorkoutTime,escapeHtml,normalizeHumanText}){
  if(!records?.length)return '';
  const formatValue=record=>record.type==='duration'?formatWorkoutTime(record.value):record.type==='reps'?Number(record.value).toLocaleString('pt-BR')+' reps':Number(record.value).toLocaleString('pt-BR',{maximumFractionDigits:2})+' kg';
  return '<section class="completion-records" aria-label="Novos recordes pessoais"><h2>🏆 Novos recordes pessoais!</h2>'+records.map(item=>'<div class="completion-record-item"><strong>'+escapeHtml(normalizeHumanText(item.exerciseName))+'</strong><span>'+item.records.map(record=>escapeHtml(record.label)+' · '+escapeHtml(formatValue(record))).join('  |  ')+'</span></div>').join('')+'</section>';
 }
 function renderWorkoutCompletionMarkup(summary,dependencies){
  const {formatWorkoutTime,escapeHtml,normalizeHumanText}=dependencies;
  const duration=formatWorkoutTime(summary.durationSeconds);
  const subtitle=summary.allExercisesDone
   ?'Você concluiu todas as etapas deste treino. Excelente trabalho — seu progresso foi registrado!'
   :'Seu treino foi finalizado e o que você realizou ficou registrado. Continue evoluindo no seu ritmo.';
  return '<div class="completion-screen">'+
   '<div class="completion-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg></div>'+
   '<p class="completion-workout">'+escapeHtml(summary.workoutTitle)+'</p>'+
   '<h1>'+(summary.allExercisesDone?'Parabéns!':'Boa sessão!')+'</h1>'+
   '<p class="completion-subtitle">'+subtitle+'</p>'+renderPersonalRecordCelebration(summary.personalRecords,dependencies)+
   (summary.sessionLoad!==null&&summary.sessionLoad!==undefined&&Number.isFinite(Number(summary.sessionLoad))&&summary.sessionRpe!==null&&summary.sessionRpe!==undefined?' <section class="completion-session-load" role="note" style="margin:16px 0;padding:15px 16px;border:1px solid #526b32;border-radius:14px;background:linear-gradient(120deg,#26351e,#1a232e)"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><div><strong style="display:block;color:#b7f34a;font-size:12px;letter-spacing:.5px">CARGA INTERNA DA SESSÃO</strong><span style="display:block;color:#91a0af;font-size:11px;margin-top:4px">sRPE '+Number(summary.sessionRpe)+'/10 × '+(summary.durationSeconds/60).toLocaleString('pt-BR',{maximumFractionDigits:1})+' min</span></div><strong style="font-size:24px;color:#f4f7fa;white-space:nowrap">'+Number(summary.sessionLoad).toLocaleString('pt-BR',{maximumFractionDigits:1})+' UA</strong></div><p style="margin:9px 0 0;color:#91a0af;font-size:11px">Unidades arbitrárias para acompanhar a carga interna ao longo do tempo. Não representa peso levantado.</p></section>':'')+
   '<div class="completion-stats">'+
    '<div class="completion-stat"><strong>'+duration+'</strong><span>Tempo de treino</span></div>'+
    '<div class="completion-stat"><strong>'+summary.completedSets+'/'+summary.totalSets+'</strong><span>Séries registradas</span></div>'+
    '<div class="completion-stat"><strong>'+summary.completedExercises+'/'+summary.totalExercises+'</strong><span>Exercícios concluídos</span></div>'+
    '<div class="completion-stat"><strong>'+summary.skippedExercises+'</strong><span>Não concluídos/parciais</span></div>'+
   '</div>'+
   '<div class="completion-sync '+(summary.synced?'':'pending')+'" role="status" aria-live="polite">'+
    (summary.synced?'✓ Treino sincronizado com seu histórico.':'↻ Treino salvo neste aparelho. A sincronização será concluída automaticamente quando a conexão voltar. Não apague os dados do navegador antes disso.')+
   '</div>'+
   '<div class="completion-actions"><button type="button" class="completion-primary" id="completionShareWorkout">Compartilhar treino</button><button type="button" class="completion-secondary" id="completionBackToWorkouts">Voltar aos treinos</button><button type="button" class="completion-secondary" id="completionGoHome">Ir para o início</button></div>'+
  '</div>';
 }
 return Object.freeze({renderPersonalRecordCelebration,renderWorkoutCompletionMarkup});
});
