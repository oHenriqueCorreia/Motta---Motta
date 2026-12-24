import express from 'express';
import nunjucks from 'nunjucks';
import helmet from 'helmet';
import compression from 'compression';
import {rateLimit} from 'express-rate-limit';
import multer from 'multer';
import sharp from 'sharp';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {readContent,writeContent,query,storageAvailable} from './store.js';
import {session,requireAuth,requireAdmin,csrf,login,audit,createUser,changePassword} from './auth.js';
import {schemas} from './schema.js';
import {context,routes,origin,waUrl,icon,assetVersion} from './presentation.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const app=express();
app.disable('x-powered-by');
if(process.env.TRUST_PROXY==='1'||process.env.VERCEL)app.set('trust proxy',1);
const templates=nunjucks.configure(path.join(root,'views'),{autoescape:true,express:app,noCache:process.env.NODE_ENV!=='production'});
templates.addGlobal('icon',name=>new nunjucks.runtime.SafeString(icon(name)));
templates.addFilter('dateBR',v=>new Date(`${v}T12:00:00Z`).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric',timeZone:'America/Sao_Paulo'}));
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],scriptSrc:["'self'",'https://www.googletagmanager.com','https://www.googleadservices.com','https://googleads.g.doubleclick.net','https://connect.facebook.net'],styleSrc:["'self'","'unsafe-inline'"],imgSrc:["'self'",'data:','https:'],fontSrc:["'self'"],connectSrc:["'self'",'https://*.google-analytics.com','https://*.analytics.google.com','https://*.googletagmanager.com','https://www.google.com','https://google.com','https://www.googleadservices.com','https://googleads.g.doubleclick.net','https://pagead2.googlesyndication.com','https://www.facebook.com'],frameSrc:['https://www.googletagmanager.com','https://td.doubleclick.net'],formAction:["'self'",'https://wa.me'],objectSrc:["'none'"],upgradeInsecureRequests:process.env.NODE_ENV==='production'?[]:null}},referrerPolicy:{policy:'strict-origin-when-cross-origin'},strictTransportSecurity:process.env.NODE_ENV==='production'?undefined:false}));
app.use(compression());
app.use(express.static(path.join(root,'public'),{maxAge:'7d',index:false,dotfiles:'deny',setHeaders:res=>{if(res.req.query.v)res.set('Cache-Control','public, max-age=31536000, immutable')}}));
app.use(express.json({limit:'2mb'}));app.use(express.urlencoded({extended:false,limit:'20kb'}));
app.get('/health',(_req,res)=>res.json({ok:true}));

