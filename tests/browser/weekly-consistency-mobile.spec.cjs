'use strict';
const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const index=fs.readFileSync('index.html','utf8');
const productionStyles=index.match(/<style>([\s\S]*?)<\/style>/)?.[1]||'';

async function loadConsistencyCard(page){
 await page.goto('/tests/browser/fixtures/offline-sync.html');
 await page.addStyleTag({content:productionStyles});
 await page.addScriptTag({path:'src/goals/weekly-consistency.js'});
 await page.addScriptTag({path:'src/goals/athlete-home-consistency.js'});
}

test('weekly consistency card fits a narrow mobile viewport and exposes progress semantics',async({page})=>{
 await page.setViewportSize({width:320,height:740});
 await loadConsistencyCard(page);
 await page.evaluate(()=>{
  document.body.classList.add('logged');
  document.body.innerHTML='<main class="app"><div id="consistencyHost"></div></main>';
  const goal={id:'weekly-mobile',type:'objective',targetPeriod:'week',targetValue:3,targetUnit:'treinos',modality:'Musculação',objective:'Manter consistência nos treinos',createdAt:'2026-11-18'};
  const activities=[
   {id:'week-one-a',sport:'Musculação',date:'2026-11-23'},
   {id:'week-one-b',sport:'Musculação',date:'2026-11-26'},
   {id:'week-one-c',sport:'Musculação',date:'2026-11-27'},
   {id:'current-a',sport:'Musculação',date:'2026-12-01'},
   {id:'current-b',sport:'Musculação',date:'2026-12-02'}
  ];
  document.querySelector('#consistencyHost').innerHTML=window.NexfitAthleteHomeConsistency.buildAthleteHomeConsistency({
   goals:[goal],activities,engine:window.NexfitWeeklyConsistency,asOfDate:'2026-12-02'
  });
 });
 const card=page.locator('.athlete-weekly-card');
 await expect(card).toBeVisible();
 await expect(card.getByRole('progressbar')).toHaveAttribute('aria-valuenow','67');
 await expect(card).toContainText('1 semana seguida');
 const dimensions=await page.evaluate(()=>{
  const card=document.querySelector('.athlete-weekly-card');
  return {
   viewport:document.documentElement.clientWidth,
   document:document.documentElement.scrollWidth,
   card:card.getBoundingClientRect().width,
   cardClient:card.clientWidth,
   cardScroll:card.scrollWidth
  };
 });
 expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
 expect(dimensions.cardScroll).toBeLessThanOrEqual(dimensions.cardClient+1);
});

test('empty weekly goal state keeps its call to action reachable on mobile',async({page})=>{
 await page.setViewportSize({width:320,height:740});
 await loadConsistencyCard(page);
 await page.evaluate(()=>{
  document.body.classList.add('logged');
  document.body.innerHTML='<main class="app"><div id="consistencyHost"></div></main>';
  document.querySelector('#consistencyHost').innerHTML=window.NexfitAthleteHomeConsistency.buildAthleteHomeConsistency({
   goals:[],activities:[],engine:window.NexfitWeeklyConsistency
  });
 });
 const action=page.getByRole('button',{name:'Definir meta'});
 await expect(action).toBeVisible();
 await action.focus();
 await expect(action).toBeFocused();
 const dimensions=await page.evaluate(()=>({
  viewport:document.documentElement.clientWidth,
  document:document.documentElement.scrollWidth
 }));
 expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
});
