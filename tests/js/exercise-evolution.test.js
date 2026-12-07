'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const evolution=fs.readFileSync('src/evolution/exercise-evolution.js','utf8');

test('mobile evolution indicators use readable two-column cards and touch scrolling chart',()=>{
 assert.match(evolution,/evolution-stats\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(evolution,/evolution-chart-scroll/);
 assert.match(evolution,/overflow-x:auto/);
 assert.match(evolution,/evolution-chart-points/);
});

test('estimated 1RM is explicitly identified as Epley estimate, not a maximal test',()=>{
 assert.match(evolution,/fórmula de Epley/);
 assert.match(evolution,/não um teste de carga máxima/);
});

test('chart exposes recent session values in readable text, not only SVG tooltips',()=>{
 assert.match(evolution,/Registros mais recentes do gráfico/);
 assert.match(evolution,/formatMetric\(p\.value,metricType\)/);
});

test('exercise selector deduplicates names across identity and catalog versions',()=>{
 assert.match(evolution,/const exerciseKey=normalized/);
 assert.match(evolution,/const key=exerciseKey/);
 assert.match(evolution,/new Map\(cache\.map\(item=>\[item\.exerciseKey,item\.name\]\)\)/);
 assert.match(evolution,/id="evolutionMetricSelect"/);
 assert.match(evolution,/cache\.filter\(item=>item\.exerciseKey===group\?\.key\)/);
});

test('mobile evolution panels constrain intrinsic width and wrap weekly comparison labels',()=>{
 assert.match(evolution,/\.evolution-wrap\{display:grid;gap:14px;width:100%;max-width:100%;min-width:0/);
 assert.match(evolution,/\.evolution-wrap>\*\{min-width:0;max-width:100%/);
 assert.match(evolution,/\.evolution-volume-scroll\{width:100%;min-width:0;max-width:100%/);
 assert.match(evolution,/\.evolution-chart-scroll\{width:100%;min-width:0;max-width:100%/);
 assert.match(evolution,/\.evolution-stat small\{display:block/);
 assert.match(evolution,/overflow-wrap:anywhere/);
});

test('weekly muscle heatmap visualizes registered sets and explains its estimation limits',()=>{
 assert.match(evolution,/function renderMuscleHeatmapPanel\(data\)/);
 assert.match(evolution,/evolution-muscle-heatmap/);
 assert.match(evolution,/evolution-muscle-heat-track/);
 assert.match(evolution,/semana mais recente com registros/);
 assert.match(evolution,/não uma medida clínica de estímulo muscular/);
 assert.match(evolution,/renderMuscleHeatmapPanel\(cache\.weeklyVolume\)/);
});

test('weekly progress insights use conservative plateau thresholds and explain insufficient history',()=>{
 assert.match(evolution,/function renderWeeklyProgressInsights\(data\)/);
 assert.match(evolution,/plateau\.analyze\(item\.points,item\.metricType\)/);
 assert.match(evolution,/pelo menos 5 sessões distribuídas por 28 dias/);
 assert.match(evolution,/variações menores que 5%/);
 assert.match(evolution,/renderWeeklyProgressInsights\(cache\)/);
 assert.match(evolution,/não diagnosticam platô, fadiga ou necessidade de deload/);
});


test('session load evolution uses persisted sRPE and the real session duration',()=>{
 assert.match(evolution,/select\('id,started_at,finished_at,session_rpe'\)/);
 assert.match(evolution,/NexfitSessionLoadCore/);
 assert.match(evolution,/durationSeconds:\(Date\.parse\(session\.finished_at\)-Date\.parse\(session\.started_at\)\)\/1000/);
 assert.match(evolution,/function renderSessionLoadPanel\(summary\)/);
 assert.match(evolution,/sRPE × duração real em minutos/);
 assert.match(evolution,/São necessários 28 dias de histórico válido/);
 assert.match(evolution,/não é diagnóstico de fadiga, previsão de lesão/);
 assert.match(evolution,/renderSessionLoadPanel\(cache\.sessionLoadSummary\)/);
});
