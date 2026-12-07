'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vbt=require('../../src/measurements/vbt-core.js');

test('normalizes repetitions by rep number and preserves unavailable peak values',()=>{
 const rows=vbt.normalizeRepetitions([
  {rep_number:2,mean_velocity_mps:0.91,peak_velocity_mps:null},
  {rep_number:1,mean_velocity_mps:1.12,peak_velocity_mps:1.31}
 ]);
 assert.deepEqual(rows.map(row=>row.rep_number),[1,2]);
 assert.equal(rows[1].peak_velocity_mps,null);
});

test('calculates velocity loss from fastest to slowest repetition',()=>{
 const result=vbt.calculateVelocityLoss([
  {rep_number:1,mean_velocity_mps:1.2,peak_velocity_mps:1.4},
  {rep_number:2,mean_velocity_mps:1.1,peak_velocity_mps:1.3},
  {rep_number:3,mean_velocity_mps:0.9,peak_velocity_mps:1.1},
  {rep_number:4,mean_velocity_mps:1.0,peak_velocity_mps:1.2}
 ]);
 assert.equal(result.available,true);
 assert.equal(result.fastest_velocity_mps,1.2);
 assert.equal(result.slowest_velocity_mps,0.9);
 assert.equal(result.velocity_loss_pct,25);
});

test('does not invent velocity loss when only one repetition is available',()=>{
 const result=vbt.calculateVelocityLoss([{rep_number:1,mean_velocity_mps:1,peak_velocity_mps:1.2}]);
 assert.equal(result.available,false);
 assert.equal(result.reason,'insufficient_repetitions');
 assert.equal(result.velocity_loss_pct,null);
});

test('rejects malformed, duplicated, coerced and physically invalid repetition values',()=>{
 for(const rows of [
  [{rep_number:1,mean_velocity_mps:0,peak_velocity_mps:1}],
  [{rep_number:1,mean_velocity_mps:1.1,peak_velocity_mps:1}],
  [{rep_number:1,mean_velocity_mps:'1.1',peak_velocity_mps:1.2}],
  [{rep_number:1,mean_velocity_mps:1.1,peak_velocity_mps:true}],
  [{rep_number:1,mean_velocity_mps:1.1,peak_velocity_mps:1.2},{rep_number:1,mean_velocity_mps:1,peak_velocity_mps:1.1}],
  [{rep_number:0,mean_velocity_mps:1,peak_velocity_mps:1.2}]
 ])assert.throws(()=>vbt.normalizeRepetitions(rows));
});

test('fits a load-velocity profile using averaged velocity at each load',()=>{
 const profile=vbt.fitLoadVelocityProfile([
  {load_kg:40,mean_velocity_mps:1.2},
  {load_kg:60,mean_velocity_mps:1.0},
  {load_kg:60,mean_velocity_mps:1.0},
  {load_kg:80,mean_velocity_mps:0.8}
 ]);
 assert.equal(profile.available,true);
 assert.equal(profile.load_levels,3);
 assert.equal(profile.slope,-0.01);
 assert.equal(profile.r_squared,1);
 assert.equal(vbt.estimateLoadAtVelocity(profile,1.0),60);
});

test('requires at least three distinct loads and refuses extrapolation',()=>{
 const sparse=vbt.fitLoadVelocityProfile([{load_kg:40,mean_velocity_mps:1.2},{load_kg:60,mean_velocity_mps:1}]);
 assert.equal(sparse.available,false);
 assert.equal(sparse.reason,'insufficient_loads');
 const profile=vbt.fitLoadVelocityProfile([{load_kg:40,mean_velocity_mps:1.2},{load_kg:60,mean_velocity_mps:1},{load_kg:80,mean_velocity_mps:0.8}]);
 assert.equal(vbt.estimateLoadAtVelocity(profile,1.3),null);
 assert.equal(vbt.estimateLoadAtVelocity(profile,0.7),null);
});

test('flags non-decreasing and low-fit profiles instead of presenting them as reliable',()=>{
 const nonDecreasing=vbt.fitLoadVelocityProfile([{load_kg:40,mean_velocity_mps:0.8},{load_kg:60,mean_velocity_mps:0.9},{load_kg:80,mean_velocity_mps:1.0}]);
 assert.equal(nonDecreasing.available,false);
 assert.equal(nonDecreasing.reason,'non_decreasing');
 const noisy=vbt.fitLoadVelocityProfile([{load_kg:40,mean_velocity_mps:1.2},{load_kg:60,mean_velocity_mps:0.7},{load_kg:80,mean_velocity_mps:0.95}]);
 assert.equal(noisy.available,false);
 assert.equal(noisy.reason,'low_fit');
});

test('rejects invalid load-velocity observations without implicit coercion',()=>{
 for(const observations of [
  [{load_kg:0,mean_velocity_mps:1},{load_kg:60,mean_velocity_mps:0.9},{load_kg:80,mean_velocity_mps:0.8}],
  [{load_kg:'40',mean_velocity_mps:1},{load_kg:60,mean_velocity_mps:0.9},{load_kg:80,mean_velocity_mps:0.8}],
  [{load_kg:40,mean_velocity_mps:true},{load_kg:60,mean_velocity_mps:0.9},{load_kg:80,mean_velocity_mps:0.8}]
 ])assert.throws(()=>vbt.fitLoadVelocityProfile(observations));
});
