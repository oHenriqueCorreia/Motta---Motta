import { z } from 'zod';
const text = z.string().trim().max(20000);
const short = z.string().trim().max(300);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120);
const url = z.string().max(2048).refine(v => !v || /^https:\/\/[^\s]+$/.test(v), 'Use uma URL HTTPS.');
const image = z.string().max(2048).refine(v => !v || /^\/(?:images|uploads)\/[a-zA-Z0-9_./-]+\.(?:webp|avif|png|jpe?g)$/.test(v) || /^https:\/\/[^\s]+\.(?:webp|avif|png|jpe?g)(?:\?[^\s]*)?$/.test(v), 'Use uma imagem HTTPS ou um arquivo da biblioteca.');
const sections = z.array(z.object({ heading: short.min(1), text: text.min(1) }).strict()).max(30);
const faqs = z.array(z.object({ question: short.min(1), answer: text.min(1) }).strict()).max(30);
const base = { id: slug, published: z.boolean() };
const seo = { metaTitle: short.min(1), metaDescription: z.string().trim().min(1).max(500) };
const content = { title: short.min(1), slug, intro: text.min(1), sections, ...seo };
export const schemas = {
  settings: z.object({
    name: short.min(1), phone: z.string().regex(/^[+()\d\s-]{8,30}$/), whatsapp: z.string().regex(/^\d{10,15}$/),
    siteUrl: z.string().refine(v => !v || /^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(v),'Use somente a origem HTTPS, sem barra final.'),
    googleMaps: url, reviewUrl:url, instagram:url, facebook:url, hours:short,
    openingHours:z.array(z.string().regex(/^(?:(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?(?:,\s*)?)+\s\d{2}:\d{2}-\d{2}:\d{2}$/)).max(7),
    logo:image, heroImage:image, heroTitle:short.min(1), heroIntro:text.min(1), aboutText:text.min(1),
    gaId:z.string().regex(/^(?:G-[A-Z0-9]+)?$/),gtmId:z.string().regex(/^(?:GTM-[A-Z0-9]+)?$/),adsId:z.string().regex(/^(?:AW-\d+)?$/),adsLabel:z.string().regex(/^[a-zA-Z0-9_-]*$/),metaPixelId:z.string().regex(/^\d*$/),searchConsole:z.string().regex(/^[a-zA-Z0-9_-]*$/)
  }).strict(),
  services:z.object({...base,...content,category:z.enum(['eletrica','hidraulica','instalacoes','manutencao']),isCategory:z.boolean(),image,imageAlt:short.min(1),items:z.array(short.min(1)).max(40),benefits:z.array(short.min(1)).max(20),faqs}).strict(),
  cities:z.object({...base,slug,name:short.min(1),intro:text.min(1),sections,...seo}).strict(),
  pages:z.object({id:slug,title:short.min(1),intro:text,sections,...seo}).strict(),
  articles:z.object({...base,...content,category:short.min(1),image,imageAlt:short.min(1),date:z.iso.date()}).strict(),
  projects:z.object({...base,title:short.min(1),category:z.enum(['eletrica','hidraulica','instalacoes','manutencao']),description:text.min(1),city:short,image:image.refine(Boolean),beforeImage:image,afterImage:image,illustrative:z.boolean()}).strict().refine(x=>Boolean(x.beforeImage)===Boolean(x.afterImage),'Cadastre as duas imagens de antes e depois.').refine(x=>x.illustrative || Boolean(x.city),'Informe a cidade do trabalho real.'),
  reviews:z.object({...base,name:short.min(1),text:text.min(1),sourceUrl:url.refine(Boolean),authorized:z.literal(true),date:z.iso.date()}).strict(),
  faqs:z.object({...base,question:short.min(1),answer:text.min(1)}).strict(),
  redirects:z.object({id:slug,from:z.string().regex(/^\/[a-z0-9/-]*$/),to:z.string().regex(/^\/[a-z0-9/-]*$/)}).strict().refine(x=>x.from!==x.to,'O destino deve ser diferente da origem.')
};
export function validateContent(doc) {
  for (const [collection,schema] of Object.entries(schemas)) {
    if(collection==='settings') schema.parse(doc.settings);
    else z.array(schema).max(1000).parse(doc[collection]);
  }
  const paths = new Set(['/admin','/health','/solicitar-orcamento','/robots.txt','/sitemap.xml',...doc.pages.map(p=>p.id==='inicio'?'/':`/${p.id}`)]);
  for(const name of ['services','cities','articles']) {
    const ids=new Set();
    for(const row of doc[name]) {
      if(ids.has(row.id)) throw new Error('Identificador repetido.');
      ids.add(row.id);
      const path=`/${name==='articles'?'blog/':''}${row.slug}`;
      if(paths.has(path)) throw new Error(`URL repetida: ${path}`);
      paths.add(path);
    }
  }
  const redirectMap=new Map(doc.redirects.map(r=>[r.from,r.to]));
  for(const r of doc.redirects) {
    if(paths.has(r.from)) throw new Error('Um redirecionamento não pode substituir uma página existente.');
    const seen=new Set([r.from]); let next=r.to;
    while(redirectMap.has(next)) { if(seen.has(next)) throw new Error('Ciclo de redirecionamentos.'); seen.add(next);next=redirectMap.get(next); }
    if(!paths.has(next)) throw new Error('Destino do redirecionamento inexistente.');
  }
  return doc;
}
