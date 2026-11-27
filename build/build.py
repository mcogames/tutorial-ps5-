import base64,re,shutil,os,sys
W='/home/claude/tut/work';SRC='/home/claude/tut/src/tutorial-ps5--main';OUT='/home/claude/tut/out'
termos=open(W+'/termos.js',encoding='utf8').read()
def ed(s,old,new,n=1,nome=''):
    c=s.count(old)
    assert c==n,(nome,old[:90],c)
    return s.replace(old,new)
def injeta(s):
    assert s.count('</body>')==1
    return s.replace('</body>','<script id="mco-termos">\n'+termos+'\n</script>\n</body>')

# ---------- PS5 ----------
s=open(W+'/ps5_emb.html',encoding='utf8').read()
s=ed(s,'content="1.0.0-selector"','content="1.1.0-termos"',nome='build5')
for btn,vaga,modo in [('choosePrimary','primaria','primary'),('chooseSecondary','secundaria','secondary'),('menuInstall','primaria','primary'),('menuSecondary','secundaria','secondary')]:
    s=ed(s,f"$('{btn}').onclick=()=>enterGuide('{modo}')",f"$('{btn}').onclick=()=>mcoTermosGate('ps5','{vaga}',()=>enterGuide('{modo}'))",nome=btn)
s=ed(s,"'mco_ps5_integrado_v083_'","'mco_ps5_integrado_v110_'",nome='storage')
# Secundária: a tela padrão passa a ser "aparece Habilitar → NÃO selecione" (texto da MCO GAMES: NÃO HABILITAR)
s=ed(s,"let secondaryShareState = 'enabled';","let secondaryShareState = 'disabled';",nome='sec0')
s=ed(s,"if(['disabled','error'].includes(history.secondaryShareState))","if(['enabled','disabled','error'].includes(history.secondaryShareState))",nome='sec1')
s=ed(s,"if(mode==='secondary')secondaryShareState='enabled';","if(mode==='secondary')secondaryShareState='disabled';",nome='sec2')
s=ed(s,"T(800,300,'Se aparece “Habilitar”, o compartilhamento já está desativado.',34,'#eee8fa','middle')}${T(800,368,'Não selecione “Habilitar”. Você pode continuar o tutorial.',28,'#d3cbe5','middle')}",
       "T(800,300,'Na vaga SECUNDÁRIA, esta é a tela esperada.',34,'#eee8fa','middle')}${T(800,368,'NÃO selecione “Habilitar”. Pressione ◯ para voltar e continue.',28,'#ffd27a','middle')}",nome='sec3')
s=ed(s,"[{label:'Se o PS5 mostra “Habilitar”, já está desativado. Não habilite e continue.',focus:box(465,260,670,150,18)}]",
       "[{label:'NÃO selecione “Habilitar”. Pressione ◯ para voltar e siga para a próxima tela.',focus:box(300,262,1000,110,18)}]",nome='sec4')
s=ed(s,"{id:'sec-ativacao',name:'Desativar compartilhamento',lead:'Siga os botões exibidos no seu PS5.'",
       "{id:'sec-ativacao',name:'NÃO habilitar compartilhamento',lead:'Na vaga secundária, o compartilhamento NÃO deve ser habilitado neste PS5.'",nome='sec5')
s=ed(s,"note:'No acesso secundário, o compartilhamento não deve ser habilitado neste PS5. Se a tela não corresponder às imagens, use “Minha tela está diferente”.',state:'secondary'}",
       "note:'Se o seu PS5 mostrar “Desativar” (compartilhamento já habilitado neste PS5) ou outra mensagem, use “Minha tela está diferente”.',state:'secondary'}",nome='sec6')
s=ed(s,'<button type="button" id="secondaryAlreadyDisabled" class="secondary-help-choice">Aparece “Habilitar” (já está desativado)</button><button type="button" id="secondaryActivationError" class="secondary-help-choice">Deu erro ou não consegui desativar</button><button type="button" id="secondaryBackStandard" class="secondary-help-choice">Voltar à tela “Desativar”</button>',
       '<button type="button" id="secondaryBackStandard" class="secondary-help-choice">Aparece “Desativar” (já está habilitado neste PS5)</button><button type="button" id="secondaryActivationError" class="secondary-help-choice">Deu erro ou não consegui desativar</button><button type="button" id="secondaryAlreadyDisabled" class="secondary-help-choice">Voltar à tela padrão (aparece “Habilitar”)</button>',nome='sec7')
# Textos da MCO GAMES incorporados
s=ed(s,"{id:'extra',name:'Configurações adicionais',lead:'Etapa opcional: pode ser exibida em alguns consoles após o login.',render:screenOptional,actions:[{label:'Se surgir uma tela adicional, leia e use “Seguinte”, “Pular” ou “Fazer isso mais tarde” conforme a opção exibida.'",
       "{id:'extra',name:'Configurações adicionais',lead:'Etapa opcional: após o login, o PS5 pode mostrar telas extras (ex.: vincular Facebook).',render:screenOptional,actions:[{label:'Use “Seguinte” ou “Pular”. No Facebook, escolha “Fazer isso mais tarde”.'",nome='extra')
