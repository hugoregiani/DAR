// e32 (pedido do Hugo, 04/12/2026): química e casing em contingência sem risco individual.
// "Os produtos assinalados como contingência não devem ter um percentual de risco individual, devem ser contabilizados
// para o consumo sem back up, porém deve ser levado em consideração toda a operação para o cálculo da química
// necessária." Ex.: 50 gal firme + 80 gal em contingência = um dos dois cenários: firme 50 + 50 (BU) = 100;
// contingência 80 + 0 = 80; necessário = 100. COGS e consumo previsto: o maior cenário, sem backup (escolha do Hugo).
// Itens PPU continuam com o risco de cada linha. Operação inteira em contingência: as linhas não podem ter contingência.
// e33 (pedido do Hugo, 04/12/2026): o COGS da operação passou a ser só das linhas firmes (a contingência da química/
// casing fica fora do COGS); o embarque (handover) continua pelo pior cenário. As conferências de COGS abaixo seguem a e33.
// Uso: node tests/e2e_e32.js [EARL_Engenharia.html]
const {abrir} = require('./harness');
const fs = require('fs');
const path = require('path');
const ARQ = path.resolve(process.argv[2] || path.join(__dirname, '..', 'EARL_Engenharia.html'));
let ok = 0, falhas = 0;
const conf = (c, msg, extra) => { if (c) { ok++; console.log('  ✓ ' + msg); } else { falhas++; console.log('  ✗ ' + msg + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const num = t => Number(String(t).replace(/[^\d,-]/g, '').replace(',', '.'));
const perto = (a, b, tol = 0.011) => Math.abs(a - b) <= tol;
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

(async () => {
  const {browser, page: p, errs} = await abrir(ARQ, {w: 1440, h: 1000, hoje: '2026-11-28'});
  await p.waitForSelector('.eng2-card', {timeout: 60000});
  conf(Number((/ e(\d+) /.exec(await p.evaluate(() => EARL_VERSION)) || [])[1]) >= 32, 'versão e32 ou mais nova', await p.evaluate(() => EARL_VERSION));
  console.log('Dados de teste (P&A, NS-32): BARAZAN D 50 firme + 80 contingência; BARITA 30 só contingência; casing 2 + 3');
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
    const ppu = (qty, extra) => ({ref: ct.items[0].ref, desc: ct.items[0].desc, unit: ct.items[0].unit, qty, ...(extra || {})});
    d.plannedJobs = [
      {...base, id: 'e32A', well: 'A-32', tipoOp: 'LWO', date: '2026-12-10', baselineDate: '2026-12-10', salesOrder: '460100321',
        chems: [{...Q1, qty: 50}, {...Q1, qty: 80, cont: true, chance: 50, _r: 'r2'}, {...Q2, qty: 30, cont: true}],
        casingNeeds: [{...C1, qty: 2}, {...C1, qty: 3, cont: true, _r: 'r3'}],
        ppuNeeds: [ppu(1, {cont: true, chance: 40})], peopleNeeds: pe('2026-12-10')},
      {...base, id: 'e32B', well: 'B-32', tipoOp: 'LWO', date: '2026-12-20', baselineDate: '2026-12-20', salesOrder: '460100322',
        chems: [{...Q1, qty: 20}], ppuNeeds: [ppu(1)], peopleNeeds: pe('2026-12-20')},
      {...base, id: 'e32C', well: 'C-32', tipoOp: 'LWO', date: '2027-01-05', baselineDate: '2027-01-05', contingencia: true, riscoRec: 40, risco: 60,
        chems: [{...Q1, qty: 10}], ppuNeeds: [ppu(1)], peopleNeeds: pe('2027-01-05')},
      // de antes da e32: operação em contingência com linhas em contingência
      {...base, id: 'e32D', well: 'D-32', tipoOp: 'LWO', date: '2027-01-10', baselineDate: '2027-01-10', contingencia: true, riscoRec: 20, risco: 80,
        chems: [{...Q1, qty: 5}, {...Q2, qty: 7, cont: true, chance: 50}], ppuNeeds: [ppu(2, {cont: true, chance: 70})], peopleNeeds: pe('2027-01-10')}
    ];
    d.hoMail = {...(d.hoMail || {}), nome: 'Teste e32'};
    saveDB(d);
    return {q1: q1.nome, q2: q2.nome, c1: c1.name, nomeCt: ct.name};
  }, {CT, RIG});
  await p.reload();
  await p.waitForSelector('.eng2-card');
  await p.waitForFunction(() => typeof window.engGerDados === 'function');
  const job = id => p.evaluate(i => loadDB().plannedJobs.find(j => j.id === i), id);
  const pac = () => p.evaluate(() => Object.fromEntries(window.engGerDados().pacote.operacoes.map(o => [o.id, o])));

  console.log('1. COGS (e33: só o firme) e a contingência para consulta, sem backup e sem risco de linha');
  let P = await pac();
  const oA = P.e32A;
  const lq1 = oA.previsto.quimicas.find(l => l.nome === P0.q1), lq2 = oA.previsto.quimicas.find(l => l.nome === P0.q2), lc1 = oA.previsto.casing.find(l => l.nome === P0.c1);
  conf(lq1 && lq1.qtd === 50 && lq1.qtdFirme === 50 && lq1.qtdContingencia === 80 && !lq1.risco, 'BARAZAN D: 50 firme e 80 em contingência → no COGS 50 (e33), sem risco; a contingência vai junto', lq1);
  conf(!lq2, 'BARITA só em contingência: fora do COGS (e33)', lq2);
  conf(lc1 && lc1.qtd === 2, 'casing: 2 firme e 3 em contingência → 2 (e33)', lc1);
  conf(perto(oA.previsto.cogs.usd, 50 * 4 + 2 * 100), 'COGS previsto da operação: 50 × 4 + 2 × 100 = US$ 400 (e33: sem a contingência)', oA.previsto.cogs);
  conf(oA.previsto.ppu[0].risco === 60, 'item PPU continua com o risco da linha (chance 40% = risco 60%)', oA.previsto.ppu[0]);
  conf(perto(P.e32B.previsto.cogs.usd, 80), 'operação só firme: 20 × 4 = US$ 80 (como antes)', P.e32B.previsto.cogs);

  console.log('2. Janela da operação: caixinha "Contingência" sem o %, total sem a contingência (e33)');
  await p.click('.eng2-card:has-text("' + P0.nomeCt + '")');
  await p.waitForSelector('.eng-tools');
  const rp = t => p.locator('.eng-modal .rp', {has: p.locator('.rp-t', {hasText: t})});
  await p.evaluate(() => window.engAbrirOperacao('e32A'));
  await p.waitForSelector('.eng-modal .rp');
  const rq = rp(/^Químicas/), rc = rp(/^Casing equipment/), rpp = rp(/^Itens PPU/);
  conf((await rq.locator('.rp-cont-h').textContent()).trim() === 'Contingência' && !(await rq.locator('.rp-chance').count()), 'químicas: coluna "Contingência" sem o campo de risco', await rq.locator('.rp-cont-h').textContent());
  conf(await rq.locator('.rp-cen').count() === 2 && /sem backup/.test(await rq.locator('.rp-cen').first().innerText()), 'linha em contingência mostra "sem backup"');
  conf(/sem a contingência/.test(await rq.locator('.rp-tot').innerText()) && perto(num(await rq.locator('.rp-tot b').innerText()), 200), 'COGS das químicas (sem a contingência): 50 × 4 = US$ 200', await rq.locator('.rp-tot').innerText());
  const resumo = await rq.locator('.rp-sum').innerText();
  conf(/firme 50 .*contingência 80 .*no COGS 50/.test(resumo.replace(/\s+/g, ' ')), 'resumo do produto: firme 50 · contingência 80 → no COGS 50', resumo);
  conf(perto(num(await rc.locator('.rp-tot b').innerText()), 200) && !(await rc.locator('.rp-chance').count()), 'casing: US$ 200 (2 × 100) e sem o %');
  conf(/risco/.test(await rpp.locator('.rp-cont-h').textContent()) && await rpp.locator('.rp-chance').count() === 1, 'itens PPU: continuam com "Contingência · risco" e o %');
  conf(perto(num(await p.locator('.eng-modal .eng-ro-cogs').innerText()), 400), 'resumo da operação: COGS US$ 400', await p.locator('.eng-modal .eng-ro-cogs').innerText());

  console.log('3. Operação inteira em contingência: marcar a caixa desmarca as linhas e bloqueia as caixinhas');
  const opCont = p.locator('.eng-modal label', {hasText: 'Operação em contingência'}).locator('input[type=checkbox]');
  await opCont.check();
  await p.waitForTimeout(200);
  conf(!(await p.locator('.eng-modal .rp-row.is-cont').count()), 'as linhas deixaram de ser contingência individual');
  conf(/deixaram de ser contingência individual/.test(await p.innerText('body')), 'aviso das linhas desmarcadas');
  const cks = p.locator('.eng-modal .rp .rp-cont-ck input');
  const dis = await cks.evaluateAll(l => l.map(i => i.disabled));
  conf(dis.length >= 4 && dis.every(Boolean), 'caixinhas de contingência das linhas bloqueadas (PPU, químicas, casing, pessoal)', dis);
  conf(/inteira já está em contingência/.test(await p.locator('.eng-modal .rp .rp-cont-ck').first().getAttribute('title')), 'a caixinha explica o motivo', await p.locator('.eng-modal .rp .rp-cont-ck').first().getAttribute('title'));
  await p.locator('.eng-modal .eng-mf button', {hasText: /^Cancelar$/}).click();
  await p.waitForTimeout(250);
  conf((await job('e32A')).chems.filter(n => n.cont).length === 2, 'cancelado: a operação continua como estava');

  console.log('4. Operação em contingência de antes da e32 (com linhas em contingência)');
  await p.evaluate(() => window.engAbrirOperacao('e32D'));
  await p.waitForSelector('.eng-modal .rp');
  conf(/2 linha\(s\) ainda estão marcadas/.test(await p.locator('.eng-modal .eng-cont-bloq').innerText()), 'aviso: 2 linhas ainda marcadas, saem ao salvar', await p.locator('.eng-modal .eng-cont-bloq').innerText().catch(() => ''));
  conf(!(await p.locator('.eng-modal .rp-row.is-cont .rp-cont-ck input').first().isDisabled()), 'a linha já marcada ainda pode ser desmarcada');
  await p.locator('.eng-modal .eng-mf button', {hasText: /^Salvar$/}).click();
  await p.waitForTimeout(300);
  const jD = await job('e32D');
  conf(jD.contingencia && !jD.chems.some(n => n.cont) && !jD.ppuNeeds.some(n => n.cont) && jD.chems.every(n => n.chance == null), 'salvo: a operação continua em contingência e as linhas sem contingência', jD.chems.concat(jD.ppuNeeds));
  await p.evaluate(() => window.engAbrirOperacao('e32C'));
  await p.waitForSelector('.eng-modal .rp');
  conf((await p.locator('.eng-modal .rp .rp-cont-ck input').evaluateAll(l => l.map(i => i.disabled))).every(Boolean) && !(await p.locator('.eng-modal .eng-cont-bloq').count()), 'operação em contingência: caixinhas bloqueadas, sem aviso (nenhuma linha marcada)');
  await p.locator('.eng-modal .eng-mf button', {hasText: /^(Cancelar|Fechar)$/}).last().click();
  await p.waitForTimeout(250);

  console.log('5. Marcar uma química em contingência pela janela: sem o %');
  await p.evaluate(() => window.engAbrirOperacao('e32B'));
  await p.waitForSelector('.eng-modal .rp');
  await rq.locator('.rp-row:not(.rp-row-h)').first().locator('.rp-dup').click();
  const nova = rq.locator('.rp-row:not(.rp-row-h)').nth(1);
  await nova.locator('.rp-qty').fill('35');
  await nova.locator('.rp-cont-ck input').check();
  conf(await nova.locator('.rp-cen').count() === 1 && !(await nova.locator('.rp-chance').count()), 'marcada: "sem backup", sem campo de risco');
  await p.locator('.eng-modal .eng-mf button', {hasText: /^Salvar$/}).click();
  await p.waitForTimeout(300);
  const jB = await job('e32B');
  conf(jB.chems.length === 2 && jB.chems[1].cont === true && jB.chems[1].chance == null && Number(jB.chems[1].qty) === 35, 'salvo: linha em contingência sem chance/risco', jB.chems);
  P = await pac();
  conf(perto(P.e32B.previsto.cogs.usd, 20 * 4), 'COGS da operação B: só o firme, 20 × 4 = US$ 80 (e33)', P.e32B.previsto.cogs);

  console.log('6. Handover: necessidade = max(cenário firme + backup, cenário de contingência) (e34)');
  await p.click('.eng-ho-ab');
  await p.waitForSelector('.eng-hosel');
  const rigOpt = (await p.locator('.eng-hosel-rig option').allTextContents()).find(t => /NS-32/.test(t));
  await p.selectOption('.eng-hosel-rig', {label: rigOpt});
  await p.waitForTimeout(250);
  for (const w of ['A-32', 'B-32']) await p.locator('.eng-hosel-op', {hasText: w}).locator('input[type=checkbox]').check();
  await p.waitForTimeout(250);
  const celula = async (sec, prod, col) => {
    const cab = await p.locator(sec + ' thead th').allInnerTexts();
    const i = cab.findIndex(t => t.replace(/\s+/g, ' ').trim().toUpperCase().indexOf(col.toUpperCase()) === 0);
    return (await p.locator(sec + ' tbody tr', {hasText: prod}).first().locator('td').nth(i).innerText()).trim();
  };
  const cabSel = await p.locator('.eng-hosel-quim thead th').allInnerTexts();
  const iOpA = cabSel.findIndex(t => /A-32|10\/12/.test(t));
  const celA = (await p.locator('.eng-hosel-quim tbody tr', {hasText: P0.q1}).first().locator('td').nth(iOpA).innerText()).trim();
  conf(/^50 · cont\. 80$/.test(celA), 'prévia: na coluna da operação A, "50 · cont. 80"', celA);
  conf(num(await celula('.eng-hosel-quim', P0.q1, 'Consumo total')) === 140, 'prévia: consumo total (pior cenário) BARAZAN D = max((50 + 20) × 2, 80 + 35) = max(140, 115) = 140 (e34)', await celula('.eng-hosel-quim', P0.q1, 'Consumo total'));
  conf(num(await celula('.eng-hosel-quim', P0.q1, 'Firme')) === 70 && num(await celula('.eng-hosel-quim', P0.q1, 'Cenário firme + backup')) === 140 && num(await celula('.eng-hosel-quim', P0.q1, 'Cenário de contingência')) === 115, 'prévia: firme 70, cenário firme + backup 140 e cenário de contingência 115 (sem backup), cada um na sua coluna (e34)', [await celula('.eng-hosel-quim', P0.q1, 'Firme'), await celula('.eng-hosel-quim', P0.q1, 'Cenário de contingência')]);
  conf(num(await celula('.eng-hosel-quim', P0.q2, 'Consumo total')) === 30, 'prévia: BARITA só em contingência = 30 (sem backup)');
  conf(num(await celula('.eng-hosel-cas', P0.c1, 'Consumo total')) === 4, 'prévia: casing = max(2 × 2, 3) = 4');
  conf(await p.locator('.eng-hosel-quim tbody tr', {hasText: P0.q1}).count() === 1, 'uma linha só por produto (firme e contingência juntos)');
  await p.click('.eng-hosel-ok');
  await p.waitForSelector('.eng-hoid');
  await p.click('.eng-hoid-ok');
  await p.waitForSelector('.ho-modal');
  const tq = p.locator('.ho-modal .ho-tbl').first();
  const linQ1 = tq.locator('tbody tr', {hasText: P0.q1}).first();
  const tds = await linQ1.locator('td').allInnerTexts();
  conf(/^70/.test(tds[2].trim()) && /contingência 115/.test(tds[2]) && num(tds[4]) === 140, 'itens: necessidade da operação 70 (+ contingência 115 sem backup) e consumo total (pior cenário) 140', tds);
  await p.locator('.ho-modal button', {hasText: 'Copiar previsto'}).first().click();
  await p.waitForTimeout(200);
  conf(Number(await linQ1.locator('td').nth(7).locator('input').inputValue()) === 115, '"Copiar previsto → solicitado": o maior cenário de cada operação, 80 + 35 = 115', await linQ1.locator('td').nth(7).locator('input').inputValue());
  await p.locator('.ho-modal button', {hasText: 'Aplicar sugestão — químicas'}).click().catch(() => {});
  await p.click('.ho-modal button:has-text("Continuar para o e-mail")');
  await p.waitForSelector('.hm-modal');
  await p.fill('.hm-novo', 'logistica@exemplo.com');
  await p.click('.hm-add button:has-text("＋ Para")');
  const em = await baixar(p, () => p.click('.hm-gerar'));
  const m = lerEml(em.txt);
  const tabQ = (m.html.split(/Químicas \(/)[1] || '').split('</table>')[0];
  conf(/Cenário de contingência \(sem backup\)/.test(tabQ) && />115</.test(tabQ) && />140</.test(tabQ), 'e-mail: coluna "Cenário de contingência (sem backup)" com 115 e necessidade 140 (e34)', tabQ.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 400));
  conf(/pior cenário/.test(m.html) && /contingência 115 \(sem backup\)/.test(m.texto), 'e-mail explica o pior cenário; o texto simples também traz a contingência');
  const H = await p.evaluate(() => (loadDB().handovers || []).slice(-1)[0]);
  const hq = H && H.quimicos.find(q => q.produto === P0.q1);
  conf(hq && hq.contQ === 115 && hq.necessidade === 140 && hq.previsto === 70 && !hq.cont, 'handover gravado: previsto 70, contingência 115, necessidade 140', hq);
  await p.waitForTimeout(300);

  console.log('7. Planilha "Consumo de químicos": Qtd. prevista = maior cenário; Qtd. firme e Qtd. contingência');
  await p.click('.eng-tools button:has-text("Exportar planilhas")');
  await p.waitForSelector('.ei-exp-modal');
  const dq = await baixar(p, () => p.click('.ei-exp-quim .ei-exp-btn'));
  const xq = await p.evaluate(b => { const w = XLSX.read(b, {type: 'base64'}); return XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]], {header: 1}); }, dq.buf.toString('base64'));
  const cab = xq[0], iS = cab.indexOf('Produto'), iQ = cab.indexOf('Qtd. prevista'), iF = cab.indexOf('Qtd. firme'), iC = cab.indexOf('Qtd. contingência'), iId = cab.indexOf('ID da operação');
  conf(iF > 0 && iC > 0 && !cab.includes('Risco da linha (%)') && !cab.includes('Contingência (linha)'), 'colunas "Qtd. firme" e "Qtd. contingência" no lugar do risco da linha', cab.slice(14));
  const xA = xq.filter(r => r[iId] === 'e32A');
  const xA1 = xA.find(r => r[iS] === P0.q1), xA2 = xA.find(r => r[iS] === P0.q2);
  conf(xA.length === 2 && xA1 && xA1[iQ] === 80 && xA1[iF] === 50 && xA1[iC] === 80 && xA2[iQ] === 30 && xA2[iF] === 0 && xA2[iC] === 30, 'operação A: BARAZAN D 80 (firme 50, contingência 80); BARITA 30 (0, 30) — uma linha por produto', xA);
  await p.click('.ei-exp-modal .modal-close');
  await p.waitForTimeout(200);

  console.log('8. Concluir: a contingência usada da química fica no lugar do firme do mesmo produto');
  await p.evaluate(() => window.engAbrirOperacao('e32A'));
  await p.waitForSelector('.eng-modal .eng-concluir');
  await p.click('.eng-modal .eng-concluir');
  await p.waitForSelector('.ec-conc-modal');
  const linC = t => p.locator('.ec-conc-tab tbody tr', {hasText: t});
  conf(/cenário/.test(await linC(P0.q1).innerText()) && /60%/.test(await linC('Item PPU').innerText()), 'química em contingência sem risco ("cenário"); o item PPU com 60%', [await linC(P0.q1).innerText(), await linC('Item PPU').innerText()]);
  conf(/fica no lugar da quantidade firme/.test(await p.innerText('.ec-conc-nota')), 'a janela explica a regra da química/casing');
  await linC('Item PPU').locator('.ec-conc-sim').click();
  await linC(P0.q1).locator('.ec-conc-sim').click();
  await linC(P0.q2).locator('.ec-conc-nao').click();
  await linC(P0.c1).locator('.ec-conc-nao').click();
  await p.click('.ec-conc-ok');
  await p.waitForSelector('.ec-cons-modal');
  const jA = await job('e32A');
  conf(jA.chems.length === 1 && jA.chems[0].name === P0.q1 && Number(jA.chems[0].qty) === 80 && !jA.chems[0].cont, 'BARAZAN D: a contingência usada (80) ficou no lugar do firme (50); BARITA não usada saiu', jA.chems);
  conf(jA.casingNeeds.length === 1 && Number(jA.casingNeeds[0].qty) === 2 && !jA.casingNeeds[0].cont, 'casing: contingência não usada saiu, o firme (2) ficou', jA.casingNeeds);
  conf(/contingência no lugar do firme/.test(JSON.stringify(jA.log || [])), 'registro da operação diz que a contingência ficou no lugar do firme');

  conf(!errs.length, 'nenhum erro no console', errs);
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)');
  await browser.close();
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
