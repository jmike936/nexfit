/* NEXFIT | Pure muscle-group matching for exercise cards. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitExerciseMuscleFocus=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const muscleAliases=[
  {keys:['peito','peitoral','chest'],aliases:['peito','peitoral','pector']},
  {keys:['triceps','tríceps'],aliases:['triceps','tríceps']},
  {keys:['ombro','ombros','deltoide'],aliases:['ombro','deltoide']},
  {keys:['biceps','bíceps'],aliases:['biceps','bíceps']},
  {keys:['costas','dorsal','lats'],aliases:['costas','dorsal','latissimo','latíssimo']},
  {keys:['quadriceps','quadríceps','pernas'],aliases:['quadriceps','quadríceps','coxa']},
  {keys:['posterior','isquiotibiais'],aliases:['posterior','isquiotibiais','femoral']},
  {keys:['gluteo','glúteo','gluteos','glúteos'],aliases:['gluteo','glúteo']},
  {keys:['panturrilha','panturrilhas','gemeos','gêmeos'],aliases:['panturrilha','gastrocnemio','gastrocnêmio','soleo','sóleo']},
  {keys:['abdomen','abdômen','abdominal'],aliases:['abdomen','abdômen','obliquo','oblíquo']}
 ];
 const normalizeMuscle=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
 const muscleFocus=workout=>{
  const text=normalizeMuscle([workout.title,workout.description].join(' '));
  return muscleAliases.filter(group=>group.keys.some(key=>text.includes(normalizeMuscle(key)))).map(group=>group.aliases);
 };
 return Object.freeze({normalizeMuscle,muscleFocus});
});
