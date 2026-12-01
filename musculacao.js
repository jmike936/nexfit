/* NEXFIT | Musculação — programas versionados */
(()=>{
 if(window.__nexfitStrengthLoaded||window.__nexfitStrengthLoading)return;window.__nexfitStrengthLoading=true;
 try{
 const workoutSyncCore=window.NexfitWorkoutSyncCore;
 if(!workoutSyncCore){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar o módulo de sincronização offline.';return}
 const workoutInputParsers=window.NexfitWorkoutInputParsers;
 if(!workoutInputParsers){window.__nexfitStrengthLoading=false;window.__nexfitStrengthError='Não foi possível preparar os validadores de entrada do treino.';return}
 const {parseRestSeconds,parseRepScheme}=workoutInputParsers;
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
   if(!cached.length){host.innerHTML='<div class="training-empty"><h3>Treinos disponíveis offline</h3><p class="muted">Abra esta tela com internet pelo menos uma vez para guardar seus programas neste aparelho.</p></div>';return}
   host.innerHTML='<p class="muted">Modo offline · programas guardados neste aparelho</p><div class="training-list">'+cached.map(x=>renderOfflineWorkoutCardMarkup(x,{normalizeHumanText,escapeHtml:esc})).join('')+'</div>';
   host.querySelectorAll('[data-offline-workout]').forEach(b=>b.onclick=()=>runWorkoutStart(b,()=>startOfflineWorkout(b.dataset.offlineWorkout,renderUserId)));
   return;
  }
  window.__nexfitOfflineMode=false;
  const programs=plans.filter(p=>canManageProgramLocally(p)&&p.status==='active'&&p.current_version_id);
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
   const workouts=[];
   const offlineKey='nexfit-offline-workouts:'+String(renderUserId);
   let offlineSnapshots=[];try{const cached=JSON.parse(localStorage.getItem(offlineKey)||'[]');if(Array.isArray(cached))offlineSnapshots=cached}catch{}
   for(const p of programs){
    const versionRow=versionById.get(String(p.current_version_id));
    if(!versionRow)continue;
    const programWorkouts=workoutsByVersion.get(String(p.current_version_id))||[];
    const cachedSubworkouts=programWorkouts.map(workout=>Object.fromEntries(Object.entries(workout).filter(([key])=>key!=='training_exercises')));
    for(const workout of programWorkouts){
     const exercises=workout.training_exercises||[];
     workouts.push({program:p,workout,exercises});
     const snapshot={program:p,version:versionRow,subworkouts:cachedSubworkouts,subworkout:{id:workout.id,title:workout.title,description:workout.description,position:workout.position},exercises};
     offlineSnapshots=offlineSnapshots.filter(x=>String(x.subworkout?.id)!==String(workout.id));
     offlineSnapshots.push(snapshot);
    }
   }
   try{localStorage.setItem(offlineKey,JSON.stringify(offlineSnapshots))}catch(error){console.warn('Não foi possível atualizar o cache offline do treino',error)}
   if(!isSameAccount())return;
   const activitiesQ=await renderDb.from('activities').select('activity_date,notes').eq('user_id',renderUserId).eq('sport','Musculação').order('activity_date',{ascending:false}).limit(500);
  if(!isSameAccount())return;
  if(activitiesQ.error){host.innerHTML='<div class="training-empty"><h3>Não foi possível carregar as últimas execuções</h3><p class="muted">'+esc(activitiesQ.error.message)+'</p></div>';return}
  const activityDateBySession=new Map((activitiesQ.data||[]).map(activity=>({
   sessionId:(activity.notes||'').match(/\[NEXFIT_SESSION:([a-f0-9-]+)\]/i)?.[1],
   date:String(activity.activity_date||'').slice(0,10)
  })).filter(item=>item.sessionId&&/^\d{4}-\d{2}-\d{2}$/.test(item.date)).map(item=>[item.sessionId,item.date]));
  const sessionIds=[...activityDateBySession.keys()];
  const history=sessionIds.length?await renderDb.from('training_sessions').select('id,program_id,subworkout_id').eq('athlete_id',renderUserId).eq('status','completed').not('finished_at','is',null).in('id',sessionIds):{data:[],error:null};
  if(!isSameAccount())return;
  if(history.error){host.innerHTML='<div class="training-empty"><h3>Não foi possível carregar as últimas execuções</h3><p class="muted">'+esc(history.error.message)+'</p></div>';return}
  const historicalSubworkoutIds=[...new Set((history.data||[]).map(item=>item.subworkout_id).filter(Boolean))];
  const historicalSubworkouts=historicalSubworkoutIds.length?await renderDb.from('training_subworkouts').select('id,title,identity_id').in('id',historicalSubworkoutIds):{data:[],error:null};
  if(!isSameAccount())return;
  if(historicalSubworkouts.error){host.innerHTML='<div class="training-empty"><h3>Não foi possível relacionar as execuções anteriores</h3><p class="muted">'+esc(historicalSubworkouts.error.message)+'</p></div>';return}
  const historicalById=new Map((historicalSubworkouts.data||[]).map(item=>[String(item.id),{
   identityId:String(item.identity_id||''),
   title:String(item.title||'').trim().toLocaleLowerCase('pt-BR')
  }]));
  const lastExecution=new Map();
  for(const item of history.data||[]){
   const date=activityDateBySession.get(item.id),historical=historicalById.get(String(item.subworkout_id));
   if(!item.subworkout_id||!historical||!date)continue;
   const keys=[];
   if(historical.identityId){
    keys.push(workoutHistoryKey(item.program_id,'identity',historical.identityId));
   }else if(historical.title){
    // Fallback apenas para sessões legadas sem identidade estável.
    keys.push(workoutHistoryKey(item.program_id,'legacy-title',historical.title));
   }
   for(const key of keys){
    const previous=lastExecution.get(key);
    if(!previous||date>previous)lastExecution.set(key,date);
   }
  }
  workouts.sort((a,b)=>{
   const da=lastExecutionForWorkout(a.program.id,a.workout,lastExecution),db=lastExecutionForWorkout(b.program.id,b.workout,lastExecution);
   if(!da&&db)return -1;if(da&&!db)return 1;
   if(da&&db){const diff=da.localeCompare(db);if(diff)return diff}
   return String(a.workout.title||'Treino').localeCompare(String(b.workout.title||'Treino'),'pt-BR',{sensitivity:'base'});
  });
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
  sessionLoads=saved.sessionLoads||{};skippedSetKeys=new Set(saved.skippedSetKeys||[]);skippedExerciseIndices=new Set(saved.skippedExerciseIndices||[]);sessionView=saved.view||'picker';restSnapshot=saved.rest||null;activeExerciseTimer=saved.exerciseTimer?{...saved.exerciseTimer}:null;
  if(sessionView==='exercise'){
   shell('Executando exercício','<div id="sessionExercises"></div>');renderSessionStep();
   if(saved.draftLoad!==null&&$('sessionLoad')){$('sessionLoad').value=saved.draftLoad;$('sessionLoad').dataset.userEdited='true'}
   if(saved.draftReps!==null&&$('sessionReps'))$('sessionReps').value=saved.draftReps;if($('sessionEffortType'))$('sessionEffortType').value=saved.draftEffortType||'none';if($('sessionEffortValue'))$('sessionEffortValue').value=saved.draftEffortValue??'';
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
  session=null;sessionPlan=[];sessionIndex=0;sessionExerciseRows=[];sessionLoads={};sessionSetLogs=[];
  skippedSetKeys.clear();skippedExerciseIndices.clear();current=null;version=null;subworkouts=[];editorSubworkoutId=null;previousLoadsByExercise={};actionLocks.delete('savingSet');savingSetOwner=null;actionLocks.delete('skippingExercise');actionLocks.delete('finishingSession');finishingSessionOwner=null;
 };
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
   upsertSetLogs:rows=>syncDb.from('training_set_logs').upsert(rows,{onConflict:'session_id,exercise_id,set_number',ignoreDuplicates:true}),
   completeSession:payload=>syncDb.from('training_sessions').update({status:payload.status,finished_at:payload.finished_at}).eq('id',payload.id).eq('athlete_id',payload.athlete_id),
   findActivityByMarker:(userId,notes)=>syncDb.from('activities').select('id').eq('user_id',userId).eq('notes',notes).maybeSingle(),
   insertActivity:payload=>syncDb.from('activities').insert(payload).select('id').single(),
   findActivityByIdAndMarker:(id,userId,notes)=>syncDb.from('activities').select('id').eq('id',id).eq('user_id',userId).eq('notes',notes).maybeSingle()
  };
  const result=await workoutSyncCore.syncWorkoutSnapshot({saved,userId:syncUserId,db:adapter,isCurrent:isSameAccount});
  if(!result.ok||!isSameAccount())return false;
  if(result.completed){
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
  const planned=set.reps==='MR'?'MR':Number(set.reps)||0,loadKey=e.id+':'+item.setIndex,identity=exerciseIdentity(e.name);
  const previousLoad=planned==='MR'?null:previousLoadsByExercise[identity]?.[planned];
  if(sessionLoads[loadKey]===undefined)sessionLoads[loadKey]=previousLoad??set.load_kg??(item.setIndex>0?(sessionLoads[e.id+':'+(item.setIndex-1)]??''):'');
  const loadValue=sessionLoads[loadKey],loggedSets=sessionSetLogs.length,allSets=sessionPlan.length;
  let guidanceExercise=e;
  try{
   const cacheUserId=userRef()?.id,raw=cacheUserId?localStorage.getItem('nexfit-exercise-library:v2:'+cacheUserId):null;
   const libraryItems=raw?JSON.parse(raw).items:[];
   const canonical=Array.isArray(libraryItems)?(libraryItems.find(entry=>String(entry.id)===String(e.catalog_exercise_id))||libraryItems.find(entry=>exerciseSearchKey(entry.name)===exerciseSearchKey(e.name))):null;
   if(canonical)guidanceExercise={...e,media_url:canonical.demonstration_image_url||e.media_url,media_end_url:canonical.demonstration_end_image_url||e.media_end_url,execution_instructions:canonical.execution_instructions||e.execution_instructions,primary_muscles:canonical.primary_muscles||e.primary_muscles,secondary_muscles:canonical.secondary_muscles||e.secondary_muscles};
  }catch{}
  const guidance=renderExerciseGuidanceMarkup(guidanceExercise,{renderExecutionMuscleMap,normalizeHumanText,escapeHtml:esc});
  host.innerHTML=renderWorkoutExecutionMarkup({
   currentTitle:current.title,exerciseName:e.name,exerciseNotes:e.notes,exerciseIndex:item.exerciseIndex,
   exerciseCount:sessionExerciseRows.length,loggedSets,allSets,guidance,set,setNo,total,planned,loadValue,previousLoad,activeExerciseTimer
  },{normalizeHumanText,escapeHtml:esc,formatWorkoutTime,exerciseTimerElapsed});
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
  if($('sessionReps'))$('sessionReps').oninput=()=>{const actual=Number($('sessionReps').value),suggested=previousLoadsByExercise[identity]?.[actual],loadInput=$('sessionLoad');if(suggested!==undefined&&loadInput&&!loadInput.dataset.userEdited){loadInput.value=String(suggested);sessionLoads[loadKey]=String(suggested);const hint=$('previousLoadHint');if(hint)hint.textContent='Última carga registrada'}persistWorkoutState()};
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
  const nextIdentity=sameExercise?exerciseIdentity(next.exercise.name):null,nextReps=sameExercise&&next.set.reps!=='MR'?Number(next.set.reps):null;
  const suggestedNextLoad=nextReps!==null&&Number.isFinite(nextReps)?previousLoadsByExercise[nextIdentity]?.[nextReps]:undefined;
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
  if(!isTimed&&(!reps||reps==='MR'||Number(reps)<1)){setExecutionFeedback('Informe as repetições realizadas.','error');repsInput?.focus();return}
  if(isTimed&&timedSeconds<1){setExecutionFeedback('Inicie o cronômetro e registre ao concluir.','error');return}
  if(load!==''&&!Number.isFinite(Number(load))){setExecutionFeedback('Informe uma carga válida.','error');$('sessionLoad')?.focus();return}
  if(load!=='')sessionLoads[item.exercise.id+':'+item.setIndex]=load;
  const effortTypeValue=$('sessionEffortType')?.value||'none',effortRaw=$('sessionEffortValue')?.value.trim()??'';
  if(effortTypeValue!=='none'&&effortRaw===''){setExecutionFeedback('Informe o valor de RPE/RIR ou selecione “Não informar”.','error');$('sessionEffortValue')?.focus();return}
  const effortNumber=effortRaw===''?null:Number(effortRaw);
  if(effortNumber!==null&&(!Number.isFinite(effortNumber)||effortNumber< (effortTypeValue==='rir'?0:1)||effortNumber>10||Math.round(effortNumber*2)!==effortNumber*2)){setExecutionFeedback('Informe RPE entre 1 e 10 ou RIR entre 0 e 10, em passos de 0,5.','error');$('sessionEffortValue')?.focus();return}
  const row={session_id:sessionId,exercise_id:item.exercise.id,set_number:item.setIndex+1,reps_completed:Number(reps),load_kg:isTimed?null:(load===''?(item.set.load_kg??null):Number(load)),duration_seconds:isTimed?timedSeconds:null,rpe:effortTypeValue==='rpe'?effortNumber:null,rir:effortTypeValue==='rir'?effortNumber:null,completed_at:new Date().toISOString()};
  if(isTimed){activeExerciseTimer=null;if(timer)clearInterval(timer);timer=null}
  actionLocks.add('savingSet');savingSetOwner=sessionId;if(button)button.disabled=true;setExecutionFeedback('Salvando série neste aparelho…');
  try{
   if(!hasSetLog(row.exercise_id,row.set_number,sessionSetLogs))sessionSetLogs.push(row);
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
  const payload={id:sessionId,athlete_id:userId,program_id:program.id,version_id:programVersion.id,subworkout_id:subId,started_at:startedAt,status:'in_progress'};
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
  session={...(created||payload),localOnly};sessionExerciseRows=exercises;sessionView='picker';sessionPlan=[];sessionSetLogs=[];skippedSetKeys=new Set();skippedExerciseIndices=new Set();
  try{await preloadPreviousLoads(exercises,userId,db)}catch{}
  if(!isSameAccount()||session?.id!==sessionId)return false;
  exercises.forEach((exercise,exerciseIndex)=>(exercise.sets||[]).forEach((set,setIndex)=>sessionPlan.push({exercise,exerciseIndex,set,setIndex})));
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
    const logsQ=await db.from('training_set_logs').select('exercise_id,reps_completed,load_kg,duration_seconds').in('session_id',sessionIds).in('exercise_id',exerciseIds).limit(10000);
    if(userRef()?.id!==expectedUserId||logsQ.error)return [];
    historicalLogs=logsQ.data||[];
   }
   return api.detectNewRecords({currentLogs,currentExercises:exercises,historicalLogs,historicalExercises:exercisesQ.data||[]});
  }catch(error){console.warn('Não foi possível comparar recordes pessoais',error);return []}
 }
 function renderWorkoutCompletion(summary){
  section.classList.remove('training-gallery');
  section.innerHTML=renderWorkoutCompletionMarkup(summary,{formatWorkoutTime,escapeHtml:esc,normalizeHumanText});
  $('completionBackToWorkouts').onclick=()=>home();
  $('completionGoHome').onclick=()=>{const homeTab=document.querySelector('.nav button[data-page="home"]');if(homeTab)homeTab.click();else home()};
 }
 async function finishSession(){
  if(actionLocks.has('savingSet')){await showWorkoutDialog({title:'Aguarde o registro',message:'Ainda estamos salvando uma série. Assim que terminar, você poderá finalizar o treino.',confirmLabel:'Entendi'});return}
  if(!session||actionLocks.has('finishingSession'))return;
  const sessionId=session.id,userId=userRef()?.id,isCurrent=()=>userRef()?.id===userId&&session?.id===sessionId;
  actionLocks.add('finishingSession');finishingSessionOwner=sessionId;
  const finishButton=$('finishWorkout');if(finishButton)finishButton.disabled=true;
  restSnapshot=null;if(timer)clearInterval(timer);timer=null;activeRest=null;
  const finishedAt=new Date().toISOString();
  session.status='completed';session.finished_at=finishedAt;if(!persistWorkoutState()){
   session.status='in_progress';session.finished_at=null;
   if(finishingSessionOwner===sessionId){actionLocks.delete('finishingSession');finishingSessionOwner=null}
   if(finishButton)finishButton.disabled=false;
   await showWorkoutDialog({title:'Não foi possível finalizar',message:'Não foi possível guardar a conclusão neste aparelho. Libere espaço no armazenamento e tente novamente.',confirmLabel:'Entendi',danger:true});return
  }
  const synced=await syncPendingWorkout();
  if(!isCurrent())return;
  const personalRecords=await findNewWorkoutPersonalRecords(userId,sessionId,sessionExerciseRows,sessionSetLogs,synced);
  if(!isCurrent())return;
  const progress=sessionExerciseRows.map((_,i)=>exerciseProgress(i,sessionExerciseRows,sessionSetLogs,skippedSetKeys));
  const totalSets=sessionPlan.length;
  const completedSets=sessionSetLogs.filter(row=>Number(row.duration_seconds)>0||Number(row.reps_completed)>0).length;
  const completedExercises=progress.filter(item=>item.status==='done').length;
  const summary={
   workoutTitle:subworkouts.find(item=>String(item.id)===String(session.subworkout_id))?.title||'Treino',
   durationSeconds:Math.max(0,Math.round((new Date(finishedAt).getTime()-new Date(session.started_at||finishedAt).getTime())/1000)),
   completedSets,totalSets,completedExercises,totalExercises:sessionExerciseRows.length,
   skippedExercises:progress.filter(item=>item.status!=='done').length,
   allExercisesDone:progress.length>0&&progress.every(item=>item.status==='done'),
   personalRecords,
   synced:!!synced
  };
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