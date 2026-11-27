// Central de Instalação 1.1.0 (NEXUS 2M.3.31) — termos por vaga + aceite gravado no MCO PAGAMENTOS.
// Rodar: NODE_PATH=<node_modules com playwright> node teste_navegador_tutorial_termos.js [pasta-do-tutorial]
const {chromium}=require('playwright');const path=require('path');
const DIR=path.resolve(process.argv[2]||'/home/claude/tut/out');
let ok=0,tot=0;const t=(n,c,x)=>{tot++;if(c)ok++;console.log((c?'✅ ':'❌ ')+n+(x!==undefined&&!c?' — '+JSON.stringify(x).slice(0,300):''));};
(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']});
const ctx=await b.newContext({viewport:{width:1366,height:768}});
let chamadas=[],falhar=false;
await ctx.route(/script\.google\.com/,r=>{const u=new URL(r.request().url());chamadas.push(Object.fromEntries(u.searchParams));
  if(falhar)return r.abort();return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({ok:true,id:u.searchParams.get('id')})});});
await ctx.route(/^https?:\/\/(?!script\.google\.com)/,r=>r.abort());
const p=await ctx.newPage();const erros=[];p.on('pageerror',e=>erros.push(e.message));
const URL0='file://'+DIR+'/index.html?jogo=GTA%20V';
const abrir=async(cons)=>{await p.goto(URL0);await p.click(cons==='ps4'?'#selectPs4':'#selectPs5');await p.waitForTimeout(1300);};
const modal=()=>p.$('#mcoTermos');

// PS5 primária
await abrir('ps5');
t('PS5: tela de escolha da vaga aparece',await p.isVisible('#choosePrimary'));
await p.click('#chooseLock');await p.waitForTimeout(300);
t('Cadeado no jogo NÃO pede termos (ajuda livre)',!(await modal())&&await p.isVisible('#guide'));
await p.click('#switchGuide');await p.waitForTimeout(300);
await p.click('#choosePrimary');await p.waitForTimeout(200);
t('Primária abre os termos antes do tutorial',!!(await modal())&&await p.isHidden('#guide'));
const txt=await p.textContent('#mcoTermos');
t('termos da PS5 primária: HABILITA, 2FA, garantia de 1 ano, Sony, jogo no título',/HABILITA/.test(txt)&&/verificação em duas etapas/.test(txt)&&/1 ano/.test(txt)&&/Sony/.test(txt)&&/GTA V/.test(txt));
t('botão Aceitar começa travado',await p.isDisabled('#mtOk'));
await p.fill('#mtWhats','99981');await p.check('#mtLi');
t('WhatsApp incompleto mantém travado',await p.isDisabled('#mtOk'));
await p.fill('#mtWhats','');await p.type('#mtWhats','99981810222');
t('máscara do WhatsApp aplicada',(await p.inputValue('#mtWhats'))==='(99) 98181-0222',await p.inputValue('#mtWhats'));
t('com WhatsApp válido + caixa marcada, libera',await p.isEnabled('#mtOk'));
await p.click('#mtOk');await p.waitForTimeout(600);
const c1=chamadas[chamadas.length-1]||{};
t('aceite enviado ao MCO PAGAMENTOS com acao=aceite, WhatsApp com 55, PS5, primária, jogo e versão',c1.acao==='aceite'&&c1.whatsapp==='5599981810222'&&c1.console==='ps5'&&c1.vaga==='primaria'&&c1.jogo==='GTA V'&&c1.versao==='2026-11-v1'&&/^ACE-[A-Z0-9]{8}$/.test(c1.id),c1);
t('nunca envia senha, e-mail ou código',!Object.keys(c1).some(k=>/senha|email|codigo|password/i.test(k)));
t('modal fecha e o tutorial abre na PRIMÁRIA',!(await modal())&&await p.isVisible('#guide')&&/Primária/i.test(await p.textContent('header')),await p.textContent('header'));
const pend=await p.evaluate(()=>localStorage.getItem('mco_termos_pendentes_v1'));
t('aceite confirmado sai da fila de pendentes',pend==='{}',pend);

// Reabre: não pede de novo
await abrir('ps5');const n0=chamadas.length;await p.click('#choosePrimary');await p.waitForTimeout(300);
t('mesma vaga no mesmo aparelho: não pede os termos de novo',!(await modal())&&await p.isVisible('#guide')&&chamadas.length===n0);

