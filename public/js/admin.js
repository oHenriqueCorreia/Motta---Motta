const $=s=>document.querySelector(s);
let state,collection='services',selected=0,dirty=false;
const labels={settings:'Informações comerciais',pages:'Páginas e SEO',services:'Serviços',cities:'Cidades atendidas',projects:'Trabalhos realizados',articles:'Blog',reviews:'Avaliações reais',faqs:'Perguntas frequentes',redirects:'Redirecionamentos',media:'Biblioteca de imagens',users:'Usuários e permissões',password:'Minha senha',audit:'Histórico',export:'Exportar conteúdo'};
const help={settings:'Configure os dados reais, redes sociais e integrações. Campos opcionais vazios não aparecem no site.',pages:'Edite títulos, introduções, metadados e seções complementares. A página inicial usa os textos de Informações comerciais.',services:'Crie ou edite páginas de serviços. Desmarque Publicado para retirar um serviço do site.',cities:'Publique somente municípios com atendimento confirmado. Revise o conteúdo local antes de publicar.',projects:'Cadastre fotos reais autorizadas ou mantenha a identificação de imagem ilustrativa. Antes e depois exige as duas fotos.',articles:'Conteúdos renderizados no servidor. Use seções com títulos e texto; não insira código HTML.',reviews:'Publique apenas avaliações reais, com fonte e autorização. Não há avaliações ou notas fictícias.',faqs:'Perguntas exibidas na página inicial e utilizadas nos dados estruturados.',redirects:'Crie redirecionamentos 301 de caminhos antigos para páginas existentes. Não use URLs externas.',media:'Envie JPG, PNG, WebP ou AVIF de até 4 MB. A imagem será convertida para WebP; copie a URL para um campo de fotografia.',users:'Administradores editam configurações e gerenciam acessos. Editores gerenciam o conteúdo e as imagens.',audit:'Últimas alterações realizadas no painel. O histórico não registra senhas nem dados dos formulários de orçamento.'};
const names={id:'Identificador interno',slug:'URL amigável (sem barra)',title:'Título',name:'Nome',intro:'Introdução',category:'Categoria',published:'Publicado no site',isCategory:'Categoria principal na página inicial',image:'Fotografia',imageAlt:'Descrição da fotografia para acessibilidade',items:'Serviços incluídos',benefits:'Benefícios',sections:'Seções de conteúdo',heading:'Título da seção',text:'Texto',faqs:'Perguntas frequentes',question:'Pergunta',answer:'Resposta',metaTitle:'Título SEO',metaDescription:'Descrição SEO',city:'Cidade do atendimento',description:'Descrição do trabalho',beforeImage:'Foto de antes (opcional)',afterImage:'Foto de depois (opcional)',illustrative:'Esta imagem é ilustrativa',sourceUrl:'Link da avaliação original',authorized:'Tenho autorização para publicar esta avaliação real',date:'Data',from:'Caminho antigo',to:'Caminho de destino',phone:'Telefone para exibição',whatsapp:'WhatsApp com DDI e DDD (somente números)',siteUrl:'URL oficial HTTPS (sem barra final)',googleMaps:'Perfil oficial do Google',reviewUrl:'Link oficial para solicitar avaliações',instagram:'Instagram',facebook:'Facebook',hours:'Horário de atendimento (texto)',openingHours:'Horários Schema.org (ex.: Mo-Fr 08:00-18:00)',logo:'Logotipo',heroImage:'Fotografia da primeira dobra',heroTitle:'Título principal da página inicial',heroIntro:'Descrição principal da página inicial',aboutText:'Texto sobre a empresa',gaId:'Google Analytics 4 (G-...)',gtmId:'Google Tag Manager (GTM-...)',adsId:'Google Ads (AW-...)',adsLabel:'Rótulo da conversão Google Ads',metaPixelId:'Meta Pixel (somente números)',searchConsole:'Código de verificação do Search Console'};
const imageFields=['image','logo','heroImage','beforeImage','afterImage'];
const longFields=['intro','text','description','answer','metaDescription','heroIntro','aboutText'];
const categoryOptions={eletrica:'Elétrica',hidraulica:'Hidráulica',instalacoes:'Instalações',manutencao:'Manutenção'};
function element(tag,attrs={},children=[]){const node=document.createElement(tag);for(const [key,value]of Object.entries(attrs)){if(key==='text')node.textContent=value;else if(key==='class')node.className=value;else node.setAttribute(key,value)}for(const child of children)node.append(child);return node}
function status(message,error=false){const node=$('#admin-status')||$('.admin-status');node.textContent=message;node.className=`admin-status ${error?'error':'success'}`;}
async function api(path,options={}){
 const headers={...(options.body instanceof FormData?{}:{'Content-Type':'application/json'}),...(state?.csrf?{'X-CSRF-Token':state.csrf}:{}),...options.headers};
 const response=await fetch(`/admin/api/${path}`,{...options,headers});const result=await response.json();
 if(!response.ok){if(response.status===401&&state){location.reload();}throw new Error(result.error||'Não foi possível concluir a solicitação.');}return result;
}
$('#login-form')?.addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget,button=form.querySelector('button');button.disabled=true;try{await api('login',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});location.reload()}catch(error){status(error.message,true)}finally{button.disabled=false}});
$('#logout')?.addEventListener('click',async()=>{if(dirty&&!confirm('Há alterações não salvas. Deseja sair mesmo assim?'))return;try{await api('logout',{method:'POST',body:'{}'});dirty=false;location.reload()}catch(e){status(e.message,true)}});
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
const markDirty=()=>{dirty=true;$('#save-content').textContent='Salvar alterações';};
function renderField(key,value,onChange){
 const title=names[key]||key;
 if(Array.isArray(value)){
  const fieldset=element('fieldset',{class:'array-group'},[element('legend',{text:title})]);
  const rows=element('div');
  function drawRows(){rows.replaceChildren();value.forEach((entry,index)=>{
   const row=element('div',{class:'array-row'});
   if(typeof entry==='object'){for(const [childKey,childValue]of Object.entries(entry))row.append(renderField(childKey,childValue,next=>{entry[childKey]=next;onChange(value);markDirty()}));}
   else{const input=element('input',{value:entry,'aria-label':`${title} ${index+1}`});input.addEventListener('input',()=>{value[index]=input.value;onChange(value);markDirty()});row.append(input);}
   const remove=element('button',{type:'button',class:'button danger-button',text:'Remover item'});remove.addEventListener('click',()=>{value.splice(index,1);onChange(value);markDirty();drawRows()});row.append(remove);rows.append(row);
  });}
  drawRows();fieldset.append(rows);
  const add=element('button',{type:'button',class:'button button-light',text:'Adicionar item'});add.addEventListener('click',()=>{value.push(key==='sections'?{heading:'',text:''}:key==='faqs'?{question:'',answer:''}:'');onChange(value);markDirty();drawRows();rows.lastElementChild?.querySelector('input,textarea')?.focus()});fieldset.append(add);return fieldset;
 }
 const label=element('label',{class:typeof value==='boolean'?'checkbox-field':''});
 if(typeof value==='boolean'){const input=element('input',{type:'checkbox'});input.checked=value;input.addEventListener('change',()=>{onChange(input.checked);markDirty()});label.append(input,document.createTextNode(title));return label;}
 label.append(document.createTextNode(title));let input;
 if(key==='category'&&collection!=='articles'){
  input=element('select');for(const [v,t]of Object.entries(categoryOptions))input.append(element('option',{value:v,text:t}));input.value=value;
 }else if(longFields.includes(key)){input=element('textarea',{rows:key==='text'?7:4});input.value=value;}
 else{input=element('input',{type:key==='date'?'date':'text',value:value??''});}
 if(key==='id')input.readOnly=true;
 input.addEventListener('input',()=>{onChange(input.value);markDirty()});label.append(input);
 if(imageFields.includes(key)){
  const preview=element('img',{class:'image-preview',alt:'Prévia da imagem'});if(value)preview.src=value;else preview.hidden=true;
  input.addEventListener('change',()=>{preview.hidden=!input.value;if(input.value)preview.src=input.value});preview.addEventListener('error',()=>preview.hidden=true);preview.addEventListener('load',()=>preview.hidden=false);label.append(preview,element('p',{class:'field-hint',text:'Use a URL copiada da Biblioteca de imagens ou uma imagem HTTPS.'}));
 }
 if(key==='gtmId')label.append(element('p',{class:'field-hint',text:'Com GTM configurado, as tags devem ser gerenciadas no contêiner, respeitando as categorias de consentimento. IDs diretos não serão carregados em paralelo.'}));
 if(key==='slug')label.append(element('p',{class:'field-hint',text:'Use letras minúsculas, números e hífens. Ao mudar a URL de uma página existente, cadastre um redirecionamento 301.'}));
 return label;
}
function emptyRecord(){
 const id=`novo-${Date.now().toString(36)}`;const base={id,published:false};const seo={metaTitle:'Título da página | Mota e Motta',metaDescription:'Descreva esta página.'};
 const content={slug:id,title:'Novo conteúdo',intro:'Descreva este conteúdo.',sections:[],...seo};
 const sample={services:{...base,...content,category:'manutencao',isCategory:false,image:'/images/manutencao.webp',imageAlt:'Fotografia ilustrativa de manutenção residencial',items:[],benefits:[],faqs:[]},cities:{...base,slug:`marido-de-aluguel-${id}`,name:'Nova cidade',intro:'Informe o atendimento real para esta cidade.',sections:[],...seo},projects:{...base,title:'Novo trabalho',category:'manutencao',description:'Descreva o serviço realizado.',city:'',image:'/images/manutencao.webp',beforeImage:'',afterImage:'',illustrative:true},articles:{...base,...content,category:'Manutenção',image:'/images/manutencao.webp',imageAlt:'Fotografia ilustrativa de manutenção residencial',date:new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})},reviews:{...base,name:'',text:'',sourceUrl:'',authorized:false,date:new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'})},faqs:{...base,question:'Nova pergunta',answer:'Resposta'},redirects:{id,from:'/caminho-antigo',to:'/servicos'}};
 return sample[collection];
}
function renderCollection(){
 const target=$('#admin-content');target.replaceChildren();
 if(collection==='settings'){
  const form=element('div',{class:'record-form settings-form'});for(const [key,value]of Object.entries(state.data.settings))form.append(renderField(key,value,next=>state.data.settings[key]=next));target.append(form);return;
 }
 const records=state.data[collection];if(selected>=records.length)selected=Math.max(0,records.length-1);
 const shell=element('div',{class:'admin-editor'}),list=element('div',{class:'record-list'}),form=element('div',{class:'record-form'});
 if(collection!=='pages'){const create=element('button',{type:'button',class:'new-record',text:'+ Adicionar'});create.addEventListener('click',()=>{records.push(emptyRecord());selected=records.length-1;markDirty();renderCollection()});list.append(create);}
 records.forEach((record,index)=>{const button=element('button',{type:'button',class:index===selected?'selected':''},[element('span',{text:record.title||record.name||record.question||record.from||record.id}),element('small',{text:record.published===false?'Rascunho':record.slug?`/${collection==='articles'?'blog/':''}${record.slug}`:record.id})]);button.addEventListener('click',()=>{selected=index;renderCollection()});list.append(button)});
 if(records.length){const record=records[selected];form.append(element('h2',{text:record.title||record.name||record.question||'Editar item'}));for(const [key,value]of Object.entries(record))form.append(renderField(key,value,next=>record[key]=next));
  if(collection!=='pages'){const remove=element('button',{type:'button',class:'button danger-button',text:'Remover este item'});remove.addEventListener('click',()=>{if(confirm('Remover este item? A alteração só será aplicada ao salvar.')){records.splice(selected,1);markDirty();renderCollection()}});form.append(remove);}
 }else form.append(element('p',{text:'Nenhum item cadastrado. Clique em Adicionar para começar.'}));
 shell.append(list,form);target.append(shell);
}
async function renderMedia(){
 const form=element('form',{class:'upload-box'},[element('label',{text:'Selecione a fotografia'}),element('input',{type:'file',accept:'image/jpeg,image/png,image/webp,image/avif',name:'image',required:'','aria-label':'Fotografia para enviar'}),element('button',{class:'button button-blue',text:'Enviar imagem',type:'submit'})]);
 const result=element('div',{class:'upload-result'});form.append(result);
 form.addEventListener('submit',async event=>{event.preventDefault();const button=form.querySelector('button');button.disabled=true;try{const data=await api('upload',{method:'POST',body:new FormData(form)});const input=element('input',{value:data.url,readonly:'','aria-label':'URL da imagem enviada'});const copy=element('button',{type:'button',class:'button button-light',text:'Copiar URL da imagem'});copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(data.url);status('URL copiada. Cole no campo de fotografia do conteúdo.')}catch{input.select();status('Selecione e copie a URL da imagem.')}});result.replaceChildren(element('img',{src:data.url,alt:'Imagem enviada'}),input,copy);status('Imagem enviada e otimizada.')}catch(error){status(error.message,true)}finally{button.disabled=false}});
 $('#admin-content').replaceChildren(form);
}
async function renderUsers(){
 const users=await api('users'),container=element('div'),list=element('div',{class:'users-list'});
 for(const user of users){const row=element('div',{class:'user-row'},[element('span',{text:`${user.email} · ${user.role==='admin'?'Administrador':'Editor'}`})]);if(user.email!==state.user.email){const remove=element('button',{class:'button danger-button',text:'Remover acesso'});remove.addEventListener('click',async()=>{if(!confirm(`Remover o acesso de ${user.email}?`))return;try{await api(`users/${user.id}`,{method:'DELETE'});await renderUsers();status('Acesso removido e sessões encerradas.')}catch(e){status(e.message,true)}});row.append(remove)}list.append(row)}container.append(list);
 const form=element('form',{class:'record-form'},[element('h2',{text:'Criar acesso'})]);
 for(const [name,title,type]of [['email','E-mail','email'],['password','Senha com pelo menos 12 caracteres','password']]){const label=element('label',{text:title});label.append(element('input',{name,type,required:'',...(name==='password'?{minlength:'12',maxlength:'256',autocomplete:'new-password'}:{autocomplete:'off'})}));form.append(label)}
 const role=element('select',{name:'role','aria-label':'Perfil de acesso'},[element('option',{value:'editor',text:'Editor'}),element('option',{value:'admin',text:'Administrador'})]);form.append(role,element('button',{class:'button button-blue',text:'Criar usuário',type:'submit'}));
 form.addEventListener('submit',async event=>{event.preventDefault();try{await api('users',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});await renderUsers();status('Usuário criado.')}catch(e){status(e.message,true)}});container.append(form);$('#admin-content').replaceChildren(container);
}
async function changeCollection(next){
 if(dirty){if(!confirm('Você tem alterações não salvas. Deseja descartá-las para mudar de seção?'))return;state=await api('content');dirty=false;}
 collection=next;selected=0;$('#collection-title').textContent=labels[next];$('#collection-help').textContent=help[next]||'';$('#admin-status').textContent='';$('#admin-status').className='admin-status';
 document.querySelectorAll('#admin-nav button').forEach(b=>b.classList.toggle('active',b.dataset.collection===next));
 $('#save-content').hidden=['media','users','audit','password'].includes(next);
 if(next==='password'){
  const form=element('form',{class:'record-form settings-form'},[element('p',{text:'Use uma senha exclusiva com pelo menos 12 caracteres. Outras sessões serão encerradas.'})]);
  for(const [name,title,autocomplete]of [['currentPassword','Senha atual','current-password'],['newPassword','Nova senha','new-password']]){const label=element('label',{text:title});label.append(element('input',{type:'password',name,required:'',minlength:name==='newPassword'?'12':'1',maxlength:'256',autocomplete}));form.append(label);}
  form.append(element('button',{type:'submit',class:'button button-blue',text:'Alterar minha senha'}));form.addEventListener('submit',async event=>{event.preventDefault();const button=form.querySelector('button');button.disabled=true;try{await api('password',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(form)))});form.reset();status('Senha alterada. As outras sessões foram encerradas.')}catch(e){status(e.message,true)}finally{button.disabled=false}});$('#admin-content').replaceChildren(form);return;
 }
 try{if(next==='media')await renderMedia();else if(next==='users')await renderUsers();else if(next==='audit'){const logs=await api('audit');const list=element('ul',{class:'audit-list'});logs.forEach(log=>list.append(element('li',{},[element('span',{text:log.action}),element('small',{text:`${log.actor} · ${new Date(Number(log.created)).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})}`})])));$('#admin-content').replaceChildren(list);}else renderCollection();}catch(e){status(e.message,true)}
}
$('#save-content')?.addEventListener('click',async()=>{const button=$('#save-content');button.disabled=true;try{const result=await api(`content/${collection}`,{method:'PUT',body:JSON.stringify({items:state.data[collection],version:state.version})});state.version=result.version;dirty=false;status('Alterações salvas. O conteúdo publicado já está disponível no site.');renderCollection()}catch(error){status(error.message,true);$('#admin-status').focus()}finally{button.disabled=false}});
if($('#admin-content')){
 try{state=await api('content');for(const [key,title]of Object.entries(labels)){
  if(state.user.role!=='admin'&&['settings','users','audit','export'].includes(key))continue;
  const button=element('button',{type:'button',text:title,'data-collection':key});button.addEventListener('click',()=>key==='export'?window.location.assign('/admin/api/export'):changeCollection(key));$('#admin-nav').append(button);
 }await changeCollection('services');}catch(error){status(error.message,true)}finally{$('#admin-loading').hidden=true}
}
