# Rastreamento do Google Ads

O código já está pronto. Para começar a medir, basta cadastrar os IDs no painel; não precisa mexer no site.

## Opção A: direto no painel (mais simples)

1. No Google Ads, abra **Metas > Conversões** e crie uma ação de conversão do tipo **Site**, com configuração manual.
   - Categoria: **Contato**.
   - Contagem: **Uma** (se a pessoa clicar três vezes no WhatsApp, conta um contato).
2. Na instalação pela tag do Google, o Google mostra um código parecido com `send_to: 'AW-123456789/AbCdEfGh'`.
   - Antes da barra é o **ID**: `AW-123456789`
   - Depois da barra é o **rótulo**: `AbCdEfGh`
3. No site, entre em `/admin` > **Informações comerciais**, cole o ID e o rótulo cada um no seu campo e salve.

Não cole o código do Google nas páginas: o site já carrega a tag sozinho e a conversão contaria em dobro.

## Opção B: Google Tag Manager

1. Cadastre só o ID `GTM-XXXXXXX` no painel. Com o GTM preenchido, os campos do Ads, do GA4 e do Meta são ignorados: tudo passa a ser configurado no GTM.
2. No GTM, crie um acionador do tipo **Evento personalizado** com o nome `generate_lead`.
3. Crie a tag **Acompanhamento de conversões do Google Ads** com o ID e o rótulo, usando esse acionador, e a tag **Vinculador de conversões** em todas as páginas.
4. Para separar por botão, crie uma variável da camada de dados chamada `placement`.

## Eventos

| Evento | Quando | Conta como conversão no Ads |
| --- | --- | --- |
| `generate_lead` | Clique em qualquer WhatsApp ou envio do formulário | Sim |
| `whatsapp_click` | Clique em qualquer WhatsApp | Não (já contou acima) |
| `form_submit` | Envio do formulário | Não (já contou acima) |
| `phone_click` | Clique no telefone | Não |
| `service_view` / `contact_view` | Abertura da página | Não |

## Botões de WhatsApp

Cada botão tem um `id` fixo, e o evento leva a mesma identificação em `placement`. As cópias que fazem o carrossel girar não têm `id`, mas enviam o mesmo `placement`; por isso, no GTM, prefira `placement` ao `id`.

| Onde | id | placement |
| --- | --- | --- |
| Cabeçalho (todas as páginas) | `wa-cabecalho` | `cabecalho` |
| Topo da página | `wa-topo` | `topo` |
| Cartões do carrossel (29) | `wa-servico-` + chave: chuveiro, torneira, tv, ventilador, moveis, vazamento, tomadas, prateleira, fechadura, luminaria, descarga, cortina, pintura, interruptor, sifao, quadro, porta, disjuntor, ducha, varal, silicone, campainha, registro, acessorios, armario, sensor, hidraulica, apartamento, reparos | `servico-chuveiro` etc. |
| Faixa laranja | `wa-faixa` | `faixa` |
| Perguntas | `wa-perguntas` | `perguntas` |
| Ao lado do formulário | `wa-contato` | `contato` |
| Botão verde fixo | `wa-flutuante` | `flutuante` |
| Áreas de atendimento | `wa-cidades` | `cidades` |

## Cookies

As tags só carregam depois que o visitante aceita os cookies. Quem recusa ou ignora o aviso não é medido, então o Google Ads mostra menos contatos do que o WhatsApp recebe.

## Como testar

1. Cadastre os IDs e abra o site em uma janela anônima.
2. Aceite os cookies e clique em um botão de WhatsApp.
3. Confira no [Tag Assistant](https://tagassistant.google.com) se apareceu a conversão. No Google Ads, o status pode levar algumas horas para mudar.

## Páginas de destino dos anúncios

| Anúncio | Página |
| --- | --- |
| Marido de aluguel | `/` ou `/marido-de-aluguel-ararangua` |
| Chuveiro | `/instalacao-de-chuveiro` |
| Torneira | `/troca-de-torneira` |
| Suporte de TV | `/instalacao-de-suporte-de-tv` |
| Ventilador | `/instalacao-de-ventilador` |
| Eletricista | `/servicos-eletricos` |
| Encanador | `/servicos-hidraulicos` |
