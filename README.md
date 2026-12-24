# Mota e Motta — Soluções Residenciais

Site institucional em português com renderização no servidor, páginas de serviços e cidades, blog, galeria, formulário para WhatsApp e painel de conteúdo autenticado. Desenvolvido para Vercel (Express, Node 24).

## Desenvolvimento

```sh
npm ci
npm run dev
```

Abra `http://127.0.0.1:3000`. Os assets otimizados já estão versionados; `npm run assets` os recria usando os arquivos originais e as fontes documentadas em [docs/ASSETS.md](docs/ASSETS.md).

O conteúdo inicial está em `src/content/seed.js`. No ambiente local, a primeira execução inicializa `data/site.sqlite`. Alterações feitas no painel ficam no banco, não no arquivo seed. Não apague o banco para atualizar o site. O banco, imagens enviadas, credenciais, PDFs internos e arquivos PSD não entram no Git.

## Página inicial (enxuta, foco em Google Ads)

Estrutura baseada na landing da Markan Imóveis. Ordem: topo em vídeo, quatro serviços sob o telhado do logo, trilho de serviços, faixa de contato, sobre com cidades, quatro perguntas, formulário e rodapé.

- Cabeçalho só com logo e botão. **Os links internos ficam no rodapé** e em "Veja também" nas páginas internas; nenhuma URL foi removida.
- Azul é para navegar; laranja é só para pedir orçamento.
- Cartões do trilho: lista `highlights` em `src/presentation.js`. As fotos vêm da pasta "Banco de Imagens - 29 Servicos"; quando chegar foto nova, rode `node scripts/imagens-servicos.js`. Cada botão abre o WhatsApp já com o nome do serviço. Páginas de serviço e cidade também mandam a mensagem pronta.
- Título e texto do topo continuam no painel. Se o banco ainda tiver o texto da primeira versão, o site mostra a versão curta (`previousDefaults` em `src/presentation.js`); qualquer texto novo salvo no painel vale mais.
- "Trabalhos realizados" só aparece no rodapé quando houver trabalho real cadastrado no painel.
- CSS e JS levam uma versão na URL, que muda a cada publicação.

- **Vídeo do topo:** `public/video/`, uma versão para computador e outra vertical para celular, montadas por `scripts/video-topo.js`. A foto de abertura aparece primeiro e o vídeo só baixa depois. Só é usado enquanto a imagem do topo no painel for a padrão; ao trocar a imagem, ela aparece no lugar do vídeo.
- **Carrossel:** gira sem parar, em loop. Pausa pelo botão, com o dedo na tela ou navegando pelo teclado. Para quem pede menos movimento no aparelho, vídeo e carrossel ficam parados.
- **Cache:** a página pronta fica guardada na Vercel por 1 minuto e é renovada em segundo plano. Depois de salvar no painel, espere um minuto e atualize a página duas vezes para ver a mudança.
- **Google Ads:** passo a passo em [docs/GOOGLE-ADS.md](docs/GOOGLE-ADS.md).

## Painel administrativo

```sh
npm run admin:create
```

O comando pede e-mail e uma senha de no mínimo 12 caracteres, com entrada oculta. Abra `/admin`. Não existe senha padrão ou endpoint público de criação do primeiro administrador.

- **Administrador:** todas as coleções, dados comerciais, rastreamento, criação e remoção de acessos, histórico e exportação.
- **Editor:** serviços, páginas, cidades, trabalhos, artigos, perguntas, avaliações, redirecionamentos e imagens.
- Senhas com scrypt e salt; sessões aleatórias com hash no banco, expiração de 8 horas, cookie HttpOnly/SameSite e Secure em produção.
- Mutações exigem autenticação, origem válida e token CSRF. Login tem limitação persistente por origem e e-mail. As edições usam controle de versão para evitar sobrescrita concorrente.
- Upload valida formato e dimensões e recodifica a imagem para WebP, removendo metadados.

O painel permite criar, editar, remover e publicar itens, com campos de texto, listas e seções estruturadas. Fotos reais exigem identificação da cidade; avaliações exigem fonte e autorização. Serviços e cidades despublicados retornam 404 e saem do sitemap. Ao alterar um slug, cadastre o caminho anterior em Redirecionamentos.

## Publicação na Vercel

Repositório: https://github.com/oHenriqueCorreia/Motta---Motta

1. Importe o repositório na Vercel, framework **Express**, Node **24.x**, região `gru1`. O projeto contém `vercel.json` e exporta o aplicativo em `src/server.js`.
2. Conecte **Neon Postgres** pelo Marketplace ao projeto. Confirme a variável secreta `DATABASE_URL` em Production. Para previews, prefira um banco ou branch Neon separado.
3. Conecte **Vercel Blob público** para fotos. A integração deve fornecer `BLOB_READ_WRITE_TOKEN` (ou a configuração OIDC suportada pelo SDK). Só imagens autorizadas são enviadas pelo painel.
4. Configure `SITE_URL` com a origem HTTPS definitiva, sem barra final. Sem URL oficial, o ambiente local fica `noindex`. Em produção, a URL de produção fornecida pela Vercel pode ser usada como origem inicial. Previews sempre ficam `noindex`.
5. Obtenha a configuração do banco localmente com o fluxo seguro da Vercel (`vercel env pull .env.production.local --environment production`, nunca publique esse arquivo). Execute `node --env-file=.env.production.local scripts/create-admin.js` contra esse banco para criar o primeiro administrador. Mantenha esse arquivo separado da configuração de desenvolvimento. Não cole segredos no Git ou em mensagens.
6. Publique e verifique `/health`, `/sitemap.xml`, `/robots.txt`, `/contato` e `/admin`. Cadastre o domínio no Search Console e envie o sitemap.

