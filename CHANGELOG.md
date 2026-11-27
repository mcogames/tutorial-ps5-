## v1.1.0 — Termos por vaga + aceite gravado (NEXUS 2M.3.31)
- Ao escolher **Primária** ou **Secundária** (PS4 e PS5, nos cartões e no menu lateral), o cliente lê os termos daquela vaga,
  informa o WhatsApp, marca "Li e concordo" e só então o passo a passo abre. **Cadeado no jogo** continua livre.
- O aceite é gravado pelo MCO PAGAMENTOS (`acao=aceite`) na aba **ACEITES** da planilha privada de pedidos: data/hora, id,
  WhatsApp, console, vaga, jogo e versão dos termos (`2026-11-v1`). Nunca pede senha, e-mail da conta ou código.
- No mesmo aparelho, não pede de novo para a mesma vaga (enquanto a versão dos termos for a mesma).
- Sem conexão com o registro, o cliente não trava: o aceite fica guardado no aparelho e é reenviado na próxima visita (mesmo id, sem duplicar).
- PS5 Secundária: a etapa 13 agora é **NÃO habilitar compartilhamento** (tela padrão "aparece Habilitar → não selecione").
  O caso "aparece Desativar" ficou em "Minha tela está diferente".
- Textos da MCO GAMES incorporados: Facebook "Fazer isso mais tarde", procurar na PlayStation Store se o jogo não estiver na coleção,
  dica do modo de repouso, aviso "não desative pelo site da Sony" no cadeado, orientação do cadeado para a vaga secundária.
- `ps4.html` e `ps5.html` agora são idênticos às cópias embutidas no `index.html` (antes estavam desatualizados).
- Teste: navegador 29/29 (desktop 1366×768 e celular 390×844, sem erros de JavaScript).

## v0.8.4
- Botão Loja MCO GAMES no cabeçalho, abrindo https://mcogames.github.io/store/ em nova aba.
- Layout adaptado ao celular para preservar os botões de Início e Ajuda.
- Nenhuma alteração no roteiro ou nas animações dos tutoriais.

# MCO GAMES — v0.8.3

- Corrigidos os destaques das etapas Cadeado 4, 5, 12 e 13, com coordenadas medidas nas capturas reais do PS5.
- Anel neon centralizado nos avatares das contas Elden Ring e Sua Conta Pessoal.
- Indicação do ícone Configurações agora coincide com a engrenagem original.
- Moldura da capa de Elden Ring ajustada para incluir o cartão inteiro.
- Nomes particulares removidos por tratamento local das imagens nas telas de perfil; rótulo Sua Conta Pessoal renderizado separadamente.
- Reprodução automática, animações sincronizadas, fluxos Primária e Secundária e suporte preservados.
- index.html tem as capturas incorporadas e funciona na raiz do GitHub Pages.
- Trajetória das setas dos avatares agora aproxima-se pela direita, evitando cruzar ou sinalizar o perfil vizinho.
- Na etapa final, a seta aproxima-se da capa por baixo, em vez de passar pelos demais ícones da barra.
- Validação com Chromium em desktop 1366×768 e smartphone 390×844: 13 etapas abertas, sem exceções JavaScript; sem rolagem principal no smartphone.
