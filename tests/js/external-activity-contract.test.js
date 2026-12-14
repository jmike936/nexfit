'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const contract=require('../../src/integrations/external-activity-contract.js');

const valid={
 provider:'strava',externalId:'activity/123',
 activityType:'Virtual Ride',startedAt:'2026-12-08T10:15:30-03:00',
 durationSeconds:'3600',distanceMeters:25000,caloriesKcal:520,
 elevationGainMeters:180,importedAt:'2026-12-08T14:00:00Z',
 sourceTimezone:'America/Fortaleza'
};

test('normalizes a provider activity into canonical units and UTC without changing source identity',()=>{
 const result=contract.normalizeActivity(valid);
 assert.equal(result.ok,true);
 assert.deepEqual(result.activity,{
  provider:'strava',externalId:'activity/123',providerActivityKey:'strava:activity%2F123',
  activityType:'ride',startedAt:'2026-12-08T13:15:30.000Z',
  durationSeconds:3600,distanceMeters:25000,caloriesKcal:520,
  elevationGainMeters:180,importedAt:'2026-12-08T14:00:00.000Z',
  sourceTimezone:'America/Fortaleza',visibility:'private',published:false
 });
});

test('rejects unsupported providers, missing external IDs and timestamps without explicit timezone',()=>{
 assert.equal(contract.normalizeActivity({...valid,provider:'random'}).reason,'unsupported_provider');
 assert.equal(contract.normalizeActivity({...valid,externalId:' '}).reason,'missing_external_id');
 assert.equal(contract.normalizeActivity({...valid,startedAt:'2026-12-08T10:15:30'}).reason,'invalid_started_at');
 assert.equal(contract.normalizeActivity({...valid,startedAt:'2026-02-31T10:15:30Z'}).reason,'invalid_started_at');
 assert.equal(contract.normalizeActivity(null).reason,'invalid_input');
});

test('normalizes unknown activity types to other and invalid optional metrics to null',()=>{
 const result=contract.normalizeActivity({...valid,activityType:'paragliding',distanceMeters:-3,caloriesKcal:'NaN'});
 assert.equal(result.ok,true);
 assert.equal(result.activity.activityType,'other');
 assert.equal(result.activity.distanceMeters,null);
 assert.equal(result.activity.caloriesKcal,null);
});

test('deduplicates only identical provider keys and preserves records from different providers',()=>{
 const a={providerActivityKey:'strava:123',provider:'strava'};
 const duplicate={providerActivityKey:'strava:123',provider:'strava',extra:'second copy'};
 const b={providerActivityKey:'apple_health:123',provider:'apple_health'};
 const result=contract.deduplicateByProviderKey([a,duplicate,b]);
 assert.deepEqual(result.unique,[a,b]);
 assert.deepEqual(result.duplicates,[duplicate]);
 assert.equal(contract.deduplicateByProviderKey(null).unique.length,0);
});

test('cross-provider similarity is only a review candidate and never auto-merges records',()=>{
 const records=[
  {provider:'strava',activityType:'run',startedAt:'2026-12-08T10:00:10Z',durationSeconds:1800,distanceMeters:5000},
  {provider:'apple_health',activityType:'run',startedAt:'2026-12-08T10:00:40Z',durationSeconds:1810,distanceMeters:5040}
 ];
 const candidates=contract.findCrossProviderReviewCandidates(records);
 assert.equal(candidates.length,1);
 assert.equal(candidates[0].requiresAthleteReview,true);
 assert.equal(candidates[0].records.length,2);
 assert.equal(contract.findCrossProviderReviewCandidates(records).length,1);
 const sameProvider=records.map(record=>({...record,provider:'strava'}));
 assert.equal(contract.findCrossProviderReviewCandidates(sameProvider).length,0);
});

test('does not suggest cross-provider matches when key activity facts are missing',()=>{
 assert.equal(contract.buildCrossProviderReviewFingerprint({activityType:'run',startedAt:'2026-12-08T10:00:00Z'}),null);
 assert.deepEqual(contract.findCrossProviderReviewCandidates([]),[]);
});

test('exposes a frozen CommonJS and browser-global API with fixed provider/type lists',()=>{
 assert.equal(globalThis.NexfitExternalActivityContract,contract);
 assert.equal(Object.isFrozen(contract),true);
 assert.deepEqual(contract.PROVIDERS,['apple_health','strava','zepp','garmin','health_connect']);
 assert.ok(contract.ACTIVITY_TYPES.includes('strength'));
});