Sem `DATABASE_URL` na Vercel, as páginas públicas usam o conteúdo inicial somente para leitura e o painel informa a conexão pendente. **Isso não substitui a configuração do banco para uma entrega administrável.** Não há tentativa de salvar dados no disco efêmero da Vercel. Localmente, SQLite oferece desenvolvimento sem dependência de serviços externos.

O schema inicial é criado de forma idempotente no primeiro acesso ao banco. Os dados ficam em `content`, `users`, `sessions`, `login_attempts` e `audit`. Use backups do provedor e exportações de conteúdo do painel. Não coloque dados privados em tabelas expostas por APIs públicas; este projeto acessa o banco somente no servidor, por credencial restrita ao projeto.

## Conteúdo e informações pendentes

- Araranguá e Balneário Arroio do Silva estão publicadas conforme o briefing. Os outros 13 municípios da AMESC estão em rascunho, aguardando confirmação e revisão de conteúdo local.
- Fotos provisórias são explicitamente ilustrativas; não há portfólio fictício ou avaliações inventadas. Troque-as no painel por fotografias autorizadas.
- Horários, redes sociais, link de solicitação de avaliação e identificadores de marketing começam vazios.
- Não há endereço físico, certificações, preços ou números de clientes inventados.
- A marca original é preservada. Fotografias, origens, licenças e fontes estão em `docs/ASSETS.md`.

## SEO e conversão

Todas as páginas públicas têm HTML renderizado, título, descrição, H1, links contextuais, breadcrumbs e JSON-LD. Sitemap e robots são gerados pelo conteúdo publicado. Canonical depende da origem oficial; nunca é construído a partir de um Host não confiável. Dados estruturados não inventam endereço ou notas. A ausência de endereço pode impedir recursos enriquecidos específicos do Google, sem impedir a validade do vocabulário Schema.org. Posições no Google e nota PageSpeed não são garantidas.

O formulário usa `encodeURIComponent` para levar os dados ao WhatsApp. Há fallback POST sem JavaScript. A solicitação não é armazenada no site. O visitante ainda precisa revisar e enviar a mensagem no WhatsApp.

## Consentimento e eventos

IDs opcionais são cadastrados em Informações comerciais. Antes do consentimento não há scripts de análise, publicidade ou fontes externas. A escolha fica no navegador por 180 dias e pode ser alterada no rodapé.

- `whatsapp_click`, `phone_click`, `form_submit`, `generate_lead`, `service_view`, `contact_view`.
- **Conversão do Google Ads:** todo clique em botão de WhatsApp e todo envio do formulário gera `generate_lead` e a conversão cadastrada em `adsId` + `adsLabel`. No Google Ads, configure a ação para contar uma conversão por clique no anúncio. Clique no telefone é registrado como evento, sem conversão.
- `generate_lead` indica encaminhamento ao WhatsApp, não contratação ou mensagem comprovadamente enviada.
- Os eventos não incluem nome, telefone, cidade ou descrição preenchidos no formulário.
- Com GTM, gerencie as tags no contêiner e configure as verificações de consentimento por categoria. O site fornece Consent Mode e eventos no dataLayer. Não configure tags que ignorem as escolhas do visitante.
- Sem GTM, GA4, Google Ads e Meta Pixel são carregados diretamente conforme a categoria autorizada.
- UTMs são preservadas em sessionStorage apenas com consentimento de análise. Exemplo para o perfil do Google: `/?utm_source=google&utm_medium=organic&utm_campaign=perfil_empresa`.

Revise a política de privacidade e os termos conforme os processos reais antes da operação comercial; os textos descrevem o comportamento implementado, sem inventar prazos de retenção ou condições de contratação.

## Verificação

```sh
npm run check
npm test
npm audit --omit=dev
node node_modules/@playwright/test/cli.js test
```

`check` renderiza todas as páginas e valida sintaxe, conteúdo, H1, links internos, imagens e JSON-LD. Os testes cobrem autorização, CSRF, persistência, conflitos de edição, privacidade, WhatsApp e SEO. Testes de navegador e resultados estão documentados em `docs/VALIDACAO.md`.

Referências técnicas: [Express na Vercel](https://vercel.com/docs/frameworks/backend/express), [segurança do Express](https://expressjs.com/en/advanced/best-practice-security/), [dados de negócios locais do Google](https://developers.google.com/search/docs/appearance/structured-data/local-business), [orientações de cookies da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia_orientativo_cookies_e_protecao_de_dados_pessoais).
