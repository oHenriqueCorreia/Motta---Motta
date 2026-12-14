import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('sete larguras, imagens, menu mobile, FAQ e acessibilidade',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const width of [320,375,390,768,1024,1440,1920]){
  await page.setViewportSize({width,height:1000});await page.goto('/');
  if(await page.locator('#cookie-banner').isVisible())await page.getByRole('button',{name:'Só essenciais',exact:true}).click();
  await page.evaluate(()=>document.fonts.ready);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.locator('h1').count()).toBe(1);
  if(width===390){await page.getByRole('button',{name:'Abrir menu',exact:true}).click();await expect(page.locator('#main-nav')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('#main-nav')).not.toBeVisible();await page.screenshot({path:'test-results/home-mobile.png',fullPage:true});}
  if(width===1440)await page.screenshot({path:'test-results/home-desktop.png',fullPage:true});
 }
 await page.locator('.faq-list summary').first().click();await expect(page.locator('.faq-list details').first()).toHaveAttribute('open','');
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();expect(results.violations.map(v=>({id:v.id,description:v.description,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 expect(errors).toEqual([]);
});
test('galeria filtra, amplia e fecha com teclado',async({page})=>{
 await page.goto('/trabalhos-realizados');await page.getByRole('button',{name:'Só essenciais',exact:true}).click();
 await page.getByRole('button',{name:'Hidráulica',exact:true}).click();await expect(page.locator('.project-card:visible')).toHaveCount(1);
 await page.locator('.project-card:visible .project-open').click();await expect(page.locator('#gallery-dialog')).toBeVisible();await expect(page.locator('#gallery-title')).toContainText('hidráulica');await page.keyboard.press('Escape');await expect(page.locator('#gallery-dialog')).not.toBeVisible();
});
test('busca do blog ignora acentos e combina categoria',async({page})=>{
 await page.goto('/blog');await page.getByRole('button',{name:'Só essenciais',exact:true}).click();await page.getByLabel('Buscar orientações').fill('eletricos');await expect(page.locator('.article-card:visible')).toHaveCount(1);await page.getByRole('combobox',{name:'Categoria',exact:true}).selectOption('Manutenção');await expect(page.locator('#blog-empty')).toBeVisible();
});
test('formulário gera WhatsApp sem enviar dados para o servidor ou trackers',async({page})=>{
 const external=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1')&&!r.url().startsWith('https://wa.me'))external.push(r.url())});
 await page.route('https://wa.me/**',route=>route.fulfill({status:200,contentType:'text/html',body:'<html><body>WhatsApp de teste</body></html>'}));
 await page.goto('/contato');await page.getByRole('button',{name:'Só essenciais',exact:true}).click();await expect(page.locator('iframe')).toHaveCount(0);
 await page.getByLabel('Seu nome').fill('João & Ana');await page.getByLabel('Telefone',{exact:true}).fill('(48) 99999-9999');await page.getByLabel('Cidade',{exact:true}).fill('Araranguá');await page.getByLabel('Tipo de serviço').selectOption({label:'Instalações residenciais'});await page.getByLabel('Descrição do problema').fill('Fixar prateleira & suporte');
 const request=page.waitForRequest('https://wa.me/**');await page.getByRole('button',{name:'Continuar pelo WhatsApp'}).click();const url=new URL((await request).url());expect(url.searchParams.get('text')).toContain('João & Ana');expect(url.pathname).toBe('/5548996642931');expect(external).toEqual([]);
});
test('contato e serviços cabem em todas as larguras solicitadas',async({page})=>{
 for(const width of [320,375,390,768,1024,1440,1920]){await page.setViewportSize({width,height:900});for(const path of ['/contato','/servicos-eletricos','/blog','/marido-de-aluguel-arroio-do-silva']){await page.goto(path);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${path} em ${width}px`).toBe(true);}}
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
