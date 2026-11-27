# Integração planejada — MCO GAMES NEXUS

O tutorial deve ser enviado somente quando o operador enviar os dados do jogo ao cliente pelo controle NEXUS.

## Contrato de URL

- Produto marcado como primário:
  `tutorial-ps5/index.html?licenca=primaria`
- Produto marcado como secundário:
  `tutorial-ps5/index.html?licenca=secundaria`

O módulo também aceita `tipo` ou `license` como nomes alternativos do parâmetro, mas a integração recomendada é usar `licenca`.

## Regras de integração

1. O NEXUS determina o tipo a partir dos dados do jogo/pedido já cadastrados.
2. O operador envia a mensagem normalmente; o NEXUS acrescenta o link correspondente ao tipo de licença.
3. O cliente não deve escolher ou trocar o tipo de acesso dentro do tutorial.
4. Não incluir e-mail, senha, QR Code, código 2FA, identificador privado de conta ou dado pessoal no link.
5. Não enviar o tutorial em mensagens de produtos que não sejam PS5.
6. Não alterar catálogo, preço, promoções, banners, checkout, estoque ou demais rotinas do NEXUS.

## Exemplo conceitual

```js
const tutorialUrl = tipoAcesso === 'secundaria'
  ? 'https://SEU-DOMINIO/tutorial-ps5/index.html?licenca=secundaria'
  : 'https://SEU-DOMINIO/tutorial-ps5/index.html?licenca=primaria';
```

O domínio e o caminho definitivos só devem ser definidos na integração, depois da aprovação do protótipo e da auditoria do pacote atual do site/NEXUS.

## Aceite dos termos (v1.1.0 / NEXUS 2M.3.31)
- Endpoint: MCO PAGAMENTOS `GET ?acao=aceite&id=ACE-XXXXXXXX&whatsapp=55DDDNUMERO&console=ps4|ps5&vaga=primaria|secundaria&jogo=&versao=&ua=`.
- Grava uma linha na aba `ACEITES` da planilha privada de pedidos (criada sozinha). Reenvio do mesmo `id` não duplica.
- O parâmetro `jogo` do link (ex.: `index.html?jogo=GTA%20V`) aparece no título dos termos e é gravado no aceite.
- Para mudar o texto dos termos: editar `termos.js` (na pasta do build) e **subir a versão** `VERSAO` → todos aceitam de novo.
