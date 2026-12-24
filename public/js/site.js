/* O site funciona sem este arquivo: aqui ficam consentimento, medição, setas do trilho e o envio ao WhatsApp. */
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
$('#cookie-preferences')?.addEventListener('click',()=>{$('#cookie-banner').hidden=false;$('[data-consent]').focus()});
initializeTracking();
/* Todo clique no WhatsApp conta como contato (generate_lead) e dispara a conversão do Google Ads. */
document.addEventListener('click',event=>{
 const link=event.target.closest('[data-track]');if(!link)return;
 const placement=link.dataset.place||'conteudo';
 track(link.dataset.track,{placement});
 if(link.dataset.track==='whatsapp_click')track('generate_lead',{method:'whatsapp_click',placement});
});
$('#quote-form')?.addEventListener('submit',event=>{
 event.preventDefault();const form=event.currentTarget,values=new FormData(form),value=name=>values.get(name).trim();
 const message=`Olá! Vim pelo site da Mota e Motta e gostaria de um orçamento.\n\nNome: ${value('name')}\nCidade: ${value('city')}\nServiço: ${value('service')}\nO que precisa: ${value('description')}`;
 track('form_submit',{form_id:'quote'});track('generate_lead',{method:'formulario'});
 form.querySelector('.form-status').textContent='Abrindo o WhatsApp. Confira a mensagem e toque em enviar.';
 location.assign(`https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(message)}`);
});

const header=$('#topo');
if(document.body.classList.contains('inicio')){const paint=()=>header.classList.toggle('solido',scrollY>40);addEventListener('scroll',paint,{passive:true});paint()}

const calm=matchMedia('(prefers-reduced-motion: reduce)');
function pauseLabel(button,stopped,what){button.classList.toggle('parado',stopped);button.setAttribute('aria-label',`${stopped?'Reproduzir':'Pausar'} ${what}`)}

/* Vídeo do topo: a foto aparece primeiro e o vídeo só baixa depois que a página carregou. Quem pede menos movimento ou economia de dados fica com a foto. */
const video=$('#hero-video'),videoButton=$('#hero-pausa');
if(video&&!calm.matches&&!navigator.connection?.saveData){
 const phone=matchMedia('(max-width: 767px)');let stopped=false,visible=true;
 const play=()=>{if(!stopped&&visible&&!document.hidden)video.play().catch(()=>{})};
 const load=()=>{video.classList.remove('tocando');video.src=phone.matches?video.dataset.srcCelular:video.dataset.src;video.muted=true;play()};
 video.addEventListener('playing',()=>{video.classList.add('tocando');videoButton.hidden=false});
 videoButton.addEventListener('click',()=>{stopped=!stopped;pauseLabel(videoButton,stopped,'vídeo');if(stopped)video.pause();else play()});
 const start=()=>setTimeout(()=>{load();phone.addEventListener('change',load);new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)play();else video.pause()}).observe(video);document.addEventListener('visibilitychange',play)},200);
 if(document.readyState==='complete')start();else addEventListener('load',start,{once:true});
}

/* Carrossel sem fim. Sozinho, ele anda por uma animação de transform, feita pela placa de vídeo, sem JavaScript a cada quadro.
   Quando a pessoa arrasta, usa as setas ou o teclado, a mesma posição passa para a rolagem normal e depois volta. */
