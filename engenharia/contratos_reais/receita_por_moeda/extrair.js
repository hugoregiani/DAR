// Receita por contrato e mês separada pela moeda da cobrança (08/12/2026, pedido do Hugo) — passo 1 de 2.
// Carrega os .json exportados do EARL Forecast no app ("⬆ Importar dados", com o câmbio do arquivo) e tira,
// por operação e item PPU, a receita esperada em US$ (a mesma dos Indicadores) separada em: parte com preço
// em US$, parte com preço em R$ (convertida pelo câmbio do mês) e ajustes (itens AJ+/AJ−).
// Uso (na pasta engenharia): node contratos_reais/receita_por_moeda/extrair.js EARL_Engenharia.html <pasta de saída> <arquivo1.json> [arquivo2.json …]
// Gera <pasta de saída>/dados.json (dados reais: não vai para o repositório). Passo 2: montar_xlsx.py.
const path = require('path'), fs = require('fs');
const {abrir} = require(path.join(__dirname, '../../tests/harness.js'));
const [HTML, OUT, ...ARQS] = process.argv.slice(2);
(async () => {
  const grupos = ARQS.map(a => { const j = JSON.parse(fs.readFileSync(a, 'utf8')); return {arq: path.basename(a), grupo: (j.grupo || {}).nome || '', geradoEm: j.geradoEm || '', contratos: j.contratos.map(c => c.nome)}; });
  const {browser, page, errs} = await abrir(HTML);
  await page.waitForSelector('.eng-tools');
  await page.setInputFiles('.eng-tools input[type=file]', ARQS);
  await page.waitForSelector('.ec-imp-dados');
  const dialogo = await page.innerText('.ec-imp-dados');
  if (await page.locator('.ec-imp-cambio-arq').count()) await page.check('.ec-imp-cambio-arq');
  await page.click('.ec-importar');
  const subst = page.locator('button', {hasText: 'Substituir e importar'});
  if (await subst.count()) await subst.click();
  await page.waitForTimeout(1000);
  await page.reload();
  await page.waitForSelector('.eng-tools');
  await page.waitForFunction(() => typeof window.engGerDados === 'function', null, {timeout: 30000});
  const r = await page.evaluate(nomes => {
    const pac = window.engGerDados().pacote; const db0 = loadDB();
    const cts = pac.contratos.filter(c => nomes.includes(c.nome));
    const ids = new Set(cts.map(c => c.id));
    const isAJ = ref => /^AJ\s*[+\-−]/i.test(String(ref || '').trim());
    const ops = pac.operacoes.filter(o => ids.has(o.contratoId)).map(o => {
      const real = !!o.realizado;
      const f = o.risco >= 100 ? 0 : 1 - (o.risco || 0) / 100;
      const ls = real ? (o.realizado.ppu || []) : ((o.previsto || {}).ppu || []);
      let usd = 0, brl = 0, aj = 0, brlOrig = 0, soma = 0, cambio = null;
      ls.forEach(l => {
        const fl = !real && l.risco > 0 ? Math.max(0, 1 - Math.min(100, l.risco) / 100) : 1;
        const vU = (l.valorUsd || 0) * fl;
        const pU = (l.qtd || 0) * (l.usd || 0) * fl;
        soma += vU;
        if (isAJ(l.ref)) { aj += vU; return; }
        usd += pU; brl += vU - pU; brlOrig += (l.valorBrl || 0) * fl; if (l.cambio) cambio = l.cambio;
      });
      const tot = real ? (o.receita || {}).usd || 0 : (((o.previsto || {}).receita) || {}).usd || 0;
      const jb = (db0.plannedJobs || []).find(x => x.id === o.id) || {};
      return {ct: o.contratoId, id: o.id, titulo: jb.titulo || '', sonda: o.sonda, poco: o.poco, tipoOp: o.tipo, cambio, concluida: !!jb.concluida, contingencia: !!o.contingencia, tipo: real ? 'real' : 'prev', data: real ? o.realizado.data : (o.fim || o.data), status: o.status, risco: o.risco, f,
        usd: usd * f, brl: brl * f, aj: aj * f, brlOrig: brlOrig * f, tot: tot * f, difLinhas: soma - tot};
    });
    return {versao: pac.versao, cambio: pac.cambio || null, contratos: cts.map(c => ({id: c.id, nome: c.nome, cliente: c.cliente, numero: c.numero, tipo: c.tipo})), ops,
      chavesPac: Object.keys(pac)};
  }, grupos.flatMap(g => g.contratos));
  const cb = await page.evaluate(() => { try { return JSON.parse(JSON.stringify(loadDB().cambio || null)); } catch (e) { return String(e); } });
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'dados.json'), JSON.stringify({grupos, dialogo, cambioDb: cb, ...r, errs}, null, 1));
  console.log('contratos', r.contratos.length, 'ops', r.ops.length, 'erros', errs.length, 'chaves', r.chavesPac.join(','));
  const maxDif = Math.max(...r.ops.map(o => Math.abs(o.difLinhas)));
  console.log('maior dif linhas×total', maxDif);
})();
