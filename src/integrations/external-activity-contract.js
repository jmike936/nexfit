/* NEXFIT | Canonical contract for activities imported from external providers. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.NexfitExternalActivityContract=api;
})(typeof globalThis!=='undefined'?globalThis:null,function(){
 'use strict';

 const PROVIDERS=Object.freeze(['apple_health','strava','zepp','garmin','health_connect']);
 const ACTIVITY_TYPES=Object.freeze(['run','ride','walk','hike','swim','strength','other']);
 const TYPE_ALIASES=Object.freeze({
  running:'run', run:'run', virtualrun:'run',
  cycling:'ride', ride:'ride', virtualride:'ride', mountainbiking:'ride',
  walking:'walk', walk:'walk',
  hiking:'hike', hike:'hike',
  swimming:'swim', swim:'swim',
  weighttraining:'strength', strengthtraining:'strength', workout:'strength', strength:'strength'
 });

 function finiteNonNegative(value){
  if(value===null||value===undefined)return null;
  if(typeof value==='string'){
   const normalized=value.trim();
   if(!/^[+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized))return null;
   value=Number(normalized);
  }else if(typeof value!=='number')return null;
  return Number.isFinite(value)&&value>=0?value:null;
 }

 function normalizeStartTime(value){
  if(typeof value!=='string')return null;
  const match=value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/);
  if(!match)return null;
  const [,year,month,day,hour,minute,second]=match.map(Number);
  const calendar=new Date(Date.UTC(year,month-1,day,hour,minute,second));
  if(calendar.getUTCFullYear()!==year||calendar.getUTCMonth()!==month-1||calendar.getUTCDate()!==day||calendar.getUTCHours()!==hour||calendar.getUTCMinutes()!==minute||calendar.getUTCSeconds()!==second)return null;
  const timestamp=Date.parse(value);
  return Number.isFinite(timestamp)?new Date(timestamp).toISOString():null;
 }

 function normalizeActivity(input){
  if(!input||typeof input!=='object'||Array.isArray(input))return {ok:false,reason:'invalid_input'};
  // Identifiers are untrusted provider input: never coerce objects, arrays or booleans.
  if(typeof input.provider!=='string')return {ok:false,reason:'unsupported_provider'};
  const provider=input.provider.trim().toLowerCase();
  if(!PROVIDERS.includes(provider))return {ok:false,reason:'unsupported_provider'};
  const rawExternalId=input.externalId;
  if(typeof rawExternalId!=='string'&&!(typeof rawExternalId==='number'&&Number.isSafeInteger(rawExternalId)&&rawExternalId>=0))return {ok:false,reason:'invalid_external_id'};
  const externalId=String(rawExternalId).trim();
  if(!externalId)return {ok:false,reason:'missing_external_id'};
  let providerActivityKey;
  try{providerActivityKey=provider+':'+encodeURIComponent(externalId)}catch{return {ok:false,reason:'invalid_external_id'}}
  const startedAt=normalizeStartTime(input.startedAt);
  if(!startedAt)return {ok:false,reason:'invalid_started_at'};
  const rawType=(typeof input.activityType==='string'?input.activityType:'other').trim().toLowerCase().replace(/[\s_-]/g,'');
  const activityType=Object.prototype.hasOwnProperty.call(TYPE_ALIASES,rawType)?TYPE_ALIASES[rawType]:'other';
  const durationSeconds=finiteNonNegative(input.durationSeconds);
  const distanceMeters=finiteNonNegative(input.distanceMeters);
  const caloriesKcal=finiteNonNegative(input.caloriesKcal);
  const elevationGainMeters=finiteNonNegative(input.elevationGainMeters);
  return {ok:true,activity:Object.freeze({
   provider,
   externalId,
   providerActivityKey,
   activityType,
   startedAt,
   durationSeconds,
   distanceMeters,
   caloriesKcal,
   elevationGainMeters,
   importedAt:normalizeStartTime(input.importedAt)||null,
   sourceTimezone:typeof input.sourceTimezone==='string'&&input.sourceTimezone.trim()?input.sourceTimezone.trim():null,
   // External records are private until a separate, explicit publication action.
   visibility:'private',
   published:false
  })};
 }

 function deduplicateByProviderKey(records){
  const seen=new Set(),unique=[],duplicates=[];
  for(const record of Array.isArray(records)?records:[]){
   const key=record&&typeof record.providerActivityKey==='string'?record.providerActivityKey:'';
   if(!key){unique.push(record);continue;}
   if(seen.has(key)){duplicates.push(record);continue;}
   seen.add(key);unique.push(record);
  }
  return {unique,duplicates};
 }

 function buildCrossProviderReviewFingerprint(record){
  if(!record||!ACTIVITY_TYPES.includes(record.activityType))return null;
  const normalizedStart=normalizeStartTime(record.startedAt);
  if(!normalizedStart)return null;
  const start=Date.parse(normalizedStart);
  if(!Number.isFinite(start))return null;
  const duration=finiteNonNegative(record.durationSeconds);
  const distance=finiteNonNegative(record.distanceMeters);
  if(duration===null)return null;
  // This fingerprint is a review hint only. It must never auto-merge or delete records.
  return [
   record.activityType,
   Math.round(start/60000),
   Math.round(duration/60),
   distance===null?'unknown-distance':Math.round(distance/100)
  ].join('|');
 }

 function findCrossProviderReviewCandidates(records){
  const items=Array.isArray(records)?records:[];
  const candidates=[];
  for(let i=0;i<items.length;i++){
   const left=items[i];
   if(!left||!PROVIDERS.includes(left.provider)||!ACTIVITY_TYPES.includes(left.activityType))continue;
   const normalizedLeftStart=normalizeStartTime(left.startedAt);
   if(!normalizedLeftStart)continue;
   const leftStart=Date.parse(normalizedLeftStart);
   const leftDuration=finiteNonNegative(left.durationSeconds);
   const leftDistance=finiteNonNegative(left.distanceMeters);
   if(!Number.isFinite(leftStart)||leftDuration===null)continue;
   for(let j=i+1;j<items.length;j++){
    const right=items[j];
    if(!right||!PROVIDERS.includes(right.provider)||right.provider===left.provider||right.activityType!==left.activityType)continue;
    const normalizedRightStart=normalizeStartTime(right.startedAt);
    if(!normalizedRightStart)continue;
    const rightStart=Date.parse(normalizedRightStart);
    const rightDuration=finiteNonNegative(right.durationSeconds);
    const rightDistance=finiteNonNegative(right.distanceMeters);
    if(!Number.isFinite(rightStart)||rightDuration===null)continue;
    if(Math.abs(leftStart-rightStart)>90000||Math.abs(leftDuration-rightDuration)>120)continue;
    if(leftDistance!==null&&rightDistance!==null&&Math.abs(leftDistance-rightDistance)>150)continue;
    const fingerprint=[left.activityType,Math.min(leftStart,rightStart),Math.max(leftStart,rightStart)].join('|');
    candidates.push({fingerprint,records:[left,right],requiresAthleteReview:true});
   }
  }
  return candidates;
 }

 return Object.freeze({
  PROVIDERS,ACTIVITY_TYPES,normalizeActivity,deduplicateByProviderKey,
  buildCrossProviderReviewFingerprint,findCrossProviderReviewCandidates
 });
});
