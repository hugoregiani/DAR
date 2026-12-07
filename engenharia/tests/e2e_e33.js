// e33 (pedidos do Hugo, 04/12/2026):
// 1. COGS da operação sem as químicas/casing marcadas como contingência (só as linhas firmes);
// 2. inventário de casing nas sondas: "Tipo de material" (Químicos | Casing) antes de incluir, a busca do SAP no catálogo
//    do tipo, o valor a bordo da sonda completo e por tipo;
// 3. handover: consumo total = pior cenário (e34: o maior entre o cenário firme + backup e o cenário de contingência; a
//    operação inteira em contingência entra como contingência, na mesma linha), COGS a embarcar por produto e o total, a prévia
//    do embarque também no passo dos itens e no e-mail, "Copiar previsto → solicitado" e os botões "← Voltar";
// 4. janelas: mover pelo título e não fechar com clique fora;
// 5. cores das sondas no exportar/importar (conflito: vale a do contrato de serviço).
// Uso: node tests/e2e_e33.js [EARL_Engenharia.html]
const {abrir, exportarDados, baixarVarios} = require('./harness');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ARQ = path.resolve(process.argv[2] || path.join(__dirname, '..', 'EARL_Engenharia.html'));
let ok = 0, falhas = 0;
const conf = (c, msg, extra) => { if (c) { ok++; console.log('  ✓ ' + msg); } else { falhas++; console.log('  ✗ ' + msg + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const num = t => Number(String(t).replace(/[^\d,-]/g, '').replace(',', '.'));
const perto = (a, b, tol = 0.011) => Math.abs(a - b) <= tol;
const usd = v => 'US$ ' + v.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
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
  return {nome: dl.suggestedFilename(), txt: fs.readFileSync(p, 'utf8'), buf: fs.readFileSync(p)};
}
const CT = 'ct_5900_0127108_24';
const RIG = 'hg_rig_11_norbeviii';
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'e2e_e33_'));
const FOTOS = process.env.EARL_E33_FOTOS || ''; // pasta para as fotos das telas (opcional)
const foto = async (pg, nome) => { if (FOTOS) await pg.screenshot({path: path.join(FOTOS, nome + '.png')}); };

