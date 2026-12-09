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
 const platformLabel={ios:'iOS',android:'Android',cross_platform:'Multiplataforma'};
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
   const badges=element('div','integration-provider-badges');
   const platform=element('span','integration-provider-platform',platformLabel[provider.deviceFamily]||'Multiplataforma');
   const status=element('span','integration-status','Não conectada');
   status.setAttribute('aria-label',provider.name+' não está conectada');
   badges.append(platform,status);
   top.append(name,badges);
   const stepLabel=element('p','integration-provider-step-label','Etapa necessária');
   const requirement=element('p','integration-provider-requirement',readinessLabel[provider.readiness]||'Preparação técnica necessária');
   const detail=element('p','integration-provider-detail',provider.nextRequirement);
   const disabled=element('button','secondary integration-connect-disabled','Conectar (indisponível)');
   disabled.type='button';disabled.disabled=true;
   disabled.setAttribute('aria-label','Conectar '+provider.name+' — indisponível nesta versão');
   disabled.setAttribute('aria-describedby','integrationPrototypeNotice');
   card.append(top,stepLabel,requirement,detail,disabled);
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
  const composer=doc.getElementById('communityComposer');
  const feedHeading=doc.getElementById('communityFeedHeading');
  function selectTab(tab){
   tabs.forEach(item=>{
    const selected=item===tab;
    item.classList.toggle('active',selected);
    item.setAttribute('aria-selected',String(selected));
    item.tabIndex=selected?0:-1;
   });
   const connections=tab.dataset.communityTab==='connections';
   if(composer)composer.hidden=connections;
   if(feedHeading)feedHeading.hidden=connections;
   if(mode)mode.textContent=connections
    ?'Prévia de Conexões — sem perfis ou relações reais.'
    :'Prévia do mural — conteúdo demonstrativo, sem dados reais.';
   if(feed){
    feed.setAttribute('aria-labelledby',tab.id);
    if(connections)feed.replaceChildren(element('div','empty','Suas conexões aparecerão aqui quando esse recurso estiver disponível.'));
    else renderDemoFeed();
   }
  }
  tabs.forEach((tab,index)=>{
   tab.addEventListener('click',()=>selectTab(tab));
   tab.addEventListener('keydown',event=>{
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
    event.preventDefault();
    const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:
     (index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
    tabs[next]?.focus();
    if(tabs[next])selectTab(tabs[next]);
   });
  });
  const form=doc.getElementById('communityComposer');
  const input=doc.getElementById('communityCaption');
  const preview=doc.getElementById('communityComposerPreview');
  const output=doc.getElementById('communityComposerPreviewText');
  const clear=doc.getElementById('communityClearPreview');
  if(form&&input&&preview&&output){
   form.addEventListener('submit',event=>{
    event.preventDefault();
    const value=input.value.trim();
    if(!value){preview.hidden=true;input.focus();return;}
    output.textContent=value;
    preview.hidden=false;
   });
   input.addEventListener('input',()=>{if(!preview.hidden)preview.hidden=true;});
   clear?.addEventListener('click',()=>{
    input.value='';output.textContent='';preview.hidden=true;input.focus();
   });
  }
  if(tabs.length){
   const initial=tabs.find(tab=>tab.getAttribute('aria-selected')==='true')||tabs[0];
   selectTab(initial);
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
