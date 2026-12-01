/* NEXFIT | Pure SVG/HTML renderer for exercise muscle activation. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitExerciseMuscleMap=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function renderExecutionMuscleMap(primary=[],secondary=[],escapeHtml=value=>String(value??'')){
   primary=Array.isArray(primary)?primary:[];secondary=Array.isArray(secondary)?secondary:[];
   const keyFor=value=>{
    const raw=typeof value==='string'?value:(value?.name||value?.label||value?.muscle||'');
    const key=String(raw).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    if(/peitoral|pector|chest/.test(key))return 'chest';
    if(/ombro|deltoid|shoulder/.test(key))return 'shoulders';
    if(/triceps/.test(key))return 'triceps';
    if(/biceps/.test(key))return 'biceps';
    if(/antebraco|forearm/.test(key))return 'forearms';
    if(/dorsai|dorsal|latissim|lats/.test(key))return 'lats';
    if(/costas|upper.?back|rhomboid|romboid/.test(key))return 'back';
    if(/trapezio|traps/.test(key))return 'traps';
    if(/lombar|lower back|erector/.test(key))return 'lower_back';
    if(/abdomen|core|abdominal|reto abdominal/.test(key))return 'core';
    if(/obliquo/.test(key))return 'obliques';
    if(/glute/.test(key))return 'glutes';
    if(/quadriceps|quadricep|quadri|quad|coxa anterior/.test(key))return 'quads';
    if(/posterior|hamstring|isquiotib|femoral/.test(key))return 'hamstrings';
    if(/panturrilha|calf|calves|gastrocnem|soleo/.test(key))return 'calves';
    if(/tibial/.test(key))return 'tibialis';
    if(/pescoco|neck/.test(key))return 'neck';
    return null;
   };
   const p=new Set(primary.map(keyFor).filter(Boolean)),s=new Set(secondary.map(keyFor).filter(k=>k&&!p.has(k)));
   const hasMuscleData=primary.length>0||secondary.length>0;
   const hasUnmapped=[...primary,...secondary].some(value=>!keyFor(value));
   const mappingNotice=!hasMuscleData?'Este exercício ainda não possui grupos musculares cadastrados.':hasUnmapped?'Alguns grupos cadastrados ainda não possuem uma região correspondente no mapa.':'';
   const cls=k=>'muscle-region '+(p.has(k)?'primary':s.has(k)?'secondary':'');
   const shapes={
    chest:'<path d="M78 61 Q88 55 96 62 Q104 55 114 61 L111 76 Q103 81 96 75 Q89 81 81 76Z"/>',
    shoulders:'<path d="M66 48 Q56 49 57 61 Q60 69 70 66 L78 56Z"/><path d="M118 48 Q128 49 127 61 Q124 69 114 66 L106 56Z"/>',
    biceps:'<path d="M59 68 Q55 77 58 89 L66 91 L70 72Z"/><path d="M133 68 Q137 77 134 89 L126 91 L122 72Z"/>',
    triceps:'<path d="M226 68 Q222 78 225 91 L233 92 L237 72Z"/><path d="M300 68 Q304 78 301 91 L293 92 L289 72Z"/>',
    forearms:'<path d="M54 93 L61 95 L55 121 Q52 126 47 123Z"/><path d="M138 93 L131 95 L137 121 Q140 126 145 123Z"/><path d="M221 93 L228 95 L222 121 Q219 126 214 123Z"/><path d="M305 93 L298 95 L304 121 Q307 126 312 123Z"/>',
    core:'<path d="M84 80 Q96 76 108 80 L108 105 Q96 111 84 105Z"/>',
    obliques:'<path d="M75 78 L84 81 L83 105 L76 101Z"/><path d="M117 78 L108 81 L109 105 L116 101Z"/>',
    quads:'<path d="M78 120 Q73 132 76 158 L88 160 L92 123Z"/><path d="M100 123 L104 160 L116 158 Q119 132 114 120Z"/>',
    calves:'<path d="M77 164 L89 164 L86 195 L77 195Z"/><path d="M103 164 L115 164 L115 195 L106 195Z"/>',
    lats:'<path d="M244 57 Q231 62 235 91 L250 106 L258 66Z"/><path d="M272 57 Q285 62 281 91 L266 106 L258 66Z"/>',
    back:'<path d="M250 54 L266 54 L272 83 L258 91 L244 83Z"/>',
    traps:'<path d="M252 42 L264 42 L279 62 L258 69 L237 62Z"/>',
    lower_back:'<path d="M250 92 L266 92 L267 111 L249 111Z"/>',
    glutes:'<path d="M247 113 Q258 108 269 113 L268 127 Q258 133 248 127Z"/>',
    hamstrings:'<path d="M247 131 L258 132 L256 160 L245 160Z"/><path d="M260 132 L271 131 L273 160 L262 160Z"/>',
    tibialis:'<path d="M246 165 L256 165 L253 195 L245 195Z"/><path d="M263 165 L273 165 L274 195 L266 195Z"/>',
    neck:'<rect x="88" y="31" width="16" height="13" rx="5"/><rect x="250" y="31" width="16" height="13" rx="5"/>'
   };
   const regions=Object.entries(shapes).map(([key,shape])=>'<g class="'+cls(key)+'">'+shape+'</g>').join('');
   const base='<g class="body-base"><circle cx="96" cy="18" r="11"/><rect x="88" y="29" width="16" height="14" rx="5"/><path d="M77 44 Q66 44 62 55 L67 108 Q77 117 96 117 Q115 117 125 108 L130 55 Q126 44 115 44Z"/><path d="M64 50 Q55 48 51 62 L43 115 Q42 124 49 126 Q56 127 59 119 L74 63Z"/><path d="M128 50 Q137 48 141 62 L149 115 Q150 124 143 126 Q136 127 133 119 L118 63Z"/><path d="M78 112 L93 116 L89 160 L84 198 L73 198 L74 158Z"/><path d="M99 116 L114 112 L118 158 L119 198 L108 198 L103 160Z"/><circle cx="258" cy="18" r="11"/><rect x="250" y="29" width="16" height="14" rx="5"/><path d="M239 44 Q228 44 224 55 L229 108 Q239 117 258 117 Q277 117 287 108 L292 55 Q288 44 277 44Z"/><path d="M226 50 Q217 48 213 62 L205 115 Q204 124 211 126 Q218 127 221 119 L236 63Z"/><path d="M290 50 Q299 48 303 62 L311 115 Q312 124 305 126 Q298 127 295 119 L280 63Z"/><path d="M240 112 L255 116 L251 160 L246 198 L235 198 L236 158Z"/><path d="M261 116 L276 112 L280 158 L281 198 L270 198 L265 160Z"/></g>';
   const labels='<g class="body-labels"><text x="96" y="216">Frente</text><text x="258" y="216">Costas</text></g>';
   const primaryNames=primary.length?primary.join(' · '):'—',secondaryNames=secondary.length?secondary.join(' · '):'—';
   return '<section class="execution-muscle-map"><h3>Mapa de ativação muscular</h3><p>As cores indicam o foco do exercício. As duas vistas anatômicas mostram os músculos trabalhados neste exercício.</p>'+(mappingNotice?'<p class="muscle-map-notice">'+escapeHtml(mappingNotice)+'</p>':'')+'<div class="execution-muscle-summary"><div class="primary"><strong>● Principais</strong><p>'+escapeHtml(primaryNames)+'</p></div><div class="secondary"><strong>● Secundários</strong><p>'+escapeHtml(secondaryNames)+'</p></div></div><svg class="muscle-map-svg" viewBox="0 0 354 224" data-muscle-svg="true" role="img" aria-label="Mapa muscular com vistas frontal e posterior; músculos principais em verde e secundários em amarelo">'+base+'<g>'+regions+'</g>'+labels+'</svg><div class="muscle-map-legend"><span><i></i>Principal</span><span><i></i>Secundário</span><span class="inactive"><i></i>Demais regiões</span></div></section>';
  }
 return Object.freeze({renderExecutionMuscleMap});
});
