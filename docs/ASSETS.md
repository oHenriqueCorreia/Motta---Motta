# Imagens e tipografia

As fotografias deste projeto são **ilustrativas**. Não representam integrantes da Mota e Motta, trabalhos executados pela empresa, clientes ou imóveis atendidos. Exibir essa identificação junto das imagens e na galeria, até a substituição por fotografias reais autorizadas. Não utilizar fotos de banco como antes/depois de um serviço real.

## Fotografias

Fontes consultadas em 10 de dezembro de 2026. Todas as fotografias abaixo estão disponíveis sob a [licença Pexels](https://www.pexels.com/license/), que permite uso comercial em sites. Nenhuma imagem foi adquirida de catálogo pago ou contém marca-d'água. Não se deve sugerir endosso dos modelos/fotógrafos à empresa.

| Arquivo local | Descrição e autoria | Página original |
| --- | --- | --- |
| `public/images/hero.webp` | Profissional de costas ajustando dobradiça de uma janela com parafusadeira. Ksenia Chernaya. | https://www.pexels.com/photo/anonymous-man-installing-window-in-room-5691503/ |
| `public/images/eletrica.webp` | Mãos de profissional trabalhando em caixas de tomadas na parede. Ksenia Chernaya. | https://www.pexels.com/photo/an-electrician-using-pliers-to-repair-the-ac-power-plugs-and-sockets-5691588/ |
| `public/images/hidraulica.webp` | Mãos de profissional conectando tubulações metálicas. Anıl Karakaya. | https://www.pexels.com/photo/plumber-installs-pipe-fittings-6419128/ |
| `public/images/instalacoes.webp` | Fixação de dobradiça em estrutura de madeira com parafusadeira. Ksenia Chernaya. | https://www.pexels.com/photo/crop-person-screwing-door-hinge-5691502/ |
| `public/images/manutencao.webp` | Aplicação de massa e acabamento de parede, com luva e desempenadeira. Ksenia Chernaya. | https://www.pexels.com/photo/5691622/ |

### Recortes da versão enxuta (24/12/2026)

Todos sob a licença Pexels, gerados por `npm run assets` (`node scripts/prepare-assets.js --refazer` recria).

| Arquivo | Pexels |
| --- | --- |
| `sobre-luminaria` | [7641361](https://www.pexels.com/photo/7641361/) |
| `contato` | [5691629](https://www.pexels.com/photo/5691629/) |
| `servico-chuveiro` | [4194864](https://www.pexels.com/photo/4194864/) |
| `servico-torneira` | [34295401](https://www.pexels.com/photo/34295401/) |
| `servico-tv` | [6020432](https://www.pexels.com/photo/6020432/) |
| `servico-ventilador` | [7601116](https://www.pexels.com/photo/7601116/) |
| `servico-moveis` | [7491106](https://www.pexels.com/photo/7491106/) |
| `servico-tomadas` | [5691588](https://www.pexels.com/photo/5691588/) |
| `servico-fechadura` | [965878](https://www.pexels.com/photo/965878/) |
| `servico-pintura` | [5691635](https://www.pexels.com/photo/5691635/) |

### Vídeo do topo

`public/video/topo.mp4` e `topo-celular.mp4` são uma montagem feita por `scripts/video-topo.js`, sem som. `topo-1600`, `topo-1280`, `topo-celular` e `compartilhar.jpg` são o primeiro quadro.

| Cena | Origem |
| --- | --- |
| Elétrica | [Pexels 18780266](https://www.pexels.com/video/18780266/) |
| Torneira | [Pexels 7584858](https://www.pexels.com/video/7584858/) |
| Caixa de ferramentas | [Pexels 7641514](https://www.pexels.com/video/7641514/) |
| Pintura | [Mixkit 2296](https://mixkit.co/free-stock-video/painting-a-wall-in-a-new-house-2296/), licença gratuita Mixkit |
| Montagem | [Pexels 7314250](https://www.pexels.com/video/7314250/) |
| Encanamento | [Pexels 7584762](https://www.pexels.com/video/7584762/) |

O aviso "Imagens ilustrativas" fica no rodapé de todas as páginas. `logo-claro` e `logo-escuro` são o logo horizontal original com fundo transparente.

Os arquivos foram baixados do CDN `images.pexels.com`, reduzidos e convertidos para WebP. Não foram recoloridos nem retocados. Metadados pessoais e EXIF são removidos na conversão. O script `npm run assets` recupera as fotografias ausentes; os arquivos finais estão incluídos no projeto e não exigem downloads durante uma publicação normal.

## Logotipos fornecidos pelo proprietário

`logo.webp`, `logo-principal.webp` e `favicon.png` são derivados dos JPGs originais de `LOGO/`. As proporções e cores da marca foram preservadas. O cabeçalho deve utilizar `logo.webp` sobre branco. Manter respiro visual ao redor da marca. Não substituir o logo por texto estilizado ou por desenho aproximado.

O PDF `Mota-e-Motta-Apresentacao.pdf` descreve o conceito “Dois Motas sob o mesmo teto”, paleta #153A6B, #2A66C9, #9CC3F2 e branco, com Montserrat. O briefing enviado posteriormente solicita #10243A, #1756A9, #F59E0B e Manrope: essa direção mais recente guia a interface, sem modificar o logotipo. O estudo de mercado orienta a prioridade de WhatsApp, experiência móvel, serviços específicos e conteúdo local, mas não serve como prova de condições comerciais, avaliações ou serviços efetivamente prestados.

## Fonte

Manrope variável, um único arquivo WOFF2 em `public/fonts/manrope.woff2`. Origem: pacote `@fontsource/manrope`, autores do [Manrope Project](https://github.com/googlefonts/manrope). Licença SIL Open Font License 1.1, incluída integralmente em `public/fonts/LICENSE-Manrope.txt`. O subconjunto latino contém os caracteres portugueses necessários. Não há requisição de fonte ao Google Fonts em tempo de navegação.
