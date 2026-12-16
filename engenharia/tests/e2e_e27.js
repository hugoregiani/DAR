// e27 + Gerencial g26 (pedidos do Hugo, 28/11/2026):
// 1) janela da operação, "Previsão de recursos": valor unitário (só o final, em US$) e total (quantidade × unitário) de
//    cada item PPU (preço do contrato na data da operação, a parte em R$ pelo câmbio do mês) e o mesmo para o COGS das
//    Químicas e do Casing, com a soma de cada seção;
// 2) Indicadores, abas Químicas e Casing: consumo por mês por produto (tabela, em quantidade ou COGS US$) e gráfico de
//    barras empilhadas com os itens mais usados (os maiores + "Outros"), legenda clicável e "⬇ Excel";
// 3) aba "Receita e COGS": o gráfico por mês saiu de cima e virou "Receita por contrato e mês" embaixo da matriz
//    (barras empilhadas por contrato, só receita, curvas por contrato no eixo da direita).
// Uso: node tests/e2e_e27.js [EARL_Engenharia.html]
const {abrir} = require('./harness');
const {montar} = require('../walkthrough/demo');
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const ARQ = path.resolve(process.argv[2] || path.join(__dirname, '..', 'EARL_Engenharia.html'));
let ok = 0, falhas = 0;
const conf = (c, msg, extra) => { if (c) { ok++; console.log('  ✓ ' + msg); } else { falhas++; console.log('  ✗ ' + msg + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const f2 = v => Number(v).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const num = t => Number(String(t).replace(/[^\d,-]/g, '').replace(',', '.'));
const perto = (a, b, tol) => Math.abs(a - b) <= (tol == null ? 0.011 : tol);

(async () => {
  const {browser, page, errs} = await abrir(ARQ, {w: 1440, h: 1000, hoje: '2026-11-28'});
  await page.waitForSelector('.eng-tools', {timeout: 60000});
  await montar(page);

  console.log('1. Janela da operação: valor unitário e total em US$');
  const ref = await page.evaluate(() => {
    const d = loadDB(), j = d.plannedJobs.find(x => x.id === 'dm04'), ct = d.contratos.find(c => c.id === j.contratoId);
    const cb = d.cambio.find(c => c.ano === 2026 && c.mes === 11).valor;
    const q = s => d.quimicos.find(x => String(x.sap) === String(s));
    const c = s => d.casingEquip.find(x => String(x.sap) === String(s));
    return {cb, ppu: j.ppuNeeds.map(n => { const it = ct.items.find(i => i.ref === n.ref); return {ref: n.ref, qty: n.qty, brl: it.brl, usd: it.usd}; }),
      chem: j.chems.map(m => ({sap: m.sap, qty: m.qty, usd: q(m.sap).usd})), cas: j.casingNeeds.map(m => ({sap: m.sap, qty: m.qty, usd: c(m.sap).usd}))};
  });
  await page.evaluate(() => window.engAbrirOperacao('dm04'));
  await page.waitForSelector('.eng-modal .rp');
  const sec = t => page.locator('.eng-modal .rp').filter({has: page.locator('.rp-t', {hasText: t})}).first();
  const ler = async t => sec(t).evaluate(el => ({
    cab: [...el.querySelectorAll('.rp-row-h > span')].map(s => s.textContent.trim()),
    rows: [...el.querySelectorAll('.rp-row:not(.rp-row-h)')].map(r => ({code: (r.querySelector('.rp-code') || {}).textContent, qty: r.querySelector('.rp-qty').value, val: [...r.querySelectorAll('.rp-val')].map(v => v.textContent), tit: (r.querySelector('.rp-val') || {}).title})),
    tot: [...((el.querySelector('.rp-tot') || {}).children || [])].map(c => c.textContent.trim()).join(' ')
  }));
  let P = await ler('Itens PPU');
  const uP = ref.ppu.map(x => x.brl / ref.cb);
  conf(P.cab.join('|') === 'Item PPU|Descrição|Unid.|Qtd. prevista|US$ unit.|Total US$|Contingência · risco|', 'Itens PPU: colunas "US$ unit." e "Total US$" depois da quantidade', P.cab);
  conf(P.rows.length === 2 && P.rows.every((r, i) => r.val[0] === f2(uP[i]) && r.val[1] === f2(uP[i] * ref.ppu[i].qty)), 'valor unitário = preço do contrato em R$ ÷ câmbio de nov/2026 (R$ ' + ref.cb + '), total = quantidade × unitário', [P.rows, uP]);
  conf(/câmbio nov\/2026/.test(P.rows[0].tit) && /R\$/.test(P.rows[0].tit), 'o valor unitário explica de onde veio (preço do contrato, câmbio)', P.rows[0].tit);
  const somaP = uP.reduce((a, u, i) => a + u * ref.ppu[i].qty, 0);
  conf(P.tot === 'Receita prevista (valor cheio) US$ ' + f2(somaP), 'soma da seção: receita prevista (valor cheio) US$ ' + f2(somaP), P.tot);
  await sec('Itens PPU').locator('.rp-qty').first().fill('3');
  P = await ler('Itens PPU');
  conf(P.rows[0].val[1] === f2(uP[0] * 3) && P.tot.endsWith(f2(uP[0] * 3 + uP[1] * ref.ppu[1].qty)), 'mudar a quantidade atualiza o total da linha e a soma na hora', P);
  const Q = await ler('Químicas');
  conf(Q.cab.join('|') === 'SAP|Descrição|Unid.|Qtd. prevista|COGS unit. US$|COGS total US$|Contingência|', 'Químicas: colunas "COGS unit. US$" e "COGS total US$" (e32: "Contingência" sem o risco)', Q.cab);
  conf(Q.rows.length === ref.chem.length && Q.rows.every((r, i) => r.val[0] === f2(ref.chem[i].usd) && r.val[1] === f2(ref.chem[i].usd * ref.chem[i].qty)), 'COGS unitário do Banco de Dados (US$) e total = quantidade × COGS', [Q.rows, ref.chem]);
  const somaQ = ref.chem.reduce((a, m) => a + m.usd * m.qty, 0);
  conf(Q.tot === 'COGS das químicas (sem a contingência) US$ ' + f2(somaQ), // e33: sem linha em contingência, a soma toda
     'soma do COGS das químicas: US$ ' + f2(somaQ), Q.tot);
  const C = await ler('Casing equipment');
  conf(C.cab.includes('COGS unit. US$') && C.rows.length === ref.cas.length && C.rows.every((r, i) => r.val[0] === f2(ref.cas[i].usd) && r.val[1] === f2(ref.cas[i].usd * ref.cas[i].qty)) && C.tot === 'COGS do casing (sem a contingência) US$ ' + f2(ref.cas.reduce((a, m) => a + m.usd * m.qty, 0)), 'Casing: COGS unitário e total (US$) e a soma', C);
  const Pe = await sec('Pessoal').evaluate(el => ({val: el.querySelectorAll('.rp-val').length, tot: el.querySelectorAll('.rp-tot').length}));
  conf(Pe.val === 0 && Pe.tot === 0, 'Pessoal continua sem valores (só a quantidade)');
  // largura de celular: os valores saem da linha, mas a soma continua
  await page.setViewportSize({width: 700, height: 900});
  await page.waitForTimeout(250);
  conf(await sec('Químicas').locator('.rp-row:not(.rp-row-h) .rp-val').first().isHidden() && await sec('Químicas').locator('.rp-tot').isVisible(), 'tela estreita: as colunas de valor somem, a soma da seção fica');
  await page.setViewportSize({width: 1440, height: 1000});
  await page.locator('.eng-modal button', {hasText: /^Cancelar$/}).first().click();
  await page.waitForTimeout(300);
  const desc = page.locator('.overlay button', {hasText: /Descartar|Sair sem salvar|Sim/});
  if (await desc.count()) { await desc.first().click(); await page.waitForTimeout(200); }

  // mais químicas na dm06 (dez/2026), para o gráfico ter "Outros"
  const extra = await page.evaluate(() => {
    const d = loadDB(), j = d.plannedJobs.find(x => x.id === 'dm06');
    const novos = d.quimicos.filter(q => typeof q.usd === 'number' && q.usd > 0 && !j.chems.some(m => String(m.sap) === String(q.sap))).slice(0, 7);
    novos.forEach((q, i) => j.chems.push({sap: q.sap, name: q.nome, unit: q.unid, qty: 10 + i}));
    saveDB(d);
    return novos.length;
  });
  await page.reload();
  await page.waitForSelector('.eng-tools', {timeout: 60000});

  console.log('2. Indicadores: químicas e casing por mês');
  await page.click('.fr-tab-ind');
  await page.waitForTimeout(1200);
  const f = page.frames().find(x => x !== page.mainFrame());
  await f.waitForSelector('.kpis');
  if (await f.locator('[data-f="ano"]').count()) await f.selectOption('[data-f="ano"]', '2026');
  // esperado, a partir do banco do Forecast: mês = data do serviço (concluída) ou data prevista; × (1 − risco da operação)
  const esp = await page.evaluate(() => {
    const d = loadDB(), o = {q: {}, u: {}, cas: {}};
    const cg = s => { const q = d.quimicos.find(x => String(x.sap) === String(s)); return q ? q.usd : null; };
    d.plannedJobs.filter(j => j.status !== PJ_STATUS.CANC && j.contratoId && !(d.contratos.find(c => c.id === j.contratoId) || {}).archived).forEach(j => {
      const real = !!j.ppuCons, data = real ? (j.ppuCons.data || j.date) : (j.date ? pjEnd(j) : j.date); // e36: a prevista conta no último dia da operação
      if (!data || data.slice(0, 4) !== '2026') return;
      const m = data.slice(0, 7), fr = 1 - Math.min(100, Number(j.riscoRec) || 0) / 100;
      (real ? j.ppuCons.quim || [] : j.chems || []).forEach(x => {
        const k = String(x.sap);
        o.q[k] = o.q[k] || {}; o.q[k][m] = (o.q[k][m] || 0) + (Number(x.qty) || 0) * fr;
        const u = cg(x.sap); if (u != null) { o.u[k] = o.u[k] || {}; o.u[k][m] = (o.u[k][m] || 0) + (Number(x.qty) || 0) * fr * u; }
      });
      (real ? j.ppuCons.cas || [] : j.casingNeeds || []).forEach(x => { const k = String(x.sap); o.cas[k] = o.cas[k] || {}; o.cas[k][m] = (o.cas[k][m] || 0) + (Number(x.qty) || 0) * fr; });
    });
    return o;
  });
  await f.click('.tab[data-tab="quim"]');
  await f.waitForSelector('.mat-mes');
  const lerMes = () => f.evaluate(() => {
    const t = document.querySelector('.mat-mes table');
    const cab = [...t.querySelectorAll('thead th')].map(th => th.textContent.replace(/[⇅▲▼▾]/g, '').trim());
    return {cab, rows: [...t.querySelectorAll('tbody tr')].map(tr => [...tr.children].map(td => td.textContent.trim())), rod: [...t.querySelectorAll('tfoot td')].map(td => td.textContent.trim())};
  });
  let M = await lerMes();
  const meses = M.cab.slice(3, -1);
  conf(M.cab.slice(0, 3).join() === 'SAP,Produto,Unid.' && M.cab[M.cab.length - 1] === 'Total' && meses.join() === 'set/26,out/26,nov/26,dez/26', 'Químicas — consumo por mês: SAP, Produto, Unid., um mês por coluna (set a dez/2026) e o Total', M.cab);
  const chkMes = (rows, mapa, nm) => rows.every(r => { const k = r[0]; const e = mapa[k] || {}; return meses.every((ml, i) => { const m = '2026-' + String(['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'].indexOf(ml.slice(0, 3)) + 1).padStart(2, '0'); const v = r[3 + i] === '—' ? 0 : num(r[3 + i]); return perto(v, e[m] || 0, nm ? 0.6 : 0.011); }); });
  conf(await f.locator('.mat-med button.on[data-v="u"]').count() === 1 && M.rows.length === Object.keys(esp.u).length && chkMes(M.rows, esp.u, 1), 'em COGS (US$, padrão): cada produto × mês = quantidade × COGS × (1 − risco), como no banco do Forecast', M.rows.slice(0, 4));
  const totCogsCol = await f.evaluate(() => { const t = document.querySelector('.t-quim tfoot'); return t ? t.textContent : ''; });
  const somaMes = num(M.rod[M.rod.length - 1]);
  conf(perto(somaMes, num(/US\$ ([\d.,]+)/.exec(totCogsCol)[1]), 1), 'o total da tabela por mês = o COGS total da tabela de cima (' + M.rod[M.rod.length - 1] + ')', [M.rod, totCogsCol]);
  await f.click('.mat-med [data-v="q"]');
  M = await lerMes();
  conf(/quantidade/.test(await f.textContent('.mat-mes h2')) && chkMes(M.rows, esp.q) && /unidade de cada produto/.test(M.rod.join(' ')), 'em Quantidade: cada produto × mês = quantidade × (1 − risco), na unidade de cada produto', [M.rows, esp.q]);
  // gráfico dos itens mais usados
  const QG = '.emp-card[data-emp="quimG"]';
  await f.waitForSelector(QG + ' .emp-svg');
  const nProd = Object.keys(esp.u).length;
  let chipsQ = await f.$$eval(QG + ' .emp-chip', l => l.map(b => b.textContent));
  conf(nProd > 8 && chipsQ.length === 9 && /^Outros \(\d+\)$/.test(chipsQ[8]) && Number(/\((\d+)\)/.exec(chipsQ[8])[1]) === nProd - 8, 'gráfico: os 8 produtos de maior COGS e "Outros" com os demais (' + (nProd - 8) + ')', chipsQ);
  const totMes = sel => f.$$eval(sel + ' .emp-mes', l => l.reduce((a, g) => a + Number(/total US\$ ([\d.,]+)/.exec(g.getAttribute('aria-label'))[1].replace(/\./g, '').replace(',', '.')), 0));
  const segsU = await totMes(QG);
  const totU = Object.values(esp.u).reduce((a, o) => a + Object.values(o).reduce((b, v) => b + v, 0), 0);
  conf(perto(segsU, totU, 0.6), 'as barras somam o COGS de todas as químicas no período (US$ ' + f2(totU) + ')', segsU);
  conf(await f.locator(QG + ' [data-emplin="nenhuma"].on').count() === 1 && !(await f.locator(QG + ' .emp-lin').count()), 'abre "Sem linhas" (dá para ligar Curvas / Tendência linear)');
  await f.selectOption(QG + ' [data-empn]', '5');
  chipsQ = await f.$$eval(QG + ' .emp-chip', l => l.map(b => b.textContent));
  conf(chipsQ.length === 6 && chipsQ[5] === 'Outros (' + (nProd - 5) + ')' && perto(await totMes(QG), totU, 0.6), '"Mostrar 5 maiores": 5 produtos + Outros, mesmo total', chipsQ);
  await f.click(QG + ' [data-emplin="curvas"]');
  conf(await f.locator(QG + ' .emp-lin').count() === 6, 'com "Curvas", uma linha por série');
  const [xq] = await Promise.all([page.waitForEvent('download'), f.click(QG + ' .emp-xls')]);
  const wbQ = XLSX.read(fs.readFileSync(await xq.path()));
  const aq = XLSX.utils.sheet_to_json(wbQ.Sheets['COGS US$ por mês'], {header: 1});
  conf(/^EARL_Quimicas_por_mes_\d{4}-\d{2}-\d{2}\.xlsx$/.test(xq.suggestedFilename()) && wbQ.SheetNames.join() === 'Quantidade por mês,COGS US$ por mês' && aq.length === nProd + 2 && aq[0].slice(3, -1).join() === 'set/2026,out/2026,nov/2026,dez/2026' && perto(aq[aq.length - 1][aq[0].length - 1], totU, 0.6), '"⬇ Excel": todos os produtos × mês, em quantidade e em COGS US$, com o total', [xq.suggestedFilename(), wbQ.SheetNames, aq[0], aq.length]);
  await f.click('.tab[data-tab="cas"]');
  await f.waitForSelector('.emp-card[data-emp="casG"]');
  M = await lerMes();
  const casK = Object.keys(esp.cas);
  conf(M.rows.length === casK.length && /Casing equipment — consumo por mês/.test(await f.textContent('.mat-mes h2')) && (await f.$$eval('.emp-card[data-emp="casG"] .emp-chip', l => l.length)) === casK.length, 'Casing: a mesma tabela por mês e o mesmo gráfico', [M.rows, esp.cas]);

  console.log('3. Receita por contrato e mês, embaixo da matriz');
  await f.click('.tab[data-tab="receita"]');
  const RC = '.emp-card[data-emp="recct"]';
  await f.waitForSelector(RC + ' .emp-svg');
  const pos = await f.evaluate(() => { const c = [...document.querySelectorAll('.card')]; return [c.findIndex(x => x.classList.contains('mx-card')), c.findIndex(x => x.dataset.emp === 'recct'), document.querySelectorAll('#graf').length]; });
  conf(pos[0] >= 0 && pos[1] === pos[0] + 1 && pos[2] === 0, 'o gráfico saiu de cima e está logo embaixo da matriz "Receita e COGS"', pos);
  const chipsR = await f.$$eval(RC + ' .emp-chip', l => l.map(b => b.textContent + ' ' + b.querySelector('i').style.background));
  conf(chipsR.length === 3 && chipsR.every(c => /^(BP|P&A|Takatsugu)/.test(c)) && /rgb\(204, 0, 0\)$/.test(chipsR[0]), 'legenda com os 3 contratos da demonstração (o de maior receita em HAL RED)', chipsR);
  const PAL = ['#CC0000', '#43494E', '#961B24', '#979FAD', '#45181B', '#7F878D', '#D71F34', '#2A2F30', '#B92031', '#BEC4C9', '#720F1A', '#6D757A', '#000000', '#A8AFB5'];
  const fills = await f.$$eval('.emp-seg', l => [...new Set(l.map(p => p.getAttribute('fill')))]);
  conf(fills.every(c => PAL.includes(c)) && !(await f.locator(RC + ' path[fill="#eb6834"]').count()), 'cores só da paleta da Halliburton (vermelhos, preto e cinzas); sem o COGS', fills);
  const recKpi = num(await f.innerText('.k-rec-usd b'));
  const somaR = await f.$$eval(RC + ' .emp-seg', l => l.reduce((a, p) => a + Number(p.dataset.v), 0));
  conf(perto(somaR, recKpi, 1), 'as barras somam a receita do cartão "Receita em US$" (' + f2(recKpi) + ')', somaR);
  conf(await f.locator(RC + ' [data-emplin="curvas"].on').count() === 1 && await f.locator(RC + ' .emp-lin').count() === 3, '"Curvas": uma linha por contrato no eixo da direita');
  await page.screenshot({path: path.join(require('os').tmpdir(), 'e27_receita.png')});

  console.log('4. Item sem COGS');
  await page.click('.fr-tab-cts').catch(() => {});
  await page.evaluate(() => { const d = loadDB(); const q = d.quimicos.find(x => x.nome && x.nome.toUpperCase().indexOf('HALAD-413') === 0); q.usd = null; saveDB(d); });
  await page.reload();
  await page.waitForSelector('.eng-tools', {timeout: 60000});
  await page.evaluate(() => window.engAbrirOperacao('dm03'));
  await page.waitForSelector('.eng-modal .rp');
  const Q3 = await ler('Químicas');
  const semL = Q3.rows.find(r => r.val[0] === '—');
  conf(semL && semL.val[1] === '—' && /Sem COGS no Banco de Dados/.test(semL.tit) && /1 linha\(s\) sem valor/.test(Q3.tot), 'produto sem COGS: "—", com o aviso, e a soma diz quantas linhas ficaram sem valor', Q3);

  conf(errs.length === 0, 'nenhum erro de JavaScript', errs.slice(0, 3));
  await browser.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
