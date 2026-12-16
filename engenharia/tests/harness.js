// Abre o EARL_Engenharia.html direto do disco (file://), sem internet, como o usuário abre.
// opções: w, h (tamanho da janela) e hoje ('AAAA-MM-DD': fixa o relógio do navegador nesse dia).
const {chromium} = require('playwright');
const path = require('path');
// aba: aba inicial da página inicial (e16): 'cts' = Contratos (padrão dos testes), 'ind' = Indicadores, '' = a do app.
async function abrir(arquivo, {w = 1440, h = 900, hoje, aba = 'cts'} = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({viewport: {width: w, height: h}, acceptDownloads: true});
  if (aba) await ctx.addInitScript(a => { window.EARL_ABA_INICIAL = a; }, aba);
  await ctx.route(/^https?:\/\//, r => r.abort()); // prova que não depende de internet
  const page = await ctx.newPage();
  if (hoje) await page.clock.setFixedTime(new Date(hoje + 'T12:00:00'));
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  // O relógio fixo do Playwright tenta rodar um script na pré-visualização do e-mail, que é um iframe
  // isolado (sandbox, sem scripts) de propósito; esse bloqueio não é erro do app.
  page.on('console', m => { if (m.type() === 'error' && !/about:srcdoc.*sandboxed/.test(m.text())) errs.push('console: ' + m.text()); });
  await page.goto('file://' + path.resolve(arquivo));
  return {browser, ctx, page, errs};
}
// e19: "⬇ Exportar dados" pergunta quais contratos exportar quando há mais de um ativo (vêm todos marcados): confirma.
// e20: sai um .json por contrato. Com `nomes` (texto do nome de cada contrato), deixa marcados só esses.
async function exportarDados(p, sel = '.eng-tools .eng-exportar', nomes) {
  await p.click(sel);
  const ok = p.locator('.eng-expsel-ok');
  try { await ok.waitFor({state: 'visible', timeout: 1500}); } catch (e) { return false; }
  if (nomes && nomes.length) {
    if (await p.isChecked('.eng-expsel-todos')) await p.click('.eng-expsel-todos');
    for (const n of nomes) await p.locator('.eng-expsel-tab tbody tr', {hasText: n}).first().locator('.eng-expsel-cb').check();
  }
  await ok.click();
  return true;
}
// e20: espera `n` downloads (um .json por contrato) e grava todos em `dir`; devolve os caminhos.
async function baixarVarios(p, acao, n, dir) {
  const l = [];
  const h = d => l.push(d);
  p.on('download', h);
  await acao();
  for (let i = 0; i < 200 && l.length < n; i++) await p.waitForTimeout(100);
  await p.waitForTimeout(600); // nenhum a mais
  p.off('download', h);
  const out = [];
  for (const x of l) { const f = path.join(dir, x.suggestedFilename()); await x.saveAs(f); out.push(f); }
  return out;
}
// e29/g28: filtros de lista com busca e caixinhas.
// Forecast (barra do contrato: Sonda, Tipo, Status, Contrato, Base, Cliente): o MultiSel do EARL.
function msel(p, rotulo) { return p.locator('.toolbar .msel', {has: p.locator('.msel-b', {hasText: rotulo})}).first(); }
async function mselAbrir(p, rotulo) { const m = msel(p, rotulo); if (!(await m.locator('.msel-p').count())) await m.locator('.msel-b').click(); return m; }
async function mselFechar(m) { if (await m.locator('.msel-p').count()) await m.locator('.msel-f .btn-r').click(); }
// marca só as opções com estes textos (exatos); [] = todos
async function mselEscolher(p, rotulo, textos) {
  const m = await mselAbrir(p, rotulo);
  await m.locator('.msel-f .btn-o').click(); // Limpar
  for (const t of textos || []) await m.locator('.msel-l label', {has: p.locator('span', {hasText: new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')})}).first().locator('input').check();
  await mselFechar(m);
}
async function mselOpcoes(p, rotulo) { const m = await mselAbrir(p, rotulo); const l = await m.locator('.msel-l label span').allTextContents(); await mselFechar(m); return l; }
async function mselValor(p, rotulo) { const m = await mselAbrir(p, rotulo); const l = await m.locator('.msel-l label.on span').allTextContents(); await mselFechar(m); return l; }
// Gerencial (Cliente, Contrato, Região, Tipo de contrato): botão [data-mf] e o painel #tfPop. v = valor (id do contrato)
// ou o texto; '' = todos.
async function filtroTopo(f, k, v) {
  await f.click('[data-mf="' + k + '"]');
  await f.waitForSelector('#tfPop');
  if (v === '' || v == null) { await f.click('#tfPop [data-tfa="limpar"]'); }
  else {
    let it = f.locator('#tfPop .tf-it[data-v="' + String(v).replace(/"/g, '\\"') + '"]');
    if (!(await it.count())) it = f.locator('#tfPop .tf-it', {has: f.locator('.tf-v', {hasText: new RegExp('^' + String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')})});
    await it.first().locator('.tf-so').click();
  }
  await f.waitForTimeout(250);
}
async function valorTopo(f, k) { return (await f.getAttribute('[data-mf="' + k + '"]', 'data-val')) || ''; }
async function opcoesTopo(f, k) {
  await f.click('[data-mf="' + k + '"]');
  await f.waitForSelector('#tfPop');
  const l = await f.$$eval('#tfPop .tf-it', is => is.map(i => ({v: i.dataset.v, t: i.querySelector('.tf-v').textContent})));
  await f.click('#tfPop [data-tfa="cancelar"]');
  return l;
}
// e36: concluir a operação passa pela etapa "📤 Encaminhar Baixa para OTC" (o e-mail para a OTC conclui)
const passarOtc = async (p, email) => {
  await p.waitForSelector('.eng-otc');
  if (!(await p.locator('.eng-otc-to:checked').count())) { await p.fill('.eng-otc-novo', email || 'otc@teste.com'); await p.click('.eng-otc-addto'); }
  await p.click('.eng-otc-ok');
  await p.waitForSelector('.eng-otc', {state: 'detached'});
};

module.exports = {passarOtc, abrir, exportarDados, baixarVarios, msel, mselEscolher, mselOpcoes, mselValor, filtroTopo, valorTopo, opcoesTopo};
