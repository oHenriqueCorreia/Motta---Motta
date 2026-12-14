import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
process.env.NODE_ENV='test';
process.env.DATA_DIR=await mkdtemp(path.join(os.tmpdir(),'mota-motta-test-'));
process.env.SITE_URL='https://mota-motta.example';
delete process.env.DATABASE_URL;delete process.env.VERCEL;
const {default:app}=await import('../src/server.js');
const {createUser}=await import('../src/auth.js');
const {readContent}=await import('../src/store.js');
const {routes}=await import('../src/presentation.js');
let server,base,cookie,csrf,version;
const request=(url,options={})=>fetch(base+url,{...options,redirect:'manual'});
const headers=()=>({'Content-Type':'application/json',origin:base,cookie,'x-csrf-token':csrf});
before(async()=>{
 server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));base=`http://127.0.0.1:${server.address().port}`;
 await createUser('admin@example.test','Test-only-secret-1234','admin');await createUser('editor@example.test','Test-only-editor-1234','editor');
});
after(()=>new Promise(resolve=>server.close(resolve)));
test('todas as rotas públicas têm HTML indexável, H1 e metadados exclusivos',async()=>{
 const {data}=await readContent(),titles=new Set(),descriptions=new Set();
 for(const route of routes(data)){
  const response=await request(route.path);assert.equal(response.status,200,route.path);const html=await response.text();
  assert.equal((html.match(/<h1[\s>]/g)||[]).length,1);assert.match(html,/rel="canonical"/);assert.match(html,/<html lang="pt-BR"/);
  const title=html.match(/<title>(.*?)<\/title>/)[1],description=html.match(/name="description" content="([^"]+)"/)[1];
  assert.ok(!titles.has(title),`Título duplicado em ${route.path}`);assert.ok(!descriptions.has(description),`Descrição duplicada em ${route.path}`);titles.add(title);descriptions.add(description);
  assert.doesNotThrow(()=>JSON.parse(html.match(/application\/ld\+json[^>]*>(.*?)<\/script>/s)[1]));
 }
});
test('rascunhos retornam 404 e não aparecem no sitemap',async()=>{
 assert.equal((await request('/marido-de-aluguel-sombrio')).status,404);
 const sitemap=await(await request('/sitemap.xml')).text();assert.ok(!sitemap.includes('marido-de-aluguel-sombrio'));assert.ok(sitemap.includes('marido-de-aluguel-arroio-do-silva'));
 assert.match(await(await request('/robots.txt')).text(),/Disallow: \/admin/);
 assert.equal((await request('/servicos/')).status,301);
});
test('formulário sem JavaScript codifica corretamente a mensagem e não grava lead',async()=>{
 const response=await request('/solicitar-orcamento',{method:'POST',body:new URLSearchParams({name:'João & Ana',phone:'(48) 99999-9999',city:'Araranguá',service:'Instalações residenciais',description:'Prateleira & suporte de TV + ajuste'})});
 assert.equal(response.status,303);const url=new URL(response.headers.get('location'));assert.equal(url.hostname,'wa.me');assert.equal(url.pathname,'/5548996642931');assert.ok(url.searchParams.get('text').includes('Nome: João & Ana'));assert.ok(url.searchParams.get('text').includes('Prateleira & suporte de TV + ajuste'));
 assert.equal((await request('/solicitar-orcamento',{method:'POST',body:new URLSearchParams({name:'Teste'})})).status,400);
});
test('painel exige login e rejeita login de outra origem',async()=>{
 assert.equal((await request('/admin/api/content')).status,401);
 assert.equal((await request('/admin/api/login',{method:'POST',headers:{'Content-Type':'application/json',origin:'https://hostile.example'},body:JSON.stringify({email:'admin@example.test',password:'Test-only-secret-1234'})})).status,403);
 assert.equal((await request('/admin/api/login',{method:'POST',headers:{'Content-Type':'application/json',origin:base},body:JSON.stringify({email:'admin@example.test',password:'incorrect'})})).status,401);
});
test('login cria sessão HttpOnly e operações exigem CSRF',async()=>{
 const response=await request('/admin/api/login',{method:'POST',headers:{'Content-Type':'application/json',origin:base},body:JSON.stringify({email:'admin@example.test',password:'Test-only-secret-1234'})});
 assert.equal(response.status,200);const setCookie=response.headers.get('set-cookie');assert.match(setCookie,/HttpOnly/);assert.match(setCookie,/SameSite=Strict/);cookie=setCookie.split(';')[0];
 const body=await(await request('/admin/api/content',{headers:{cookie}})).json();csrf=body.csrf;version=body.version;
 assert.equal((await request('/admin/api/content/settings',{method:'PUT',headers:{cookie,origin:base,'Content-Type':'application/json'},body:JSON.stringify({items:body.data.settings,version})})).status,403);
});
test('edições persistem e conflitos não sobrescrevem alterações',async()=>{
 const {data}=await readContent();data.settings.hours='Segunda a sexta, mediante agendamento';
 const response=await request('/admin/api/content/settings',{method:'PUT',headers:headers(),body:JSON.stringify({items:data.settings,version})});assert.equal(response.status,200);const next=await response.json();
 assert.equal((await readContent()).data.settings.hours,data.settings.hours);
 const conflict=await request('/admin/api/content/settings',{method:'PUT',headers:headers(),body:JSON.stringify({items:data.settings,version})});assert.equal(conflict.status,409);version=next.version;
});
test('URLs perigosas e conteúdo inválido são rejeitados',async()=>{
 const {data}=await readContent();data.settings.instagram='javascript:alert(1)';
 assert.equal((await request('/admin/api/content/settings',{method:'PUT',headers:headers(),body:JSON.stringify({items:data.settings,version})})).status,400);
 assert.equal((await request('/admin/api/content/services',{method:'PUT',headers:headers(),body:JSON.stringify({items:{},version})})).status,400);
});
test('editor não pode alterar configurações ou usuários',async()=>{
 const response=await request('/admin/api/login',{method:'POST',headers:{'Content-Type':'application/json',origin:base},body:JSON.stringify({email:'editor@example.test',password:'Test-only-editor-1234'})});
 const editorCookie=response.headers.get('set-cookie').split(';')[0],state=await(await request('/admin/api/content',{headers:{cookie:editorCookie}})).json();
 const h={'Content-Type':'application/json',origin:base,cookie:editorCookie,'x-csrf-token':state.csrf};
 assert.equal((await request('/admin/api/content/settings',{method:'PUT',headers:h,body:JSON.stringify({items:state.data.settings,version:state.version})})).status,403);
 assert.equal((await request('/admin/api/users',{headers:h})).status,403);
});
test('logout invalida a sessão no servidor',async()=>{
 assert.equal((await request('/admin/api/logout',{method:'POST',headers:headers(),body:'{}'})).status,200);
 assert.equal((await request('/admin/api/content',{headers:{cookie}})).status,401);
});
