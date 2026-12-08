/* Remonta as operações de UM contrato a partir da aba "Forecast" (layout por colunas, como a do P&A) de uma planilha,
   em cima do .json que a pessoa exportou do app ("⬇ Exportar dados"), e devolve um .json no mesmo formato, para ela
   importar no lugar ("⬆ Importar dados": o contrato de mesmo nome é substituído, com as operações).

   Pedido do Hugo (08/12/2026): "revise o arquivo, monte as operações no app e retorne o arquivo .json para que eu
   substitua o contrato do P&A". Diferente do gerar_html.js, não precisa da aba "Banco de dados contratos": os preços,
   os reajustes e o câmbio vêm do próprio .json exportado (o contrato como está no app).

   Uso (na pasta engenharia):
     node contratos_reais/remontar_do_json.js EARL_Engenharia.html <planilha.xlsx> <exportado.json> <pasta de saída> [--cambio-planilha] [--hoje AAAA-MM-DD]

   O que faz:
   1. lê a aba Forecast (a mesma leitura do leitor_planilhas.js: rótulos na coluna F, uma operação por coluna a partir
      da G, itens PPU, químicos, casing e "Time embarque");
   2. casa cada coluna com a operação que já está no app (mesma sonda e poço, data e itens parecidos): a operação casada
      fica com o id, o título, a VIDA, os equipamentos, o histórico e o "concluída por" do app; as outras entram com id
      novo; as do app que não estão mais na planilha saem;
   3. monta as operações numa página do app (tipo, duração e pessoal pelas funções do app), como o gerar_html.js:
      concluídas com o consumo lançado; a diferença para a RECEITA FINAL vira o item "AJ+"/"AJ−" (US$ 1);
   4. abre o app com os dados do .json exportado (o arquivo da pessoa como está), importa o montado pelo
      "⬆ Importar dados", confere receita e COGS de cada operação pelo pacote dos Indicadores e exporta pelo
      "⬇ Exportar dados": esse é o arquivo que vai para a pessoa.

   Câmbio: por padrão o câmbio do app NÃO muda (no arquivo do Hugo, meses lançados à mão e vindos de outros contratos).
   Concluídas ficam exatamente com a RECEITA FINAL da planilha (o ajuste é calculado com o câmbio do app); previstas
   seguem o preço do contrato e o câmbio do app (a diferença para a planilha é só de câmbio, mostrada no relatório).
   Com --cambio-planilha, o .json leva o câmbio que a planilha usou em cada mês e tudo bate com a planilha, mas ao
   importar a pessoa precisa marcar "Usar o câmbio do arquivo" (muda também os outros contratos com preço em R$).

   Saída: o .json (nome do "⬇ Exportar dados"), relatorio.json e resumo.txt. Planilha e .json têm dados reais de
   contrato: não vão para o repositório. */
const {abrir, exportarDados} = require('../tests/harness');
const fs = require('fs');
const path = require('path');

const ARGS = process.argv.slice(2);
const opt = (k, def) => { const i = ARGS.indexOf(k); if (i < 0) return def; const v = ARGS[i + 1]; ARGS.splice(i, 2); return v; };
const flag = k => { const i = ARGS.indexOf(k); if (i < 0) return false; ARGS.splice(i, 1); return true; };
const MODO = flag('--cambio-planilha') ? 'planilha' : 'app';
const HOJE = opt('--hoje', new Date().toISOString().slice(0, 10));
const [HTML, XLSX_ARQ, JSON_ARQ, OUT] = ARGS;
if (!OUT) { console.error('uso: node remontar_do_json.js <EARL_Engenharia.html> <planilha.xlsx> <exportado.json> <pasta de saída> [--cambio-planilha] [--hoje AAAA-MM-DD]'); process.exit(2); }
const LEITOR = fs.readFileSync(path.join(__dirname, 'leitor_planilhas.js'), 'utf8');

