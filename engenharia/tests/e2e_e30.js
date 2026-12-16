// e30 (pedidos do Hugo, 04/12/2026):
// 1) o handover sai da janela da operação e vai para a barra ("✉ Handover", ao lado de "⧉ Criar template");
// 2) a janela do handover é a do "Fechar embarque por operação" do Painel de Compras: escolhe a sonda, as operações
//    aparecem embaixo (com caixinha, várias, filtro por mês), prévia do embarque (cada operação, consumo, backup,
//    a bordo, a embarcar), Excel da prévia, handovers já enviados da sonda (revisar/reenviar, baixar o .eml);
// 3) continua pedindo SO, WBS e VIDA (de cada operação) antes de enviar; depois os itens e o e-mail (.eml), com a
//    pré-visualização e os destinatários de sempre, que ficam salvos para os próximos envios;
// 4) Inventário das sondas: caixinha à esquerda de cada química — a desmarcada sai só da conta financeira (US$);
//    as quantidades continuam valendo para tudo.
// Uso: node tests/e2e_e30.js [EARL_Engenharia.html]
const {abrir} = require('./harness');
const {montar} = require('../walkthrough/demo');
const fs = require('fs');
const path = require('path');
const ARQ = path.resolve(process.argv[2] || path.join(__dirname, '..', 'EARL_Engenharia.html'));
let ok = 0, falhas = 0;
const conf = (c, msg, extra) => { if (c) { ok++; console.log('  ✓ ' + msg); } else { falhas++; console.log('  ✗ ' + msg + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const f2 = v => 'US$ ' + Number(v).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const num = t => Number(String(t).replace(/[^\d,-]/g, '').replace(',', '.'));
const perto = (a, b, tol = 0.011) => Math.abs(a - b) <= tol;
const job = (p, id) => p.evaluate(i => loadDB().plannedJobs.find(j => j.id === i), id);
const decWord = v => v.replace(/=\?UTF-8\?B\?([^?]+)\?=\s*/g, (_, b) => Buffer.from(b, 'base64').toString('utf8'));
function lerEml(txt) {
  const [cab, ...resto] = txt.split('\r\n\r\n');
  const h = {};
  cab.replace(/\r\n\s+/g, ' ').split('\r\n').forEach(l => { const i = l.indexOf(':'); h[l.slice(0, i).toLowerCase()] = l.slice(i + 1).trim(); });
  const corpo = resto.join('\r\n\r\n');
  const partes = {};
  for (const tipo of ['text/plain', 'text/html']) {
    const i = corpo.indexOf('Content-Type: ' + tipo);
    const ini = corpo.indexOf('\r\n\r\n', i) + 4;
    const fim = corpo.indexOf('\r\n--', ini);
    partes[tipo] = Buffer.from(corpo.slice(ini, fim).replace(/\r\n/g, ''), 'base64').toString('utf8');
  }
  return {h, assunto: decWord(h.subject || ''), texto: partes['text/plain'], html: partes['text/html']};
}
async function baixar(page, acao) {
  const [dl] = await Promise.all([page.waitForEvent('download'), acao()]);
  const p = await dl.path();
  return {nome: dl.suggestedFilename(), txt: fs.readFileSync(p, 'utf8'), tam: fs.statSync(p).size};
}

(async () => {
  const {browser, page: p, errs} = await abrir(ARQ, {w: 1440, h: 1000, hoje: '2026-11-28'});
  await p.waitForSelector('.eng-tools', {timeout: 60000});
  await montar(p);
  // e36: o handover usa a SALES ORDER - CONSIGNAÇÃO (soConsig); a dm04 tem a mesma SO nas duas
  await p.evaluate(() => { const d = loadDB(); d.plannedJobs.forEach(j => { if (j.id === 'dm04') j.soConsig = j.salesOrder; }); saveDB(d); });
  await p.reload();
  await p.waitForSelector('.eng-tools', {timeout: 60000});
  conf(Number((/ e(\d+) /.exec(await p.evaluate(() => EARL_VERSION)) || [])[1]) >= 30, 'versão e30 ou mais nova', await p.evaluate(() => EARL_VERSION));
  await p.click('.eng2-card:has-text("P&A")');
  await p.waitForSelector('.gp[data-pj]');
  const rigTxt = async (sel, re) => (await p.locator(sel + ' option').allTextContents()).find(t => re.test(t));
  const escolherSonda = async re => { await p.selectOption('.eng-hosel-rig', {label: await rigTxt('.eng-hosel-rig', re)}); await p.waitForTimeout(250); };
  const opLinha = poco => p.locator('.eng-hosel-op', {hasText: poco});
  const celula = async (sec, prod, col) => {
    const cab = await p.locator(sec + ' thead th').allInnerTexts();
    const i = cab.findIndex(t => t.replace(/\s+/g, ' ').trim().toUpperCase().indexOf(col.toUpperCase()) === 0);
    return (await p.locator(sec + ' tbody tr', {hasText: prod}).first().locator('td').nth(i).innerText()).trim().split('\n')[0].trim(); // e34: só o número (embaixo vem "como foi calculado")
  };

  console.log('1. "✉ Handover" na barra, ao lado de "⧉ Criar template"; fora da janela da operação');
  const bt = p.locator('.eng-ho-ab');
  conf(await bt.count() === 1 && /Handover/.test(await bt.innerText()), 'botão "✉ Handover" na barra');
  const vizinho = await bt.evaluate(b => (b.nextElementSibling || {}).textContent || '');
  conf(/Criar template/.test(vizinho), 'fica logo antes do "⧉ Criar template"', vizinho);
  await p.evaluate(() => window.engAbrirOperacao('dm04'));
  await p.waitForSelector('.eng-modal .eng-mf');
  const btsOp = await p.locator('.eng-modal .eng-mf button').allInnerTexts();
  conf(!btsOp.some(t => /handover/i.test(t)), 'janela da operação sem botão de handover', btsOp);
  await p.locator('.eng-modal .eng-mf button', {hasText: /^(Cancelar|Fechar)$/}).last().click();
  await p.waitForTimeout(250);

  console.log('2. Escolher a sonda; as operações aparecem embaixo');
  await bt.click();
  await p.waitForSelector('.eng-hosel');
  conf(/Escolha a sonda/.test(await p.innerText('.eng-hosel-vazio')), 'abre pedindo a sonda');
  const sondas = await p.locator('.eng-hosel-rig option').allTextContents();
  conf(sondas.some(t => /NS-32/.test(t)) && sondas.some(t => /NS-45/.test(t)) && !sondas.some(t => /Olinda|NS-38/.test(t)), 'só as sondas do contrato aberto (P&A)', sondas);
  await escolherSonda(/NS-32/);
  const ops = await p.locator('.eng-hosel-op').allInnerTexts();
  conf(ops.length === 2 && /7-ABL-40-RJS/.test(ops[0]) && /7-ABL-44-RJS/.test(ops[1]), 'NS-32: as 2 operações previstas (as concluídas não entram), por data', ops);
  conf(await p.locator('.eng-hosel-mes').allInnerTexts().then(l => l.join('|').toLowerCase()) === 'nov/2026|dez/2026', 'agrupadas por mês');
  conf(/Marque as opera/.test(await p.innerText('.eng-hosel')), 'sem operação marcada: pede para marcar');
  // filtro de meses
  await p.locator('.eng-hosel-ml label', {hasText: 'dez/2026'}).locator('input').uncheck();
  conf(await p.locator('.eng-hosel-op').count() === 1, 'desmarcar dez/2026 esconde a operação de dezembro');
  await p.locator('.eng-hosel-ml label', {hasText: 'dez/2026'}).locator('input').check();
  // marcar várias
  await p.locator('.eng-hosel-todas input').check();
  conf(await p.locator('.eng-hosel-op input:checked').count() === 2, '"Operações" marca todas as da lista');
  conf(/2 operação\(ões\) marcada\(s\) · nov\/2026, dez\/2026/.test(await p.innerText('.eng-hosel-conta')), 'contador com os meses', await p.innerText('.eng-hosel-conta'));
  await opLinha('7-ABL-44-RJS').locator('input').uncheck();
  conf(await p.locator('.eng-hosel-todas input').evaluate(e => e.indeterminate), 'uma desmarcada: "Operações" fica parcial');
  await opLinha('7-ABL-44-RJS').locator('input').check();

  console.log('3. Prévia do embarque');
  const ref = await p.evaluate(() => {
    const d = loadDB(), r = d.rigs.find(x => x.nomePetrobras === 'NS-32' || x.name === 'NS-32');
    const inv = d.invSondas.find(c => c.id === 'inv_dm1');
    const q = n => inv.itens.find(i => i.nome.toUpperCase().indexOf(n) === 0);
    return {halad: q('HALAD-344'), cim: q('CIMENTO CLASS G'), rig: r.id};
  });
  const q = (prod, col) => celula('.eng-hosel-quim', prod, col);
  conf(await q('HALAD-344', '18/11/2026') === '300' && await q('HALAD-344', '15/12/2026') === '300', 'uma coluna por operação (300 em cada)');
  // e33/e34: a prévia é a do pior cenário — Consumo previsto, Backup, Consumo total (o backup de uma operação é o
  // estoque da próxima)
  conf(await q('HALAD-344', 'Consumo previsto') === '600', 'consumo previsto 600 (300 + 300)');
  conf(await q('HALAD-344', 'Backup') === '100%' && await q('HALAD-344', 'Consumo total') === '900', 'backup padrão 100% → consumo total (pior cenário) max(300 × 2, 300 + 300 × 2) = 900 (o backup da 1ª operação é o estoque da 2ª; antes 1.200)', await q('HALAD-344', 'Consumo total'));
  conf(num(await q('HALAD-344', 'A bordo')) === ref.halad.qtd, 'a bordo = última contagem do Inventário das sondas (' + ref.halad.qtd + ')', await q('HALAD-344', 'A bordo'));
  conf(num(await q('HALAD-344', 'A embarcar')) === 900 - ref.halad.qtd, 'a embarcar = necessidade − a bordo', await q('HALAD-344', 'A embarcar'));
  conf(await p.locator('.eng-hosel-quim .eng-hosel-emb.on').count() === 2, 'itens a embarcar em destaque');
  conf(/Inventário das sondas, contagem de 05\/11\/2026/.test(await p.innerText('.eng-hosel-res')), 'diz de onde vem o a bordo');
  conf(await p.locator('.eng-hosel-cas tbody tr').count() === 1, 'casing equipment na prévia');
  const xl = await baixar(p, () => p.click('.eng-hosel-xls'));
  conf(/^Previa handover NS-32 .*\.xlsx$/.test(xl.nome) && xl.tam > 3000, 'Excel da prévia (sem fechar)', xl.nome);
  conf(await p.locator('.eng-hosel').count() === 1, 'a janela continua aberta depois do Excel');
  conf(/Handovers enviados desta sonda \(0\)/i.test(await p.innerText('.eng-hosel')), 'nenhum handover enviado ainda');

  console.log('4. SO, WBS e VIDA de cada operação (e31: individuais por operação)');
  await p.click('.eng-hosel-ok');
  await p.waitForSelector('.eng-hoid');
  const lin = poco => p.locator('.eng-hoid-op', {hasText: poco});
  const vidaIn = poco => lin(poco).locator('td').nth(3).locator('input');
  conf(await p.locator('.eng-hoid-op').count() === 2 && await p.locator('.eng-hoid-tab thead th').allInnerTexts().then(l => /Sales Order/i.test(l.join('|')) && /WBS/i.test(l.join('|')) && /VIDA/i.test(l.join('|'))), 'uma linha por operação, com Sales Order, WBS e Nº VIDA');
  conf(await lin('7-ABL-40-RJS').locator('.eng-hoid-so').inputValue() === '460100104' && /100104/.test(await vidaIn('7-ABL-40-RJS').inputValue()), '1ª operação: a SO e a VIDA que ela já tinha');
  conf(await lin('7-ABL-44-RJS').locator('.eng-hoid-so').inputValue() === '' && !/\d/.test(await vidaIn('7-ABL-44-RJS').inputValue()), '2ª operação: em branco (não copia a da 1ª)');
  conf(await p.locator('.eng-hoid-ok').isDisabled(), 'sem a SO e a VIDA da 2ª operação não continua');
  conf(/Falta a Sales Order .*7-ABL-44-RJS/.test(await p.innerText('.eng-hoid')) && /Falta o Nº VIDA .*7-ABL-44-RJS/.test(await p.innerText('.eng-hoid')), 'diz qual operação está sem SO e sem VIDA');
  await lin('7-ABL-44-RJS').locator('.eng-hoid-so').fill('4601009');
  conf(await p.locator('.eng-hoid-ok').isDisabled() && /7-ABL-44-RJS \(7\/9\)/.test(await p.innerText('.eng-hoid-err-so')), 'SO incompleta não continua (7/9)', await p.innerText('.eng-hoid-err-so'));
  await p.click('.eng-hoid-volta');
  await p.waitForSelector('.eng-hosel');
  conf(await p.locator('.eng-hosel-op input:checked').count() === 2 && /NS-32/.test(await p.locator('.eng-hosel-rig option:checked').innerText()), '"← Voltar às operações" mantém a sonda e as marcadas');
  await p.click('.eng-hosel-ok');
  await p.waitForSelector('.eng-hoid');
  conf(await lin('7-ABL-44-RJS').locator('.eng-hoid-so').inputValue() === '4601009', 'voltando, o que foi digitado em cada operação continua');
  await lin('7-ABL-44-RJS').locator('.eng-hoid-so').fill('460100555');
  await lin('7-ABL-40-RJS').locator('.eng-hoid-wbs').fill('BR-123.45');
  await lin('7-ABL-44-RJS').locator('.eng-hoid-wbs').fill('BR-777.01');
  await vidaIn('7-ABL-44-RJS').fill('654321');
  conf(!(await p.locator('.eng-hoid-ok').isDisabled()), 'com a SO e a VIDA de cada operação, libera');
  await p.click('.eng-hoid-ok');
  await p.waitForSelector('.ho-modal');
  const sw = async poco => (await p.locator('.ho-modal .ho-op', {hasText: poco}).locator('.ho-sowbs').innerText()).replace(/\s+/g, ' ');
  conf(/SO 460100104 · WBS BR-123\.45/.test(await sw('7-ABL-40-RJS')) && /SO 460100555 · WBS BR-777\.01/.test(await sw('7-ABL-44-RJS')), 'itens: cada operação com a sua SO e WBS', [await sw('7-ABL-40-RJS'), await sw('7-ABL-44-RJS')]);
  conf(await p.locator('.ho-modal .eng-ho-alterar').count() === 1, '"alterar SO, WBS e VIDA" nos itens');

  console.log('5. Fechar o embarque e gerar o e-mail (.eml)');
  const pend = await p.locator('.ho-pend').count();
  conf(pend === 0, 'sem pendências', pend ? await p.locator('.ho-pend').allInnerTexts() : '');
  await p.click('.ho-modal button:has-text("Continuar para o e-mail")');
  await p.waitForSelector('.hm-modal');
  const gerar = p.locator('.hm-gerar');
  conf(/Fechar embarque e gerar o e-mail \(\.eml\)/.test(await gerar.innerText()), 'botão "✓ Fechar embarque e gerar o e-mail (.eml)"', await gerar.innerText());
  conf(await p.locator('.hm-prev').count() === 1, 'pré-visualização do e-mail');
  conf(await gerar.isDisabled(), 'sem destinatário não gera');
  await p.locator('.hm-tab tr', {hasText: 'logistica.macae@exemplo.com'}).locator('.hm-to').check();
  await p.locator('.hm-tab tr', {hasText: 'coordenacao.macae@exemplo.com'}).locator('.hm-cc').check();
  await p.fill('.hm-novo', 'base.macae@exemplo.com');
  await p.click('.hm-add button:has-text("＋ Para")');
  const ass = await p.innerText('.hm-assunto');
  conf(/NS-32/.test(ass) && /SO 460100104 \/ 460100555/.test(ass), 'assunto com a sonda e as SOs das operações', ass);
  const e1 = await baixar(p, () => gerar.click());
  const m1 = lerEml(e1.txt);
  conf(e1.nome.endsWith('.eml') && m1.assunto === ass, '.eml gerado com o assunto mostrado', e1.nome);
  conf(/logistica\.macae@exemplo\.com/.test(m1.h.to) && /base\.macae@exemplo\.com/.test(m1.h.to) && /coordenacao\.macae@exemplo\.com/.test(m1.h.cc || ''), 'Para e Cc escolhidos', [m1.h.to, m1.h.cc]);
  conf(/7-ABL-40-RJS/.test(m1.html) && /7-ABL-44-RJS/.test(m1.html) && /H654321/.test(m1.html) && /H100104/.test(m1.html) && /BR-123\.45/.test(m1.html), 'corpo com as 2 operações, as VIDAs e a WBS');
  const tabOps = (m1.html.split('Operações incluídas (2)')[1] || '').split('</table>')[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  conf(/7-ABL-40-RJS .*460100104 BR-123\.45 H100104/.test(tabOps) && /7-ABL-44-RJS .*460100555 BR-777\.01 H654321/.test(tabOps), 'e-mail: tabela das operações com a SO, a WBS e a VIDA de cada uma', tabOps.slice(0, 400));
  conf(/SO 460100555/.test(m1.texto) && /WBS BR-777\.01/.test(m1.texto), 'texto simples também com a SO e a WBS de cada operação');
  await p.waitForTimeout(300);
  const st = await p.evaluate(() => { const d = loadDB(); return {ho: d.handovers.filter(h => h.status === 'email'), mail: d.hoMail, j4: d.plannedJobs.find(j => j.id === 'dm04'), j6: d.plannedJobs.find(j => j.id === 'dm06')}; });
  conf(st.ho.length === 1 && st.ho[0].opIds.join() === 'dm04,dm06' && st.ho[0].salesOrder === '460100104 / 460100555', 'um handover com as 2 operações (e as 2 SOs)', st.ho.map(h => [h.opIds, h.salesOrder]));
  conf(JSON.stringify(st.ho[0].operacoes.map(o => [o.salesOrder, o.wbs, o.vida])) === JSON.stringify([['460100104', 'BR-123.45', 'H100104'], ['460100555', 'BR-777.01', 'H654321']]), 'o handover guarda a SO, a WBS e a VIDA de cada operação', st.ho[0].operacoes.map(o => [o.salesOrder, o.wbs, o.vida]));
  conf(st.j4.soConsig === '460100104' && st.j6.soConsig === '460100555' && st.j4.wbs === 'BR-123.45' && st.j6.wbs === 'BR-777.01' && st.j6.vida === 'H654321', 'cada operação gravada com a sua SO (de consignação), WBS e VIDA', [st.j4.soConsig, st.j6.soConsig, st.j4.wbs, st.j6.wbs, st.j6.vida]);
  conf(JSON.stringify(st.mail.to) === JSON.stringify(['logistica.macae@exemplo.com', 'base.macae@exemplo.com']) && JSON.stringify(st.mail.cc) === JSON.stringify(['coordenacao.macae@exemplo.com']) && st.mail.emails.includes('base.macae@exemplo.com'), 'destinatários salvos para os próximos envios', st.mail);

  console.log('6. A operação mostra o handover enviado, sem botão; revisar pela barra');
  await p.evaluate(() => window.engAbrirOperacao('dm04'));
  await p.waitForSelector('.eng-modal .hm-banner');
  conf(/versão 1/.test(await p.innerText('.eng-modal .hm-banner')) && await p.locator('.eng-modal .hm-banner-dica').count() === 1, 'banner "Handover enviado · versão 1" com a dica da barra');
  conf(await p.locator('.eng-modal button', {hasText: /Handover|Baixar o e-mail/}).count() === 0, 'nenhum botão de handover na janela da operação');
  await p.locator('.eng-modal .eng-mf button', {hasText: /^(Cancelar|Fechar)$/}).last().click();
  await p.waitForTimeout(250);
  await bt.click();
  await p.waitForSelector('.eng-hosel');
  await escolherSonda(/NS-32/);
  conf(await p.locator('.eng-hosel-op.dis').count() === 2 && await p.locator('.eng-hosel-op input:disabled').count() === 2, 'as operações com handover aparecem travadas');
  conf(await p.locator('.eng-hosel-op .hm-tag', {hasText: 'handover v1'}).count() === 2, 'com o selo "✉ handover v1"');
  conf(await p.locator('.eng-hosel-env tbody tr').count() === 1, '"Handovers enviados desta sonda": 1');
  const e1b = await baixar(p, () => p.click('.eng-hosel-eml'));
  conf(lerEml(e1b.txt).assunto === ass && e1b.nome === e1.nome, '"⬇ .eml" baixa o mesmo e-mail');
  await p.click('.eng-hosel-rev');
  await p.waitForSelector('.ho-modal');
  await p.click('.ho-modal .eng-ho-alterar');
  await p.waitForSelector('.eng-hoid');
  conf(await lin('7-ABL-40-RJS').locator('.eng-hoid-so').inputValue() === '460100104' && await lin('7-ABL-44-RJS').locator('.eng-hoid-so').inputValue() === '460100555' && await lin('7-ABL-44-RJS').locator('.eng-hoid-wbs').inputValue() === 'BR-777.01', 'revisão: "alterar" mostra a SO e a WBS de cada operação');
  conf(await p.locator('.eng-hoid-volta').count() === 0, 'revisão: sem "← Voltar às operações"');
  await p.click('.eng-hoid-ok');
  await p.waitForSelector('.ho-modal');
  await p.click('.ho-modal button:has-text("Continuar para o e-mail")');
  await p.waitForSelector('.hm-modal');
  conf(/ - REV 2$/.test(await p.innerText('.hm-assunto')), 'revisão: assunto termina com "- REV 2"');
  conf(await p.locator('.hm-to:checked').count() === 2 && await p.locator('.hm-cc:checked').count() === 1, 'revisão: destinatários já marcados');
  await p.click('.hm-modal .modal-close');
  await p.waitForTimeout(250);
  if (await p.locator('.ho-modal').count()) await p.locator('.ho-modal button', {hasText: /^Cancelar$/}).first().click();
  await p.waitForTimeout(250);
  conf(!(await p.locator('.overlay .ho-modal, .overlay .hm-modal, .eng-hosel').count()), 'janelas do handover fechadas');

  console.log('7. "Handover" da Lista abre a janela com a sonda e a operação marcadas');
  await p.click('.db-tab:has-text("Lista")');
  if (await p.locator('.eng-lista-todas').count()) await p.click('.eng-lista-todas');
  await p.waitForTimeout(250);
  await p.locator('tr', {hasText: '7-MRL-15-RJS'}).locator('button', {hasText: 'Handover'}).first().click();
  await p.waitForSelector('.eng-hosel');
  conf(/NS-45/.test(await p.locator('.eng-hosel-rig option:checked').innerText()), 'sonda da operação escolhida');
  conf(await opLinha('7-MRL-15-RJS').locator('input').isChecked() && await p.locator('.eng-hosel-op input:checked').count() === 1, 'a operação já vem marcada (só ela)');
  conf(/Contingência/.test(await opLinha('7-MRL-15-RJS').innerText()), 'operação em contingência sinalizada');
  await p.click('.eng-hosel-ok');
  await p.waitForSelector('.eng-hoid');
  await p.fill('.eng-hoid-so', '460100777');
  await p.locator('.eng-hoid-op td').nth(3).locator('input').fill('555555');
  await p.click('.eng-hoid-ok');
  await p.waitForSelector('.ho-modal');
  await p.click('.ho-modal button:has-text("Continuar para o e-mail")');
  await p.waitForSelector('.hm-modal');
  const marcados = await p.locator('.hm-tab tr:has(.hm-to:checked)').allInnerTexts();
  conf(marcados.length === 2 && /logistica/.test(marcados.join()) && /base\.macae/.test(marcados.join()) && await p.locator('.hm-cc:checked').count() === 1, 'handover novo: os destinatários salvos já vêm marcados', marcados);
  const e2 = await baixar(p, () => p.click('.hm-gerar'));
  conf(/SO 460100777/.test(lerEml(e2.txt).assunto), 'segundo handover gerado (NS-45)');
  await p.waitForTimeout(300);

  console.log('8. Inventário das sondas: caixinha do valor financeiro');
  await p.click('.db-tab:has-text("Inventário das sondas")');
  await p.waitForSelector('.ei-mat');
  const cu = await p.evaluate(s => Number((loadDB().quimicos.find(x => String(x.sap) === String(s)) || {}).usd), ref.halad.sap);
  const qN45 = await p.evaluate(() => loadDB().invSondas.find(c => c.id === 'inv_dm2').itens.find(i => /^HALAD-344/i.test(i.nome)).qtd);
  const qTot = ref.halad.qtd + qN45;
  const V0 = await p.evaluate(() => window.engInvValorAtual());
  const linha = () => p.locator('.ei-mat tbody tr', {hasText: 'HALAD-344'}).first();
  conf(await p.locator('.ei-mat tbody .ei-fin-ck').count() === await p.locator('.ei-mat tbody tr').count() && await p.locator('.ei-mat tbody .ei-fin-ck:checked').count() === await p.locator('.ei-mat tbody tr').count(), 'uma caixinha por química, todas marcadas no começo');
  conf(await p.locator('.ei-mat thead th').first().locator('.ei-fin-todas').count() === 1, 'caixinha "todas" na 1ª coluna do cabeçalho');
  await linha().locator('.ei-fin-ck').uncheck();
  await p.waitForTimeout(250);
  const V1 = await p.evaluate(() => window.engInvValorAtual());
  conf(perto(V1, V0 - qTot * cu, 0.02), 'desmarcar HALAD-344 tira só ele do valor (US$)', {V0, V1, esperado: V0 - qTot * cu});
  conf(await linha().evaluate(e => e.classList.contains('ei-fora')) && /fora do valor/.test(await linha().locator('.ei-tot-usd').innerText()), 'linha apagada, "fora do valor" no Total US$');
  const cab = await p.locator('.ei-mat thead th').allInnerTexts();
  const iTot = cab.findIndex(t => /^Total$/i.test(t.trim()));
  conf(num(await linha().locator('td').nth(iTot).innerText()) === qTot, 'a quantidade continua (Total = ' + qTot + ')', await linha().locator('td').nth(iTot).innerText());
  conf(await p.innerText('.ei-tot-geral') === f2(V1), 'rodapé: valor a bordo sem a química desmarcada', await p.innerText('.ei-tot-geral'));
  conf((await p.innerText('.ei-kpi-valor')).indexOf(f2(V1)) >= 0, 'KPI "Valor a bordo (US$)" sem a química desmarcada', await p.innerText('.ei-kpi-valor'));
  conf(/1 fora do valor/.test(await p.locator('.ei-card', {hasText: 'NS-32'}).locator('.ei-card-v').innerText()), 'cartão da sonda: "1 fora do valor"');
  conf(/1 química\(s\) fora do valor/.test(await p.innerText('.ei-fin-nota')), 'aviso com o número de químicas fora');
  conf(await p.locator('.ei-fin-todas').evaluate(e => e.indeterminate), '"todas" fica parcial');
  const fora = await p.evaluate(() => loadDB().engInvFinFora);
  conf(JSON.stringify(fora) === JSON.stringify(['sap:' + ref.halad.sap]), 'escolha gravada no arquivo', fora);
  // quantidades continuam valendo: a bordo do handover (NS-45, operação ainda sem handover)
  await bt.click();
  await p.waitForSelector('.eng-hosel');
  await escolherSonda(/NS-45/);
  await opLinha('7-MRL-20-RJS').locator('input').check();
  // e36: a operação da NS-45 com handover enviado (e ainda não concluída) tem o consumo reservado: aparece "inventário 95 − X reservado"
  const abTxt = await p.locator('.eng-hosel-quim tbody tr', {hasText: 'HALAD-344'}).first().innerText();
  conf(num(await q('HALAD-344', 'A bordo')) === qN45 || new RegExp('inventário ' + qN45 + '\\b').test(abTxt), 'o handover continua usando a quantidade a bordo da química desmarcada (' + qN45 + ')', abTxt.replace(/\s+/g, ' '));
  await p.click('.eng-hosel .eng-mf button:has-text("Cancelar")');
  // contagem (editor)
  await p.locator('.ei-card', {hasText: 'NS-32'}).locator('.ei-editar').click();
  await p.waitForSelector('.ei-itens');
  const lEd = p.locator('.ei-itens tbody tr').filter({has: p.locator('.ei-nome[value^="HALAD-344"]')}).first();
  conf(/fora do valor/.test(await lEd.locator('.ei-cogs-t').innerText()), 'na contagem: "fora do valor" na linha');
  conf(/US\$/.test(await p.innerText('.ei-ed-total')), 'rodapé da contagem com o valor', await p.innerText('.ei-ed-total'));
  await p.locator('.ei-ed button, .eng-modal button', {hasText: /^(Cancelar|Fechar)$/}).first().click().catch(() => {});
  await p.waitForTimeout(300);
  // recarregar: a escolha continua
  await p.reload();
  await p.waitForSelector('.eng-tools', {timeout: 60000});
  if (!(await p.locator('.eng2-ctbar').count())) await p.click('.eng2-card:has-text("P&A")');
  await p.click('.db-tab:has-text("Inventário das sondas")');
  await p.waitForSelector('.ei-mat');
  conf(!(await linha().locator('.ei-fin-ck').isChecked()) && perto(await p.evaluate(() => window.engInvValorAtual()), V1, 0.02), 'depois de recarregar continua fora do valor');
  await p.locator('.ei-fin-todas').check();
  await p.waitForTimeout(250);
  conf(perto(await p.evaluate(() => window.engInvValorAtual()), V0, 0.02) && (await p.evaluate(() => loadDB().engInvFinFora)).length === 0, '"todas" marca de novo: valor volta ao inicial');
  await p.click('.eng-desfazer');
  await p.waitForTimeout(300);
  conf(!(await linha().locator('.ei-fin-ck').isChecked()) && perto(await p.evaluate(() => window.engInvValorAtual()), V1, 0.02), '"↶ Desfazer" volta a escolha anterior');
  await p.locator('.ei-fin-todas').check();
  await p.waitForTimeout(250);

  conf(!errs.length, 'sem erros no console', errs);
  await browser.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