app.use('/admin',(req,res,next)=>{res.set('Cache-Control','no-store');res.set('X-Robots-Tag','noindex, nofollow');next();},session);
app.get('/admin', (req,res)=>res.render('admin.njk',{user:req.auth,available:storageAvailable(),assetVersion}));
app.post('/admin/api/login',login);
app.post('/admin/api/password',requireAuth,csrf,changePassword);
app.post('/admin/api/logout',requireAuth,csrf,async(req,res)=>{await query('DELETE FROM sessions WHERE id=$1',[req.auth.id]);res.clearCookie('mm_session',{path:'/admin',httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production'});res.json({ok:true});});
app.get('/admin/api/content',requireAuth,async(req,res)=>{const stored=await readContent();res.json({...stored,user:{email:req.auth.email,role:req.auth.role},csrf:req.auth.csrf});});
app.put('/admin/api/content/:collection',requireAuth,csrf,async(req,res)=>{
  const collection=req.params.collection;
  if(!Object.hasOwn(schemas,collection))return res.status(404).json({error:'Coleção inválida.'});
  if(collection==='settings'&&req.auth.role!=='admin')return res.status(403).json({error:'Somente administradores podem editar configurações.'});
  const {data}=await readContent();
  if(collection!=='settings'&&!Array.isArray(req.body.items))return res.status(400).json({error:'Informe uma lista de itens.'});
  data[collection]=collection==='settings'?schemas[collection].parse(req.body.items):req.body.items.map(x=>schemas[collection].parse(x));
  const version=await writeContent(data,req.body.version);await audit(req,`Atualizou ${collection}`);res.json({ok:true,version});
});
app.get('/admin/api/export',requireAuth,requireAdmin,async(_req,res)=>{const {data}=await readContent();res.attachment('mota-motta-conteudo.json').json(data);});
app.get('/admin/api/users',requireAuth,requireAdmin,async(_req,res)=>res.json(await query('SELECT id,email,role FROM users')));
app.post('/admin/api/users',requireAuth,requireAdmin,csrf,async(req,res)=>{await createUser(String(req.body.email||''),String(req.body.password||''),req.body.role);await audit(req,'Criou usuário do painel');res.json({ok:true});});
app.delete('/admin/api/users/:id',requireAuth,requireAdmin,csrf,async(req,res)=>{if(req.params.id===req.auth.user_id)return res.status(400).json({error:'Você não pode remover seu próprio acesso.'});await query('DELETE FROM sessions WHERE user_id=$1',[req.params.id]);await query('DELETE FROM users WHERE id=$1',[req.params.id]);await audit(req,'Removeu usuário do painel');res.json({ok:true});});
app.get('/admin/api/audit',requireAuth,requireAdmin,async(_req,res)=>res.json(await query('SELECT actor,action,created FROM audit ORDER BY created DESC LIMIT 50')));
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:4*1024*1024,files:1},fileFilter:(_req,file,cb)=>cb(null,['image/jpeg','image/png','image/webp','image/avif'].includes(file.mimetype))});
app.post('/admin/api/upload',requireAuth,csrf,upload.single('image'),async(req,res)=>{
  if(!req.file)return res.status(400).json({error:'Selecione uma imagem JPG, PNG, WebP ou AVIF com até 4 MB.'});
  const buffer=await sharp(req.file.buffer,{limitInputPixels:40000000}).rotate().resize(1800,1800,{fit:'inside',withoutEnlargement:true}).webp({quality:82}).toBuffer();
  const filename=`${randomUUID()}.webp`;let url;
  if(process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID){
    const {put}=await import('@vercel/blob');const blob=await put(`uploads/${filename}`,buffer,{access:'public',contentType:'image/webp',addRandomSuffix:false});url=blob.url;
  }else{await mkdir(path.join(root,'public/uploads'),{recursive:true});await writeFile(path.join(root,'public/uploads',filename),buffer);url=`/uploads/${filename}`;}
  await audit(req,'Enviou imagem');res.json({url});
});

app.post('/solicitar-orcamento',rateLimit({windowMs:60000,limit:30,standardHeaders:'draft-8',legacyHeaders:false}),async(req,res)=>{
  const fields=['name','city','service','description'];
  if(fields.some(f=>typeof req.body[f]!=='string'||!req.body[f].trim()||req.body[f].length>(f==='description'?2000:200)))return res.status(400).send('Preencha todos os campos. Volte à página de contato para corrigir.');
  const {data}=await readContent();
  const message=`Olá! Vim pelo site da Mota e Motta e gostaria de um orçamento.\n\nNome: ${req.body.name.trim()}\nCidade: ${req.body.city.trim()}\nServiço: ${req.body.service.trim()}\nO que precisa: ${req.body.description.trim()}`;
  res.set('Cache-Control','no-store').redirect(303,waUrl(data.settings,message));
});
app.get('/robots.txt',async(_req,res)=>{const {data}=await readContent();const base=origin(data.settings);res.type('text/plain').send(base&&process.env.VERCEL_ENV!=='preview'?`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /solicitar-orcamento\nSitemap: ${base}/sitemap.xml\n`:'User-agent: *\nDisallow: /\n');});
app.get('/sitemap.xml',async(_req,res)=>{const {data}=await readContent();const base=origin(data.settings);res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${base?routes(data).map(r=>`<url><loc>${base}${r.path}</loc></url>`).join(''):''}</urlset>`);});
app.use(async(req,res)=>{
  const {data}=await readContent();
  if(req.method!=='GET'&&req.method!=='HEAD')return res.status(405).send('Método não permitido.');
  if(req.path.length>1&&req.path.endsWith('/'))return res.redirect(301,req.path.replace(/\/+$/,'')+(req.url.includes('?')?req.url.slice(req.url.indexOf('?')):''));
  const redirect=data.redirects.find(r=>r.from===req.path);if(redirect)return res.redirect(301,redirect.to);
  let route=routes(data).find(r=>r.path===req.path);
  if(!route){res.status(404);route={path:req.path,type:'404',entry:{title:'Vamos encontrar o caminho de volta?',intro:'Esta página não está disponível. Você pode conhecer nossos serviços ou falar com a equipe.',metaTitle:'Página não encontrada | Mota e Motta',metaDescription:'Encontre os serviços e canais oficiais da Mota e Motta.'}};}
  const model=context(data,route);
  if(!model.indexable)res.set('X-Robots-Tag','noindex, nofollow');
  res.set('Cache-Control','public, max-age=0, must-revalidate');
  // A página pronta fica guardada na Vercel: o visitante não espera o servidor nem o banco. Edições do painel aparecem em cerca de um minuto.
  if(route.type!=='404')res.set('Vercel-CDN-Cache-Control','s-maxage=60, stale-while-revalidate=86400');
  res.render(model.home?'home.njk':'page.njk',model);
});
app.use((error,req,res,_next)=>{
  const status=error.status|| (error.name==='ZodError'||error.name==='MulterError'?400:500);
  if(status===500)console.error('Falha da aplicação:',error.name);
  if(req.path.startsWith('/admin/api'))return res.status(status).json({error:status===500?'Não foi possível concluir. Verifique a configuração do servidor.':error.issues?error.issues.map(x=>`${x.path.join('.')}: ${x.message}`).join('; '):error.message});
  res.status(status).type('html').send('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Atendimento temporariamente indisponível</title><h1>Não foi possível carregar a página.</h1><p>Tente novamente em alguns instantes.</p><a href="/">Voltar ao início</a></html>');
});
export default app;
if(!process.env.VERCEL && process.env.NODE_ENV!=='test')app.listen(Number(process.env.PORT)||3000,process.env.HOST||'127.0.0.1',()=>console.log(`Site disponível em http://${process.env.HOST||'127.0.0.1'}:${process.env.PORT||3000}`));
