'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const shell = fs.readFileSync('musculacao.js', 'utf8');
const start = shell.indexOf('async function newVersion()');
const end = shell.indexOf('async function addSubworkout()', start);
const flow = shell.slice(start, end);

test('version copy cleanup is scoped to the newly created pending version', () => {
  assert.ok(start >= 0 && end > start);
  assert.match(flow, /\.eq\('version_id',data\.id\)/);
  assert.match(flow, /\.eq\('version_id',previous\.id\)/);
  assert.match(flow, /\.eq\('version_id',data\.id\)[\s\S]*?\.delete\(\)/);
  assert.doesNotMatch(flow, /\.delete\(\)\.eq\('version_id',previous\.id\)/);
});

test('cleanup stops when it cannot safely enumerate or remove copied records', () => {
  const cleanupStart = flow.indexOf('const cleanupIncompleteVersion=async()=>');
  const cleanupEnd = flow.indexOf('const abortStaleVersion=async()=>', cleanupStart);
  const cleanup = flow.slice(cleanupStart, cleanupEnd);

  assert.ok(cleanupStart >= 0 && cleanupEnd > cleanupStart);
  assert.match(cleanup, /if\(subs\.error\|\|!isSameAccount\(\)\)return false/);
  assert.match(cleanup, /if\(removedExercises\.error\|\|!isSameAccount\(\)\)return false/);
  assert.match(cleanup, /if\(removedSubs\.error\|\|!isSameAccount\(\)\)return false/);
  assert.match(cleanup, /if\(discardedVersion\.error\)/);
  assert.match(cleanup, /return true/);
  assert.ok(cleanup.indexOf('removedExercises') < cleanup.indexOf('removedSubs'));
  assert.ok(cleanup.indexOf('removedSubs') < cleanup.indexOf('discardedVersion'));
});

test('every copy-stage failure attempts cleanup and reports when cleanup also fails', () => {
  assert.match(flow, /if\(oldSubs\.error\)\{const discarded=await cleanupIncompleteVersion\(\)/);
  assert.match(flow, /if\(subErr\)\{const discarded=await cleanupIncompleteVersion\(\)/);
  assert.match(flow, /if\(oldExercises\.error\)\{const discarded=await cleanupIncompleteVersion\(\)/);
  assert.match(flow, /if\(exErr\)\{const discarded=await cleanupIncompleteVersion\(\)/);
  assert.match(flow, /Não foi possível arquivar a cópia incompleta/);
});

test('stale editor detection attempts cleanup only while the same account is active', () => {
  assert.match(flow, /const abortStaleVersion=async\(\)=>\{[\s\S]*?if\(isSameAccount\(\)\)\{[\s\S]*?cleanupIncompleteVersion\(\)/);
  assert.match(flow, /A versão incompleta permaneceu no banco e precisa de limpeza manual/);
});
