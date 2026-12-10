'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const catalog=require('../../src/integrations/provider-catalog.js');

test('lists the planned health and activity providers in stable product order',()=>{
 assert.deepEqual(catalog.listProviders().map(item=>item.id),[
  'apple_health','strava','zepp','garmin','health_connect'
 ]);
});

test('does not advertise any provider as connected or connectable before implementation',()=>{
 for(const provider of catalog.listProviders()){
  assert.equal(provider.implemented,false);
  assert.equal(provider.connectable,false);
  assert.equal(catalog.isProviderConnectable(provider.id),false);
 }
});

test('documents a truthful technical readiness gate for each provider',()=>{
 const expected={
  apple_health:'native_host_required',
  strava:'oauth_backend_and_app_review_required',
  zepp:'partner_approval_required',
  garmin:'partner_access_confirmation_required',
  health_connect:'android_native_host_required'
 };
 for(const [id,readiness] of Object.entries(expected)){
  assert.equal(catalog.getProvider(id).readiness,readiness);
  assert.ok(catalog.getProvider(id).nextRequirement.length>20);
 }
});

test('returns defensive copies and does not expose mutable catalog state',()=>{
 const copy=catalog.getProvider('strava');
 copy.name='Changed';
 copy.connectable=true;
 assert.equal(catalog.getProvider('strava').name,'Strava');
 assert.equal(catalog.isProviderConnectable('strava'),false);
 assert.equal(catalog.getProvider('unknown'),null);
 assert.equal(catalog.isProviderConnectable('unknown'),false);
 assert.equal(Object.isFrozen(catalog),true);
 assert.equal(globalThis.NexfitIntegrationProviderCatalog,catalog);
});


test('listProviders returns isolated copies without exposing frozen catalog entries',()=>{
 const providers=catalog.listProviders();
 providers[0].name='Changed';
 providers[0].implemented=true;
 providers[0].connectable=true;
 providers.pop();
 const fresh=catalog.listProviders();
 assert.equal(fresh.length,5);
 assert.equal(fresh[0].name,'Apple Saúde');
 assert.equal(fresh[0].implemented,false);
 assert.equal(fresh[0].connectable,false);
 assert.equal(catalog.isProviderConnectable('apple_health'),false);
 assert.equal(Object.isFrozen(catalog.PROVIDERS[0]),true);
});
