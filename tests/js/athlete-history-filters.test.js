'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const filters=require('../../src/workouts/athlete-history-filters.js');
const now=new Date(2026,11,7,12);
const rows=[
 {id:'a',sport:'Musculação',date:'2026-12-07',notes:'Treino A · Peito'},
 {id:'b',sport:'Corrida',date:'2026-11-20',notes:'Intervalado'},
 {id:'c',sport:'Musculação',date:'2026-09-01',notes:'Treino B · Costas'},
 {id:'d',sport:'Natação',date:'2025-12-01',notes:'Técnica'},
 {id:'e',sport:'Musculação',date:'data-inválida',notes:'Registro legado'}
];
test('filters history by activity category without mutating source',()=>{
 const result=filters.filterAthleteHistory(rows,{sport:'Musculação',now});
 assert.deepEqual(result.map(x=>x.id),['a','c','e']);
 assert.equal(rows.length,5);
});
test('filters by rolling period and excludes future or invalid dates',()=>{
 assert.deepEqual(filters.filterAthleteHistory(rows,{period:'30',now}).map(x=>x.id),['a','b']);
 assert.deepEqual(filters.filterAthleteHistory(rows,{period:'365',now}).map(x=>x.id),['a','b','c']);
});
test('search is case- and accent-insensitive across category and notes',()=>{
 assert.deepEqual(filters.filterAthleteHistory(rows,{query:'PEITO',now}).map(x=>x.id),['a']);
 assert.deepEqual(filters.filterAthleteHistory(rows,{query:'corrida',now}).map(x=>x.id),['b']);
});
test('combines search, category and period filters',()=>{
 assert.deepEqual(filters.filterAthleteHistory(rows,{query:'treino',sport:'Musculação',period:'30',now}),[]);
 assert.deepEqual(filters.filterAthleteHistory(rows,{query:'peito',sport:'Musculação',period:'30',now}).map(x=>x.id),['a']);
});
test('missing input safely returns an empty list',()=>{
 assert.deepEqual(filters.filterAthleteHistory(null),[]);
});
