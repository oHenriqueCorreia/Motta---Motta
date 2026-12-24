export const categoryNames={eletrica:'Elétrica',hidraulica:'Hidráulica',instalacoes:'Instalações',manutencao:'Manutenção'};
const paths={
  phone:'M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L9 11a16 16 0 0 0 4 4l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  check:'m5 12 4 4L19 6',
  house:'m3 10 9-7 9 7v10H3z M9 20v-7h6v7',
  eletrica:'m13 2-9 12h7l-1 8 10-12h-7z',
  hidraulica:'M12 2S4 11 4 15a8 8 0 0 0 16 0c0-4-8-13-8-13z M8 15a4 4 0 0 0 4 4',
  instalacoes:'M3 3h18v14H3z M8 21h8 M12 17v4',
  manutencao:'m14.7 6.3 3 3 3.2-3.2a6 6 0 0 1-7.6 7.6L5 22l-3-3 8.3-8.3a6 6 0 0 1 7.6-7.6z',
  chat:'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z',
  calendar:'M4 5h16v16H4z M16 3v4 M8 3v4 M4 11h16',
  clipboard:'M9 4H5v17h14V4h-4 M9 2h6v5H9z M8 12h8 M8 16h6',
  clock:'M12 8v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  plus:'M12 5v14 M5 12h14',
  close:'m6 6 12 12 M18 6 6 18',
  menu:'M3 6h18 M3 12h18 M3 18h18',
  chevron:'m6 9 6 6 6-6',
  pause:'M9 5v14 M15 5v14',
  play:'M7 4.5v15l12-7.5z',
  shield:'m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6z M8 12l3 3 5-6'
};
const whatsappIcon='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="icon"><path d="M12.04 2.5a9.43 9.43 0 0 0-8.1 14.26L2.5 21.5l4.86-1.4a9.43 9.43 0 1 0 4.68-17.6Zm0 17.2a7.8 7.8 0 0 1-3.98-1.09l-.29-.17-2.88.83.84-2.8-.19-.3a7.78 7.78 0 1 1 6.5 3.53Zm4.27-5.83c-.23-.12-1.38-.68-1.6-.76-.21-.08-.37-.12-.53.12-.15.23-.6.76-.74.92-.14.15-.27.17-.5.06-.24-.12-1-.37-1.9-1.17a7.1 7.1 0 0 1-1.31-1.64c-.14-.24 0-.36.1-.48.11-.1.24-.27.36-.41.12-.14.16-.23.24-.39.08-.15.04-.29-.02-.41-.06-.12-.53-1.27-.72-1.74-.19-.46-.39-.4-.53-.4h-.45a.87.87 0 0 0-.63.29 2.65 2.65 0 0 0-.83 1.97c0 1.16.85 2.29.97 2.44.12.16 1.67 2.55 4.05 3.58.57.24 1 .39 1.35.5.57.18 1.08.15 1.49.1.45-.07 1.38-.57 1.58-1.12.2-.54.2-1.01.13-1.11-.06-.1-.21-.16-.45-.28Z"/></svg>';
// Browsers keep CSS and JS for days; the version in the URL changes on every deployment.
export const assetVersion=String(process.env.VERCEL_GIT_COMMIT_SHA||process.env.VERCEL_DEPLOYMENT_ID||Date.now()).slice(-8);
// Texts from the first version of the site still stored in the panel's database. Anything edited in the panel wins.
const previousDefaults={
 heroTitle:['Marido de aluguel em Araranguá: soluções para sua casa em um só lugar','Marido de aluguel em Araranguá e região'],
 heroIntro:['Reparos elétricos, hidráulicos, instalações e manutenção residencial. Conte com a Mota e Motta para resolver os pequenos problemas do dia a dia.','Elétrica, hidráulica, instalações e pequenos reparos. Mande uma foto pelo WhatsApp e peça seu orçamento.']
};
// Home carousel. "page" is the service page that details each item; the card only shows while that page is published.
const highlights=[
 ['Instalação de chuveiro','Chuveiro novo ou troca do antigo.','chuveiro','instalacao-de-chuveiro'],
 ['Troca de torneira','Cozinha, banheiro ou área de serviço.','torneira','troca-de-torneira'],
 ['Instalação de suporte de TV','A TV na parede, na altura certa.','tv','instalacao-de-suporte-de-tv'],
 ['Instalação de ventilador','Ventilador de teto ou de parede.','ventilador','instalacao-de-ventilador'],
 ['Montagem de móveis','Móveis novos ou depois da mudança.','moveis','instalacoes-residenciais'],
 ['Reparo de vazamento','Pias, conexões e tubos aparentes.','vazamento','servicos-hidraulicos'],
 ['Troca de tomada','Tomadas soltas, antigas ou danificadas.','tomadas','servicos-eletricos'],
 ['Instalação de prateleira','Bem fixada e no nível.','prateleira','instalacoes-residenciais'],
 ['Troca de fechadura','Portas internas e externas.','fechadura','manutencao-residencial'],
 ['Instalação de luminária','Plafons, pendentes e spots.','luminaria','servicos-eletricos'],
 ['Conserto de descarga','Descarga fraca, travada ou vazando.','descarga','servicos-hidraulicos'],
 ['Instalação de cortina','Varões, trilhos e suportes.','cortina','instalacoes-residenciais'],
 ['Pequenas pinturas','Retoques e acabamentos.','pintura','manutencao-residencial'],
 ['Instalação de interruptor','Troca do antigo ou ponto já existente.','interruptor','servicos-eletricos'],
 ['Troca de sifão','Pia de cozinha ou banheiro.','sifao','servicos-hidraulicos'],
 ['Instalação de quadro','Alinhado e na altura que você quer.','quadro','instalacoes-residenciais'],
 ['Reparo em porta','Dobradiças, folgas e portas raspando.','porta','manutencao-residencial'],
 ['Troca de disjuntor','Avaliação e troca no quadro de luz.','disjuntor','servicos-eletricos'],
 ['Instalação de ducha','Ducha higiênica no banheiro.','ducha','servicos-hidraulicos'],
 ['Instalação de varal','Varal de parede ou de teto.','varal','instalacoes-residenciais'],
 ['Aplicação de silicone','Vedação de pias, cubas e bancadas.','silicone','manutencao-residencial'],
 ['Instalação de campainha','Modelos simples ou com vídeo.','campainha','servicos-eletricos'],
 ['Instalação de registro','Troca de registros e acabamentos.','registro','servicos-hidraulicos'],
 ['Instalação de acessórios','Porta-toalhas, ganchos e suportes.','acessorios','instalacoes-residenciais'],
 ['Ajuste de armário','Portas desalinhadas e dobradiças.','armario','manutencao-residencial'],
 ['Instalação de sensor','Sensor de presença para iluminação.','sensor','servicos-eletricos'],
 ['Pequenos reparos hidráulicos','Trocas, ajustes e conexões.','hidraulica','servicos-hidraulicos'],
 ['Manutenção de apartamento','Consertos e ajustes em uma só visita.','apartamento','manutencao-residencial'],
 ['Lista de reparos','Vários consertos? Mande tudo junto.','reparos','marido-de-aluguel']
];
export function icon(name){if(name==='whatsapp')return whatsappIcon;return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="icon"><path d="${paths[name]||paths.house}"/></svg>`;}
export const waUrl=(settings,message='Olá! Encontrei a Mota e Motta pelo site e gostaria de solicitar um orçamento.')=>`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`;
export function origin(settings){return (process.env.SITE_URL||settings.siteUrl||(process.env.VERCEL_ENV==='production'&&process.env.VERCEL_PROJECT_PRODUCTION_URL?`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`:'')).replace(/\/$/,'');}
export function routes(data){return [ ...data.pages.map(p=>({path:p.id==='inicio'?'/':`/${p.id}`,type:p.id,entry:p})),...data.services.filter(x=>x.published).map(entry=>({path:`/${entry.slug}`,type:'service',entry})),...data.cities.filter(x=>x.published).map(entry=>({path:`/${entry.slug}`,type:'city',entry})),...data.articles.filter(x=>x.published).map(entry=>({path:`/blog/${entry.slug}`,type:'article',entry})) ];}
export function context(data,route) {
 const settings={...data.settings};
 for(const [key,[old,current]] of Object.entries(previousDefaults))if(settings[key]===old)settings[key]=current;
 const base=origin(settings),canonical=base?`${base}${route.path}`:'',entry=route.entry;
 const services=data.services.filter(s=>s.published),categories=services.filter(s=>s.isCategory).map(s=>({...s,summary:s.items.slice(0,3).map((item,i)=>i?item[0].toLowerCase()+item.slice(1):item).join(', ')})),cities=data.cities.filter(c=>c.published),articles=data.articles.filter(a=>a.published);
 const home=route.type==='inicio', title=home?settings.heroTitle:route.type==='city'?`Marido de aluguel em ${entry.name}`:route.type==='service'&&entry.slug!=='marido-de-aluguel'&&cities.length?`${entry.title} em ${cities[0].name}`:entry.title;
 const breadcrumbs=[{name:'Início',url:'/'}];
 if(route.type==='service')breadcrumbs.push({name:'Serviços',url:'/servicos'});
 if(route.type==='city')breadcrumbs.push({name:'Áreas de atendimento',url:'/areas-de-atendimento'});
 if(route.type==='article')breadcrumbs.push({name:'Blog',url:'/blog'});
 if(!home) breadcrumbs.push({name:route.type==='city'?entry.name:entry.title,url:route.path});
 const faqs=route.type==='service'?entry.faqs:route.type==='city'?data.faqs.filter(f=>f.published&&[3,4,5,6,9,10].some(i=>f.id===`faq-${i}`)):data.faqs.filter(f=>f.published);
 // The home shows only the four questions that matter most before asking for a quote.
 const mainFaqs=[5,6,9,10].map(i=>faqs.find(f=>f.id===`faq-${i}`)).filter(Boolean),homeFaqs=mainFaqs.length===4?mainFaqs:faqs.slice(0,4);
 // Specific services use their own photo unless another one was chosen in the panel.
 const ownPhoto=highlights.find(([, , ,page])=>page===entry.slug&&!entry.isCategory&&page!=='marido-de-aluguel'),photo=ownPhoto&&entry.image===`/images/${entry.category}.webp`?`/images/servicos/${ownPhoto[2]}.webp?v=${assetVersion}`:entry.image;
 const shownFaqs=home?homeFaqs:faqs;
 const quote=subject=>waUrl(settings,`Olá! Vim pelo site da Mota e Motta e gostaria de um orçamento: ${subject}.`);
 const cards=highlights.filter(([, , ,page])=>services.some(s=>s.slug===page)).map(([name,text,image,page])=>({key:image,name,text,image:`/images/servicos/${image}.webp?v=${assetVersion}`,imageSmall:`/images/servicos/${image}-600.webp?v=${assetVersion}`,page:`/${page}`,wa:quote(name)}));
 const pageWa=route.type==='service'?quote(entry.title):route.type==='city'?waUrl(settings,`Olá! Vim pelo site da Mota e Motta e gostaria de um orçamento em ${entry.name}.`):waUrl(settings);
 const organization={'@type':['HomeAndConstructionBusiness','Organization'],...(base?{'@id':`${base}/#business`,url:base,logo:new URL(settings.logo,base).href}:{}),name:settings.name,telephone:`+${settings.whatsapp}`,areaServed:cities.map(c=>({'@type':'City',name:c.name})),sameAs:[settings.googleMaps,settings.instagram,settings.facebook].filter(Boolean),...(settings.openingHours.length?{openingHours:settings.openingHours}:{})};
 const graph=[organization,{'@type':'WebSite',name:settings.name,inLanguage:'pt-BR',...(base?{url:base,'@id':`${base}/#website`}:{})}];
 if(canonical&&!home)graph.push({'@type':'BreadcrumbList',itemListElement:breadcrumbs.map((b,i)=>({'@type':'ListItem',position:i+1,name:b.name,item:base+b.url}))});
 if(['service','city'].includes(route.type))graph.push({'@type':'Service',name:title,description:entry.intro,provider:base?{'@id':`${base}/#business`}:{'@type':'Organization',name:settings.name},areaServed:route.type==='city'?{'@type':'City',name:entry.name}:organization.areaServed,...(canonical?{url:canonical}:{})});
 if(route.type==='article')graph.push({'@type':'Article',headline:entry.title,description:entry.intro,datePublished:`${entry.date}T09:00:00-03:00`,author:{'@type':'Organization',name:settings.name,...(base?{url:base}:{})},...(base?{image:new URL(entry.image,base).href,mainEntityOfPage:canonical}:{})});
 if(['inicio','service','city'].includes(route.type)&&shownFaqs.length)graph.push({'@type':'FAQPage',mainEntity:shownFaqs.map(f=>({'@type':'Question',name:f.question,acceptedAnswer:{'@type':'Answer',text:f.answer}}))});
 return {settings,route,entry,photo,title,home,canonical,indexable:Boolean(base)&&process.env.VERCEL_ENV!=='preview'&&route.type!=='404',metaTitle:entry.metaTitle,metaDescription:entry.metaDescription,ogImage:base?new URL(entry.image||(settings.heroImage==='/images/hero.webp'?'/images/compartilhar.jpg':settings.heroImage),base).href:'',breadcrumbs,services,categories,cities,articles,projects:data.projects.filter(p=>p.published),hasRealProjects:data.projects.some(p=>p.published&&!p.illustrative),reviews:data.reviews.filter(r=>r.published&&r.authorized),faqs:shownFaqs,cards,assetVersion,wa:pageWa,phone:`tel:+${settings.whatsapp}`,year:new Date().getFullYear(),schema:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c'),tracking:JSON.stringify({gaId:settings.gaId,gtmId:settings.gtmId,adsId:settings.adsId,adsLabel:settings.adsLabel,metaPixelId:settings.metaPixelId}).replace(/</g,'\\u003c')};
}
