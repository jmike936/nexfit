/* NEXFIT | Provider readiness catalog for the future Integrations screen. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitIntegrationProviderCatalog=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';

 const PROVIDERS=Object.freeze([
  Object.freeze({
   id:'apple_health',name:'Apple Saúde',deviceFamily:'ios',
   connectionMode:'native_healthkit',
   readiness:'native_host_required',
   implemented:false,connectable:false,
   nextRequirement:'Criar um aplicativo ou camada nativa iOS com HealthKit e permissões granulares.'
  }),
  Object.freeze({
   id:'strava',name:'Strava',deviceFamily:'cross_platform',
   connectionMode:'oauth_server',
   readiness:'oauth_backend_and_app_review_required',
   implemented:false,connectable:false,
   nextRequirement:'Registrar o app, validar elegibilidade/capacidade, implementar OAuth e guardar segredos no servidor.'
  }),
  Object.freeze({
   id:'zepp',name:'Zepp / Amazfit',deviceFamily:'cross_platform',
   connectionMode:'oauth_webhooks',
   readiness:'partner_approval_required',
   implemented:false,connectable:false,
   nextRequirement:'Concluir verificação empresarial, registrar o app e obter aprovação das permissões de dados.'
  }),
  Object.freeze({
   id:'garmin',name:'Garmin Connect',deviceFamily:'cross_platform',
   connectionMode:'partner_api',
   readiness:'partner_access_confirmation_required',
   implemented:false,connectable:false,
   nextRequirement:'Confirmar elegibilidade atual, tier, permissões, capacidade e condições comerciais com a Garmin.'
  }),
  Object.freeze({
   id:'health_connect',name:'Health Connect',deviceFamily:'android',
   connectionMode:'native_android',
   readiness:'android_native_host_required',
   implemented:false,connectable:false,
   nextRequirement:'Criar ou integrar uma camada Android nativa e implementar permissões runtime do Health Connect.'
  })
 ]);

 function listProviders(){
  return PROVIDERS.map(provider=>({...provider}));
 }

 function getProvider(providerId){
  const provider=PROVIDERS.find(item=>item.id===providerId);
  return provider?{...provider}:null;
 }

 function isProviderConnectable(providerId){
  const provider=PROVIDERS.find(item=>item.id===providerId);
  return Boolean(provider&&provider.implemented&&provider.connectable);
 }

 return Object.freeze({PROVIDERS,listProviders,getProvider,isProviderConnectable});
});
