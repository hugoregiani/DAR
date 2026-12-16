// e29 + Gerencial g28 (pedidos do Hugo, 03/12/2026):
// 1) número com ponto e 3 casas ("1.125") é decimal (não multiplica por 1000) — na conclusão e no COGS;
// 2) concluir: o COGS final (US$) de cada linha de química e casing pode ser sobrescrito; vai para os Indicadores e
//    para as divergências;
// 3) operação concluída travada (só "↺ Reabrir" destrava; o consumo lançado volta como rascunho);
// 4) "⬇ Exportar dados" → "📦 Arquivo completo" (todos os contratos e grupos num .json só); importar recria os grupos;
// 5) página inicial: "🗑 Excluir contratos" com caixinhas;
// 6) filtros de lista com busca e caixinhas: Sonda/Tipo/Status (Forecast) e Cliente/Contrato/Região/Tipo (Indicadores);
// 7) quadro de cores da sonda sempre inteiro na tela;
// 8) Inventário das sondas: COGS e valor a bordo (US$) no card, nos indicadores da aba e na tabela;
// 9) Indicadores: "Sondas com maior inventário", "Valor do inventário por mês", chave Receita | COGS no gráfico por
//    contrato e o inventário em cada registro (Comparar registros).
// Uso: node tests/e2e_e29.js [EARL_Engenharia.html]
const {abrir, mselEscolher, mselOpcoes, filtroTopo, valorTopo, opcoesTopo, passarOtc} = require('./harness');
const {montar} = require('../walkthrough/demo');
const fs = require('fs');
const os = require('os');
const path = require('path');
const ARQ = path.resolve(process.argv[2] || path.join(__dirname, '..', 'EARL_Engenharia.html'));
let ok = 0, falhas = 0;
const conf = (c, msg, extra) => { if (c) { ok++; console.log('  ✓ ' + msg); } else { falhas++; console.log('  ✗ ' + msg + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const f2 = v => 'US$ ' + Number(v).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const num = t => Number(String(t).replace(/[^\d,-]/g, '').replace(',', '.'));
const perto = (a, b, tol = 0.011) => Math.abs(a - b) <= tol;
const job = (p, id) => p.evaluate(i => loadDB().plannedJobs.find(j => j.id === i), id);
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'earl-e29-'));

(async () => {
  const {browser, page: p, errs} = await abrir(ARQ, {w: 1440, h: 1000, hoje: '2026-11-28'});
  await p.waitForSelector('.eng-tools', {timeout: 60000});
  await montar(p);
  conf(Number((/ e(\d+) /.exec(await p.evaluate(() => EARL_VERSION)) || [])[1]) >= 29, 'versão e29 ou mais nova', await p.evaluate(() => EARL_VERSION));
  const fecharOp = async () => {
    const b = p.locator('.eng-modal .eng-mf button', {hasText: /^(Cancelar|Fechar)$/});
    if (await b.count()) await b.last().click();
    await p.waitForTimeout(250);
  };
  const inicio = async () => {
    for (let i = 0; i < 3 && !(await p.locator('.fr-tab-cts').count()); i++) {
      if (await p.locator('.eng2-ctbar-sw').count()) await p.click('.eng2-ctbar-sw'); else if (await p.locator('.nav-back-btn').count()) await p.click('.nav-back-btn');
      await p.waitForTimeout(300);
    }
    if (await p.locator('.fr-tab-cts:not(.on)').count()) await p.click('.fr-tab-cts');
    await p.waitForSelector('.eng2-card');
  };
  const indicadores = async () => {
    await inicio();
    await p.click('.fr-tab-ind');
    await p.waitForSelector('.ec-ger-frame');
    const f = await (await p.$('.ec-ger-frame')).contentFrame();
    await f.waitForSelector('.kpis');
    if (await f.locator('[data-f="ano"]').count()) await f.selectOption('[data-f="ano"]', '2026');
    await p.waitForTimeout(300);
    return f;
  };

  console.log('1. Concluir: "1.125" é decimal; COGS final sobrescrito');
  const ref = await p.evaluate(() => {
    const d = loadDB(), j = d.plannedJobs.find(x => x.id === 'dm06');
    const u = s => (d.quimicos.find(x => String(x.sap) === String(s)) || {}).usd;
    return {chem: j.chems.map(m => ({sap: String(m.sap), qty: Number(String(m.qty).replace(',', '.')), usd: u(m.sap)})), cas: (j.casingNeeds || []).length};
  });
  await p.evaluate(() => window.engAbrirOperacao('dm06'));
  await p.waitForSelector('.eng-modal .eng-concluir');
  await p.click('.eng-modal .eng-concluir');
  await p.waitForSelector('.ec-cons-modal');
  const q0 = p.locator('.ec-mat-quim tbody tr').first();
  await q0.locator('.ec-q-quim').fill('1.125');
  const resto = ref.chem.slice(1).reduce((a, m) => a + m.qty * m.usd, 0);
  const esp1 = 1.125 * ref.chem[0].usd + resto;
  conf(await p.innerText('.ec-tot-cogs-quim') === f2(esp1), 'quantidade "1.125" = 1,125 (não 1.125 mil): total do COGS ' + f2(esp1), await p.innerText('.ec-tot-cogs-quim'));
  conf(await q0.locator('.ec-cogs-tot-quim').getAttribute('placeholder') === f2(1.125 * ref.chem[0].usd), 'o COGS total da linha mostra o calculado (quantidade × unitário) enquanto está em branco');
  await q0.locator('.ec-cogs-tot-quim').fill('1.234,5');
  conf(await p.innerText('.ec-tot-cogs-quim') === f2(1234.5 + resto) && await q0.locator('td.ec-cogs-tot-td.manual').count() === 1 && await q0.locator('.ec-cogs-reset').count() === 1, 'COGS final digitado (1.234,5) vale no total da seção; a célula fica marcada e tem "↺" para voltar ao calculado', await p.innerText('.ec-tot-cogs-quim'));
  await q0.locator('.ec-cogs-reset').click();
  conf(await p.innerText('.ec-tot-cogs-quim') === f2(esp1) && (await q0.locator('.ec-cogs-tot-quim').inputValue()) === '', '"↺" volta ao calculado');
  await q0.locator('.ec-cogs-tot-quim').fill('500.125');
  conf(await p.innerText('.ec-tot-cogs-quim') === f2(500.125 + resto), 'COGS final "500.125" (ponto e 3 casas) = 500,125', await p.innerText('.ec-tot-cogs-quim'));
  if (ref.cas) {
    const c0 = p.locator('.ec-mat-cas tbody tr').first();
    await c0.locator('.ec-cogs-tot-cas').fill('777');
    conf(/777,00/.test(await p.innerText('.ec-tot-cogs-cas')), 'casing: o COGS final também pode ser sobrescrito', await p.innerText('.ec-tot-cogs-cas'));
  }
  await p.click('.ec-cons-ok');
  await passarOtc(p);
  await p.waitForTimeout(500);
  let j6 = await job(p, 'dm06');
  const l0 = j6.ppuCons && j6.ppuCons.quim.find(m => String(m.sap) === ref.chem[0].sap);
  conf(j6.concluida && l0 && Number(String(l0.qty).replace(',', '.')) === 1.125 && l0.usdTot === 500.125, 'concluída: a linha guarda a quantidade 1,125 e o COGS final 500,125', l0);
  const pac = await p.evaluate(() => window.engGerDados().pacote.operacoes.find(o => o.id === 'dm06'));
  const pq = pac.realizado.quimicas.find(m => String(m.sap) === ref.chem[0].sap);
  conf(pq && pq.cogsManual && perto(pq.qtd * pq.cogsUsd, 500.125, 0.001), 'Indicadores: a linha vai com o COGS informado (quantidade × unitário = 500,125)', pq);

  console.log('2. Operação concluída travada');
  await p.evaluate(() => window.engAbrirOperacao('dm06'));
  await p.waitForSelector('.eng-modal .eng-reabrir');
  const tr = await p.evaluate(() => ({fs: !!document.querySelector('.eng-modal .eng-mb-fs[disabled]'), salvar: [...document.querySelectorAll('.eng-modal .eng-mf button')].some(b => b.textContent.trim() === 'Salvar'),
    cons: !!document.querySelector('.eng-modal .ec-btn-cons'), trava: (document.querySelector('.eng-modal .ec-banner-trava') || {}).textContent || '', div: !!document.querySelector('.eng-modal .ec-banner-div')}));
  conf(tr.fs && !tr.salvar && !tr.cons && /travada/.test(tr.trava) && tr.div, 'a janela da concluída fica travada (sem Salvar, sem "Σ Consumo"), com o aviso e "⚖ Ver divergências"', tr);
  await p.click('.eng-modal .ec-banner-div');
  await p.waitForSelector('.eng-div-modal');
  const man = await p.locator('.eng-div-tab-quim td.eng-div-man').count();
  conf(man >= 1 && /✎/.test(await p.locator('.eng-div-tab-quim td.eng-div-man').first().innerText()), 'divergências: a linha com o COGS informado aparece marcada (✎)', man);
  await p.click('.eng-div-modal button:text-is("Fechar")');
  await p.waitForTimeout(200);
  await p.click('.eng-modal .eng-reabrir');
  await p.locator('.overlay .modal').filter({hasText: 'Reabrir a operação'}).locator('button.btn-r').click();
  await p.waitForTimeout(500);
  j6 = await job(p, 'dm06');
  conf(!j6.concluida && !j6.ppuCons && j6.concRasc && j6.concRasc.quim.some(m => String(m.sap) === ref.chem[0].sap && Number(String(m.usdTot).replace(',', '.')) === 500.125), 'reabrir: deixa de ser concluída e o consumo lançado volta como rascunho (com o COGS informado)', j6.concRasc && j6.concRasc.quim);
  conf(!(await p.locator('.eng-modal .eng-mb-fs[disabled]').count()) && await p.locator('.eng-modal .eng-mf button', {hasText: /^Salvar$/}).count() >= 1, 'reaberta: a janela destrava');
  await fecharOp();
  await p.evaluate(() => window.engAbrirOperacao('dm06'));
  await p.waitForSelector('.eng-modal .eng-concluir');
  await p.click('.eng-modal .eng-concluir');
  await p.waitForSelector('.ec-cons-modal');
  conf(await p.locator('.ec-mat-quim tbody tr').first().locator('.ec-cogs-tot-quim').inputValue() === '500,125', 'concluir de novo: o COGS informado continua lá', await p.locator('.ec-mat-quim tbody tr').first().locator('.ec-cogs-tot-quim').inputValue());
  await p.click('.ec-cons-ok');
  await passarOtc(p);
  await p.waitForTimeout(400);
  await fecharOp();

  console.log('3. Inventário das sondas: COGS e valor a bordo');
  const invEsp = await p.evaluate(() => {
    const d = loadDB(), u = s => (d.quimicos.find(x => String(x.sap) === String(s)) || {}).usd || 0;
    // e36: concluir a dm06 baixa o consumo do inventário da NS-32 (registro novo); vale o último registro de cada sonda
    const ult = id => { const rig = d.invSondas.find(x => x.id === id).rigId; return d.invSondas.filter(x => x.rigId === rig).sort((a, b) => String(b.data).localeCompare(String(a.data)) || String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)))[0]; };
    const v = id => ult(id).itens.reduce((a, i) => a + i.qtd * u(i.sap), 0);
    const v0 = id => d.invSondas.find(x => x.id === id).itens.reduce((a, i) => a + i.qtd * u(i.sap), 0);
    return {dm1: v('inv_dm1'), dm2: v('inv_dm2'), o1: v0('inv_dm1'), o2: v0('inv_dm2')};
  });
  await inicio();
  await p.click('.eng2-card:has-text("P&A")');
  await p.waitForSelector('.db-tab');
  await p.click('.db-tab:has-text("Inventário das sondas")');
  await p.waitForSelector('.ei-card');
  const kv = await p.innerText('.ei-kpi-valor');
  conf(new RegExp(f2(invEsp.dm1 + invEsp.dm2).replace(/[$.]/g, '\\$&')).test(kv), 'indicador "Valor a bordo (US$)" = Σ quantidade × COGS das últimas contagens (' + f2(invEsp.dm1 + invEsp.dm2) + ')', kv);
  const cv = await p.$$eval('.ei-card', l => l.map(c => (c.querySelector('.ei-card-v b') || {}).textContent || ''));
  conf(cv.includes(f2(invEsp.dm1)) && cv.includes(f2(invEsp.dm2)), 'cada card de sonda mostra o valor do inventário a bordo em US$', cv);
  const th = await p.$$eval('.ei-mat thead th', l => l.map(x => x.textContent));
  conf(th.includes('COGS unit. US$') && th.includes('Total US$') && await p.innerText('.ei-mat .ei-tot-geral') === f2(invEsp.dm1 + invEsp.dm2), 'tabela do inventário atual: COGS unitário, total em US$ e o valor a bordo de cada sonda', th);

  console.log('4. Filtros da barra do contrato: busca e várias opções');
  await p.click('.db-tab:has-text("Lista")');
  await p.waitForTimeout(300);
  if (await p.locator('.eng-lista-todas').count()) await p.click('.eng-lista-todas');
  const sondas = await mselOpcoes(p, 'Sonda');
  conf(sondas.length >= 2, 'filtro Sonda: lista com caixinhas (' + sondas.length + ' sondas)', sondas);
  const m = p.locator('.toolbar .msel', {has: p.locator('.msel-b', {hasText: 'Sonda'})}).first();
  await m.locator('.msel-b').click();
  await m.locator('.msel-p input.ipt').fill(sondas[0].slice(0, 5));
  const achadas = await m.locator('.msel-l label').count();
  conf(achadas >= 1 && achadas < sondas.length + 1, 'dá para escrever para achar a sonda', achadas);
  await m.locator('.msel-f .btn-r').click();
  const todas = await p.evaluate(() => document.querySelectorAll('.eng-lista-todas, tr[data-pj], tbody tr').length);
  const tipos = await mselOpcoes(p, 'Tipo');
  await mselEscolher(p, 'Tipo', [tipos[0], tipos[1]]);
  const comDois = await p.evaluate(t => { const d = loadDB(); return d.plannedJobs.filter(j => j.contratoId === 'ct_demo_pa' && t.includes(j.tipoOp)).length; }, [tipos[0], tipos[1]]);
  conf(/2/.test(await p.innerText('.toolbar .msel-b:has-text("Tipo") b')), 'Tipo: duas opções marcadas ao mesmo tempo', {tipos: tipos.slice(0, 2), comDois});
  const guard = await p.evaluate(() => JSON.parse(localStorage.getItem('eng_filtros_v1') || '{}').planF);
  conf(guard && Array.isArray(guard.tipo) && guard.tipo.length === 2, 'o filtro guardado é uma lista', guard);
  await mselEscolher(p, 'Tipo', []);
  conf(todas > 0, 'lista mostrada');

  console.log('5. Cor da sonda: o quadro cabe inteiro na tela');
  await p.setViewportSize({width: 1280, height: 640});
  await p.click('.db-tab:has-text("Gantt")');
  await p.waitForSelector('.eng-rig-cor-b');
  const bts = await p.locator('.eng-rig-cor-b').count();
  await p.locator('.eng-rig-cor-b').nth(bts - 1).scrollIntoViewIfNeeded();
  await p.locator('.eng-rig-cor-b').nth(bts - 1).click();
  await p.waitForSelector('.eng-cor-pop');
  await p.waitForTimeout(150);
  const pop = await p.evaluate(() => { const r = document.querySelector('.eng-cor-pop').getBoundingClientRect(); const s = document.querySelector('.eng-cor-sw').getBoundingClientRect(); const e = document.querySelector('.eng-cor-pop'); return {t: r.top, b: r.bottom, l: r.left, r: r.right, w: innerWidth, h: innerHeight, sw: Math.round(s.width), rola: e.scrollHeight > e.clientHeight + 1}; });
  conf(pop.t >= 0 && pop.b <= pop.h && pop.l >= 0 && pop.r <= pop.w && !pop.rola && pop.sw <= 24, 'janelinha da cor inteira na tela (sem rolar), com as cores menores (' + pop.sw + ' px)', pop);
  await p.click('.eng-cor-overlay', {position: {x: 3, y: 3}});
  await p.setViewportSize({width: 1440, height: 1000});

  console.log('6. Exportar o arquivo completo (todos os contratos e grupos)');
  await p.evaluate(() => { const d = loadDB(); d.engCards = {ordem: [], grupos: [{id: 'gr_t29', nome: 'Macaé', ctIds: ['ct_demo_pa', 'ct_demo_bp']}]}; saveDB(d); });
  await p.reload(); await p.waitForSelector('.eng-tools', {timeout: 90000});
  await inicio();
  await p.click('.eng-tools .eng-exportar');
  await p.waitForSelector('.eng-expsel-m-completo');
  await p.click('.eng-expsel-m-completo');
  const nomeC = await p.innerText('.eng-expsel-arqcompleto');
  conf(/^EARL_FORECAST_COMPLETO_\d{4}\.\d{2}\.\d{2}_\d{2}h\d{2}\.json$/.test(nomeC.trim()) && /grupo/.test(await p.innerText('.eng-expsel-completo')), 'modo "📦 Arquivo completo": um arquivo só, com o nome EARL_FORECAST_COMPLETO_…', nomeC);
  const dl = p.waitForEvent('download');
  await p.click('.eng-expsel-ok');
  const d1 = await dl;
  const arqC = path.join(DIR, d1.suggestedFilename());
  await d1.saveAs(arqC);
  const jc = JSON.parse(fs.readFileSync(arqC, 'utf8'));
  const ativos = await p.evaluate(() => loadDB().contratos.filter(c => !c.archived).map(c => c.name).sort());
  const noArq = (jc.db || jc.dados || jc).contratos ? ((jc.db || jc.dados || jc).contratos).filter(c => !c.archived).map(c => c.name).sort() : [];
  conf(jc.completo === true && Array.isArray(jc.grupos) && jc.grupos.length === 1 && jc.grupos[0].nome === 'Macaé' && jc.grupos[0].contratos.length === 2, 'o arquivo leva o grupo "Macaé" (com os 2 contratos)', jc.grupos);
  conf(JSON.stringify(noArq) === JSON.stringify(ativos), 'e todos os ' + ativos.length + ' contratos ativos', {noArq, ativos});
  const B = await abrir(ARQ, {hoje: '2026-11-28', h: 1000});
  const pb = B.page;
  await pb.waitForSelector('.eng2-card', {timeout: 90000});
  await pb.setInputFiles('.eng-tools input[type=file]', arqC);
  await pb.waitForSelector('.ec-imp-dados');
  const carregou = pb.waitForEvent('load', {timeout: 60000});
  await pb.click('.ec-importar');
  await pb.waitForTimeout(400);
  const cB = pb.locator('.modal button', {hasText: /importar/i}).filter({hasNotText: 'Cancelar'}); if (await cB.count()) await cB.last().click();
  await carregou;
  await pb.waitForSelector('.eng2-card', {timeout: 90000});
  const grB = await pb.evaluate(() => { const d = loadDB(); const g = ((d.engCards || {}).grupos || []).find(x => x.nome === 'Macaé'); return {g: g && g.ctIds.map(id => (d.contratos.find(c => c.id === id) || {}).name).sort(), cts: d.contratos.filter(c => !c.archived).map(c => c.name)}; });
  conf(grB.g && grB.g.length === 2 && ativos.every(n => grB.cts.includes(n)), 'importar o arquivo completo noutro arquivo traz os contratos e recria o grupo', grB);
  await B.browser.close();

  console.log('7. Indicadores: filtros com caixinhas, inventário e Receita | COGS');
  let f = await indicadores();
  const rec0 = num(await f.innerText('.k-rec-usd b'));
  const cts = await opcoesTopo(f, 'contrato');
  conf(cts.length === 3, 'filtro Contrato: lista com os 3 contratos', cts);
  await f.click('[data-mf="contrato"]');
  await f.fill('#tfPop .tf-q', 'tak');
  conf(await f.locator('#tfPop .tf-it:visible').count() === 1, 'escrever filtra a lista (“tak” → Takatsugu J)');
  await f.fill('#tfPop .tf-q', '');
  await f.locator('#tfPop .tf-it', {hasText: 'Takatsugu'}).locator('input').uncheck();
  await f.click('#tfPop [data-tfa="ok"]');
  await p.waitForTimeout(300);
  const v2 = (await valorTopo(f, 'contrato')).split('|').filter(Boolean);
  const rec1 = num(await f.innerText('.k-rec-usd b'));
  conf(v2.length === 2 && /2 selecionados/.test(await f.innerText('[data-mf="contrato"]')) && rec1 < rec0, 'dois contratos marcados ao mesmo tempo: a receita fica só deles', {v2, rec0, rec1});
  await filtroTopo(f, 'contrato', '');
  conf((await valorTopo(f, 'contrato')) === '' && perto(num(await f.innerText('.k-rec-usd b')), rec0), '"Todos" volta ao total');
  // Receita | COGS
  await f.click('.tab[data-tab="receita"]');
  await f.waitForSelector('.emp-card[data-emp="recct"] .emp-svg');
  const somaSeg = async () => f.$$eval('.emp-card[data-emp="recct"] .emp-seg', l => l.reduce((a, x) => a + Number(x.dataset.v), 0));
  const sR = await somaSeg();
  await f.click('[data-recmet="cogs"]');
  await f.waitForSelector('.emp-card[data-emp="recct"] .emp-svg');
  const titC = await f.textContent('.emp-card[data-emp="recct"] h2');
  const sC = await somaSeg();
  const kC = num(await f.innerText('.k-cogs b'));
  conf(/^COGS por contrato e mês/.test(titC) && perto(sC, kC, 0.05) && !perto(sC, sR, 1), 'chave "COGS": o gráfico por contrato mostra o COGS (soma = ' + f2(kC) + ')', {titC, sC, kC, sR});
  await f.click('[data-recmet="rec"]');
  await f.waitForSelector('.emp-card[data-emp="recct"] .emp-svg');
  conf(/^Receita por contrato e mês/.test(await f.textContent('.emp-card[data-emp="recct"] h2')) && perto(await somaSeg(), sR, 0.05), 'chave "Receita": volta à receita');
  // gráficos de inventário
  await f.click('.tab[data-tab="graficos"]');
  await f.waitForSelector('[data-gfcard="inv"]');
  const bInv = await f.$$eval('[data-gfcard="inv"] .gf-b', l => l.map(g => g.getAttribute('aria-label')));
  conf(bInv.length === 2 && /inventário/.test(bInv[0]), '"Sondas com maior inventário a bordo (US$)": uma barra por sonda com contagem', bInv);
  await f.locator('[data-gfcard="inv"] .gf-b').first().hover();
  conf(/data da contagem/.test(await f.innerText('[data-gfcard="inv"] .g-tip')), 'passar o mouse mostra a data da contagem');
  await f.waitForSelector('.emp-card[data-emp="invmes"] .emp-svg');
  const nov = await f.$$eval('.emp-card[data-emp="invmes"] .emp-mes', l => l.map(g => g.getAttribute('aria-label')).filter(a => /^nov/.test(a)));
  conf(nov.length === 1 && nov[0].indexOf(f2(invEsp.o1 + invEsp.o2).replace('US$ ', '')) >= 0, '"Valor do inventário das sondas por mês": em nov/2026 o total das duas sondas (as contagens de novembro; a baixa da conclusão da dm06 é de dezembro)', nov);
  const out = await f.$$eval('.emp-card[data-emp="invmes"] .emp-mes', l => l.map(g => g.getAttribute('aria-label')).filter(a => /^out/.test(a)));
  conf(out.length === 1 && out[0].indexOf(f2(invEsp.dm2).replace('US$ ', '')) >= 0, 'em out/2026 só a sonda que já tinha contagem (28/10)', out);
  // comparar registros: inventário em cada registro
  await f.click('.bar [data-a="regAbrir"]');
  await f.waitForSelector('#dlg .reg-data');
  await f.fill('#dlg .reg-data', '2026-11-01');
  await f.click('#dlg .reg-ok');
  await f.waitForSelector('#dlg', {state: 'detached'});
  await f.click('.tab[data-tab="cmp"]');
  await f.waitForSelector('.emp-card[data-emp="cmpinv"]');
  await f.waitForTimeout(300);
  const rg = await f.$$eval('.emp-card[data-emp="cmpinv"] .emp-mes', l => l.map(g => g.getAttribute('aria-label')));
  const regInv = await f.evaluate(() => window.earlGerencial.estado.regs.map(r => (r.inv || []).length));
  conf(rg.length === 2 && rg[0].indexOf(f2(invEsp.dm2).replace('US$ ', '')) >= 0 && rg[1].indexOf('Agora') === 0 && rg[1].indexOf(f2(invEsp.dm1 + invEsp.dm2).replace('US$ ', '')) >= 0 && regInv[0] === 1, '"Inventário das sondas em cada registro": o registro de 01/11 guarda o inventário daquela data (só a sonda contada em 28/10); "Agora" tem as duas', {rg, regInv});
  conf(await f.locator('.emp-card[data-emp="cmpinv"] .emp-lin').count() >= 1, 'com as linhas de tendência por sonda');

  console.log('8. Excluir contratos com caixinhas');
  await inicio();
  await p.click('.eng2-excl-ab');
  await p.waitForSelector('.eng2-excl-chk');
  const nChk = await p.locator('.eng2-card .eng2-excl-chk').count();
  conf(nChk === 3 && await p.locator('.eng2-excl-ok[disabled]').count() === 1, '"🗑 Excluir contratos": uma caixinha à esquerda de cada contrato (os grupos abrem)', nChk);
  await p.locator('.eng2-card', {hasText: 'Takatsugu J'}).first().click();
  await p.locator('.eng2-card', {hasText: 'BP — Macaé'}).first().locator('.eng2-excl-chk input').check();
  conf(await p.locator('.eng2-card.eng2-excl-on').count() === 2 && /\(2\)/.test(await p.innerText('.eng2-excl-ok')), 'marcar pelo card ou pela caixinha: "Apagar selecionados (2)"');
  await p.click('.eng2-excl-ok');
  const dlg = p.locator('.overlay .modal').filter({hasText: 'Apagar 2 contratos'});
  await dlg.waitFor();
  conf(/Takatsugu J/.test(await dlg.innerText()) && /BP — Macaé/.test(await dlg.innerText()), 'a confirmação lista os contratos');
  await dlg.locator('textarea, input').first().fill('APAGAR');
  await dlg.locator('button.btn-r').click();
  await p.waitForTimeout(500);
  const depE = await p.evaluate(() => { const d = loadDB(); return {cts: d.contratos.filter(c => !c.archived).map(c => c.name), ap: (d.ctApagados || []).map(x => x.nome), ops: d.plannedJobs.filter(j => ['ct_demo_tk', 'ct_demo_bp'].includes(j.contratoId)).length}; });
  conf(depE.cts.length === 1 && /P&A/.test(depE.cts[0]) && depE.ap.includes('Takatsugu J') && depE.ap.includes('BP — Macaé (offshore)') && depE.ops === 0, 'os 2 contratos e as operações deles saem; fica o P&A', depE);
  conf(!(await p.locator('.eng2-excl-chk').count()) && await p.locator('.eng2-excl-ab').count() === 1, 'a página volta ao normal');

  conf(!errs.length, 'nenhum erro de JavaScript', errs.slice(0, 3));
  await browser.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
