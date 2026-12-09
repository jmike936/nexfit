/* NEXFIT | Local-only UX prototype for integrations and community. No API or persistence. */
(function(root){
 'use strict';
 const doc=root.document;
 if(!doc)return;
 const readinessLabel={
  native_host_required:'Camada iOS nativa necessária',
  oauth_backend_and_app_review_required:'OAuth e análise do provedor necessários',
  partner_approval_required:'Aprovação do parceiro necessária',
  partner_access_confirmation_required:'Acesso ao programa de parceiros a confirmar',
  android_native_host_required:'Camada Android nativa necessária'
 };
 function element(tag,className,text){
  const node=doc.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  return node;
 }
 function renderProviders(){
  const host=doc.getElementById('integrationProviderList');
  const catalog=root.NexfitIntegrationProviderCatalog;
  if(!host||!catalog)return;
  host.replaceChildren();
  catalog.listProviders().forEach(provider=>{
   const card=element('article','integration-provider-card');
   const top=element('div','integration-provider-top');
   const name=element('h3','',provider.name);
   const status=element('span','integration-status','Em preparação');
   top.append(name,status);
   const requirement=element('p','integration-provider-requirement',readinessLabel[provider.readiness]||'Preparação técnica necessária');
   const detail=element('p','integration-provider-detail',provider.nextRequirement);
   const disabled=element('button','secondary integration-connect-disabled','Conexão indisponível');
   disabled.type='button';disabled.disabled=true;
   disabled.setAttribute('aria-describedby','integrationPrototypeNotice');
   card.append(top,requirement,detail,disabled);
   host.append(card);
  });
 }
 function renderDemoFeed(){
  const host=doc.getElementById('communityFeed');
  if(!host)return;
  host.replaceChildren();
  const post=element('article','community-post');
  const banner=element('div','community-demo-banner','EXEMPLO ILUSTRATIVO · NÃO É UMA PUBLICAÇÃO REAL');
  const header=element('div','community-post-header');
  const avatar=element('div','community-demo-avatar','AD');
  const identity=element('div','community-post-identity');
  identity.append(element('strong','', 'Atleta demonstrativo'),element('small','','Exemplo de publicação · visível apenas nesta prévia'));
  header.append(avatar,identity);
  const activity=element('div','community-activity');
  activity.append(element('span','community-activity-icon','🏋️'),element('div','community-activity-copy',''));
  const copy=activity.lastChild;
  copy.append(element('strong','','Treino de força'),element('small','','45 min · duração ilustrativa'));
  const caption=element('p','community-post-caption','Consistência se constrói treino após treino.');
  const actions=element('div','community-post-actions');
  const celebrate=element('button','secondary community-celebrate','♡ Celebrar');
  celebrate.type='button';celebrate.setAttribute('aria-pressed','false');
  const note=element('span','community-demo-note','Apoio demonstrativo; nada será enviado.');
  celebrate.addEventListener('click',()=>{
   const active=celebrate.getAttribute('aria-pressed')!=='true';
   celebrate.setAttribute('aria-pressed',String(active));
   celebrate.textContent=active?'♥ Celebrar':'♡ Celebrar';
   celebrate.classList.toggle('is-active',active);
  });
  actions.append(celebrate,note);
  post.append(banner,header,activity,caption,actions);
  host.append(post);
 }
 function initCommunity(){
  const tabs=[...doc.querySelectorAll('[data-community-tab]')];
  const mode=doc.getElementById('communityFeedMode');
  const feed=doc.getElementById('communityFeed');
  tabs.forEach(tab=>tab.addEventListener('click',()=>{
   tabs.forEach(item=>{
    const selected=item===tab;
    item.classList.toggle('active',selected);
    item.setAttribute('aria-selected',String(selected));
   });
   const following=tab.dataset.communityTab==='connections';
   if(mode)mode.textContent=following
    ?'Prévia de Conexões — sem perfis ou relações reais.'
    :'Prévia do mural — conteúdo demonstrativo, sem dados reais.';
   if(following&&feed){feed.replaceChildren(element('div','empty','Suas conexões aparecerão aqui quando esse recurso estiver disponível.'));}
   else if(feed)renderDemoFeed();
  }));
  const form=doc.getElementById('communityComposer');
  const input=doc.getElementById('communityCaption');
  const preview=doc.getElementById('communityComposerPreview');
  const output=doc.getElementById('communityComposerPreviewText');
  const clear=doc.getElementById('communityClearPreview');
  if(form&&input&&preview&&output){
   form.addEventListener('submit',event=>{
    event.preventDefault();
    const value=input.value.trim();
    if(!value){preview.hidden=true;return;}
    output.textContent=value;
    preview.hidden=false;
   });
   clear?.addEventListener('click',()=>{
    input.value='';output.textContent='';preview.hidden=true;input.focus();
   });
  }
 }
 function init(){
  renderProviders();
  renderDemoFeed();
  initCommunity();
 }
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',init,{once:true});
 else init();
})(typeof window!=='undefined'?window:null);