test('ignores caller-supplied visibility and excludes sensitive or unapproved source fields',()=>{
 const result=contract.normalizeActivity({
  ...valid,
  visibility:'public',
  published:true,
  athleteId:'another-athlete',
  email:'athlete@example.invalid',
  route:{coordinates:[[0,0],[1,1]]},
  gpsTrack:'precise-route',
  heartRateSamples:[120,130,140],
  hrv:42,
  spo2:98,
  sleepMinutes:480,
  weightKg:80,
  bodyMeasurements:{waist:80},
  privateNotes:'do not publish',
  setLogs:[{loadKg:100,repetitions:5}],
  trainingProgram:{name:'private plan'}
 });
 assert.equal(result.ok,true);
 assert.equal(result.activity.visibility,'private');
 assert.equal(result.activity.published,false);
 assert.deepEqual(Object.keys(result.activity),[
  'provider','externalId','providerActivityKey','activityType','startedAt',
  'durationSeconds','distanceMeters','caloriesKcal','elevationGainMeters',
  'importedAt','sourceTimezone','visibility','published'
 ]);
 assert.equal('route' in result.activity,false);
 assert.equal('gpsTrack' in result.activity,false);
 assert.equal('heartRateSamples' in result.activity,false);
 assert.equal('weightKg' in result.activity,false);
 assert.equal('privateNotes' in result.activity,false);
 assert.equal('setLogs' in result.activity,false);
 assert.equal('trainingProgram' in result.activity,false);
});

test('rejects booleans, blank strings and non-decimal strings as optional metrics',()=>{
 const result=contract.normalizeActivity({
  ...valid,
  durationSeconds:true,
  distanceMeters:'   ',
  caloriesKcal:'0x20',
  elevationGainMeters:'Infinity'
 });
 assert.equal(result.ok,true);
 assert.equal(result.activity.durationSeconds,null);
 assert.equal(result.activity.distanceMeters,null);
 assert.equal(result.activity.caloriesKcal,null);
 assert.equal(result.activity.elevationGainMeters,null);
});

test('accepts finite non-negative numeric values and decimal numeric strings',()=>{
 const result=contract.normalizeActivity({
  ...valid,
  durationSeconds:0,
  distanceMeters:' 1250.5 ',
  caloriesKcal:'5e2',
  elevationGainMeters:12.25
 });
 assert.equal(result.ok,true);
 assert.equal(result.activity.durationSeconds,0);
 assert.equal(result.activity.distanceMeters,1250.5);
 assert.equal(result.activity.caloriesKcal,500);
 assert.equal(result.activity.elevationGainMeters,12.25);
});


test('rejects coercible objects, arrays, binary strings and overflowing numeric strings',()=>{
 const result=contract.normalizeActivity({
  ...valid,
  durationSeconds:[1],
  distanceMeters:{valueOf:()=>2},
  caloriesKcal:'0b1010',
  elevationGainMeters:'1e999'
 });
 assert.equal(result.ok,true);
 assert.equal(result.activity.durationSeconds,null);
 assert.equal(result.activity.distanceMeters,null);
 assert.equal(result.activity.caloriesKcal,null);
 assert.equal(result.activity.elevationGainMeters,null);
});

test('accepts decimal boundary forms but rejects negative and locale-formatted metrics',()=>{
 const accepted=contract.normalizeActivity({
  ...valid,
  durationSeconds:'+1.',
  distanceMeters:'.5',
  caloriesKcal:'1e+2',
  elevationGainMeters:Number.MAX_VALUE
 });
 assert.equal(accepted.ok,true);
 assert.equal(accepted.activity.durationSeconds,1);
 assert.equal(accepted.activity.distanceMeters,0.5);
 assert.equal(accepted.activity.caloriesKcal,100);
 assert.equal(accepted.activity.elevationGainMeters,Number.MAX_VALUE);
 const rejected=contract.normalizeActivity({
  ...valid,
  durationSeconds:'-0.1',
  distanceMeters:'1,5',
  caloriesKcal:-1,
  elevationGainMeters:Infinity
 });
 assert.equal(rejected.ok,true);
 assert.equal(rejected.activity.durationSeconds,null);
 assert.equal(rejected.activity.distanceMeters,null);
 assert.equal(rejected.activity.caloriesKcal,null);
 assert.equal(rejected.activity.elevationGainMeters,null);
});


test('applies inclusive cross-provider review thresholds without automatic reconciliation',()=>{
 const base={provider:'strava',activityType:'run',startedAt:'2026-12-08T10:00:00Z',durationSeconds:1800,distanceMeters:5000};
 const atThreshold={...base,provider:'apple_health',startedAt:'2026-12-08T10:01:30Z',durationSeconds:1920,distanceMeters:5150};
 const candidates=contract.findCrossProviderReviewCandidates([base,atThreshold]);
 assert.equal(candidates.length,1);
 assert.equal(candidates[0].requiresAthleteReview,true);
 assert.deepEqual(candidates[0].records,[base,atThreshold]);
 for(const outside of [
  {...atThreshold,startedAt:'2026-12-08T10:01:31Z'},
  {...atThreshold,startedAt:'2026-12-08T10:00:00Z',durationSeconds:1921},
  {...atThreshold,startedAt:'2026-12-08T10:00:00Z',durationSeconds:1800,distanceMeters:5151}
 ]){
  assert.equal(contract.findCrossProviderReviewCandidates([base,outside]).length,0);
 }
});