// Menu lateral para a Secundária também passa pelo aceite
await p.evaluate(()=>document.getElementById('menuSecondary').click());await p.waitForTimeout(200);
t('trocar para Secundária pelo menu lateral pede os termos da secundária',!!(await modal())&&/SECUNDÁRIA/.test(await p.textContent('#mtTitulo')));
const txt2=await p.textContent('#mcoTermos');
t('termos da PS5 secundária: NÃO HABILITA e jogar sempre logado nesta conta',/NÃO HABILITA/.test(txt2)&&/sempre logado nesta conta/.test(txt2));
await p.keyboard.press('Escape');await p.waitForTimeout(150);
t('Esc fecha sem aceitar e continua na Primária',!(await modal())&&/Primária/i.test(await p.textContent('header')));
await p.evaluate(()=>document.getElementById('menuSecondary').click());await p.waitForTimeout(200);
await p.type('#mtWhats','99981810222');await p.check('#mtLi');await p.click('#mtOk');await p.waitForTimeout(500);
t('após aceitar, Secundária abre',/Secundária/i.test(await p.textContent('header')),await p.textContent('header'));
await p.evaluate(()=>document.querySelector('#stepNavigation button[data-index="12"]').click());await p.waitForTimeout(400);
t('etapa 13 da secundária agora é “NÃO habilitar compartilhamento”',/NÃO habilitar/.test(await p.textContent('#sceneTitle')),await p.textContent('#sceneTitle'));
t('instrução: NÃO selecione Habilitar',/NÃO selecione “Habilitar”/.test(await p.textContent('#actionText')),await p.textContent('#actionText'));
t('pode avançar dessa etapa',await p.isEnabled('#nextStep'));
await p.click('#secondaryTrouble');await p.waitForTimeout(200);
t('“Minha tela está diferente” oferece o caso “aparece Desativar”',/Aparece “Desativar”/.test(await p.textContent('#modalContent')));
await p.click('#secondaryBackStandard');await p.waitForTimeout(300);
t('caso “Desativar” mostra o caminho antigo (Desativar → OK)',/Desativar/.test(await p.textContent('#actionText')),await p.textContent('#actionText'));
await p.screenshot({path:'/tmp/tut_sec13.png'});

// PS4 + falha de rede
falhar=true;await p.evaluate(()=>localStorage.removeItem('mco_termos_aceites_v1'));
await abrir('ps4');await p.click('#primaryChoice');await p.waitForTimeout(200);
const t4=await p.textContent('#mcoTermos');
t('PS4 primária pede termos com ATIVA como PS4 principal',!!(await modal())&&/ATIVA<\/b>|ATIVA/.test(t4)&&/PS4 principal/.test(t4));
await p.type('#mtWhats','99981810222');await p.check('#mtLi');await p.click('#mtOk');await p.waitForTimeout(1200);
t('sem conexão com o registro, o cliente não trava: tutorial PS4 abre',await p.isVisible('#guide'));
const pend2=JSON.parse(await p.evaluate(()=>localStorage.getItem('mco_termos_pendentes_v1')));
t('aceite fica guardado como pendente',Object.keys(pend2).length===1&&Object.values(pend2)[0].console==='ps4');
falhar=false;const n1=chamadas.length;await p.goto(URL0);await p.click('#selectPs4');await p.waitForTimeout(1500);
const pend3=await p.evaluate(()=>localStorage.getItem('mco_termos_pendentes_v1'));
t('na próxima visita reenvia o pendente com o MESMO id e limpa a fila',chamadas.slice(n1).some(c=>c.id===Object.keys(pend2)[0])&&pend3==='{}',{pend3,ch:chamadas.slice(n1)});
await p.click('#secondaryChoice');await p.waitForTimeout(200);
t('PS4 secundária: NÃO ATIVA como PS4 principal',/NÃO ATIVA/.test(await p.textContent('#mcoTermos')));
t('sem erros de JavaScript',erros.length===0,erros);

// Celular
const m=await ctx.newPage();m.setViewportSize({width:390,height:844});
await m.goto(URL0);await m.evaluate(()=>localStorage.clear());await m.goto(URL0);await m.click('#selectPs5');await m.waitForTimeout(1300);
await m.click('#chooseSecondary');await m.waitForTimeout(300);await m.screenshot({path:'/tmp/tut_termos_m.png'});
const box=await m.evaluate(()=>{const r=document.querySelector('#mtOk').getBoundingClientRect();return {b:r.bottom,h:innerHeight,sw:document.documentElement.scrollWidth};});
t('celular: botão Aceitar visível sem rolar a página e sem rolagem lateral',box.b<=box.h&&box.sw<=390,box);
const d=await ctx.newPage();await d.goto(URL0);await d.evaluate(()=>localStorage.clear());await d.goto(URL0);await d.click('#selectPs5');await d.waitForTimeout(1300);await d.click('#choosePrimary');await d.waitForTimeout(300);await d.screenshot({path:'/tmp/tut_termos_d.png'});
await b.close();console.log(`\n${ok}/${tot} passaram`);process.exitCode=ok===tot?0:1;
})();
