'use strict';
const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const index=fs.readFileSync('index.html','utf8');
const styles=index.match(/<style>([\s\S]*?)<\/style>/)?.[1]||'';
const community=index.match(/<section class="page prototype-page" id="communityPage"[\s\S]*?<\/section>/)?.[0];
if(!community)throw new Error('Community page markup not found in index.html');

async function loadCommunity(page){
 await page.goto('/tests/browser/fixtures/offline-sync.html');
 await page.addStyleTag({content:styles});
 await page.evaluate(markup=>{document.body.innerHTML=markup;document.getElementById('communityPage')?.classList.add('active');},community);
 await page.addScriptTag({path:'src/community/community-prototype.js'});
}

test('community tabs work with real Chromium keyboard and keep panel semantics synchronized',async({page})=>{
 await loadCommunity(page);
 const wall=page.getByRole('tab',{name:'Mural'});
 const connections=page.getByRole('tab',{name:'Conexões'});
 await expect(wall).toHaveAttribute('aria-selected','true');
 await wall.focus();
 await page.keyboard.press('ArrowRight');
 await expect(connections).toBeFocused();
 await expect(connections).toHaveAttribute('aria-selected','true');
 await expect(wall).toHaveAttribute('tabindex','-1');
 await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby','communityConnectionsTab');
 await expect(page.locator('#communityComposer')).toBeHidden();
 await expect(page.locator('#communityFeed')).toContainText('Suas conexões aparecerão aqui');
 await page.keyboard.press('Home');
 await expect(wall).toBeFocused();
 await expect(wall).toHaveAttribute('aria-selected','true');
 await expect(page.locator('#communityComposer')).toBeVisible();
});

test('community composer renders hostile-looking input as inert text and never publishes',async({page})=>{
 await loadCommunity(page);
 const input=page.locator('#communityCaption');
 const payload='<img src=x onerror=alert(1)> <script>window.__communityInjected=true</script>';
 await input.fill(payload);
 await page.getByRole('button',{name:'Visualizar mensagem'}).click();
 await expect(page.locator('#communityComposerPreview')).toBeVisible();
 await expect(page.locator('#communityComposerPreviewText')).toHaveText(payload);
 await expect(page.locator('#communityComposerPreviewText img, #communityComposerPreviewText script')).toHaveCount(0);
 expect(await page.evaluate(()=>window.__communityInjected)).toBeUndefined();
 await input.fill('Mensagem alterada');
 await expect(page.locator('#communityComposerPreview')).toBeHidden();
 await input.fill(payload);
 await page.getByRole('button',{name:'Visualizar mensagem'}).click();
 await page.getByRole('button',{name:'Limpar prévia'}).click();
 await expect(input).toHaveValue('');
 await expect(page.locator('#communityComposerPreview')).toBeHidden();
 await expect(page.locator('#communityFeed')).toContainText('Atleta demonstrativo');
});

test('community preview remains within a narrow mobile viewport',async({page})=>{
 await page.setViewportSize({width:320,height:740});
 await loadCommunity(page);
 const dimensions=await page.evaluate(()=>({
  viewport:document.documentElement.clientWidth,
  document:document.documentElement.scrollWidth
 }));
 expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
});