const rail=$('#trilho');
function startRail(){
 const track=$('#trilho-lista'),cards=[...track.children],pause=$('#trilho-pausa'),SPEED=38;
 const inert=document.implementation.createHTMLDocument('');
 const copy=card=>{const clone=inert.importNode(card,true);clone.setAttribute('aria-hidden','true');clone.querySelectorAll('a').forEach(a=>{a.tabIndex=-1;a.removeAttribute('id')});const img=clone.querySelector('img');img.dataset.src=img.getAttribute('src');img.dataset.srcset=img.getAttribute('srcset');img.removeAttribute('srcset');img.src='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';return clone};
 /* Repete só os cartões das pontas: o bastante para encher a tela e aguentar uma puxada forte com o dedo. */
 const extra=Math.max(10,Math.ceil(Math.max(innerWidth,screen.width)/cards[0].offsetWidth)+2),total=cards.length;
 const before=document.createDocumentFragment(),after=document.createDocumentFragment();
 for(let i=0;i<extra;i++){before.prepend(copy(cards[(total*extra-1-i)%total]));after.append(copy(cards[i%total]))}
 const firstCopy=after.firstElementChild;
 track.prepend(before);track.append(after);rail.classList.add('em-loop');
 let turn=0,base=0,motion=null,timer=0,touching=false,stopped=calm.matches,visible=false;
 const offset=()=>motion?base+(motion.effect.getComputedTiming().progress||0)*turn:0;
 const wrap=value=>base+((value-base)%turn+turn)%turn;
 const release=()=>{if(!motion)return;const at=rail.scrollLeft+offset();motion.cancel();motion=null;rail.scrollLeft=wrap(at)};
 const run=()=>{
  if(motion||stopped||touching||!turn||rail.querySelector(':focus-visible')||rail.matches(':focus-visible'))return;
  const at=wrap(rail.scrollLeft)-base,duration=turn/SPEED*1000;
  motion=track.animate([{transform:`translate3d(${-base}px,0,0)`},{transform:`translate3d(${-base-turn}px,0,0)`}],{duration,iterations:Infinity});
  motion.currentTime=at/turn*duration;rail.scrollLeft=0;if(!visible)motion.pause();
 };
 const settle=time=>{clearTimeout(timer);timer=setTimeout(()=>{if(touching)return;if(!motion)rail.scrollLeft=wrap(rail.scrollLeft);run()},time)};
 const hold=time=>{release();settle(time)};
 const measure=()=>{
  const at=turn?(wrap(rail.scrollLeft+offset())-base)/turn:0,moving=Boolean(motion);motion?.cancel();motion=null;
  turn=firstCopy.offsetLeft-cards[0].offsetLeft;base=cards[0].offsetLeft-$('.servicos-cabeca').getBoundingClientRect().left;
  rail.scrollLeft=base+at*turn;if(moving)run();
 };
 rail.addEventListener('touchstart',()=>{touching=true;hold(0)},{passive:true});
 for(const name of ['touchend','touchcancel'])rail.addEventListener(name,()=>{touching=false;settle(700)},{passive:true});
 rail.addEventListener('wheel',event=>{if(Math.abs(event.deltaX)>Math.abs(event.deltaY))hold(700)},{passive:true});
 rail.addEventListener('focusin',()=>hold(500));rail.addEventListener('focusout',()=>settle(500));rail.addEventListener('keydown',()=>hold(700));
 rail.addEventListener('scroll',()=>{if(!motion){settle(300);loadAhead()}},{passive:true});
 $$('[data-seta]').forEach(button=>button.addEventListener('click',()=>{release();rail.scrollLeft=wrap(rail.scrollLeft);settle(900);rail.scrollBy({left:Number(button.dataset.seta)*(turn/cards.length)*(rail.clientWidth>900?2:1),behavior:calm.matches?'auto':'smooth'})}));
 pauseLabel(pause,stopped,'carrossel');
 pause.addEventListener('click',()=>{stopped=!stopped;pauseLabel(pause,stopped,'carrossel');if(stopped)release();else run()});
 new ResizeObserver(measure).observe(rail);measure();run();
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)motion?.pause();else if(motion)motion.play();else settle(0)}).observe(rail);
 /* As fotos entram aos poucos, bem antes de aparecer, e as repetições do mesmo cartão carregam juntas. */
 const photos=[...track.querySelectorAll('img')],key=img=>img.dataset.src||img.getAttribute('src'),waiting=new Set(photos.map(key));let near=false,lastCheck=0;
 function loadAhead(force){
  if(!near||!waiting.size||(!force&&performance.now()-lastCheck<150))return;lastCheck=performance.now();
  const wanted=new Set(photos.filter(img=>{const box=img.getBoundingClientRect();return box.right>-900&&box.left<innerWidth+1500}).map(key));
  for(const img of photos)if(waiting.has(key(img))&&wanted.has(key(img))){img.loading='eager';if(img.dataset.src){img.srcset=img.dataset.srcset;img.src=img.dataset.src}}
  for(const src of wanted)waiting.delete(src);
 }
 new IntersectionObserver(([entry])=>{near=entry.isIntersecting;loadAhead(true)},{rootMargin:'600px'}).observe(rail);
 const loader=setInterval(()=>{loadAhead(true);if(!waiting.size)clearInterval(loader)},5000);
}
if(rail){
 $('.setas').hidden=false;
 /* Montado depois do carregamento, para não disputar com a primeira imagem da página. */
 const idle=()=>window.requestIdleCallback?requestIdleCallback(startRail,{timeout:1000}):setTimeout(startRail,200);
 if(document.readyState==='complete')idle();else addEventListener('load',idle,{once:true});
}
