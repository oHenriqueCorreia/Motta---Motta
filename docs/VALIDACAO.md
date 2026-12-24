# Validação — 10 de dezembro de 2026

## Verificações executadas

- `npm run check`: 29 páginas públicas renderizadas; sintaxe, um H1 por página, links internos, arquivos de imagem e JSON-LD válidos.
- `npm test`: nove testes de integração aprovados. Verificam metadados exclusivos, sitemap sem rascunhos, 404/301, mensagem WhatsApp codificada, autenticação, CSRF, persistência, conflitos de edição, rejeição de URLs perigosas, permissões de editor e encerramento de sessão.
- Playwright: seis testes aprovados em Chromium. Larguras de 320, 375, 390, 768, 1024, 1440 e 1920 px, sem overflow horizontal na página inicial, contato, serviços, blog e página regional.
- Fluxos de navegador: menu móvel, fechamento por Escape, accordion, filtros e ampliação da galeria, busca sem acentos e categoria do blog, formulário com interceptação local do destino WhatsApp, ausência de trackers e mapa antes de consentimento, autenticação administrativa, salvamento, upload otimizado e troca de senha.
- Axe: nenhuma violação detectada nas regras WCAG 2 A/AA e 2.1 AA aplicadas à página inicial. Isso não representa uma certificação completa de acessibilidade.
- `npm audit --omit=dev`: nenhuma vulnerabilidade conhecida nas dependências de produção na data da verificação.

Os testes de painel usam banco temporário e contas exclusivamente de teste. O teste do formulário intercepta o destino no navegador e não envia mensagens ao WhatsApp. Não foram cadastrados depoimentos ou portfólio fictícios.

## Infraestrutura

- Repositório GitHub `oHenriqueCorreia/Motta---Motta`.
- Projeto Vercel `mota-e-motta`, Node 24, Express, região de função `gru1`.
- Neon Postgres no plano gratuito, conectado a Production; schema e conteúdo inicial criados.
- Vercel Blob público conectado para as fotografias autorizadas enviadas pelo painel.
- Previews protegidos pela autenticação da Vercel e marcados como `noindex`; produção pública com autenticação própria no painel.
- Segredos em variáveis de ambiente; arquivos `.env*` ignorados pelo Git, exceto o exemplo sem credenciais.

## Informações comerciais ainda não fornecidas

Domínio próprio, horários, perfis de redes sociais, fotos reais, avaliações autorizadas e identificadores de marketing. Os campos correspondentes estão disponíveis no painel. Municípios além de Araranguá e Balneário Arroio do Silva estão em rascunho e não entram no sitemap.

## Limites

Não há promessa de posicionamento no Google. Os dados estruturados não incluem endereço físico ou notas inventadas. PageSpeed Insights exige medição no endereço publicado; os resultados de laboratório e de campo podem variar conforme rede, aparelho, disponibilidade da função e banco. A avaliação visual foi feita com capturas de navegador isolado, pois o navegador integrado não estava disponível.

## Medição no endereço publicado

URL: https://mota-e-motta.vercel.app

Lighthouse móvel executado em 10/12/2026, configuração padrão de laboratório:

| Categoria | Pontuação |
| --- | ---: |
| Desempenho | 100 |
| Acessibilidade | 100 |
| Boas práticas | 100 |
| SEO | 100 |

LCP: 1,4 s. FCP: 1,1 s. CLS: 0. TBT: 0 ms. Não foram apontadas oportunidades de carregamento nessa execução. Isso não é uma medição de usuários reais (CrUX), certificação jurídica ou garantia de pontuação futura.

Para repetir: `node scripts/performance.js https://mota-e-motta.vercel.app`. O relatório JSON completo fica em `test-results/lighthouse-mobile.json`, fora do Git. `node scripts/verify-deployment.js` verifica HTTP, canonical, indexação e proteção do painel na produção.

## Versão enxuta — 24 de dezembro de 2026 (local, antes de publicar)

- 29 páginas renderizadas, 9 testes de integração e 6 de navegador aprovados; Axe sem violações na inicial e em mais oito páginas.
- Lighthouse móvel local: desempenho 100, acessibilidade 100, boas práticas 100; LCP 1,7 s. SEO não se aplica ao ambiente local, que fica `noindex`.
- No celular (390 px): altura da inicial de 10.422 para 5.212 px; página toda de 475 para 349 KB.
