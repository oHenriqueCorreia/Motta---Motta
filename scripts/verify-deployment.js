import {seed} from '../src/content/seed.js';
import {routes} from '../src/presentation.js';
const base=process.argv[2]||'https://mota-e-motta.vercel.app';
const failures=[];let count=0;
for(const route of routes(seed)){
 const response=await fetch(base+route.path);const html=await response.text();
 if(response.status!==200)failures.push(`${route.path}: HTTP ${response.status}`);
 if(!html.includes(`rel="canonical" href="${base}${route.path}"`))failures.push(`${route.path}: canonical incorreto`);
 if(!html.includes('content="index, follow"'))failures.push(`${route.path}: indexação desativada`);
 if(!html.includes('<h1'))failures.push(`${route.path}: conteúdo ausente`);count++;
}
const robots=await(await fetch(base+'/robots.txt')).text();if(!robots.includes(`Sitemap: ${base}/sitemap.xml`))failures.push('Sitemap ausente no robots');
const admin=await(await fetch(base+'/admin')).text();if(!admin.includes('Entrar no painel')||admin.includes('Banco de dados ainda não conectado'))failures.push('Painel sem banco conectado');
if((await fetch(base+'/admin/api/content')).status!==401)failures.push('Conteúdo administrativo acessível sem sessão');
if((await fetch(base+'/pagina-inexistente')).status!==404)failures.push('Status 404 incorreto');
if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}else console.log(`${count} páginas de produção verificadas; canonical, indexação, painel protegido, banco, sitemap e 404 corretos.`);
