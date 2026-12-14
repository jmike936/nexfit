/* NEXFIT | Readiness-only view for the integrations hub. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitIntegrationHubView=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';
 const PLATFORM_LABELS=Object.freeze({
  ios:'iOS',android:'Android',cross_platform:'Web / dispositivos'
 });
 const STATUS_LABELS=Object.freeze({
  native_host_required:'Camada nativa necessária',
  oauth_backend_and_app_review_required:'OAuth e análise do app',
  partner_approval_required:'Aprovação de parceiro',
  partner_access_confirmation_required:'Acesso de parceiro a confirmar',
  android_native_host_required:'Aplicativo Android necessário'
 });
 function escapeHtml(value){
  return String(value??'').replace(/[&<>"']/g,char=>({
   '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[char]);
 }
 function renderProviderCards(catalog){
  if(!catalog||typeof catalog.listProviders!=='function')return '<p class="empty">Não foi possível carregar a lista de provedores.</p>';
  const providers=catalog.listProviders();
  if(!Array.isArray(providers)||!providers.length)return '<p class="empty">Nenhum provedor disponível.</p>';
  return providers.map(provider=>{
   const name=escapeHtml(provider.name);
   const platform=escapeHtml(PLATFORM_LABELS[provider.deviceFamily]||'Dispositivos');
   const readiness=escapeHtml(STATUS_LABELS[provider.readiness]||'Em preparação');
   const requirement=escapeHtml(provider.nextRequirement||'Requisitos técnicos em avaliação.');
   const status=provider.implemented&&provider.connectable?'Disponível para conexão':'Ainda não conectável';
   // Never render a connect action until the provider catalog explicitly enables it.
   const action=provider.implemented&&provider.connectable
    ? '<span class="integration-status">Conexão disponível</span>'
    : '<span class="integration-status" aria-label="Conexão indisponível">Conexão indisponível</span>';
   return '<article class="integration-provider-card" data-provider-id="'+escapeHtml(provider.id)+'">'+
    '<div class="integration-provider-top"><h3>'+name+'</h3><div class="integration-provider-badges">'+
    '<span class="integration-provider-platform">'+platform+'</span>'+
    '<span class="integration-status">'+readiness+'</span></div></div>'+
    '<p class="integration-provider-step-label">Próxima etapa</p>'+
    '<p class="integration-provider-requirement">'+requirement+'</p>'+
    '<p class="integration-provider-detail">'+escapeHtml(status)+'. Nenhuma conta está conectada e nenhuma atividade está sendo sincronizada.</p>'+
    action+'</article>';
  }).join('');
 }
 function renderInto(container,catalog){
  if(!container||typeof container!=='object')return false;
  container.innerHTML=renderProviderCards(catalog);
  return true;
 }
 return Object.freeze({renderProviderCards,renderInto});
});