/* ---------- 1. lê a aba Forecast (roda na página: usa o SheetJS do app) ---------- */
function lerForecast(b64) {
  const wb = XLSX.read(b64, {type: 'base64'});
  const nome = wb.SheetNames.find(x => /forecast/i.test(x));
  if (!nome) throw new Error('aba "Forecast" não encontrada');
  const F = XLSX.utils.sheet_to_json(wb.Sheets[nome], {header: 1, raw: true, defval: null});
  const txt = v => v == null ? '' : String(v).replace(/\s+/g, ' ').trim();
  const semAc = s => txt(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const num = v => typeof v === 'number' ? v : (txt(v) && isFinite(Number(txt(v).replace(',', '.'))) ? Number(txt(v).replace(',', '.')) : 0);
  const rot = r => semAc(r && r[5]);
  const ROT = {resp: 'responsavel', status: 'status', sonda: 'sonda', poco: 'poco', campo: 'campo', desc: 'operacao/descricao', fase: 'fase do poco', tipo: 'tipo operacao', risco: 'risco', cont: 'contingencia', data: 'data da operacao', so: 'so', wbs: 'wbs', tipoRec: 'tipo receita', rf: 'receita final', cf: 'cogs final', tq: 'total cogs quimicos', tce: 'total cogs ce'};
  const L = {};
  Object.keys(ROT).forEach(k => { L[k] = F.findIndex(r => rot(r) === ROT[k]); });
  ['status', 'sonda', 'desc', 'data', 'rf'].forEach(k => { if (L[k] < 0) throw new Error('Forecast: linha "' + ROT[k] + '" não encontrada na coluna F'); });
  const dataISO = v => {
    if (typeof v === 'number' && v > 20000 && v < 80000) { const d = XLSX.SSF.parse_date_code(v); return d.y + '-' + String(d.m).padStart(2, '0') + '-' + String(d.d).padStart(2, '0'); }
    const s = txt(v); let m;
    if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return m[1] + '-' + m[2] + '-' + m[3];
    if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
    return '';
  };
  const cols = [];
  for (let c = 6; c < (F[L.status] || []).length; c++) if (txt(F[L.status][c])) cols.push(c);
  const iPPU = F.findIndex(r => /^nome do contrato/.test(semAc(r && r[0])));
  const iQ = F.findIndex(r => r && txt(r[0]) === 'SAP' && /quimicos/.test(semAc(r[1])));
  const iC = F.findIndex(r => r && txt(r[0]) === 'SAP' && /casing/.test(semAc(r[1])));
  const iT = F.findIndex(r => /time embarque/.test(rot(r)));
  if (iPPU < 0 || iQ < 0) throw new Error('Forecast: seções "Nome do contrato" (PPU) e "SAP | Químicos" não encontradas');
  const fim = iT < 0 ? F.length : iT;
  const ppuRows = F.slice(iPPU + 1, iQ).filter(r => r && txt(r[1]));
  const quimRows = F.slice(iQ + 1, iC < 0 ? fim : iC).filter(r => r && txt(r[0]));
  const casRows = iC < 0 ? [] : F.slice(iC + 1, fim).filter(r => r && txt(r[0]));
  const funcRows = iT < 0 ? [] : F.slice(iT + 1).filter(r => /^funcao/.test(rot(r)));
  const g = (k, c) => L[k] >= 0 ? F[L[k]][c] : null;
  const sap = v => typeof v === 'number' && Number.isInteger(v) ? String(v) : txt(v);
  return {
    aba: nome,
    ppu: ppuRows.map(r => ({ref: txt(r[1]), desc: txt(r[2]), unit: txt(r[4]), preco: r[5]})),
    quim: quimRows.map(r => ({sap: sap(r[0]), nome: txt(r[1]), unid: txt(r[4]), usd: typeof r[5] === 'number' ? r[5] : null})),
    cas: casRows.map(r => ({sap: sap(r[0]), nome: txt(r[1]), unid: txt(r[4]), usd: typeof r[5] === 'number' ? r[5] : null})),
    ops: cols.map((c, k) => ({
      n: k + 1, col: XLSX.utils.encode_col(c), resp: txt(g('resp', c)), status: txt(g('status', c)), sonda: txt(g('sonda', c)), poco: txt(g('poco', c)), campo: txt(g('campo', c)),
      desc: txt(g('desc', c)), fase: txt(g('fase', c)), tipo: txt(g('tipo', c)), risco: Math.max(0, Math.min(1, num(g('risco', c)))), cont: txt(g('cont', c)), data: dataISO(g('data', c)), dataTxt: txt(g('data', c)),
      so: txt(g('so', c)).replace(/^-$/, ''), wbs: txt(g('wbs', c)).replace(/^-$/, ''), tipoRec: txt(g('tipoRec', c)), rf: num(g('rf', c)), cf: num(g('cf', c)),
      ppu: ppuRows.filter(r => num(r[c]) > 0).map(r => ({ref: txt(r[1]), qty: num(r[c])})),
      quim: quimRows.filter(r => num(r[c]) > 0).map(r => ({sap: sap(r[0]), nome: txt(r[1]), qty: num(r[c])})),
      cas: casRows.filter(r => num(r[c]) > 0).map(r => ({sap: sap(r[0]), nome: txt(r[1]), qty: num(r[c])})),
      time: funcRows.map(r => txt(r[c])).filter(Boolean)
    }))
  };
}

/* ---------- 2. casa as colunas da planilha com as operações do app ---------- */
function casar(F, db, ctId) {
  const velhas = db.plannedJobs.filter(j => j.contratoId === ctId);
  const rigs = Object.fromEntries((db.rigs || []).map(r => [r.id, r.nomePetrobras || r.name || '']));
  const nw = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const descDe = j => { const m = String(j.notes || '').match(/^Planilha [^(]*\([^)]*\): (.*?)( · |$)/); return m ? m[1] : ''; };
  const pp = l => JSON.stringify((l || []).filter(x => !/^AJ/.test(x.ref)).map(x => [x.ref, x.qty]).sort());
  const dias = (a, b) => Math.abs((new Date(a) - new Date(b)) / 864e5);
  const cands = [];
  F.ops.forEach(o => velhas.forEach(j => {
    if (nw(o.poco) !== nw(j.well)) return;
    let sc = 0;
    if (o.sonda === rigs[j.rigId] || (/^frente/i.test(o.sonda) && !j.rigId)) sc += 4;
    if (o.desc === descDe(j) || (!o.desc && descDe(j) === '—')) sc += 2;
    if (pp(o.ppu) === pp(j.ppuNeeds)) sc += 3;
    if (o.data) sc -= Math.min(dias(o.data, j.baselineDate || j.date), dias(o.data, j.date)) / 30;
    cands.push([sc, o.n, j.id]);
  }));
  cands.sort((a, b) => b[0] - a[0]);
  const usN = new Set(), usJ = new Set(), par = {};
  cands.forEach(([sc, n, id]) => { if (sc < 1 || usN.has(n) || usJ.has(id)) return; usN.add(n); usJ.add(id); par[n] = id; });
  return par;
}

/* ---------- 3. monta as operações (roda na página do app) ---------- */
function montar({F, J, ctId, par, arquivo, modo}) {
  const L = window.EARL_LEITOR_CONTRATOS;
  const agora = new Date().toISOString();
  const db = J.db;
  const ct = db.contratos.find(c => c.id === ctId);
  const num = v => v == null || v === '' || !isFinite(Number(v)) ? null : Number(v);
  const r4 = v => Math.round(v * 10000) / 10000;
  const ehConcl = o => /^conclu/.test(L.semAcento(o.status));
  // preço vigente na data: o do item e, por cima, os reajustes até a data (a mesma regra do app, ctPreco)
  const ctPreco = (ref, data) => {
    const it = ct.items.find(i => i.ref === ref) || {};
    const p = {brl: num(it.brl), usd: num(it.usd)};
    (ct.reajustes || []).slice().sort((a, b) => String(a.desde).localeCompare(String(b.desde))).forEach(r => {
      if (data && String(r.desde || '') > data) return;
      const x = (r.precos || {})[ref]; if (!x) return;
      if (num(x.brl) != null) p.brl = num(x.brl); if (num(x.usd) != null) p.usd = num(x.usd);
    });
    return p;
  };
  const UB = o => { let U = 0, B = 0; o.ppu.forEach(l => { const c = ctPreco(l.ref, o.data); U += l.qty * (c.usd || 0); B += l.qty * (c.brl || 0); }); return {U, B}; };
  /* câmbio que a planilha usou em cada mês: R$ ÷ (RECEITA FINAL − US$), a cotação mais frequente do mês */
  const porMes = {};
  F.ops.forEach(o => { const {U, B} = UB(o); if (B > 0 && o.rf - U > 0 && o.data) { const fx = (Math.round(B / (o.rf - U) * 1e6) / 1e6).toFixed(6); if (!(fx > 2 && fx < 12)) return; const g = porMes[o.data.slice(0, 7)] = porMes[o.data.slice(0, 7)] || {}; g[fx] = (g[fx] || 0) + 1; } });
  const cbPl = Object.keys(porMes).sort().map(m => { const g = porMes[m]; const k = Object.keys(g).sort((a, b) => g[b] - g[a] || Number(a) - Number(b))[0]; return {ano: +m.slice(0, 4), mes: +m.slice(5, 7), valor: Number(k)}; });
  const cbApp = (db.cambio || []).map(c => ({...c}));
  const cambio = cbApp.map(c => ({...c}));
  const cbMudou = [];
  if (modo === 'planilha') cbPl.forEach(c => {
    const k = cambio.find(x => x.ano === c.ano && x.mes === c.mes);
    if (k && Math.abs(k.valor - c.valor) < 1e-9) return;
    cbMudou.push({ano: c.ano, mes: c.mes, antes: k ? k.valor : null, planilha: c.valor});
    if (k) Object.assign(k, {valor: c.valor, em: agora, por: 'planilha ' + arquivo});
    else cambio.push({ano: c.ano, mes: c.mes, valor: c.valor, em: agora, por: 'planilha ' + arquivo});
  });
  cambio.sort((a, b) => a.ano - b.ano || a.mes - b.mes);
  const fx = (l, d) => L.cambioDe(l, d) || L.cambioDe(cambio, d);

  /* ajuste de receita: concluída = RECEITA FINAL (com o câmbio que o arquivo leva); prevista = só o que não é câmbio */
  const AJ = {'+': {ref: 'AJ+', desc: 'Ajuste de receita (+): diferença para o valor da planilha', unit: 'US$', usd: 1}, '-': {ref: 'AJ−', desc: 'Ajuste de receita (−): diferença para o valor da planilha', unit: 'US$', usd: -1}};
  F.ops.forEach(o => {
    const {U, B} = UB(o);
    const alvo = o.risco < 1 ? o.rf / (1 - o.risco) : null; // antes do risco; com risco 100% a planilha zera tudo
    o.calcPl = U + (B > 0 ? B / fx(cbPl, o.data) : 0);
    o.calcApp = U + (B > 0 ? B / fx(cbApp, o.data) : 0);
    o.calc = U + (B > 0 ? B / fx(cambio, o.data) : 0);
    o.ajRec = alvo == null ? 0 : r4(ehConcl(o) || modo === 'planilha' ? alvo - o.calc : alvo - o.calcPl);
    o.esperado = (o.calc + o.ajRec) * (1 - o.risco); // o que o app deve mostrar (depois do risco)
  });
  ['+', '-'].forEach(s => {
    if (F.ops.some(o => s === '+' ? o.ajRec > 0.005 : o.ajRec < -0.005) && !ct.items.some(i => i.ref === AJ[s].ref)) ct.items.push({...AJ[s], base: 'Macaé', brl: null});
  });

  /* sondas: pelo nome ou pelo nome Petrobras (NS-xx/SS-xx); "Frente" procura NS-xx/SS-xx no texto; senão, sem sonda */
  const nS = s => L.semAcento(s).replace(/\s+/g, '').replace(/-0+(\d)/g, '-$1');
  const rigsCriadas = [];
  const rigDe = (sonda, texto) => {
    let s = sonda;
    if (!s || /^frente/i.test(s)) { const m = String(texto || '').match(/\b(NS|SS)-\d{2,3}\b/i); if (!m) return ''; s = m[0].toUpperCase(); }
    const k = nS(s);
    let r = db.rigs.find(x => [x.name, x.nomePetrobras].some(v => v && nS(v) === k));
    if (!r) {
      r = {id: 'rig_pl_' + L.slug(s), name: s, nomePetrobras: /^(NS|SS)-\d+$/i.test(s) ? s.toUpperCase() : '', rigManager: '', cementUnit: '', rigTypeOff: '', floaterGen: '', client: ct.clientName, contract: ct.name, ambiente: 'offshore', base: 'Macaé', regiao: 'macae', active: true, type: 'perfuracao', polo: '', darEnabled: false, origem: 'planilha ' + arquivo, updatedAt: agora};
      db.rigs.push(r); rigsCriadas.push(s);
    }
    return r.id;
  };

  const cat = {};
  CHEMICALS.forEach(c => { cat[String(c.sap)] = {name: c.name, unit: c.unit}; });
  Object.entries(db.chemMeta || {}).forEach(([s, m]) => { if (m && m.name) cat[s] = {name: m.name, unit: m.unit}; });
  (db.quimicos || []).concat(db.casingEquip || []).forEach(q => { if (!cat[String(q.sap)]) cat[String(q.sap)] = {name: q.nome || q.name, unit: q.unid || q.unit}; });
  const unidPl = {};
  F.quim.concat(F.cas).forEach(m => { unidPl[String(m.sap)] = m.unid || ''; });
  const FUNC = {'tamponeiro': 'Tamponeiro', 'op. cabeca': 'Operador de Cabeça de Cimentação', 'op. casing': 'Especialista de Casing Equipment'};
  const velhas = Object.fromEntries(db.plannedJobs.filter(j => j.contratoId === ct.id).map(j => [j.id, j]));
  const usadas = new Set(Object.values(par));
  const ids = Object.keys(velhas);
  const pref = (ids.map(i => (i.match(/^(.*_)\d+$/) || [])[1]).filter(Boolean).sort((a, b) => ids.filter(i => i.indexOf(b) === 0).length - ids.filter(i => i.indexOf(a) === 0).length)[0]) || 'pl_' + L.slug(ct.name) + '_';
  const todos = new Set(db.plannedJobs.map(j => j.id));
  let prox = Math.max(0, ...ids.filter(i => i.indexOf(pref) === 0).map(i => Number(i.slice(pref.length)) || 0)) + 1;
  const novoId = () => { let id; do { id = pref + String(prox++).padStart(3, '0'); } while (todos.has(id)); todos.add(id); return id; };
  const por = J.por || (db.hoMail || {}).nome || '';
  const fmtD = d => String(d || '').split('-').reverse().join('/');
  const mud = [];
  const ops = F.ops.map(o => {
    const tp = L.tipoOperacao(o.desc, o.tipo, o.fase, TAMANHOS_REV, TIPO_OUTROS);
    const dur = durOfTipo(tp.tipoOp);
    const v = par[o.n] ? velhas[par[o.n]] : null;
    const date = o.data || (v && v.date) || ct.inicio || agora.slice(0, 10);
    const concl = ehConcl(o);
    const cont = /^sim/.test(L.semAcento(o.cont));
    const it = ref => ct.items.find(i => i.ref === ref) || {ref, desc: ref, unit: ''};
    const ppuNeeds = o.ppu.map(l => { const i = it(l.ref); return {ref: i.ref, desc: i.desc, unit: i.unit, qty: l.qty}; });
    const mat = m => { const c = cat[m.sap]; return {sap: m.sap, name: c ? c.name : m.nome, unit: (unidPl[m.sap] || (c && c.unit) || '').toLowerCase(), qty: m.qty}; };
    const chems = o.quim.map(mat), casingNeeds = o.cas.map(mat);
    const ajR = Math.abs(o.ajRec) > 0.005 ? (a => ({ref: a.ref, desc: a.desc, unit: a.unit, qty: r4(Math.abs(o.ajRec))}))(AJ[o.ajRec > 0 ? '+' : '-']) : null;
    const time = {};
    o.time.forEach(f => { const fn = FUNC[L.semAcento(f)] || f; time[fn] = (time[fn] || 0) + 1; });
    const peopleNeeds = Object.entries(time).map(([funcao, qty]) => ({funcao, qty, pessoas: pePessoas({qty}, date)}));
    const cancelada = v && (v.status === PJ_STATUS.CANC || v.cancelada);
    const id = v ? v.id : novoId();
    const j = {
      id, loc: 'macae', clienteName: ct.clientName, contratoLabel: ct.numero || ct.name, contratoId: ct.id,
      rigId: rigDe(o.sonda, o.desc + ' ' + o.poco),
      well: o.poco, tipoOp: tp.tipoOp, tipoOutro: tp.tipoOutro || '', casing: tp.casing || '',
      date, baselineDate: date, durationDays: dur, salesOrder: o.so, wbs: o.wbs, vida: v && v.vida || '', anchor: 'chain',
      contingencia: cont, risco: cont ? 100 - Math.round(o.risco * 100) : null, riscoRec: Math.round(o.risco * 100), templateId: v && v.templateId || '',
      notes: ['Planilha ' + arquivo + ' (coluna ' + o.col + '): ' + (o.desc || '—'), o.fase ? 'fase ' + o.fase : '', o.campo ? 'campo ' + o.campo : '', o.tipoRec, o.resp ? 'responsável ' + o.resp : '', o.status].filter(Boolean).join(' · '),
      equipNeeds: v && v.equipNeeds && v.equipNeeds.length ? v.equipNeeds : [],
      chems, ppuNeeds: concl || !ajR ? ppuNeeds : ppuNeeds.concat([ajR]), casingNeeds,
      peopleNeeds, status: PJ_STATUS.PLAN, createdAt: v && v.createdAt || agora, updatedAt: agora,
      log: (v && v.log ? v.log.slice() : []).concat([{em: agora, por, acao: (v ? 'Operação atualizada pela planilha ' : 'Operação importada da planilha ') + arquivo,
        detalhe: (o.desc || '—') + ' · ' + o.status + (cancelada ? ' · estava cancelada no app' + (v.cancelada && v.cancelada.motivo ? ' (“' + v.cancelada.motivo + '”)' : '') + '; a planilha traz como ' + o.status : '') + (v && v.date !== date ? ' · data ' + fmtD(v.date) + ' → ' + fmtD(date) : '')}])
    };
    if (v && v.titulo) j.titulo = v.titulo;
    if (concl) {
      j.ppuCons = {
        data: date,
        linhas: ppuNeeds.concat(ajR ? [ajR] : []).map(n => ({ref: n.ref, desc: n.desc, unit: n.unit, qty: n.qty})),
        quim: chems.map(m => ({sap: m.sap, name: m.name, unit: m.unit, qty: m.qty})),
        cas: casingNeeds.map(m => ({sap: m.sap, name: m.name, unit: m.unit, qty: m.qty})),
        pes: peopleNeeds.map(n => ({funcao: n.funcao, pessoas: n.qty, dias: dur, hd: n.qty * dur})),
        em: v && v.ppuCons ? v.ppuCons.em : agora, por: v && v.ppuCons ? v.ppuCons.por : (o.resp || por)
      };
      if (v && v.ppuCons && v.ppuCons.obs) j.ppuCons.obs = v.ppuCons.obs;
      if (v && v.concluida) j.concluida = v.concluida;
    }
    if (v) {
      const d = [];
      const pp = l => JSON.stringify((l || []).filter(x => !/^AJ/.test(x.ref)).map(x => [x.ref, x.qty]).sort());
      const qq = l => JSON.stringify((l || []).map(x => [String(x.sap), x.qty]).sort());
      if (v.date !== date) d.push('data ' + fmtD(v.date) + ' → ' + fmtD(date));
      if (pp(v.ppuNeeds) !== pp(ppuNeeds)) d.push('itens PPU ' + pp(v.ppuNeeds) + ' → ' + pp(ppuNeeds));
      if (qq(v.chems) !== qq(chems)) d.push('químicas mudaram');
      if (qq(v.casingNeeds) !== qq(casingNeeds)) d.push('casing mudou');
      if (!!(v.ppuCons || v.concluida) !== concl) d.push(concl ? 'agora concluída' : 'agora prevista');
      if (cancelada) d.push('estava CANCELADA no app' + (v.cancelada && v.cancelada.motivo ? ' (“' + v.cancelada.motivo + '”)' : '') + '; a planilha traz ' + o.status);
      if (v.tipoOp !== j.tipoOp) d.push('tipo ' + v.tipoOp + ' → ' + j.tipoOp);
      if ((v.rigId || '') !== j.rigId) d.push('sonda ' + (v.rigId || '—') + ' → ' + (j.rigId || '—'));
      if ((v.salesOrder || '') !== j.salesOrder || (v.wbs || '') !== j.wbs) d.push('SO/WBS ' + v.salesOrder + '/' + v.wbs + ' → ' + j.salesOrder + '/' + j.wbs);
      if (v.concluida) d.push('concluída no app por ' + v.concluida.por + ' (mantido)');
      if (v.titulo) d.push('título “' + v.titulo + '” (mantido)');
      if (d.length) mud.push({id, col: o.col, sonda: o.sonda, poco: o.poco, d});
    }
    return j;
  });
  const sairam = Object.values(velhas).filter(j => !usadas.has(j.id)).map(j => ({id: j.id, date: j.date, well: j.well, sonda: (db.rigs.find(r => r.id === j.rigId) || {}).nomePetrobras || '', notes: String(j.notes || '').slice(0, 140)}));
  db.plannedJobs = db.plannedJobs.filter(j => j.contratoId !== ct.id).concat(ops);
  db.cambio = cambio;
  ct.atualizadoEm = agora;
  const prevMes = {};
  F.ops.filter(o => !ehConcl(o) && o.data).forEach(o => { const m = o.data.slice(0, 7); const x = prevMes[m] = prevMes[m] || {n: 0, planilha: 0, app: 0, fxPlanilha: fx(cbPl, o.data), fxApp: fx(cambio, o.data)}; x.n++; x.planilha += o.rf; x.app += o.esperado; });
  return {
    J, cbMudou, rigsCriadas, mud, sairam, prevMes,
    alvo: Object.fromEntries(F.ops.map((o, k) => [ops[k].id, {esperado: o.esperado, rf: o.rf, cf: o.cf, risco: o.risco, col: o.col, concl: ehConcl(o)}])),
    ajustes: F.ops.filter(o => Math.abs(o.ajRec) > 0.005).map(o => ({col: o.col, data: o.data, sonda: o.sonda, status: o.status, rf: r4(o.rf), calculado: r4(o.calc), ajuste: o.ajRec}))
  };
}

/* ---------- 4. confere receita e COGS de cada operação pelo pacote dos Indicadores ---------- */
function conferir(alvo) {
  const pac = window.engGerDados && window.engGerDados().pacote;
  if (!pac) return {erro: 'pacote dos Indicadores indisponível'};
  const r2 = v => Math.round(v * 100) / 100;
  const dif = [], tot = {app: 0, esperado: 0, planilha: 0, cogsApp: 0, cogsPlanilha: 0, cimentoG: 0};
  let n = 0;
  pac.operacoes.forEach(o => {
    const a = alvo[o.id];
    if (!a) return;
    n++;
    const f = o.risco >= 100 ? 0 : 1 - o.risco / 100;
    const rec = (o.realizado ? o.receita.usd : o.previsto.receita.usd) * f;
    const cogs = (o.realizado ? o.realizado.cogs.usd : o.previsto.cogs.usd) * f;
    // e18: no app o Cimento Classe G (100003685) é US$ 7,77/sk; a planilha pode usar outro valor
    const lq = (o.realizado ? o.realizado.quimicas : o.previsto.quimicas) || [];
    const q = lq.filter(m => String(m.sap) === '100003685').reduce((s, m) => s + m.qtd, 0);
    const cfApp = a.cf - (a.cimPl != null ? q * (a.cimPl - 7.77) * f : 0);
    tot.app += rec; tot.esperado += a.esperado; tot.planilha += a.rf; tot.cogsApp += cogs; tot.cogsPlanilha += a.cf;
    if (Math.abs(rec - a.esperado) > 0.05 || Math.abs(cogs - cfApp) > 0.05) dif.push({id: o.id, col: a.col, data: o.data, receitaApp: r2(rec), esperado: r2(a.esperado), planilha: r2(a.rf), cogsApp: r2(cogs), cogsPlanilha: r2(a.cf)});
  });
  Object.keys(tot).forEach(k => { tot[k] = r2(tot[k]); });
  return {conferidas: n, noPacote: pac.operacoes.length, ...tot, nDiferencas: dif.length, diferencas: dif.slice(0, 30)};
}

(async () => {
  const J = JSON.parse(fs.readFileSync(JSON_ARQ, 'utf8'));
  if (!J || !J.db || !Array.isArray(J.contratos)) throw new Error('o .json não é um "⬇ Exportar dados" do EARL Forecast');
  if (J.contratos.length !== 1) throw new Error('o .json precisa ter um contrato só (tem ' + J.contratos.length + ')');
  const ctId = J.contratos[0].id;
  const arquivo = path.basename(XLSX_ARQ);
  fs.mkdirSync(OUT, {recursive: true});

  let {browser, page, errs} = await abrir(HTML, {hoje: HOJE});
  await page.waitForSelector('.eng-tools');
  await page.addScriptTag({content: LEITOR});
  const F = await page.evaluate(lerForecast, fs.readFileSync(XLSX_ARQ).toString('base64'));
  // COGS do Cimento Classe G na planilha (para a conferência: o app usa US$ 7,77/sk)
  const cimPl = (F.quim.find(q => q.sap === '100003685') || {}).usd;
  const par = casar(F, J.db, ctId);
  const res = await page.evaluate(montar, {F, J, ctId, par, arquivo, modo: MODO});
  await browser.close();
  Object.values(res.alvo).forEach(a => { a.cimPl = cimPl != null ? cimPl : null; });
  const montado = path.join(OUT, 'montado.json');
  fs.writeFileSync(montado, JSON.stringify(res.J));

  // o arquivo da pessoa como está + "⬆ Importar dados" com o montado
  ({browser, page, errs} = await abrir(HTML, {hoje: HOJE}));
  await page.waitForSelector('.eng-tools');
  await page.evaluate(d => { saveDB(d); }, J.db);
  await page.reload();
  await page.waitForSelector('.eng-tools');
  await page.setInputFiles('.eng-tools input[type=file]', montado);
  await page.waitForSelector('.ec-imp-dados');
  const dialogo = await page.innerText('.ec-imp-dados');
  const temCambio = await page.locator('.ec-imp-cambio-arq').count() > 0;
  if (MODO === 'planilha' && temCambio) await page.check('.ec-imp-cambio-arq');
  await page.click('.ec-importar');
  const subst = page.locator('button', {hasText: 'Substituir e importar'});
  if (await subst.count()) await subst.click();
  await page.waitForTimeout(800);
  await page.reload();
  await page.waitForSelector('.eng-tools');
  await page.waitForFunction(() => typeof window.engGerDados === 'function', null, {timeout: 20000});
  const conf = await page.evaluate(conferir, res.alvo);
  const nome = J.contratos[0].nome;
  const dl = page.waitForEvent('download');
  await exportarDados(page, '.eng-tools .eng-exportar', [nome]);
  const d = await dl;
  const final = path.join(OUT, d.suggestedFilename().replace(/&/g, ''));
  await d.saveAs(final);
  await browser.close();
  fs.unlinkSync(montado);

  const resumo = {arquivo, modoCambio: MODO, contrato: nome, operacoes: F.ops.length, concluidas: F.ops.filter(o => /^conclu/i.test(o.status.normalize('NFD').replace(/[̀-ͯ]/g, ''))).length,
    casadas: Object.keys(par).length, novas: F.ops.length - Object.keys(par).length, sairam: res.sairam, rigsCriadas: res.rigsCriadas, cambioMudou: res.cbMudou, avisoCambioNoImportar: temCambio,
    conferencia: conf, ajustes: res.ajustes.length, mudancas: res.mud, previstasPorMes: res.prevMes, semData: F.ops.filter(o => !o.data).map(o => o.col + ' "' + o.dataTxt + '"'), final, errosApp: errs};
  fs.writeFileSync(path.join(OUT, 'relatorio.json'), JSON.stringify({...resumo, ajustesDetalhe: res.ajustes, dialogo}, null, 1));
  console.log(JSON.stringify({...resumo, mudancas: res.mud.length, previstasPorMes: undefined, conferencia: {...conf, diferencas: conf.diferencas.slice(0, 5)}}, null, 1));
  if (errs.length) { console.error('ERROS NO APP:', errs); process.exitCode = 1; }
  if (conf.nDiferencas) { console.error('DIFERENÇAS DE RECEITA/COGS:', conf.nDiferencas); process.exitCode = 1; }
})().catch(e => { console.error(e); process.exit(2); });
