// e34 (pedido do Hugo, 07/12/2026): a necessidade do embarque (handover) é o PIOR CENÁRIO, sem somar os dois:
//   cenário firme + backup     = Σ firme × (1 + backup)
//   cenário de contingência    = Σ por operação de max(firme, contingência), sem backup (as operações firmes com o firme,
//                                a contingência da linha no lugar do firme da mesma operação, a operação inteira em
//                                contingência com a dela)
//   consumo total (necessidade) = o maior dos dois
// Antes (e32/e33) era Σ por operação de max(firme × (1 + backup), contingência): com o firme numa operação e a
// contingência noutra, os dois cenários se somavam (exemplo do Hugo: 50 firme + 80 numa operação em contingência,
// BU 100% → 100 + 80 = 180; agora max(100, 50 + 80) = 130).
// Uso: node tests/e2e_e34.js [EARL_Engenharia.html]
const {abrir} = require('./harness');
const fs = require('fs');
const path = require('path');
const ARQ = path.resolve(process.argv[2] || path.join(__dirname, '..', 'EARL_Engenharia.html'));
let ok = 0, falhas = 0;
const conf = (c, msg, extra) => { if (c) { ok++; console.log('  ✓ ' + msg); } else { falhas++; console.log('  ✗ ' + msg + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const num = t => Number(String(t).replace(/[^\d,-]/g, '').replace(',', '.'));
function lerEml(txt) {
  const [cab, ...resto] = txt.split('\r\n\r\n');
  const corpo = resto.join('\r\n\r\n');
  const partes = {};
  for (const tipo of ['text/plain', 'text/html']) {
    const i = corpo.indexOf('Content-Type: ' + tipo);
    const ini = corpo.indexOf('\r\n\r\n', i) + 4;
    const fim = corpo.indexOf('\r\n--', ini);
    partes[tipo] = Buffer.from(corpo.slice(ini, fim).replace(/\r\n/g, ''), 'base64').toString('utf8');
  }
  return {cab, texto: partes['text/plain'], html: partes['text/html']};
}
const CT = 'ct_5900_0127108_24';
const RIG = 'hg_rig_11_norbeviii';
const FOTOS = process.env.EARL_E34_FOTOS || ''; // pasta para as fotos das telas (opcional)
const foto = async (pg, nome) => { if (FOTOS) await pg.screenshot({path: path.join(FOTOS, nome + '.png'), fullPage: false}); };

(async () => {
  const {browser, page: p, errs} = await abrir(ARQ, {w: 1440, h: 1000, hoje: '2026-11-28'});
  await p.waitForSelector('.eng2-card', {timeout: 60000});
  conf(Number((/ e(\d+) /.exec(await p.evaluate(() => EARL_VERSION)) || [])[1]) >= 34, 'versão e34 ou mais nova', await p.evaluate(() => EARL_VERSION));
  console.log('Dados (NS-32, BU 100%): X1 firme = Q1 50, Q2 50 firme + 80 contingência (linha), casing 2; X2 = operação inteira em contingência: Q1 80, casing 3');
  const P0 = await p.evaluate(({CT, RIG}) => {
    const d = loadDB();
    const ct = d.contratos.find(c => c.id === CT);
    const q1 = d.quimicos[0], q2 = d.quimicos[1];
    q1.usd = 4; q2.usd = 10;
    const c1 = d.casingEquip[0];
    c1.usd = 100;
    const ag = new Date().toISOString();
    const pe = dt => [{funcao: 'Tamponeiro', qty: 1, pessoas: pePessoas({qty: 1}, dt)}];
    const base = {loc: 'macae', clienteName: 'Petrobras', contratoLabel: ct.numero, contratoId: CT, rigId: RIG, casing: '', tipoOutro: '', durationDays: 1, wbs: '', vida: 'H123456', anchor: 'fixed', templateId: '', notes: '', equipNeeds: [], chems: [], casingNeeds: [], ppuNeeds: [], peopleNeeds: [], status: PJ_STATUS.PLAN, createdAt: ag, updatedAt: ag, log: [], contingencia: false, riscoRec: 0, risco: null};
    const Q1 = {sap: q1.sap, name: q1.nome, unit: q1.unid}, Q2 = {sap: q2.sap, name: q2.nome, unit: q2.unid}, C1 = {sap: c1.sap, name: c1.name, unit: c1.unit};
    d.plannedJobs = [
      {...base, id: 'e34X1', well: 'X1-34', tipoOp: 'LWO', date: '2026-12-10', baselineDate: '2026-12-10', salesOrder: '460100341',
        chems: [{...Q1, qty: 50}, {...Q2, qty: 50}, {...Q2, qty: 80, cont: true}], casingNeeds: [{...C1, qty: 2}], peopleNeeds: pe('2026-12-10')},
      {...base, id: 'e34X2', well: 'X2-34', tipoOp: 'LWO', date: '2026-12-20', baselineDate: '2026-12-20', salesOrder: '460100342', contingencia: true, riscoRec: 40, risco: 60,
        chems: [{...Q1, qty: 80}], casingNeeds: [{...C1, qty: 3}], peopleNeeds: pe('2026-12-20')}
    ];
    d.invSondas = (d.invSondas || []).filter(c => c.rigId !== RIG);
    d.darItems = (d.darItems || []).filter(i => i.rigId !== RIG);
    d.handovers = (d.handovers || []).filter(h => !(h.opIds || []).some(id => /^e34/.test(id)));
    d.hoMail = {...(d.hoMail || {}), nome: 'Teste e34'};
    saveDB(d);
    return {q1: q1.nome, q2: q2.nome, c1: c1.name, nomeCt: ct.name};
  }, {CT, RIG});
  await p.reload();
  await p.waitForSelector('.eng2-card');
  await p.click('.eng2-card:has-text("' + P0.nomeCt + '")');
  await p.waitForSelector('.eng2-ctbar');

  console.log('1. Prévia do embarque ("✉ Handover" → sonda → operações)');
  await p.click('.eng-ho-ab');
  await p.waitForSelector('.eng-hosel');
  const rigOpt = (await p.locator('.eng-hosel-rig option').allTextContents()).find(t => /NS-32/.test(t));
  await p.selectOption('.eng-hosel-rig', {label: rigOpt});
  await p.waitForTimeout(250);
  for (const w of ['X1-34', 'X2-34']) await p.locator('.eng-hosel-op', {hasText: w}).locator('input[type=checkbox]').check();
  await p.waitForTimeout(250);
  const celula = async (sec, prod, col) => {
    const cab = (await p.locator(sec + ' thead th').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim());
    const i = cab.findIndex(t => t.toUpperCase().indexOf(col.toUpperCase()) === 0);
    if (i < 0) return '(sem coluna ' + col + ')';
    return (await p.locator(sec + ' tbody tr', {hasText: prod}).first().locator('td').nth(i).innerText()).trim();
  };
  const linha = async (sec, prod) => {
    const o = {};
    for (const [k, col] of [['firme', 'Firme'], ['bu', 'Backup'], ['cf', 'Cenário firme + backup'], ['cc', 'Cenário de contingência'], ['tot', 'Consumo total'], ['emb', 'A embarcar']]) o[k] = await celula(sec, prod, col);
    return o;
  };
  const cab = (await p.locator('.eng-hosel-quim thead th').allTextContents()).map(t => t.replace(/\s+/g, ' ').trim());
  conf(cab.includes('Cenário firme + backup') && cab.includes('Cenário de contingência (sem backup)') && cab.includes('Consumo total (pior cenário)'), 'colunas "Cenário firme + backup", "Cenário de contingência (sem backup)" e "Consumo total (pior cenário)"', cab);
  let L1 = await linha('.eng-hosel-quim', P0.q1);
  conf(num(L1.firme) === 50 && L1.bu === '100%' && num(L1.cf) === 100 && num(L1.cc) === 130 && num(L1.tot) === 130, 'exemplo do Hugo: 50 firme + 80 numa operação em contingência → max(50 + 50, 50 + 80) = 130 (antes 100 + 80 = 180)', L1);
  conf(num(L1.emb) === 130, 'a embarcar 130 (nada a bordo)', L1.emb);
  const L2 = await linha('.eng-hosel-quim', P0.q2);
  conf(num(L2.firme) === 50 && num(L2.cf) === 100 && num(L2.cc) === 80 && num(L2.tot) === 100, 'firme e contingência na mesma operação: max(50 + 50, 80) = 100 (como na e32)', L2);
  const L3 = await linha('.eng-hosel-cas', P0.c1);
  conf(num(L3.cf) === 4 && num(L3.cc) === 5 && num(L3.tot) === 5, 'casing: 2 firme + 3 numa operação em contingência → max(4, 2 + 3) = 5 (antes 4 + 3 = 7)', L3);
  await foto(p, '1_previa');

  console.log('2. Itens do handover');
  await p.click('.eng-hosel-ok');
  await p.waitForSelector('.eng-hoid');
  await p.click('.eng-hoid-ok');
  await p.waitForSelector('.ho-modal');
  const tq = p.locator('.ho-modal .ho-tbl').first();
  const linQ1 = tq.locator('tbody tr', {hasText: P0.q1}).first();
  let tds = await linQ1.locator('td').allInnerTexts();
  conf(num(tds[4]) === 130 && num(tds[6]) === 130, 'itens: consumo total 130 e diferença a mobilizar 130', tds);
  conf(/contingência 80/.test(tds[2]) && /cenário de contingência 130/.test(tds[2]), 'itens: o selo mostra a contingência (80) e o cenário de contingência (130)', tds[2]);
  conf(num(await celula('.ho-modal .eng-hosel-quim', P0.q1, 'Consumo total')) === 130, 'a prévia no passo dos itens também 130');
  // backup 0%: o cenário de contingência continua mandando (130); backup 200%: o firme passa (150)
  await linQ1.locator('td').nth(3).locator('input').fill('0');
  await p.waitForTimeout(200);
  tds = await linQ1.locator('td').allInnerTexts();
  conf(num(tds[4]) === 130 && num(await celula('.ho-modal .eng-hosel-quim', P0.q1, 'Cenário firme + backup')) === 50, 'backup 0%: max(50, 130) = 130', tds[4]);
  await linQ1.locator('td').nth(3).locator('input').fill('200');
  await p.waitForTimeout(200);
  tds = await linQ1.locator('td').allInnerTexts();
  conf(num(tds[4]) === 150, 'backup 200%: max(50 × 3, 130) = 150', tds[4]);
  await linQ1.locator('td').nth(3).locator('input').fill('100');
  await p.waitForTimeout(200);
  await p.locator('.ho-modal button', {hasText: 'Copiar previsto'}).first().click();
  await p.waitForTimeout(200);
  const solQ1 = Number(await linQ1.locator('td').nth(7).locator('input').inputValue());
  const solQ2 = Number(await tq.locator('tbody tr', {hasText: P0.q2}).first().locator('td').nth(7).locator('input').inputValue());
  conf(solQ1 === 130 && solQ2 === 80, '"Copiar previsto → solicitado" (sem backup): Q1 50 + 80 = 130; Q2 80', [solQ1, solQ2]);
  await p.locator('.ho-modal button', {hasText: 'Aplicar sugestão — químicas'}).click();
  await p.waitForTimeout(200);
  await foto(p, '2_itens');

  console.log('3. E-mail e registro');
  await p.click('.ho-modal button:has-text("Continuar para o e-mail")');
  await p.waitForSelector('.hm-modal');
  await p.fill('.hm-novo', 'logistica@exemplo.com');
  await p.click('.hm-add button:has-text("＋ Para")');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('.hm-gerar')]);
  const m = lerEml(fs.readFileSync(await dl.path(), 'utf8'));
  if (FOTOS) fs.writeFileSync(path.join(FOTOS, '3_email.html'), m.html);
  const tabQ = (m.html.split(/Químicas \(/)[1] || '').split('</table>')[0];
  const tabTxt = tabQ.replace(/<[^>]+>/g, '|').replace(/\|+/g, '|');
  conf(/Cenário firme \+ backup/.test(tabQ) && /Cenário de contingência \(sem backup\)/.test(tabQ) && /Consumo total \(pior cenário\)/.test(tabQ), 'e-mail: as colunas dos dois cenários e do consumo total', tabTxt.slice(0, 400));
  const iQ1 = tabTxt.indexOf(P0.q1);
  conf(iQ1 >= 0 && tabTxt.slice(iQ1).split('</tr>')[0].indexOf('|50|cont. 80|50|100%|100|130|130|') >= 0 && tabTxt.slice(iQ1, iQ1 + 200).indexOf('|50|cont. 80|50|100%|100|130|130|') >= 0, 'e-mail, Q1: X1 50 · X2 cont. 80 · firme 50 · backup 100% · cenário firme 100 · cenário de contingência 130 · consumo total 130', tabTxt.slice(0, 700));
  conf(/o maior entre o cenário firme \+ backup/.test(m.html) && /cenário de contingência 130/.test(m.texto), 'e-mail explica o pior cenário; o texto simples traz o cenário de contingência', (m.texto.split('\n').find(l => /cenário de contingência/.test(l)) || '').slice(0, 300));
  const H = await p.evaluate(() => (loadDB().handovers || []).slice(-1)[0]);
  const hq = H && H.quimicos.find(q => q.produto === P0.q1);
  const hc = H && H.casing.find(q => q.produto === P0.c1);
  conf(hq && hq.necessidade === 130 && hq.cenCont === 130 && hq.contQ === 80 && hq.previsto === 50, 'handover gravado: necessidade 130, cenário de contingência 130, contingência 80, firme 50', hq);
  conf(hc && hc.necessidade === 5, 'casing gravado: necessidade 5', hc);

  conf(errs.length === 0, 'nenhum erro no console', errs.slice(0, 5));
  await browser.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
