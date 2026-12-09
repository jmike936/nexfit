'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../../src/community/community-prototype.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8');

test('community and integrations remain explicitly local-only prototypes', () => {
  assert.match(source, /EXEMPLO ILUSTRATIVO/);
  assert.match(source, /Interação de demonstração/);
  assert.match(html, /Prévia de interface — sem publicação real/);
  assert.match(html, /Conexões ainda não disponíveis/);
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
  assert.match(source, /kudos\.setAttribute\('aria-pressed'/);
  assert.match(source, /communityClearPreview/);
  assert.match(source, /Nenhum perfil seguido nesta prévia/);
});
