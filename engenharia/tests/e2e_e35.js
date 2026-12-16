// e35 (pedido do Hugo, 08/12/2026): botão "💲 Receita em US$ e R$" na barra de ferramentas. Baixa uma planilha Excel com a
// receita de cada contrato, mês a mês, tudo em US$, com linhas separadas para a cobrança em US$ (itens com preço em
// dólar), a cobrança em R$ (itens com preço em reais, convertidos pelo câmbio do mês) e o ajuste AJ+/AJ−. É a receita
// esperada dos Indicadores (prevista × (1 − risco da linha) × (1 − risco da operação); realizada × (1 − risco da operação)).
// Confere: a janela (contratos, grupos, marcar), o arquivo (abas, valores contrato × mês × cobrança, fórmulas, gráfico,
// câmbio do mês sem cotação, canceladas fora, risco), o total igual ao dos Indicadores, sem compressão e sem câmbio.
// Uso: node tests/e2e_e35.js [EARL_Engenharia.html]
const {abrir} = require('./harness');
const {montar} = require('../walkthrough/demo');
const fs = require('fs');
const path = require('path');
const os = require('os');
const XLSX = require('xlsx');
const ARQ = path.resolve(process.argv[2] || path.join(__dirname, '..', 'EARL_Engenharia.html'));
let ok = 0, falhas = 0;
const conf = (c, msg, extra) => { if (c) { ok++; console.log('  ✓ ' + msg); } else { falhas++; console.log('  ✗ ' + msg + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const perto = (a, b, tol) => Math.abs((a || 0) - (b || 0)) <= (tol == null ? 0.02 : tol);
const serial = ym => (Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 1) - Date.UTC(1899, 11, 30)) / 864e5;

// lê a planilha baixada: aba principal como {contrato|cobrança|AAAA-MM: valor}, com as fórmulas
const ler = buf => {
  const wb = XLSX.read(buf, {type: 'buffer', cellFormula: true});
  const ws = wb.Sheets['Receita por mês'];
  const R = XLSX.utils.decode_range(ws['!ref']);
  const meses = {};
  for (let c = 4; c <= R.e.c; c++) {
    const h = ws[XLSX.utils.encode_cell({r: 4, c})];
    if (h && typeof h.v === 'number') meses[c] = h.v;
  }
  const val = {}, form = {}, linhas = [];
  for (let r = 5; r <= R.e.r; r++) {
    const g = k => { const x = ws[XLSX.utils.encode_cell({r, c: k})]; return x ? x.v : undefined; };
    const ct = g(2), cob = g(3);
    linhas.push({r: r + 1, a: g(0), ct, cob});
    if (!cob) continue;
    Object.entries(meses).forEach(([c, s]) => {
      const x = ws[XLSX.utils.encode_cell({r, c: +c})];
      const k = (ct || g(0) || '') + '|' + cob + '|' + s;
      val[k] = (val[k] || 0) + (x && typeof x.v === 'number' ? x.v : 0);
      if (x && x.f) form[k] = x.f;
    });
  }
  return {wb, ws, val, form, linhas, meses};
};

(async () => {
  const {browser, page, errs} = await abrir(ARQ, {w: 1440, h: 1000, hoje: '2026-11-28'});
  await page.waitForSelector('.eng-tools', {timeout: 60000});
  await montar(page);
  // dados de teste: grupo, item com preço nas duas moedas, ajuste AJ, risco de linha, cancelada
  await page.evaluate(() => {
    const d = loadDB();
    const pa = d.contratos.find(c => c.id === 'ct_demo_pa'), bp = d.contratos.find(c => c.id === 'ct_demo_bp'), tk = d.contratos.find(c => c.id === 'ct_demo_tk');
    tk.items[0].brl = 2000; // TK item 0: US$ e R$ no mesmo item
    bp.items.push({ref: 'AJ+', desc: 'Ajuste de receita (+): diferença para o valor da planilha', unit: 'US$', usd: 1, base: 'Macaé', brl: null});
    bp.items.push({ref: 'AJ−', desc: 'Ajuste de receita (−): diferença para o valor da planilha', unit: 'US$', usd: -1, base: 'Macaé', brl: null});
    const j = id => d.plannedJobs.find(x => x.id === id);
    j('dm13').ppuNeeds.push({ref: 'AJ+', desc: 'Ajuste', unit: 'US$', qty: 500});
    j('dm11').ppuCons.linhas.push({ref: 'AJ−', desc: 'Ajuste', unit: 'US$', qty: 200});
    const pr = pa.items[1];
    j('dm06').ppuNeeds.push({ref: pr.ref, desc: pr.desc, unit: pr.unit, qty: 2, cont: true, chance: 40}); // risco da linha 60%
    const canc = JSON.parse(JSON.stringify(j('dm06')));
    Object.assign(canc, {id: 'dm08', well: '7-ABL-99-RJS', status: PJ_STATUS.CANC, cancelada: {em: '2026-11-20T12:00:00.000Z', por: 'Ana Ribeiro', motivo: 'teste'}});
    d.plannedJobs.push(canc);
    d.engCards = {ordem: [], grupos: [{id: 'g_sv', nome: 'Serviços', ctIds: ['ct_demo_pa', 'ct_demo_bp']}]};
    saveDB(d);
  });
  await page.reload();
  await page.waitForSelector('.eng-tools', {timeout: 60000});
  await page.waitForTimeout(600);

  console.log('1. Botão e janela');
  conf(await page.locator('.eng-tools .eng-rx-btn').count() === 1, 'o botão "💲 Receita em US$ e R$" está na barra de ferramentas');
  conf(/Receita em US\$ e R\$/.test(await page.locator('.eng-rx-btn').innerText()), 'texto do botão', await page.locator('.eng-rx-btn').innerText());
  await page.click('.eng-rx-btn');
  await page.waitForSelector('.eng-rx');
  const linhas = await page.$$eval('.eng-rx-tab tbody tr', trs => trs.map(tr => ({tds: [...tr.querySelectorAll('td')].map(td => td.textContent.trim()), on: tr.querySelector('.eng-rx-cb').checked})));
  conf(linhas.length === 3, 'a janela lista os 3 contratos ativos (os arquivados não)', linhas.map(l => l.tds[2]));
  conf(linhas.every(l => l.on), 'todos os que têm operações vêm marcados');
  conf(linhas[0].tds[1] === '🗂 Serviços' && linhas[1].tds[1] === '🗂 Serviços' && linhas[2].tds[1] === '—', 'coluna Grupo: os do grupo primeiro, o sem grupo com "—"', linhas.map(l => l.tds[1]));
  conf(/EARL_FORECAST_RECEITA_USD_BRL_\d{4}\.\d{2}\.\d{2}_\d{2}h\d{2}\.xlsx/.test(await page.innerText('.eng-rx-arqnome')), 'nome do arquivo com a data e a hora ("h" no lugar de ":")');
  const nOpsTk = Number(linhas[2].tds[4]);
  conf(nOpsTk === 3, 'Takatsugu J: 3 operações', linhas[2].tds);
  // desmarcar e marcar de novo
  await page.locator('.eng-rx-cb').nth(2).click();
  conf(/2 de 3 contrato/.test(await page.innerText('.eng-rx .ec-foot')), 'desmarcar um contrato atualiza o rodapé', await page.innerText('.eng-rx .ec-foot'));
  await page.click('.eng-rx-todos');
  conf(/3 de 3 contrato/.test(await page.innerText('.eng-rx .ec-foot')), '"marcar todos" marca os 3');
  await page.click('.eng-rx-todos');
  conf(await page.locator('.eng-rx-ok').isDisabled(), 'sem contrato marcado o botão de baixar fica desabilitado');
  await page.click('.eng-rx-todos');
  // clicar fora não fecha (janelas só fecham pelos botões)
  await page.mouse.click(10, 990);
  conf(await page.locator('.eng-rx').count() === 1, 'clique fora da janela não fecha');

  console.log('2. Baixar a planilha');
  const dl = page.waitForEvent('download');
  await page.click('.eng-rx-ok');
  const d = await dl;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'e35-'));
  const arq = path.join(tmp, d.suggestedFilename());
  await d.saveAs(arq);
  await page.waitForSelector('.eng-rx-feito');
  conf(/✓ Baixado: EARL_FORECAST_RECEITA_USD_BRL_/.test(await page.innerText('.eng-rx-feito')), 'a janela mostra o arquivo baixado');
  const buf = fs.readFileSync(arq);
  conf(buf.slice(0, 2).toString() === 'PK', 'é um .xlsx (zip)');
  const X = ler(buf);
  conf(JSON.stringify(X.wb.SheetNames) === JSON.stringify(['Receita por mês', 'Operações', 'Resumo mensal', 'Câmbio', 'Notas']), 'abas: Receita por mês, Operações, Resumo mensal, Câmbio, Notas', X.wb.SheetNames);
  const zipTxt = buf.toString('latin1');
  conf(zipTxt.includes('xl/charts/chart3.xml') && zipTxt.includes('xl/drawings/drawing3.xml'), 'tem o gráfico (Resumo mensal)');
  conf(zipTxt.includes('xl/styles.xml'), 'tem os estilos (cores, negrito, formatos)');

  // o esperado, pelo pacote dos Indicadores (o mesmo da aba Indicadores)
  const esp = await page.evaluate(() => {
    const pac = window.engGerDados().pacote;
    const cts = {};
    pac.contratos.forEach(c => { cts[c.id] = c.nome; });
    const out = {}, tot = {v: 0}, ops = [];
    const add = (k, v) => { out[k] = (out[k] || 0) + v; };
    pac.operacoes.forEach(o => {
      const real = !!o.realizado, f = o.risco >= 100 ? 0 : 1 - (o.risco || 0) / 100;
      const data = real ? o.realizado.data : (o.fim || o.data), ym = data.slice(0, 7);
      const ls = real ? o.realizado.ppu : o.previsto.ppu;
      let u = 0, b = 0, aj = 0;
      ls.forEach(l => {
        const fl = !real && l.risco > 0 ? 1 - l.risco / 100 : 1;
        if (/^AJ/.test(l.ref)) { aj += (l.valorUsd || 0) * fl; return; }
        u += (l.qtd || 0) * (l.usd || 0) * fl;
        b += (l.qtd || 0) * (l.brl || 0) * fl / (l.cambio || 1) * (l.brl != null ? 1 : 0);
      });
      add(cts[o.contratoId] + '|Cobrança em US$|' + ym, u * f);
      add(cts[o.contratoId] + '|Cobrança em R$ (em US$)|' + ym, b * f);
      add(cts[o.contratoId] + '|Ajuste para o valor da planilha|' + ym, aj * f);
      tot.v += (real ? o.receita.usd : o.previsto.receita.usd) * f;
      ops.push({id: o.id, ym, f, real, cb: (ls.find(l => l.cambio) || {}).cambio});
    });
    return {out, tot: tot.v, ops};
  });
  const meses = Object.values(X.meses);
  conf(meses[0] === serial('2026-09') && meses[meses.length - 1] === serial('2027-02') && meses.length === 6, 'meses de set/26 a fev/27, sem buracos', meses);
  let maxDif = 0, pior = '';
  Object.entries(esp.out).forEach(([k, v]) => {
    const [ct, cob, ym] = k.split('|');
    const got = X.val[ct + '|' + cob + '|' + serial(ym)];
    if (cob.startsWith('Ajuste') && got === undefined && Math.abs(v) < 0.01) return;
    const dd = Math.abs((got || 0) - v);
    if (dd > maxDif) { maxDif = dd; pior = k + ' esperado ' + v + ' planilha ' + got; }
  });
  conf(maxDif <= 0.02, 'cada contrato × mês × cobrança igual ao do app (diferença ≤ 1 centavo)', pior);
  const ws = X.ws;
  const linTot = X.linhas.find(l => l.cob === 'Total geral');
  const R = XLSX.utils.decode_range(ws['!ref']);
  const totGeral = ws[XLSX.utils.encode_cell({r: linTot.r - 1, c: R.e.c})];
  conf(perto(totGeral.v, esp.tot), 'total geral = receita esperada dos Indicadores', [totGeral.v, esp.tot]);
  conf(/^SUM\(/.test(totGeral.f || ''), 'o total geral é fórmula', totGeral.f);

  console.log('3. Linhas, grupos e fórmulas');
  const cobs = ct => X.linhas.filter(l => l.ct === ct && l.cob && l.cob.startsWith('Cobr') || l.ct === ct && l.cob && l.cob.startsWith('Ajuste')).map(l => l.cob);
  conf(JSON.stringify(cobs('P&A — Macaé (offshore)')) === JSON.stringify(['Cobrança em US$', 'Cobrança em R$ (em US$)']), 'P&A (preços em R$): linha em US$ e linha em R$, sem ajuste', cobs('P&A — Macaé (offshore)'));
  conf(JSON.stringify(cobs('BP — Macaé (offshore)')) === JSON.stringify(['Cobrança em US$', 'Cobrança em R$ (em US$)', 'Ajuste para o valor da planilha']), 'BP (com AJ+/AJ−): linha do ajuste', cobs('BP — Macaé (offshore)'));
  const g = (ct, cob, ym) => X.val[ct + '|' + cob + '|' + serial(ym)] || 0;
  conf(perto(g('BP — Macaé (offshore)', 'Ajuste para o valor da planilha', '2026-09'), -200) && perto(g('BP — Macaé (offshore)', 'Ajuste para o valor da planilha', '2026-11'), 500), 'ajuste: −200 em set/26 (realizada) e +500 em nov/26 (prevista)');
  conf(g('P&A — Macaé (offshore)', 'Cobrança em US$', '2026-10') === 0 && g('P&A — Macaé (offshore)', 'Cobrança em R$ (em US$)', '2026-10') > 0, 'P&A: tudo na linha em R$');
  conf(g('Takatsugu J', 'Cobrança em US$', '2026-10') > 0 && g('Takatsugu J', 'Cobrança em R$ (em US$)', '2026-10') > 0, 'Takatsugu J (item com preço em US$ e em R$): as duas linhas');
  const ord = X.linhas.filter(l => l.a && !l.ct && !l.cob).map(l => l.a);
  conf(ord[0] === 'Serviços' && ord[1] === 'Sem grupo' && ord[2] === 'Todos os contratos', 'seções: o grupo dos cards, "Sem grupo" e "Todos os contratos"', ord);
  const kF = 'P&A — Macaé (offshore)|Cobrança em R$ (em US$)|' + serial('2026-10');
  conf(/^SUMIFS\('Operações'!\$O\$5:\$O\$\d+,'Operações'!\$C\$5:\$C\$\d+,\$C\d+,'Operações'!\$I\$5:\$I\$\d+,[A-Z]+\$5\)$/.test(X.form[kF] || ''), 'célula contrato × mês é SUMIFS da aba Operações', X.form[kF]);
  const gTot = X.linhas.find(l => l.cob === 'Total do grupo: cobrança em US$');
  conf(!!gTot && gTot.a === 'Serviços', 'totais do grupo (cobrança em US$, em R$, ajuste e total do grupo)');
  conf(X.linhas.some(l => l.cob === 'Parte cobrada em R$ (% da receita)'), 'linha "Parte cobrada em R$ (%)"');

  console.log('4. Operações, câmbio, risco e canceladas');
  const wo = X.wb.Sheets['Operações'];
  const rows = XLSX.utils.sheet_to_json(wo, {header: 1, range: 3});
  const cab = rows[0];
  conf(cab.join('|') === 'Grupo|Cliente|Contrato|Nº do contrato|Operação|Sonda|Poço|Data|Mês|Situação|Risco da operação|Valor cobrado em R$ (R$)|Câmbio (R$ por US$)|Cobrança em US$ (US$)|Cobrança em R$ convertida (US$)|Ajuste para o valor da planilha (US$)|Receita total (US$)', 'colunas da aba Operações', cab);
  const dados = rows.slice(1).filter(r => r[2] && r[0] !== 'Total');
  conf(dados.length === esp.ops.length && dados.length === 14, '14 operações (a cancelada não entra)', [dados.length, esp.ops.length]);
  conf(!dados.some(r => r[6] === '7-ABL-99-RJS'), 'a operação cancelada não está na planilha');
  const r07 = dados.find(r => r[6] === '7-MRL-20-RJS');
  conf(r07 && r07[10] === 1 && r07[16] === 0, 'operação com risco de 100% entra com zero', r07);
  const r05 = dados.find(r => r[6] === '7-MRL-15-RJS');
  const r06 = dados.find(r => r[6] === '7-ABL-44-RJS');
  conf(r05 && r05[10] === 0.3, 'risco da operação (30%) na coluna Risco', r05 && r05[10]);
  conf(r06 && r06[12] === 5.31 && perto(r06[14], r06[11] / 5.31), 'dez/26 sem câmbio: vale o de nov/26 (5,31); R$ ÷ câmbio', r06 && r06.slice(11, 15));
  const f15 = wo['O' + (rows.findIndex(r => r[6] === '7-ABL-44-RJS') + 4)];
  conf(f15 && /^IF\(N\(M\d+\)=0,0,L\d+\/M\d+\)$/.test(f15.f || ''), 'a conversão do R$ é fórmula (R$ ÷ câmbio da aba Câmbio)', f15 && f15.f);
  const realiz = dados.filter(r => /Realizada|Concluída/.test(r[9])).length;
  conf(realiz === 6, '6 realizadas (consumo lançado) e o resto previstas', realiz);
  const wc = XLSX.utils.sheet_to_json(X.wb.Sheets['Câmbio'], {header: 1, range: 3});
  const dez = wc.find(r => r[0] === serial('2026-12'));
  conf(dez && dez[1] === 5.31 && /nov\/26/.test(dez[2]), 'aba Câmbio: dez/26 com 5,31 e a origem (vale o de nov/26)', dez);
  const notas = XLSX.utils.sheet_to_json(X.wb.Sheets['Notas'], {header: 1}).map(r => r[0]).join(' ');
  conf(/receita esperada/.test(notas) && /AJ\+/.test(notas) && /Câmbio/.test(notas), 'aba Notas explica a conta');
  const wr = XLSX.utils.sheet_to_json(X.wb.Sheets['Resumo mensal'], {header: 1, range: 3});
  const tRes = wr.find(r => r[0] === 'Total');
  conf(tRes && perto(tRes[4], esp.tot), 'Resumo mensal: total = receita esperada', tRes && tRes[4]);

  console.log('5. Sem compressão e sem câmbio');
  await page.click('.eng-rx .ec-foot .btn-o');
  conf(await page.locator('.eng-rx').count() === 0, '"Fechar" fecha a janela');
  const semComp = await page.evaluate(async () => {
    window.EARL_XLSX_SEM_COMPRESSAO = true;
    const ids = engGerDados().pacote.contratos.map(c => c.id);
    const r = await window.engRxGerar(ids);
    window.EARL_XLSX_SEM_COMPRESSAO = false;
    return {b: Array.from(r.bytes), total: r.total, totalApp: r.totalApp};
  });
  const X2 = ler(Buffer.from(semComp.b));
  const t2 = X2.ws[XLSX.utils.encode_cell({r: X2.linhas.find(l => l.cob === 'Total geral').r - 1, c: XLSX.utils.decode_range(X2.ws['!ref']).e.c})];
  conf(perto(t2.v, esp.tot) && perto(semComp.total, semComp.totalApp), 'o arquivo sem compressão abre igual (mesmo total)', [t2.v, semComp.total, semComp.totalApp]);
  await page.evaluate(() => { const d = loadDB(); d.cambio = []; saveDB(d); });
  await page.reload();
  await page.waitForSelector('.eng-tools', {timeout: 60000});
  await page.click('.eng-rx-btn');
  await page.waitForSelector('.eng-rx');
  conf(await page.locator('.eng-rx-semcb').count() === 1, 'sem câmbio lançado: a janela avisa que o R$ não entra em US$');
  const dl2 = page.waitForEvent('download');
  await page.click('.eng-rx-ok');
  const X3 = ler(fs.readFileSync(await (await dl2).path()));
  const paR = Object.entries(X3.val).filter(([k]) => k.startsWith('P&A — Macaé (offshore)|Cobrança em R$')).reduce((s, [, v]) => s + v, 0);
  const esp3 = await page.evaluate(() => engGerDados().pacote.operacoes.reduce((s, o) => s + (o.risco >= 100 ? 0 : 1 - (o.risco || 0) / 100) * (o.realizado ? o.receita.usd : o.previsto.receita.usd), 0));
  const t3 = X3.ws[XLSX.utils.encode_cell({r: X3.linhas.find(l => l.cob === 'Total geral').r - 1, c: XLSX.utils.decode_range(X3.ws['!ref']).e.c})];
  conf(paR === 0 && perto(t3.v, esp3), 'sem câmbio: a linha em R$ fica zero e o total continua igual ao dos Indicadores', [paR, t3.v, esp3]);

  conf(!errs.length, 'nenhum erro no app', errs);
  await browser.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)');
  process.exitCode = falhas ? 1 : 0;
})();
