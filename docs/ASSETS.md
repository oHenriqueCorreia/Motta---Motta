# Imagens e tipografia

As fotografias deste projeto são **ilustrativas**. Não representam integrantes da Mota e Motta, trabalhos executados pela empresa, clientes ou imóveis atendidos. Exibir essa identificação junto das imagens e na galeria, até a substituição por fotografias reais autorizadas. Não utilizar fotos de banco como antes/depois de um serviço real.

## Fotografias

Fontes consultadas em 10 de dezembro de 2026. Todas as fotografias abaixo estão disponíveis sob a [licença Pexels](https://www.pexels.com/license/), que permite uso comercial em sites. Nenhuma imagem foi adquirida de catálogo pago ou contém marca-d'água. Não se deve sugerir endosso dos modelos/fotógrafos à empresa.

| Arquivo local | Descrição e autoria | Página original |
| --- | --- | --- |
| `public/images/hero.webp` | Profissional de costas ajustando dobradiça de uma janela com parafusadeira. Ksenia Chernaya. | https://www.pexels.com/photo/anonymous-man-installing-window-in-room-5691503/ |
| `public/images/about.webp` | Profissional utilizando parafusadeira em uma janela residencial. Ksenia Chernaya. | https://www.pexels.com/photo/handyman-installing-window-frame-with-drill-in-house-5691544/ |
| `public/images/eletrica.webp` | Mãos de profissional trabalhando em caixas de tomadas na parede. Ksenia Chernaya. | https://www.pexels.com/photo/an-electrician-using-pliers-to-repair-the-ac-power-plugs-and-sockets-5691588/ |
| `public/images/hidraulica.webp` | Mãos de profissional conectando tubulações metálicas. Anıl Karakaya. | https://www.pexels.com/photo/plumber-installs-pipe-fittings-6419128/ |
| `public/images/instalacoes.webp` | Fixação de dobradiça em estrutura de madeira com parafusadeira. Ksenia Chernaya. | https://www.pexels.com/photo/crop-person-screwing-door-hinge-5691502/ |
| `public/images/manutencao.webp` | Aplicação de massa e acabamento de parede, com luva e desempenadeira. Ksenia Chernaya. | https://www.pexels.com/photo/5691622/ |

### Montagem do fundo da página inicial

`public/images/hero-colagem.webp` é uma grade 4 × 3 desfocada, exibida com baixa opacidade sob o azul do hero. Ela combina as seis fotografias acima com outras seis da mesma série de Ksenia Chernaya, todas sob a licença Pexels:

| Pexels | Conteúdo |
| --- | --- |
| [5691617](https://www.pexels.com/photo/5691617/) | Pincel em balde de tinta |
| [5691635](https://www.pexels.com/photo/5691635/) | Rolo de pintura |
| [5691605](https://www.pexels.com/photo/5691605/) | Corte de madeira com serrote |
| [5691593](https://www.pexels.com/photo/5691593/) | Fixação de peça na parede |
| [5691629](https://www.pexels.com/photo/5691629/) | Alicate de bomba d'água |
| [5691548](https://www.pexels.com/photo/5691548/) | Ajuste de janela |

O script `npm run assets` recria a montagem quando o arquivo não existe. Para usar fotos reais da empresa, substitua as fotografias da lista e apague `hero-colagem.webp` antes de rodar o script.

Os arquivos foram baixados do CDN `images.pexels.com`, reduzidos e convertidos para WebP. Não foram recoloridos nem retocados. Metadados pessoais e EXIF são removidos na conversão. O script `npm run assets` recupera as fotografias ausentes; os arquivos finais estão incluídos no projeto e não exigem downloads durante uma publicação normal.

## Logotipos fornecidos pelo proprietário

`logo.webp`, `logo-principal.webp` e `favicon.png` são derivados dos JPGs originais de `LOGO/`. As proporções e cores da marca foram preservadas. O cabeçalho deve utilizar `logo.webp` sobre branco. Manter respiro visual ao redor da marca. Não substituir o logo por texto estilizado ou por desenho aproximado.

O PDF `Mota-e-Motta-Apresentacao.pdf` descreve o conceito “Dois Motas sob o mesmo teto”, paleta #153A6B, #2A66C9, #9CC3F2 e branco, com Montserrat. O briefing enviado posteriormente solicita #10243A, #1756A9, #F59E0B e Manrope: essa direção mais recente guia a interface, sem modificar o logotipo. O estudo de mercado orienta a prioridade de WhatsApp, experiência móvel, serviços específicos e conteúdo local, mas não serve como prova de condições comerciais, avaliações ou serviços efetivamente prestados.

## Fonte

Manrope, pesos 400, 600, 700 e 800, arquivos WOFF2 locais em `public/fonts/`. Origem: pacote `@fontsource/manrope`, autores do [Manrope Project](https://github.com/googlefonts/manrope). Licença SIL Open Font License 1.1, incluída integralmente em `public/fonts/LICENSE-Manrope.txt`. O subconjunto latino contém os caracteres portugueses necessários. Não há requisição de fonte ao Google Fonts em tempo de navegação.
