/* All public interactions are progressive enhancements over server-rendered HTML. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const storage={get(key,session=false){try{return (session?sessionStorage:localStorage).getItem(key)}catch{return null}},set(key,value,session=false){try{(session?sessionStorage:localStorage).setItem(key,value)}catch{}},remove(key,session=false){try{(session?sessionStorage:localStorage).removeItem(key)}catch{}}};
let consent=null;try{consent=JSON.parse(storage.get('mm-consent'))}catch{}
if(!consent||consent.version!==1||Date.now()-consent.at>180*86400000)consent=null;
const config=JSON.parse($('#tracking-config')?.textContent||'{}');
const loaded=new Set();
function script(src){if(loaded.has(src))return;loaded.add(src);const el=document.createElement('script');el.async=true;el.src=src;document.head.append(el)}
function captureCampaign(){
 if(!consent?.analytics)return;
 const search=new URLSearchParams(location.search),campaign={};
 for(const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'])if(search.has(key))campaign[key]=search.get(key).slice(0,100);
 if(Object.keys(campaign).length)storage.set('mm-campaign',JSON.stringify(campaign),true);
}
function initializeTracking(){
 if(!consent?.analytics&&!consent?.marketing)return;
 window.dataLayer=window.dataLayer||[];
 window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};
 window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 window.gtag('consent','update',{analytics_storage:consent.analytics?'granted':'denied',ad_storage:consent.marketing?'granted':'denied',ad_user_data:consent.marketing?'granted':'denied',ad_personalization:consent.marketing?'granted':'denied'});
 const cleanLocation=location.origin+location.pathname;
 if(config.gtmId){window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});script(`https://www.googletagmanager.com/gtm.js?id=${config.gtmId}`)}
 else{
  const id=consent.analytics&&config.gaId||consent.marketing&&config.adsId;
  if(id){script(`https://www.googletagmanager.com/gtag/js?id=${id}`);window.gtag('js',new Date());}
  if(consent.analytics&&config.gaId)window.gtag('config',config.gaId,{page_location:cleanLocation,page_referrer:document.referrer?new URL(document.referrer).origin:''});
  if(consent.marketing&&config.adsId)window.gtag('config',config.adsId);
 }
 if(consent.marketing&&config.metaPixelId&&!config.gtmId){
  const fbq=window.fbq=function(){fbq.callMethod?fbq.callMethod.apply(fbq,arguments):fbq.queue.push(arguments)};fbq.queue=[];fbq.loaded=true;fbq.version='2.0';window._fbq=fbq;
  script('https://connect.facebook.net/en_US/fbevents.js');fbq('init',config.metaPixelId);fbq('track','PageView');
 }
 captureCampaign();
 if(document.body.dataset.page==='service')track('service_view',{service:document.body.dataset.service});
 if(document.body.dataset.page==='contato')track('contact_view');
}
function track(event,details={}){
 if(!consent?.analytics&&!consent?.marketing)return;
 let campaign={};if(consent.analytics){try{campaign=JSON.parse(storage.get('mm-campaign',true)||'{}')}catch{}}
 const data={event,page_path:location.pathname,...details,...campaign};
 if(config.gtmId)window.dataLayer?.push(data);
 else if(consent.analytics&&config.gaId)window.gtag?.('event',event,{...details,...campaign,page_location:location.origin+location.pathname});
 if(event==='generate_lead'&&consent.marketing&&!config.gtmId){if(config.adsId&&config.adsLabel)window.gtag?.('event','conversion',{send_to:`${config.adsId}/${config.adsLabel}`});window.fbq?.('track','Lead');}
}
function removeOptionalCookies(){
 for(const cookie of document.cookie.split(';')){const name=cookie.split('=')[0].trim();if(!/^(_ga|_gid|_gat|_gcl|_fbp|_fbc)/.test(name))continue;const parts=location.hostname.split('.');document.cookie=`${name}=; Max-Age=0; path=/`;for(let i=0;i<parts.length-1;i++)document.cookie=`${name}=; Max-Age=0; path=/; domain=.${parts.slice(i).join('.')}`;}
}
function saveConsent(analytics,marketing){
 const prior=consent;consent={version:1,analytics,marketing,at:Date.now()};storage.set('mm-consent',JSON.stringify(consent));$('#cookie-banner').hidden=true;
 if(prior){if(!analytics)storage.remove('mm-campaign',true);removeOptionalCookies();location.reload();return;}
 initializeTracking();
}
$('#cookie-banner').hidden=Boolean(consent);
$$('[data-consent]').forEach(button=>button.addEventListener('click',()=>saveConsent(button.dataset.consent==='all',button.dataset.consent==='all')));
$('#cookie-customize')?.addEventListener('click',()=>{$('#cookie-options').hidden=!$('#cookie-options').hidden;});
$('#save-cookie-options')?.addEventListener('click',()=>saveConsent($('#consent-analytics').checked,$('#consent-marketing').checked));
$('#cookie-preferences')?.addEventListener('click',()=>{$('#cookie-banner').hidden=false;$('#consent-analytics').checked=Boolean(consent?.analytics);$('#consent-marketing').checked=Boolean(consent?.marketing);$('#cookie-customize').focus();});
initializeTracking();
$$('[data-track]').forEach(a=>a.addEventListener('click',()=>track(a.dataset.track,{placement:a.closest('header')?'header':a.closest('footer')?'footer':'content'})));

const menu=$('.menu-toggle'),nav=$('#main-nav');
function closeMenu(){menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Abrir menu');nav?.classList.remove('is-open')}
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');nav.classList.toggle('is-open',open)});
$$('.nav-dropdown').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('.nav-dropdown').filter(other=>other!==d).forEach(other=>other.open=false)}));
document.addEventListener('click',e=>{if(!e.target.closest('.nav-dropdown'))$$('.nav-dropdown').forEach(d=>d.open=false);if(!e.target.closest('.site-header'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(nav?.classList.contains('is-open')){closeMenu();menu.focus()}$$('.nav-dropdown').forEach(d=>d.open=false)}});
matchMedia('(min-width:1001px)').addEventListener('change',closeMenu);

$$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
 $$('[data-filter]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});
 const cards=$$('.project-card');cards.forEach(card=>card.hidden=button.dataset.filter!=='all'&&card.dataset.category!==button.dataset.filter);
 $('#gallery-empty').hidden=cards.some(card=>!card.hidden);
}));
const gallery=$('#gallery-dialog');let galleryTrigger;
$$('.project-open').forEach(button=>button.addEventListener('click',()=>{
 galleryTrigger=button;const data=button.dataset;
 $('#gallery-title').textContent=data.title;$('#gallery-description').textContent=data.description;$('#gallery-city').textContent=data.city?`Atendimento em ${data.city}`:data.illustrative==='true'?'Imagem ilustrativa; não representa um trabalho realizado pela empresa.':'';
 const comparison=Boolean(data.before&&data.after);$('.comparison').hidden=!comparison;$('.lightbox-image').hidden=comparison;
 if(comparison){$('#comparison-before').src=data.before;$('#comparison-after').src=data.after;$('#comparison-range').value='50';$('#comparison-before').style.clipPath='inset(0 50% 0 0)';}
 else{$('#gallery-image').src=data.image;$('#gallery-image').alt=data.title+(data.illustrative==='true'?' — imagem ilustrativa':'');}
 gallery.showModal();document.body.style.overflow='hidden';
}));
gallery?.querySelector('.dialog-close').addEventListener('click',()=>gallery.close());
gallery?.addEventListener('click',event=>{if(event.target===gallery){const bounds=gallery.getBoundingClientRect();if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)gallery.close()}});
gallery?.addEventListener('close',()=>{document.body.style.overflow='';galleryTrigger?.focus()});
$('#comparison-range')?.addEventListener('input',event=>$('#comparison-before').style.clipPath=`inset(0 ${100-Number(event.target.value)}% 0 0)`);
const normalized=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filterArticles(){const query=normalized($('#blog-search').value),category=$('#blog-category').value;let count=0;$$('.article-card').forEach(card=>{card.hidden=!(normalized(card.dataset.search).includes(query)&&(category==='all'||category===card.dataset.category));if(!card.hidden)count++});$('#blog-empty').hidden=count>0;$('#blog-count').textContent=`${count} ${count===1?'orientação encontrada':'orientações encontradas'}`;}
$('#blog-search')?.addEventListener('input',filterArticles);$('#blog-category')?.addEventListener('change',filterArticles);
$('#load-map')?.addEventListener('click',()=>{const frame=document.createElement('iframe');frame.title='Mapa da região de Araranguá, Santa Catarina';frame.src='https://www.google.com/maps?q=Ararangu%C3%A1%2C%20Santa%20Catarina&z=10&output=embed';frame.loading='lazy';frame.referrerPolicy='no-referrer';$('#region-map').replaceChildren(frame)});
$('#quote-form')?.addEventListener('submit',event=>{
 event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;const values=new FormData(form);
 const message=`Olá! Vim pelo site da Mota e Motta e gostaria de solicitar um orçamento.\n\nNome: ${values.get('name').trim()}\nTelefone: ${values.get('phone').trim()}\nCidade: ${values.get('city').trim()}\nServiço: ${values.get('service').trim()}\nDescrição: ${values.get('description').trim()}`;
 track('form_submit',{form_id:'quote'});track('generate_lead',{method:'whatsapp_handoff'});track('whatsapp_click',{placement:'quote_form'});
 form.querySelector('.form-status').textContent='Abrindo o WhatsApp com sua mensagem. Revise e envie para concluir a solicitação.';
 window.location.assign(`https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(message)}`);
});
/* Hero: rotate service photos inside the house frame. Stops on the pause button, hidden tabs and reduced motion. */
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const slides=$$('#hero-slides img'),slideLabel=$('#hero-slide-label'),pauseButton=$('#hero-pause');
if(slides.length>1&&pauseButton){
 let index=0,timer=null,paused=reduceMotion.matches;
 const show=next=>{if(!slides[(next+slides.length)%slides.length].complete)return;slides[index].classList.remove('is-active');index=(next+slides.length)%slides.length;slides[index].classList.add('is-active');if(slideLabel)slideLabel.textContent=slides[index].dataset.label||''};
 const start=()=>{clearInterval(timer);timer=null;if(!paused&&!document.hidden)timer=setInterval(()=>show(index+1),4500)};
 const render=()=>{pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.classList.toggle('is-paused',paused)};
 const loadSlides=()=>slides.forEach(img=>{if(img.dataset.src&&!img.src)img.src=img.dataset.src});
 if(document.readyState==='complete')loadSlides();else addEventListener('load',loadSlides,{once:true});
 pauseButton.hidden=false;render();
 pauseButton.addEventListener('click',()=>{paused=!paused;render();start()});
 document.addEventListener('visibilitychange',start);
 start();
}
/* Reveal cards and steps once as they enter the viewport. Content stays visible without JS or with reduced motion. */
if('IntersectionObserver' in window&&!reduceMotion.matches){
 const items=$$('.reveal,.reveal-group>*');
 document.documentElement.classList.add('motion');
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{rootMargin:'0px 0px -8% 0px'});
 items.forEach((item,i)=>{item.style.setProperty('--delay',`${(i%4)*80}ms`);observer.observe(item)});
}
