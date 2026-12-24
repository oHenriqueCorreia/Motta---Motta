import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('sete larguras, imagens, trilho, FAQ e acessibilidade',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const width of [320,375,390,768,1024,1440,1920]){
  await page.setViewportSize({width,height:1000});await page.goto('/');
  if(await page.locator('#cookie-banner').isVisible())await page.getByRole('button',{name:'Recusar',exact:true}).click();
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.locator('h1').count()).toBe(1);
  if(width===390)await page.screenshot({path:'test-results/home-mobile.png',fullPage:true});
  if(width===1440)await page.screenshot({path:'test-results/home-desktop.png',fullPage:true});
 }
 await page.setViewportSize({width:1024,height:900});await page.getByRole('button',{name:'Próximos serviços'}).click();await expect.poll(()=>page.locator('#trilho').evaluate(e=>e.scrollLeft)).toBeGreaterThan(100);await expect(page.getByRole('button',{name:'Serviços anteriores'})).toBeEnabled();
 await page.locator('.faq-lista summary').first().click();await expect(page.locator('.faq-lista details').first()).toHaveAttribute('open','');
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(results.violations.map(v=>({id:v.id,description:v.description,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 expect(errors).toEqual([]);
});
test('formulário gera WhatsApp sem enviar dados para o servidor ou trackers',async({page})=>{
 const external=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1')&&!r.url().startsWith('https://wa.me'))external.push(r.url())});
 await page.route('https://wa.me/**',route=>route.fulfill({status:200,contentType:'text/html',body:'<html><body>WhatsApp de teste</body></html>'}));
 await page.goto('/contato');await page.getByRole('button',{name:'Recusar',exact:true}).click();await expect(page.locator('iframe')).toHaveCount(0);
 await page.getByLabel('Seu nome',{exact:true}).fill('João & Ana');await page.getByLabel('Cidade',{exact:true}).selectOption('Araranguá');await page.getByLabel('Serviço',{exact:true}).selectOption({label:'Instalações residenciais'});await page.getByLabel('O que precisa ser feito?').fill('Fixar prateleira & suporte');
 const request=page.waitForRequest('https://wa.me/**');await page.getByRole('button',{name:'Continuar no WhatsApp'}).click();const url=new URL((await request).url());expect(url.searchParams.get('text')).toContain('João & Ana');expect(url.pathname).toBe('/5548996642931');expect(external).toEqual([]);
});
test('contato e serviços cabem em todas as larguras solicitadas',async({page})=>{
 for(const width of [320,375,390,768,1024,1440,1920]){await page.setViewportSize({width,height:900});for(const path of ['/contato','/servicos','/servicos-eletricos','/instalacao-de-suporte-de-tv','/blog','/marido-de-aluguel-arroio-do-silva','/trabalhos-realizados','/sobre-nos']){await page.goto(path);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${path} em ${width}px`).toBe(true);}}
});
test('páginas internas passam na verificação de acessibilidade',async({page})=>{
 for(const path of ['/contato','/servicos','/instalacao-de-chuveiro','/marido-de-aluguel-ararangua','/areas-de-atendimento','/blog/quando-trocar-chuveiro-eletrico','/politica-de-privacidade','/nao-existe']){
  await page.goto(path);const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(results.violations.map(v=>({path,id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 }
});
test('clique no WhatsApp dispara uma conversão do Google Ads depois do consentimento',async({page})=>{
 await page.route('https://www.googletagmanager.com/**',route=>route.fulfill({contentType:'text/javascript',body:''}));
 await page.context().route('https://wa.me/**',route=>route.fulfill({contentType:'text/html',body:'ok'}));
 await page.route('http://127.0.0.1:3001/',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace('"adsId":"","adsLabel":""','"adsId":"AW-123","adsLabel":"teste"')})});
 await page.goto('/');await page.getByRole('button',{name:'Aceitar',exact:true}).click();
 const card=page.locator('.servico').first().getByRole('link',{name:'Pedir orçamento'});expect(decodeURIComponent(await card.getAttribute('href'))).toContain('Instalação de chuveiro');await card.click();
 const conversions=await page.evaluate(()=>window.dataLayer.map(a=>[...a]).filter(a=>a[1]==='conversion').map(a=>a[2].send_to));expect(conversions).toEqual(['AW-123/teste']);
});
test('painel autentica, salva, gerencia imagens e altera senha',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/admin');await page.getByLabel('E-mail',{exact:true}).fill('browser@example.test');await page.getByLabel('Senha',{exact:true}).fill('Test-only-browser-1234');await page.getByRole('button',{name:'Entrar no painel'}).click();
 await expect(page.locator('#collection-title')).toHaveText('Serviços');
 await page.getByRole('button',{name:'Informações comerciais',exact:true}).click();await page.getByLabel('Horário de atendimento (texto)',{exact:true}).fill('Atendimento por agendamento');await page.getByRole('button',{name:'Salvar alterações',exact:true}).click();await expect(page.locator('#admin-status')).toContainText('Alterações salvas');
 await page.getByRole('button',{name:'Biblioteca de imagens',exact:true}).click();await page.getByLabel('Fotografia para enviar').setInputFiles('public/images/hero.webp');await page.getByRole('button',{name:'Enviar imagem',exact:true}).click();await expect(page.getByLabel('URL da imagem enviada')).toHaveValue(/\/uploads\/.*\.webp/);
 await page.getByRole('button',{name:'Minha senha',exact:true}).click();await page.getByLabel('Senha atual',{exact:true}).fill('Test-only-browser-1234');await page.getByLabel('Nova senha',{exact:true}).fill('Test-only-changed-5678');await page.getByRole('button',{name:'Alterar minha senha'}).click();await expect(page.locator('#admin-status')).toContainText('Senha alterada');
 await page.getByRole('button',{name:'Sair',exact:true}).click();await expect(page.getByRole('button',{name:'Entrar no painel'})).toBeVisible();expect(errors).toEqual([]);
});
