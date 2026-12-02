'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

const roadmap=fs.readFileSync('ROADMAP.md','utf8');
const audit=fs.readFileSync('docs/auditorias/2026-12-01-program-version-isolation-audit.md','utf8');

test('roadmap records the user-confirmed detailed workout history persistence',()=>{
 const item=roadmap.split('\n').find(line=>line.includes('Completar e validar os detalhes da atividade no histórico'));
 assert.ok(item);
 assert.match(item,/^- \[x\]/);
 assert.match(item,/exercícios, séries e cargas continuaram disponíveis após atualizar\/reabrir o aplicativo/);
});

test('offline integration stage remains explicitly partial',()=>{
 const item=roadmap.split('\n').find(line=>line.includes('Quinquagésima quarta etapa — validação parcial'));
 assert.ok(item);
 assert.match(item,/restante da etapa continua pendente/);
 assert.doesNotMatch(item,/Etapa concluída/);
});

test('program isolation implementation is not overstated as fully complete',()=>{
 const item=roadmap.split('\n').find(line=>line.includes('Permitir alterações individuais do atleta/personal'));
 assert.ok(item);
 assert.match(item,/^- \[ \]/);
 assert.match(audit,/Supabase de produção por consultas somente leitura/);
 assert.match(audit,/migration `20261122001200_stable_training_identities` não aparece/);
 assert.match(audit,/27 treinos elegíveis/);
 assert.match(audit,/216 exercícios elegíveis/);
 assert.match(audit,/291 séries vinculadas/);
 assert.match(audit,/ainda não foi executada/);
});

test('isolated replacement is documented with its two-step UI limitation and passing regression PR',()=>{
 const item=roadmap.split('\n').find(line=>line.includes('Permitir substituição isolada de um treino'));
 assert.ok(item);
 assert.match(item,/^- \[x\]/);
 assert.match(item,/PR #513/);
 assert.match(item,/dois passos/);
 assert.match(audit,/sessões\/séries/);
});

test('version identity and global program metadata contracts cite the integrated test PR',()=>{
 assert.match(roadmap,/Testes de contrato para UUID default[\s\S]*PR #512/);
 assert.match(audit,/PR #512 adicionou testes de contrato JS e SQL/);
 assert.match(audit,/PR #513 adicionou teste de regressão/);
});

test('program version copy RLS coverage and disposable PostgREST gap are documented',()=>{
 const copy=roadmap.split('\n').find(line=>line.includes('Cobrir RLS da cópia de versões'));
 assert.ok(copy);
 assert.match(copy,/^\s*- \[x\]/);
 assert.match(copy,/PR #518/);
 assert.match(copy,/não substitui teste via PostgREST\/Supabase real/i);
 assert.match(audit,/workflow PostgreSQL passou no run `46736218101`/);
 assert.match(audit,/somente o projeto NEXFIT de produção/);
 assert.match(audit,/não usar esse projeto para testes de escrita/);
});

test('workout duration correction is recorded as user-validated and deployed',()=>{
 const item=roadmap.split('\\n').find(line=>line.includes('Corrigir a duração real dos treinos'));
 assert.ok(item);
 assert.match(item,/^- \\[x\\]/);
 assert.match(item,/PR #523 integrada/);
 assert.match(item,/app 1\\.5\\.83 \/ build `20261202\\.082` \/ Service Worker v210/);
 assert.match(item,/usuário confirmou a validação das correções no uso real/);
});

test('real application deployment confirms the Vercel ignore-build workflow still deploys executable changes',()=>{
 const item=roadmap.split('\\n').find(line=>line.includes('Confirmar em uma alteração real do app'));
 assert.ok(item);
 assert.match(item,/^- \\[x\\]/);
 assert.match(item,/deployment de produção/);
 assert.match(item,/READY/);
});

test('weekly evolution analytics test coverage is documented without overstating all critical tests as complete',()=>{
 const item=roadmap.split('\\n').find(line=>line.includes('Criar testes automatizados para as regras críticas'));
 assert.ok(item);
 assert.match(item,/^- \\[ \\]/);
 assert.match(roadmap,/tests\\/js\\/exercise-evolution-core\\.test\\.js/);
 assert.match(roadmap,/PR #525, CI run `46861869569` aprovado/);
});
