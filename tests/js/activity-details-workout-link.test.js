'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');

test('activity details link completed strength activities to the detailed workout history',()=>{
 assert.match(html,/data-view-workout="'\+esc\(a\.id\)\+'"/);
 assert.match(html,/Ver exercícios e séries/);
 assert.match(html,/toLocaleLowerCase\('pt-BR'\)==='musculação'/);
 assert.match(html,/modal\.querySelector\('\[data-view-workout\]'\)\?\.addEventListener\('click',\(\)=>modal\.classList\.remove\('show'\)\)/);
});
