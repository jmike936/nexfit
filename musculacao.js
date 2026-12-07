/* NEXFIT | Musculação — programas versionados */
(()=>{
 if(window.__nexfitStrengthLoaded||window.__nexfitStrengthLoading)return;window.__nexfitStrengthLoading=true;
 try{
 const workoutSyncCore=window.NexfitWorkoutSyncCore;
 if(!workoutSyncCore){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o módulo de sincronização offline.';return}
 const workoutInputParsers=window.NexfitWorkoutInputParsers;
 if(!workoutInputParsers){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os validadores de entrada do treino.';return}
 const {parseRestSeconds,parseRepScheme}=workoutInputParsers;
 const workoutSetInputValidation=window.NexfitWorkoutSetInputValidation;
 if(!workoutSetInputValidation){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a validação das séries.';return}
 const {validateWorkoutSetInput}=workoutSetInputValidation;
 const workoutSetLogBuilder=window.NexfitWorkoutSetLogBuilder;
 const workoutSessionPayloadBuilder=window.NexfitWorkoutSessionPayloadBuilder;
 const workoutSessionPlanBuilder=window.NexfitWorkoutSessionPlanBuilder;
 if(!workoutSessionPlanBuilder){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a lista de séries.';return}
 const {buildWorkoutSessionPlan}=workoutSessionPlanBuilder;
 const workoutCompletionSummaryBuilder=window.NexfitWorkoutCompletionSummaryBuilder;
 if(!workoutCompletionSummaryBuilder){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o resumo de conclusão do treino.';return}
 const {buildWorkoutCompletionSummary}=workoutCompletionSummaryBuilder;
 const workoutShareCardBuilder=window.NexfitWorkoutShareCardBuilder;
 if(!workoutShareCardBuilder){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o compartilhamento do treino.';return}
 const {createWorkoutShareImageFile}=workoutShareCardBuilder;
 const workoutPreviousLoadsBuilder=window.NexfitWorkoutPreviousLoadsBuilder;
 if(!workoutPreviousLoadsBuilder){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar as cargas anteriores.';return}
 const {buildPreviousLoadsByExercise}=workoutPreviousLoadsBuilder;
 const workoutExerciseGuidanceResolver=window.NexfitWorkoutExerciseGuidanceResolver;
 if(!workoutExerciseGuidanceResolver){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar as orientações dos exercícios.';return}
 const {resolveWorkoutExerciseGuidance}=workoutExerciseGuidanceResolver;
 if(!workoutSessionPayloadBuilder){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a sessão de treino.';return}
 const {buildWorkoutSessionPayload}=workoutSessionPayloadBuilder;
 if(!workoutSetLogBuilder){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o registro das séries.';return}
 const {buildWorkoutSetLogRow}=workoutSetLogBuilder;
 const exerciseCatalogKeys=window.NexfitExerciseCatalogKeys;
 if(!exerciseCatalogKeys){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a pesquisa do catálogo de exercícios.';return}
 const {exerciseSearchKey,exerciseCatalogKey}=exerciseCatalogKeys;
 const workoutTimeFormatters=window.NexfitWorkoutTimeFormatters;
 if(!workoutTimeFormatters){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a formatação de duração do treino.';return}
 const {formatWorkoutTime}=workoutTimeFormatters;
 const workoutExerciseIdentity=window.NexfitWorkoutExerciseIdentity;
 if(!workoutExerciseIdentity){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a identificação dos exercícios.';return}
 const {exerciseIdentity}=workoutExerciseIdentity;
 const workoutProgramCategory=window.NexfitWorkoutProgramCategory;
 if(!workoutProgramCategory){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar as categorias dos programas.';return}
 const {programCategory}=workoutProgramCategory;
 const workoutHumanText=window.NexfitWorkoutHumanText;
 if(!workoutHumanText){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a formatação de textos do treino.';return}
 const {normalizeHumanText}=workoutHumanText;
 const exerciseMuscleFocus=window.NexfitExerciseMuscleFocus;
 if(!exerciseMuscleFocus){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o mapeamento muscular dos exercícios.';return}
 const {normalizeMuscle,muscleFocus}=exerciseMuscleFocus;
 const workoutHistoryHelpers=window.NexfitWorkoutHistoryHelpers;
 if(!workoutHistoryHelpers){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a consulta ao histórico dos treinos.';return}
 const {workoutHistoryKey,lastExecutionForWorkout,dateLabel}=workoutHistoryHelpers;
 const workoutTimerCore=window.NexfitWorkoutTimerCore;
 if(!workoutTimerCore){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o cronômetro do treino.';return}
 const {exerciseTimerElapsed}=workoutTimerCore;
 const workoutProgress=window.NexfitWorkoutProgress;
 if(!workoutProgress){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o progresso das séries.';return}
 const {hasSetLog,exerciseProgress}=workoutProgress;
 const workoutExercisePickerView=window.NexfitWorkoutExercisePickerView;
 if(!workoutExercisePickerView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os cartões dos exercícios.';return}
 const {renderWorkoutExercisePickerCards}=workoutExercisePickerView;
 const exerciseMuscleMap=window.NexfitExerciseMuscleMap;
 if(!exerciseMuscleMap){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o mapa muscular dos exercícios.';return}
 const {renderExecutionMuscleMap}=exerciseMuscleMap;
 const exerciseGuidanceView=window.NexfitExerciseGuidanceView;
 if(!exerciseGuidanceView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a orientação dos exercícios.';return}
 const {renderExerciseGuidanceMarkup}=exerciseGuidanceView;
 const workoutExecutionView=window.NexfitWorkoutExecutionView;
 if(!workoutExecutionView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a tela de execução do treino.';return}
 const {renderWorkoutExecutionMarkup}=workoutExecutionView;
 const workoutSubworkoutView=window.NexfitWorkoutSubworkoutView;
 if(!workoutSubworkoutView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os cartões dos treinos.';return}
 const {renderWorkoutSubworkoutMarkup}=workoutSubworkoutView;
 const publicProgramCardView=window.NexfitPublicProgramCardView;
 if(!publicProgramCardView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os cartões dos programas públicos.';return}
 const {renderPublicProgramCardMarkup}=publicProgramCardView;
 const workoutOfflineCardView=window.NexfitWorkoutOfflineCardView;
 if(!workoutOfflineCardView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os cartões offline dos treinos.';return}
 const {renderOfflineWorkoutCardMarkup}=workoutOfflineCardView;
 const ownedWorkoutCardView=window.NexfitOwnedWorkoutCardView;
 if(!ownedWorkoutCardView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os cartões dos treinos próprios.';return}
 const {renderOwnedWorkoutCardMarkup}=ownedWorkoutCardView;
 const programManagementView=window.NexfitProgramManagementView;
 if(!programManagementView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o gerenciamento de programas.';return}
 const {renderProgramManagementMarkup}=programManagementView;
 const trainingManagementView=window.NexfitTrainingManagementView;
 if(!trainingManagementView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a lista de treinos do gerenciamento.';return}
 const {renderTrainingManagementMarkup}=trainingManagementView;
 const programEditorView=window.NexfitProgramEditorView;
 if(!programEditorView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o editor de programas.';return}
 const {renderProgramEditorMarkup}=programEditorView;
 const programSelectorView=window.NexfitProgramSelectorView;
 if(!programSelectorView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar as opções de programas.';return}
 const {renderWorkoutProgramSelectorOptions}=programSelectorView;
 const workoutHomeView=window.NexfitWorkoutHomeView;
 if(!workoutHomeView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a tela de treinos.';return}
 const {renderWorkoutHomeMarkup}=workoutHomeView;
 const weeklyScheduleView=window.NexfitWeeklyScheduleView;
 if(!weeklyScheduleView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a agenda semanal.';return}
 const {getWeekRange,renderWeeklyScheduleMarkup}=weeklyScheduleView;
 const weeklyAdherenceEngine=window.NexfitWeeklyProgramAdherence;
 if(!weeklyAdherenceEngine){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o cálculo de aderência semanal.';return}
 const {summarizeWeeklyAdherence}=weeklyAdherenceEngine;
 const workoutListSorting=window.NexfitWorkoutListSorting;
 if(!workoutListSorting){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a ordenação dos treinos.';return}
 const {sortWorkoutsByLastExecution}=workoutListSorting;
 const workoutActivitySessionIndex=window.NexfitWorkoutActivitySessionIndex;
 if(!workoutActivitySessionIndex){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a consulta ao histórico das atividades.';return}
 const {buildActivityDateBySession}=workoutActivitySessionIndex;
 const workoutLastExecutionIndex=window.NexfitWorkoutLastExecutionIndex;
 if(!workoutLastExecutionIndex){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o índice do histórico dos treinos.';return}
 const {buildLastExecutionIndex}=workoutLastExecutionIndex;
 const workoutOfflineSnapshotBuilder=window.NexfitWorkoutOfflineSnapshotBuilder;
 if(!workoutOfflineSnapshotBuilder){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os dados offline dos treinos.';return}
 const {buildWorkoutOfflineSnapshots,filterProgramsForPersonalForks,filterOfflineSnapshotsForPersonalForks}=workoutOfflineSnapshotBuilder;
 const workoutCompletionView=window.NexfitWorkoutCompletionView;
 if(!workoutCompletionView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar a tela de conclusão do treino.';return}
 const {renderWorkoutCompletionMarkup}=workoutCompletionView;
 const workoutDialogView=window.NexfitWorkoutDialogView;
 if(!workoutDialogView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os diálogos do treino.';return}
 const {renderWorkoutDialogMarkup}=workoutDialogView;
 const workoutFeedback=window.NexfitWorkoutFeedback;
 if(!workoutFeedback){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar as mensagens de feedback do treino.';return}
 const {createExecutionFeedbackController}=workoutFeedback;
 const workoutProgramAccess=window.NexfitWorkoutProgramAccess;
 if(!workoutProgramAccess){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar as permissões locais dos programas.';return}
 const {canManageProgramLocally:canManageProgram}=workoutProgramAccess;
 const exerciseCatalogOptionsView=window.NexfitExerciseCatalogOptions;
 if(!exerciseCatalogOptionsView){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar as opções do catálogo de exercícios.';return}
 const {renderExerciseCatalogOptions}=exerciseCatalogOptionsView;
 const exerciseRepresentativeImage=window.NexfitExerciseRepresentativeImage;
 if(!exerciseRepresentativeImage){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar as imagens representativas dos treinos.';return}
 const {selectRepresentativeImage}=exerciseRepresentativeImage;
 const workoutFormFields=window.NexfitWorkoutFormFields;
 if(!workoutFormFields){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os campos dos formulários de treino.';return}
 const {renderBasicField,renderEditorField,renderEditorArea}=workoutFormFields;
 const exerciseCatalogPicker=window.NexfitExerciseCatalogPicker;
 if(!exerciseCatalogPicker){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os filtros do catálogo de exercícios.';return}
 const {collectExerciseFilterValues,renderExerciseCatalogPicker,renderEditExerciseCatalogPicker}=exerciseCatalogPicker;
 const css=`
 #strengthPage .panel{background:linear-gradient(145deg,#202b37,#18212b);border:1px solid #2b3948;border-radius:18px;padding:18px;margin:14px 0}
 #strengthPage input,#strengthPage textarea,#strengthPage select{background:#111922;border:1px solid #354454;color:#f4f7fa;border-radius:10px;padding:11px;width:100%;min-width:0}
 #strengthPage label{display:block;color:#91a0af;font-size:12px;margin:9px 0 5px}
 #strengthPage .rowf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 #strengthPage .btn{border:0;border-radius:10px;padding:11px 14px;background:#b7f34a;color:#17200b;font-weight:800;margin:8px 6px 0 0}
 #strengthPage .btn.alt{background:transparent;color:#f4f7fa;border:1px solid #354454}
 #strengthPage .muted{color:#91a0af;font-size:13px}#strengthPage .item{border-top:1px solid #354454;padding:14px 0}
 #strengthPage .tag{font-size:11px;color:#b7f34a;border:1px solid #526b32;border-radius:30px;padding:4px 8px}
 @media(max-width:600px){#strengthPage .rowf{grid-template-columns:1fr}}
 body:has(#strengthPage.active) .top,body:has(#strengthPage.active) .welcome{display:none!important}
 #strengthPage.training-gallery>.sectionhead{display:none}
 #strengthPage .training-tabs{display:flex;gap:0;border-bottom:1px solid #303a30;margin:8px 0 18px}
 #strengthPage .training-tabs button{flex:1;background:transparent;border:0;border-bottom:3px solid transparent;color:#a0a99c;padding:13px 10px;font-weight:700}
 #strengthPage .training-tabs button.active{color:#b7f34a;border-color:#b7f34a}
 #strengthPage .training-toolbar{display:flex;align-items:center;gap:12px;margin:0 0 10px}
 #strengthPage .training-toolbar label{margin:0;white-space:nowrap}
 #strengthPage .training-programs{margin-bottom:14px}
 #strengthPage .training-list{display:grid;gap:12px}
 #strengthPage .training-card{position:relative;background:linear-gradient(145deg,#1d271f,#151b17);border:1px solid #303a30;border-radius:16px;padding:6px 12px}
 #strengthPage .training-card-main[aria-busy="true"]{opacity:.72;cursor:progress}\n #strengthPage .training-card-main{display:flex;align-items:center;gap:13px;width:100%;border:0;background:transparent;color:#f5f7f2;text-align:left;padding:7px 0;cursor:pointer}
 #strengthPage .training-card-main>img,#strengthPage .training-card-placeholder{width:78px;height:78px;flex:0 0 78px;object-fit:cover;border-radius:12px;background:#101410}
 #strengthPage .training-card-placeholder{display:grid;place-items:center;background:radial-gradient(circle at 65% 30%,#39492c,#111610 70%);color:#b7f34a;font-size:25px}
 #strengthPage .training-card-copy{display:grid;gap:4px;min-width:0;flex:1}
 #strengthPage .training-card-copy strong{font-size:17px}
 #strengthPage .training-card-copy span,#strengthPage .training-card-copy small{color:#a0a99c}
 #strengthPage .training-card-copy span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #strengthPage .training-chevron{font-size:28px;color:#a0a99c}
 #strengthPage .training-card-actions{display:none!important}
 #strengthPage .training-card-actions{display:flex;gap:5px;justify-content:flex-end;border-top:1px solid #303a30;padding:4px 0}
 #strengthPage .training-card .tag{display:inline-block}
 #strengthPage .training-empty{text-align:center;padding:34px 18px;background:#1d271f;border:1px solid #303a30;border-radius:16px}
 #strengthPage .training-empty-icon{font-size:30px;color:#b7f34a}
 #strengthPage .training-empty .btn{margin-top:10px}
 #strengthPage .archived-toggle{margin:8px 0}
 #strengthPage .training-panel-heading{display:flex;justify-content:space-between;align-items:center}
 #strengthPage .training-secondary{margin:14px 0;border:1px solid #303a30;border-radius:12px;padding:12px}
 #strengthPage .training-secondary summary{cursor:pointer;color:#a0a99c;font-weight:700}
 #strengthPage .icon-action{display:inline-grid;place-items:center;width:40px;height:40px;padding:9px;border:1px solid #354454;border-radius:10px;background:transparent;color:#b7f34a}
 #strengthPage .icon-action svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
 #strengthPage .icon-action.danger{color:#ff7a7a}
 #strengthPage .training-row-actions{display:flex;align-items:center;gap:6px}
 #strengthPage .training-program-management{display:grid;gap:10px;padding-top:10px}
 #strengthPage .training-management-row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-top:1px solid #303a30;padding:12px 0}
 #strengthPage .training-management-row>div:first-child{display:grid;gap:3px}
 #strengthPage .training-management-row small{color:#a0a99c}
 #strengthPage .model-program-card{padding:12px}
 #strengthPage .model-program-card .training-card-main{cursor:default}
 #strengthPage .model-workout-preview{display:flex;gap:7px;flex-wrap:wrap;margin:4px 0 8px 90px}
 #strengthPage .model-workout-preview span{font-size:12px;color:#a0a99c;background:#111922;border:1px solid #303a30;border-radius:99px;padding:4px 9px}
 #strengthPage .model-copy-button{width:100%;margin:5px 0 0}
 #strengthPage .training-management-row>div:last-child{display:flex;gap:6px;flex-wrap:wrap}
 #strengthPage .exercise-status-actions{display:inline-flex;align-items:center;gap:7px;margin-left:8px;vertical-align:middle}
 #strengthPage .exercise-status-icon{display:inline-grid;place-items:center;width:40px;height:40px;padding:9px;margin:0;border:1px solid #354454;border-radius:10px;background:transparent;color:#b7f34a;cursor:pointer}
 #strengthPage .exercise-status-icon.skipped{color:#ff7a7a}
 #strengthPage .exercise-status-icon svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
 #strengthPage .exercise-status-icon:focus-visible{outline:2px solid #b7f34a;outline-offset:2px}
 @media(max-width:600px){#strengthPage .training-card-main>img,#strengthPage .training-card-placeholder{width:68px;height:68px;flex-basis:68px}#strengthPage .training-toolbar{display:block}}

 #strengthPage .execution-screen{padding:12px;max-width:760px;margin:0 auto;color:#f4f7fa}
 #strengthPage .execution-header{display:grid;grid-template-columns:42px 1fr 54px;align-items:center;gap:8px;text-align:center;min-height:42px}
 #strengthPage .execution-header strong{font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #strengthPage .execution-header>span{font-size:13px;color:#a0a99c;text-align:right}
 #strengthPage .execution-back{display:grid;place-items:center;width:40px;height:40px;border:0;background:transparent;color:#f4f7fa;cursor:pointer}
 #strengthPage .execution-back svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
 #strengthPage .execution-progress{height:5px;margin:8px 0 14px;border-radius:99px;background:#303a30;overflow:hidden}
 #strengthPage .execution-progress span{display:block;height:100%;background:#b7f34a;border-radius:inherit;transition:width .2s ease}
 #strengthPage .execution-exercise-heading{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 0 10px}
 #strengthPage .execution-exercise-heading h2{margin:0;font-size:22px}
 #strengthPage .execution-exercise-heading p{margin:0;color:#a0a99c;font-size:13px;text-align:right}
 #strengthPage .execution-media{display:block;width:100%;height:clamp(180px,42vw,320px);object-fit:contain;background:#111610;border-radius:14px;margin:0 0 10px}
 #strengthPage .execution-media-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 12px}
 #strengthPage .execution-media-pair figure{min-width:0;margin:0;padding:7px;border:1px solid #28342b;border-radius:12px;background:#111610}
 #strengthPage .execution-media-pair img{display:block;width:100%;height:clamp(150px,38vw,240px);object-fit:contain}
 #strengthPage .execution-media-pair figcaption{padding:5px 0 0;color:#a0a99c;text-align:center;font-size:11px}
 #strengthPage .execution-guidance-trigger{display:flex;justify-content:flex-start;margin:4px 0 12px}
 #strengthPage .execution-guidance-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:8px 13px;border:1px solid #526b32;border-radius:12px;background:#202b20;color:#d5ff7b;font-weight:750;font-size:12px;cursor:pointer}
 #strengthPage .execution-guidance-button svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
 .execution-guidance-modal.modalback{position:fixed;inset:0;z-index:5;box-sizing:border-box;display:none;align-items:center;justify-content:center;padding:18px;background:#05080dcc;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
 /* Final mobile modal layout: center the panel and keep it above the app navigation. */
 .execution-guidance-modal.modalback{position:fixed!important;inset:0!important;z-index:2147483646!important;box-sizing:border-box;width:100vw;height:100vh;height:100dvh;min-height:0;display:none;align-items:center!important;justify-content:center!important;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom))!important;background:#05080ddd;overflow:hidden!important;overscroll-behavior:none}
 .execution-guidance-modal.modalback.show{display:flex!important}
 .execution-guidance-modal.modalback>.execution-guidance-dialog{position:relative;flex:0 1 auto;box-sizing:border-box;width:min(680px,100%);max-width:100%;height:auto;min-height:0;max-height:calc(100vh - 32px - env(safe-area-inset-top) - env(safe-area-inset-bottom));max-height:calc(100dvh - 32px - env(safe-area-inset-top) - env(safe-area-inset-bottom));margin:auto;padding:18px;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:#1a232e;border:1px solid #354454;border-radius:22px;box-shadow:0 24px 80px #0009;color:#f4f7fa}
 @media(max-width:520px){.execution-guidance-modal.modalback{padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom))!important}.execution-guidance-modal.modalback>.execution-guidance-dialog{padding:14px;border-radius:22px}}

 .execution-guidance-modal.modalback.show{display:flex}
 .execution-guidance-modal .execution-guidance-dialog{box-sizing:border-box;width:min(680px,100%);max-height:calc(100vh - 36px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:18px;background:#1a232e;border:1px solid #354454;border-radius:22px;box-shadow:0 24px 80px #0009;color:#f4f7fa}
 .execution-guidance-dialog>header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
 .execution-guidance-dialog>header strong{font-size:16px;line-height:1.3}
 .execution-guidance-dialog>header button{width:36px;height:36px;flex:none;border:1px solid #354454;border-radius:50%;background:#111922;color:#f4f7fa;font-size:24px;line-height:1;cursor:pointer}
 .execution-guidance-content .execution-media-pair{margin:0 0 12px}
 .execution-guidance-content .execution-media-pair img{height:clamp(125px,34vw,220px)}
 .execution-guidance-content .execution-feedback{margin:0 0 12px}
 .execution-guidance-empty{padding:24px 12px;border:1px dashed #354454;border-radius:12px;color:#a0a99c;text-align:center;font-size:12px}
 .execution-guidance-muscles{display:grid;gap:7px;margin:0 0 12px;padding:11px 12px;border:1px solid #354454;border-radius:13px;background:#111922}
 .execution-guidance-muscles>span{display:block;color:#b7f34a;font-size:10px;font-weight:800;letter-spacing:1.5px}
 .execution-guidance-muscles p{margin:0;color:#e5ebdf;font-size:13px;line-height:1.4}
 .execution-guidance-muscles strong{color:#b7f34a;font-size:11px}
 @media(max-width:760px){.execution-guidance-modal .execution-guidance-dialog{max-height:calc(100dvh - 36px);overflow-y:auto;padding:18px}}
 @media(max-width:520px){.execution-guidance-modal.modalback{padding:18px}.execution-guidance-modal .execution-guidance-dialog{padding:14px;border-radius:22px}.execution-guidance-content .execution-media-pair img{height:clamp(115px,32vw,180px)}}
 .execution-guidance-dialog>header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
 .execution-guidance-dialog>header strong{font-size:16px;line-height:1.3}
 .execution-guidance-dialog>header button{width:36px;height:36px;flex:none;border:1px solid #354454;border-radius:50%;background:#111922;color:#f4f7fa;font-size:24px;line-height:1;cursor:pointer}
 .execution-guidance-content .execution-media-pair{margin:0 0 12px}
 .execution-guidance-content .execution-media-pair img{height:clamp(125px,34vw,220px)}
 .execution-guidance-content .execution-feedback{margin:0 0 12px}
 .execution-guidance-empty{padding:24px 12px;border:1px dashed #354454;border-radius:12px;color:#a0a99c;text-align:center;font-size:12px}
 .execution-guidance-muscles{display:grid;gap:7px;margin:0 0 12px;padding:11px 12px;border:1px solid #354454;border-radius:13px;background:#111922}
 .execution-guidance-muscles>span{display:block;color:#b7f34a;font-size:10px;font-weight:800;letter-spacing:1.5px}
 .execution-guidance-muscles p{margin:0;color:#e5ebdf;font-size:13px;line-height:1.4}
 .execution-guidance-muscles strong{color:#b7f34a;font-size:11px}
 @media(max-width:520px){.execution-guidance-dialog{padding:14px;border-radius:22px}.execution-guidance-content .execution-media-pair img{height:clamp(115px,32vw,180px)}}
 #strengthPage .execution-image-unavailable{display:grid;place-items:center;min-height:120px;padding:12px;color:#a0a99c;text-align:center;font-size:12px}
 #strengthPage .execution-muscle-map{margin:12px 0;padding:12px;border:1px solid #28342b;border-radius:14px;background:#121812}
 #strengthPage .execution-muscle-map h3{margin:0 0 6px;font-size:14px}
 #strengthPage .execution-muscle-map>p{margin:0 0 10px;color:#a0a99c;font-size:12px}
 #strengthPage .execution-muscle-summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 #strengthPage .execution-muscle-summary>div{padding:10px;border:1px solid #29372b;border-radius:10px;background:#101610}
 #strengthPage .execution-muscle-summary strong{display:block;margin-bottom:4px;font-size:12px}
 #strengthPage .execution-muscle-summary p{margin:0;color:#e5ebdf;font-size:13px;line-height:1.45}
 #strengthPage .execution-muscle-summary .primary strong{color:#b7f34a}
 #strengthPage .execution-muscle-summary .secondary strong{color:#e5b34e}
 #strengthPage .execution-muscle-map details{margin-top:9px;border-top:1px solid #29372b;padding-top:8px}
 #strengthPage .execution-muscle-map summary{color:#c8d2c4;font-size:12px;cursor:pointer}
 #strengthPage .muscle-map-svg{display:block;width:100%;max-height:260px;margin:10px auto 4px;object-fit:contain}
 #strengthPage .muscle-map-svg .body-base{fill:#59645b;stroke:#89948a;stroke-width:1.25;stroke-linejoin:round}
 #strengthPage .muscle-map-svg .muscle-region{fill:#313c32;stroke:#687568;stroke-width:1;stroke-linejoin:round;opacity:.98}
 #strengthPage .muscle-map-svg .muscle-region.primary{fill:#b7f34a;stroke:#e0ff9e}
 #strengthPage .muscle-map-svg .muscle-region.secondary{fill:#e5a83b;stroke:#ffda88}
 #strengthPage .muscle-map-svg .body-labels{fill:#a0a99c;font-size:10px;text-anchor:middle}\n #strengthPage .muscle-map-legend{display:flex;gap:12px;flex-wrap:wrap;color:#a0a99c;font-size:12px}
 #strengthPage .muscle-map-legend span{display:inline-flex;align-items:center;gap:5px}
 #strengthPage .muscle-map-legend i{width:9px;height:9px;border-radius:50%;background:#b7f34a}
 #strengthPage .muscle-map-legend span+span i{background:#e5a83b}
 #strengthPage .execution-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:8px 0 12px}
 #strengthPage .execution-stat{display:flex;min-width:0;min-height:76px;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px 5px;border:1px solid #202821;border-radius:13px;background:linear-gradient(145deg,#171d18,#111511);text-align:center}
 #strengthPage .execution-stat>span,#strengthPage .execution-stat>label{color:#a0a99c;font-size:12px}
 #strengthPage .execution-stat>strong{font-size:23px;line-height:1.1}
 #strengthPage .execution-load-control{display:grid;grid-template-columns:24px minmax(0,1fr) 24px;align-items:center;gap:2px;width:100%}
 #strengthPage .execution-load-control button{padding:0;border:0;background:transparent;color:#b7f34a;font-size:19px;font-weight:800;cursor:pointer}
 #strengthPage .execution-load-control input{min-width:0;width:100%;padding:1px;border:0;background:transparent;color:#f4f7fa;text-align:center;font-size:20px;font-weight:800}
 #strengthPage .execution-load-control input::placeholder{color:#a0a99c;font-size:13px}
 #strengthPage .execution-load-stat small{margin-top:-4px;color:#a0a99c;font-size:10px}
 #strengthPage .execution-reps-label{display:block;margin:8px 0 5px;color:#a0a99c;font-size:12px}
 #strengthPage .execution-reps-input{width:100%;padding:11px;border:1px solid #354454;border-radius:10px;background:#111922;color:#f4f7fa}
 #strengthPage .execution-effort-fields{margin:10px 0 4px;padding:10px 11px;border:1px solid #2b3948;border-radius:12px;background:#151e28}
 #strengthPage .execution-effort-fields>label{display:block;margin:0 0 6px;color:#c4d0dc;font-size:12px;font-weight:700}
 #strengthPage .execution-effort-fields>label span{color:#91a0af;font-weight:400}
 #strengthPage .execution-effort-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
 #strengthPage .execution-effort-row select,#strengthPage .execution-effort-row input{min-height:40px;padding:8px 10px}
 #strengthPage .execution-effort-row input:disabled{opacity:.45}
 #strengthPage .execution-effort-fields>small{display:block;margin-top:5px;color:#91a0af;font-size:10px}
 #strengthPage .execution-feedback{margin:10px 0 0;padding:9px 11px;border:1px solid #354454;border-radius:10px;color:#dce8d2;background:#18221a;font-size:12px;line-height:1.4}#strengthPage .execution-feedback[data-state="error"]{border-color:#8b4545;color:#ffb7b7;background:#2a191b}#strengthPage .execution-feedback[data-state="success"]{border-color:#526b32;color:#d5ff7b}
 #strengthPage .execution-actions{display:grid;grid-template-columns:1.35fr 1fr;gap:8px;margin-top:10px}
 #strengthPage .execution-primary,#strengthPage .execution-secondary{min-height:48px;border-radius:13px;padding:11px 14px;font-weight:800;cursor:pointer}
 #strengthPage .execution-primary{border:0;background:#b7f34a;color:#141a0d}
 #strengthPage .execution-secondary{border:1px solid #526b32;background:transparent;color:#b7f34a}
 #strengthPage .execution-skip-exercise{display:block;margin:8px auto 0;border:0;background:transparent;color:#a0a99c;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
 #strengthPage .execution-rest[hidden]{display:none}
 #strengthPage .execution-rest{margin-top:14px;padding:10px 0 4px;text-align:center}
 #strengthPage .execution-screen.is-resting .execution-stat,
 #strengthPage .execution-screen.is-resting .execution-reps-label,
 #strengthPage .execution-screen.is-resting .execution-reps-input,
 #strengthPage .execution-screen.is-resting .execution-effort-fields,
 #strengthPage .execution-screen.is-resting .execution-feedback{display:none!important}
 #strengthPage .execution-screen.is-resting .execution-guidance-content .execution-feedback{display:block!important}
 #strengthPage .execution-screen.is-resting .execution-exercise-heading{margin-bottom:8px}
 #strengthPage .execution-screen.is-resting .execution-rest{margin:10px 0 0;padding:18px 14px 16px;border:1px solid #35452f;border-radius:18px;background:linear-gradient(145deg,#1c281b,#111811);box-shadow:0 10px 28px #0003}
 #strengthPage .execution-screen.is-resting .execution-rest-heading{margin:0 0 12px;color:#b7f34a;font-size:13px}
 #strengthPage .execution-screen.is-resting .execution-rest-dial{width:clamp(150px,48vw,190px);height:clamp(150px,48vw,190px)}
 #strengthPage .execution-screen.is-resting .execution-rest-dial strong{font-size:clamp(38px,11vw,48px)}
 #strengthPage .execution-screen.is-resting .execution-rest p{margin:14px 0;line-height:1.45}
 #strengthPage .execution-screen.is-resting .execution-skip-rest{width:min(100%,280px);min-height:48px}
 #strengthPage .execution-rest-heading{margin:4px 0 12px;color:#a0a99c;font-size:12px;font-weight:800;letter-spacing:.14em}
 #strengthPage .execution-rest-row{display:flex;align-items:flex-end;justify-content:center;gap:14px}
 #strengthPage .execution-rest-dial{display:grid;place-items:center;width:158px;height:158px;padding:8px;border-radius:50%;background:conic-gradient(#b7f34a calc(var(--progress)*1%),#35452a 0)}
 #strengthPage .execution-rest-dial>div{display:flex;width:100%;height:100%;flex-direction:column;align-items:center;justify-content:center;border-radius:50%;background:#101410}
 #strengthPage .execution-rest-dial strong{font-size:36px;line-height:1.1;font-variant-numeric:tabular-nums}
 #strengthPage .execution-rest-dial span{margin-top:4px;color:#a0a99c;font-size:14px}
 #strengthPage .execution-rest p{min-height:20px;margin:10px 0;color:#a0a99c;font-size:13px}
 #strengthPage .execution-skip-rest{min-width:150px}


 .workout-dialog-backdrop{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:18px;background:#05090dcc;backdrop-filter:blur(5px)}
 .workout-dialog{width:min(100%,440px);padding:24px 20px 20px;border:1px solid #354454;border-radius:20px;background:linear-gradient(145deg,#202b37,#121a22);box-shadow:0 24px 80px #0009;color:#f4f7fa;text-align:center}
 .workout-dialog-mark{display:grid;place-items:center;width:48px;height:48px;margin:0 auto 14px;border:1px solid #526b32;border-radius:50%;color:#b7f34a;font-size:24px;font-weight:800}
 .workout-dialog-mark.danger{border-color:#814747;color:#ff8989}
 .workout-dialog h2{margin:0;font-size:21px}
 .workout-dialog p{margin:10px 0 18px;color:#aeb9c5;font-size:14px;line-height:1.55}
 .workout-dialog-input-label{display:block;margin:0 0 6px;color:#aeb9c5;text-align:left;font-size:12px}
 .workout-dialog .workout-dialog-input{width:100%;margin-bottom:12px;padding:12px;border:1px solid #526b32;border-radius:11px;background:#111922;color:#fff;font-size:18px}
 .workout-dialog-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:20px}
 .workout-dialog-actions button{min-height:46px;padding:10px;border-radius:11px;font-weight:800;cursor:pointer}
 .workout-dialog-cancel{border:1px solid #435365;background:transparent;color:#f4f7fa}
 .workout-dialog-confirm{border:0;background:#b7f34a;color:#141a0d}
 .workout-dialog-confirm.danger{background:#ff8585;color:#241010}

 #strengthPage .completion-screen{max-width:620px;margin:18px auto;padding:24px 18px 30px;text-align:center;color:#f4f7fa}
 #strengthPage .completion-mark{width:82px;height:82px;display:grid;place-items:center;margin:8px auto 18px;border:1px solid #526b32;border-radius:50%;background:radial-gradient(circle,#b7f34a24,#b7f34a08);color:#b7f34a;box-shadow:0 0 42px #b7f34a18}
 #strengthPage .completion-mark svg{width:42px;height:42px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
 #strengthPage .completion-screen h1{margin:0;font-size:clamp(27px,6vw,36px);line-height:1.15;letter-spacing:-.8px}
 #strengthPage .completion-subtitle{max-width:430px;margin:10px auto 22px;color:#a0a99c;font-size:14px;line-height:1.6}
 #strengthPage .completion-records{margin:14px 0;padding:15px;background:linear-gradient(145deg,#25351f,#1b2920);border:1px solid #58763a;border-radius:14px;text-align:left}
 #strengthPage .completion-records h2{margin:0 0 10px;text-align:center;color:#d5ff7b;font-size:17px}
 #strengthPage .completion-record-item{padding:8px 0;border-top:1px solid #425438}
 #strengthPage .completion-record-item strong{display:block;font-size:13px}
 #strengthPage .completion-record-item span{display:block;margin-top:3px;color:#d5ff7b;font-size:12px}
 #strengthPage .completion-workout{margin:0 0 14px;color:#b7f34a;font-size:13px;font-weight:800}
 #strengthPage .completion-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:18px 0}
 #strengthPage .completion-stat{min-height:88px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:12px 8px;border:1px solid #303a30;border-radius:14px;background:linear-gradient(145deg,#1d271f,#151b17)}
 #strengthPage .completion-stat strong{font-size:24px;line-height:1.1}
 #strengthPage .completion-stat span{color:#a0a99c;font-size:11px}
 #strengthPage .completion-sync{display:flex;align-items:flex-start;gap:9px;margin:16px 0;padding:12px;border:1px solid #526b32;border-radius:12px;background:#18221a;color:#d5ff7b;text-align:left;font-size:12px;line-height:1.5}
 #strengthPage .completion-sync.pending{border-color:#665b32;background:#282418;color:#f2d88a}
 #strengthPage .workout-sync-status{margin:12px 0;padding:12px;border:1px solid #526b32;border-radius:12px;background:#18221a;color:#d5ff7b;font-size:13px;line-height:1.5}
 #strengthPage .workout-sync-status.pending{border-color:#665b32;background:#282418;color:#f2d88a}
 #strengthPage .workout-sync-status.synced{border-color:#526b32;background:#18221a;color:#d5ff7b}
 #strengthPage .completion-actions{display:grid;gap:9px;margin-top:20px}
 #strengthPage .completion-actions button{width:100%;min-height:48px;border-radius:13px;padding:12px 16px;font-weight:800}
 #strengthPage .completion-primary{border:0;background:#b7f34a;color:#141a0d}
 #strengthPage .completion-secondary{border:1px solid #354454;background:transparent;color:#f4f7fa}
 @media(max-width:420px){#strengthPage .completion-screen{padding:14px 4px 24px}#strengthPage .completion-stat{min-height:80px}}

 @media(max-width:600px){
  #strengthPage .execution-screen{width:100%;max-width:100%;padding:8px 10px 18px}
  #strengthPage .execution-header{grid-template-columns:40px minmax(0,1fr) 42px;gap:4px;min-height:44px}
  #strengthPage .execution-header strong{font-size:16px}
  #strengthPage .execution-header>span{font-size:12px}
  #strengthPage .execution-back{width:40px;height:44px}
  #strengthPage .execution-progress{margin:7px 0 14px}
  #strengthPage .execution-exercise-heading{align-items:flex-start;gap:5px;margin-bottom:9px}
  #strengthPage .execution-exercise-heading h2{font-size:19px;line-height:1.25}
  #strengthPage .execution-exercise-heading p{max-width:42%;font-size:11px;line-height:1.35}
  #strengthPage .execution-media-pair{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-bottom:10px}
  #strengthPage .execution-media-pair figure{padding:5px;border-radius:11px}
  #strengthPage .execution-media-pair img{height:clamp(138px,43vw,190px);max-width:100%;object-fit:contain}
  #strengthPage .execution-media-pair figcaption{font-size:11px;padding:6px 0 2px}
  #strengthPage .execution-muscle-map{margin:10px 0;padding:11px;border-radius:13px}
  #strengthPage .execution-muscle-map h3{font-size:15px}
  #strengthPage .execution-muscle-map>p{font-size:12px;line-height:1.45}
  #strengthPage .execution-muscle-summary{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
  #strengthPage .execution-muscle-summary>div{padding:9px 8px}
  #strengthPage .execution-muscle-summary strong{font-size:12px}
  #strengthPage .execution-muscle-summary p{font-size:12px;line-height:1.4;overflow-wrap:anywhere}
  #strengthPage .muscle-map-svg{max-height:210px}
  #strengthPage .execution-stats{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0 10px}
  #strengthPage .execution-stat{min-height:74px;padding:8px 4px;border-radius:11px}
  #strengthPage .execution-stat>span,#strengthPage .execution-stat>label{font-size:11px}
  #strengthPage .execution-stat>strong{font-size:21px}
  #strengthPage .execution-load-control{grid-template-columns:22px minmax(0,1fr) 22px}
  #strengthPage .execution-load-control button{min-width:28px;min-height:34px;font-size:20px}
  #strengthPage .execution-load-control input{font-size:18px}
  #strengthPage .execution-actions{gap:7px;margin-top:9px}
  #strengthPage .execution-primary,#strengthPage .execution-secondary{min-height:52px;padding:12px 8px;font-size:13px}
  #strengthPage .execution-skip-exercise{min-height:40px;padding:10px}
}
@media(max-width:360px){
  #strengthPage .execution-screen{padding-right:8px;padding-left:8px}
  #strengthPage .execution-media-pair img{height:138px}
  #strengthPage .execution-muscle-summary{grid-template-columns:1fr}
  #strengthPage .execution-exercise-heading p{font-size:10px}
  #strengthPage .execution-stat>strong{font-size:19px}
  #strengthPage .execution-actions{grid-template-columns:1fr 1fr}
}
 #strengthPage .weekly-agenda{display:grid;gap:14px}
 #strengthPage .weekly-agenda-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px;background:linear-gradient(145deg,#202b37,#18212b);border:1px solid #2b3948;border-radius:16px}
 #strengthPage .weekly-agenda-header h3{margin:3px 0;font-size:19px}
 #strengthPage .weekly-agenda-header p{margin:0;color:#91a0af;font-size:12px}
 #strengthPage .weekly-agenda-nav{display:flex;align-items:center;gap:6px}
 #strengthPage .weekly-agenda-nav button{min-width:38px;height:38px;border:1px solid #354454;border-radius:10px;background:#111922;color:#f4f7fa;font-weight:800}
 #strengthPage .weekly-agenda-form{padding:16px;background:#1a232e;border:1px solid #2b3948;border-radius:16px}
 #strengthPage .weekly-agenda-fields{display:grid;grid-template-columns:1fr 1.2fr 1.2fr .8fr;gap:10px}
 #strengthPage .weekly-agenda-fields label{margin:0;color:#91a0af;font-size:12px}
 #strengthPage .weekly-agenda-fields input,#strengthPage .weekly-agenda-fields select{margin-top:6px}
 #strengthPage .weekly-agenda-list{display:grid;gap:8px}
 #strengthPage .weekly-agenda-slot{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 15px;background:#1a232e;border:1px solid #2b3948;border-radius:13px}
 #strengthPage .weekly-agenda-slot>div{display:grid;gap:2px}
 #strengthPage .weekly-agenda-slot strong{color:#b7f34a;font-size:12px;text-transform:capitalize}
 #strengthPage .weekly-agenda-slot span{font-weight:700}
 #strengthPage .weekly-agenda-slot small{color:#91a0af}
 #strengthPage .weekly-agenda-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
 #strengthPage .weekly-agenda-actions form{display:flex;align-items:center;gap:5px}
 #strengthPage .weekly-agenda-actions input{width:138px;min-width:0;padding:7px 8px;font-size:11px}
 #strengthPage .weekly-agenda-actions button{min-height:32px;padding:6px 9px;border:1px solid #3b4c5e;border-radius:8px;background:#263444;color:#f4f7fa;font-size:11px;font-weight:700}
 #strengthPage .weekly-agenda-actions .weekly-agenda-cancel{border-color:#704444;background:#382528;color:#ffc1c1}
 #strengthPage .weekly-agenda-slot .weekly-agenda-cancelled{color:#ff9a9a;font-weight:700}
 #strengthPage .weekly-agenda-empty{display:grid;gap:5px;padding:25px 16px;text-align:center;background:#1a232e;border:1px dashed #354454;border-radius:14px}
 #strengthPage .weekly-agenda-empty span,#strengthPage .weekly-agenda-notice{color:#91a0af;font-size:13px}
 #strengthPage .weekly-agenda-notice{padding:12px 14px;border:1px solid #526b32;border-radius:12px;background:#1c2919}
 #strengthPage .weekly-timezone-form{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:10px;padding:14px;background:#1a232e;border:1px solid #2b3948;border-radius:14px}
 #strengthPage .weekly-timezone-form label{margin:0;color:#91a0af;font-size:12px}
 #strengthPage .weekly-timezone-form input{margin-top:6px}
 #strengthPage .weekly-timezone-form small{grid-column:1/-1;color:#91a0af;font-size:11px}
 #strengthPage .weekly-adherence-card{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:17px;background:linear-gradient(145deg,#202b37,#18212b);border:1px solid #2b3948;border-radius:15px}
 #strengthPage .weekly-adherence-card>div:first-child{display:grid;gap:3px}
 #strengthPage .weekly-adherence-card>div:first-child>strong{font-size:30px;line-height:1.1}
 #strengthPage .weekly-adherence-card small{color:#91a0af;font-size:12px}
 #strengthPage .weekly-adherence-stats{display:grid;gap:5px;min-width:130px}
 #strengthPage .weekly-adherence-stats span{display:flex;justify-content:space-between;gap:10px;color:#91a0af;font-size:12px}
 #strengthPage .weekly-adherence-stats b{color:#f4f7fa}
 @media(max-width:650px){#strengthPage .weekly-agenda-fields{grid-template-columns:1fr}#strengthPage .weekly-agenda-header{align-items:flex-start;flex-direction:column}#strengthPage .weekly-agenda-nav{align-self:flex-end}}@media(max-width:650px){#strengthPage .weekly-timezone-form{grid-template-columns:1fr}#strengthPage .weekly-adherence-card{align-items:flex-start;flex-direction:column}#strengthPage .weekly-adherence-stats{width:100%}}@media(max-width:650px){#strengthPage .weekly-agenda-slot{align-items:flex-start;flex-direction:column}#strengthPage .weekly-agenda-actions{width:100%}#strengthPage .weekly-agenda-actions form{flex:1}#strengthPage .weekly-agenda-actions input{width:100%}}
 `;
 const st=document.createElement('style');st.textContent=css;document.head.append(st);
 const nav=document.querySelector('.nav');if(!nav){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Navegação principal não encontrada.';console.error('[NEXFIT] Módulo de musculação: navegação principal não encontrada.');return;}
 const tab=nav.querySelector('[data-page="strengthPage"]');if(!tab){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Botão Treinos não encontrado na navegação.';console.error('[NEXFIT] Módulo de musculação: botão Treinos não encontrado.');return;}
 const section=document.createElement('section');section.className='page';section.id='strengthPage';document.querySelector('.app').append(section);
 section.addEventListener('click',async event=>{
  const button=event.target?.closest?.('#completeSet, #skipSet');if(!button||!section.contains(button))return;
  event.preventDefault();if(actionLocks.has('handlingSetAction'))return;
  actionLocks.add('handlingSetAction');button.disabled=true;
  setExecutionFeedback('Toque recebido. Verificando a série…');
  try{if(button.id==='completeSet')await completeCurrentSet();else await skipCurrentSet()}
  catch(error){setExecutionFeedback('Falha ao processar o comando: '+(error?.message||'erro inesperado.'),'error')}
  finally{actionLocks.delete('handlingSetAction');const restPanel=$('restPanel');if(button.isConnected&&(!restPanel||restPanel.hidden))button.disabled=false}
 });
 const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const executionFeedbackController=createExecutionFeedbackController({getElement:$,setTimeoutFn:setTimeout,clearTimeoutFn:clearTimeout});
 const setExecutionFeedback=executionFeedbackController.setExecutionFeedback;
 let plans=[],current=null,version=null,subworkouts=[],session=null,timer=null,activeRest=null,activeExerciseTimer=null,lastExerciseTimerPersistedSecond=-1,notificationsAllowed=false,activeTrainingTab='mine',editorSubworkoutId=null,savingSetOwner=null,finishingSessionOwner=null,workoutSyncCoordinator=workoutSyncCore.createSyncCoordinator();
 const actionLocks=new Set();
 const dbRef=()=>window.db||db, userRef=()=>window.currentUser||currentUser;
 function canManageProgramLocally(p){return canManageProgram(p,userRef())}
 const editIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>';
 const trashIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>';
 function go(){if(typeof window.go==='function')window.go('strengthPage');else{document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b===tab));document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p===section))}home()}
 tab.onclick=go;
 const field=(id,label,placeholder='',type='text')=>renderBasicField(id,label,placeholder,type);
 function shell(title,body){section.classList.remove('training-gallery');section.innerHTML=`<div class="sectionhead"><div><div class="eyebrow">TREINAMENTO DE FORÇA</div><h2>${title}</h2></div><button class="btn alt" id="refresh">Atualizar</button></div>${body}`;const b=$('refresh');if(b)b.onclick=home}
 async function renderProgramList(){
  const host=$('programList');if(!host)return;
  const renderUserId=userRef()?.id,renderDb=dbRef(),isSameAccount=()=>userRef()?.id===renderUserId;
  if(!renderUserId||!renderDb)return;
  if(activeTrainingTab==='models'){
   const models=plans.filter(p=>!canManageProgramLocally(p)&&p.status==='active'&&p.is_public===true&&p.current_version_id);
   if(!models.length){host.innerHTML='<div class="training-empty"><div class="training-empty-icon">✦</div><h3>Explore programas públicos</h3><p class="muted">Ainda não há programas públicos disponíveis. Quando alguém compartilhar um programa, ele aparecerá aqui.</p></div>';return}
   const versionIds=[...new Set(models.map(p=>p.current_version_id).filter(Boolean))];
   const q=await renderDb.from('training_subworkouts').select('id,title,version_id,position,training_exercises(id)').in('version_id',versionIds).order('position');
   if(!isSameAccount())return;
   if(q.error){host.innerHTML='<div class="training-empty"><h3>Não foi possível carregar os modelos</h3><p class="muted">'+esc(q.error.message)+'</p></div>';return}
   const workoutsByVersion=new Map();
   for(const workout of q.data||[]){const key=String(workout.version_id);if(!workoutsByVersion.has(key))workoutsByVersion.set(key,[]);workoutsByVersion.get(key).push(workout)}
   const cards=[];
   for(const p of models){
    const workouts=workoutsByVersion.get(String(p.current_version_id))||[];
    cards.push(renderPublicProgramCardMarkup(p,workouts,{programCategory,normalizeHumanText,escapeHtml:esc}));
   }
   if(!isSameAccount())return;
   host.innerHTML=cards.length?'<div class="training-list">'+cards.join('')+'</div>':'<div class="training-empty"><h3>Nenhum modelo público disponível</h3></div>';
   host.querySelectorAll('[data-copy-public]').forEach(b=>b.onclick=()=>copyPublicProgram(b.dataset.copyPublic,renderUserId,renderDb));
   return;
  }
  if(!navigator.onLine||window.__nexfitOfflineMode){
   let cached=[];try{cached=JSON.parse(localStorage.getItem('nexfit-offline-workouts:'+String(renderUserId))||'[]')}catch{}
   cached=filterOfflineSnapshotsForPersonalForks(cached,plans,renderUserId);
   if(!cached.length){host.innerHTML='<div class="training-empty"><h3>Treinos disponíveis offline</h3><p class="muted">Abra esta tela com internet pelo menos uma vez para guardar seus programas neste aparelho.</p></div>';return}
   host.innerHTML='<p class="muted">Modo offline · programas guardados neste aparelho</p><div class="training-list">'+cached.map(x=>renderOfflineWorkoutCardMarkup(x,{normalizeHumanText,escapeHtml:esc})).join('')+'</div>';
   host.querySelectorAll('[data-offline-workout]').forEach(b=>b.onclick=()=>runWorkoutStart(b,()=>startOfflineWorkout(b.dataset.offlineWorkout,renderUserId)));
   return;
  }
  window.__nexfitOfflineMode=false;
  const programs=filterProgramsForPersonalForks(plans,renderUserId).filter(p=>canManageProgramLocally(p)&&p.status==='active'&&p.current_version_id);
   if(!programs.length){host.innerHTML='<div class="training-empty"><h3>Nenhum treino ativo</h3><p class="muted">Crie um programa e adicione seus treinos no gerenciador.</p></div>';return}
   const versionIds=[...new Set(programs.map(p=>p.current_version_id).filter(Boolean))];
   const [workoutsQuery,versionsQuery]=await Promise.all([
    renderDb.from('training_subworkouts').select('id,title,description,position,version_id,identity_id,training_exercises(*)').in('version_id',versionIds).order('position'),
    renderDb.from('training_program_versions').select('*').in('id',versionIds)
   ]);
   if(!isSameAccount())return;
   if(workoutsQuery.error||versionsQuery.error){
    const error=workoutsQuery.error||versionsQuery.error;
    host.innerHTML='<div class="training-empty"><h3>Não foi possível carregar os treinos</h3><p class="muted">'+esc(error.message)+'</p></div>';return;
   }
   const workoutsByVersion=new Map(),versionById=new Map((versionsQuery.data||[]).map(row=>[String(row.id),row]));
   for(const workout of workoutsQuery.data||[]){const key=String(workout.version_id);if(!workoutsByVersion.has(key))workoutsByVersion.set(key,[]);workoutsByVersion.get(key).push(workout)}
   const offlineKey='nexfit-offline-workouts:'+String(renderUserId);
   let offlineSnapshots=[];try{const cached=JSON.parse(localStorage.getItem(offlineKey)||'[]');if(Array.isArray(cached))offlineSnapshots=cached}catch{}
   offlineSnapshots=filterOfflineSnapshotsForPersonalForks(offlineSnapshots,plans,renderUserId);
   const offlineData=buildWorkoutOfflineSnapshots(programs,workoutsByVersion,versionById,offlineSnapshots);
   const workouts=offlineData.workouts;
   offlineSnapshots=offlineData.offlineSnapshots;
   try{localStorage.setItem(offlineKey,JSON.stringify(offlineSnapshots))}catch(error){console.warn('Não foi possível atualizar o cache offline do treino',error)}
   if(!isSameAccount())return;
   const activitiesQ=await renderDb.from('activities').select('activity_date,notes').eq('user_id',renderUserId).eq('sport','Musculação').order('activity_date',{ascending:false}).limit(500);
  if(!isSameAccount())return;
  if(activitiesQ.error){host.innerHTML='<div class="training-empty"><h3>Não foi possível carregar as últimas execuções</h3><p class="muted">'+esc(activitiesQ.error.message)+'</p></div>';return}
  const activityDateBySession=buildActivityDateBySession(activitiesQ.data||[]);
  const sessionIds=[...activityDateBySession.keys()];
  const history=sessionIds.length?await renderDb.from('training_sessions').select('id,program_id,subworkout_id').eq('athlete_id',renderUserId).eq('status','completed').not('finished_at','is',null).in('id',sessionIds):{data:[],error:null};
  if(!isSameAccount())return;
  if(history.error){host.innerHTML='<div class="training-empty"><h3>Não foi possível carregar as últimas execuções</h3><p class="muted">'+esc(history.error.message)+'</p></div>';return}
  const historicalSubworkoutIds=[...new Set((history.data||[]).map(item=>item.subworkout_id).filter(Boolean))];
  const historicalSubworkouts=historicalSubworkoutIds.length?await renderDb.from('training_subworkouts').select('id,title,identity_id').in('id',historicalSubworkoutIds):{data:[],error:null};
  if(!isSameAccount())return;
  if(historicalSubworkouts.error){host.innerHTML='<div class="training-empty"><h3>Não foi possível relacionar as execuções anteriores</h3><p class="muted">'+esc(historicalSubworkouts.error.message)+'</p></div>';return}
  const lastExecution=buildLastExecutionIndex(history.data||[],activityDateBySession,historicalSubworkouts.data||[],workoutHistoryKey);
  sortWorkoutsByLastExecution(workouts,lastExecution,lastExecutionForWorkout);
  // Carrega o catálogo em lote para escolher uma imagem que represente o foco muscular do treino.
  const catalogIds=[...new Set(workouts.flatMap(({exercises})=>exercises.map(x=>x.catalog_exercise_id).filter(Boolean).map(String)))];
  let catalogById=new Map();
  if(catalogIds.length){
   try{
    const catalogQuery=await renderDb.from('training_exercise_catalog')
     .select('id,demonstration_image_url,primary_muscles,category')
     .in('id',catalogIds);
    if(!isSameAccount())return;
    if(!catalogQuery.error)catalogById=new Map((catalogQuery.data||[]).map(item=>[String(item.id),item]));
   }catch(error){console.warn('Não foi possível carregar imagens representativas do catálogo',error)}
  }
  const representativeImage=(workout,exercises)=>selectRepresentativeImage(workout,exercises,catalogById,{muscleFocus,normalizeMuscle});
  const cards=workouts.map(({program:p,workout,exercises})=>{
   const thumb=representativeImage(workout,exercises);
   const category=programCategory(p.description),last=lastExecutionForWorkout(p.id,workout,lastExecution);
   const lastDate=dateLabel(last);
   return renderOwnedWorkoutCardMarkup({program:p,workout,exercises,thumbnail:thumb,category,lastDate},{normalizeHumanText,escapeHtml:esc});
  });
  host.innerHTML=cards.length?'<div class="training-list">'+cards.join('')+'</div>':'<div class="training-empty"><h3>Nenhum treino cadastrado</h3><p class="muted">Os programas ativos ainda não possuem treinos.</p></div>';
  host.querySelectorAll('[data-start-training]').forEach(button=>button.onclick=()=>runWorkoutStart(button,()=>startListedWorkout(button.dataset.startTraining,button.dataset.version,button.dataset.workout)));
 }
 async function copyPublicProgram(id,expectedUserId=userRef()?.id,expectedDb=dbRef()){
  const isSameAccount=()=>userRef()?.id===expectedUserId;
  if(!expectedUserId||!expectedDb||!isSameAccount())return false;
  if(await showWorkoutDialog({title:'Adicionar cópia?',message:'Será criada uma cópia independente deste programa no seu perfil. Você poderá editá-la sem alterar o programa público original.',confirmLabel:'Adicionar cópia',cancelLabel:'Cancelar'})!==true)return;
  if(!isSameAccount())return false;
  const {error}=await expectedDb.rpc('nexfit_copy_public_program',{p_program:id});
  if(!isSameAccount())return false;
  if(error){const message=error.message||String(error);await showWorkoutDialog({title:'Não foi possível copiar o programa',message:/nexfit_copy_public_program|function.*exist|schema cache|42883/i.test(message)?'A função de cópia ainda não está instalada no Supabase. Execute supabase-public-program-models.sql no SQL Editor.':message,confirmLabel:'Entendi',danger:true});return false}
  activeTrainingTab='mine';await showWorkoutDialog({title:'Cópia adicionada',message:'O programa foi copiado para seu perfil. Você poderá editá-lo em Gerenciar Programas de Treino.',confirmLabel:'Continuar'});await home();
 }

 async function runWorkoutStart(button,start){
  if(!button||button.disabled)return false;
  const expectedUserId=userRef()?.id,copy=button.querySelector('.training-card-copy small'),originalText=copy?.textContent;
  button.disabled=true;button.setAttribute('aria-busy','true');button.classList.add('is-loading');
  if(copy)copy.textContent='Carregando treino…';
  try{return await start()}
  catch(error){
   console.error('[NEXFIT] Falha inesperada ao iniciar treino',error);
   if(userRef()?.id===expectedUserId)await showWorkoutDialog({title:'Não foi possível iniciar o treino',message:error?.message||'Ocorreu uma falha inesperada ao preparar o treino. Tente novamente.',confirmLabel:'Entendi',danger:true});
   return false;
  }finally{
   if(button.isConnected){button.disabled=false;button.removeAttribute('aria-busy');button.classList.remove('is-loading');if(copy?.isConnected)copy.textContent=originalText||'Toque para iniciar'}
  }
 }
 async function startOfflineWorkout(workoutId,expectedUserId=userRef()?.id){
  const user=userRef();if(!user||user.id!==expectedUserId)return false;let cached=[];
  try{cached=JSON.parse(localStorage.getItem('nexfit-offline-workouts:'+String(expectedUserId))||'[]')}catch{}
  const snapshot=cached.find(x=>String(x.subworkout?.id)===String(workoutId));
  if(!snapshot||!snapshot.exercises?.length){await showWorkoutDialog({title:'Treino indisponível offline',message:'Este treino não está salvo neste aparelho. Abra-o com internet antes de iniciar para preparar a cópia offline.',confirmLabel:'Entendi'});return false}
  current=snapshot.program;version=snapshot.version;subworkouts=snapshot.subworkouts||[snapshot.subworkout];
  await startSession(workoutId,snapshot.exercises,expectedUserId,dbRef());
 }

 async function startListedWorkout(programId,versionId,workoutId){
  const db=dbRef(),user=userRef(),userId=user?.id,isSameAccount=()=>userRef()?.id===userId;
  const program=plans.find(p=>String(p.id)===String(programId)&&canManageProgramLocally(p)&&p.status==='active');
  if(!db||!userId||!program){await showWorkoutDialog({title:'Programa não está ativo',message:'Não foi possível localizar um programa ativo para iniciar este treino.',confirmLabel:'Entendi'});return false}
  if(!navigator.onLine||window.__nexfitOfflineMode)return startOfflineWorkout(workoutId,userId);
  const key='nexfit-offline-workouts:'+String(userId);let cached=[];
  try{cached=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
  const snapshot=cached.find(x=>String(x.subworkout?.id)===String(workoutId));
  let vq,sq;
  try{
   vq=await db.from('training_program_versions').select('*').eq('id',versionId).maybeSingle();
   if(!isSameAccount())return false;
   if(vq.error||!vq.data){if(snapshot)return startOfflineWorkout(workoutId,userId);await showWorkoutDialog({title:'Não foi possível carregar a versão',message:vq.error?.message||'A versão deste programa não foi encontrada.',confirmLabel:'Entendi',danger:true});return false}
   sq=await db.from('training_subworkouts').select('*').eq('version_id',versionId).order('position');
   if(!isSameAccount())return false;
   if(sq.error){if(snapshot)return startOfflineWorkout(workoutId,userId);await showWorkoutDialog({title:'Não foi possível carregar os treinos',message:sq.error.message,confirmLabel:'Entendi',danger:true});return false}
  }catch{if(!isSameAccount())return false;if(snapshot)return startOfflineWorkout(workoutId,userId);await showWorkoutDialog({title:'Sem conexão',message:'Não foi possível iniciar este treino e não há uma cópia offline disponível. Conecte-se à internet e tente novamente.',confirmLabel:'Entendi'});return false}
  if(!isSameAccount())return false;
  current=program;version=vq.data;subworkouts=sq.data||[];
  await startSession(workoutId,snapshot?.exercises||null,userId,db);
 }


 let weeklyScheduleWeekOffset=0,weeklyScheduleAthleteId='',weeklyScheduleRenderGeneration=0;
 async function renderWeeklySchedule(){
  const host=$('weeklyTrainingSchedule'),u=userRef(),db=dbRef();
  if(!host||!u||!db)return;
  const renderUserId=u.id,renderGeneration=++weeklyScheduleRenderGeneration,isCurrent=()=>userRef()?.id===renderUserId&&weeklyScheduleRenderGeneration===renderGeneration;
  const detectedTimeZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
  const isProfessional=(u.user_metadata?.account_type||'athlete')==='professional';
  let targetAthleteId=renderUserId,professionalAthleteIds=[],professionalAthletes=[];
  host.hidden=false;
  if(isProfessional){
   const [accessQuery,partiesQuery]=await Promise.all([
    db.from('athlete_professional_access').select('athlete_id')
     .eq('professional_id',renderUserId).eq('status','active').eq('can_view_history',true).order('athlete_id'),
    db.rpc('nexfit_assessment_parties')
   ]);
   if(!isCurrent())return;
   if(accessQuery.error){
    const week=getWeekRange(new Date(),weeklyScheduleWeekOffset,detectedTimeZone);
    host.innerHTML=renderWeeklyScheduleMarkup({week,notice:'Não foi possível confirmar os vínculos profissionais autorizados para consultar agendas.'});return;
   }
   professionalAthleteIds=[...new Set((accessQuery.data||[]).map(link=>String(link.athlete_id||'')).filter(Boolean))];
   const allowedAthleteIds=new Set(professionalAthleteIds);
   const partyNames=new Map((Array.isArray(partiesQuery.data)?partiesQuery.data:[])
    .filter(party=>party?.party_role==='athlete'&&allowedAthleteIds.has(String(party.party_id||'')))
    .map(party=>[String(party.party_id),String(party.display_name||'').trim()]));
   professionalAthletes=professionalAthleteIds.map(athlete_id=>({athlete_id,display_name:partyNames.get(athlete_id)||''}));
   if(!professionalAthleteIds.length){
    const week=getWeekRange(new Date(),weeklyScheduleWeekOffset,detectedTimeZone);
    host.innerHTML=renderWeeklyScheduleMarkup({week,notice:'Nenhum atleta com vínculo ativo e permissão de consulta ao histórico.'});return;
   }
   if(!professionalAthleteIds.includes(weeklyScheduleAthleteId))weeklyScheduleAthleteId=professionalAthleteIds[0];
   targetAthleteId=weeklyScheduleAthleteId;
  }
  if(!navigator.onLine||window.__nexfitOfflineMode){
   const week=getWeekRange(new Date(),weeklyScheduleWeekOffset,detectedTimeZone);
   host.innerHTML=renderWeeklyScheduleMarkup({week,notice:'A agenda precisa de conexão para carregar os dados com segurança. Ela não usa uma cópia offline compartilhada entre contas.'});
   return;
  }
  host.innerHTML='<div class="training-empty">Carregando agenda semanal…</div>';
  let professionalOverviewMarkup='',exerciseDetailByAthlete={},exerciseDetailError=false,exerciseVolumeByAthlete={},exerciseVolumeError=false;
  if(isProfessional){
   const overviewNow=new Date(),overviewSince=new Date(overviewNow.getTime()-30*86400000).toISOString();
   const overviewPlanFrom=new Date(overviewNow.getTime()-8*86400000).toISOString().slice(0,10);
   const overviewPlanTo=new Date(overviewNow.getTime()+7*86400000).toISOString().slice(0,10);
   const overviewSessionSince=new Date(overviewNow.getTime()-8*86400000).toISOString();
   const [overviewQuery,plannedQuery,timeZoneQuery,adherenceSessionsQuery]=await Promise.all([
    db.from('training_sessions').select('id,athlete_id,started_at,status')
     .in('athlete_id',professionalAthleteIds).eq('status','completed')
     .gte('started_at',overviewSince).order('started_at',{ascending:false}).limit(5000),
    db.from('training_schedule_slots').select('athlete_id,planned_for,subworkout_id,status')
     .in('athlete_id',professionalAthleteIds).gte('planned_for',overviewPlanFrom).lte('planned_for',overviewPlanTo).limit(5000),
    db.from('athlete_time_zone_preferences').select('athlete_id,time_zone')
     .in('athlete_id',professionalAthleteIds),
    db.from('training_sessions').select('id,athlete_id,started_at,status,subworkout_id')
     .in('athlete_id',professionalAthleteIds).eq('status','completed')
     .gte('started_at',overviewSessionSince).lte('started_at',overviewNow.toISOString()).limit(5000)
   ]);
   if(!isCurrent())return;
   const adherenceError=Boolean(plannedQuery.error||timeZoneQuery.error||adherenceSessionsQuery.error)
    ||!Array.isArray(plannedQuery.data)||!Array.isArray(timeZoneQuery.data)||!Array.isArray(adherenceSessionsQuery.data);
   const adherenceByAthlete={};
   if(!adherenceError){
    const allowedIds=new Set(professionalAthleteIds);
    const zones=new Map(timeZoneQuery.data.filter(row=>allowedIds.has(String(row.athlete_id||''))).map(row=>[String(row.athlete_id),String(row.time_zone||'').trim()]));
    const slots=plannedQuery.data.filter(row=>allowedIds.has(String(row.athlete_id||''))&&row.status==='planned');
    const completed=adherenceSessionsQuery.data.filter(row=>allowedIds.has(String(row.athlete_id||''))&&row.status==='completed');
    professionalAthleteIds.forEach(athleteId=>{
     const timeZone=zones.get(athleteId);
     if(!timeZone){adherenceByAthlete[athleteId]={status:'timezone-missing'};return}
     try{
      const result=summarizeWeeklyAdherence({
       plannedSessions:slots.filter(row=>String(row.athlete_id)===athleteId).map(row=>({date:row.planned_for,subworkoutId:row.subworkout_id})),
       completedSessions:completed.filter(row=>String(row.athlete_id)===athleteId),
       referenceDate:overviewNow,timeZone
      });
      adherenceByAthlete[athleteId]=result.available
       ?{status:'available',percent:result.percent,completedCount:result.completedCount,dueCount:result.dueCount}
       :{status:result.reason==='no-plan'?'no-plan':'unavailable'};
     }catch{adherenceByAthlete[athleteId]={status:'unavailable'}}
    });
   }
   const performanceSince=new Date(overviewNow.getTime()-60*86400000).toISOString();
   const [performanceLinksQuery,performanceSessionsQuery]=await Promise.all([
    db.rpc('nexfit_professional_history_session_links',{p_athlete_ids:professionalAthleteIds,p_since:performanceSince}),
    db.from('training_sessions').select('id,athlete_id,started_at,status')
     .in('athlete_id',professionalAthleteIds).eq('status','completed')
     .gte('started_at',performanceSince).lte('started_at',overviewNow.toISOString()).order('started_at',{ascending:true}).limit(10000)
   ]);
   if(!isCurrent())return;
   let performanceSessions=[],performanceLogs=[],performanceExerciseById=new Map();
   let performanceByAthlete={},performanceError=Boolean(performanceLinksQuery.error||performanceSessionsQuery.error)
    ||!Array.isArray(performanceLinksQuery.data)||!Array.isArray(performanceSessionsQuery.data);
   if(!performanceError){
    const allowedIds=new Set(professionalAthleteIds),linkedSessions=new Set();
    performanceLinksQuery.data.forEach(link=>{
     const athleteId=String(link.athlete_id||''),sessionId=String(link.session_id||'');
     if(allowedIds.has(athleteId)&&sessionId)linkedSessions.add(athleteId+'|'+sessionId);
    });
    performanceSessions=performanceSessionsQuery.data.filter(session=>
     allowedIds.has(String(session.athlete_id||''))&&linkedSessions.has(String(session.athlete_id)+'|'+String(session.id))
    );
    const performanceSessionIds=[...new Set(performanceSessions.map(session=>String(session.id)))];
    if(performanceSessionIds.length){
     const performanceLogsQuery=await db.from('training_set_logs')
      .select('session_id,exercise_id,load_kg,reps_completed')
      .in('session_id',performanceSessionIds).limit(30000);
     if(!isCurrent())return;
     if(performanceLogsQuery.error||!Array.isArray(performanceLogsQuery.data))performanceError=true;
     else{
      performanceLogs=performanceLogsQuery.data;
      const exerciseIds=[...new Set(performanceLogsQuery.data.map(log=>String(log.exercise_id||'')).filter(Boolean))];
      const performanceExercisesQuery=exerciseIds.length
       ?await db.from('training_exercises').select('id,name').in('id',exerciseIds)
       :{data:[],error:null};
      if(!isCurrent())return;
      if(performanceExercisesQuery.error||!Array.isArray(performanceExercisesQuery.data))performanceError=true;
      else{
       const exerciseById=new Map(performanceExercisesQuery.data.map(exercise=>[String(exercise.id),{name:exercise.name}]));
       performanceExerciseById=exerciseById;
       const performanceCore=window.NexfitProfessionalAthletePerformance;
       const result=performanceCore?.summarizePerformance({athletes:professionalAthletes,sessions:performanceSessions,logs:performanceLogs,exerciseById:performanceExerciseById,now:overviewNow});
       if(!result?.available)performanceError=true;
       else performanceByAthlete=result.byAthlete;
      }
     }
    }else performanceByAthlete=Object.fromEntries(professionalAthleteIds.map(id=>[id,{status:'insufficient',improved:0,stable:0,declined:0,comparedExercises:0}]));
   }
   if(!performanceError&&typeof window.NexfitProfessionalAthleteExerciseDetail?.summarizeExerciseHistory==='function'){
    try{
     const detailCore=window.NexfitProfessionalAthleteExerciseDetail;
     const detailResult=detailCore.summarizeExerciseHistory({athletes:professionalAthletes,sessions:performanceSessions,logs:performanceLogs,exerciseById:performanceExerciseById,now:overviewNow,days:60,maxExercises:20,maxSessions:12});
     if(detailResult?.available)exerciseDetailByAthlete=detailResult.byAthlete;else exerciseDetailError=true;
     const volumeResult=detailCore.summarizeExerciseVolume({athletes:professionalAthletes,sessions:performanceSessions,logs:performanceLogs,exerciseById:performanceExerciseById,now:overviewNow,days:60,maxExercises:20});
     if(volumeResult?.available)exerciseVolumeByAthlete=volumeResult.byAthlete;else exerciseVolumeError=true;
    }catch{exerciseDetailError=true;exerciseVolumeError=true}
   }else if(performanceError){exerciseDetailError=true;exerciseVolumeError=true}
   professionalOverviewMarkup=window.NexfitProfessionalAthleteOverview?.renderProfessionalAthleteOverview({
    athletes:professionalAthletes,sessions:Array.isArray(overviewQuery.data)?overviewQuery.data:[],now:overviewNow,
    error:Boolean(overviewQuery.error)||!Array.isArray(overviewQuery.data),adherenceByAthlete,adherenceError,
    performanceByAthlete,performanceError,exerciseDetailByAthlete,exerciseDetailError,exerciseVolumeByAthlete,exerciseVolumeError
   })||'';
  }
  const preferenceQuery=await db.from('athlete_time_zone_preferences').select('time_zone').eq('athlete_id',targetAthleteId).maybeSingle();
  if(!isCurrent())return;
  const missingTimeZoneTable=preferenceQuery.error&&/athlete_time_zone_preferences|PGRST205|42P01|schema cache/i.test(preferenceQuery.error.message||'');
  const timeZone=preferenceQuery.error?'':(preferenceQuery.data?.time_zone||'');
  const week=getWeekRange(new Date(),weeklyScheduleWeekOffset,timeZone||detectedTimeZone);
  const allPrograms=isProfessional?[]:plans.filter(p=>String(p.athlete_id)===String(targetAthleteId));
  const programs=allPrograms.filter(p=>p.status==='active'&&p.current_version_id);
  const versionIds=[...new Set(programs.map(p=>String(p.current_version_id)))];
  const slotsQuery=await db.from('training_schedule_slots')
   .select('id,athlete_id,program_id,version_id,subworkout_id,planned_for,status')
   .eq('athlete_id',targetAthleteId).gte('planned_for',week.start).lte('planned_for',week.end).order('planned_for');
  if(!isCurrent())return;
  if(slotsQuery.error){
   const missing=/training_schedule_slots|PGRST205|42P01|schema cache/i.test(slotsQuery.error.message||'');
   host.innerHTML=renderWeeklyScheduleMarkup({week,notice:missing?'A agenda está preparada, mas a estrutura segura ainda aguarda ativação no banco. Nenhum dado foi gravado.':'Não foi possível consultar a agenda. Verifique a conexão e tente novamente.'});
   return;
  }
  if(!Array.isArray(slotsQuery.data)){
   host.innerHTML=renderWeeklyScheduleMarkup({week,notice:'Não foi possível confirmar os dados da agenda. Nenhum cálculo parcial foi exibido.'});return;
  }
  const slotRows=slotsQuery.data;
  const allVersionIds=[...new Set(versionIds.concat(slotRows.map(slot=>String(slot.version_id))))];
  const workoutsQuery=!isProfessional&&allVersionIds.length
   ?await db.from('training_subworkouts').select('id,title,version_id').in('version_id',allVersionIds).order('position')
   :{data:[],error:null};
  if(!isCurrent())return;
  if(workoutsQuery.error){
   host.innerHTML=renderWeeklyScheduleMarkup({week,notice:'Não foi possível carregar os treinos dos programas ativos.'});
   return;
  }
  const programById=new Map(allPrograms.map(p=>[String(p.id),p]));
  const programByVersion=new Map(programs.map(p=>[String(p.current_version_id),p]));
  if(!Array.isArray(workoutsQuery.data)){
   host.innerHTML=renderWeeklyScheduleMarkup({week,notice:'Não foi possível confirmar os treinos dos programas.'});return;
  }
  const subworkouts=workoutsQuery.data;
  const subworkoutById=new Map(subworkouts.map(w=>[String(w.id),w]));
  const workouts=subworkouts.map(w=>({id:w.id,title:w.title,version_id:w.version_id,program_id:programByVersion.get(String(w.version_id))?.id})).filter(w=>w.program_id);
  const slots=slotRows.map(slot=>({
   ...slot,
   program_title:isProfessional?'Programa do atleta':(programById.get(String(slot.program_id))?.title||'Programa arquivado'),
   workout_title:isProfessional?'Treino planejado':(subworkoutById.get(String(slot.subworkout_id))?.title||'Treino')
  }));
  let adherence=null;
  if(timeZone){
   const fromDate=weeklyScheduleView.shiftDate(week.start,-1),toDate=weeklyScheduleView.shiftDate(week.end,1);
   const sessionsQuery=await db.from('training_sessions')
    .select('id,started_at,status,subworkout_id')
    .eq('athlete_id',targetAthleteId).eq('status','completed')
    .gte('started_at',fromDate+'T00:00:00Z').lte('started_at',toDate+'T23:59:59Z');
   if(!isCurrent())return;
   if(sessionsQuery.error||!Array.isArray(sessionsQuery.data))adherence={available:false,reason:'incomplete-data'};
   else adherence=summarizeWeeklyAdherence({
    plannedSessions:slots.filter(slot=>slot.status!=='cancelled').map(slot=>({date:slot.planned_for,subworkoutId:slot.subworkout_id})),
    completedSessions:sessionsQuery.data,referenceDate:new Date(),timeZone
   });
  }
  const weekIsEditable=week.end>=week.today;
  const canEdit=!isProfessional&&weekIsEditable&&Boolean(timeZone);
  const notices=[];
  if(isProfessional)notices.push('Visualização somente leitura. O planejamento permanece sob controle do atleta.');
  if(!weekIsEditable)notices.push('Semanas anteriores são somente para consulta. O histórico não pode ser reescrito.');
  else if(!timeZone&&!preferenceQuery.error)notices.push('Confirme seu fuso horário para adicionar, remarcar ou cancelar treinos.');
  if(missingTimeZoneTable)notices.push('A preferência de fuso horário ainda aguarda ativação no banco; a aderência não será calculada.');
  else if(preferenceQuery.error)notices.push('Não foi possível consultar a preferência de fuso horário.');
  host.innerHTML=(isProfessional?professionalOverviewMarkup+weeklyScheduleView.renderProfessionalAthleteSelector(professionalAthletes,targetAthleteId):'')+renderWeeklyScheduleMarkup({
   week,slots,programs,workouts,canEdit,canManageExisting:!isProfessional&&Boolean(timeZone)&&canEdit,notice:notices.join(' '),
   timeZone,detectedTimeZone,showTimeZoneSetup:!isProfessional&&!preferenceQuery.error,timeZoneReadOnly:isProfessional,adherence
  });
  const athleteSelect=$('weeklyScheduleAthleteSelect');
  if(athleteSelect)athleteSelect.onchange=()=>{weeklyScheduleAthleteId=athleteSelect.value;weeklyScheduleWeekOffset=0;renderWeeklySchedule()};
  host.querySelectorAll('[data-agenda-week]').forEach(button=>button.onclick=()=>{
   const delta=Number(button.dataset.agendaWeek);
   weeklyScheduleWeekOffset=delta===0?0:weeklyScheduleWeekOffset+delta;
   renderWeeklySchedule();
  });
  host.querySelectorAll('[data-agenda-reschedule]').forEach(form=>form.addEventListener('submit',async event=>{
   event.preventDefault();
   if(!isCurrent()||!navigator.onLine)return;
   const date=form.querySelector('[data-agenda-reschedule-date]').value;
   if(!date||date<week.start||date<=week.today||date>week.end){
    await showWorkoutDialog({title:'Data indisponível',message:'Só é possível remarcar para outro dia futuro desta semana.',confirmLabel:'Entendi'});return;
   }
   const save=form.querySelector('button[type="submit"]');if(save)save.disabled=true;
   const result=await db.from('training_schedule_slots').update({planned_for:date}).eq('id',form.dataset.agendaReschedule);
   if(!isCurrent())return;
   if(result.error){
    await showWorkoutDialog({title:'Não foi possível remarcar',message:result.error.message||'Somente treinos futuros podem ser remarcados.',confirmLabel:'Entendi',danger:true});
    if(save)save.disabled=false;return;
   }
   await renderWeeklySchedule();
  }));
  host.querySelectorAll('[data-agenda-cancel]').forEach(button=>button.onclick=async()=>{
   if(!isCurrent()||!navigator.onLine)return;
   if(await showWorkoutDialog({title:'Cancelar treino planejado?',message:'O treino será marcado como cancelado. O registro ficará preservado e não contará como planejamento ativo.',confirmLabel:'Cancelar treino',cancelLabel:'Manter na agenda'})!==true)return;
   const result=await db.from('training_schedule_slots').update({status:'cancelled'}).eq('id',button.dataset.agendaCancel);
   if(!isCurrent())return;
   if(result.error){
    await showWorkoutDialog({title:'Não foi possível cancelar',message:result.error.message||'Somente treinos futuros podem ser cancelados.',confirmLabel:'Entendi',danger:true});return;
   }
   await renderWeeklySchedule();
  });
  const timeZoneForm=$('weeklyScheduleTimeZoneForm');
  if(timeZoneForm)timeZoneForm.addEventListener('submit',async event=>{
   event.preventDefault();
   if(!isCurrent()||!navigator.onLine)return;
   const zone=$('weeklyScheduleTimeZone').value.trim();
   try{new Intl.DateTimeFormat('en-US',{timeZone:zone}).format(new Date())}
   catch{await showWorkoutDialog({title:'Fuso horário inválido',message:'Informe um nome IANA válido, como America/Fortaleza ou America/Sao_Paulo.',confirmLabel:'Entendi'});return}
   const save=timeZoneForm.querySelector('button[type="submit"]');if(save)save.disabled=true;
   const result=preferenceQuery.data
    ?await db.from('athlete_time_zone_preferences').update({time_zone:zone}).eq('athlete_id',renderUserId)
    :await db.from('athlete_time_zone_preferences').insert({athlete_id:renderUserId,time_zone:zone});
   if(!isCurrent())return;
   if(result.error){
    await showWorkoutDialog({title:'Não foi possível salvar o fuso',message:result.error.message||'Tente novamente.',confirmLabel:'Entendi',danger:true});
    if(save)save.disabled=false;return;
   }
   weeklyScheduleWeekOffset=0;
   await renderWeeklySchedule();
  });
  const form=$('weeklyScheduleForm');
  if(!form)return;
  const programSelect=$('weeklyScheduleProgram'),workoutSelect=$('weeklyScheduleWorkout');
  const filterWorkouts=()=>{
   const options=Array.from(workoutSelect.options).filter(option=>option.value);
   options.forEach(option=>{option.hidden=option.dataset.programId!==programSelect.value});
   const available=options.find(option=>option.dataset.programId===programSelect.value);
   workoutSelect.value=available?.value||'';
  };
  programSelect.onchange=filterWorkouts;
  filterWorkouts();
  form.onsubmit=async event=>{
   event.preventDefault();
   if(!isCurrent()||!navigator.onLine)return;
   const date=$('weeklyScheduleDate').value,selected=workoutSelect.selectedOptions[0];
   if(!date||date<week.start||date>week.end||!selected||selected.dataset.programId!==programSelect.value){
    await showWorkoutDialog({title:'Confira o planejamento',message:'Selecione uma data desta semana, um programa e um treino válido.',confirmLabel:'Entendi'});return;
   }
   const save=$('weeklyScheduleSave');if(save)save.disabled=true;
   const requestedWeeks=Number($('weeklyScheduleRepeat')?.value||1);
   const repeatWeeks=Math.min(12,Math.max(1,Number.isFinite(requestedWeeks)?Math.floor(requestedWeeks):1));
   const newSlots=Array.from({length:repeatWeeks},(_,index)=>({
    athlete_id:renderUserId,program_id:programSelect.value,version_id:selected.dataset.versionId,
    subworkout_id:selected.value,planned_for:weeklyScheduleView.shiftDate(date,index*7),created_by:renderUserId
   }));
   const result=await db.from('training_schedule_slots').insert(newSlots);
   if(!isCurrent())return;
   if(result.error){
    const duplicate=result.error.code==='23505';
    await showWorkoutDialog({title:'Não foi possível adicionar o treino',message:duplicate?'Uma das semanas já contém esse treino nessa data. Nenhum dos slots foi adicionado; escolha outra data ou treino.':(result.error.message||'Tente novamente.'),confirmLabel:'Entendi',danger:true});
    if(save)save.disabled=false;return;
   }
   await showWorkoutDialog({title:'Treino planejado',message:newSlots.length===1?'O treino foi adicionado à sua agenda semanal.':newSlots.length+' treinos foram adicionados às próximas semanas.',confirmLabel:'Continuar'});
   if(!isCurrent())return;
   await renderWeeklySchedule();
  };
 }
 async function home(){
  const db=dbRef(),u=userRef();if(!db||!u){shell('Meus Treinos','<div class="panel muted">Faça login para acessar seus programas.</div>');return}
  const isSameAccount=()=>userRef()?.id===u.id;
  if(session){if(sessionView==='exercise'){shell('Executando exercício','<div id="sessionExercises"></div>');renderSessionStep();if(activeRest)restoreActiveRestUI()}else renderExercisePicker();return}
  if(restoreUserId!==u.id){restoreUserId=u.id;restoreAttempted=false;restorePromise=null;restoreGeneration++}
  if(!restoreAttempted){restoreAttempted=true;restorePromise=restoreWorkoutState()}if(restorePromise){const pending=restorePromise;const restored=await pending;if(!isSameAccount())return;if(restorePromise===pending)restorePromise=null;if(restored)return}
  shell('Meus Treinos',renderWorkoutHomeMarkup(activeTrainingTab,field));
  section.classList.add('training-gallery');section.querySelector('.sectionhead')?.remove();
  const pendingCompleted=pendingCompletedWorkout(u.id);
  if(pendingCompleted){
   const notice=document.createElement('div');notice.id='workoutSyncStatus';notice.className='workout-sync-status pending';notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
   notice.textContent='Treino concluído salvo neste aparelho. A sincronização ainda não foi confirmada. Mantenha os dados locais; o aplicativo tentará novamente quando houver conexão.';
   section.insertBefore(notice,section.firstChild);
  }
  section.querySelectorAll('[data-training-tab]').forEach(b=>b.onclick=()=>{activeTrainingTab=b.dataset.trainingTab;home()});
  $('createProgram').onclick=createProgram;$('createForAthlete').onclick=createProgramForAthlete;$('createWorkout').onclick=createWorkout;$('requestAccess').onclick=requestAccess;
  const accountType=u.user_metadata?.account_type||'athlete';if(accountType!=='professional')$('professionalRequestControls').style.display='none';
  // Painéis recolhidos são carregados somente quando abertos, evitando consultas que o usuário ainda não solicitou.
  const trainingDetails=$('trainingManagementDetails');let trainingManagementLoaded=false,trainingManagementLoading=false;
  trainingDetails?.addEventListener('toggle',()=>{
   if(!trainingDetails.open||trainingManagementLoaded||trainingManagementLoading)return;
   trainingManagementLoading=true;
   Promise.resolve(renderTrainingManagement()).finally(()=>{trainingManagementLoading=false;trainingManagementLoaded=true});
  });
  const professionalDetails=$('professionalAccessDetails');const professionalPanelState=new Set();
  const loadProfessionalPanel=async()=>{
   if(professionalPanelState.has('loaded')||professionalPanelState.has('loading')||!professionalDetails?.open||!isSameAccount())return;
   professionalPanelState.add('loading');
   try{
    const [nq,aq]=await Promise.all([
     db.from('app_notifications').select('title,body,created_at').order('created_at',{ascending:false}).limit(8),
     db.from('athlete_professional_access').select('id,professional_id,athlete_id,status,can_view_history,can_manage_programs')
    ]);
    if(!isSameAccount())return;
    if($('notifications'))$('notifications').innerHTML=nq.error?'Não foi possível carregar notificações.':(nq.data||[]).map(n=>'<div class="item"><strong>'+esc(n.title)+'</strong><p class="muted">'+esc(n.body)+'</p></div>').join('')||'Nenhuma notificação.';
    if(aq.error){$('accessList').textContent='Não foi possível carregar os acessos profissionais.'}
    else{
     const canPrescribe=(aq.data||[]).some(a=>a.professional_id===u.id&&a.status==='active'&&a.can_manage_programs);
     if(canPrescribe)$('professionalProgramFields').style.display='block';
     $('accessList').innerHTML=(aq.data||[]).map(a=>'<div class="item"><strong>'+(a.professional_id===u.id?'Acesso solicitado':'Profissional')+'</strong> · '+esc(a.status)+' <span class="muted">Histórico: '+(a.can_view_history?'sim':'não')+' · Programas: '+(a.can_manage_programs?'sim':'não')+'</span>'+(a.athlete_id===u.id&&a.status==='pending'?'<button class="btn" data-approve="'+a.id+'">Aprovar</button><button class="btn alt" data-reject="'+a.id+'">Recusar</button>':'')+'</div>').join('')||'Nenhum acesso profissional.';
     section.querySelectorAll('[data-approve]').forEach(b=>b.onclick=()=>decideAccess(b.dataset.approve,true));
     section.querySelectorAll('[data-reject]').forEach(b=>b.onclick=()=>decideAccess(b.dataset.reject,false));
    }
    professionalPanelState.add('loaded');
   }catch{
    if(!isSameAccount())return;
    if($('notifications'))$('notifications').textContent='Não foi possível carregar notificações.';
    if($('accessList'))$('accessList').textContent='Não foi possível carregar os acessos profissionais.';
   }finally{professionalPanelState.delete('loading')}
  };
  professionalDetails?.addEventListener('toggle',()=>{if(professionalDetails.open)loadProfessionalPanel()});
  const q=await db.from('training_programs').select('*').order('updated_at',{ascending:false});
  if(!isSameAccount())return;
  if(q.error){
   window.__nexfitOfflineMode=true;
   try{plans=JSON.parse(localStorage.getItem('nexfit-offline-programs:'+u.id)||'[]')}catch{plans=[]}
   if(activeTrainingTab==='agenda'){
    $('weeklyTrainingSchedule').hidden=false;$('exerciseEvolution').hidden=true;$('programSearch').parentElement.hidden=true;$('programList').hidden=true;
    await renderWeeklySchedule();return;
   }
   if(!plans.length){$('programList').textContent='Não foi possível carregar os programas. Conecte-se à internet e tente novamente.';return}
   $('programList').innerHTML='<p class="muted">Modo offline · programas salvos neste aparelho.</p>';
   $('exerciseEvolution').hidden=true;$('weeklyTrainingSchedule').hidden=true;$('programSearch').parentElement.hidden=false;$('programList').hidden=false;
   await renderProgramList();
   return;
  }
  plans=q.data||[];
  try{localStorage.setItem('nexfit-offline-programs:'+u.id,JSON.stringify(plans))}catch(error){console.warn('Não foi possível guardar os programas offline',error)}
  populateProgramSelectors();renderProgramManagement();if(!isSameAccount())return;
  const evolutionView=activeTrainingTab==='evolution',agendaView=activeTrainingTab==='agenda';
  $('exerciseEvolution').hidden=!evolutionView;$('weeklyTrainingSchedule').hidden=!agendaView;
  $('programSearch').parentElement.hidden=evolutionView||agendaView;$('programList').hidden=evolutionView||agendaView;
  if(agendaView){
   await renderWeeklySchedule();if(!isSameAccount())return;
  }else if(evolutionView){
   try{
    if(typeof window.renderNexfitExerciseEvolution!=='function'){
     $('exerciseEvolution').textContent='Preparando histórico de evolução…';
     await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='./exercise-evolution.js?v=20261106.8';script.onload=resolve;script.onerror=()=>reject(new Error('Não foi possível carregar o módulo de evolução.'));document.head.append(script)});
    }
    if(typeof window.renderNexfitExerciseEvolution!=='function')throw new Error('O módulo de evolução não foi inicializado.');
    await window.renderNexfitExerciseEvolution($('exerciseEvolution'));if(!isSameAccount())return;
   }catch(error){if(!isSameAccount())return;$('exerciseEvolution').textContent=error.message||'Não foi possível abrir a evolução. Tente novamente.'}
  }else await renderProgramList();
  if(!isSameAccount())return;
  $('programSearch').oninput=()=>{const term=$('programSearch').value.toLocaleLowerCase('pt-BR');section.querySelectorAll('.training-card').forEach(card=>card.style.display=card.textContent.toLocaleLowerCase('pt-BR').includes(term)?'':'none')};

 }
 function populateProgramSelectors(){
  const select=$('workoutProgram');if(!select)return;
  const active=plans.filter(p=>canManageProgramLocally(p)&&p.status==='active'&&p.current_version_id);
  select.innerHTML=renderWorkoutProgramSelectorOptions(active,{escapeHtml:esc,programCategory,normalizeHumanText});
 }
 async function toggleProgramVisibility(id,expectedUserId=userRef()?.id,expectedDb=dbRef()){
  const p=plans.find(x=>String(x.id)===String(id)),db=expectedDb;
  const isSameAccount=()=>userRef()?.id===expectedUserId&&!!p&&canManageProgramLocally(p);
  if(!db||!expectedUserId||!isSameAccount())return false;
  const makePublic=!p.is_public;
  if(makePublic&&await showWorkoutDialog({title:'Tornar programa público?',message:'Este programa ficará visível em Treinos > Modelos para que outros usuários possam copiá-lo. Cada cópia será independente e não alterará o original.',confirmLabel:'Tornar público',cancelLabel:'Manter privado'})!==true)return;
  if(!isSameAccount())return false;
  const {error}=await db.from('training_programs').update({is_public:makePublic}).eq('id',p.id);
  if(!isSameAccount())return false;
  if(error){const message=error.message||String(error);await showWorkoutDialog({title:'Não foi possível alterar a visibilidade',message:/is_public|row.level security|42501/i.test(message)?'Confirme que supabase-public-program-models.sql foi executado no Supabase e que você pode gerenciar este programa.':message,confirmLabel:'Entendi',danger:true});return false}
  await home();
 }
 function renderProgramManagement(){
  const host=$('programManagement');if(!host)return;
  const renderUserId=userRef()?.id,renderDb=dbRef();
  if(!renderUserId||!renderDb)return;
  const active=plans.filter(p=>canManageProgramLocally(p)&&p.status==='active');
  host.innerHTML=renderProgramManagementMarkup(active,{normalizeHumanText,escapeHtml:esc,programCategory,editIcon,trashIcon});
  host.querySelectorAll('[data-manage-program]').forEach(b=>b.onclick=()=>openProgram(b.dataset.manageProgram,renderUserId,renderDb));
  host.querySelectorAll('[data-edit-program]').forEach(b=>b.onclick=()=>editProgram(b.dataset.editProgram,renderUserId,renderDb));
  host.querySelectorAll('[data-toggle-public]').forEach(b=>b.onclick=()=>toggleProgramVisibility(b.dataset.togglePublic,renderUserId,renderDb));
  host.querySelectorAll('[data-archive-program]').forEach(b=>b.onclick=()=>archiveProgram(b.dataset.archiveProgram,renderUserId,renderDb));
 }
 async function ensurePendingProgramVersion(programId,expectedUserId=userRef()?.id,expectedDb=dbRef()){
  const db=expectedDb,userId=expectedUserId;
  if(!db||!userId||userRef()?.id!==userId)return false;
  await openProgram(programId,userId,db);
  if(userRef()?.id!==userId||current?.id!==programId||!version)return false;
  if(version.status==='pending')return true;
  if(version.status!=='active'){
   await showWorkoutDialog({title:'Programa sem versão vigente',message:'Não é possível editar este programa porque ele não possui uma versão ativa.',confirmLabel:'Entendi',danger:true});
   return false;
  }
  await newVersion();
  if(userRef()?.id!==userId||current?.id!==programId||version?.status!=='pending'){
   await showWorkoutDialog({title:'Não foi possível preparar a edição',message:'A nova versão não foi preparada. Nenhuma alteração foi aplicada ao programa vigente.',confirmLabel:'Entendi',danger:true});
   return false;
  }
  return true;
 }
 async function openIsolatedWorkoutEdit(programId,identityId,title,expectedUserId=userRef()?.id,expectedDb=dbRef(),action='edit'){
  const ready=await ensurePendingProgramVersion(programId,expectedUserId,expectedDb);
  if(!ready)return false;
  const workout=subworkouts.find(item=>String(item.identity_id||'')===String(identityId||''));
  if(!workout){
   await showWorkoutDialog({title:'Treino não encontrado',message:'Não foi possível localizar este treino na nova versão. Reabra o gerenciamento e tente novamente.',confirmLabel:'Entendi',danger:true});
   return false;
  }
  if(action==='delete')return deleteSubworkout(workout.id);
  return openWorkoutEditor(workout.id,expectedUserId,expectedDb);
 }
 async function openIsolatedExerciseEdit(programId,subworkoutIdentity,exerciseIdentity,expectedUserId=userRef()?.id,expectedDb=dbRef(),action='edit'){
  const db=expectedDb,userId=expectedUserId;
  const ready=await ensurePendingProgramVersion(programId,userId,db);
  if(!ready)return false;
  const workout=subworkouts.find(item=>String(item.identity_id||'')===String(subworkoutIdentity||''));
  if(!workout){await showWorkoutDialog({title:'Treino não encontrado',message:'Não foi possível localizar o treino na nova versão.',confirmLabel:'Entendi',danger:true});return false}
  await openWorkoutEditor(workout.id,userId,db);
  if(userRef()?.id!==userId||current?.id!==programId||editorSubworkoutId!==workout.id)return false;
  if(action==='add')return addExercise(workout.id);
  const rows=await db.from('training_exercises').select('id,identity_id').eq('subworkout_id',workout.id);
  if(userRef()?.id!==userId||current?.id!==programId||editorSubworkoutId!==workout.id)return false;
  if(rows.error){await showWorkoutDialog({title:'Não foi possível localizar o exercício',message:rows.error.message,confirmLabel:'Entendi',danger:true});return false}
  const exercise=(rows.data||[]).find(item=>String(item.identity_id||'')===String(exerciseIdentity||''));
  if(!exercise){await showWorkoutDialog({title:'Exercício não encontrado',message:'O exercício não foi encontrado na nova versão.',confirmLabel:'Entendi',danger:true});return false}
  if(action==='delete')return deleteExercise(exercise.id);
  return editExercise(exercise.id);
 }
 async function renderTrainingManagement(){
  const host=$('trainingManagement');if(!host)return;
  const renderUserId=userRef()?.id,renderDb=dbRef(),isSameAccount=()=>userRef()?.id===renderUserId;
  if(!renderUserId||!renderDb)return;
  const programs=plans.filter(x=>canManageProgramLocally(x)&&x.status==='active'&&x.current_version_id);
  const versionIds=[...new Set(programs.map(p=>p.current_version_id).filter(Boolean))];
  const programByVersion=new Map(programs.map(p=>[String(p.current_version_id),p]));
  let workouts=[];
  if(versionIds.length){
   const query=await renderDb.from('training_subworkouts').select('id,version_id,identity_id,title,description,position').in('version_id',versionIds).order('position');
   if(!isSameAccount())return;
   if(query.error){
    host.innerHTML='<p class="muted">Não foi possível carregar os treinos para gerenciamento: '+esc(query.error.message)+'</p>';
    return;
   }
   workouts=query.data||[];
  }
  if(!isSameAccount())return;
  host.innerHTML=renderTrainingManagementMarkup(workouts,programByVersion,{normalizeHumanText,escapeHtml:esc,programCategory,editIcon,trashIcon});
  host.querySelectorAll('[data-edit-training]').forEach(b=>b.onclick=async()=>{if(!isSameAccount())return;await openIsolatedWorkoutEdit(b.dataset.editTraining,b.dataset.trainingIdentity,'',renderUserId,renderDb,'edit')});
  host.querySelectorAll('[data-delete-training]').forEach(b=>b.onclick=async()=>{if(!isSameAccount())return;await openIsolatedWorkoutEdit(b.dataset.deleteTraining,b.dataset.trainingIdentity,'',renderUserId,renderDb,'delete')});
 }

 
 async function createWorkout(){
  if(actionLocks.has('creatingWorkout'))return false;
  actionLocks.add('creatingWorkout');
  const button=$('createWorkout');if(button)button.disabled=true;
  try{
   const db=dbRef(),userId=userRef()?.id,isSameAccount=()=>userRef()?.id===userId;
   if(!db||!userId){await showWorkoutDialog({title:'Faça login',message:'Entre na sua conta para criar um treino.',confirmLabel:'Entendi'});return false}
   const selectedProgramId=String($('workoutProgram').value||'');
   const program=plans.find(p=>String(p.id)===selectedProgramId&&p.status==='active'&&canManageProgramLocally(p));
   const title=normalizeHumanText($('workoutTitle').value),description=normalizeHumanText($('workoutDescription').value)||null;
   if(!program){await showWorkoutDialog({title:'Selecione um programa',message:'Escolha um programa vigente antes de criar o treino.',confirmLabel:'Entendi'});return false}
   if(!title){await showWorkoutDialog({title:'Nome do treino',message:'Informe o nome do treino para continuar.',confirmLabel:'Entendi'});return false}
   const isCurrentForm=()=>isSameAccount()&&String($('workoutProgram').value||'')===selectedProgramId&&plans.some(p=>String(p.id)===selectedProgramId&&p.status==='active'&&p.current_version_id===program.current_version_id&&canManageProgramLocally(p));
   const ready=await ensurePendingProgramVersion(selectedProgramId,userId,db);
   if(!isCurrentForm()||!ready)return false;
   const versionRow=version;
   if(!versionRow?.id||versionRow.status!=='pending'){await showWorkoutDialog({title:'Não foi possível preparar o treino',message:'A nova versão do programa não está pronta para receber alterações.',confirmLabel:'Entendi',danger:true});return false}
   const {data:existing,error:existingError}=await db.from('training_subworkouts').select('position').eq('version_id',versionRow.id).order('position',{ascending:false}).limit(1);
   if(!isCurrentForm())return false;
   if(existingError){await showWorkoutDialog({title:'Não foi possível preparar o treino',message:existingError.message,confirmLabel:'Entendi',danger:true});return false}
   const {data,error}=await db.from('training_subworkouts').insert({version_id:versionRow.id,title,description,position:(existing?.[0]?.position||0)+1}).select().single();
   if(!isCurrentForm())return false;
   if(error){await showWorkoutDialog({title:'Não foi possível criar o treino',message:error.message,confirmLabel:'Entendi',danger:true});return false}
   $('workoutTitle').value='';$('workoutDescription').value='';
   current=program;
   await openWorkoutEditor(data.id,userId,db);
  }finally{
   actionLocks.delete('creatingWorkout');
   if(button)button.disabled=false;
  }
 }
 const pendingProgramActions=new Set();
 async function withProgramActionLock(actionId,callback){
  if(pendingProgramActions.has(actionId))return false;
  pendingProgramActions.add(actionId);
  const button=$(actionId);if(button)button.disabled=true;
  try{return await callback()}
  finally{pendingProgramActions.delete(actionId);if(button)button.disabled=false}
 }
 async function createProgram(){
  return withProgramActionLock('createProgram',async()=>{
   const db=dbRef(),userId=userRef()?.id,isSameAccount=()=>userRef()?.id===userId;
   if(!db||!userId){await showWorkoutDialog({title:'Faça login',message:'Entre na sua conta para criar um programa.',confirmLabel:'Entendi'});return false}
   const title=normalizeHumanText($('programTitle').value);
   if(!title){await showWorkoutDialog({title:'Nome do programa obrigatório',message:'Informe o nome do programa.',confirmLabel:'Corrigir'});return false}
   const category=$('programCategory').value,description=normalizeHumanText($('programDesc').value)||null;
   const {error}=await db.rpc('nexfit_create_own_program',{p_title:title,p_category:category,p_description:description});
   if(!isSameAccount())return false;
   if(error){const message=error.message||String(error);if(/row.level security|42501/i.test(message)){await showWorkoutDialog({title:'Permissão necessária no Supabase',message:'O Supabase bloqueou a criação deste programa. Execute supabase-own-program-creation.sql no SQL Editor do Supabase e tente novamente.',confirmLabel:'Entendi',danger:true});return false}await showWorkoutDialog({title:'Não foi possível criar o programa',message,confirmLabel:'Entendi',danger:true});return false}
   await home();
  });
 }
 async function createProgramForAthlete(){
  return withProgramActionLock('createForAthlete',async()=>{
   const db=dbRef(),userId=userRef()?.id,isSameAccount=()=>userRef()?.id===userId;
   if(!db||!userId){await showWorkoutDialog({title:'Faça login',message:'Entre na sua conta para enviar um programa.',confirmLabel:'Entendi'});return false}
   const email=$('athleteEmail').value.trim().toLowerCase(),title=normalizeHumanText($('programTitle').value);
   if(!email){await showWorkoutDialog({title:'E-mail obrigatório',message:'Informe o e-mail do atleta.',confirmLabel:'Corrigir'});return false}
   if(!title){await showWorkoutDialog({title:'Nome do programa obrigatório',message:'Informe o nome do programa.',confirmLabel:'Corrigir'});return false}
   const category=$('programCategory').value,description='[MODALIDADE: '+category+'] '+normalizeHumanText($('programDesc').value);
   const {error}=await db.rpc('nexfit_create_program_for_athlete',{p_email:email,p_title:title,p_description:description});
   if(!isSameAccount())return false;
   if(error){const message=error.message||String(error);if(/row.level security|42501/i.test(message)){await showWorkoutDialog({title:'Permissão de gestão necessária',message:'O Supabase bloqueou a criação do programa para outro atleta. Execute supabase-program-management-policies.sql no SQL Editor do Supabase e confirme que sua autorização de gestão está ativa.',confirmLabel:'Entendi',danger:true});return false}await showWorkoutDialog({title:'Não foi possível enviar o programa',message,confirmLabel:'Entendi',danger:true});return false}
   await showWorkoutDialog({title:'Programa enviado',message:'O atleta receberá o programa e precisará confirmar o recebimento.',confirmLabel:'Continuar'});
   await home();
  });
 }
 async function requestAccess(){
  return withProgramActionLock('requestAccess',async()=>{
   const db=dbRef(),userId=userRef()?.id,isSameAccount=()=>userRef()?.id===userId;
   if(!db||!userId){await showWorkoutDialog({title:'Faça login',message:'Entre na sua conta para solicitar acesso.',confirmLabel:'Entendi'});return false}
   const email=$('professionalEmail').value.trim().toLowerCase();if(!email){await showWorkoutDialog({title:'E-mail obrigatório',message:'Informe o e-mail do atleta.',confirmLabel:'Corrigir'});return false}
   const {error}=await db.rpc('nexfit_request_access_by_email',{p_email:email});
   if(!isSameAccount())return false;
   if(error){await showWorkoutDialog({title:'Não foi possível solicitar acesso',message:error.message,confirmLabel:'Entendi',danger:true});return false}await showWorkoutDialog({title:'Solicitação enviada',message:'O atleta precisa aprovar o pedido e escolher as permissões.',confirmLabel:'Continuar'});await home();
  });
 }
 async function decideAccess(id,approve){
  const db=dbRef(),u=userRef(),userId=u?.id,isSameAccount=()=>userRef()?.id===userId;
  if(!db||!userId)return false;
  let permissions={can_view_history:false,can_manage_programs:false};
  if(approve){
   permissions.can_view_history=await showWorkoutDialog({title:'Permitir acesso ao histórico?',message:'O profissional poderá visualizar seu histórico de sessões e sua evolução de treinos.',confirmLabel:'Permitir acesso',cancelLabel:'Não permitir'} )===true;
   if(!isSameAccount())return false;
   permissions.can_manage_programs=await showWorkoutDialog({title:'Permitir gerenciamento de programas?',message:'O profissional poderá criar e gerenciar os programas que ele próprio criar para você. Isso não concede acesso para alterar programas de outros profissionais.',confirmLabel:'Permitir gerenciamento',cancelLabel:'Não permitir'})===true;
   if(!isSameAccount())return false;
   if(!permissions.can_view_history&&!permissions.can_manage_programs&&await showWorkoutDialog({title:'Aprovar sem permissões?',message:'Nenhuma permissão foi concedida. O vínculo será aprovado, mas o profissional não poderá visualizar seu histórico nem gerenciar programas.',confirmLabel:'Aprovar mesmo assim',cancelLabel:'Voltar'})!==true)return;
  }
  if(!isSameAccount())return false;
  const {error}=await db.from('athlete_professional_access').update({...permissions,status:approve?'active':'revoked',decided_at:new Date().toISOString()}).eq('id',id).eq('athlete_id',userId);
  if(!isSameAccount())return false;
  if(error){await showWorkoutDialog({title:'Não foi possível atualizar as permissões',message:error.message,confirmLabel:'Entendi',danger:true});return false}await home();
 }
 async function openProgram(id,expectedUserId=userRef()?.id,expectedDb=dbRef()){
  const db=expectedDb,userId=expectedUserId,program=plans.find(p=>p.id===id);
  if(!db||!userId||userRef()?.id!==userId||!program)return false;
  const isCurrentProgram=()=>userRef()?.id===userId&&current?.id===program.id&&editorSubworkoutId===null;
  editorSubworkoutId=null;current=program;version=null;subworkouts=[];
  const {data:vers,error}=await db.from('training_program_versions').select('*').eq('program_id',id).order('version_number',{ascending:false});
  if(!isCurrentProgram())return false;
  if(error){await showWorkoutDialog({title:'Não foi possível carregar as versões',message:error.message,confirmLabel:'Entendi',danger:true});return false}
  const pending=vers.find(v=>v.status==='pending'),active=vers.find(v=>v.status==='active'),selectedVersion=pending||active||vers[0];
  if(!selectedVersion){await showWorkoutDialog({title:'Programa sem versão',message:'Este programa ainda não possui uma versão para editar.',confirmLabel:'Entendi'});return false}
  version=selectedVersion;
  const sq=await db.from('training_subworkouts').select('*').eq('version_id',selectedVersion.id).order('position');
  if(!isCurrentProgram()||version?.id!==selectedVersion.id)return false;
  if(sq.error){await showWorkoutDialog({title:'Não foi possível carregar os treinos',message:sq.error.message,confirmLabel:'Entendi',danger:true});return false}
  subworkouts=sq.data||[];
  const isAthlete=program.athlete_id===userId;
  shell(program.title,`<div class="panel"><p class="muted">${esc(program.description||'')} · Versão ${selectedVersion.version_number} · ${selectedVersion.status==='pending'?'Aguardando confirmação do atleta':selectedVersion.status==='active'?'Vigente':'Arquivada'}</p>${pending&&isAthlete?'<button class="btn" id="confirmVersion">Confirmar recebimento desta versão</button>':''}<button class="btn alt" id="newVersion">Criar nova versão</button><button class="icon-action" id="editCurrentProgram" title="Editar programa" aria-label="Editar programa">${editIcon}</button><button class="icon-action danger" id="archiveCurrentProgram" title="Excluir programa" aria-label="Excluir programa">${trashIcon}</button><button class="btn alt" id="newSub">＋ Adicionar treino</button></div><div id="subList"></div><div class="panel"><h3>Solicitar exclusão</h3><p class="muted">A exclusão depende da aprovação do atleta. O histórico de treinos nunca é apagado.</p><button class="btn alt" id="deleteRequest">Solicitar arquivamento</button></div>`);
  $('newVersion').onclick=()=>{if(isCurrentProgram())newVersion()};$('newSub').onclick=()=>{if(isCurrentProgram())addSubworkout()};$('deleteRequest').onclick=()=>{if(isCurrentProgram())requestDeletion(userId,db,program)};$('editCurrentProgram').onclick=()=>{if(isCurrentProgram())editProgram(program.id,userId,db)};$('archiveCurrentProgram').onclick=()=>{if(isCurrentProgram())archiveProgram(program.id,userId,db)};
  if($('confirmVersion'))$('confirmVersion').onclick=()=>withProgramActionLock('confirmVersion',async()=>{const result=await db.rpc('nexfit_confirm_program_version',{p_version:selectedVersion.id});if(!isCurrentProgram())return false;if(result.error){await showWorkoutDialog({title:'Não foi possível confirmar a versão',message:result.error.message,confirmLabel:'Entendi',danger:true});return false}await showWorkoutDialog({title:'Versão confirmada',message:'A nova versão do programa agora está vigente.',confirmLabel:'Continuar'});await openProgram(id,userId,db)});
  renderSubworkouts(userId,db,program.id,selectedVersion.id,subworkouts.slice());
 }
 async function newVersion(){
  return withProgramActionLock('newVersion',async()=>{
   const db=dbRef(),program=current,previous=version,userId=userRef()?.id;
   if(!db||!program||!previous||!userId)return false;
   const isSameAccount=()=>userRef()?.id===userId;
   const isCurrentEditor=()=>isSameAccount()&&current?.id===program.id&&version?.id===previous.id&&editorSubworkoutId===null;
   if(previous.status==='pending'){await showWorkoutDialog({title:'Versão já aguardando confirmação',message:'Continue editando a versão pendente ou aguarde o atleta confirmar antes de criar outra.',confirmLabel:'Entendi'});return false}
   if(previous.status!=='active'){await showWorkoutDialog({title:'Programa não está vigente',message:'Só é possível criar uma nova versão a partir de um programa vigente.',confirmLabel:'Entendi'});return false}
   const pendingCheck=await db.from('training_program_versions').select('id,version_number').eq('program_id',program.id).eq('status','pending').order('version_number',{ascending:false}).limit(1);
   if(!isCurrentEditor())return false;
   if(pendingCheck.error){await showWorkoutDialog({title:'Não foi possível verificar versões',message:pendingCheck.error.message,confirmLabel:'Entendi',danger:true});return false}
   if(pendingCheck.data?.length){await showWorkoutDialog({title:'Versão pendente encontrada',message:'A versão que já está aguardando confirmação será aberta para você continuar a edição.',confirmLabel:'Continuar'});return openProgram(program.id,userId,db)}
   const q=await db.from('training_program_versions').select('version_number').eq('program_id',program.id).order('version_number',{ascending:false}).limit(1);
   if(!isCurrentEditor())return false;
   if(q.error){await showWorkoutDialog({title:'Não foi possível carregar os programas',message:q.error.message,confirmLabel:'Entendi',danger:true});return false}
   const next=(q.data?.[0]?.version_number||0)+1,changeNoteInput=await showWorkoutDialog({title:'Resumo da nova versão',message:'Descreva brevemente o que mudou. Essa informação ajuda o atleta a entender a atualização.',confirmLabel:'Criar versão',cancelLabel:'Cancelar',input:{type:'text',label:'Resumo das alterações',placeholder:'Ex.: Ajuste de cargas e inclusão de exercícios',maxLength:180,allowEmpty:true}});if(changeNoteInput===null)return false;const changeNote=changeNoteInput.trim()||'Atualização do programa';
   if(!isCurrentEditor())return false;
   const {data,error}=await db.from('training_program_versions').insert({program_id:program.id,version_number:next,created_by:userId,change_note:changeNote}).select().single();
   if(error){
    if(error.code==='23505'&&isCurrentEditor()){
     await showWorkoutDialog({title:'Outra edição foi iniciada',message:'Outra aba iniciou a criação de uma versão deste programa. Aguarde a conclusão e reabra a ficha para evitar editar uma cópia incompleta.',confirmLabel:'Entendi'});
     return false;
    }
    await showWorkoutDialog({title:'Não foi possível criar a versão',message:error.message,confirmLabel:'Entendi',danger:true});return false;
   }
   const cleanupIncompleteVersion=async()=>{
    if(!isSameAccount())return false;
    const subs=await db.from('training_subworkouts').select('id').eq('version_id',data.id);
    if(subs.error||!isSameAccount())return false;
    const ids=(subs.data||[]).map(row=>row.id);
    if(ids.length){
     const removedExercises=await db.from('training_exercises').delete().in('subworkout_id',ids);
     if(removedExercises.error||!isSameAccount())return false;
    }
    const removedSubs=await db.from('training_subworkouts').delete().eq('version_id',data.id);
    if(removedSubs.error||!isSameAccount())return false;
    const discardedVersion=await db.from('training_program_versions').update({status:'archived',change_note:'Versão descartada automaticamente após falha ao copiar os treinos.'}).eq('id',data.id).eq('program_id',program.id);
    if(discardedVersion.error){console.warn('Não foi possível arquivar a versão incompleta',discardedVersion.error);return false}
    return true;
   };
   const abortStaleVersion=async()=>{
    if(isCurrentEditor())return false;
    if(isSameAccount()){
     const cleaned=await cleanupIncompleteVersion();
     if(!cleaned)console.warn('A versão incompleta permaneceu no banco e precisa de limpeza manual.');
    }
    return true;
   };
   if(await abortStaleVersion())return false;
   const oldSubs=await db.from('training_subworkouts').select('*').eq('version_id',previous.id).order('position');
   if(await abortStaleVersion())return false;
   if(oldSubs.error){const discarded=await cleanupIncompleteVersion();await showWorkoutDialog({title:discarded?'Versão incompleta arquivada':'Falha ao preparar a versão',message:(discarded?'A cópia incompleta foi arquivada. ':'Não foi possível arquivar a cópia incompleta. ')+oldSubs.error.message,confirmLabel:'Entendi',danger:!discarded});return false}
   for(const oldSub of (oldSubs.data||[])){
    const {data:newSub,error:subErr}=await db.from('training_subworkouts').insert({version_id:data.id,identity_id:oldSub.identity_id,title:oldSub.title,description:oldSub.description,position:oldSub.position}).select().single();
    if(await abortStaleVersion())return false;
    if(subErr){const discarded=await cleanupIncompleteVersion();await showWorkoutDialog({title:discarded?'Versão incompleta arquivada':'Falha ao copiar treino',message:(discarded?'A cópia incompleta foi arquivada. ':'Não foi possível arquivar a cópia incompleta. ')+subErr.message,confirmLabel:'Entendi',danger:!discarded});return false}
    const oldExercises=await db.from('training_exercises').select('*').eq('subworkout_id',oldSub.id).order('position');
    if(await abortStaleVersion())return false;
    if(oldExercises.error){const discarded=await cleanupIncompleteVersion();await showWorkoutDialog({title:discarded?'Versão incompleta arquivada':'Falha ao carregar exercícios',message:(discarded?'A cópia incompleta foi arquivada. ':'Não foi possível arquivar a cópia incompleta. ')+oldExercises.error.message,confirmLabel:'Entendi',danger:!discarded});return false}
    if(oldExercises.data?.length){
     const copied=oldExercises.data.map(e=>({subworkout_id:newSub.id,identity_id:e.identity_id,catalog_exercise_id:e.catalog_exercise_id||null,name:e.name,position:e.position,sets:e.sets,rest_seconds:e.rest_seconds,notes:e.notes,media_url:e.media_url,media_end_url:e.media_end_url,execution_instructions:e.execution_instructions,primary_muscles:e.primary_muscles,secondary_muscles:e.secondary_muscles}));
     const {error:exErr}=await db.from('training_exercises').insert(copied);
     if(await abortStaleVersion())return false;
     if(exErr){const discarded=await cleanupIncompleteVersion();await showWorkoutDialog({title:discarded?'Versão incompleta arquivada':'Falha ao copiar exercícios',message:(discarded?'A cópia incompleta foi arquivada. ':'Não foi possível arquivar a cópia incompleta. ')+exErr.message,confirmLabel:'Entendi',danger:!discarded});return false}
    }
   }
   if(await abortStaleVersion())return false;
   await db.from('app_notifications').insert({user_id:program.athlete_id,type:'program_version_pending',title:'Nova versão disponível',body:'Analise a nova versão do seu programa. A versão atual permanece vigente até sua confirmação.',entity_id:program.id});
   if(await abortStaleVersion())return false;
   return openProgram(program.id,userId,db);
  });
 }
 async function addSubworkout(){
  return withProgramActionLock('newSub',async()=>{
   const db=dbRef(),program=current,userId=userRef()?.id;
   if(!db||!program||!userId)return false;
   if(version?.status==='active'){
    const ready=await ensurePendingProgramVersion(program.id,userId,db);
    if(!ready)return false;
   }
   const programVersion=version;
   if(!programVersion||programVersion.status!=='pending'){await showWorkoutDialog({title:'Prepare uma nova versão',message:'É necessário preparar uma nova versão antes de adicionar treinos.',confirmLabel:'Entendi'});return false}
   const isCurrentEditor=()=>userRef()?.id===userId&&current?.id===program.id&&version?.id===programVersion.id&&editorSubworkoutId===null;
   const titleValue=await showWorkoutDialog({title:'Adicionar treino',message:'Informe o nome do novo treino nesta versão do programa.',confirmLabel:'Adicionar treino',cancelLabel:'Cancelar',input:{type:'text',label:'Nome do treino',placeholder:'Ex.: A — Peito e tríceps',maxLength:100}});if(titleValue===null)return;const title=normalizeHumanText(titleValue);if(!title)return;
   if(!isCurrentEditor())return false;
   const {data,error}=await db.from('training_subworkouts').insert({version_id:programVersion.id,title,position:subworkouts.length+1}).select().single();
   if(!isCurrentEditor())return false;
   if(error){await showWorkoutDialog({title:'Não foi possível adicionar o treino',message:error.message,confirmLabel:'Entendi',danger:true});return false}
   await openWorkoutEditor(data.id,userId,db);
  });
 }
 async function openWorkoutEditor(subId,expectedUserId=userRef()?.id,expectedDb=dbRef()){
  const db=expectedDb,userId=expectedUserId,program=current,programVersion=version;
  if(!db||!userId||userRef()?.id!==userId||!program||!programVersion)return false;
  editorSubworkoutId=subId;
  const isCurrentEditor=()=>userRef()?.id===userId&&current?.id===program.id&&version?.id===programVersion.id&&editorSubworkoutId===subId;
  const subQuery=await db.from('training_subworkouts').select('*').eq('id',subId).maybeSingle();
  if(!isCurrentEditor())return false;
  if(subQuery.error||!subQuery.data){if(isCurrentEditor())editorSubworkoutId=null;await showWorkoutDialog({title:'Não foi possível abrir o treino',message:subQuery.error?.message||'Treino não encontrado.',confirmLabel:'Entendi',danger:true});return false}
  const sub=subQuery.data;
  const exercises=await db.from('training_exercises').select('*').eq('subworkout_id',sub.id).order('position');
  if(!isCurrentEditor())return false;
  if(exercises.error){if(isCurrentEditor())editorSubworkoutId=null;await showWorkoutDialog({title:'Não foi possível carregar os exercícios',message:exercises.error.message,confirmLabel:'Entendi',danger:true});return false}
  const rows=(exercises.data||[]).map((e,i)=>'<div class="item"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><strong>'+(i+1)+'. '+esc(normalizeHumanText(e.name))+'</strong><span><button class="icon-action" data-edit-focused-ex="'+esc(e.id)+'" title="Editar exercício" aria-label="Editar exercício">'+editIcon+'</button><button class="icon-action danger" data-delete-focused-ex="'+esc(e.id)+'" title="Excluir exercício" aria-label="Excluir exercício">'+trashIcon+'</button></span></div><div class="muted">'+(e.sets||[]).map(x=>(x.mode==='countdown'?formatWorkoutTime(x.target_seconds)+' alvo':x.mode==='stopwatch'?'Cronômetro livre':(x.reps??'—')+' reps'+(x.load_kg!=null?' · '+x.load_kg+' kg':''))).join(' / ')+' · descanso '+e.rest_seconds+'s</div></div>').join('');
  shell('Editar treino',`<div class="panel">
   <button class="btn alt" type="button" id="backToProgram">← Voltar ao programa</button>
   <p class="muted">${esc(normalizeHumanText(program.title))}</p>
   <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h2>${esc(normalizeHumanText(sub.title))}</h2><button class="icon-action" type="button" id="editFocusedWorkoutDetails" title="Editar nome e descrição" aria-label="Editar nome e descrição">${editIcon}</button></div>
   <p class="muted">${esc(sub.description||'Sem descrição.')}</p>
   <div class="training-program-management">${rows||'<p class="muted">Nenhum exercício adicionado. Comece adicionando o primeiro exercício.</p>'}</div>
   <button class="btn" type="button" id="addExerciseFocused">＋ Adicionar exercício</button>
  </div>`);
  $('backToProgram').onclick=()=>{if(!isCurrentEditor())return;editorSubworkoutId=null;openProgram(program.id,userId,db)};
  $('editFocusedWorkoutDetails').onclick=()=>{if(isCurrentEditor())editSubworkout(sub.id,userId,db)};
  $('addExerciseFocused').onclick=()=>{if(isCurrentEditor())addExercise(sub.id)};
  section.querySelectorAll('[data-edit-focused-ex]').forEach(b=>b.onclick=()=>{if(isCurrentEditor())editExercise(b.dataset.editFocusedEx)});
  section.querySelectorAll('[data-delete-focused-ex]').forEach(b=>b.onclick=()=>{if(isCurrentEditor())deleteExercise(b.dataset.deleteFocusedEx)});
 }
 async function renderSubworkouts(expectedUserId=userRef()?.id,expectedDb=dbRef(),programId=current?.id,versionId=version?.id,workoutRows=subworkouts.slice()){
   const db=expectedDb,isCurrent=()=>userRef()?.id===expectedUserId&&current?.id===programId&&version?.id===versionId&&editorSubworkoutId===null;
   if(!db||!expectedUserId||!isCurrent())return;
   const workoutIds=workoutRows.map(item=>item.id),exercisesByWorkout=new Map(),sessionCountsByWorkout=new Map(),sessionsByIdentity=new Map(),sessionsByTitle=new Map();
   if(workoutIds.length){
    const [exerciseQuery,doneQuery]=await Promise.all([
     db.from('training_exercises').select('*').in('subworkout_id',workoutIds).order('position'),
     db.from('training_sessions').select('subworkout_id').eq('program_id',programId).eq('athlete_id',expectedUserId).eq('status','completed')
    ]);
    if(!isCurrent())return;
    for(const exercise of exerciseQuery.data||[]){const key=String(exercise.subworkout_id);if(!exercisesByWorkout.has(key))exercisesByWorkout.set(key,[]);exercisesByWorkout.get(key).push(exercise)}
    if(doneQuery.error){
     const host=$('subList');
     if(host)host.innerHTML='<div class="panel"><p class="muted">Não foi possível consultar o histórico dos treinos: '+esc(doneQuery.error.message)+'</p></div>';
     return;
    }
    for(const row of doneQuery.data||[]){const key=String(row.subworkout_id||'');if(key)sessionCountsByWorkout.set(key,(sessionCountsByWorkout.get(key)||0)+1)}
    const historicalIds=[...sessionCountsByWorkout.keys()];
    if(historicalIds.length){
     const names=await db.from('training_subworkouts').select('id,title,identity_id').in('id',historicalIds);
     if(!isCurrent())return;
     if(names.error){
      const host=$('subList');
      if(host)host.innerHTML='<div class="panel"><p class="muted">Não foi possível relacionar o histórico dos treinos: '+esc(names.error.message)+'</p></div>';
      return;
     }
     for(const item of names.data||[]){
      const count=sessionCountsByWorkout.get(String(item.id))||0;
      if(item.identity_id){
       sessionsByIdentity.set(String(item.identity_id),(sessionsByIdentity.get(String(item.identity_id))||0)+count);
      }else{
       // Fallback por título somente para sessões realmente legadas, sem identidade estável.
       const title=String(item.title||'').trim().toLocaleLowerCase('pt-BR');
       if(title)sessionsByTitle.set(title,(sessionsByTitle.get(title)||0)+count);
      }
     }
    }
   }
   let html='';
   for(const s of workoutRows){
    if(!isCurrent())return;
    let total=s.identity_id?sessionsByIdentity.get(String(s.identity_id))||0:0;
    // O fallback por título existe apenas para registros legados sem identidade estável.
    // Um treino novo, com identity_id próprio, nunca herda a contagem de outro treino homônimo.
    if(!s.identity_id){const legacyTitle=String(s.title||'').trim().toLocaleLowerCase('pt-BR');total=legacyTitle?sessionsByTitle.get(legacyTitle)||0:0}
    const exercises=exercisesByWorkout.get(String(s.id))||[];
    html+=renderWorkoutSubworkoutMarkup(s,total,exercises,{normalizeHumanText,escapeHtml:esc,formatWorkoutTime,editIcon,trashIcon});
   }
   if(!isCurrent())return;
   const host=$('subList');if(!host)return;
   host.innerHTML=html||'<div class="panel muted">Nenhum treino nesta versão. Adicione o primeiro treino.</div>';
   host.querySelectorAll('[data-add-ex]').forEach(b=>b.onclick=()=>{if(isCurrent())openIsolatedExerciseEdit(programId,b.dataset.workoutIdentity,null,expectedUserId,db,'add')});
   host.querySelectorAll('[data-edit-sub]').forEach(b=>b.onclick=()=>{if(isCurrent())openIsolatedWorkoutEdit(programId,b.dataset.workoutIdentity,'',expectedUserId,db,'edit')});
   host.querySelectorAll('[data-delete-sub]').forEach(b=>b.onclick=()=>{if(isCurrent())openIsolatedWorkoutEdit(programId,b.dataset.workoutIdentity,'',expectedUserId,db,'delete')});
   host.querySelectorAll('[data-edit-ex]').forEach(b=>b.onclick=()=>{if(isCurrent())openIsolatedExerciseEdit(programId,b.dataset.workoutIdentity,b.dataset.exerciseIdentity,expectedUserId,db,'edit')});
   host.querySelectorAll('[data-delete-ex]').forEach(b=>b.onclick=()=>{if(isCurrent())openIsolatedExerciseEdit(programId,b.dataset.workoutIdentity,b.dataset.exerciseIdentity,expectedUserId,db,'delete')});
   host.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{if(isCurrent())startSession(b.dataset.start,null,expectedUserId,db)});
  }
async function loadExerciseCatalog(expectedDb=dbRef()){
  let query=await expectedDb.from('training_exercise_catalog').select('id,name,category,demonstration_image_url,demonstration_end_image_url,execution_instructions,primary_muscles,secondary_muscles').eq('is_active',true).order('name');
  if(query.error&&/column .* does not exist|could not find .* column|schema cache/i.test(query.error.message||'')){
   query=await expectedDb.from('training_exercise_catalog').select('id,name,category,demonstration_image_url,execution_instructions,primary_muscles').eq('is_active',true).order('name');
   if(!query.error)return (query.data||[]).map(item=>({...item,demonstration_end_image_url:null,secondary_muscles:null,__visualFieldsAvailable:false}));
  }
  if(query.error)throw Error('Não foi possível carregar o banco de exercícios. '+query.error.message);
  const catalog=(query.data||[]).map(item=>({...item,__visualFieldsAvailable:true}));
  try{
   const [groups,modalities,equipment,patterns]=await Promise.all([
    expectedDb.from('training_exercise_catalog_groups').select('catalog_exercise_id,is_primary,group:training_exercise_groups(name)'),
    expectedDb.from('training_exercise_catalog_modalities').select('catalog_exercise_id,modality:training_exercise_modalities(name)'),
    expectedDb.from('training_exercise_catalog_equipment').select('catalog_exercise_id,equipment:training_exercise_equipment(name)'),
    expectedDb.from('training_exercise_catalog_movement_patterns').select('catalog_exercise_id,pattern:training_movement_patterns(name)')
   ]);
   const failed=[groups,modalities,equipment,patterns].find(result=>result.error);
   if(failed)throw failed.error;
   const index=rows=>rows.reduce((map,row)=>{const list=map.get(row.catalog_exercise_id)||[];list.push(row);map.set(row.catalog_exercise_id,list);return map},new Map());
   const groupMap=index(groups.data||[]),modalityMap=index(modalities.data||[]),equipmentMap=index(equipment.data||[]),patternMap=index(patterns.data||[]);
   return catalog.map(item=>({
    ...item,
    taxonomy_groups:(groupMap.get(item.id)||[]).map(row=>({name:row.group?.name||'',is_primary:!!row.is_primary})).filter(row=>row.name),
    taxonomy_modalities:(modalityMap.get(item.id)||[]).map(row=>row.modality?.name||'').filter(Boolean),
    taxonomy_equipment:(equipmentMap.get(item.id)||[]).map(row=>row.equipment?.name||'').filter(Boolean),
    taxonomy_patterns:(patternMap.get(item.id)||[]).map(row=>row.pattern?.name||'').filter(Boolean)
   }));
  }catch(error){
   console.info('[NEXFIT] Taxonomia do seletor indisponível; usando category legado.',error?.message||error);
   return catalog;
  }
 }
 function exerciseCatalogOptions(items,selectedId=''){return renderExerciseCatalogOptions(items,selectedId,{normalizeHumanText,escapeHtml:esc})}
 async function saveNewCatalogExercise(name,category,expectedDb=dbRef()){
  const clean=normalizeHumanText(name),key=exerciseCatalogKey(clean);
  if(!clean||key.length<2)throw Error('Informe um nome válido para o exercício.');
  const db=expectedDb;
  const existing=await db.from('training_exercise_catalog').select('id,name,category').eq('normalized_name',key).maybeSingle();
  if(existing.error)throw Error(existing.error.message);
  if(existing.data)return {item:existing.data,duplicate:true};
  const inserted=await db.from('training_exercise_catalog').insert({name:clean,normalized_name:key,category:category||null}).select('id,name,category').single();
  if(inserted.error){
   if(inserted.error.code==='23505'){
    const again=await db.from('training_exercise_catalog').select('id,name,category').eq('normalized_name',key).maybeSingle();
    if(again.data)return {item:again.data,duplicate:true};
   }
   throw Error(inserted.error.message);
  }
  return {item:inserted.data,duplicate:false};
 }
 async function addExercise(subId){
  const db=dbRef(),program=current,programVersion=version,userId=userRef()?.id,focusedSubworkoutId=editorSubworkoutId;
  if(!db||!program||!programVersion||!userId)return false;
  const isCurrentEditor=()=>userRef()?.id===userId&&current?.id===program.id&&version?.id===programVersion.id&&editorSubworkoutId===focusedSubworkoutId;
  const refresh=async()=>{if(!isCurrentEditor())return;if(focusedSubworkoutId)await openWorkoutEditor(focusedSubworkoutId,userId,db);else await openProgram(program.id,userId,db)};
  let catalog;try{catalog=await loadExerciseCatalog(db)}catch(err){if(isCurrentEditor())await showWorkoutDialog({title:'Não foi possível carregar o catálogo',message:err.message,confirmLabel:'Entendi',danger:true});return false}
  if(!isCurrentEditor())return false;
  const categories=['Peito','Costas','Ombros','Bíceps','Tríceps','Quadríceps','Posterior de coxa','Glúteos','Panturrilhas','Abdômen','Antebraços','Cardio','Funcional','Corpo inteiro'];
  const categoryOptions='<option value="">Selecione o grupo muscular</option>'+categories.map(x=>'<option>'+esc(x)+'</option>').join('');
  const fields='<div class="field"><label>Exercício</label><div class="catalog-picker" style="position:relative">'
   +'<button type="button" id="catalogPickerToggle" class="secondary" aria-expanded="false" style="width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center"><span id="catalogPickerLabel">Selecione um exercício…</span><span aria-hidden="true">▾</span></button>'
   +'<div id="catalogPickerPanel" style="display:none;position:absolute;z-index:30;top:calc(100% + 5px);left:0;right:0;background:#111a23;border:1px solid #354454;border-radius:10px;padding:10px;box-shadow:0 12px 28px #0009;max-height:320px;overflow:auto">'
   +'<input id="searchCatalogExercise" type="search" placeholder="Pesquisar exercício, músculo ou equipamento…" aria-label="Pesquisar exercício" style="width:100%;margin-bottom:8px">'
   +'<div class="catalog-picker-filters" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px">'
   +'<select id="catalogFilterGroup" aria-label="Filtrar grupo"><option value="">Todos os grupos</option></select><select id="catalogFilterModality" aria-label="Filtrar modalidade"><option value="">Todas as modalidades</option></select>'
   +'<select id="catalogFilterEquipment" aria-label="Filtrar equipamento"><option value="">Todos os equipamentos</option></select><select id="catalogFilterPattern" aria-label="Filtrar movimento"><option value="">Todos os movimentos</option></select></div>'
   +'<div id="catalogPickerResults"></div></div></div><select id="editorCatalogExercise" style="display:none">'+exerciseCatalogOptions(catalog)+'</select></div>'
   +'<button type="button" class="secondary" id="toggleNewCatalogExercise" style="margin:4px 0 12px">＋ Cadastrar novo exercício</button>'
   +'<div id="newCatalogExerciseFields" style="display:none;border:1px solid #354454;border-radius:10px;padding:12px;margin-bottom:12px">'
   +'<div class="field"><label for="newCatalogExerciseName">Nome do exercício</label><input id="newCatalogExerciseName" type="text" placeholder="Ex.: Supino inclinado com halteres"></div>'
   +'<div class="field"><label for="newCatalogExerciseCategory">Grupo muscular</label><select id="newCatalogExerciseCategory">'+categoryOptions+'</select></div>'
   +'<p class="muted">O exercício será adicionado ao catálogo compartilhado e ficará disponível para todos os atletas.</p></div>'
   +'<div class="field"><label for="editorExerciseMode">Tipo de exercício</label><select id="editorExerciseMode"><option value="reps">Peso e repetições</option><option value="countdown">Tempo com duração-alvo</option><option value="stopwatch">Cronômetro livre</option></select></div>'
   +editorField('editorExerciseReps','Séries e repetições','12, 10, 8','text','Ex.: 3 x 10, 3 x MR ou 12, 10, 8')
   +'<div id="timedExerciseFields" style="display:none"><div class="field"><label for="editorTimedSetCount">Quantidade de séries</label><input id="editorTimedSetCount" type="number" min="1" max="30" value="3"></div><div class="field" id="targetSecondsField"><label for="editorTargetSeconds">Duração-alvo (segundos)</label><input id="editorTargetSeconds" type="number" min="1" max="86400" value="40"></div></div>'
   +editorField('editorExerciseRest','Descanso','90','text','Segundos, mm:ss ou minutos');
  showProgramEditor('Adicionar exercício',fields,async()=>{
   if(!isCurrentEditor())return false;
   const exerciseMode=$('editorExerciseMode')?.value||'reps';
   let reps=[];if(exerciseMode==='reps'){try{reps=parseRepScheme($('editorExerciseReps').value)}catch(err){await showWorkoutDialog({title:'Séries ou repetições inválidas',message:err.message,confirmLabel:'Corrigir'});return false}}
   let rest;try{rest=parseRestSeconds($('editorExerciseRest').value)}catch(err){await showWorkoutDialog({title:'Descanso inválido',message:err.message,confirmLabel:'Corrigir'});return false}
   let item=null;
   if($('newCatalogExerciseFields').style.display!=='none'){
    try{const saved=await saveNewCatalogExercise($('newCatalogExerciseName').value,$('newCatalogExerciseCategory').value,db);if(!isCurrentEditor())return false;item=saved.item;if(saved.duplicate)await showWorkoutDialog({title:'Exercício já cadastrado',message:'Esse exercício já existia no catálogo. O cadastro existente será reutilizado.',confirmLabel:'Continuar'} )}
    catch(err){if(isCurrentEditor())await showWorkoutDialog({title:'Não foi possível cadastrar o exercício',message:err.message,confirmLabel:'Entendi',danger:true});return false}
   }else item=catalog.find(x=>String(x.id)===String($('editorCatalogExercise').value));
   if(!isCurrentEditor())return false;
   if(!item){await showWorkoutDialog({title:'Exercício não selecionado',message:'Selecione um exercício do catálogo ou cadastre um novo para continuar.',confirmLabel:'Entendi'});return false}
   let sets;if(exerciseMode==='reps')sets=reps.map(value=>({reps:value,load_kg:null,mode:'reps'}));else{const count=Math.max(1,Math.min(30,Number($('editorTimedSetCount')?.value)||1));const target=Number($('editorTargetSeconds')?.value)||0;if(exerciseMode==='countdown'&&(!Number.isInteger(target)||target<1||target>86400)){await showWorkoutDialog({title:'Duração-alvo inválida',message:'Informe uma duração entre 1 segundo e 24 horas.',confirmLabel:'Corrigir'});return false}sets=Array.from({length:count},()=>({reps:0,load_kg:null,mode:exerciseMode,target_seconds:exerciseMode==='countdown'?target:null}))}
   const {data,error}=await db.from('training_exercises').select('position').eq('subworkout_id',subId).order('position',{ascending:false}).limit(1);
   if(!isCurrentEditor())return false;
   if(error){await showWorkoutDialog({title:'Não foi possível definir a posição do exercício',message:error.message,confirmLabel:'Entendi',danger:true});return false}
   const result=await db.from('training_exercises').insert({subworkout_id:subId,name:normalizeHumanText(item.name),catalog_exercise_id:item.id,position:(data?.[0]?.position||0)+1,sets,rest_seconds:Math.max(0,Math.min(rest,3600)),media_url:item.demonstration_image_url||null,execution_instructions:item.execution_instructions||null,primary_muscles:item.primary_muscles||null,...(item.__visualFieldsAvailable?{media_end_url:item.demonstration_end_image_url||null,secondary_muscles:item.secondary_muscles||null}:{})});
   if(!isCurrentEditor())return false;
   if(result.error){await showWorkoutDialog({title:'Não foi possível adicionar o exercício',message:result.error.message,confirmLabel:'Entendi',danger:true});return false}
   await refresh();return true;
  });
  $('editorExerciseMode').onchange=()=>{$('timedExerciseFields').style.display=$('editorExerciseMode').value==='reps'?'none':'block';$('editorExerciseReps').parentElement.style.display=$('editorExerciseMode').value==='reps'?'block':'none';$('targetSecondsField').style.display=$('editorExerciseMode').value==='countdown'?'block':'none'};
  const pickerPanel=$('catalogPickerPanel'),pickerToggle=$('catalogPickerToggle'),pickerSelect=$('editorCatalogExercise');
  const fillFilter=(id,field,label)=>{
   const select=$(id),previous=select.value,values=collectExerciseFilterValues(catalog,field);
   select.innerHTML='<option value="">'+label+'</option>'+values.map(value=>'<option value="'+esc(value)+'">'+esc(value)+'</option>').join('');
   if(values.includes(previous))select.value=previous;
  };
  fillFilter('catalogFilterGroup','taxonomy_groups','Todos os grupos');
  fillFilter('catalogFilterModality','taxonomy_modalities','Todas as modalidades');
  fillFilter('catalogFilterEquipment','taxonomy_equipment','Todos os equipamentos');
  fillFilter('catalogFilterPattern','taxonomy_patterns','Todos os movimentos');
  const renderCatalogPicker=(query='')=>{
   const filters={group:$('catalogFilterGroup').value,modality:$('catalogFilterModality').value,equipment:$('catalogFilterEquipment').value,pattern:$('catalogFilterPattern').value};
   $('catalogPickerResults').innerHTML=renderExerciseCatalogPicker(catalog,query,filters,{exerciseSearchKey,normalizeHumanText,escapeHtml:esc});
  };
  renderCatalogPicker();
  pickerToggle.onclick=()=>{
   const opening=pickerPanel.style.display==='none';
   pickerPanel.style.display=opening?'block':'none';
   pickerToggle.setAttribute('aria-expanded',String(opening));
   if(opening)$('searchCatalogExercise').focus();
  };
  $('searchCatalogExercise').oninput=()=>renderCatalogPicker($('searchCatalogExercise').value);
  ['catalogFilterGroup','catalogFilterModality','catalogFilterEquipment','catalogFilterPattern'].forEach(id=>$(id).onchange=()=>renderCatalogPicker($('searchCatalogExercise').value));
  $('catalogPickerResults').onclick=e=>{
   const option=e.target.closest('[data-catalog-pick]');if(!option)return;
   const item=catalog.find(x=>String(x.id)===String(option.dataset.catalogPick));if(!item)return;
   pickerSelect.value=String(item.id);
   $('catalogPickerLabel').textContent=normalizeHumanText(item.name);
   pickerPanel.style.display='none';pickerToggle.setAttribute('aria-expanded','false');
  };
  $('toggleNewCatalogExercise').onclick=()=>{
   const panel=$('newCatalogExerciseFields'),opening=panel.style.display==='none';
   panel.style.display=opening?'block':'none';
   $('editorCatalogExercise').disabled=opening;
   $('catalogPickerToggle').disabled=opening;
   $('catalogPickerPanel').style.display='none';
   $('catalogPickerToggle').setAttribute('aria-expanded','false');
   if(opening)$('newCatalogExerciseName').focus();
  };
 }
 function showProgramEditor(title,fields,onSave){
  let overlay=$('programEditorModal');
  if(!overlay){overlay=document.createElement('div');overlay.id='programEditorModal';overlay.className='modalback';document.body.append(overlay);overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.classList.remove('show')})}
  overlay.innerHTML=renderProgramEditorMarkup(title,fields,esc);
  overlay.classList.add('show');
  $('editorClose').onclick=$('editorCancel').onclick=()=>overlay.classList.remove('show');
  $('programEditorForm').onsubmit=async e=>{e.preventDefault();const button=$('editorSave');button.disabled=true;try{const ok=await onSave();if(ok!==false)overlay.classList.remove('show')}finally{button.disabled=false}};
 }
  const editorField=(id,label,value,type='text',placeholder='')=>renderEditorField(id,label,value,type,placeholder,{normalizeHumanText,escapeHtml:esc});
  const editorArea=(id,label,value)=>renderEditorArea(id,label,value,esc);
 async function editProgram(id,expectedUserId=userRef()?.id,expectedDb=dbRef()){
  const p=plans.find(x=>String(x.id)===String(id)),db=expectedDb;
  const isSameAccount=()=>userRef()?.id===expectedUserId&&!!p&&canManageProgramLocally(p);
  if(!db||!expectedUserId||!isSameAccount())return false;
  const prefix=(p.description||'').match(/^\[MODALIDADE:\s*[^\]]+\]\s*/i)?.[0]||'';
  const description=(p.description||'').replace(/^\[MODALIDADE:\s*[^\]]+\]\s*/i,'');
  showProgramEditor('Editar programa',editorField('editorProgramTitle','Nome do programa',p.title)+editorArea('editorProgramDescription','Descrição',description),async()=>{
   if(!isSameAccount())return false;
   const title=normalizeHumanText($('editorProgramTitle').value);if(!title){await showWorkoutDialog({title:'Nome do programa obrigatório',message:'Informe um nome para o programa.',confirmLabel:'Corrigir'});return false}
   const {error}=await db.from('training_programs').update({title,description:prefix+normalizeHumanText($('editorProgramDescription').value)}).eq('id',p.id);
   if(!isSameAccount())return false;
   if(error){await showWorkoutDialog({title:'Não foi possível salvar o programa',message:error.message,confirmLabel:'Entendi',danger:true});return false}
   await home();return true;
  });
 }
 async function archiveProgram(id,expectedUserId=userRef()?.id,expectedDb=dbRef()){
  const p=plans.find(x=>String(x.id)===String(id)),db=expectedDb;
  const isSameAccount=()=>userRef()?.id===expectedUserId&&!!p&&canManageProgramLocally(p);
  if(!db||!expectedUserId||!isSameAccount())return false;
  if(await showWorkoutDialog({title:'Arquivar programa?',message:'O programa sairá da lista de treinos ativos, mas será arquivado para preservar o histórico das sessões.',confirmLabel:'Arquivar programa',cancelLabel:'Manter programa',danger:true})!==true)return;
  if(!isSameAccount())return false;
  const {error}=await db.from('training_programs').update({status:'archived'}).eq('id',p.id);
  if(!isSameAccount())return false;
  if(error){await showWorkoutDialog({title:'Não foi possível arquivar o programa',message:error.message,confirmLabel:'Entendi',danger:true});return false}
  if(current?.id===p.id){current=null;version=null;subworkouts=[];editorSubworkoutId=null}
  await home();
 }
 async function editSubworkout(id,expectedUserId=userRef()?.id,expectedDb=dbRef()){
  const db=expectedDb,program=current,programVersion=version,userId=expectedUserId,focusedSubworkoutId=editorSubworkoutId,item=subworkouts.find(x=>String(x.id)===String(id));
  const isCurrentEditor=()=>!!db&&!!userId&&!!program&&!!programVersion&&userRef()?.id===userId&&current?.id===program.id&&version?.id===programVersion.id&&editorSubworkoutId===focusedSubworkoutId&&!!item;
  if(!isCurrentEditor())return false;
  const refresh=async()=>{if(!isCurrentEditor())return;if(focusedSubworkoutId)await openWorkoutEditor(focusedSubworkoutId,userId,db);else await openProgram(program.id,userId,db)};
  showProgramEditor('Editar treino',editorField('editorSubTitle','Nome do treino',item.title)+editorArea('editorSubDescription','Descrição',item.description||''),async()=>{
   if(!isCurrentEditor())return false;
   const title=normalizeHumanText($('editorSubTitle').value);if(!title){await showWorkoutDialog({title:'Nome do treino obrigatório',message:'Informe um nome para o treino.',confirmLabel:'Corrigir'});return false}
   const {error}=await db.from('training_subworkouts').update({title,description:normalizeHumanText($('editorSubDescription').value)||null}).eq('id',item.id);
   if(!isCurrentEditor())return false;
   if(error){await showWorkoutDialog({title:'Não foi possível salvar o treino',message:error.message,confirmLabel:'Entendi',danger:true});return false}
   await refresh();return true;
  });
 }
 async function deleteSubworkout(id){
  const db=dbRef(),program=current,programVersion=version,userId=userRef()?.id,item=subworkouts.find(x=>String(x.id)===String(id));
  if(!db||!program||!programVersion||!userId||!item)return false;
  const isCurrentEditor=()=>userRef()?.id===userId&&current?.id===program.id&&version?.id===programVersion.id&&editorSubworkoutId===null;
  if(await showWorkoutDialog({title:'Excluir treino?',message:'O treino “'+item.title+'” será removido desta versão. O histórico de versões anteriores continuará preservado.',confirmLabel:'Excluir treino',cancelLabel:'Manter treino',danger:true})!==true)return;
  if(!isCurrentEditor())return false;
  const used=await db.from('training_sessions').select('id',{count:'exact',head:true}).eq('subworkout_id',item.id);
  if(!isCurrentEditor())return false;
  if(used.error){await showWorkoutDialog({title:'Não foi possível verificar o histórico',message:used.error.message,confirmLabel:'Entendi',danger:true});return false}
  if((used.count||0)>0){await showWorkoutDialog({title:'Treino com histórico',message:'Este treino possui sessões registradas e não pode ser excluído. O histórico será preservado.',confirmLabel:'Entendi'});return false}
  const delExercises=await db.from('training_exercises').delete().eq('subworkout_id',item.id);
  if(!isCurrentEditor())return false;
  if(delExercises.error){await showWorkoutDialog({title:'Não foi possível excluir os exercícios',message:delExercises.error.message,confirmLabel:'Entendi',danger:true});return false}
  const {error}=await db.from('training_subworkouts').delete().eq('id',item.id);
  if(!isCurrentEditor())return false;
  if(error){await showWorkoutDialog({title:'Não foi possível excluir o treino',message:error.message,confirmLabel:'Entendi',danger:true});return false}
  await openProgram(program.id,userId,db);
 }
 async function editExercise(id){
  const db=dbRef(),program=current,programVersion=version,userId=userRef()?.id,focusedSubworkoutId=editorSubworkoutId;
  if(!db||!program||!programVersion||!userId)return false;
  const isCurrentEditor=()=>userRef()?.id===userId&&current?.id===program.id&&version?.id===programVersion.id&&editorSubworkoutId===focusedSubworkoutId;
  const refresh=async()=>{if(!isCurrentEditor())return;if(focusedSubworkoutId)await openWorkoutEditor(focusedSubworkoutId,userId,db);else await openProgram(program.id,userId,db)};
  const q=await db.from('training_exercises').select('*').eq('id',id).maybeSingle();
  if(!isCurrentEditor())return false;
  if(q.error||!q.data){await showWorkoutDialog({title:'Não foi possível abrir o exercício',message:q.error?.message||'Registro não encontrado.',confirmLabel:'Entendi',danger:true});return false}
  let catalog;try{catalog=await loadExerciseCatalog(db)}catch(err){if(isCurrentEditor())await showWorkoutDialog({title:'Não foi possível carregar o catálogo',message:err.message,confirmLabel:'Entendi',danger:true});return false}
  if(!isCurrentEditor())return false;
  const e=q.data,initialMode=(e.sets||[]).some(x=>x.mode==='countdown')?'countdown':(e.sets||[]).some(x=>x.mode==='stopwatch')?'stopwatch':'reps';
  const initialReps=(e.sets||[]).map(x=>x.reps).join(', '),initialLoads=(e.sets||[]).map(x=>x.load_kg??'').join(';');
  const initialCount=Math.max(1,(e.sets||[]).length||1),initialTarget=(e.sets||[]).find(x=>x.mode==='countdown')?.target_seconds||40;
  const selectedCatalogItem=catalog.find(item=>String(item.id)===String(e.catalog_exercise_id));
  const selectedCatalogLabel=selectedCatalogItem?normalizeHumanText(selectedCatalogItem.name):'Selecione um exercício…';
  const fields='<div class="field"><label for="editCatalogPickerToggle">Exercício</label><div class="catalog-picker" style="position:relative">'
   +'<button type="button" id="editCatalogPickerToggle" class="secondary" aria-expanded="false" style="width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center"><span id="editCatalogPickerLabel">'+esc(selectedCatalogLabel)+'</span><span aria-hidden="true">▾</span></button>'
   +'<div id="editCatalogPickerPanel" style="display:none;position:absolute;z-index:30;top:calc(100% + 5px);left:0;right:0;background:#111a23;border:1px solid #354454;border-radius:10px;padding:10px;box-shadow:0 12px 28px #0009;max-height:320px;overflow:auto">'
   +'<input id="editSearchCatalogExercise" type="search" placeholder="Pesquisar exercício, músculo ou equipamento…" aria-label="Pesquisar exercício" style="width:100%;margin-bottom:8px">'
   +'<div class="catalog-picker-filters" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px">'
   +'<select id="editCatalogFilterGroup" aria-label="Filtrar grupo"><option value="">Todos os grupos</option></select><select id="editCatalogFilterModality" aria-label="Filtrar modalidade"><option value="">Todas as modalidades</option></select>'
   +'<select id="editCatalogFilterEquipment" aria-label="Filtrar equipamento"><option value="">Todos os equipamentos</option></select><select id="editCatalogFilterPattern" aria-label="Filtrar movimento"><option value="">Todos os movimentos</option></select></div>'
   +'<div id="editCatalogPickerResults"></div></div></div><select id="editorCatalogExercise" required style="display:none">'+exerciseCatalogOptions(catalog,e.catalog_exercise_id)+'</select></div>'
   +'<div class="field"><label for="editorExerciseMode">Tipo de exercício</label><select id="editorExerciseMode"><option value="reps" '+(initialMode==='reps'?'selected':'')+'>Peso e repetições</option><option value="countdown" '+(initialMode==='countdown'?'selected':'')+'>Tempo com duração-alvo</option><option value="stopwatch" '+(initialMode==='stopwatch'?'selected':'')+'>Cronômetro livre</option></select></div>'
   +'<div id="editorTimedSetFields" style="display:'+(initialMode==='reps'?'none':'block')+'">'+editorField('editorTimedSetCount','Quantidade de séries',String(initialCount),'number')+( '<div id="editorTargetSecondsField" style="display:'+(initialMode==='countdown'?'block':'none')+'">'+editorField('editorTargetSeconds','Duração-alvo (segundos)',String(initialTarget),'number')+'</div>')+'</div>'
   +'<div id="editorRepFields" style="display:'+(initialMode==='reps'?'block':'none')+'">'+editorField('editorExerciseReps','Séries e repetições',initialReps||'3 x 10','text','Ex.: 3 x 10, 3 x MR ou 12, 10, 8')+editorField('editorExerciseLoads','Carga por série (kg)',initialLoads,'text','Ex.: 50; 50; 45')+'<p class="muted">Use ponto e vírgula para informar uma carga por série. Um único valor é aplicado a todas as séries. Se mudar a quantidade de séries e mantiver as cargas atuais, elas serão preservadas por posição.</p></div>'
   +editorField('editorExerciseRest','Descanso',String(e.rest_seconds??0),'text','Segundos, mm:ss ou minutos');
  showProgramEditor('Editar exercício',fields,async()=>{
   if(!isCurrentEditor())return false;
   const catalogId=$('editorCatalogExercise').value,item=catalog.find(x=>String(x.id)===String(catalogId));
   if(!item){await showWorkoutDialog({title:'Exercício não selecionado',message:'Selecione um exercício do catálogo para continuar.',confirmLabel:'Entendi'});return false}
   const exerciseMode=$('editorExerciseMode').value,oldLoads=(e.sets||[]).map(x=>x.load_kg??null);
   let sets;
   if(exerciseMode==='reps'){
    let reps;try{reps=parseRepScheme($('editorExerciseReps').value)}catch(err){await showWorkoutDialog({title:'Séries ou repetições inválidas',message:err.message,confirmLabel:'Corrigir'});return false}
    const loadText=$('editorExerciseLoads').value;let loads;
    if(loadText===initialLoads)loads=reps.map((_,i)=>oldLoads[i]??(i>0?oldLoads[i-1]??null:null));
    else if(!loadText.trim())loads=reps.map(()=>null);
    else{let parts=loadText.split(';').map(x=>x.trim());if(parts.length===1&&reps.length>1)parts=Array(reps.length).fill(parts[0]);if(parts.length!==reps.length){await showWorkoutDialog({title:'Cargas incompletas',message:'Informe uma carga ou um valor por série.',confirmLabel:'Corrigir'});return false}loads=parts.map(v=>v===''||v==='-'?null:Number(v.replace(',','.')));if(loads.some(v=>v!==null&&(!Number.isFinite(v)||v<0))){await showWorkoutDialog({title:'Carga inválida',message:'Revise as cargas informadas. Use valores iguais ou maiores que zero.',confirmLabel:'Corrigir'});return false}}
    sets=reps.map((r,i)=>({reps:r,load_kg:loads[i]??null,mode:'reps'}));
   }else{
    const count=Number($('editorTimedSetCount').value),target=Number($('editorTargetSeconds')?.value)||0;
    if(!Number.isInteger(count)||count<1||count>30){await showWorkoutDialog({title:'Quantidade de séries inválida',message:'Informe entre 1 e 30 séries.',confirmLabel:'Corrigir'});return false}
    if(exerciseMode==='countdown'&&(!Number.isInteger(target)||target<1||target>86400)){await showWorkoutDialog({title:'Duração-alvo inválida',message:'Informe uma duração entre 1 segundo e 24 horas.',confirmLabel:'Corrigir'});return false}
    sets=Array.from({length:count},()=>({reps:0,load_kg:null,mode:exerciseMode,target_seconds:exerciseMode==='countdown'?target:null}));
   }
   let rest;try{rest=parseRestSeconds($('editorExerciseRest').value.trim())}catch(err){await showWorkoutDialog({title:'Descanso inválido',message:err.message,confirmLabel:'Corrigir'});return false}
   const sameCatalog=String(item.id)===String(e.catalog_exercise_id);
   // Trocar por outro exercício cria uma nova identidade lógica; renomear ou apenas
   // vincular um registro legado ao mesmo item do catálogo preserva o histórico.
   const sameLogicalExercise=sameCatalog||(!e.catalog_exercise_id&&exerciseCatalogKey(item.name)===exerciseCatalogKey(e.name));
   const newExerciseIdentity=()=>window.crypto?.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)});
   const identityUpdate=sameLogicalExercise?{}:{identity_id:newExerciseIdentity()};
   const visualUpdate={media_url:item.demonstration_image_url||(sameCatalog?e.media_url:null),execution_instructions:item.execution_instructions||(sameCatalog?e.execution_instructions:null),primary_muscles:item.primary_muscles||(sameCatalog?e.primary_muscles:null)};
   if(item.__visualFieldsAvailable){visualUpdate.media_end_url=item.demonstration_end_image_url||(sameCatalog?e.media_end_url:null);visualUpdate.secondary_muscles=item.secondary_muscles||(sameCatalog?e.secondary_muscles:null)}
   const {error}=await db.from('training_exercises').update({name:normalizeHumanText(item.name),catalog_exercise_id:item.id,sets,rest_seconds:rest,...identityUpdate,...visualUpdate}).eq('id',id);
   if(!isCurrentEditor())return false;
   if(error){await showWorkoutDialog({title:'Não foi possível salvar o exercício',message:error.message,confirmLabel:'Entendi',danger:true});return false}
   await refresh();return true;
  });
  const editPickerPanel=$('editCatalogPickerPanel'),editPickerToggle=$('editCatalogPickerToggle'),editPickerSelect=$('editorCatalogExercise');
  const editFilterValues=field=>collectExerciseFilterValues(catalog,field);
  const fillEditFilter=(id,field,label)=>{
   const select=$(id),values=editFilterValues(field);
   select.innerHTML='<option value="">'+label+'</option>'+values.map(value=>'<option value="'+esc(value)+'">'+esc(value)+'</option>').join('');
  };
  fillEditFilter('editCatalogFilterGroup','taxonomy_groups','Todos os grupos');
  fillEditFilter('editCatalogFilterModality','taxonomy_modalities','Todas as modalidades');
  fillEditFilter('editCatalogFilterEquipment','taxonomy_equipment','Todos os equipamentos');
  fillEditFilter('editCatalogFilterPattern','taxonomy_patterns','Todos os movimentos');
  const renderEditCatalogPicker=(query='')=>{
   const filters={group:$('editCatalogFilterGroup').value,modality:$('editCatalogFilterModality').value,equipment:$('editCatalogFilterEquipment').value,pattern:$('editCatalogFilterPattern').value};
   $('editCatalogPickerResults').innerHTML=renderEditExerciseCatalogPicker(catalog,query,filters,{exerciseSearchKey,normalizeHumanText,escapeHtml:esc});
  };
  renderEditCatalogPicker();
  editPickerToggle.onclick=()=>{
   const opening=editPickerPanel.style.display==='none';
   editPickerPanel.style.display=opening?'block':'none';
   editPickerToggle.setAttribute('aria-expanded',String(opening));
   if(opening)$('editSearchCatalogExercise').focus();
  };
  $('editSearchCatalogExercise').oninput=()=>renderEditCatalogPicker($('editSearchCatalogExercise').value);
  ['editCatalogFilterGroup','editCatalogFilterModality','editCatalogFilterEquipment','editCatalogFilterPattern'].forEach(id=>$(id).onchange=()=>renderEditCatalogPicker($('editSearchCatalogExercise').value));
  $('editCatalogPickerResults').onclick=event=>{
   const option=event.target.closest('[data-edit-catalog-pick]');if(!option)return;
   const item=catalog.find(value=>String(value.id)===String(option.dataset.editCatalogPick));if(!item)return;
   editPickerSelect.value=String(item.id);
   $('editCatalogPickerLabel').textContent=normalizeHumanText(item.name);
   editPickerPanel.style.display='none';editPickerToggle.setAttribute('aria-expanded','false');
  };
  $('editorExerciseMode').onchange=()=>{
   const timed=$('editorExerciseMode').value!=='reps';
   $('editorTimedSetFields').style.display=timed?'block':'none';
   $('editorRepFields').style.display=timed?'none':'block';
   $('editorTargetSecondsField').style.display=$('editorExerciseMode').value==='countdown'?'block':'none';
  };
 }
 async function deleteExercise(id){
  const db=dbRef(),program=current,programVersion=version,userId=userRef()?.id,focusedSubworkoutId=editorSubworkoutId;
  if(!db||!program||!programVersion||!userId)return false;
  const isCurrentEditor=()=>userRef()?.id===userId&&current?.id===program.id&&version?.id===programVersion.id&&editorSubworkoutId===focusedSubworkoutId;
  const refresh=async()=>{if(!isCurrentEditor())return;if(focusedSubworkoutId)await openWorkoutEditor(focusedSubworkoutId,userId,db);else await openProgram(program.id,userId,db)};
  const q=await db.from('training_exercises').select('*').eq('id',id).maybeSingle();
  if(!isCurrentEditor())return false;
  if(q.error||!q.data){await showWorkoutDialog({title:'Não foi possível localizar o exercício',message:q.error?.message||'O exercício não foi encontrado nesta versão.',confirmLabel:'Entendi',danger:true});return false}
  if(await showWorkoutDialog({title:'Excluir exercício?',message:'“'+q.data.name+'” será removido desta versão. Registros históricos não serão apagados.',confirmLabel:'Excluir exercício',cancelLabel:'Manter exercício',danger:true})!==true)return;
  if(!isCurrentEditor())return false;
  const used=await db.from('training_set_logs').select('id',{count:'exact',head:true}).eq('exercise_id',id);
  if(!isCurrentEditor())return false;
  if(used.error){await showWorkoutDialog({title:'Não foi possível verificar o histórico',message:used.error.message,confirmLabel:'Entendi',danger:true});return false}
  if((used.count||0)>0){await showWorkoutDialog({title:'Exercício com histórico',message:'Este exercício possui séries registradas e não pode ser excluído. O histórico será preservado.',confirmLabel:'Entendi'});return false}
  const {error}=await db.from('training_exercises').delete().eq('id',id);
  if(!isCurrentEditor())return false;
  if(error){await showWorkoutDialog({title:'Não foi possível excluir o exercício',message:error.message,confirmLabel:'Entendi',danger:true});return false}
  await refresh();
 }
 async function requestDeletion(expectedUserId=userRef()?.id,expectedDb=dbRef(),expectedProgram=current){
  return withProgramActionLock('deleteRequest',async()=>{
   const db=expectedDb,program=expectedProgram,userId=expectedUserId;
   const isCurrentProgram=()=>!!db&&!!userId&&userRef()?.id===userId&&current?.id===program?.id;
   if(!isCurrentProgram())return false;
   const reasonInput=await showWorkoutDialog({title:'Solicitar arquivamento',message:'Se desejar, informe o motivo do pedido. O atleta ainda precisará aprovar ou rejeitar a solicitação.',confirmLabel:'Enviar pedido',cancelLabel:'Cancelar',input:{type:'text',label:'Motivo (opcional)',placeholder:'Descreva o motivo do pedido',maxLength:240,allowEmpty:true}});if(reasonInput===null)return false;const reason=reasonInput.trim()||null;
   if(!isCurrentProgram())return false;
   const {error}=await db.from('training_program_deletion_requests').insert({program_id:program.id,requested_by:userId,reason});
   if(!isCurrentProgram())return false;
   if(error){await showWorkoutDialog({title:'Não foi possível enviar o pedido',message:error.message,confirmLabel:'Entendi',danger:true});return false}
   const updated=await db.from('training_programs').update({status:'deletion_pending'}).eq('id',program.id);
   if(!isCurrentProgram())return false;
   if(updated.error){await showWorkoutDialog({title:'Pedido não concluído',message:updated.error.message,confirmLabel:'Entendi',danger:true});return false}
   await db.from('app_notifications').insert({user_id:program.athlete_id,type:'deletion_request',title:'Pedido de arquivamento',body:'Um profissional solicitou arquivar um programa. Aprove ou rejeite o pedido.',entity_id:program.id});
   if(!isCurrentProgram())return false;
   await showWorkoutDialog({title:'Pedido enviado',message:'O atleta receberá a solicitação e poderá aprovar ou rejeitar o arquivamento do programa.',confirmLabel:'Entendi'});
  });
 }
 let sessionPlan=[],sessionIndex=0,sessionExerciseRows=[],sessionLoads={},sessionSetLogs=[],sessionVelocityDrafts={},skippedSetKeys=new Set(),skippedExerciseIndices=new Set();
 let previousLoadsByExercise={};
 function adjustLoad(loadKey,delta){
  const input=$('sessionLoad');
  if(!input)return;
  const raw=input.value.trim();
  const current=raw===''?0:Number(raw.replace(',','.'));
  if(!Number.isFinite(current))return;
  const next=Math.max(0,Math.round((current+delta)*100)/100);
  input.value=String(next);
  input.dataset.userEdited='true';
  sessionLoads[loadKey]=input.value;
  const hint=$('previousLoadHint');if(hint)hint.textContent='Carga ajustada';
  persistWorkoutState();
 }
 function exerciseLoadNameIdentity(exercise){
  const legacyName=exerciseIdentity(exercise?.name);
  return legacyName?'name:'+legacyName:'';
 }
 function exerciseLoadIdentity(exercise){
  const stableIdentity=String(exercise?.identity_id||'').trim();
  return stableIdentity?'identity:'+stableIdentity:exerciseLoadNameIdentity(exercise);
 }
 function previousLoadForExerciseSet(exercise,setNumber){
  return previousLoadsByExercise[exerciseLoadIdentity(exercise)]?.[setNumber]??
   previousLoadsByExercise[exerciseLoadNameIdentity(exercise)]?.[setNumber];
 }
 async function preloadPreviousLoads(exercises,expectedUserId=userRef()?.id,expectedDb=dbRef()){
  const u=userRef(),db=expectedDb;if(!u||!db||!exercises?.length||u.id!==expectedUserId)return;
  const isSameAccount=()=>userRef()?.id===expectedUserId;
  previousLoadsByExercise={};
  const wanted=new Set(exercises.flatMap(e=>[exerciseLoadIdentity(e),exerciseLoadNameIdentity(e)]).filter(Boolean));if(!wanted.size)return;
  const activeSessionId=session?.id||'00000000-0000-0000-0000-000000000000';
  const [sessions,allExercises]=await Promise.all([
   db.from('training_sessions').select('id').eq('athlete_id',expectedUserId).neq('id',activeSessionId).order('started_at',{ascending:false}).limit(500),
   db.from('training_exercises').select('id,identity_id,name')
  ]);
  if(!isSameAccount())return;
  if(sessions.error||allExercises.error){console.warn('Não foi possível consultar cargas anteriores',sessions.error||allExercises.error);return}
  const matching=(allExercises.data||[]).map(e=>({...e,loadIdentity:exerciseLoadIdentity(e)})).filter(e=>wanted.has(e.loadIdentity));
  if(!matching.length||!sessions.data?.length){previousLoadsByExercise={};return}
  const sessionIds=sessions.data.map(x=>x.id),exerciseIds=matching.map(x=>x.id),identityById=new Map(matching.map(x=>[x.id,x.loadIdentity]));
  const logs=await db.from('training_set_logs').select('exercise_id,set_number,load_kg,completed_at,session_id').in('session_id',sessionIds).in('exercise_id',exerciseIds).not('load_kg','is',null).order('completed_at',{ascending:false}).limit(5000);
  if(!isSameAccount())return;
  if(logs.error){console.warn('Não foi possível consultar cargas anteriores',logs.error);return}
  const nextLoads=buildPreviousLoadsByExercise(logs.data||[],identityById);
  if(isSameAccount())previousLoadsByExercise=nextLoads;
 }
 let sessionView='picker',restSnapshot=null,restoreAttempted=false,restorePromise=null,restoreUserId=null,restoreGeneration=0;
 const sessionStorageKeyFor=userId=>'nexfit-active-workout:'+String(userId||'');
 const sessionStorageKey=()=>sessionStorageKeyFor(userRef()?.id);
 function persistWorkoutState(){
  if(!session||!userRef()?.id)return false;
  try{const rest=activeRest?{deadline:activeRest.deadline,total:activeRest.total,remaining:activeRest.remaining,paused:activeRest.paused,nextText:activeRest.nextText,notified:activeRest.notified,itemIndex:sessionIndex}:null;
   localStorage.setItem(sessionStorageKey(),JSON.stringify({userId:userRef().id,sessionId:session.id,programId:current?.id,versionId:version?.id,subworkoutId:session.subworkout_id,sessionIndex,sessionLoads,sessionVelocityDrafts,skippedSetKeys:[...skippedSetKeys],skippedExerciseIndices:[...skippedExerciseIndices],view:sessionView,rest,exerciseTimer:activeExerciseTimer?{...activeExerciseTimer}:null,draftReps:$('sessionReps')?.value??null,draftLoad:$('sessionLoad')?.value??null,draftEffortType:$('sessionEffortType')?.value??'none',draftEffortValue:$('sessionEffortValue')?.value??'',session,sessionSetLogs,sessionExerciseRows,current,version,subworkouts,localOnly:!!session.localOnly,updatedAt:Date.now()}));
   return true;
  }catch(e){console.warn('Não foi possível guardar a sessão localmente',e);return false}
 }
 function clearPersistedWorkout(userId=userRef()?.id){try{if(userId)localStorage.removeItem(sessionStorageKeyFor(userId))}catch{}}
 function withPendingCancellationQueueLock(userId,operation){
  return workoutSyncCore.withCrossContextLock(navigator.locks,'nexfit-workout-cancellations:'+String(userId),operation);
 }
 async function queueWorkoutCancellation(sessionId,userId=userRef()?.id){
  if(!sessionId||!userId)return false;
  try{
   return await withPendingCancellationQueueLock(userId,()=>{
    const key='nexfit-pending-workout-cancellations:'+String(userId),pending=JSON.parse(localStorage.getItem(key)||'[]');
    const queue=workoutSyncCore.queueCancellation(pending,sessionId,userId,new Date().toISOString());
    if(!queue)return false;
    localStorage.setItem(key,JSON.stringify(queue));return true;
   });
  }catch(error){console.warn('Não foi possível guardar o cancelamento pendente',error);return false}
 }
 async function syncPendingWorkoutCancellations(syncUserId,syncDb){
  if(!navigator.onLine||!syncDb||!syncUserId||userRef()?.id!==syncUserId)return false;
  const key='nexfit-pending-workout-cancellations:'+syncUserId;let pending=[];
  try{
   pending=await withPendingCancellationQueueLock(syncUserId,()=>{
    const stored=JSON.parse(localStorage.getItem(key)||'[]');
    const normalized=workoutSyncCore.parseOwnedCancellationQueue(stored,syncUserId);
    localStorage.setItem(key,JSON.stringify(normalized));return normalized;
   });
  }catch(error){console.warn('Não foi possível ler ou normalizar a fila local de cancelamentos',error);return false}
  if(!pending.length)return true;
  for(const item of pending){
   if(userRef()?.id!==syncUserId)return false;
   const cancelled=await workoutSyncCore.cancelOwnedWorkoutSession({
    sessionId:item.sessionId,userId:syncUserId,isCurrent:()=>userRef()?.id===syncUserId,
    db:{
     findOwnedSession:(id,user)=>syncDb.from('training_sessions').select('id').eq('id',id).eq('athlete_id',user).maybeSingle(),
     deleteSetLogs:id=>syncDb.from('training_set_logs').delete().eq('session_id',id),
     deleteSession:(id,user)=>syncDb.from('training_sessions').delete().eq('id',id).eq('athlete_id',user)
    }
   });
   if(!cancelled.ok)return false;
   try{
    pending=await withPendingCancellationQueueLock(syncUserId,()=>{
     const latest=JSON.parse(localStorage.getItem(key)||'[]');
     const owned=workoutSyncCore.parseOwnedCancellationQueue(latest,syncUserId);
     const updated=workoutSyncCore.removePendingCancellation(owned,item.sessionId,syncUserId);
     localStorage.setItem(key,JSON.stringify(updated));return updated;
    });
   }catch(error){console.warn('Cancelamento concluído, mas não foi possível atualizar a fila local',error);return false}
  }
  return true;
 }
 function assignRestoredSession(value){session=value}
 async function restoreWorkoutState(){
  if(session)return true;const u=userRef(),db=dbRef(),generation=restoreGeneration;if(!u||!db)return false;
  let saved;try{saved=workoutSyncCore.parseOwnedSessionSnapshot(localStorage.getItem(sessionStorageKey()),u.id)}catch{saved=null}
  if(!saved)return false;
  if(saved.session?.status==='completed'||saved.session?.finished_at){await syncPendingWorkout();return false}
  let remoteSession=null,remoteLogs=null;
  if(navigator.onLine&&!saved.localOnly){
   const sq=await db.from('training_sessions').select('*').eq('id',saved.sessionId).eq('athlete_id',u.id).maybeSingle();
   if(!sq.error&&sq.data)remoteSession=sq.data;
   if(remoteSession){const lq=await db.from('training_set_logs').select('*').eq('session_id',saved.sessionId);if(!lq.error)remoteLogs=lq.data||[]}
  }
  if(generation!==restoreGeneration||userRef()?.id!==u.id)return false;
  const localFallback=!!(saved.session&&saved.current&&saved.version&&saved.sessionExerciseRows?.length);
  if(!remoteSession&&!localFallback)return false;
  if(remoteSession&&!localFallback){
   const [pq,vq,wq,eq]=await Promise.all([
    db.from('training_programs').select('*').eq('id',saved.programId).maybeSingle(),
    db.from('training_program_versions').select('*').eq('id',saved.versionId).maybeSingle(),
    db.from('training_subworkouts').select('*').eq('version_id',saved.versionId).order('position'),
    db.from('training_exercises').select('*').eq('subworkout_id',saved.subworkoutId).order('position')
   ]);
   if(generation!==restoreGeneration||userRef()?.id!==u.id)return false;
   if(pq.error||vq.error||wq.error||eq.error||!pq.data||!vq.data||!eq.data?.length)return false;
   saved.current=pq.data;saved.version=vq.data;saved.subworkouts=wq.data||[];saved.sessionExerciseRows=eq.data;saved.session=remoteSession;
  }
  if(generation!==restoreGeneration||userRef()?.id!==u.id)return false;
  if(remoteSession?.status==='completed'){clearPersistedWorkout();return false}
  assignRestoredSession(remoteSession||saved.session);current=saved.current;version=saved.version;subworkouts=saved.subworkouts||[];
  sessionExerciseRows=saved.sessionExerciseRows||[];sessionPlan=[];
  sessionExerciseRows.forEach((exercise,exerciseIndex)=>(exercise.sets||[]).forEach((set,setIndex)=>sessionPlan.push({exercise,exerciseIndex,set,setIndex})));
  const localLogs=Array.isArray(saved.sessionSetLogs)?saved.sessionSetLogs:[],serverLogs=Array.isArray(remoteLogs)?remoteLogs:null;
  if(serverLogs){
   sessionSetLogs=workoutSyncCore.mergeSetLogs(serverLogs,localLogs);
  }else sessionSetLogs=localLogs;sessionIndex=Math.max(0,Math.min(Number(saved.sessionIndex)||0,Math.max(0,sessionPlan.length-1)));
  sessionLoads=saved.sessionLoads||{};sessionVelocityDrafts=saved.sessionVelocityDrafts||{};skippedSetKeys=new Set(saved.skippedSetKeys||[]);skippedExerciseIndices=new Set(saved.skippedExerciseIndices||[]);sessionView=saved.view||'picker';restSnapshot=saved.rest||null;activeExerciseTimer=saved.exerciseTimer?{...saved.exerciseTimer}:null;
  if(sessionView==='exercise'){
   shell('Executando exercício','<div id="sessionExercises"></div>');renderSessionStep();
   if(saved.draftLoad!==null&&$('sessionLoad')){$('sessionLoad').value=saved.draftLoad;$('sessionLoad').dataset.userEdited='true'}
   if(saved.draftReps!==null&&$('sessionReps')){$('sessionReps').value=saved.draftReps;$('sessionReps').oninput?.()}if($('sessionEffortType'))$('sessionEffortType').value=saved.draftEffortType||'none';if($('sessionEffortValue'))$('sessionEffortValue').value=saved.draftEffortValue??'';
   if(restSnapshot&&sessionPlan[restSnapshot.itemIndex]){
    const item=sessionPlan[restSnapshot.itemIndex],rest=restSnapshot,sessionId=session.id;
    let restoredRest=null;
    const advance=workoutSyncCore.createOnce(()=>{
     if(session?.id!==sessionId||activeRest!==restoredRest)return false;
     if(timer){clearInterval(timer);timer=null}
     activeRest=null;restSnapshot=null;
     return advanceAfterSet(item);
    });
    restoredRest={deadline:rest.deadline,total:rest.total,remaining:rest.remaining,paused:rest.paused,advance,nextText:rest.nextText,notified:rest.notified};
    activeRest=restoredRest;
    restoreActiveRestUI();
   }
  }else renderExercisePicker();
  persistWorkoutState();
  if(navigator.onLine)syncPendingWorkout();
  return true;
 }
 window.resetStrengthUserState=function(){
   window.resetWorkoutHistoryUserState?.();
   window.resetNexfitExerciseEvolutionUserState?.();
  $('programEditorModal')?.classList.remove('show');
  if(session)persistWorkoutState();
  plans=[];activeTrainingTab='mine';showArchivedPlans=false;window.__nexfitOfflineMode=false;
  ['programList','programManagement','trainingManagement','exerciseEvolution','accessList','notifications'].forEach(id=>{const node=$(id);if(node)node.replaceChildren()});
  restoreGeneration++;restoreAttempted=false;restoreUserId=null;restorePromise=null;
  if(timer)clearInterval(timer);timer=null;activeRest=null;restSnapshot=null;
  session=null;sessionPlan=[];sessionIndex=0;sessionExerciseRows=[];sessionLoads={};sessionSetLogs=[];sessionVelocityDrafts={};
  skippedSetKeys.clear();skippedExerciseIndices.clear();current=null;version=null;subworkouts=[];editorSubworkoutId=null;previousLoadsByExercise={};actionLocks.delete('savingSet');savingSetOwner=null;actionLocks.delete('skippingExercise');actionLocks.delete('finishingSession');finishingSessionOwner=null;
 };
 function pendingCompletedWorkout(userId=userRef()?.id){
  if(!userId)return null;
  try{
   const saved=workoutSyncCore.parseOwnedSessionSnapshot(localStorage.getItem(sessionStorageKeyFor(userId)),userId);
   return saved?.session&&(saved.session.status==='completed'||!!saved.session.finished_at)?saved:null;
  }catch{return null}
 }
 function updateWorkoutSyncFeedback(status){
  const synced=status==='synced',message=synced?'✓ Treino sincronizado e confirmado no histórico.':'Treino concluído salvo neste aparelho. A sincronização ainda não foi confirmada; seus dados locais foram preservados e haverá nova tentativa.';
  const banner=$('workoutSyncStatus');
  if(banner){banner.className='workout-sync-status '+(synced?'synced':'pending');banner.textContent=message}
  const completion=section.querySelector('.completion-sync');
  if(completion){completion.classList.toggle('pending',!synced);completion.textContent=message}
 }
 async function syncPendingWorkout(){
  const syncUserId=userRef()?.id,syncDb=dbRef();if(!syncUserId||!syncDb)return false;
    const isSameAccount=()=>userRef()?.id===syncUserId;
   return workoutSyncCoordinator.run(syncUserId,async()=>{
  const runSync=async()=>{
  if(!navigator.onLine||!isSameAccount())return false;
  if(!await syncPendingWorkoutCancellations(syncUserId,syncDb)||!isSameAccount())return false;
  const storageKey=sessionStorageKeyFor(syncUserId);
  let saved;try{saved=workoutSyncCore.parseOwnedSessionSnapshot(localStorage.getItem(storageKey),syncUserId)}catch{saved=null}
  if(!saved||!saved.session)return false;
  try{
  const adapter={
   upsertSession:payload=>syncDb.from('training_sessions').upsert(payload,{onConflict:'id',ignoreDuplicates:true}),
   upsertSetLogs:async rows=>{const inserted=await syncDb.from('training_set_logs').upsert(rows,{onConflict:'session_id,exercise_id,set_number',ignoreDuplicates:true});if(inserted.error)return inserted;for(const row of rows.filter(value=>Array.isArray(value.velocity_reps)&&value.velocity_reps.length)){const filled=await syncDb.from('training_set_logs').update({velocity_reps:row.velocity_reps,velocity_source:row.velocity_source}).eq('session_id',row.session_id).eq('exercise_id',row.exercise_id).eq('set_number',row.set_number).is('velocity_reps',null);if(filled.error)return filled}return inserted},
   completeSession:payload=>syncDb.from('training_sessions').update({status:payload.status,finished_at:payload.finished_at,...(payload.session_rpe===undefined?{}:{session_rpe:payload.session_rpe})}).eq('id',payload.id).eq('athlete_id',payload.athlete_id),
   findActivityByMarker:(userId,notes)=>syncDb.from('activities').select('id').eq('user_id',userId).eq('notes',notes).maybeSingle(),
   insertActivity:payload=>syncDb.from('activities').insert(payload).select('id').single(),
   findActivityByIdAndMarker:(id,userId,notes)=>syncDb.from('activities').select('id').eq('id',id).eq('user_id',userId).eq('notes',notes).maybeSingle()
  };
  const result=await workoutSyncCore.syncWorkoutSnapshot({saved,userId:syncUserId,db:adapter,isCurrent:isSameAccount});
  if(!result.ok||!isSameAccount())return false;
  if(result.completed){
   updateWorkoutSyncFeedback('synced');
   const {activityId,activityPayload}=result;
   if(typeof activities!=='undefined'&&!activities.some(item=>item.id===activityId))activities.unshift({id:activityId,sport:'Musculação',date:activityPayload.activity_date,duration:activityPayload.duration_minutes,distance:0,notes:activityPayload.notes});
   try{localStorage.removeItem(storageKey)}catch{}
   if(typeof window.render==='function')window.render();
   return true;
  }
  saved.localOnly=false;saved.session.localOnly=false;try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{}
  if(isSameAccount()&&session?.id===saved.session.id){session.localOnly=false;persistWorkoutState()}
  return true;
  }catch(error){console.warn('Falha ao sincronizar treino offline',error);return false}
  };
  return workoutSyncCore.withCrossContextLock(navigator.locks,'nexfit-workout-sync:'+syncUserId,async()=>{
   if(!isSameAccount())return false;
   return runSync();
  });
  });
 }

 window.addEventListener('online',()=>{syncPendingWorkout().then(ok=>{if(ok&&session?.status==='completed'){session=null;home()}}).catch(error=>console.warn('Falha ao sincronizar treino pendente',error))});
 window.addEventListener('pagehide',persistWorkoutState);window.addEventListener('beforeunload',persistWorkoutState);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')persistWorkoutState();else if(navigator.onLine)syncPendingWorkout()});

 function startExerciseTimer(){const item=sessionPlan[sessionIndex];if(!item||!item.set?.mode||item.set.mode==='reps')return;if(!activeExerciseTimer)activeExerciseTimer={mode:item.set.mode,targetSeconds:Number(item.set.target_seconds)||0,elapsedSeconds:0,running:false,startedAt:null};if(activeExerciseTimer.running)return;activeExerciseTimer.startedAt=Date.now();activeExerciseTimer.running=true;persistWorkoutState();if(timer)clearInterval(timer);timer=setInterval(tickExerciseTimer,200);tickExerciseTimer()}
 function pauseExerciseTimer(){if(!activeExerciseTimer?.running)return;activeExerciseTimer.elapsedSeconds=exerciseTimerElapsed(activeExerciseTimer);activeExerciseTimer.running=false;activeExerciseTimer.startedAt=null;if(timer)clearInterval(timer);timer=null;persistWorkoutState();tickExerciseTimer()}
 function tickExerciseTimer(){if(!activeExerciseTimer)return;const elapsed=exerciseTimerElapsed(activeExerciseTimer),target=activeExerciseTimer.targetSeconds,remaining=Math.max(0,target-elapsed),clock=$('exerciseClock'),button=$('completeSet');if(clock)clock.textContent=formatWorkoutTime(activeExerciseTimer.mode==='countdown'?remaining:elapsed);const toggle=$('toggleExerciseTimer');if(toggle)toggle.textContent=activeExerciseTimer.running?'Pausar':'Continuar';if(activeExerciseTimer.mode==='countdown'&&target>0&&remaining===0&&activeExerciseTimer.running){activeExerciseTimer.elapsedSeconds=target;activeExerciseTimer.running=false;activeExerciseTimer.startedAt=null;if(timer)clearInterval(timer);timer=null;if(button)button.textContent='Registrando…';completeCurrentSet();return}if(button)button.textContent=activeExerciseTimer.mode==='countdown'?'Concluir série':'Registrar tempo';const second=Math.floor(elapsed);if(second!==lastExerciseTimerPersistedSecond){lastExerciseTimerPersistedSecond=second;persistWorkoutState()}}
function renderSessionStep(){
  sessionView='exercise';
  const host=$('sessionExercises');if(!host)return;
  if(sessionIndex>=sessionPlan.length){renderExercisePicker();return}
  const item=sessionPlan[sessionIndex],e=item.exercise,set=item.set,setNo=item.setIndex+1,total=(e.sets||[]).length;
  const planned=set.reps==='MR'?'MR':Number(set.reps)||0,loadKey=e.id+':'+item.setIndex;
  const previousLoad=previousLoadForExerciseSet(e,setNo);
  if(sessionLoads[loadKey]===undefined)sessionLoads[loadKey]=previousLoad??set.load_kg??(item.setIndex>0?(sessionLoads[e.id+':'+(item.setIndex-1)]??''):'');
  const loadValue=sessionLoads[loadKey],loggedSets=sessionSetLogs.length,allSets=sessionPlan.length;
  let guidanceExercise=e;
  try{
   const cacheUserId=userRef()?.id,raw=cacheUserId?localStorage.getItem('nexfit-exercise-library:v2:'+cacheUserId):null;
   const libraryItems=raw?JSON.parse(raw).items:[];
   guidanceExercise=resolveWorkoutExerciseGuidance(e,libraryItems,exerciseSearchKey);
  }catch{}
  const guidance=renderExerciseGuidanceMarkup(guidanceExercise,{renderExecutionMuscleMap,normalizeHumanText,escapeHtml:esc});
  host.innerHTML=renderWorkoutExecutionMarkup({
   currentTitle:current.title,exerciseName:e.name,exerciseNotes:e.notes,exerciseIndex:item.exerciseIndex,
   exerciseCount:sessionExerciseRows.length,loggedSets,allSets,guidance,set,setNo,total,planned,loadValue,previousLoad,activeExerciseTimer
  },{normalizeHumanText,escapeHtml:esc,formatWorkoutTime,exerciseTimerElapsed});
  const velocityDraftKey=e.id+':'+setNo,vbtRepHost=$('vbtRepInputs');
  const readVelocityDraft=()=>vbtRepHost?[...vbtRepHost.querySelectorAll('[data-vbt-mean]')].map(input=>({rep_number:Number(input.dataset.vbtMean),mean_velocity_mps:input.value,peak_velocity_mps:vbtRepHost.querySelector('[data-vbt-peak="'+input.dataset.vbtMean+'"]')?.value??''})):[];
  const renderVelocityInputs=(count,preserve=true)=>{
   if(!vbtRepHost)return;
   const existing=readVelocityDraft();
   if(preserve&&existing.length){const n=Math.min(50,Math.max(0,Math.floor(Number(count)||0)));sessionVelocityDrafts[velocityDraftKey]=n?existing.slice(0,n):existing}
   const n=Math.min(50,Math.max(0,Math.floor(Number(count)||0))),draft=sessionVelocityDrafts[velocityDraftKey]||[];
   if(!n){vbtRepHost.innerHTML='<p class="muted" style="font-size:12px;margin:8px 0">Informe as repetições realizadas para abrir os campos de velocidade.</p>';return}
   vbtRepHost.innerHTML=Array.from({length:n},(_,i)=>{const number=i+1,row=draft.find(value=>value.rep_number===number)||{};return '<div style="display:grid;grid-template-columns:42px minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:end;margin-top:8px"><strong style="font-size:12px;padding-bottom:10px">Rep '+number+'</strong><label style="font-size:11px;color:#91a0af">Média (m/s)<input type="text" inputmode="decimal" maxlength="8" data-vbt-mean="'+number+'" value="'+esc(row.mean_velocity_mps??'')+'" placeholder="0,00" style="width:100%;box-sizing:border-box"></label><label style="font-size:11px;color:#91a0af">Pico (m/s)<input type="text" inputmode="decimal" maxlength="8" data-vbt-peak="'+number+'" value="'+esc(row.peak_velocity_mps??'')+'" placeholder="Opcional" style="width:100%;box-sizing:border-box"></label></div>'}).join('');
   vbtRepHost.querySelectorAll('[data-vbt-mean],[data-vbt-peak]').forEach(input=>input.oninput=()=>{sessionVelocityDrafts[velocityDraftKey]=readVelocityDraft();persistWorkoutState()});
  };
  renderVelocityInputs(planned==='MR'?Number($('sessionReps')?.value)||0:planned,false);
  document.querySelectorAll('body > #exerciseGuidanceModal').forEach(previousModal=>previousModal.remove());
  const guidanceModalMarkup=host.querySelector('#exerciseGuidanceModal');if(guidanceModalMarkup)document.body.appendChild(guidanceModalMarkup);
  const guidanceModal=$('exerciseGuidanceModal'),guidanceButton=$('openExerciseGuidance'),guidanceClose=$('closeExerciseGuidance');
  const guidanceObjectUrls=[];
  const showGuidanceImageFallback=img=>{
   img.hidden=true;
   const note=document.createElement('div');note.className='execution-image-unavailable';note.textContent='Demonstração visual indisponível offline. Abra a Biblioteca com internet para guardar esta imagem.';
   img.parentElement.insertBefore(note,img.nextSibling);
  };
  const loadGuidanceImage=async img=>{
   const original=img.dataset.guidanceSrc||'';
   let safe='';try{const parsed=new URL(original,window.location.origin);if(parsed.protocol==='https:'||(parsed.origin===window.location.origin&&(parsed.pathname.startsWith('/exercise-images/')||parsed.pathname.startsWith('/assets/exercises/'))&&!parsed.pathname.split('/').includes('..')))safe=parsed.href}catch{}
   if(!safe)return;
   try{
    if('caches' in window){
     const cache=await caches.open('nexfit-exercise-library-images-v1'),cached=await cache.match(safe);
     if(cached){const url=URL.createObjectURL(await cached.blob());guidanceObjectUrls.push(url);img.setAttribute('src',url);return}
    }
   }catch{}
   if(!navigator.onLine){showGuidanceImageFallback(img);return}
   const pathMatch=safe.match(/images\/(.+?)(?:[?#].*)?$/);
   const candidates=pathMatch?[
    safe,
    'https://cdn.jsdelivr.net/gh/MarvinNazari/exercise-images@2786aefa4b36a08faeca8114e0d1eb0af3ef6732/images/'+pathMatch[1],
    'https://fastly.jsdelivr.net/gh/MarvinNazari/exercise-images@2786aefa4b36a08faeca8114e0d1eb0af3ef6732/images/'+pathMatch[1]
   ]:[safe];
   for(const candidate of candidates){
    try{
     const response=await fetch(candidate,{mode:'cors'});if(!response.ok)continue;
     const copy=response.clone();
     if('caches' in window){try{const cache=await caches.open('nexfit-exercise-library-images-v1');await cache.put(safe,copy)}catch{}}
     const url=URL.createObjectURL(await response.blob());guidanceObjectUrls.push(url);img.src=url;return;
    }catch{}
   }
   showGuidanceImageFallback(img);
  };
  const closeGuidance=()=>{
   if(guidanceModal)guidanceModal.classList.remove('show');
   guidanceObjectUrls.forEach(url=>URL.revokeObjectURL(url));guidanceObjectUrls.length=0;
   guidanceModal?.querySelectorAll('.execution-media').forEach(img=>{img.removeAttribute('src');img.hidden=false;img.parentElement.querySelector('.execution-image-unavailable')?.remove()});
  };
  if(guidanceButton)guidanceButton.onclick=async()=>{
   if(!guidanceModal)return;
   guidanceModal.classList.add('show');guidanceModal.scrollTop=0;const dialog=guidanceModal.querySelector('.execution-guidance-dialog');if(dialog)dialog.scrollTop=0;guidanceClose?.focus();
   await Promise.all([...guidanceModal.querySelectorAll('.execution-media')].map(loadGuidanceImage));
  };
  if(guidanceClose)guidanceClose.onclick=closeGuidance;
  if(guidanceModal)guidanceModal.onclick=event=>{if(event.target===guidanceModal)closeGuidance()};
  if(guidanceModal)guidanceModal.onkeydown=event=>{if(event.key==='Escape')closeGuidance()};

  $('sessionLoad').oninput=()=>{sessionLoads[loadKey]=$('sessionLoad').value;$('sessionLoad').dataset.userEdited='true';persistWorkoutState()};
  const effortType=$('sessionEffortType'),effortValue=$('sessionEffortValue');
  const syncEffortInput=()=>{const type=effortType?.value||'none';if(effortValue){effortValue.disabled=type==='none';effortValue.min=type==='rir'?'0':'1';effortValue.max='10';effortValue.placeholder=type==='none'?'0–10':type==='rpe'?'1–10':'0–10';if(type==='none')effortValue.value='';}persistWorkoutState()};
  if(effortType)effortType.onchange=syncEffortInput;if(effortValue)effortValue.oninput=persistWorkoutState;syncEffortInput();
  if($('sessionReps'))$('sessionReps').oninput=()=>{renderVelocityInputs(Number($('sessionReps').value)||0);persistWorkoutState()};
  $('loadDown').onclick=()=>adjustLoad(loadKey,-2.5);$('loadUp').onclick=()=>adjustLoad(loadKey,2.5);
  if(set.mode&&set.mode!=='reps'){$('toggleExerciseTimer').onclick=()=>activeExerciseTimer?.running?pauseExerciseTimer():startExerciseTimer();if(activeExerciseTimer?.running){if(timer)clearInterval(timer);timer=setInterval(tickExerciseTimer,200)}tickExerciseTimer()}else activeExerciseTimer=null;
  $('skipExercise').onclick=skipCurrentExercise;
  $('exitSession').onclick=returnToExercisePicker;
 }
 function restoreActiveRestUI(){
  if(!activeRest)return false;
  const rest=activeRest,panel=$('restPanel'),actions=document.querySelector('.execution-actions'),skipExercise=$('skipExercise');
  if(!panel)return false;
  rest.remaining=rest.paused?Math.max(0,Number(rest.remaining)||0):Math.max(0,Math.ceil((rest.deadline-Date.now())/1000));rest.paused=false;rest.deadline=Date.now()+rest.remaining*1000;
  panel.hidden=false;panel.closest('.execution-screen')?.classList.add('is-resting');
  const nextText=$('nextStepText');if(nextText)nextText.textContent=rest.nextText;
  if(actions)actions.hidden=true;if(skipExercise)skipExercise.hidden=true;
  const skipButton=$('skipRest');if(skipButton)skipButton.onclick=()=>{if(activeRest===rest)rest.advance()};
  restSnapshot={deadline:rest.deadline,total:rest.total,remaining:rest.remaining,paused:false,nextText:rest.nextText,notified:rest.notified,itemIndex:sessionIndex};persistWorkoutState();
  if(timer)clearInterval(timer);timer=setInterval(tickRestTimer,250);tickRestTimer();
  return true;
 }
 function tickRestTimer(){
  if(!activeRest)return;
  const remaining=Math.max(0,Math.ceil((activeRest.deadline-Date.now())/1000));
  const clock=$('restClock');if(clock){const m=Math.floor(remaining/60),s=remaining%60;clock.textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
  const dial=$('restDial');if(dial)dial.style.setProperty('--progress',String(Math.max(0,Math.min(100,remaining/Math.max(1,activeRest.total)*100))));
  if(remaining>0)return;
  const rest=activeRest;
  if(!rest.notified){
   rest.notified=true;persistWorkoutState();
   if(notificationsAllowed){try{const notice=new Notification('Descanso finalizado',{body:rest.nextText,tag:'nexfit-rest-'+(session?.id||'active')});notice.onclick=()=>{try{window.focus()}catch{};if(session)tickRestTimer();else home()}}catch{}}
   if(navigator.vibrate)navigator.vibrate([180,80,180]);
   const text=$('nextStepText');if(text)text.textContent='Descanso concluído. '+rest.nextText;
  }
  rest.advance();
 }
 document.addEventListener('visibilitychange',()=>{if(activeRest)tickRestTimer()});
 async function saveSetLogOnce(row,db=dbRef()){
  if(!db)throw new Error('Conexão com o banco indisponível.');
  const {error}=await db.from('training_set_logs').upsert(row,{onConflict:'session_id,exercise_id,set_number',ignoreDuplicates:true});
  if(error)throw new Error(error.message);
  if(Array.isArray(row.velocity_reps)&&row.velocity_reps.length){const filled=await db.from('training_set_logs').update({velocity_reps:row.velocity_reps,velocity_source:row.velocity_source}).eq('session_id',row.session_id).eq('exercise_id',row.exercise_id).eq('set_number',row.set_number).is('velocity_reps',null);if(filled.error)throw new Error(filled.error.message)}
  const {data,error:readError}=await db.from('training_set_logs').select('*').eq('session_id',row.session_id).eq('exercise_id',row.exercise_id).eq('set_number',row.set_number).single();
  if(readError||!data)throw new Error(readError?.message||'Não foi possível confirmar o registro da série.');
  return data;
 }
 async function skipCurrentSet(){
  if(actionLocks.has('savingSet')||actionLocks.has('skippingSet')){setExecutionFeedback('Já existe uma ação de série em andamento. Aguarde.');return}
  if(!session){setExecutionFeedback('A sessão de treino não está ativa.','error');return}
  const sessionId=session.id,userId=userRef()?.id,db=dbRef(),isCurrent=()=>userRef()?.id===userId&&session?.id===sessionId;
  const item=sessionPlan[sessionIndex];
  if(!item){setExecutionFeedback('Não foi possível identificar a série atual.','error');return}
  if(hasSetLog(item.exercise.id,item.setIndex+1,sessionSetLogs)){setExecutionFeedback('Esta série já estava registrada. Recuperando a execução…','success');continueAfterRecordedSet(item);return}
  const button=$('skipSet'),completeButton=$('completeSet');
  actionLocks.add('skippingSet');if(button)button.disabled=true;if(completeButton)completeButton.disabled=true;
  try{
   const confirmed=await showWorkoutDialog({title:'Pular esta série?',message:'Esta série será registrada com 0 repetições e 0 kg. As demais séries deste exercício continuarão normalmente.',confirmLabel:'Sim, pular série',danger:true});
   if(!confirmed){setExecutionFeedback('Tudo certo. A série foi mantida.');return}
   if(!isCurrent()||actionLocks.has('savingSet'))return;
   if(hasSetLog(item.exercise.id,item.setIndex+1,sessionSetLogs)){setExecutionFeedback('Esta série já foi registrada. Atualizando a execução…','success');continueAfterRecordedSet(item);return}
   const isTimed=!!item.set?.mode&&item.set.mode!=='reps';
   const row={session_id:sessionId,exercise_id:item.exercise.id,set_number:item.setIndex+1,reps_completed:0,load_kg:isTimed?null:0,duration_seconds:null,notes:'Série pulada pelo atleta',completed_at:new Date().toISOString()};
   if(isTimed){activeExerciseTimer=null;lastExerciseTimerPersistedSecond=-1;if(timer)clearInterval(timer);timer=null}
   actionLocks.add('savingSet');savingSetOwner=sessionId;
   try{
    setExecutionFeedback('Salvando série neste aparelho…');
    if(!hasSetLog(row.exercise_id,row.set_number,sessionSetLogs))sessionSetLogs.push(row);
    delete sessionVelocityDrafts[item.exercise.id+':'+(item.setIndex+1)];
    if(!persistWorkoutState()){sessionSetLogs=sessionSetLogs.filter(x=>!(x.exercise_id===row.exercise_id&&Number(x.set_number)===Number(row.set_number)));throw new Error('Não há espaço disponível para guardar a série neste aparelho.')}
    if(navigator.onLine&&!session.localOnly){
     try{const savedRow=await saveSetLogOnce(row,db);if(!isCurrent())return;sessionSetLogs=sessionSetLogs.map(x=>x.exercise_id===savedRow.exercise_id&&Number(x.set_number)===Number(savedRow.set_number)?savedRow:x);setExecutionFeedback('Série sincronizada com sucesso.','success')}
     catch{if(!isCurrent())return;setExecutionFeedback('Série guardada neste aparelho; sincronização pendente.','success')}
    }else setExecutionFeedback('Série guardada neste aparelho; será sincronizada quando a conexão voltar.','success');
    if(!isCurrent())return;
    skippedSetKeys.add(item.exercise.id+':'+(item.setIndex+1));persistWorkoutState();
   }catch(error){
    if(!isCurrent())return;
    setExecutionFeedback('Não foi possível guardar a série: '+(error?.message||'verifique o armazenamento.'),'error');
    await showWorkoutDialog({title:'Não foi possível guardar a série',message:(error?.message||'Verifique o armazenamento do aparelho.'),confirmLabel:'Entendi',danger:true});
    return;
   }finally{if(savingSetOwner===sessionId){actionLocks.delete('savingSet');savingSetOwner=null}}
   if(!isCurrent())return;
   setExecutionFeedback('Série marcada como não realizada.','success');advanceAfterSet(item);
  }finally{
   actionLocks.delete('skippingSet');
   if(isCurrent()){if(button)button.disabled=actionLocks.has('savingSet');if(completeButton)completeButton.disabled=actionLocks.has('savingSet')}
  }
 }
 async function skipCurrentExercise(){
  if(actionLocks.has('savingSet')){setExecutionFeedback('Aguarde o registro da série terminar antes de pular o exercício.');return}
  if(actionLocks.has('skippingExercise')||!session)return;
  const sessionId=session.id,userId=userRef()?.id,item=sessionPlan[sessionIndex];
  if(!item)return;
  const isCurrent=()=>userRef()?.id===userId&&session?.id===sessionId;
  actionLocks.add('skippingExercise');
  try{
   const confirmed=await showWorkoutDialog({title:'Pular exercício?',message:'O exercício “'+item.exercise.name+'” será marcado como não realizado e você voltará à lista para escolher outro.',confirmLabel:'Sim, pular exercício',danger:true});
   if(!confirmed||!isCurrent())return;
   if(actionLocks.has('savingSet')){setExecutionFeedback('Aguarde o registro da série terminar antes de pular o exercício.');return}
   const previousSkippedKeys=new Set(skippedSetKeys),previousSkippedExercises=new Set(skippedExerciseIndices),previousTimer=activeExerciseTimer?{...activeExerciseTimer}:null,previousView=sessionView;
   skippedExerciseIndices.add(item.exerciseIndex);
   for(const planItem of sessionPlan.filter(x=>x.exerciseIndex===item.exerciseIndex&&!hasSetLog(x.exercise.id,x.setIndex+1,sessionSetLogs)))skippedSetKeys.add(planItem.exercise.id+':'+(planItem.setIndex+1));
   // Encerrar o cronômetro da série pulada para que ele não continue ativo na lista
   // nem seja reaproveitado acidentalmente pelo próximo exercício.
   if(timer)clearInterval(timer);timer=null;activeExerciseTimer=null;lastExerciseTimerPersistedSecond=-1;
   if(activeRest){activeRest=null;restSnapshot=null}
   sessionView='picker';
   if(!persistWorkoutState()){
    skippedSetKeys=previousSkippedKeys;skippedExerciseIndices=previousSkippedExercises;activeExerciseTimer=previousTimer;sessionView=previousView;
    if(activeExerciseTimer?.running)timer=setInterval(tickExerciseTimer,200);
    setExecutionFeedback('Não foi possível salvar a alteração neste aparelho. Libere espaço e tente novamente.','error');
    return;
   }
   if(!isCurrent())return;
   renderExercisePicker();
  }finally{actionLocks.delete('skippingExercise')}
 }
 function renderExercisePicker(){
  if(!session)return;
  sessionView='picker';
  const sub=subworkouts.find(s=>s.id===session.subworkout_id);
  const cards=renderWorkoutExercisePickerCards(sessionExerciseRows,sessionSetLogs,skippedSetKeys,{exerciseProgress,formatWorkoutTime,normalizeHumanText,escapeHtml:esc});
  const offlineNotice=(!navigator.onLine||session.localOnly)?'<p class="muted" style="border:1px solid #526b32;border-radius:10px;padding:9px">Modo offline: o treino e as séries ficam guardados neste aparelho e serão sincronizados quando a conexão voltar.</p>':'';
  shell('Escolha o próximo exercício','<div class="panel">'+offlineNotice+'<h3>'+esc(normalizeHumanText(current.title))+' · '+esc(normalizeHumanText(sub?.title||'Treino'))+'</h3><p class="muted">Escolha qualquer exercício disponível. Se o aparelho estiver ocupado, marque como não executado e continue com outro.</p>'+cards+'<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="finishWorkout">Finalizar treino</button><button class="btn alt" id="cancelSession">Sair sem finalizar</button></div></div>');
  section.querySelectorAll('[data-begin-ex]').forEach(b=>b.onclick=()=>beginExercise(Number(b.dataset.beginEx)));
  section.querySelectorAll('[data-mark-done]').forEach(b=>b.onclick=()=>markExerciseDone(Number(b.dataset.markDone)));
  section.querySelectorAll('[data-mark-skipped]').forEach(b=>b.onclick=()=>markExerciseNotDone(Number(b.dataset.markSkipped)));
$('finishWorkout').onclick=async()=>{const unfinished=sessionExerciseRows.map((_,i)=>exerciseProgress(i,sessionExerciseRows,sessionSetLogs,skippedSetKeys)).filter(x=>x.status!=='done').length;if(unfinished&&!await showWorkoutDialog({title:'Finalizar treino?',message:unfinished+' exercício(s) ainda não estão marcados como feitos. Eles aparecerão como não realizados ou parciais no histórico. Deseja finalizar mesmo assim?',confirmLabel:'Finalizar treino',danger:true}))return;finishSession()};
  $('cancelSession').onclick=exitSessionToHome;
 }
 async function exitSessionToHome(){
  if(actionLocks.has('savingSet')||actionLocks.has('finishingSession')){await showWorkoutDialog({title:'Só um instante',message:'A gravação ou conclusão do treino ainda está em andamento. Aguarde alguns segundos antes de sair.',confirmLabel:'Entendi',cancelLabel:'Fechar'});return;}
  if(!session)return;
  if(!await showWorkoutDialog({title:'Sair sem finalizar?',message:'As séries registradas nesta sessão e a sessão atual serão apagadas. Se preferir continuar, seu treino ficará salvo para você retomar depois.',confirmLabel:'Sim, sair e apagar',danger:true}))return;
  const cancelUserId=userRef()?.id,cancelDb=dbRef(),sessionId=session.id,localOnly=!!session.localOnly;
  if(!cancelUserId||!cancelDb){await showWorkoutDialog({title:'Não foi possível sair',message:'Não identificamos a conta desta sessão. Seu treino permanece salvo e nenhum registro foi apagado.',confirmLabel:'Entendi'});return;}
  const isSameAccount=()=>userRef()?.id===cancelUserId;
  const queueAndClearCapturedSession=async()=>{
   if(!await queueWorkoutCancellation(sessionId,cancelUserId))return false;
   clearPersistedWorkout(cancelUserId);return true;
  };
  const resetCancelledSession=()=>{
   if(!isSameAccount()||session?.id!==sessionId)return false;
   clearPersistedWorkout(cancelUserId);restSnapshot=null;if(timer)clearInterval(timer);timer=null;activeRest=null;session=null;sessionPlan=[];sessionIndex=0;sessionExerciseRows=[];sessionLoads={};sessionSetLogs=[];skippedSetKeys.clear();skippedExerciseIndices.clear();return true;
  };
  if(!navigator.onLine){
   if(!await queueAndClearCapturedSession()){await showWorkoutDialog({title:'Treino preservado',message:'Não foi possível guardar o cancelamento neste aparelho. Seu treino continua salvo. Libere espaço e tente novamente.',confirmLabel:'Entendi',danger:true});return;}
   if(isSameAccount()&&resetCancelledSession())home();
   await showWorkoutDialog({title:'Treino cancelado',message:'A sessão foi removida deste aparelho. A exclusão no servidor será concluída quando a conexão voltar.',confirmLabel:'Entendi'});return;
  }
  if(localOnly){if(resetCancelledSession())home();return}
  const cancelled=await workoutSyncCore.cancelOwnedWorkoutSession({
   sessionId,userId:cancelUserId,isCurrent:isSameAccount,
   db:{
    findOwnedSession:(id,user)=>cancelDb.from('training_sessions').select('id').eq('id',id).eq('athlete_id',user).maybeSingle(),
    deleteSetLogs:id=>cancelDb.from('training_set_logs').delete().eq('session_id',id),
    deleteSession:(id,user)=>cancelDb.from('training_sessions').delete().eq('id',id).eq('athlete_id',user)
   }
  });
  if(!isSameAccount()){
   if(cancelled.ok)clearPersistedWorkout(cancelUserId);
   else if(!await queueAndClearCapturedSession())await showWorkoutDialog({title:'Não foi possível concluir o cancelamento',message:'A conta mudou durante o cancelamento e não foi possível guardar a exclusão pendente. Não limpe os dados deste navegador até resolver essa pendência.',confirmLabel:'Entendi',danger:true});
   return;
  }
  if(!cancelled.ok){
   const detail=cancelled.error?.message||'Não foi possível confirmar a titularidade ou concluir a exclusão da sessão.';
   await showWorkoutDialog({title:'Não foi possível cancelar',message:detail,confirmLabel:'Entendi',danger:true});return;
  }
  if(!resetCancelledSession())return;
  const homeButton=document.querySelector('.nav button[data-page="home"]');
  if(homeButton){homeButton.click();return}
  document.querySelectorAll('.page').forEach(page=>page.classList.toggle('active',page.id==='home'));
 }
 function returnToExercisePicker(){
  if(!session||sessionView!=='exercise')return;
  if(actionLocks.has('savingSet')||actionLocks.has('finishingSession')){setExecutionFeedback('Aguarde o registro da série terminar antes de voltar.');return}
  const sessionId=session.id,userId=userRef()?.id;
  if(!userId)return;
  if(timer){clearInterval(timer);timer=null}
  activeRest=null;restSnapshot=null;activeExerciseTimer=null;lastExerciseTimerPersistedSecond=-1;
  sessionView='picker';
  if(!persistWorkoutState()){
   sessionView='exercise';
   setExecutionFeedback('Não foi possível salvar o treino neste aparelho. Libere espaço e tente novamente.','error');
   return;
  }
  if(userRef()?.id!==userId||session?.id!==sessionId)return;
  renderExercisePicker();
 }
 function beginExercise(index){
  if(index<0||index>=sessionExerciseRows.length)return;
  skippedExerciseIndices.delete(index);
  const exercise=sessionExerciseRows[index];
  for(let i=0;i<(exercise.sets||[]).length;i++)skippedSetKeys.delete(exercise.id+':'+(i+1));
  const first=sessionPlan.findIndex(x=>x.exerciseIndex===index&&!hasSetLog(x.exercise.id,x.setIndex+1,sessionSetLogs));
  if(first<0)return renderExercisePicker();
  sessionIndex=first;shell('Executando exercício','<div id="sessionExercises"></div>');renderSessionStep();
 }
 async function markExerciseDone(index){
  if(actionLocks.has('savingSet'))return setExecutionFeedback('Já existe um registro de série em andamento. Aguarde.');
  const exercise=sessionExerciseRows[index];if(!exercise||!session)return;
  const sessionId=session.id,userId=userRef()?.id,db=dbRef(),isCurrent=()=>userRef()?.id===userId&&session?.id===sessionId;
  const pending=sessionPlan.filter(x=>x.exerciseIndex===index&&!hasSetLog(x.exercise.id,x.setIndex+1,sessionSetLogs));
  if(pending.some(x=>x.set.mode&&x.set.mode!=='reps')){await showWorkoutDialog({title:'Registre as séries pelo cronômetro',message:'Para marcar este exercício como feito, inicie o cronômetro de cada série e registre o tempo realizado ao terminar.',confirmLabel:'Entendi'});return false}
  if(!pending.length)return renderExercisePicker();
  if(!await showWorkoutDialog({title:'Marcar como feito?',message:'As séries pendentes de “'+exercise.name+'” serão registradas usando as repetições e cargas programadas. Você poderá ajustar os valores no histórico.',confirmLabel:'Sim, marcar como feito'}))return;
  if(!isCurrent())return;
  const rows=[];
  for(const item of pending){
   let reps=item.set.reps;
   if(reps==='MR'){const value=await showWorkoutDialog({title:'Quantas repetições você fez?',message:'Informe as repetições realizadas na série '+(item.setIndex+1)+' de “'+exercise.name+'”.',confirmLabel:'Continuar',input:{label:'Repetições realizadas',placeholder:'Ex.: 12',min:1,step:1}});if(value===null)return;reps=Number(value)}
   rows.push({session_id:sessionId,exercise_id:exercise.id,set_number:item.setIndex+1,reps_completed:Number(reps),load_kg:item.set.load_kg??null});
  }
  if(!isCurrent())return;
  for(const row of rows)row.completed_at=new Date().toISOString();
  const previousLogs=sessionSetLogs.slice(),previousSkippedKeys=new Set(skippedSetKeys),previousSkippedExercises=new Set(skippedExerciseIndices);
  actionLocks.add('savingSet');savingSetOwner=sessionId;
  try{
   for(const row of rows)if(!hasSetLog(row.exercise_id,row.set_number,sessionSetLogs))sessionSetLogs.push(row);
   skippedExerciseIndices.delete(index);
   for(const row of rows)skippedSetKeys.delete(row.exercise_id+':'+row.set_number);
   if(!persistWorkoutState()){
    sessionSetLogs=previousLogs;skippedSetKeys=previousSkippedKeys;skippedExerciseIndices=previousSkippedExercises;
    await showWorkoutDialog({title:'Não foi possível guardar as séries',message:'Libere espaço no armazenamento do aparelho e tente novamente. Nenhuma série foi confirmada.',confirmLabel:'Entendi',danger:true});return;
   }
   if(navigator.onLine&&!session.localOnly){
    for(const row of rows){
     try{const saved=await saveSetLogOnce(row,db);if(!isCurrent())return;sessionSetLogs=sessionSetLogs.map(x=>x.exercise_id===saved.exercise_id&&Number(x.set_number)===Number(saved.set_number)?saved:x)}
     catch{if(!isCurrent())return;setExecutionFeedback('Séries guardadas neste aparelho; sincronização pendente.','success')}
    }
   }
   if(!isCurrent())return;
   persistWorkoutState();renderExercisePicker();
  }finally{if(savingSetOwner===sessionId){actionLocks.delete('savingSet');savingSetOwner=null}}
 }
 async function markExerciseNotDone(index){
  const exercise=sessionExerciseRows[index];if(!exercise)return;
  if(!await showWorkoutDialog({title:'Marcar como não realizado?',message:'“'+exercise.name+'” ficará registrado como não realizado. As séries já concluídas serão preservadas.',confirmLabel:'Sim, não realizado',danger:true}))return;
  const previousSkippedKeys=new Set(skippedSetKeys),previousSkippedExercises=new Set(skippedExerciseIndices);
  skippedExerciseIndices.add(index);
  for(let i=0;i<(exercise.sets||[]).length;i++)if(!hasSetLog(exercise.id,i+1,sessionSetLogs))skippedSetKeys.add(exercise.id+':'+(i+1));
  if(!persistWorkoutState()){
   skippedSetKeys=previousSkippedKeys;skippedExerciseIndices=previousSkippedExercises;
   await showWorkoutDialog({title:'Alteração não salva',message:'Não foi possível guardar a alteração neste aparelho. Libere espaço e tente novamente. O exercício permanece pendente.',confirmLabel:'Entendi',danger:true});return false;
  }
  renderExercisePicker();
 }
 function advanceAfterSet(item){
  // Ignora callbacks atrasados ou duplicados: só a etapa que ainda está ativa pode avançar.
  if(!workoutSyncCore.isCurrentWorkoutStep(sessionPlan,sessionIndex,item))return false;
  sessionIndex++;restSnapshot=null;activeExerciseTimer=null;lastExerciseTimerPersistedSecond=-1;
  if(timer){clearInterval(timer);timer=null}
  persistWorkoutState();
  const next=sessionPlan[sessionIndex];
  if(next&&next.exerciseIndex===item.exerciseIndex)renderSessionStep();else renderExercisePicker();
  return true;
 }
 function continueAfterRecordedSet(item){
  if(!workoutSyncCore.isCurrentWorkoutStep(sessionPlan,sessionIndex,item))return;
  activeExerciseTimer=null;lastExerciseTimerPersistedSecond=-1;
  // Recuperação de uma série já persistida também encerra qualquer timer antigo.
  if(timer){clearInterval(timer);timer=null}
  const nextItem=sessionPlan[sessionIndex+1];
  if(!nextItem||nextItem.exerciseIndex!==item.exerciseIndex){advanceAfterSet(item);return}
  let rest;try{rest=parseRestSeconds(item.exercise.rest_seconds)}catch{setExecutionFeedback('Série registrada, mas o descanso configurado é inválido. Avançando sem timer.','error');advanceAfterSet(item);return}
  const panel=$('restPanel'),complete=$('completeSet');
  if(complete)complete.disabled=true;
  const actions=document.querySelector('.execution-actions'),skipExercise=$('skipExercise');
  if(actions)actions.hidden=true;if(skipExercise)skipExercise.hidden=true;
  if(!rest){advanceAfterSet(item);return}
  if(!panel){setExecutionFeedback('Série registrada, mas não foi possível abrir o painel de descanso. Avançando sem descanso.','error');advanceAfterSet(item);return}
  panel.hidden=false;panel.closest('.execution-screen')?.classList.add('is-resting');const deadline=Date.now()+rest*1000;
  const next=sessionPlan[sessionIndex+1],sameExercise=next&&next.exerciseIndex===item.exerciseIndex;
  const nextSetNumber=sameExercise?next.setIndex+1:null;
  const suggestedNextLoad=nextSetNumber!==null?previousLoadForExerciseSet(next.exercise,nextSetNumber):undefined;
  const nextLoad=sameExercise?(suggestedNextLoad??next.set.load_kg??sessionLoads[next.exercise.id+':'+next.setIndex]??null):null;
  const nextText=sameExercise?'Próxima: série '+(next.setIndex+1)+' de '+next.exercise.name+' · '+(next.set.reps==='MR'?'MR':next.set.reps+' reps')+' · carga '+(nextLoad==null?'a informar':nextLoad+' kg'):next?'Exercício concluído. Após o descanso, escolha qual exercício iniciar.':'Último descanso do treino.';
  $('nextStepText').textContent=nextText;
  const sessionId=session.id;
  let restState=null;
  const advance=workoutSyncCore.createOnce(()=>{
   if(session?.id!==sessionId||activeRest!==restState)return false;
   if(timer){clearInterval(timer);timer=null}
   activeRest=null;restSnapshot=null;
   return advanceAfterSet(item);
  });
  restState={deadline,total:rest,remaining:rest,paused:false,advance,nextText,notified:false};
  activeRest=restState;restSnapshot={deadline,total:rest,remaining:rest,paused:false,nextText,notified:false,itemIndex:sessionIndex};persistWorkoutState();
  $('skipRest').onclick=advance;
  timer=setInterval(tickRestTimer,250);tickRestTimer();
 }
 async function completeCurrentSet(){
  if(actionLocks.has('savingSet')){setExecutionFeedback('Já existe um registro de série em andamento.');return}
  if(!session){setExecutionFeedback('A sessão de treino não está ativa. Volte à lista de exercícios.','error');return}
  const sessionId=session.id,userId=userRef()?.id,db=dbRef(),isCurrent=()=>userRef()?.id===userId&&session?.id===sessionId;
  const item=sessionPlan[sessionIndex],button=$('completeSet');
  if(!item){setExecutionFeedback('Não foi possível identificar a série atual. Atualize a tela do exercício antes de continuar.','error');return}
  if(hasSetLog(item.exercise.id,item.setIndex+1,sessionSetLogs)){setExecutionFeedback('Esta série já estava registrada. Recuperando a execução…','success');continueAfterRecordedSet(item);return}
  const isTimed=!!item.set?.mode&&item.set.mode!=='reps';
  const timedSeconds=isTimed?Math.max(0,Math.floor(exerciseTimerElapsed(activeExerciseTimer))):0;
  if(isTimed&&activeExerciseTimer){activeExerciseTimer.elapsedSeconds=timedSeconds;activeExerciseTimer.running=false;activeExerciseTimer.startedAt=null}
  const repsInput=$('sessionReps');
  const reps=isTimed?'0':(repsInput?repsInput.value.trim():String(item.set.reps??''));
  const load=$('sessionLoad')?.value.trim()??'';
  const effortTypeValue=$('sessionEffortType')?.value||'none',effortRaw=$('sessionEffortValue')?.value.trim()??'';
  const validation=validateWorkoutSetInput({isTimed,timedSeconds,reps,load,effortType:effortTypeValue,effortRaw});
  if(validation.rememberLoad&&load!=='')sessionLoads[item.exercise.id+':'+item.setIndex]=load;
  if(!validation.valid){
   setExecutionFeedback(validation.error,'error');
   if(validation.focusField==='reps')repsInput?.focus();
   else if(validation.focusField==='load')$('sessionLoad')?.focus();
   else if(validation.focusField==='effort')$('sessionEffortValue')?.focus();
   return;
  }
  const effortNumber=validation.effortNumber;
  let velocityReps=[];
  try{
   const host=$('vbtRepInputs');
   if(host)for(const input of host.querySelectorAll('[data-vbt-mean]')){
    const number=Number(input.dataset.vbtMean),meanRaw=input.value.trim(),peakRaw=host.querySelector('[data-vbt-peak="'+number+'"]')?.value.trim()??'';
    if(!meanRaw&&!peakRaw)continue;
    if(!meanRaw)throw new Error('Informe a velocidade média da repetição '+number+' ou deixe os dois campos vazios.');
    const mean=Number(meanRaw.replace(',','.')),peak=peakRaw===''?null:Number(peakRaw.replace(',','.'));
    if(!Number.isFinite(mean)||(peakRaw!==''&&!Number.isFinite(peak)))throw new Error('Use números válidos para as velocidades da repetição '+number+'.');
    velocityReps.push({rep_number:number,mean_velocity_mps:mean,peak_velocity_mps:peak});
   }
  }catch(error){setExecutionFeedback(error.message,'error');return}
  let row;
  try{row=buildWorkoutSetLogRow({sessionId,item,reps,load,isTimed,timedSeconds,effortType:effortTypeValue,effortNumber,completedAt:new Date().toISOString(),velocityReps:velocityReps.length?velocityReps:null,velocitySource:'manual'})}
  catch(error){setExecutionFeedback(error.message,'error');return}
  if(isTimed){activeExerciseTimer=null;if(timer)clearInterval(timer);timer=null}
  actionLocks.add('savingSet');savingSetOwner=sessionId;if(button)button.disabled=true;setExecutionFeedback('Salvando série neste aparelho…');
  try{
   if(!hasSetLog(row.exercise_id,row.set_number,sessionSetLogs))sessionSetLogs.push(row);
   delete sessionVelocityDrafts[item.exercise.id+':'+(item.setIndex+1)];
   skippedSetKeys.delete(item.exercise.id+':'+(item.setIndex+1));if(!persistWorkoutState())throw new Error('Não há espaço disponível para guardar o treino neste aparelho.');
   if(navigator.onLine&&!session.localOnly){
    try{
     const savedRow=await saveSetLogOnce(row,db);
     if(!isCurrent())return;
     sessionSetLogs=sessionSetLogs.map(x=>x.exercise_id===savedRow.exercise_id&&Number(x.set_number)===Number(savedRow.set_number)?savedRow:x);
     setExecutionFeedback('Série registrada e sincronizada. Preparando o descanso…','success');
    }catch{if(!isCurrent())return;setExecutionFeedback('Série guardada neste aparelho; sincronização pendente.','success')}
   }else setExecutionFeedback('Série guardada neste aparelho; será sincronizada quando a conexão voltar.','success');
   if(!isCurrent())return;
   persistWorkoutState();
  }catch(error){
   if(!isCurrent())return;
   if(button)button.disabled=false;
   setExecutionFeedback('Não foi possível guardar a série neste aparelho: '+(error?.message||'verifique o armazenamento disponível.'),'error');
   await showWorkoutDialog({title:'Não foi possível guardar a série',message:error?.message||'Verifique o armazenamento disponível no aparelho e tente novamente.',confirmLabel:'Entendi',danger:true});
   return;
  }finally{if(savingSetOwner===sessionId){actionLocks.delete('savingSet');savingSetOwner=null}}
  if(!isCurrent())return;
  continueAfterRecordedSet(item);
 }
 async function startSession(subId,cachedExercises=null,expectedUserId=userRef()?.id,expectedDb=dbRef()){
  const db=expectedDb,user=userRef(),userId=expectedUserId,program=current,programVersion=version;let exercises=cachedExercises;
  if(!db||!user||!userId||user.id!==userId||!program||!programVersion)return false;
  const isSameAccount=()=>userRef()?.id===userId;
  if(navigator.onLine){
   try{const ex=await db.from('training_exercises').select('*').eq('subworkout_id',subId).order('position');if(!isSameAccount())return false;if(!ex.error&&ex.data?.length)exercises=ex.data;else if(!exercises?.length){await showWorkoutDialog({title:'Não foi possível carregar os exercícios',message:'Abra este treino com internet antes de iniciar offline.',confirmLabel:'Entendi',danger:true});return false}}catch{if(!isSameAccount())return false;if(!exercises?.length){await showWorkoutDialog({title:'Treino indisponível offline',message:'Conecte-se à internet e abra este treino antes de iniciar para salvar uma cópia neste aparelho.',confirmLabel:'Entendi'});return false}}
  }
  if(!isSameAccount())return false;
  if(!exercises?.length){await showWorkoutDialog({title:'Treino sem exercícios',message:'Este treino não possui exercícios disponíveis neste aparelho.',confirmLabel:'Entendi'});return false}
  if(typeof enableWorkoutNotifications==='function'){try{await enableWorkoutNotifications()}catch(error){console.warn('Notificações de treino indisponíveis; seguindo sem bloquear a sessão',error)}}
  if(!isSameAccount())return false;
  try{if(navigator.storage?.persist)await navigator.storage.persist()}catch{}
  if(!isSameAccount())return false;
  const startedAt=new Date().toISOString();
  const sessionId=window.crypto?.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)});
  const payload=buildWorkoutSessionPayload({id:sessionId,athleteId:userId,programId:program.id,versionId:programVersion.id,subworkoutId:subId,startedAt});
  let created=null,localOnly=true;
  if(navigator.onLine){
   try{
    const result=await db.from('training_sessions').insert(payload).select().single();
    if(!isSameAccount()){
     if(!result.error){if(!await queueWorkoutCancellation(sessionId,userId)){const cleanup=await db.from('training_sessions').delete().eq('id',sessionId).eq('athlete_id',userId);if(cleanup.error)console.warn('Não foi possível limpar uma sessão iniciada antes da troca de conta',cleanup.error)}}
     return false;
    }
    if(!result.error){created=result.data;localOnly=false}
    else if(!/failed to fetch|networkerror|load failed|fetch failed|offline|err_internet|timeout/i.test(String(result.error.message||''))){await showWorkoutDialog({title:'Não foi possível iniciar o treino',message:result.error.message,confirmLabel:'Entendi',danger:true});return false}
   }catch(error){if(!isSameAccount())return false;console.warn('Iniciando sessão local por falha de conexão',error)}
  }
  if(!isSameAccount()){
   if(created&&!await queueWorkoutCancellation(sessionId,userId)){const cleanup=await db.from('training_sessions').delete().eq('id',sessionId).eq('athlete_id',userId);if(cleanup.error)console.warn('Não foi possível limpar uma sessão iniciada antes da troca de conta',cleanup.error)}
   return false;
  }
  session={...(created||payload),localOnly};sessionExerciseRows=exercises;sessionView='picker';sessionPlan=[];sessionSetLogs=[];sessionVelocityDrafts={};skippedSetKeys=new Set();skippedExerciseIndices=new Set();
  try{await preloadPreviousLoads(exercises,userId,db)}catch{}
  if(!isSameAccount()||session?.id!==sessionId)return false;
  sessionPlan=buildWorkoutSessionPlan(exercises);
  sessionIndex=0;sessionLoads={};
  if(!persistWorkoutState()){
   session=null;sessionPlan=[];sessionExerciseRows=[];
   if(created){const cleanup=await db.from('training_sessions').delete().eq('id',sessionId).eq('athlete_id',userId);if(cleanup.error&&!await queueWorkoutCancellation(sessionId,userId))console.warn('Não foi possível remover a sessão que não pôde ser salva localmente',cleanup.error)}
   await showWorkoutDialog({title:'Não foi possível guardar a sessão',message:'Libere espaço no armazenamento deste aparelho e tente novamente.',confirmLabel:'Entendi',danger:true});return false;
  }
  renderExercisePicker();
 }
 function showWorkoutDialog({title,message,confirmLabel='Confirmar',cancelLabel='Cancelar',danger=false,input=null}){
  return new Promise(resolve=>{
   const old=$('workoutActionDialog');if(old)old.remove();
   const overlay=document.createElement('div');overlay.id='workoutActionDialog';overlay.className='workout-dialog-backdrop';
   overlay.innerHTML=renderWorkoutDialogMarkup({title,message,confirmLabel,cancelLabel,danger,input},esc);
   document.body.append(overlay);
   const finish=value=>{overlay.remove();resolve(value)};
   overlay.querySelector('.workout-dialog-cancel').onclick=()=>finish(null);
   overlay.querySelector('.workout-dialog-confirm').onclick=()=>{if(!input)return finish(true);const field=overlay.querySelector('#workoutDialogInput'),value=field.value.trim();if(inputType==='number'&&(!value||!Number.isFinite(Number(value))||Number(value)<Number(input.min))){field.setCustomValidity('Informe um número válido.');field.reportValidity();return}if(inputType==='text'&&!value&&!input.allowEmpty){field.setCustomValidity('Preencha este campo.');field.reportValidity();return}finish(value)};
   overlay.addEventListener('click',event=>{if(event.target===overlay)finish(null)});
   overlay.onkeydown=event=>{if(event.key==='Escape'){event.preventDefault();finish(null)}if(event.key==='Enter'&&event.target.tagName==='INPUT'){event.preventDefault();overlay.querySelector('.workout-dialog-confirm').click()}};
   const field=overlay.querySelector('#workoutDialogInput');(field||overlay.querySelector('.workout-dialog-confirm')).focus();
  });
 }
 window.nexfitShowWorkoutDialog=showWorkoutDialog;
 async function findNewWorkoutPersonalRecords(expectedUserId,completedSessionId,exercises,currentLogs,synced){
  const api=window.NexfitWorkoutPersonalRecords;
  if(!synced||!api||userRef()?.id!==expectedUserId)return [];
  try{
   const identities=[...new Set((exercises||[]).map(item=>String(item.identity_id||'')).filter(Boolean))];
   if(!identities.length)return [];
   const db=dbRef();if(!db)return [];
   const [sessionsQ,exercisesQ]=await Promise.all([
    db.from('training_sessions').select('id').eq('athlete_id',expectedUserId).eq('status','completed').neq('id',completedSessionId).order('started_at',{ascending:false}).limit(500),
    db.from('training_exercises').select('id,identity_id,name').in('identity_id',identities)
   ]);
   if(userRef()?.id!==expectedUserId||sessionsQ.error||exercisesQ.error)return [];
   const sessionIds=(sessionsQ.data||[]).map(row=>row.id),exerciseIds=(exercisesQ.data||[]).map(row=>row.id);
   let historicalLogs=[];
   if(sessionIds.length&&exerciseIds.length){
    const logsQ=await db.from('training_set_logs').select('session_id,exercise_id,set_number,reps_completed,load_kg,duration_seconds').in('session_id',sessionIds).in('exercise_id',exerciseIds).limit(10000);
    if(userRef()?.id!==expectedUserId||logsQ.error)return [];
    historicalLogs=logsQ.data||[];
   }
   return api.detectNewRecords({currentLogs,currentExercises:exercises,historicalLogs,historicalExercises:exercisesQ.data||[],currentSessionId:completedSessionId});
  }catch(error){console.warn('Não foi possível comparar recordes pessoais',error);return []}
 }
 function downloadWorkoutShareImage(blob,filename){
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=filename;link.style.display='none';document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 async function shareWorkoutCompletion(summary){
  let artifact;
  try{artifact=await createWorkoutShareImageFile(summary)}catch(error){
   showWorkoutDialog({title:'Não foi possível gerar a imagem',message:error?.message||'Tente novamente em alguns instantes.',confirmLabel:'Entendi'});return;
  }
  const file=artifact.file;
  let canShareFile=false;
  try{canShareFile=!!file&&typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]})}catch{}
  if(canShareFile){
   navigator.share({files:[file],title:'Treino NEXFIT',text:'Treino concluído no NEXFIT.'}).catch(error=>{
    if(error?.name==='AbortError')return;
    downloadWorkoutShareImage(artifact.blob,artifact.filename);
    showWorkoutDialog({title:'Imagem do treino salva',message:'Não foi possível abrir o compartilhamento. A imagem foi baixada para você compartilhar manualmente.',confirmLabel:'Entendi'});
   });
   return;
  }
  downloadWorkoutShareImage(artifact.blob,artifact.filename);
  showWorkoutDialog({title:'Imagem pronta para compartilhar',message:'A imagem do seu treino foi baixada. Agora você pode compartilhá-la pelo WhatsApp ou outra rede social.',confirmLabel:'Entendi'});
 }
 function renderWorkoutCompletion(summary){
  section.classList.remove('training-gallery');
  section.innerHTML=renderWorkoutCompletionMarkup(summary,{formatWorkoutTime,escapeHtml:esc,normalizeHumanText});
  $('completionShareWorkout').onclick=()=>shareWorkoutCompletion(summary);
  $('completionBackToWorkouts').onclick=()=>home();
  $('completionGoHome').onclick=()=>{const homeTab=document.querySelector('.nav button[data-page="home"]');if(homeTab)homeTab.click();else home()};
 }
 async function requestSessionRpe(){
  return new Promise(resolve=>{
   const overlay=document.createElement('div');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','sessionRpeTitle');
   overlay.style.cssText='position:fixed;inset:0;z-index:100;background:#05080ddd;display:flex;align-items:center;justify-content:center;padding:18px';
   overlay.innerHTML='<div style="width:min(460px,100%);background:#1a232e;border:1px solid #354454;border-radius:18px;padding:22px;box-shadow:0 24px 80px #0009"><p style="color:#b7f34a;font-size:11px;letter-spacing:1.5px;font-weight:800">FEEDBACK DO TREINO</p><h2 id="sessionRpeTitle" style="margin:6px 0 8px">Como foi o esforço geral deste treino?</h2><p style="color:#91a0af;font-size:13px;margin:0 0 16px">Escolha uma nota de 1 a 10. Esta resposta é opcional e ajuda a acompanhar a carga interna.</p><div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px" id="sessionRpeChoices">'+Array.from({length:10},(_,i)=>'<button type="button" data-session-rpe="'+(i+1)+'" style="padding:12px 4px;border:1px solid #354454;border-radius:10px;background:#111922;color:#f4f7fa;font-weight:800">'+(i+1)+'</button>').join('')+'</div><p style="color:#91a0af;font-size:11px;margin:12px 0 18px">1–2 muito leve · 3–4 leve · 5–6 moderado · 7–8 intenso · 9 muito intenso · 10 máximo</p><button type="button" id="sessionRpeSkip" style="width:100%;padding:12px;border:1px solid #354454;border-radius:11px;background:transparent;color:#f4f7fa">Pular por agora</button></div>';
   const finish=value=>{overlay.remove();document.removeEventListener('keydown',onKey);resolve(value)};
   const onKey=event=>{if(event.key==='Escape')finish(null)};
   overlay.querySelectorAll('[data-session-rpe]').forEach(button=>button.addEventListener('click',()=>finish(Number(button.dataset.sessionRpe))));
   overlay.querySelector('#sessionRpeSkip').addEventListener('click',()=>finish(null));
   document.addEventListener('keydown',onKey);document.body.append(overlay);overlay.querySelector('[data-session-rpe="1"]')?.focus();
  });
 }
 async function finishSession(){
  if(actionLocks.has('savingSet')){await showWorkoutDialog({title:'Aguarde o registro',message:'Ainda estamos salvando uma série. Assim que terminar, você poderá finalizar o treino.',confirmLabel:'Entendi'});return}
  if(!session||actionLocks.has('finishingSession'))return;
  const sessionId=session.id,userId=userRef()?.id,isCurrent=()=>userRef()?.id===userId&&session?.id===sessionId;
  actionLocks.add('finishingSession');finishingSessionOwner=sessionId;
  const finishButton=$('finishWorkout');if(finishButton)finishButton.disabled=true;
  const originalStartedAt=session.started_at,finishTimestamp=new Date().toISOString();
  restSnapshot=null;if(timer)clearInterval(timer);timer=null;activeRest=null;
  const sessionForRpe=session,sessionRpe=await requestSessionRpe();if(!isCurrent()||session!==sessionForRpe)return;
  if(sessionRpe===null)delete sessionForRpe.session_rpe;else sessionForRpe.session_rpe=sessionRpe;
  const activityPeriod=workoutSyncCore.resolveWorkoutActivityPeriod({...session,status:'completed',finished_at:finishTimestamp},sessionSetLogs);
  const finishedAt=activityPeriod?.finishedAt||finishTimestamp;
  if(activityPeriod)session.started_at=activityPeriod.startedAt;
  session.status='completed';session.finished_at=finishedAt;if(!persistWorkoutState()){
   session.status='in_progress';session.started_at=originalStartedAt;session.finished_at=null;
   if(finishingSessionOwner===sessionId){actionLocks.delete('finishingSession');finishingSessionOwner=null}
   if(finishButton)finishButton.disabled=false;
   await showWorkoutDialog({title:'Não foi possível finalizar',message:'Não foi possível guardar a conclusão neste aparelho. Libere espaço no armazenamento e tente novamente.',confirmLabel:'Entendi',danger:true});return
  }
  const synced=await syncPendingWorkout();
  if(!isCurrent())return;
  const personalRecords=await findNewWorkoutPersonalRecords(userId,sessionId,sessionExerciseRows,sessionSetLogs,synced);
  if(!isCurrent())return;
  const progress=sessionExerciseRows.map((_,i)=>exerciseProgress(i,sessionExerciseRows,sessionSetLogs,skippedSetKeys));
  const summary=buildWorkoutCompletionSummary({
   workoutTitle:subworkouts.find(item=>String(item.id)===String(session.subworkout_id))?.title||'Treino',
   finishedAt,startedAt:session.started_at,totalSets:sessionPlan.length,
   sessionSetLogs,sessionExerciseRows,progress,personalRecords,synced:!!synced
  });
  if(synced)clearPersistedWorkout(userId);
  session=null;sessionPlan=[];sessionExerciseRows=[];sessionSetLogs=[];
  if(finishingSessionOwner===sessionId){actionLocks.delete('finishingSession');finishingSessionOwner=null}
  renderWorkoutCompletion(summary);
 }
 window.beginStrengthActivity=async function(){
  const db=dbRef(),u=userRef(),userId=u?.id;if(!db||!userId){await showWorkoutDialog({title:'Faça login',message:'Entre na sua conta para iniciar um treino.',confirmLabel:'Entendi'});return false}
  const isSameAccount=()=>userRef()?.id===userId;
  const q=await db.from('training_programs').select('*').eq('athlete_id',userId).eq('status','active').order('updated_at',{ascending:false});
  if(!isSameAccount())return false;
  if(q.error){await showWorkoutDialog({title:'Não foi possível carregar os programas',message:q.error.message,confirmLabel:'Entendi',danger:true});return false}
  const available=(q.data||[]).filter(p=>{const match=(p.description||'').match(/\[MODALIDADE:\s*([^\]]+)\]/i);return !match||match[1].trim().toLowerCase()==='musculação'});
  if(!available.length){await showWorkoutDialog({title:'Nenhum programa ativo',message:'Você ainda não possui um programa de musculação ativo. Acesse a aba Musculação para criar seu programa.',confirmLabel:'Entendi'});return false}
  if(typeof window.go==='function')window.go('strengthPage');else{document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b===tab));document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p===section))}
  const showPrograms=()=>{
   if(!isSameAccount())return;
   shell('Escolha seu programa','<div class="panel"><p class="muted">Selecione o programa que você vai executar agora.</p>'+available.map(p=>'<div class="item"><strong>'+esc(normalizeHumanText(p.title))+'</strong><p class="muted">'+esc((p.description||'').replace(/\[MODALIDADE:[^\]]+\]\s*/i,''))+'</p><button class="btn" data-select-program="'+p.id+'">Escolher programa</button></div>').join('')+'</div>');
   section.querySelectorAll('[data-select-program]').forEach(button=>button.onclick=()=>chooseProgram(button.dataset.selectProgram));
  };
  const chooseProgram=async id=>{
   if(!isSameAccount())return false;
   const program=available.find(p=>String(p.id)===String(id));if(!program)return;
   const vq=await db.from('training_program_versions').select('*').eq('id',program.current_version_id).maybeSingle();
   if(!isSameAccount())return false;
   if(vq.error||!vq.data){await showWorkoutDialog({title:'Versão não encontrada',message:'Não foi possível localizar a versão vigente deste programa.',confirmLabel:'Entendi',danger:true});return false}
   const sq=await db.from('training_subworkouts').select('*').eq('version_id',vq.data.id).order('position');
   if(!isSameAccount())return false;
   if(sq.error){await showWorkoutDialog({title:'Não foi possível carregar os treinos',message:sq.error.message,confirmLabel:'Entendi',danger:true});return false}
   if(!sq.data?.length){await showWorkoutDialog({title:'Programa sem treinos',message:'Este programa ainda não possui treinos. Adicione A, B, C… na aba Musculação.',confirmLabel:'Entendi'});return false}
   current=program;version=vq.data;subworkouts=sq.data;
   shell('Qual treino você vai executar?','<div class="panel"><p class="muted">'+esc(program.title)+' · Escolha seu treino de hoje.</p>'+sq.data.map((s,i)=>'<div class="item"><strong style="font-size:18px">'+esc(normalizeHumanText(s.title))+'</strong><p class="muted">'+esc(s.description||'Treino '+(i+1))+'</p><button class="btn" data-start-selected="'+s.id+'">Começar este treino</button></div>').join('')+'<button class="btn alt" id="backPrograms">Escolher outro programa</button></div>');
   section.querySelectorAll('[data-start-selected]').forEach(button=>button.onclick=()=>startSession(button.dataset.startSelected,null,userId,db));
   $('backPrograms').onclick=showPrograms;
  };
  if(available.length===1)chooseProgram(available[0].id);else showPrograms();
 };
 window.__nexfitStrengthLoaded=true;window.__nexfitStrengthLoading=false;window.__nexfitStrengthError=null;
 home().catch(error=>{window.__nexfitStrengthError=error?.message||String(error);console.error('[NEXFIT] Falha ao abrir a tela inicial de musculação:',error)});
}catch(error){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError=error?.message||String(error);console.error('[NEXFIT] Falha na inicialização do módulo de musculação:',error)}
})();