s=ed(s,"note:'Esta tela foi reconstruída como exemplo didático: o vídeo enviado não demonstra o botão de download. Se aparecer “Comprar”, não faça outra compra. Procure o suporte.'}",
       "note:'Não achou o jogo na coleção? Procure-o na PlayStation Store, logado nesta conta, e baixe por lá. Se aparecer “Comprar”, não faça outra compra: fale com o suporte.'}",nome='download')
s=ed(s,"todo:['Confirme que o jogo terminou de baixar e instalar.','Jogue no seu perfil pessoal, quando o compartilhamento estiver corretamente habilitado.',",
       "todo:['Confirme que o jogo terminou de baixar e instalar.','Dica: deixe o PS5 em modo de repouso para o download continuar.','Jogue no seu perfil pessoal, quando o compartilhamento estiver corretamente habilitado.',",nome='fim')
s=ed(s,"todo:['Conclua o download do jogo.','Acesse o jogo pelo perfil que possui a licença.',",
       "todo:['Conclua o download do jogo (dica: o modo de repouso mantém o download).','Jogue sempre logado na conta do jogo, com o PS5 conectado à internet.',",nome='secfim')
s=ed(s,"note:'Caso apareça um aviso de outro PS5 ou qualquer mensagem diferente, procure suporte antes de alterar a ativação.',state:'lock-help'}",
       "note:'Faça isso logado na conta que baixou o jogo. Se aparecer “Não foi possível ativar” ou aviso de outro PS5, NÃO desative pelo site da Sony: fale com o suporte.',state:'lock-help'}",nome='lockact')
s=ed(s,"note:'A presença de um cadeado pode indicar um problema de licença ou acesso ao jogo.'}",
       "note:'Vaga SECUNDÁRIA? Não habilite o compartilhamento: entre na conta do jogo, confira a internet e reinicie o PS5. Na secundária, o jogo só abre nessa conta.'}",nome='lockintro')
open(OUT+'/ps5.html','w',encoding='utf8').write(injeta(s))

# ---------- PS4 ----------
s=open(W+'/ps4_emb.html',encoding='utf8').read()
s=ed(s,'content="1.0.1-ps4-cadeado-ativacao"','content="1.1.0-termos"',nome='build4')
s=ed(s,"$('primaryChoice').onclick=()=>choose('primary');$('secondaryChoice').onclick=()=>choose('secondary');",
       "$('primaryChoice').onclick=()=>mcoTermosGate('ps4','primaria',()=>choose('primary'));$('secondaryChoice').onclick=()=>mcoTermosGate('ps4','secundaria',()=>choose('secondary'));",nome='ps4gate')
s=ed(s,"['Instalação concluída','Teste seu jogo na conta pessoal.'","['Instalação concluída','Teste seu jogo na conta pessoal. Dica: o modo de repouso mantém os downloads.'",nome='ps4fim')
s=ed(s,"['Acompanhar download','Aguarde o jogo terminar de baixar e instalar. Para jogar, use a conta do jogo.'",
       "['Acompanhar download','Aguarde o download terminar. Jogue sempre logado na conta do jogo, com internet.'",nome='ps4secfim')
s=ed(s,"['Jogo com cadeado','Localize o jogo que aparece com um cadeado na tela inicial do PS4.'",
       "['Jogo com cadeado','Identifique o jogo com cadeado. Vaga secundária: use a conta do jogo, com internet, e não ative como PS4 principal.'",nome='ps4lock')
s=ed(s,"['Ativar PS4 principal','Selecione Ativar como seu PS4 principal.'","['Ativar PS4 principal','Selecione Ativar como seu PS4 principal (só na vaga primária).'",nome='ps4at')
open(OUT+'/ps4.html','w',encoding='utf8').write(injeta(s))

# ---------- index ----------
s=open(SRC+'/index.html',encoding='utf8').read()
s=ed(s,'content="1.0.2-standalone-ps4-ps5-primary-support"','content="1.1.0-termos"',nome='buildidx')
for k in ['ps4','ps5']:
    b=base64.b64encode(open(OUT+f'/{k}.html','rb').read()).decode()
    s,n=re.subn(r'(<script id="embedded-'+k+r'" type="application/octet-stream">)[^<]+(</script>)',lambda m:m.group(1)+b+m.group(2),s)
    assert n==1,k
s=ed(s,'No próximo passo você escolhe o tipo de instalação ou recebe ajuda com um cadeado.','No próximo passo você escolhe sua vaga, aceita os termos e segue o passo a passo, ou pede ajuda com um cadeado.',nome='detail')
open(OUT+'/index.html','w',encoding='utf8').write(s)
for f in ['favicon-mco.png','logo-mco-principal.png','logo-mco-simbolo.png']+[x for x in os.listdir(SRC) if x.endswith('.webp')]+['styles.css','app.js']:
    shutil.copy(SRC+'/'+f,OUT+'/'+f)
print('ok',{f:os.path.getsize(OUT+'/'+f) for f in ['index.html','ps4.html','ps5.html']})