(async () => {
  const {browser, page: p, errs} = await abrir(ARQ, {w: 1440, h: 1000, hoje: '2026-11-28'});
  await p.waitForSelector('.eng2-card', {timeout: 60000});
  conf(Number((/ e(\d+) /.exec(await p.evaluate(() => EARL_VERSION)) || [])[1]) >= 33, 'versão e33 ou mais nova', await p.evaluate(() => EARL_VERSION));
  console.log('Dados de teste (NS-32): A = química 50 firme + 80 contingência, BARITA 30 só contingência, casing 2 + 3 cont.; B = 20 firme; C = operação inteira em contingência (10 e casing 1)');
  const P0 = await p.evaluate(({CT, RIG}) => {
    const d = loadDB();
    const ct = d.contratos.find(c => c.id === CT);
    ct.items.forEach(i => { delete i.usd; delete i.brl; });
    ct.items[0].usd = 100;
    ct.reajustes = [];
    const q1 = d.quimicos[0], q2 = d.quimicos[1];
    q1.usd = 4; q2.usd = 10;
    const c1 = d.casingEquip[0];
    c1.usd = 100;
    const ag = new Date().toISOString();
    const pe = dt => [{funcao: 'Tamponeiro', qty: 1, pessoas: pePessoas({qty: 1}, dt)}];
    const base = {loc: 'macae', clienteName: 'Petrobras', contratoLabel: ct.numero, contratoId: CT, rigId: RIG, casing: '', tipoOutro: '', durationDays: 1, wbs: '', vida: 'H123456', anchor: 'fixed', templateId: '', notes: '', equipNeeds: [], chems: [], casingNeeds: [], ppuNeeds: [], status: PJ_STATUS.PLAN, createdAt: ag, updatedAt: ag, log: [], contingencia: false, riscoRec: 0, risco: null};
    const Q1 = {sap: q1.sap, name: q1.nome, unit: q1.unid}, Q2 = {sap: q2.sap, name: q2.nome, unit: q2.unid}, C1 = {sap: c1.sap, name: c1.name, unit: c1.unit};
    const ppu = qty => ({ref: ct.items[0].ref, desc: ct.items[0].desc, unit: ct.items[0].unit, qty});
    d.plannedJobs = [
      {...base, id: 'e33A', well: 'A-33', tipoOp: 'LWO', date: '2026-12-10', baselineDate: '2026-12-10', salesOrder: '460100331',
        chems: [{...Q1, qty: 50}, {...Q1, qty: 80, cont: true, _r: 'r2'}, {...Q2, qty: 30, cont: true}],
        casingNeeds: [{...C1, qty: 2}, {...C1, qty: 3, cont: true, _r: 'r3'}], ppuNeeds: [ppu(1)], peopleNeeds: pe('2026-12-10')},
      {...base, id: 'e33B', well: 'B-33', tipoOp: 'LWO', date: '2026-12-20', baselineDate: '2026-12-20', salesOrder: '460100332',
        chems: [{...Q1, qty: 20}], ppuNeeds: [ppu(1)], peopleNeeds: pe('2026-12-20')},
      {...base, id: 'e33C', well: 'C-33', tipoOp: 'LWO', date: '2027-01-05', baselineDate: '2027-01-05', salesOrder: '460100333', contingencia: true, riscoRec: 40, risco: 60,
        chems: [{...Q1, qty: 10}], casingNeeds: [{...C1, qty: 1}], ppuNeeds: [ppu(1)], peopleNeeds: pe('2027-01-05')}
    ];
    d.invSondas = (d.invSondas || []).filter(c => c.rigId !== RIG);
    d.darItems = (d.darItems || []).filter(i => i.rigId !== RIG);
    d.hoMail = {...(d.hoMail || {}), nome: 'Teste e33'};
    saveDB(d);
    return {q1: q1.nome, q2: q2.nome, c1: c1.name, sapQ1: q1.sap, sapC1: c1.sap, nomeCt: ct.name, cas2: (d.casingEquip.find((c, i) => i > 0 && c.sap) || {}).sap};
  }, {CT, RIG});
  await p.reload();
  await p.waitForSelector('.eng2-card');
  await p.waitForFunction(() => typeof window.engGerDados === 'function');
  const job = id => p.evaluate(i => loadDB().plannedJobs.find(j => j.id === i), id);
  const pac = () => p.evaluate(() => window.engGerDados().pacote);
  const ops = async () => Object.fromEntries((await pac()).operacoes.map(o => [o.id, o]));

  console.log('1. COGS da operação: só as linhas firmes (a química/casing em contingência fica fora)');
  let P = await ops();
  const oA = P.e33A;
  const lq1 = oA.previsto.quimicas.find(l => l.nome === P0.q1), lc1 = oA.previsto.casing.find(l => l.nome === P0.c1);
  conf(lq1 && lq1.qtd === 50 && lq1.qtdFirme === 50 && lq1.qtdContingencia === 80, 'química: 50 firme e 80 em contingência → entra 50 (a contingência vai junto, para consulta)', lq1);
  conf(!oA.previsto.quimicas.some(l => l.nome === P0.q2), 'BARITA só em contingência: fora do COGS', oA.previsto.quimicas.map(l => l.nome));
  conf(lc1 && lc1.qtd === 2, 'casing: 2 firme e 3 em contingência → 2', lc1);
  conf(perto(oA.previsto.cogs.usd, 50 * 4 + 2 * 100), 'COGS previsto da operação A: 50 × 4 + 2 × 100 = US$ 400 (antes, pelo maior cenário, US$ 920)', oA.previsto.cogs);
  conf(perto(P.e33C.previsto.cogs.usd, 10 * 4 + 100), 'operação inteira em contingência: as linhas dela são firmes (10 × 4 + 1 × 100 = US$ 140)', P.e33C.previsto.cogs);
  await p.click('.eng2-card:has-text("' + P0.nomeCt + '")');
  await p.waitForSelector('.eng-tools');
  const rp = t => p.locator('.eng-modal .rp', {has: p.locator('.rp-t', {hasText: t})});
  await p.evaluate(() => window.engAbrirOperacao('e33A'));
  await p.waitForSelector('.eng-modal .rp');
  const rq = rp(/^Químicas/), rc = rp(/^Casing equipment/);
  conf(/sem a contingência/.test(await rq.locator('.rp-tot').innerText()) && perto(num(await rq.locator('.rp-tot b').innerText()), 200), 'janela da operação: "COGS das químicas (sem a contingência)" = US$ 200', await rq.locator('.rp-tot').innerText());
  conf(/fora do COGS/.test(await rq.locator('.rp-cen').first().innerText()), 'a linha em contingência diz "sem backup · fora do COGS"', await rq.locator('.rp-cen').first().innerText());
  conf(/no COGS 50/.test((await rq.locator('.rp-sum').innerText()).replace(/\s+/g, ' ')), 'resumo do produto: firme 50 · contingência 80 → no COGS 50', await rq.locator('.rp-sum').innerText());
  conf(perto(num(await rc.locator('.rp-tot b').innerText()), 200), 'casing: US$ 200 (2 × 100)', await rc.locator('.rp-tot').innerText());
  conf(perto(num(await p.locator('.eng-modal .eng-ro-cogs').innerText()), 400), 'resumo da operação: COGS US$ 400', await p.locator('.eng-modal .eng-ro-cogs').innerText());

  console.log('2. Janelas: mover pelo título; clique fora não fecha');
  const caixa = () => p.locator('.eng-modal').first().boundingBox();
  await p.waitForTimeout(600);
  const tit = await p.locator('.eng-modal .eng-mh').first().boundingBox();
  await p.mouse.move(tit.x + 60, tit.y + tit.height / 2);
  await p.waitForTimeout(100);
  const b0 = await caixa();
  await p.mouse.down();
  await p.mouse.move(tit.x + 160, tit.y + tit.height / 2 + 40, {steps: 6});
  await p.mouse.move(tit.x + 260, tit.y + tit.height / 2 + 80, {steps: 6});
  await p.mouse.up();
  await p.waitForTimeout(150);
  const b1 = await caixa();
  conf(Math.abs((b1.x - b0.x) - 200) <= 3 && Math.abs((b1.y - b0.y) - 80) <= 3 && Math.abs(b1.width - b0.width) <= 2 && b1.y + b1.height <= 1000, 'arrastando o título, a janela vai 200 px para a direita e 80 px para baixo (mesma largura, sem sair da tela)', {b0, b1});
  await p.mouse.click(4, 4);
  await p.waitForTimeout(250);
  conf(await p.locator('.eng-modal').count() === 1, 'clique no fundo, fora da janela: a janela continua aberta');
  await p.locator('.eng-modal .eng-mh').first().dblclick({position: {x: 300, y: 12}});
  await p.waitForTimeout(150);
  const b2 = await caixa();
  conf(Math.abs(b2.x - b0.x) <= 3 && Math.abs(b2.y - b0.y) <= 3, 'duplo clique no título: volta ao lugar', {b0, b2});
  await p.locator('.eng-modal .eng-mf button', {hasText: /^(Cancelar|Fechar)$/}).last().click();
  await p.waitForTimeout(250);
  conf(!(await p.locator('.eng-modal').count()), 'fecha pelo botão');

  console.log('3. Inventário de casing: "Tipo de material" antes de incluir; valor a bordo por tipo');
  await p.click('.db-tab:has-text("Inventário das sondas")');
  await p.waitForSelector('.ei-card');
  await p.locator('.ei-card', {hasText: 'NS-32'}).first().locator('.ei-nova').click();
  await p.waitForSelector('.ei-modal');
  conf(await p.locator('.ei-modal .ei-tipo-b').count() === 2 && await p.locator('.ei-modal .ei-tipo-b.on').getAttribute('data-tipo') === 'quim', 'opção principal "Tipo de material": Químicos | Casing (começa em Químicos)');
  // a janela da contagem também move pelo título e não fecha com clique fora
  const e0 = await p.locator('.ei-modal').boundingBox();
  const et = await p.locator('.ei-modal .modal-title').boundingBox();
  await p.mouse.move(et.x + 40, et.y + et.height / 2);
  await p.mouse.down();
  await p.mouse.move(et.x + 40 - 120, et.y + et.height / 2 + 30, {steps: 8});
  await p.mouse.up();
  await p.mouse.click(1430, 990);
  await p.waitForTimeout(200);
  const e1 = await p.locator('.ei-modal').boundingBox();
  conf(Math.abs((e1.x - e0.x) + 120) <= 3 && await p.locator('.ei-modal').count() === 1, 'janela da contagem (.modal-title) também move e não fecha com clique fora', {e0, e1});
  const opcs = async () => p.$$eval('#ei-cat option', l => l.map(o => o.value.split(' — ')[0]));
  const saps = () => p.$$eval('.ei-modal .ei-itens tbody .ei-sap', l => l.map(i => i.value));
  conf(/Químicos \(2\)/.test(await p.innerText('.ei-modal .ei-tipo-b[data-tipo="quim"]')) && /Casing \(1\)/.test(await p.innerText('.ei-modal .ei-tipo-b[data-tipo="cas"]')), 'contagem nova começa com os previstos das operações: 2 químicos e 1 casing (os botões mostram quantos de cada tipo)', [await p.innerText('.ei-modal .ei-tipo-b[data-tipo="quim"]'), await p.innerText('.ei-modal .ei-tipo-b[data-tipo="cas"]')]);
  conf(JSON.stringify((await saps()).sort()) === JSON.stringify([P0.sapQ1, (await p.evaluate(() => loadDB().quimicos[1].sap))].sort()), 'em Químicos, a lista mostra só os químicos', await saps());
  let oq = await opcs();
  conf(oq.includes(P0.sapQ1) && !oq.includes(P0.sapC1), 'Químicos: a busca do SAP só mostra químicos');
  await p.fill('.ei-modal .ei-add', P0.sapC1);
  await p.press('.ei-modal .ei-add', 'Enter');
  await p.waitForTimeout(150);
  conf(/é casing equipment: troque/.test(await p.innerText('.ei-modal .ei-msg')) && !(await saps()).includes(P0.sapC1), 'SAP de casing com "Químicos" escolhido: não entra e avisa para trocar o tipo', await p.innerText('.ei-modal .ei-msg').catch(() => ''));
  await p.click('.ei-modal .ei-tipo-b[data-tipo="cas"]');
  oq = await opcs();
  conf(oq.includes(P0.sapC1) && !oq.includes(P0.sapQ1), 'Casing: a busca do SAP só mostra casing equipment');
  conf(JSON.stringify(await saps()) === JSON.stringify([P0.sapC1]), 'em Casing, a lista mostra só o casing', await saps());
  await p.fill('.ei-modal .ei-add', P0.sapC1);
  await p.press('.ei-modal .ei-add', 'Enter');
  await p.waitForTimeout(150);
  conf(/já está na contagem/.test(await p.innerText('.ei-modal .ei-msg')), 'incluir de novo o mesmo SAP: "já está na contagem"');
  await p.fill('.ei-modal .ei-itens tbody tr:nth-child(1) .ei-qtd', '7');
  conf(await p.inputValue('.ei-modal .ei-itens tbody tr:nth-child(1) .ei-nome') === P0.c1, 'casing incluído pelo SAP, com o nome do catálogo de casing', await p.inputValue('.ei-modal .ei-itens tbody tr:nth-child(1) .ei-nome'));
  await p.click('.ei-modal .ei-tipo-b[data-tipo="quim"]');
  await p.locator('.ei-modal .ei-itens tbody tr', {has: p.locator('.ei-sap[value="' + P0.sapQ1 + '"]')}).locator('.ei-qtd').fill('10');
  await p.waitForTimeout(150);
  await foto(p, '1_contagem');
  conf(await p.innerText('.ei-modal .ei-ed-quim td:nth-child(2)') === usd(40) && await p.innerText('.ei-modal .ei-ed-cas td:nth-child(2)') === usd(700) && await p.innerText('.ei-modal .ei-ed-total') === usd(740), 'rodapé da contagem: químicos US$ 40,00 · casing US$ 700,00 · total US$ 740,00', [await p.innerText('.ei-modal .ei-ed-quim'), await p.innerText('.ei-modal .ei-ed-cas'), await p.innerText('.ei-modal .ei-ed-total')]);
  await p.click('.ei-modal .ei-salvar');
  await p.waitForSelector('.ei-modal', {state: 'detached'});
  const inv = await p.evaluate(r => (loadDB().invSondas || []).find(c => c.rigId === r), RIG);
  const iC = inv && inv.itens.find(i => i.sap === P0.sapC1), iQ = inv && inv.itens.find(i => i.sap === P0.sapQ1);
  conf(iC && iC.tipo === 'cas' && iC.qtd === 7 && iQ && !iQ.tipo && iQ.qtd === 10, 'contagem gravada: o casing com tipo "cas"; o químico sem tipo (como antes)', inv && inv.itens);
  const card = p.locator('.ei-card', {hasText: 'NS-32'}).first();
  conf(await card.locator('.ei-card-v b').first().innerText() === usd(740) && await card.locator('.ei-card-q i').innerText() === usd(40) && await card.locator('.ei-card-c i').innerText() === usd(700), 'cartão da sonda: COGS completo US$ 740,00 e por tipo (Químicos US$ 40,00 · Casing US$ 700,00)', await card.locator('.ei-card-v').innerText());
  conf(/700,00/.test(await p.innerText('.ei-kpi-cas')) && await p.locator('.ei-kpi-quim').count() === 1, 'KPIs "Químicos a bordo (US$)" e "Casing a bordo (US$)"', await p.innerText('.ei-kpi-cas'));
  const th = await p.$$eval('.ei-mat thead th', l => l.map(x => x.textContent));
  conf(th[3] === 'Tipo', 'Inventário atual: coluna "Tipo"', th);
  conf(/Casing/.test(await p.locator('.ei-mat tbody tr', {hasText: P0.sapC1}).first().innerText()), 'o casing aparece como "Casing" na tabela');
  conf(await p.innerText('.ei-mat .ei-tot-uc') === usd(700), 'rodapé da tabela: "Casing a bordo (US$)" US$ 700,00', await p.innerText('.ei-mat .ei-tot-uc'));
  await foto(p, '2_inventario');
  await p.selectOption('.ei-tipo-f', 'cas');
  await p.waitForTimeout(150);
  conf(await p.locator('.ei-mat tbody tr').count() === 1, 'filtro "Só casing": só o item de casing');
  await p.selectOption('.ei-tipo-f', '');
  const pi = (await pac()).inventario.find(c => c.rigId === RIG);
  conf(pi && perto(pi.valorCasUsd, 700) && perto(pi.valorQuimUsd, 40) && perto(pi.valorUsd, 740) && (pi.itens.find(i => i.sap === P0.sapC1) || {}).tipo === 'cas', 'Indicadores (pacote): valor por tipo e o tipo de cada item', pi);

  console.log('4. Handover: pior cenário, COGS a embarcar, prévia nos itens e no e-mail, voltar');
  await p.click('.eng-ho-ab');
  await p.waitForSelector('.eng-hosel');
  const rigOpt = (await p.locator('.eng-hosel-rig option').allTextContents()).find(t => /NS-32/.test(t));
  await p.selectOption('.eng-hosel-rig', {label: rigOpt});
  await p.waitForTimeout(250);
  for (const w of ['A-33', 'B-33', 'C-33']) await p.locator('.eng-hosel-op', {hasText: w}).locator('input[type=checkbox]').check();
  await p.waitForTimeout(250);
  const celula = async (sec, prod, col) => {
    const cab = (await p.locator(sec + ' thead th').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim());
    const i = cab.findIndex(t => t.toUpperCase().indexOf(col.toUpperCase()) === 0);
    if (i < 0) return '(sem coluna ' + col + ')';
    return (await p.locator(sec + ' tbody tr', {hasText: prod}).first().locator('td').nth(i).innerText()).trim();
  };
  const cabSel = (await p.locator('.eng-hosel-quim thead th').allTextContents()).map(t => t.replace(/\s+/g, ' ').trim());
  conf(['Firme', 'Backup %', 'Cenário firme + backup', 'Cenário de contingência (sem backup)', 'Consumo total (pior cenário)', 'A bordo', 'A embarcar', 'COGS a embarcar (US$)'].every(c => cabSel.includes(c)), 'prévia: Firme, Backup, Cenário firme + backup, Cenário de contingência, Consumo total (pior cenário), A bordo, A embarcar e COGS a embarcar (e34)', cabSel);
  const iOpC = cabSel.findIndex(t => /\(contingência\)/.test(t) && /05\/01/.test(t));
  conf(iOpC > 0, 'a coluna da operação em contingência diz "(contingência)"', cabSel);
  conf(await p.locator('.eng-hosel-quim tbody tr', {hasText: P0.q1}).count() === 1, 'uma linha só por produto: a operação em contingência entra na mesma linha (antes era uma linha separada)');
  conf((await p.locator('.eng-hosel-quim tbody tr', {hasText: P0.q1}).first().locator('td').nth(iOpC).innerText()).trim() === 'cont. 10', 'na coluna da operação em contingência: "cont. 10"');
  conf(num(await celula('.eng-hosel-quim', P0.q1, 'Firme')) === 70 && num(await celula('.eng-hosel-quim', P0.q1, 'Cenário de contingência')) === 110 && num(await celula('.eng-hosel-quim', P0.q1, 'Cenário firme + backup')) === 140, 'firme 70 (50 + 20), cenário firme + backup 140, cenário de contingência 110 (80 no lugar de 50 + 20 + 10) (e34)', [await celula('.eng-hosel-quim', P0.q1, 'Firme'), await celula('.eng-hosel-quim', P0.q1, 'Cenário de contingência'), await celula('.eng-hosel-quim', P0.q1, 'Cenário firme + backup')]);
  conf(num(await celula('.eng-hosel-quim', P0.q1, 'Consumo total')) === 140, 'consumo total (pior cenário) = max(140, 110) = 140 — o maior dos dois cenários, sem somar (e34; antes 150)', await celula('.eng-hosel-quim', P0.q1, 'Consumo total'));
  conf(num(await celula('.eng-hosel-quim', P0.q1, 'A bordo')) === 10, 'a bordo 10 (a contagem do inventário)');
  const embQ1 = num(await celula('.eng-hosel-quim', P0.q1, 'A embarcar'));
  conf(embQ1 >= 130 && perto(num(await celula('.eng-hosel-quim', P0.q1, 'COGS a embarcar')), embQ1 * 4), 'COGS a embarcar = A embarcar × US$ 4 (' + embQ1 + ')', await celula('.eng-hosel-quim', P0.q1, 'COGS a embarcar'));
  const embQ2 = num(await celula('.eng-hosel-quim', P0.q2, 'A embarcar'));
  const totQ = embQ1 * 4 + embQ2 * 10;
  conf(perto(num(await p.innerText('.eng-hosel-quim .eng-hosel-cogs-tot')), totQ), 'linha do total: COGS a embarcar das químicas = ' + usd(totQ), await p.innerText('.eng-hosel-quim .eng-hosel-cogs-tot'));
  conf(num(await celula('.eng-hosel-cas', P0.c1, 'Consumo total')) === 4 && num(await celula('.eng-hosel-cas', P0.c1, 'A bordo')) === 7 && /coberto/.test(await celula('.eng-hosel-cas', P0.c1, 'A embarcar')) && /US\$ 0,00/.test(await p.innerText('.eng-hosel-cas .eng-hosel-cogs-tot')), 'casing: consumo 4 = max(2 × 2, 3 + 1) (e34); a bordo 7 (inventário de casing) → coberto, COGS US$ 0,00', await celula('.eng-hosel-cas', P0.c1, 'Consumo total'));
  await foto(p, '3_previa');
  conf(/COGS a embarcar/.test(await p.innerText('.eng-hosel-res')) && perto(num(await p.innerText('.eng-hosel-cogs-geral')), totQ), 'resumo da prévia com o COGS total a embarcar', await p.innerText('.eng-hosel-cogs-geral'));
  await p.click('.eng-hosel-ok');
  await p.waitForSelector('.eng-hoid');
  await p.click('.eng-hoid-ok');
  await p.waitForSelector('.ho-modal');
  conf(await p.locator('.ho-modal .eng-ho-previa .eng-hosel-quim').count() === 1 && num(await celula('.ho-modal .eng-hosel-quim', P0.q1, 'Consumo total')) === 140, 'passo dos itens: a mesma prévia do embarque (por operação), com o consumo total 140');
  await foto(p, '4_itens');
  const tq = p.locator('.ho-modal .ho-tbl').first();
  const cabIt = (await tq.locator('thead th').allTextContents()).map(t => t.trim());
  conf(cabIt.includes('Consumo total (pior cenário)') && cabIt[cabIt.length - 1] === 'COGS a embarcar (US$)', 'tabela dos itens: "Consumo total (pior cenário)" e a coluna "COGS a embarcar (US$)"', cabIt);
  const linQ1 = tq.locator('tbody tr', {hasText: P0.q1}).first();
  conf(num((await linQ1.locator('td').allInnerTexts())[4]) === 140, 'itens: consumo total 140');
  conf(/cenário de contingência 110/.test(await linQ1.locator('td').nth(2).innerText()), 'itens: o selo mostra a contingência e o cenário de contingência (110)', await linQ1.locator('td').nth(2).innerText());
  await linQ1.locator('td').nth(7).locator('input').fill('200');
  await p.waitForTimeout(200);
  conf(num(await celula('.ho-modal .eng-hosel-quim', P0.q1, 'A embarcar')) === 200 && perto(num(await linQ1.locator('td').nth(8).innerText()), 800), 'mudar o solicitado para 200: a prévia e o COGS acompanham (US$ 800,00)', await linQ1.locator('td').nth(8).innerText());
  await p.locator('.ho-modal button', {hasText: 'Copiar previsto'}).first().click();
  await p.waitForTimeout(200);
  conf(Number(await linQ1.locator('td').nth(7).locator('input').inputValue()) === 110, '"Copiar previsto → solicitado" continua: max(50, 80) + max(20, 0) + max(0, 10) = 110', await linQ1.locator('td').nth(7).locator('input').inputValue());
  const solQ2 = Number(await tq.locator('tbody tr', {hasText: P0.q2}).first().locator('td').nth(7).locator('input').inputValue());
  const totQ2 = 110 * 4 + solQ2 * 10;
  conf(perto(num(await tq.locator('.eng-ho-cogs-tot').innerText()), totQ2), 'rodapé da tabela: COGS total a embarcar = ' + usd(totQ2), await tq.locator('.eng-ho-cogs-tot').innerText());
  await p.click('.ho-modal .eng-ho-volta');
  await p.waitForSelector('.eng-hoid');
  conf(await p.locator('.eng-hoid-so').first().inputValue() === '460100331', '"← Voltar": volta ao passo SO, WBS e VIDA, com o que já estava');
  await p.click('.eng-hoid-volta');
  await p.waitForSelector('.eng-hosel');
  conf(await p.locator('.eng-hosel-op input:checked').count() === 3 && num(await celula('.eng-hosel-quim', P0.q1, 'A embarcar')) === 110, '"← Voltar às operações": as 3 continuam marcadas e o solicitado (110) fica guardado');
  await p.click('.eng-hosel-ok');
  await p.waitForSelector('.eng-hoid');
  await p.click('.eng-hoid-ok');
  await p.waitForSelector('.ho-modal');
  conf(Number(await p.locator('.ho-modal .ho-tbl').first().locator('tbody tr', {hasText: P0.q1}).first().locator('td').nth(7).locator('input').inputValue()) === 110, 'de volta aos itens, nada se perdeu');
  // solicitado abaixo da diferença a mobilizar (110 < 130): pede a justificativa
  await p.locator('.ho-modal .ho-just-row input').first().fill('teste e33: material reservado');
  const solC1 = Number(await p.locator('.ho-modal .ho-tbl').nth(1).locator('tbody tr', {hasText: P0.c1}).first().locator('td').nth(7).locator('input').inputValue());
  const totGeral = totQ2 + solC1 * 100;
  await p.click('.ho-modal button:has-text("Continuar para o e-mail")');
  await p.waitForSelector('.hm-modal');
  conf(perto(num(await p.innerText('.hm-chips .hm-cogs')), totGeral), 'janela do e-mail: COGS a embarcar ' + usd(totGeral) + ' (químicas + casing)', await p.innerText('.hm-chips .hm-cogs'));
  await p.fill('.hm-novo', 'logistica@exemplo.com');
  await p.click('.hm-add button:has-text("＋ Para")');
  const em = await baixar(p, () => p.click('.hm-gerar'));
  const m = lerEml(em.txt);
  if (FOTOS) fs.writeFileSync(path.join(FOTOS, '5_email.html'), m.html);
  const tabQ = (m.html.split(/Químicas \(/)[1] || '').split('</table>')[0];
  const tabTxt = tabQ.replace(/<[^>]+>/g, '|').replace(/\|+/g, '|');
  conf(/10\/12\/2026 A-33/.test(tabTxt) && /05\/01\/2027 C-33 \(contingência\)/.test(tabTxt) && /\|50 · cont\. 80\|/.test(tabTxt) && /\|cont\. 10\|/.test(tabTxt), 'e-mail: a prévia com uma coluna por operação (quantidades de cada uma)', tabTxt.slice(0, 500));
  conf(/Consumo total \(pior cenário\)/.test(tabQ) && /Cenário firme \+ backup/.test(tabQ) && /Cenário de contingência \(sem backup\)/.test(tabQ) && /\|140\|110\|140\|/.test(tabTxt) && /COGS a embarcar \(US\$\)/.test(tabQ) && tabTxt.indexOf(usd(440)) >= 0, 'e-mail: cenário firme + backup 140, cenário de contingência 110, consumo total (pior cenário) 140 e COGS a embarcar US$ 440,00', tabTxt.slice(0, 900));
  conf(/Total a embarcar — químicas/.test(tabQ) && tabTxt.indexOf(usd(totQ2)) >= 0, 'e-mail: linha do total do COGS a embarcar das químicas (' + usd(totQ2) + ')');
  conf(/COGS a embarcar/.test(m.html.split('Químicas (')[0]) && /pior cenário/.test(m.html), 'e-mail: o COGS a embarcar na identificação e a explicação do pior cenário');
  conf(/por operação: .*A-33 50 · cont\. 80/.test(m.texto) && m.texto.indexOf('COGS total a embarcar (químicas): ' + usd(totQ2)) >= 0, 'e-mail em texto simples: as quantidades por operação e o COGS total', m.texto.slice(0, 600));
  const H = await p.evaluate(() => (loadDB().handovers || []).slice(-1)[0]);
  const hq = H && H.quimicos.find(q => q.produto === P0.q1);
  conf(hq && hq.necessidade === 140 && hq.contQ === 90 && hq.cenCont === 110 && Object.keys(hq.porOp || {}).length === 3 && hq.porOp.e33C.c === 10 && hq.cogsU === 4 && perto(hq.cogsEmbarcar, 440), 'handover gravado: necessidade 140, contingência 90, cenário de contingência 110, as 3 operações e o COGS', hq);
  await p.waitForTimeout(300);

  console.log('5. Cores das sondas no exportar/importar');
  const conflito = await p.evaluate(() => {
    const R = 'rig_e33_cor';
    const dd = (kind, id) => ({contratos: [{id, name: id, kind}], plannedJobs: [{id: 'j' + id, rigId: R, contratoId: id}]});
    const a1 = {k: 'a', dados: dd('venda', 'X'), cores: {[R]: '#111111'}}, a2 = {k: 'b', dados: dd('servico', 'Y'), cores: {[R]: '#222222'}};
    const ler = () => JSON.parse(localStorage.getItem('eng_cores_sonda_v1') || '{}')[R];
    window.engCoresImportar([a2, a1], ['b|Y', 'a|X']);
    const c1 = ler();
    window.engCoresImportar([a1, a2], ['a|X', 'b|Y']);
    const c2 = ler();
    window.engCoresImportar([{...a1, cores: {[R]: '#333333'}}], ['a|X']);
    const c3 = ler();
    window.engCoresImportar([{...a1, cores: {[R]: '#444444'}}], []);
    const c4 = ler();
    return {c1, c2, c3, c4};
  });
  conf(conflito.c1 === '#222222' && conflito.c2 === '#222222', 'mesma sonda em dois arquivos: vale a cor do contrato de serviço, em qualquer ordem', conflito);
  conf(conflito.c3 === '#333333', 'só um arquivo com a sonda: vale a cor dele');
  conf(conflito.c4 === '#333333', 'contrato não marcado para importar: a cor da sonda não muda');
  await p.evaluate(r => { const c = JSON.parse(localStorage.getItem('eng_cores_sonda_v1') || '{}'); c[r] = '#1A7F5A'; localStorage.setItem('eng_cores_sonda_v1', JSON.stringify(c)); }, RIG);
  await p.reload();
  await p.waitForSelector('.eng2-card');
  const arqs = await baixarVarios(p, () => exportarDados(p, '.eng-tools .eng-exportar', [P0.nomeCt]), 1, DIR);
  const jx = JSON.parse(fs.readFileSync(arqs[0], 'utf8'));
  conf(jx.coresSonda && jx.coresSonda[RIG] === '#1A7F5A', '"⬇ Exportar dados": o arquivo leva as cores das sondas', jx.coresSonda);
  const B = await abrir(ARQ, {hoje: '2026-11-28', h: 1000});
  const pb = B.page;
  await pb.waitForSelector('.eng2-card', {timeout: 90000});
  const antes = await pb.evaluate(r => JSON.parse(localStorage.getItem('eng_cores_sonda_v1') || '{}')[r] || null, RIG);
  await pb.setInputFiles('.eng-tools input[type=file]', arqs[0]);
  await pb.waitForSelector('.ec-imp-dados');
  const carregou = pb.waitForEvent('load', {timeout: 60000});
  await pb.click('.ec-importar');
  await pb.waitForTimeout(400);
  const cB = pb.locator('.modal button', {hasText: /importar/i}).filter({hasNotText: 'Cancelar'}); if (await cB.count()) await cB.last().click();
  await carregou;
  await pb.waitForSelector('.eng2-card', {timeout: 90000});
  const depois = await pb.evaluate(r => JSON.parse(localStorage.getItem('eng_cores_sonda_v1') || '{}')[r] || null, RIG);
  conf(antes !== '#1A7F5A' && depois === '#1A7F5A', 'importar noutro computador: a sonda fica com a cor do arquivo', {antes, depois});
  conf(/cor de 1 sonda/.test(await pb.innerText('body')), 'o aviso do importar diz que a cor veio do arquivo');
  conf(!B.errs.length, 'nenhum erro no console (2º arquivo)', B.errs);
  await B.browser.close();

  conf(!errs.length, 'nenhum erro no console', errs);
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)');
  await browser.close();
  fs.rmSync(DIR, {recursive: true, force: true});
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
