import {readdir,readFile,access} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {seed} from '../src/content/seed.js';
import {validateContent} from '../src/schema.js';
import {routes,context} from '../src/presentation.js';
import nunjucks from 'nunjucks';
import {icon} from '../src/presentation.js';
validateContent(seed);
async function files(dir){return (await Promise.all((await readdir(dir,{withFileTypes:true})).map(async f=>f.isDirectory()?files(`${dir}/${f.name}`):`${dir}/${f.name}`))).flat();}
for(const file of [...await files('src'),...await files('public/js'),...await files('scripts')].filter(f=>f.endsWith('.js'))){const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});if(result.status!==0)throw new Error(result.stderr);}
const env=nunjucks.configure('views',{autoescape:true});env.addGlobal('icon',n=>new nunjucks.runtime.SafeString(icon(n)));env.addFilter('dateBR',d=>d);
const allRoutes=routes(seed),paths=new Set(allRoutes.map(r=>r.path));
for(const route of allRoutes){
 const html=env.render(route.type==='inicio'?'home.njk':'page.njk',{...context(seed,route),nonce:'build-check'});
 if((html.match(/<h1[\s>]/g)||[]).length!==1)throw new Error(`H1 inválido: ${route.path}`);
 for(const [,href]of html.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)){
  if(href.includes('.'))await access(`public${href.split('?')[0]}`);
  else if(!paths.has(href.split('#')[0]))throw new Error(`Link interno inexistente em ${route.path}: ${href}`);
 }
 for(const [,set]of html.matchAll(/srcset="([^"]+)"/g))for(const item of set.split(','))await access(`public${item.trim().split(' ')[0]}`);
 const graph=JSON.parse(html.match(/<script[^>]+application\/ld\+json[^>]*>(.*?)<\/script>/s)[1]);if(!graph['@graph'].length)throw new Error('Schema ausente.');
}
console.log(`Verificação concluída: ${allRoutes.length} páginas renderizadas, H1, links, assets, sintaxe e JSON-LD válidos.`);
