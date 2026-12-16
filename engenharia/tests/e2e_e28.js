// e28 + Gerencial g27 (pedidos do Hugo, 30/11/2026):
// 1) "Título da operação" (1ª linha da seção 1) é o nome nas barras do Gantt, no calendário e na lista;
// 2) "⊘ Marcar como cancelada": trava a janela, aparece apagada (sombra) no Gantt, no calendário e na lista, sai da receita;
//    "↺ Reativar operação" volta ao normal; pílula "Canceladas";
// 3) janela de concluir: cabeçalho com os dados da operação, busca da química/casing pelo SAP ou pelo nome (só o banco
//    de dados do app), total do COGS de cada seção, comentários, "💾 Salvar e concluir depois" (rascunho);
// 4) "⚖ Divergências" da operação concluída (previsto × consumido);
// 5) aba "Gráficos" dos Indicadores: barras horizontais, 2 colunas (2 em cima, 2 embaixo) e o "perto de acabar" embaixo.
// Uso: node tests/e2e_e28.js [EARL_Engenharia.html]
const {abrir, passarOtc} = require('./harness');
const {montar} = require('../walkthrough/demo');
const path = require('path');
const ARQ = path.resolve(process.argv[2] || path.join(__dirname, '..', 'EARL_Engenharia.html'));
let ok = 0, falhas = 0;
const conf = (c, msg, extra) => { if (c) { ok++; console.log('  ✓ ' + msg); } else { falhas++; console.log('  ✗ ' + msg + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const f2 = v => 'US$ ' + Number(v).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const num = t => Number(String(t).replace(/[^\d,-]/g, '').replace(',', '.'));
const job = (p, id) => p.evaluate(i => loadDB().plannedJobs.find(j => j.id === i), id);

(async () => {
  const {browser, page: p, errs} = await abrir(ARQ, {w: 1440, h: 1000, hoje: '2026-11-28'});
  await p.waitForSelector('.eng-tools', {timeout: 60000});
  await montar(p);
  const fecharOp = async () => {
    const b = p.locator('.eng-modal .eng-mf button', {hasText: /^(Cancelar|Fechar)$/});
    if (await b.count()) await b.last().click();
    await p.waitForTimeout(250);
  };
  // receita do cartão dos Indicadores (página inicial) e volta para o contrato P&A
  const recUsd = async () => {
    if (await p.locator('.eng2-ctbar-sw').count()) await p.click('.eng2-ctbar-sw');
    await p.waitForSelector('.fr-tab-ind');
    if (await p.locator('.fr-tab-ind:not(.on)').count()) await p.click('.fr-tab-ind');
    await p.waitForSelector('.ec-ger-frame');
    const f = await (await p.$('.ec-ger-frame')).contentFrame();
    await f.waitForSelector('.kpis');
    if (await f.locator('[data-f="ano"]').count()) await f.selectOption('[data-f="ano"]', '2026');
    await p.waitForTimeout(300);
    const v = num(await f.innerText('.k-rec-usd b'));
    await p.click('.fr-tab-cts');
    await p.click('.eng2-card:has-text("P&A")');
    await p.waitForSelector('.eng2-ctbar');
    return v;
  };

  console.log('1. Título da operação');
  await p.evaluate(() => window.engAbrirOperacao('dm04'));
  await p.waitForSelector('.eng-modal');
  const pos = await p.evaluate(() => { const f = document.querySelector('.eng-modal .eng-titulo-fld'); const s = f && f.closest('.eng-sec'); const g = s.querySelector('.g3'); return {primeiro: !!f && f.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING, larg: f && Math.round(f.getBoundingClientRect().width), largG: g && Math.round(g.getBoundingClientRect().width), lbl: f && f.querySelector('.lbl').textContent, sec: s && s.querySelector('.eng-sec-h').textContent}; });
  conf(pos.primeiro && /Identificação/.test(pos.sec) && pos.lbl === 'Título da operação' && Math.abs(pos.larg - pos.largG) <= 2, 'seção 1: "Título da operação" é o 1º campo, numa linha inteira (os outros continuam embaixo)', pos);
  await p.fill('.eng-titulo', '  Abandono ABL-40 — 2ª fase  ');
  conf(/^Abandono ABL-40 — 2ª fase/.test((await p.innerText('.eng-modal .eng-mh-t')).trim()), 'o título aparece no topo da janela');
  await p.click('.eng-modal button.btn-r:text-is("Salvar")');
  await p.waitForTimeout(500);
  conf((await job(p, 'dm04')).titulo === 'Abandono ABL-40 — 2ª fase', 'salvo sem os espaços das pontas');
  await fecharOp();
  await p.click('.eng2-card:has-text("P&A")');
  await p.waitForSelector('.gp[data-pj]');
  const barra = await p.locator('.gp[data-pj="dm04"]').first().innerText();
  conf(/Abandono ABL-40 — 2ª fase/.test(barra) || /Abandono ABL-40 — 2ª fase/.test(await p.locator('.gp[data-pj="dm04"]').first().getAttribute('title')), 'Gantt: a barra mostra o título', barra);
  const semTit = await p.locator('.gp[data-pj="dm06"]').first().getAttribute('title');
  conf(/7-ABL-44-RJS/.test(semTit), 'operação sem título continua com o poço', semTit);
  await p.click('.db-tab:has-text("Calendário")');
  await p.waitForTimeout(300);
  const cal = await p.locator('.eng-cal-op', {hasText: 'Abandono ABL-40'}).count();
  conf(cal >= 1, 'calendário: o título aparece no dia da operação', cal);
  await p.click('.db-tab:has-text("Lista")');
  await p.click('.eng-lista-todas');
  await p.waitForTimeout(300);
  conf(await p.locator('tr:has(.eng-tit-l:text-is("Abandono ABL-40 — 2ª fase"))').count() === 1, 'lista: o título na coluna da operação');

  console.log('2. Cancelar a operação');
  const rec0 = await recUsd();
  await p.evaluate(() => window.engAbrirOperacao('dm05'));
  await p.waitForSelector('.eng-modal .eng-cancelar');
  conf(await p.locator('.eng-modal .eng-cancelar').count() === 1 && !(await p.locator('.eng-modal .eng-reativar').count()), 'janela da operação prevista: botão "⊘ Marcar como cancelada"');
  await p.click('.eng-modal .eng-cancelar');
  const dlg = p.locator('.overlay .modal').filter({hasText: 'Marcar a operação como cancelada'});
  await dlg.locator('textarea').fill('cliente adiou a operação');
  await dlg.locator('button.btn-r').click();
  await p.waitForTimeout(400);
  const j5 = await job(p, 'dm05');
  conf(j5.status === 'CANCELADA' && j5.cancelada && j5.cancelada.motivo === 'cliente adiou a operação' && j5.cancelada.statusAnt === 'PLANEJADA', 'gravada como CANCELADA, com o motivo, quem e quando', j5.cancelada);
  const trav = await p.evaluate(() => ({fs: !!document.querySelector('.eng-modal .eng-mb-fs[disabled]'), tit: document.querySelector('.eng-modal .eng-titulo') && document.querySelector('.eng-modal .eng-titulo').matches(':disabled'),
    salvar: [...document.querySelectorAll('.eng-modal .eng-mf button')].some(b => b.textContent.trim() === 'Salvar'), cons: !!document.querySelector('.eng-modal .ec-btn-cons'), concl: !!document.querySelector('.eng-modal .eng-concluir'),
    banner: (document.querySelector('.eng-modal .eng-canc-banner') || {}).textContent || '', res: !!document.querySelector('.eng-modal .eng-res')}));
  conf(trav.fs && trav.tit && !trav.salvar && !trav.cons && !trav.concl && /Operação cancelada/.test(trav.banner) && /cliente adiou/.test(trav.banner), 'a janela fica travada (campos desabilitados, sem Salvar, sem consumo, sem concluir) com a faixa "Operação cancelada" e o motivo', trav);
  await fecharOp();
  await p.click('.db-tab:has-text("Gantt")');
  await p.waitForSelector('.gp[data-pj="dm05"]');
  const g5 = await p.evaluate(() => { const b = document.querySelector('.gp[data-pj="dm05"]'); return {cls: b.className, op: Number(getComputedStyle(b).opacity), tit: b.title}; });
  conf(/eng-canc/.test(g5.cls) && g5.op < 0.5 && /^CANCELADA/.test(g5.tit), 'Gantt: a cancelada aparece apagada (sombra, opacidade ' + g5.op + ')', g5);
  await p.locator('.eng-pil-canc').click();
  await p.waitForTimeout(300);
  const so = await p.$$eval('.gp[data-pj]', l => [...new Set(l.map(b => b.dataset.pj))]);
  conf(so.length === 1 && so[0] === 'dm05', 'pílula "Canceladas": só a cancelada', so);
  await p.locator('.eng-pil-canc').click();
  await p.locator('.eng-pil-prev').click();
  await p.waitForTimeout(300);
  conf(!(await p.locator('.gp[data-pj="dm05"]').count()), 'pílula "Previstas" não mostra a cancelada');
  await p.locator('.eng-pil-prev').click();
  await p.click('.db-tab:has-text("Calendário")');
  await p.waitForTimeout(300);
  await p.locator('button:text-is("›")').first().click();
  await p.waitForTimeout(300);
  conf(await p.locator('.eng-cal-op.eng-canc').count() >= 1, 'calendário (dez/2026): a cancelada aparece apagada');
  const rec1 = await recUsd();
  const v5 = await p.evaluate(() => { const j = loadDB().plannedJobs.find(x => x.id === 'dm05'); return j.riscoRec; });
  conf(rec1 < rec0 - 1, 'Indicadores: a receita da cancelada sai (' + f2(rec0) + ' → ' + f2(rec1) + ')', [rec0, rec1, v5]);
  await p.evaluate(() => window.engAbrirOperacao('dm05'));
  await p.waitForSelector('.eng-modal .eng-reativar');
  await p.click('.eng-modal .eng-reativar');
  await p.locator('.overlay .modal').filter({hasText: 'Reativar a operação'}).locator('button.btn-r').click();
  await p.waitForTimeout(400);
  const j5b = await job(p, 'dm05');
  conf(j5b.status === 'PLANEJADA' && !j5b.cancelada && !(await p.locator('.eng-modal .eng-mb-fs[disabled]').count()) && await p.locator('.eng-modal .eng-cancelar').count() === 1, '"↺ Reativar operação": volta para Planejada e a janela destrava', j5b.status);
  await fecharOp();
  const rec2 = await recUsd();
  conf(Math.abs(rec2 - rec0) < 0.02, 'reativada: a receita volta (' + f2(rec2) + ')');

  console.log('3. Concluir: cabeçalho, busca, total do COGS, comentários, salvar para concluir depois');
  const ref = await p.evaluate(() => {
    const d = loadDB();
    const q = d.quimicos.filter(x => typeof x.usd === 'number' && x.usd > 0);
    const bar = q.find(x => /BARITA/i.test(x.nome)) || q[5];
    const fora = (window.CHEMICALS || []).find(c => !d.quimicos.some(x => String(x.sap) === String(c.sap)));
    return {n: d.quimicos.length, bar: {sap: String(bar.sap), nome: bar.nome, usd: bar.usd}, fora: fora ? {sap: String(fora.sap), nome: fora.name} : null,
      chem: d.plannedJobs.find(j => j.id === 'dm06').chems.map(m => ({sap: m.sap, qty: m.qty, usd: (d.quimicos.find(x => String(x.sap) === String(m.sap)) || {}).usd}))};
  });
  await p.evaluate(() => window.engAbrirOperacao('dm06'));
  await p.waitForSelector('.eng-modal .eng-concluir');
  await p.click('.eng-modal .eng-concluir');
  await p.waitForSelector('.ec-cons-modal');
  const cab = await p.$$eval('.ec-cons-cab .ec-cab-c', l => l.map(c => c.querySelector('span').textContent + '=' + c.querySelector('b').textContent));
  conf(['Tipo de operação=Abandono', 'Poço=7-ABL-44-RJS', 'Sonda=NS-32 - Norbe VIII', 'Data prevista=15/12/2026', 'Duração=2 dia(s)', 'Cliente=Petrobras'].every(x => cab.includes(x)) && cab.some(x => /^Contrato=P&A/.test(x)), 'cabeçalho com os dados da operação (tipo, poço, sonda, data, duração, contrato, cliente…)', cab);
  conf(new RegExp('\\(' + ref.n + ' no Banco de Dados\\)').test(await p.getAttribute('.ec-busca-quim', 'placeholder')), 'a busca usa o banco de químicas do app (' + ref.n + ' produtos)');
  await p.fill('.ec-busca-quim', ref.bar.sap);
  let achados = await p.$$eval('.ec-busca-quim ~ .ec-busca-l .ec-busca-it', l => l.map(b => b.textContent));
  conf(achados.length >= 1 && achados[0].indexOf(ref.bar.sap) === 0, 'buscar pelo número SAP (' + ref.bar.sap + ') acha o produto', achados.slice(0, 3));
  await p.fill('.ec-busca-quim', ref.bar.nome.toLowerCase().slice(0, 5));
  achados = await p.$$eval('.ec-busca-quim ~ .ec-busca-l .ec-busca-it', l => l.map(b => b.textContent));
  conf(achados.some(t => t.indexOf(ref.bar.nome) >= 0), 'buscar por parte do nome (minúsculas: "' + ref.bar.nome.toLowerCase().slice(0, 5) + '") acha o produto', achados.slice(0, 4));
  if (ref.fora) {
    await p.fill('.ec-busca-quim', ref.fora.sap);
    conf(!(await p.locator('.ec-busca-quim ~ .ec-busca-l .ec-busca-it').count()) && /Nada encontrado/.test(await p.innerText('.ec-busca-w-quim')), 'produto que não está no banco de químicas (' + ref.fora.sap + ') não aparece');
  }
  await p.fill('.ec-busca-quim', ref.bar.sap);
  await p.press('.ec-busca-quim', 'Enter');
  await p.waitForTimeout(150);
  const linhas = await p.$$eval('.ec-mat-quim tbody tr', l => l.map(tr => tr.children[0].textContent));
  conf(linhas.includes(ref.bar.sap) && (await p.inputValue('.ec-busca-quim')) === '', 'Enter acrescenta o produto e limpa a busca', linhas);
  await p.locator('.ec-mat-quim tbody tr', {hasText: ref.bar.sap}).locator('.ec-q-quim').fill('2');
  await p.locator('.ec-mat-quim tbody tr').first().locator('.ec-q-quim').fill('350');
  const esperado = ref.chem.reduce((a, m, i) => a + (i === 0 ? 350 : Number(m.qty)) * m.usd, 0) + 2 * ref.bar.usd;
  conf(await p.innerText('.ec-tot-cogs-quim') === f2(esperado), 'total do COGS das químicas = Σ quantidade × COGS (' + f2(esperado) + ')', await p.innerText('.ec-tot-cogs-quim'));
  conf(/^US\$ /.test(await p.innerText('.ec-tot-cogs-cas')), 'total do COGS do casing também');
  await p.fill('.ec-cons-obs', 'Perda de circulação: mais HALAD-344 e barita.');
  await p.click('.ec-cons-rasc');
  await p.waitForTimeout(400);
  let j6 = await job(p, 'dm06');
  conf(j6.concRasc && !j6.ppuCons && !j6.concluida && j6.concRasc.obs === 'Perda de circulação: mais HALAD-344 e barita.' && j6.concRasc.quim.some(m => m.sap === ref.bar.sap && m.qty === '2'), '"💾 Salvar e concluir depois": guarda o que foi lançado, sem concluir', j6.concRasc && j6.concRasc.quim);
  conf(!(await p.locator('.ec-cons-modal').count()), 'a janela fecha');
  await p.evaluate(() => window.engAbrirOperacao('dm06'));
  await p.waitForSelector('.eng-modal .eng-concluir');
  conf((await p.innerText('.eng-modal .eng-concluir')).trim() === '✓ Continuar a conclusão' && /Conclusão em andamento/.test(await p.innerText('.eng-modal .eng-rasc-banner')), 'janela da operação: "✓ Continuar a conclusão" e a faixa do rascunho');
  await p.click('.eng-modal .eng-concluir');
  await p.waitForSelector('.ec-cons-modal');
  conf(await p.inputValue('.ec-cons-obs') === 'Perda de circulação: mais HALAD-344 e barita.' && await p.inputValue('.ec-mat-quim tbody tr:first-child .ec-q-quim') === '350' && await p.locator('.ec-mat-quim tbody tr', {hasText: ref.bar.sap}).count() === 1 && await p.locator('.ec-cons-modal .eng-rasc-banner').count() === 1, 'reabre do jeito que ficou (quantidades, produto acrescentado e comentários)');
  await p.click('.ec-cons-ok');
  await passarOtc(p);
  await p.waitForTimeout(500);
  j6 = await job(p, 'dm06');
  conf(j6.ppuCons && j6.concluida && !j6.concRasc && j6.ppuCons.obs === 'Perda de circulação: mais HALAD-344 e barita.', 'concluída: os comentários ficam no consumo e o rascunho sai', {obs: j6.ppuCons && j6.ppuCons.obs, rasc: !!j6.concRasc});

  console.log('4. Divergências');
  await p.evaluate(() => window.engAbrirOperacao('dm06'));
  await p.waitForSelector('.eng-modal .eng-div-btn');
  conf((await p.innerText('.eng-modal .eng-div-btn b')) === '2' && !(await p.locator('.eng-modal .eng-cancelar').count()), 'operação concluída: "⚖ Divergências" com 2 linhas (HALAD-344 a mais e a barita não prevista); sem "Marcar como cancelada"', await p.innerText('.eng-modal .eng-div-btn'));
  await p.click('.eng-modal .eng-div-btn');
  await p.waitForSelector('.eng-div-modal');
  const dv = await p.$$eval('.eng-div-tab-quim tbody tr', l => l.map(tr => [...tr.children].map(td => td.textContent.trim())));
  const hal = dv.find(r => r[0] === String(ref.chem[0].sap));
  const bar = dv.find(r => r[0] === ref.bar.sap);
  conf(dv.length === 2 && hal && hal[5] === '+50' && hal[6] === '+16,7%' && hal[9] === 'A mais' && bar && bar[3] === '0' && bar[4] === '2' && bar[9] === 'Não previsto', 'químicas: HALAD-344 300 → 350 (+50, +16,7%, a mais) e a barita (0 → 2, não prevista)', dv);
  conf(hal && hal[8] === '+' + f2(50 * ref.chem[0].usd), 'diferença em US$ = 50 × COGS (' + f2(50 * ref.chem[0].usd) + ')', hal && hal[8]);
  conf(/Perda de circulação/.test(await p.innerText('.eng-div-obs')), 'mostra os comentários da conclusão');
  const kc = await p.innerText('.eng-div-k-cogs');
  conf(new RegExp(f2(50 * ref.chem[0].usd + 2 * ref.bar.usd).replace(/[$.]/g, '\\$&')).test(kc), 'COGS realizado × previsto com a diferença', kc);
  await p.click('.eng-div-so input');
  conf((await p.$$eval('.eng-div-tab-quim tbody tr', l => l.length)) === ref.chem.length + 1 && await p.locator('.eng-div-tab-ppu tbody tr').count() >= 1, 'desmarcar "só divergências" mostra todas as linhas');
  await p.click('.eng-div-modal button:text-is("Fechar")');
  await fecharOp();

  console.log('5. Química na janela da operação = banco de dados do app');
  await p.evaluate(() => window.engAbrirOperacao('dm04'));
  await p.waitForSelector('.eng-modal .rp');
  const rpQ = p.locator('.eng-modal .rp').filter({has: p.locator('.rp-t', {hasText: 'Químicas'})}).first();
  await rpQ.locator('.rp-btn').click();
  const nItens = await rpQ.locator('.rp-item').count();
  await rpQ.locator('.rp-search').fill(ref.bar.sap);
  conf(nItens === ref.n && await rpQ.locator('.rp-item').count() >= 1, 'a lista de químicas da operação tem os ' + ref.n + ' produtos do banco e acha pelo SAP', nItens);
  await rpQ.locator('button', {hasText: 'Concluir seleção'}).click();
  await fecharOp();

  console.log('6. Indicadores, aba Gráficos: barras horizontais em duas colunas');
  if (await p.locator('.eng2-ctbar-sw').count()) await p.click('.eng2-ctbar-sw');
  await p.waitForSelector('.fr-tab-ind');
  if (await p.locator('.fr-tab-ind:not(.on)').count()) await p.click('.fr-tab-ind');
  await p.waitForSelector('.ec-ger-frame');
  const f = await (await p.$('.ec-ger-frame')).contentFrame();
  await f.waitForSelector('.kpis');
  await f.click('.tab[data-tab="graficos"]');
  await f.waitForSelector('.gf-grade .gf-b');
  const gd = await f.evaluate(() => {
    const g = document.querySelector('.gf-grade');
    const cards = [...g.querySelectorAll('.gf-card')].map(c => ({k: c.dataset.gfcard, x: Math.round(c.getBoundingClientRect().left), y: Math.round(c.getBoundingClientRect().top), w: Math.round(c.getBoundingClientRect().width)}));
    return {cols: getComputedStyle(g).gridTemplateColumns.split(' ').length, cards};
  });
  const c = Object.fromEntries(gd.cards.map(x => [x.k, x]));
  conf(gd.cols === 2 && gd.cards.map(x => x.k).join() === 'ppu,ct,risco,sonda,inv,acab' && c.ppu.y === c.ct.y && c.risco.y === c.sonda.y && c.risco.y > c.ppu.y && c.ppu.x === c.risco.x && c.ct.x === c.sonda.x && c.ct.x > c.ppu.x && c.acab.w > c.ppu.w * 1.8 && c.inv.w > c.ppu.w * 1.8, '2 colunas: PPU e contratos em cima, risco e sondas embaixo; (g28) "maior inventário" e "perto de acabar" na largura toda', gd);
  const hz = await f.evaluate(() => [...document.querySelectorAll('[data-gfcard="ct"] .gf-b')].map(g => { const ps = [...g.querySelectorAll('path')].map(p => p.getBBox()); return {x0: Math.round(Math.min(...ps.map(b => b.x))), w: Math.round(Math.max(...ps.map(b => b.width))), h: Math.round(Math.max(...ps.map(b => b.height)))}; }));
  conf(hz.length === 3 && hz.every(b => b.w > b.h && b.x0 === hz[0].x0), 'contratos: barras na horizontal, todas começando no mesmo ponto (mais largas que altas)', hz);
  const lbl = await f.$$eval('[data-gfcard="ct"] .gf-tx', l => l.map(t => [t.textContent, getComputedStyle(t).textAnchor]));
  conf(lbl.length === 3 && lbl.every(x => x[1] === 'end'), 'os nomes ficam à esquerda das barras', lbl);
  await f.locator('[data-gfcard="ct"] .gf-b').first().hover();
  conf(/receita total/.test(await f.innerText('[data-gfcard="ct"] .g-tip')), 'passar o mouse mostra os valores');

  conf(errs.length === 0, 'nenhum erro de JavaScript', errs.slice(0, 3));
  await browser.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
