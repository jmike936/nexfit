/* NEXFIT | Pure validation for the active workout set inputs. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitWorkoutSetInputValidation=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 function validateWorkoutSetInput({isTimed=false,timedSeconds=0,reps='',load='',effortType='none',effortRaw=''}={}){
  if(!isTimed&&(!reps||reps==='MR'||Number(reps)<1))return {valid:false,error:'Informe as repetições realizadas.',focusField:'reps',rememberLoad:false,effortNumber:null};
  if(isTimed&&timedSeconds<1)return {valid:false,error:'Inicie o cronômetro e registre ao concluir.',focusField:null,rememberLoad:false,effortNumber:null};
  if(load!==''&&!Number.isFinite(Number(load)))return {valid:false,error:'Informe uma carga válida.',focusField:'load',rememberLoad:false,effortNumber:null};
  const effortNumber=effortRaw===''?null:Number(effortRaw);
  if(effortType!=='none'&&effortRaw==='')return {valid:false,error:'Informe o valor de RPE/RIR ou selecione “Não informar”.',focusField:'effort',rememberLoad:load!=='',effortNumber:null};
  if(effortNumber!==null&&(!Number.isFinite(effortNumber)||effortNumber<(effortType==='rir'?0:1)||effortNumber>10||Math.round(effortNumber*2)!==effortNumber*2))return {valid:false,error:'Informe RPE entre 1 e 10 ou RIR entre 0 e 10, em passos de 0,5.',focusField:'effort',rememberLoad:load!=='',effortNumber:null};
  return {valid:true,error:null,focusField:null,rememberLoad:load!=='',effortNumber};
 }
 return Object.freeze({validateWorkoutSetInput});
});