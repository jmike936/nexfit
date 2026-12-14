'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const catalog=require('../../src/integrations/provider-catalog.js');
const view=require('../../src/integrations/integrations-hub-view.js');

test('renders every provider from the canonical catalog in stable order',()=>{
 const html=view.renderProviderCards(catalog);
 const ids=[...html.matchAll(/data-provider-id="([^"]+)"/g)].map(match=>match[1]);
 assert.deepEqual(ids,['apple_health','strava','zepp','garmin','health_connect']);
 for(const provider of catalog.listProviders())assert.ok(html.includes(provider.name));
});

test('shows truthful readiness requirements and no fake connect controls',()=>{
 const html=view.renderProviderCards(catalog);
 assert.match(html,/Camada nativa necessária/);
 assert.match(html,/OAuth e análise do app/);
 assert.match(html,/Aprovação de parceiro/);
 assert.match(html,/Conexão indisponível/);
 assert.doesNotMatch(html,/<button[^>]*(?:conectar|connect)/i);
 assert.doesNotMatch(html,/href=/i);
});

test('escapes provider-controlled text before inserting it into markup',()=>{
 const malicious={
  listProviders:()=>[{
   id:'<img src=x onerror=alert(1)>',name:'<script>alert(1)</script>',
   deviceFamily:'cross_platform',readiness:'unknown',
   nextRequirement:'<svg onload=alert(1)>'
  }]
 };
 const html=view.renderProviderCards(malicious);
 assert.doesNotMatch(html,/<script>|<img|<svg/i);
 assert.match(html,/&lt;script&gt;/);
 assert.match(html,/&lt;img/);
});

test('handles unavailable catalogs and empty provider lists',()=>{
 assert.match(view.renderProviderCards(null),/Não foi possível carregar/);
 assert.match(view.renderProviderCards({listProviders:()=>[]}),/Nenhum provedor/);
});

test('renders into a supplied host without requiring browser globals',()=>{
 const host={innerHTML:''};
 assert.equal(view.renderInto(host,catalog),true);
 assert.match(host.innerHTML,/Apple Saúde/);
 assert.equal(view.renderInto(null,catalog),false);
 assert.equal(globalThis.NexfitIntegrationHubView,view);
});
