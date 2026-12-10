'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../../src/community/community-prototype.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8');

test('community and integrations remain explicitly local-only prototypes', () => {
  assert.match(source, /EXEMPLO ILUSTRATIVO/);
  assert.match(source, /Apoio demonstrativo/);
  assert.match(html, /Prévia de interface — sem publicação real/);
  assert.match(html, /Nenhuma integração ativa nesta versão/);
  assert.match(html, /PRÉVIA LOCAL · NÃO PUBLICADA/);
});

test('prototype has no network, persistence, or Supabase write path', () => {
  assert.doesNotMatch(source, /\bfetch\s*\(|\bXMLHttpRequest\b|localStorage|sessionStorage|indexedDB|supabase/i);
  assert.doesNotMatch(source, /navigator\.share|\.insert\s*\(|\.upsert\s*\(|\.update\s*\(/);
});

test('prototype renders provider data from the canonical readiness catalog', () => {
  assert.match(source, /NexfitIntegrationProviderCatalog/);
  assert.match(source, /catalog\.listProviders\(\)/);
  assert.match(source, /disabled\.disabled=true/);
});

test('community preview renders user-entered text as text, not markup', () => {
  assert.match(source, /output\.textContent=value/);
  assert.match(source, /celebrate\.setAttribute\('aria-pressed'/);
  assert.match(source, /communityClearPreview/);
  assert.match(source, /Suas conexões aparecerão aqui/);
});

test('community is a first-class primary destination with its own terminology', () => {
  assert.match(html, /data-page="communityPage" aria-label="Comunidade"/);
  assert.match(html, /data-community-tab="wall"[^>]*>Mural/);
  assert.match(html, /data-community-tab="connections"[^>]*>Conexões/);
  assert.doesNotMatch(html, /Comunidade · Prévia/);
  assert.match(html, /navTarget=target==='integrationsPage'\?'profile':target/);
  assert.match(source, /Celebrar/);
  assert.doesNotMatch(html, />Feed</);
  assert.doesNotMatch(html, />Seguindo</);
});


test('community tabs expose the matching view and keep the local composer out of connections', () => {
  assert.match(html, /communityWallTab[^>]*aria-controls="communityFeed"/);
  assert.match(html, /communityConnectionsTab[^>]*aria-controls="communityFeed"/);
  assert.match(source, /if\(composer\)composer\.hidden=connections/);
  assert.match(source, /if\(feedHeading\)feedHeading\.hidden=connections/);
  assert.match(source, /ArrowRight','ArrowLeft','Home','End/);
  assert.match(source, /input\.addEventListener\('input'/);
  assert.match(html, /Prepare uma mensagem/);
  assert.match(html, /Visualizar mensagem/);
});


test('integration cards distinguish connection state, platform and next technical step', () => {
  assert.match(source, /platformLabel=\{ios:'iOS',android:'Android',cross_platform:'Multiplataforma'\}/);
  assert.match(source, /'Não conectada'/);
  assert.match(source, /'Etapa necessária'/);
  assert.match(source, /'Conectar \(indisponível\)'/);
  assert.match(source, /disabled\.setAttribute\('aria-label'/);
  assert.match(html, /Não há sincronização em segundo plano/);
  assert.match(html, /integration-provider-badges/);
});



test('community preview avoids unsafe HTML insertion sinks', () => {
  assert.doesNotMatch(source, /\binnerHTML\b|\bouterHTML\b|insertAdjacentHTML|document\.write\s*\(/i);
  assert.match(source, /node\.textContent=text/);
  assert.match(source, /output\.textContent=value/);
});

test('illustrative community card uses fixed sample copy and no activity-object serialization', () => {
  assert.match(source, /Atleta demonstrativo/);
  assert.match(source, /Treino de força/);
  assert.match(source, /45 min · duração ilustrativa/);
  assert.doesNotMatch(source, /JSON\.stringify|Object\.assign\([^)]*activity|\.activity\b/);
});

test('community composer stays bounded and explicitly non-publishing', () => {
  const communityStart = html.indexOf('id="communityPage"');
  const integrationsStart = html.indexOf('id="integrationsPage"');
  assert.ok(communityStart >= 0 && integrationsStart > communityStart);
  const communityMarkup = html.slice(communityStart, integrationsStart);
  assert.match(communityMarkup, /maxlength="500"/);
  assert.match(communityMarkup, /não será publicada nem enviada/);
  assert.match(communityMarkup, /PRÉVIA LOCAL · NÃO PUBLICADA/);
});


test('community preview never reads sensitive athlete or location fields', () => {
  const sensitiveField = /(?:\.|\[['"])(?:weight|bodyMeasurements|measurements|sleep|heartRate|heart_rate|hrv|spo2|oxygenSaturation|gps|latitude|longitude|coordinates|privateNotes|medicalNotes|bloodPressure)(?:\b|['"]\])/i;
  assert.doesNotMatch(source, sensitiveField);
  assert.doesNotMatch(source, /(?:activity|workout|session)\s*\[\s*['"][^'"]+['"]\s*\]/i);
});


test('community composer preview is local, dismissible, and never submits a post', () => {
  assert.match(source, /form\.addEventListener\('submit',event=>\{\s*event\.preventDefault\(\)/);
  assert.match(source, /const value=input\.value\.trim\(\)/);
  assert.match(source, /if\(!value\)\{preview\.hidden=true;input\.focus\(\);return;\}/);
  assert.match(source, /output\.textContent=value;\s*preview\.hidden=false/);
  assert.match(source, /input\.addEventListener\('input',\(\)=>\{if\(!preview\.hidden\)preview\.hidden=true;\}\)/);
  assert.match(source, /input\.value='';output\.textContent='';preview\.hidden=true;input\.focus\(\)/);
  assert.doesNotMatch(source, /form\.submit\s*\(|community.*\.insert\s*\(/i);
});


test('community tabs and panel preserve accessible tab semantics', () => {
  const communityStart = html.indexOf('id="communityPage"');
  const integrationsStart = html.indexOf('id="integrationsPage"');
  assert.ok(communityStart >= 0 && integrationsStart > communityStart);
  const markup = html.slice(communityStart, integrationsStart);
  assert.match(markup, /role="tablist"[^>]*aria-label="Seções da comunidade"/);
  assert.match(markup, /id="communityWallTab"[^>]*role="tab"[^>]*aria-controls="communityFeed"[^>]*aria-selected="true"[^>]*tabindex="0"/);
  assert.match(markup, /id="communityConnectionsTab"[^>]*role="tab"[^>]*aria-controls="communityFeed"[^>]*aria-selected="false"[^>]*tabindex="-1"/);
  assert.match(markup, /id="communityFeed" role="tabpanel" aria-labelledby="communityWallTab" aria-live="polite"/);
  assert.match(source, /item\.setAttribute\('aria-selected',String\(selected\)\)/);
  assert.match(source, /item\.tabIndex=selected\?0:-1/);
  assert.match(source, /tabs\[next\]\?\.focus\(\)/);
});


test('community prototype cannot gain alternate network or browser persistence channels', () => {
  assert.doesNotMatch(source, /\bWebSocket\b|\bEventSource\b|navigator\.sendBeacon|\bfetch\s*\(|\bXMLHttpRequest\b/i);
  assert.doesNotMatch(source, /document\.cookie|\bcaches\.open\s*\(|\bCacheStorage\b|serviceWorker\.register|\bBroadcastChannel\b/i);
  assert.doesNotMatch(source, /\bpostMessage\s*\(/i);
});