test('allows review comparison when one provider omits distance but never invents a distance match',()=>{
 const left={provider:'strava',activityType:'ride',startedAt:'2026-12-08T10:00:00Z',durationSeconds:3600,distanceMeters:null};
 const right={provider:'garmin',activityType:'ride',startedAt:'2026-12-08T10:00:30Z',durationSeconds:3650,distanceMeters:42000};
 const candidates=contract.findCrossProviderReviewCandidates([left,right]);
 assert.equal(candidates.length,1);
 assert.equal(candidates[0].requiresAthleteReview,true);
 assert.equal(candidates[0].records[0].distanceMeters,null);
});

test('cross-provider review rejects unknown providers, unsupported activity types and invalid calendar timestamps',()=>{
 const validLeft={provider:'strava',activityType:'run',startedAt:'2026-12-08T10:00:00Z',durationSeconds:1800,distanceMeters:5000};
 const validRight={...validLeft,provider:'garmin',startedAt:'2026-12-08T10:00:30Z'};
 assert.equal(contract.findCrossProviderReviewCandidates([
  validLeft,{...validRight,provider:'unlisted_provider'}
 ]).length,0);
 assert.equal(contract.findCrossProviderReviewCandidates([
  validLeft,{...validRight,activityType:'unknown_type'}
 ]).length,0);
 assert.equal(contract.findCrossProviderReviewCandidates([
  validLeft,{...validRight,startedAt:'2026-02-31T10:00:30Z'}
 ]).length,0);
 assert.equal(contract.findCrossProviderReviewCandidates([
  {...validLeft,startedAt:'not-a-date'},validRight
 ]).length,0);
});

test('cross-provider fingerprint requires a canonical supported activity and valid calendar timestamp',()=>{
 assert.equal(contract.buildCrossProviderReviewFingerprint({
  activityType:'unknown_type',startedAt:'2026-12-08T10:00:00Z',durationSeconds:1800
 }),null);
 assert.equal(contract.buildCrossProviderReviewFingerprint({
  activityType:'run',startedAt:'2026-02-31T10:00:00Z',durationSeconds:1800
 }),null);
 assert.equal(contract.buildCrossProviderReviewFingerprint({
  activityType:'run',startedAt:'2026-12-08T10:00:00Z',durationSeconds:1800
 }),'run|29945400|30|unknown-distance');
});

test('normalizes equivalent timezone offsets before cross-provider comparison and fingerprinting',()=>{
 const utc={provider:'strava',activityType:'run',startedAt:'2026-12-08T13:00:00Z',durationSeconds:1800,distanceMeters:5000};
 const offset={...utc,provider:'garmin',startedAt:'2026-12-08T10:00:00-03:00'};
 const candidates=contract.findCrossProviderReviewCandidates([utc,offset]);
 assert.equal(candidates.length,1);
 assert.equal(
  contract.buildCrossProviderReviewFingerprint(utc),
  contract.buildCrossProviderReviewFingerprint(offset)
 );
});

test('rejects impossible timezone offsets and leap-second timestamps in review fingerprints',()=>{
 for(const startedAt of [
  '2026-12-08T10:00:00+25:00',
  '2026-12-08T10:00:00+01:60',
  '2026-12-08T10:00:60Z'
 ]){
  assert.equal(contract.buildCrossProviderReviewFingerprint({
   activityType:'run',startedAt,durationSeconds:1800
  }),null);
 }
});

test('rejects coerced provider and external identity values',()=>{
 for(const provider of [null,123,{},['strava'],true]){
  assert.equal(contract.normalizeActivity({...valid,provider}).reason,'unsupported_provider');
 }
 for(const externalId of [null,undefined,{},[],true,false,-1,1.5,Number.MAX_SAFE_INTEGER+1,'\uD800']){
  assert.equal(contract.normalizeActivity({...valid,externalId}).reason,'invalid_external_id');
 }
 assert.equal(contract.normalizeActivity({...valid,externalId:'   '}).reason,'missing_external_id');
});

test('preserves supported textual and safe integer external identities',()=>{
 const textual=contract.normalizeActivity({...valid,externalId:'  activity/456  '});
 assert.equal(textual.ok,true);
 assert.equal(textual.activity.externalId,'activity/456');
 const numeric=contract.normalizeActivity({...valid,externalId:9007199254740991});
 assert.equal(numeric.ok,true);
 assert.equal(numeric.activity.externalId,'9007199254740991');
});


test('does not coerce non-string activity types or invoke caller conversion hooks',()=>{
 const hostile={toString(){throw new Error('must not be called')}};
 for(const activityType of [hostile,[],123,true]){
  const result=contract.normalizeActivity({...valid,activityType});
  assert.equal(result.ok,true);
  assert.equal(result.activity.activityType,'other');
 }
});


test('does not resolve inherited object property names as activity types',()=>{
 for(const activityType of ['constructor','__proto__','toString','hasOwnProperty']){
  const result=contract.normalizeActivity({...valid,activityType});
  assert.equal(result.ok,true);
  assert.equal(result.activity.activityType,'other');
 }
});
