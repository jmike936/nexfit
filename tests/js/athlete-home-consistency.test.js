'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const view=require('../../src/goals/athlete-home-consistency.js');

const engine={buildWeeklyConsistency:({goal})=>({eligible:true,target:goal.targetValue,currentWeekCount:2,currentWeekPercent:67,streakWeeks:3})};

test('renders the athlete weekly goal with progress and streak',()=>{
 const html=view.buildAthleteHomeConsistency({
  goals:[{id:'g1',type:'objective',targetPeriod:'week',targetValue:3,targetUnit:'treinos',modality:'Musculação',objective:'Treinar musculação',createdAt:'2026-11-01'}],
  activities:[],engine,asOfDate:'2026-12-07'
 });
 assert.match(html,/CONSISTÊNCIA DA SEMANA/);
 assert.match(html,/Treinar musculação/);
 assert.match(html,/2 de 3 musculação/);
 assert.match(html,/3 semanas seguidas/);
 assert.match(html,/aria-valuenow="67"/);
});

test('does not select non-weekly, completed, or non-session goals',()=>{
 const html=view.buildAthleteHomeConsistency({goals:[
  {type:'objective',targetPeriod:'month',targetValue:8,targetUnit:'treinos'},
  {type:'objective',targetPeriod:'week',targetValue:3,targetUnit:'kg',modality:'Musculação'},
  {type:'objective',targetPeriod:'week',targetValue:3,targetUnit:'treinos',completedAt:'2026-12-01'}
 ],engine});
 assert.match(html,/Crie sua meta/);
 assert.match(html,/por dia, semana ou mês/);
 assert.doesNotMatch(html,/Crie sua meta semanal/);
});

test('offers a generic path to create a goal when none exists',()=>{
 const html=view.buildAthleteHomeConsistency({goals:[],engine});
 assert.match(html,/Definir meta/);
 assert.match(html,/openProfileSection/);
});

test('fails closed when the consistency engine is unavailable or rejects the goal',()=>{
 assert.equal(view.buildAthleteHomeConsistency({goals:[]}), '');
 assert.equal(view.buildAthleteHomeConsistency({goals:[{type:'objective',targetPeriod:'week',targetValue:2,targetUnit:'treinos'}],engine:{buildWeeklyConsistency:()=>({eligible:false})}}),'');
});

test('escapes athlete-controlled goal labels and modality',()=>{
 const html=view.buildAthleteHomeConsistency({
  goals:[{type:'objective',targetPeriod:'week',targetValue:2,targetUnit:'treinos',modality:'<img src=x>',objective:'<script>alert(1)</script>'}],
  engine
 });
 assert.doesNotMatch(html,/<script>|<img/);
 assert.match(html,/&lt;script&gt;/);
});
