// e34 (correção pedida pelo Hugo, 07/12/2026): a necessidade do embarque (handover) cobre o PIOR CENÁRIO com a menor
// quantidade. Por produto, com as operações do handover em ordem de data:
//   pior cenário da operação  R = max(firme × (1 + backup), contingência)   (contingência sem backup)
//   consumo da operação       C = o firme; sem firme (operação inteira ou linha só em contingência) = a contingência
//   necessidade               = max sobre as operações de (C das anteriores + R da operação)
// ou seja, o que sobra de uma operação (o backup) é o estoque da próxima. Exemplos (BU 100%): 50 firme + 80 cont. na
// mesma operação → 100; 50 firme e depois 80 numa operação em contingência → max(100, 50 + 80) = 130 (antes 180);
// duas operações com 50 firme → max(100, 50 + 100) = 150 (antes 200).
// Uso: node tests/e2e_e34.js [EARL_Engenharia.html]
const {abrir} = require('./harness');
const fs = require('fs');
const path = require('path');
const ARQ = path.resolve(process.argv[2] || path.join(__dirname, '..', 'EARL_Engenharia.html'));
let ok = 0, falhas = 0;
const conf = (c, msg, extra) => { if (c) { ok++; console.log('  ✓ ' + msg); } else { falhas++; console.log('  ✗ ' + msg + (extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 900) : '')); } };
const num = t => Number(String(t).split('\n')[0].replace(/[^\d,-]/g, '').replace(',', '.'));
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
  console.log('Dados (NS-32, BU 100%): X1 (10/12) firme: Q1 50, Q2 50 firme + 80 contingência (linha), Q3 50, casing 2; X2 (20/12) inteira em contingência: Q1 80, Q4 80, casing 3; X3 (25/12) firme: Q3 50, Q4 50');
  const P0 = await p.evaluate(({CT, RIG}) => {
    const d = loadDB();
    const ct = d.contratos.find(c => c.id === CT);
    const [q1, q2, q3, q4] = d.quimicos;
    q1.usd = 4; q2.usd = 10; q3.usd = 1; q4.usd = 2;
    const c1 = d.casingEquip[0];
    c1.usd = 100;
    const ag = new Date().toISOString();
    const pe = dt => [{funcao: 'Tamponeiro', qty: 1, pessoas: pePessoas({qty: 1}, dt)}];
    const base = {loc: 'macae', clienteName: 'Petrobras', contratoLabel: ct.numero, contratoId: CT, rigId: RIG, casing: '', tipoOutro: '', durationDays: 1, wbs: '', vida: 'H123456', anchor: 'fixed', templateId: '', notes: '', equipNeeds: [], chems: [], casingNeeds: [], ppuNeeds: [], peopleNeeds: [], status: PJ_STATUS.PLAN, createdAt: ag, updatedAt: ag, log: [], contingencia: false, riscoRec: 0, risco: null};
    const Q = q => ({sap: q.sap, name: q.nome, unit: q.unid});
    const C1 = {sap: c1.sap, name: c1.name, unit: c1.unit};
    d.plannedJobs = [
      {...base, id: 'e34X1', well: 'X1-34', tipoOp: 'LWO', date: '2026-12-10', baselineDate: '2026-12-10', salesOrder: '460100341', soConsig: '460100341',
        chems: [{...Q(q1), qty: 50}, {...Q(q2), qty: 50}, {...Q(q2), qty: 80, cont: true}, {...Q(q3), qty: 50}], casingNeeds: [{...C1, qty: 2}], peopleNeeds: pe('2026-12-10')},
      {...base, id: 'e34X2', well: 'X2-34', tipoOp: 'LWO', date: '2026-12-20', baselineDate: '2026-12-20', salesOrder: '460100342', soConsig: '460100342', contingencia: true, riscoRec: 40, risco: 60,
        chems: [{...Q(q1), qty: 80}, {...Q(q4), qty: 80}], casingNeeds: [{...C1, qty: 3}], peopleNeeds: pe('2026-12-20')},
      {...base, id: 'e34X3', well: 'X3-34', tipoOp: 'LWO', date: '2026-12-25', baselineDate: '2026-12-25', salesOrder: '460100343', soConsig: '460100343',
        chems: [{...Q(q3), qty: 50}, {...Q(q4), qty: 50}], peopleNeeds: pe('2026-12-25')}
    ];
    d.invSondas = (d.invSondas || []).filter(c => c.rigId !== RIG);
    d.darItems = (d.darItems || []).filter(i => i.rigId !== RIG);
    d.handovers = (d.handovers || []).filter(h => !(h.opIds || []).some(id => /^e34/.test(id)));
    d.hoMail = {...(d.hoMail || {}), nome: 'Teste e34'};
    saveDB(d);
    return {q1: q1.nome, q2: q2.nome, q3: q3.nome, q4: q4.nome, c1: c1.name, nomeCt: ct.name};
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
  // marcadas fora de ordem: a conta segue a ordem das datas
  for (const w of ['X3-34', 'X1-34', 'X2-34']) await p.locator('.eng-hosel-op', {hasText: w}).locator('input[type=checkbox]').check();
  await p.waitForTimeout(250);
  const celula = async (sec, prod, col) => {
    const cab = (await p.locator(sec + ' thead th').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim());
    const i = cab.findIndex(t => t.toUpperCase().indexOf(col.toUpperCase()) === 0);
    if (i < 0) return '(sem coluna ' + col + ')';
    return (await p.locator(sec + ' tbody tr', {hasText: prod}).first().locator('td').nth(i).innerText()).trim();
  };
  const linha = async (sec, prod) => {
    const o = {};
    for (const [k, col] of [['cons', 'Consumo previsto'], ['bu', 'Backup'], ['tot', 'Consumo total'], ['emb', 'A embarcar']]) o[k] = await celula(sec, prod, col);
    o.calc = ((await p.locator(sec + ' tbody tr', {hasText: prod}).first().locator('.eng-hosel-calc').allTextContents())[0] || '').trim();
    return o;
  };
  const cab = (await p.locator('.eng-hosel-quim thead th').allTextContents()).map(t => t.replace(/\s+/g, ' ').trim());
  conf(cab.includes('Consumo previsto') && cab.includes('Consumo total (pior cenário)') && !cab.some(t => /Cenário firme|Cenário de contingência/.test(t)), 'colunas "Consumo previsto" e "Consumo total (pior cenário)" (sem as colunas dos dois cenários)', cab);
  const L1 = await linha('.eng-hosel-quim', P0.q1);
  conf(num(L1.cons) === 130 && L1.bu === '100%' && num(L1.tot) === 130, 'exemplo do Hugo: 50 firme e depois 80 numa operação em contingência → max(100, 50 + 80) = 130 (antes 180)', L1);
  conf(/^50 consumido nas operações anteriores \+ contingência 80 \(sem backup\) na operação 20\/12\/2026 X2-34 \(contingência\) → 130$/.test(L1.calc), 'Q1: "como foi calculado" mostra os 50 consumidos antes + a contingência 80 → 130', L1.calc);
  conf(num(L1.emb) === 130, 'a embarcar 130 (nada a bordo)', L1.emb);
  const L2 = await linha('.eng-hosel-quim', P0.q2);
  conf(num(L2.cons) === 50 && num(L2.tot) === 100 && /^firme 50 \+ backup 100% = 100, que cobre a contingência 80 na operação 10\/12\/2026 X1-34$/.test(L2.calc), 'firme e contingência na mesma operação: consumo previsto = o firme (50); embarque = max(50 + 50, 80) = 100', L2);
  const L3 = await linha('.eng-hosel-quim', P0.q3);
  conf(num(L3.cons) === 100 && num(L3.tot) === 150 && /^50 consumido nas operações anteriores \+ firme 50 \+ backup 100% = 100 na operação 25\/12\/2026 X3-34 → 150$/.test(L3.calc), 'duas operações firmes (50 + 50): o backup da 1ª é o estoque da 2ª → max(100, 50 + 100) = 150 (antes 200)', L3);
  const L4 = await linha('.eng-hosel-quim', P0.q4);
  conf(num(L4.cons) === 130 && num(L4.tot) === 180, 'operação em contingência (80) antes de uma firme (50): no pior cenário a contingência acontece e consome 80 → 80 + 100 = 180', L4);
  const L5 = await linha('.eng-hosel-cas', P0.c1);
  conf(num(L5.cons) === 5 && num(L5.tot) === 5, 'casing: 2 firme e depois 3 numa operação em contingência → max(4, 2 + 3) = 5', L5);
  await foto(p, '1_previa');

  console.log('2. Itens do handover');
  await p.click('.eng-hosel-ok');
  await p.waitForSelector('.eng-hoid');
  await p.click('.eng-hoid-ok');
  await p.waitForSelector('.ho-modal');
  const tq = p.locator('.ho-modal .ho-tbl').first();
  const linQ1 = tq.locator('tbody tr', {hasText: P0.q1}).first();
  const cabI = (await tq.locator('thead th').allTextContents()).map(t => t.replace(/\s+/g, ' ').trim());
  conf(cabI[2] === 'Consumo previsto', 'itens: a coluna "Consumo previsto" (antes "Necessidade da operação")', cabI);
  let tds = await linQ1.locator('td').allInnerTexts();
  conf(num(tds[2]) === 130 && num(tds[4]) === 130 && num(tds[6]) === 130, 'itens: consumo previsto 130, consumo total 130 e diferença a mobilizar 130', tds);
  const titQ1 = await linQ1.locator('.eng-cen-tag').getAttribute('title');
  conf(/firme 50 · contingência 80/.test(tds[2]) && /Aqui: 50 consumido nas operações anteriores \+ contingência 80/.test(titQ1 || ''), 'itens: o selo mostra o firme e a contingência; o título, como o consumo total foi calculado', [tds[2], titQ1]);
  const tdsQ3 = await tq.locator('tbody tr', {hasText: P0.q3}).first().locator('td').allInnerTexts();
  conf(num(tdsQ3[2]) === 100 && num(tdsQ3[4]) === 150, 'itens, Q3 (duas firmes): consumo previsto 100, consumo total 150', tdsQ3);
  conf(num(await celula('.ho-modal .eng-hosel-quim', P0.q1, 'Consumo total')) === 130, 'a prévia no passo dos itens também 130');
  // backup 0%: a operação em contingência manda (50 + 80 = 130); backup 200%: o firme da 1ª passa (150)
  await linQ1.locator('td').nth(3).locator('input').fill('0');
  await p.waitForTimeout(200);
  tds = await linQ1.locator('td').allInnerTexts();
  conf(num(tds[4]) === 130, 'backup 0%: max(50, 50 + 80) = 130', tds[4]);
  await linQ1.locator('td').nth(3).locator('input').fill('200');
  await p.waitForTimeout(200);
  tds = await linQ1.locator('td').allInnerTexts();
  conf(num(tds[4]) === 150, 'backup 200%: max(50 × 3, 50 + 80) = 150', tds[4]);
  await linQ1.locator('td').nth(3).locator('input').fill('100');
  await p.waitForTimeout(200);
  await p.locator('.ho-modal button', {hasText: 'Copiar previsto'}).first().click();
  await p.waitForTimeout(200);
  const sol = async prod => Number(await tq.locator('tbody tr', {hasText: prod}).first().locator('td').nth(7).locator('input').inputValue());
  const sols = [await sol(P0.q1), await sol(P0.q2), await sol(P0.q3), await sol(P0.q4)];
  conf(sols.join() === '130,80,100,130', '"Copiar previsto → solicitado" (a mesma conta sem backup): Q1 130, Q2 max(50, 80) = 80, Q3 50 + 50 = 100, Q4 80 + 50 = 130', sols);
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
  conf(/Consumo previsto/.test(tabQ) && /Consumo total \(pior cenário\)/.test(tabQ) && /Como foi calculado/.test(tabQ) && !/Cenário firme/.test(tabQ), 'e-mail: as colunas "Consumo previsto", "Consumo total (pior cenário)" e "Como foi calculado"', tabTxt.slice(0, 500));
  const iQ1 = tabTxt.indexOf(P0.q1);
  const segQ1 = iQ1 >= 0 ? tabTxt.slice(iQ1, iQ1 + 400) : '';
  conf(segQ1.indexOf('|50|cont. 80|–|130|100%|130|50 consumido nas operações anteriores + contingência 80 (sem backup)') >= 0, 'e-mail, Q1: X1 50 · X2 cont. 80 · X3 – · consumo previsto 130 · backup 100% · consumo total 130 · como foi calculado', segQ1);
  const iQ3 = tabTxt.indexOf(P0.q3);
  conf(iQ3 >= 0 && tabTxt.slice(iQ3, iQ3 + 300).indexOf('|50|–|50|100|100%|150|') >= 0, 'e-mail, Q3: 50 · – · 50 · consumo previsto 100 · consumo total 150', tabTxt.slice(iQ3, iQ3 + 300));
  conf(/o que sobra de uma operação \(o backup\) é o estoque da próxima/.test(m.html) && /como foi calculado: 50 consumido nas operações anteriores \+ firme 50/.test(m.texto), 'e-mail explica a conta; o texto simples traz "como foi calculado"', (m.texto.split('\n').find(l => /como foi calculado/.test(l)) || '').slice(0, 300));
  const H = await p.evaluate(() => (loadDB().handovers || []).slice(-1)[0]);
  const hq = H && H.quimicos.find(q => q.produto === P0.q1);
  const hq3 = H && H.quimicos.find(q => q.produto === P0.q3);
  const hc = H && H.casing.find(q => q.produto === P0.c1);
  conf(hq && hq.necessidade === 130 && hq.consumo === 130 && /contingência 80/.test(hq.calc || '') && hq.contQ === 80 && hq.previsto === 50, 'handover gravado: necessidade 130, consumo previsto 130, como foi calculado, contingência 80, firme 50', hq);
  conf(hq3 && hq3.necessidade === 150 && hq3.consumo === 100, 'handover gravado, Q3: necessidade 150, consumo previsto 100', hq3);
  conf(hc && hc.necessidade === 5, 'casing gravado: necessidade 5', hc);

  conf(errs.length === 0, 'nenhum erro no console', errs.slice(0, 5));
  await browser.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
