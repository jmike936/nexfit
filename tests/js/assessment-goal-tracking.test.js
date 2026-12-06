'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const tracking=require('../../src/goals/assessment-goal-tracking.js');
const catalog=require('../../src/measurements/athlete-measurement-catalog.js');
const snapshot=(rows)=>({assessments:rows.map((row,index)=>({id:String(index),measured_at:row.date})),measurements:rows.flatMap((row,index)=>[{assessment_id:String(index),metric_key:row.key||'body_mass',value:row.value,unit:row.unit||'kg'}])});

test('tracks weight-loss objective as a reduction from first to latest assessment',()=>{
 const result=tracking.calculate({type:'objective',objective:'Perder peso',targetValue:5,targetUnit:'kg'},snapshot([{date:'2026-01-01',value:90},{date:'2026-02-01',value:87.5}]),catalog);
 assert.equal(result.metricKey,'body_mass');assert.equal(result.change,2.5);assert.equal(result.percent,50);assert.equal(result.complete,false);assert.match(result.currentText,/2,5 kg de redução/);
});
test('marks a weight-loss goal complete only after reaching the requested change',()=>{
 const result=tracking.calculate({type:'objective',objective:'Perder peso',targetValue:5,targetUnit:'kg'},snapshot([{date:'2026-01-01',value:90},{date:'2026-02-01',value:84.8}]),catalog);
 assert.equal(result.percent,100);assert.equal(result.complete,true);
});
test('tracks body-fat percentage in percentage points, not relative percent',()=>{
 const result=tracking.calculate({type:'objective',objective:'Reduzir percentual de gordura',targetValue:4,targetUnit:'%'},snapshot([{date:'2026-01-01',key:'body_fat_percent',value:24,unit:'%'},{date:'2026-02-01',key:'body_fat_percent',value:21,unit:'%'}]),catalog);
 assert.equal(result.metricKey,'body_fat_percent');assert.equal(result.change,3);assert.equal(result.percent,75);
});
test('uses an exact catalog metric label for supported custom circumference goals',()=>{
 const result=tracking.calculate({type:'objective',objective:'Reduzir medida corporal',metric:'Cintura',targetValue:6,targetUnit:'cm'},snapshot([{date:'2026-01-01',key:'waist',value:92,unit:'cm'},{date:'2026-02-01',key:'waist',value:89,unit:'cm'}]),catalog);
 assert.equal(result.metricKey,'waist');assert.equal(result.change,3);assert.equal(result.percent,50);
});
test('does not infer progress without a matching metric or compatible unit',()=>{
 assert.equal(tracking.calculate({type:'objective',objective:'Perder peso',targetValue:5,targetUnit:'cm'},snapshot([{date:'2026-01-01',value:90}]),catalog),null);
 assert.equal(tracking.calculate({type:'objective',objective:'Ganhar massa muscular',targetValue:3,targetUnit:'kg'},snapshot([{date:'2026-01-01',value:90}]),catalog),null);
 assert.equal(tracking.calculate({type:'objective',objective:'Melhorar saúde e qualidade de vida',metric:'Cintura',targetValue:6,targetUnit:'cm'},snapshot([{date:'2026-01-01',key:'waist',value:92,unit:'cm'}]),catalog),null);
 assert.equal(tracking.calculate({type:'objective',objective:'Perder peso',targetValue:5,targetUnit:'kg'},null,catalog),null);
});
