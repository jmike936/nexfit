/* NEXFIT | Pure markup for exercise execution guidance. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitExerciseGuidanceView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderExerciseGuidanceMarkup(exercise,dependencies){
  const {renderExecutionMuscleMap,normalizeHumanText,escapeHtml}=dependencies;
  const media=exercise.media_url?'<div class="execution-media-pair"><figure><img class="execution-media" data-guidance-src="'+escapeHtml(exercise.media_url)+'" alt="Posição inicial de '+escapeHtml(normalizeHumanText(exercise.name))+'"><figcaption>Posição inicial</figcaption></figure>'+(exercise.media_end_url&&exercise.media_end_url!==exercise.media_url?'<figure><img class="execution-media" data-guidance-src="'+escapeHtml(exercise.media_end_url)+'" alt="Posição final de '+escapeHtml(normalizeHumanText(exercise.name))+'"><figcaption>Posição final</figcaption></figure>':'')+'</div>':'';
  const muscleMap=renderExecutionMuscleMap(exercise.primary_muscles,exercise.secondary_muscles,escapeHtml);
  const muscleIntro='<div class="execution-guidance-muscles"><span>GRUPO MUSCULAR</span><p><strong>Principais:</strong> '+escapeHtml((exercise.primary_muscles||[]).join(' · ')||'Não informado')+'</p><p><strong>Secundários:</strong> '+escapeHtml((exercise.secondary_muscles||[]).join(' · ')||'Não informado')+'</p></div>';
  const instructions=exercise.execution_instructions?'<div class="execution-feedback execution-guidance-instructions"><strong>Como executar</strong><p style="margin:6px 0 0;white-space:pre-line">'+escapeHtml(exercise.execution_instructions)+'</p></div>':'';
  const guidanceContent=muscleIntro+media+instructions+muscleMap;
  return '<div class="execution-guidance-trigger"><button class="execution-guidance-button" type="button" id="openExerciseGuidance"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/></svg>Ver execução</button></div><div class="modalback execution-guidance-modal" id="exerciseGuidanceModal"><div class="modal execution-guidance-dialog" role="dialog" aria-modal="true" aria-labelledby="exerciseGuidanceTitle"><div class="modalhead"><h2 id="exerciseGuidanceTitle">'+escapeHtml(normalizeHumanText(exercise.name))+'</h2><button type="button" class="close" id="closeExerciseGuidance" aria-label="Fechar orientação">×</button></div><div class="execution-guidance-content">'+(guidanceContent||'<p class="execution-guidance-empty">Ainda não há imagens ou instruções cadastradas para este exercício.</p>')+'</div></div></div>';
 }
 return Object.freeze({renderExerciseGuidanceMarkup});
});
