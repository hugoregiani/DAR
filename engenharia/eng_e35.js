  /* ================= e35 (pedido do Hugo, 08/12/2026) =================
     "💲 Receita em US$ e R$" (barra de ferramentas): baixa uma planilha Excel com a receita de cada contrato, mês a mês,
     tudo em US$, com linhas separadas para o que é cobrado em US$ (itens com preço em dólar) e o que é cobrado em R$
     (itens com preço em reais, convertidos pelo câmbio do mês), mais o ajuste AJ+/AJ− (diferença para o valor da
     planilha do contrato) quando o contrato tem. É a receita ESPERADA dos Indicadores (com o risco): prevista × (1 − risco
     da linha) × (1 − risco da operação); realizada × (1 − risco da operação); mês = data do serviço (realizada) ou data
     planejada (prevista; desde a e36, o último dia da operação); canceladas não entram. Pedido: "Ficou muito bom, faça um botão no app para eu exportar essa
     planilha" — a mesma planilha que contratos_reais/receita_por_moeda/ monta a partir dos .json exportados.
     Abas: "Receita por mês" (contratos por grupo dos cards, totais por grupo e geral, % cobrado em R$), "Operações"
     (base, com filtro; a conversão do R$ é fórmula pelo câmbio), "Resumo mensal" (por mês e ano, com o gráfico),
     "Câmbio" (editável: a linha em R$ e os totais mudam junto) e "Notas".
     O Excel é montado aqui (engXlsxMontar + engXlsxZip): o SheetJS do app não grava cores, negrito nem gráfico. As fórmulas
     vão com o valor já calculado (o Excel recalcula ao abrir; a pré-visualização e o LibreOffice mostram o valor). */
  var [engRx, setEngRx] = useState(null);
  var ENG_RX_LBL = {
    usd: 'Cobrança em US$',
    brl: 'Cobrança em R$ (em US$)',
    aj: 'Ajuste para o valor da planilha'
  };
  var engRxAj = ref => /^AJ\s*[+\-−]/i.test(String(ref || '').trim());

  /* ---- 1. os números: por operação, a receita esperada separada pela moeda do preço de cada item PPU ---- */
  var engRxDados = ids => {
    var pac = engPacoteGerencial(ids, '');
    var lista = engCardsLista(engContratos);
    var grupoDe = {},
      ordem = [];
    lista.forEach(it => {
      if (it.tipo === 'gr') (it.g.cts || []).forEach(c => {
        if (ids.includes(c.id) && !(c.id in grupoDe)) {
          grupoDe[c.id] = String(it.g.nome || '').trim() || 'Grupo';
          ordem.push(c.id);
        }
      });
    });
    var temGr = ordem.length > 0;
    lista.concat(engContratos.map(c => ({tipo: 'ct', ct: c}))).forEach(it => {
      if (it.tipo === 'ct' && ids.includes(it.ct.id) && !(it.ct.id in grupoDe)) {
        grupoDe[it.ct.id] = temGr ? 'Sem grupo' : 'Contratos';
        ordem.push(it.ct.id);
      }
    });
    var ctPorId = {};
    pac.contratos.forEach(c => {
      ctPorId[c.id] = c;
    });
    ordem = ordem.filter(id => ctPorId[id]);
    // nome do contrato na planilha (as fórmulas somam pelo nome): repetido ganha o cliente ou um número
    var usados = {}; // o SUMIFS não diferencia maiúsculas
    ordem.forEach(id => {
      var c = ctPorId[id],
        n = String(c.nome || '').trim() || 'Contrato';
      if (usados[n.toLowerCase()]) n = n + ' (' + (c.cliente || '') + ')';
      var k = 2,
        b = n;
      while (usados[n.toLowerCase()]) n = b + ' ' + k++;
      usados[n.toLowerCase()] = 1;
      c.nomeRx = n;
    });
    var jobs = {};
    (db.plannedJobs || []).forEach(j => {
      jobs[j.id] = j;
    });
    var ops = [],
      semData = 0;
    pac.operacoes.forEach(o => {
      var c = ctPorId[o.contratoId];
      if (!c) return;
      var real = !!o.realizado;
      var data = String(real ? o.realizado.data || '' : o.fim || o.data || ''); // e36: a prevista no mês da conclusão
      if (!/^\d{4}-\d{2}-\d{2}/.test(data)) {
        semData++;
        return;
      }
      var f = o.risco >= 100 ? 0 : 1 - (Number(o.risco) || 0) / 100;
      var ls = real ? o.realizado.ppu || [] : (o.previsto || {}).ppu || [];
      var usd = 0,
        brl = 0,
        aj = 0,
        brlOrig = 0;
      ls.forEach(l => {
        var fl = !real && l.risco > 0 ? Math.max(0, 1 - Math.min(100, l.risco) / 100) : 1;
        var vU = (Number(l.valorUsd) || 0) * fl,
          pU = (Number(l.qtd) || 0) * (Number(l.usd) || 0) * fl;
        if (engRxAj(l.ref)) {
          aj += vU;
          return;
        }
        usd += pU;
        brl += vU - pU;
        brlOrig += (Number(l.valorBrl) || 0) * fl;
      });
      var j = jobs[o.id] || {};
      var tot = real ? (o.receita || {}).usd || 0 : ((o.previsto || {}).receita || {}).usd || 0;
      ops.push({
        ct: c,
        grupo: grupoDe[c.id],
        id: o.id,
        titulo: String(j.titulo || '').trim() || o.tipo || '',
        sonda: o.sonda || '',
        poco: o.poco || '',
        data: data.slice(0, 10),
        mes: data.slice(0, 7),
        sit: real ? j.concluida ? 'Concluída' : 'Realizada (consumo lançado)' : 'Prevista',
        risco: Number(o.risco) || 0,
        f,
        usd: usd * f,
        brl: brl * f,
        aj: aj * f,
        brlOrig: brlOrig * f,
        tot: tot * f
      });
    });
    // ajuste de centavos (contrato sem AJ de verdade): vai junto da cobrança em US$ (o item AJ tem preço em US$)
    var ajMax = {};
    ops.forEach(o => {
      ajMax[o.ct.id] = Math.max(ajMax[o.ct.id] || 0, Math.abs(o.aj));
    });
    ops.forEach(o => {
      if (o.aj && ajMax[o.ct.id] < 0.5) {
        o.usd += o.aj;
        o.aj = 0;
      }
    });
    var pos = {};
    ordem.forEach((id, i) => {
      pos[id] = i;
    });
    ops.sort((a, b) => pos[a.ct.id] - pos[b.ct.id] || (a.data < b.data ? -1 : a.data > b.data ? 1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    var grupos = [];
    ordem.forEach(id => {
      var g = grupoDe[id],
        x = grupos.find(y => y.nome === g);
      if (!x) grupos.push(x = {nome: g, cts: []});
      x.cts.push(ctPorId[id]);
    });
    if (temGr) grupos.sort((a, b) => (a.nome === 'Sem grupo') - (b.nome === 'Sem grupo'));
    return {
      grupos,
      ops,
      semData,
      ajCt: id => ajMax[id] >= 0.5,
      total: ops.reduce((a, o) => a + o.tot, 0)
    };
  };

  /* ---- 2. a planilha (modelo de células: valor, fórmula e estilo) ---- */
  var engXlsxCol = n => {
    var s = '';
    while (n > 0) {
      var m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  };
  var engXlsxSerial = iso => (Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +(iso.slice(8, 10) || 1)) - Date.UTC(1899, 11, 30)) / 864e5;
  var engXlsxFolha = nome => {
    var sh = {
      nome,
      cel: {},
      maxR: 1,
      maxC: 1,
      larg: {},
      alt: {}
    };
    sh.set = (r, c, v, s, f) => {
      sh.cel[r + ',' + c] = {v, s: s || null, f: f || null};
      if (r > sh.maxR) sh.maxR = r;
      if (c > sh.maxC) sh.maxC = c;
      return v;
    };
    sh.estilo = (r, c, s) => {
      var x = sh.cel[r + ',' + c];
      if (x) x.s = Object.assign({}, x.s || {}, s);else sh.set(r, c, null, s);
    };
    sh.v = (r, c) => {
      var x = sh.cel[r + ',' + c];
      return x && typeof x.v === 'number' ? x.v : 0;
    };
    sh.soma = (r1, c1, r2, c2) => {
      var t = 0;
      for (var r = r1; r <= r2; r++) for (var c = c1; c <= c2; c++) t += sh.v(r, c);
      return t;
    };
    return sh;
  };
  var engRxPlanilha = (D, info) => {
    var C = engXlsxCol;
    var NUM = '#,##0;(#,##0);"-"',
      PCT = '0.0%;(0.0%);"-"',
      MES = 'mmm/yy';
    var HDR = {b: 1, cor: 'FFFFFF', fundo: '3A3A3A', al: 'center', va: 'center', wrap: 1},
      GRP = 'D9D9D9',
      TOT = 'F2F2F2',
      GTOT = 'FCE4E4',
      AZUL = '0000FF',
      CINZA = '595959';
    var MESES_PT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    var mesTxt = (a, m) => MESES_PT[m - 1] + '/' + String(a).slice(2);
    // meses: do primeiro ao último com operação, sem buracos
    var ms = D.ops.map(o => o.mes).sort();
    var meses = [];
    if (ms.length) {
      var a = +ms[0].slice(0, 4),
        m = +ms[0].slice(5, 7),
        fa = +ms[ms.length - 1].slice(0, 4),
        fm = +ms[ms.length - 1].slice(5, 7);
      while (a < fa || a === fa && m <= fm) {
        meses.push(a + '-' + String(m).padStart(2, '0'));
        m++;
        if (m > 12) {
          m = 1;
          a++;
        }
      }
    }
    var mIdx = {};
    meses.forEach((k, i) => {
      mIdx[k] = i;
    });
    var anos = [];
    meses.forEach(k => {
      var y = +k.slice(0, 4);
      if (!anos.includes(y)) anos.push(y);
    });
    var lista = engCambioLista();
    var cbIni = lista[0],
      cbFim = lista[lista.length - 1];

    /* ---- Câmbio ---- */
    var wc = engXlsxFolha('Câmbio');
    wc.set(1, 1, 'Câmbio usado para converter as cobranças em R$ para US$', {b: 1, sz: 12});
    wc.set(2, 1, 'R$ por US$, por mês: o câmbio do app (💱 Câmbio). Pode trocar os números em azul: a linha "Cobrança em R$" e os totais da planilha mudam junto (o app continua com o câmbio dele).', {i: 1, cor: CINZA});
    ['Mês', 'Câmbio (R$ por US$)', 'Origem'].forEach((h, j) => wc.set(4, j + 1, h, HDR));
    var C0 = 5,
      C1 = C0 + Math.max(meses.length, 1) - 1;
    var taxa = {};
    meses.forEach((k, i) => {
      var r = C0 + i,
        cb = engCambioDe(k + '-01');
      wc.set(r, 1, engXlsxSerial(k), {fmt: MES});
      if (cb) {
        taxa[k] = cb.valor;
        wc.set(r, 2, cb.valor, {fmt: '0.0000', cor: AZUL});
        wc.set(r, 3, cb.exato ? 'Câmbio do app' : 'Sem câmbio no app para o mês: vale o de ' + mesTxt(cb.ano, cb.mes) + (cb.ano * 12 + cb.mes < +k.slice(0, 4) * 12 + +k.slice(5, 7) ? ' (o último mês com câmbio antes dele)' : ' (o primeiro mês com câmbio)'));
      } else {
        wc.set(r, 2, null, {fmt: '0.0000', cor: AZUL});
        wc.set(r, 3, 'Sem câmbio no app: o valor em R$ não entra em US$ (como no app)');
      }
    });
    wc.larg = {1: 12, 2: 14, 3: 80};
    wc.congelar = {r: 4, c: 0};
    var CB_M = "'Câmbio'!$A$" + C0 + ':$A$' + C1,
      CB_V = "'Câmbio'!$B$" + C0 + ':$B$' + C1;

    /* ---- Operações (base) ---- */
    var wo = engXlsxFolha('Operações');
    wo.set(1, 1, 'Operações: receita esperada de cada operação, separada pela moeda da cobrança', {b: 1, sz: 12});
    wo.set(2, 1, 'Números em azul vêm do EARL Forecast (já com o risco). Colunas M, O e Q são fórmulas: R$ ÷ câmbio do mês (aba Câmbio).', {i: 1, cor: CINZA});
    var H0 = 4;
    ['Grupo', 'Cliente', 'Contrato', 'Nº do contrato', 'Operação', 'Sonda', 'Poço', 'Data', 'Mês', 'Situação', 'Risco da operação', 'Valor cobrado em R$ (R$)', 'Câmbio (R$ por US$)', 'Cobrança em US$ (US$)', 'Cobrança em R$ convertida (US$)', 'Ajuste para o valor da planilha (US$)', 'Receita total (US$)'].forEach((h, j) => wo.set(H0, j + 1, h, HDR));
    wo.alt[H0] = 42;
    var O0 = H0 + 1,
      O1 = O0 + Math.max(D.ops.length, 1) - 1;
    var r2 = x => Math.abs(x) > 0.004 ? Math.round(x * 100) / 100 : 0;
    var agg = {}; // contrato|mês → {usd, brl, aj, brlOrig}
    var aggM = {}; // mês → idem
    var somaA = (m, k, o) => {
      var x = m[k] || (m[k] = {usd: 0, brl: 0, aj: 0, brlOrig: 0});
      x.usd += o.usd;
      x.brl += o.brl;
      x.aj += o.aj;
      x.brlOrig += o.brlOrig;
    };
    D.ops.forEach((o, i) => {
      var r = O0 + i;
      [o.grupo, o.ct.cliente || '', o.ct.nomeRx, o.ct.numero || '', o.titulo, o.sonda, o.poco].forEach((v, j) => wo.set(r, j + 1, v));
      wo.set(r, 8, engXlsxSerial(o.data), {fmt: 'dd/mm/yyyy'});
      wo.set(r, 9, engXlsxSerial(o.mes), {fmt: MES});
      wo.set(r, 10, o.sit);
      wo.set(r, 11, o.risco / 100, {fmt: '0%'});
      var L = r2(o.brlOrig),
        N = r2(o.usd),
        P = r2(o.aj),
        tx = L ? taxa[o.mes] || 0 : 0,
        Ov = tx ? L / tx : 0;
      wo.set(r, 12, L, {fmt: NUM, cor: AZUL});
      wo.set(r, 13, L ? tx : '', {fmt: '0.0000'}, 'IF(L' + r + '=0,"",INDEX(' + CB_V + ',MATCH(I' + r + ',' + CB_M + ',0)))');
      wo.set(r, 14, N, {fmt: NUM, cor: AZUL});
      wo.set(r, 15, Ov, {fmt: NUM}, 'IF(N(M' + r + ')=0,0,L' + r + '/M' + r + ')');
      wo.set(r, 16, P, {fmt: NUM, cor: AZUL});
      wo.set(r, 17, N + Ov + P, {fmt: NUM}, 'N' + r + '+O' + r + '+P' + r);
      var x = {usd: N, brl: Ov, aj: P, brlOrig: L};
      somaA(agg, o.ct.nomeRx + '|' + o.mes, x);
      somaA(aggM, o.mes, x);
    });
    var rt = O1 + 1;
    wo.set(rt, 1, 'Total', {b: 1});
    [12, 14, 15, 16, 17].forEach(j => wo.set(rt, j, wo.soma(O0, j, O1, j), {fmt: NUM, b: 1, bt: 1}, 'SUM(' + C(j) + O0 + ':' + C(j) + O1 + ')'));
    wo.filtro = 'A' + H0 + ':Q' + O1;
    wo.congelar = {r: H0, c: 3};
    [18, 14, 22, 17, 30, 16, 16, 11, 9, 24, 9, 15, 11, 15, 15, 15, 15].forEach((w, j) => {
      wo.larg[j + 1] = w;
    });
    var rng = col => "'Operações'!$" + col + '$' + O0 + ':$' + col + '$' + O1;
    var COL_T = {usd: 'N', brl: 'O', aj: 'P'};

    /* ---- Receita por mês (principal) ---- */
    var ws = engXlsxFolha('Receita por mês');
    var M0 = 5,
      nM = meses.length;
    var colAno = {};
    anos.forEach((y, i) => {
      colAno[y] = M0 + nM + i;
    });
    var colTot = M0 + nM + anos.length;
    ws.set(1, 1, 'Receita por contrato e mês: cobranças em US$ e em R$ (todos os valores em US$)', {b: 1, sz: 13});
    ws.set(2, 1, 'EARL Forecast' + (info.arquivo ? ' (' + info.arquivo + ')' : '') + ', planilha gerada em ' + info.quando + '. Receita esperada, com o risco, a mesma dos Indicadores do app.', {i: 1, cor: CINZA});
    ws.set(3, 1, '"Cobrança em US$" = itens do contrato com preço em dólar. "Cobrança em R$" = itens com preço em reais, convertidos para US$ pelo câmbio do mês (aba Câmbio). "Ajuste" = itens AJ+/AJ− que acertam a receita da operação com o valor da planilha do contrato.', {i: 1, cor: CINZA});
    var HR = 5;
    ['Grupo', 'Cliente', 'Contrato', 'Cobrança'].forEach((h, j) => ws.set(HR, j + 1, h, HDR));
    meses.forEach((k, i) => ws.set(HR, M0 + i, engXlsxSerial(k), Object.assign({fmt: MES}, HDR)));
    anos.forEach(y => ws.set(HR, colAno[y], 'Total ' + y, HDR));
    ws.set(HR, colTot, 'Total geral', HDR);
    ws.alt[HR] = 30;
    var totaisLinha = (r, fundo) => {
      anos.forEach(y => {
        var js = meses.map((k, i) => [k, M0 + i]).filter(x => +x[0].slice(0, 4) === y).map(x => x[1]);
        ws.set(r, colAno[y], ws.soma(r, js[0], r, js[js.length - 1]), {fmt: NUM, b: 1, fundo}, 'SUM(' + C(js[0]) + r + ':' + C(js[js.length - 1]) + r + ')');
      });
      var a0 = colAno[anos[0]],
        a1 = colAno[anos[anos.length - 1]];
      ws.set(r, colTot, ws.soma(r, a0, r, a1), {fmt: NUM, b: 1, fundo: fundo || TOT}, 'SUM(' + C(a0) + r + ':' + C(a1) + r + ')');
    };
    var faixa = (r, fundo) => {
      for (var j = 1; j <= colTot; j++) ws.estilo(r, j, {fundo});
    };
    var sumifsLbl = (r, a, b, lbl, bt) => {
      for (var i = 0; i < nM; i++) {
        var cl = C(M0 + i),
          v = 0;
        for (var rr = a; rr <= b; rr++) {
          var d = ws.cel[rr + ',4'];
          if (d && d.v === lbl) v += ws.v(rr, M0 + i);
        }
        ws.set(r, M0 + i, v, {fmt: NUM, b: 1, bt}, 'SUMIFS(' + cl + a + ':' + cl + b + ',$D$' + a + ':$D$' + b + ',"' + lbl + '")');
      }
    };
    var r = HR + 1,
      D0 = r;
    D.grupos.forEach(g => {
      faixa(r, GRP);
      ws.set(r, 1, g.nome, {b: 1, sz: 11, fundo: GRP});
      r++;
      var ga = r;
      g.cts.forEach(c => {
        var tipos = ['usd', 'brl'].concat(D.ajCt(c.id) ? ['aj'] : []);
        var r1 = r;
        tipos.forEach((t, k) => {
          var st = k === 0 ? null : {cor: '808080'};
          ws.set(r, 1, g.nome, st);
          ws.set(r, 2, c.cliente || '', st);
          ws.set(r, 3, c.nomeRx, st);
          ws.set(r, 4, ENG_RX_LBL[t]);
          meses.forEach((mk, i) => {
            var x = agg[c.nomeRx + '|' + mk];
            ws.set(r, M0 + i, x ? x[t] : 0, {fmt: NUM}, 'SUMIFS(' + rng(COL_T[t]) + ',' + rng('C') + ',$C' + r + ',' + rng('I') + ',' + C(M0 + i) + '$' + HR + ')');
          });
          totaisLinha(r);
          r++;
        });
        faixa(r, TOT);
        ws.set(r, 3, c.nomeRx, {b: 1, fundo: TOT});
        ws.set(r, 4, 'Total do contrato', {b: 1, fundo: TOT});
        for (var i = 0; i < nM; i++) ws.set(r, M0 + i, ws.soma(r1, M0 + i, r - 1, M0 + i), {fmt: NUM, b: 1, fundo: TOT}, 'SUM(' + C(M0 + i) + r1 + ':' + C(M0 + i) + (r - 1) + ')');
        totaisLinha(r, TOT);
        r++;
      });
      var gb = r - 1,
        g1 = r;
      ['usd', 'brl'].concat(g.cts.some(c => D.ajCt(c.id)) ? ['aj'] : []).forEach(t => {
        ws.set(r, 1, g.nome, {b: 1});
        ws.set(r, 4, 'Total do grupo: ' + ENG_RX_LBL[t].charAt(0).toLowerCase() + ENG_RX_LBL[t].slice(1), {b: 1});
        sumifsLbl(r, ga, gb, ENG_RX_LBL[t], t === 'usd' ? 1 : 0);
        totaisLinha(r);
        if (t === 'usd') for (var j = 1; j <= colTot; j++) ws.estilo(r, j, {bt: 1});
        r++;
      });
      faixa(r, GTOT);
      ws.set(r, 1, g.nome, {b: 1, fundo: GTOT});
      ws.set(r, 4, 'Total do grupo', {b: 1, fundo: GTOT});
      for (var i = 0; i < nM; i++) ws.set(r, M0 + i, ws.soma(g1, M0 + i, r - 1, M0 + i), {fmt: NUM, b: 1, fundo: GTOT}, 'SUM(' + C(M0 + i) + g1 + ':' + C(M0 + i) + (r - 1) + ')');
      totaisLinha(r, GTOT);
      r += 2;
    });
    var D1 = r - 2;
    faixa(r, GRP);
    ws.set(r, 1, 'Todos os contratos', {b: 1, sz: 11, fundo: GRP});
    r++;
    var tg = {};
    ['usd', 'brl', 'aj'].forEach(t => {
      ws.set(r, 4, 'Total geral: ' + ENG_RX_LBL[t].charAt(0).toLowerCase() + ENG_RX_LBL[t].slice(1), {b: 1});
      sumifsLbl(r, D0, D1, ENG_RX_LBL[t]);
      totaisLinha(r);
      tg[t] = r++;
    });
    faixa(r, GTOT);
    ws.set(r, 4, 'Total geral', {b: 1, sz: 11, fundo: GTOT});
    for (var i2 = 0; i2 < nM; i2++) ws.set(r, M0 + i2, ws.soma(tg.usd, M0 + i2, tg.aj, M0 + i2), {fmt: NUM, b: 1, sz: 11, fundo: GTOT}, 'SUM(' + C(M0 + i2) + tg.usd + ':' + C(M0 + i2) + tg.aj + ')');
    totaisLinha(r, GTOT);
    tg.tot = r++;
    ws.set(r, 4, 'Parte cobrada em R$ (% da receita)', {i: 1});
    meses.map((k, i) => M0 + i).concat(anos.map(y => colAno[y]), [colTot]).forEach(j => {
      var t = ws.v(tg.tot, j);
      ws.set(r, j, t ? ws.v(tg.brl, j) / t : 0, {fmt: PCT, i: 1}, 'IFERROR(' + C(j) + tg.brl + '/' + C(j) + tg.tot + ',0)');
    });
    r += 2;
    ws.set(r, 1, 'Conferência: total geral desta aba menos o total da aba Operações (deve ser zero)', {i: 1, cor: CINZA});
    ws.set(r, colTot, ws.v(tg.tot, colTot) - wo.v(rt, 17), {fmt: '#,##0.00;(#,##0.00);"-"', i: 1}, C(colTot) + tg.tot + "-'Operações'!Q" + rt);
    ws.larg = {1: 20, 2: 15, 3: 24, 4: 44};
    for (var i3 = 0; i3 < nM; i3++) ws.larg[M0 + i3] = 11;
    anos.forEach(y => {
      ws.larg[colAno[y]] = 13;
    });
    ws.larg[colTot] = 14;
    ws.congelar = {r: HR, c: 4};
    ws.zoom = 90;
    ws.paisagem = true;
    ws.titulos = HR;

    /* ---- Resumo mensal ---- */
    var wr = engXlsxFolha('Resumo mensal');
    wr.set(1, 1, 'Resumo mensal: todos os contratos', {b: 1, sz: 12});
    wr.set(2, 1, 'Soma das operações (aba Operações) por mês. Valores em US$, exceto "Valor cobrado em R$".', {i: 1, cor: CINZA});
    ['Mês', 'Cobrança em US$', 'Cobrança em R$ (em US$)', 'Ajuste para o valor da planilha', 'Receita total (US$)', 'Parte cobrada em R$', 'Valor cobrado em R$ (R$)', 'Câmbio (R$ por US$)'].forEach((h, j) => wr.set(4, j + 1, h, HDR));
    wr.alt[4] = 32;
    var R0 = 5,
      R1 = R0 + Math.max(nM, 1) - 1;
    meses.forEach((k, i) => {
      var rr = R0 + i,
        x = aggM[k] || {usd: 0, brl: 0, aj: 0, brlOrig: 0};
      wr.set(rr, 1, engXlsxSerial(k), {fmt: MES});
      [[2, 'N', x.usd], [3, 'O', x.brl], [4, 'P', x.aj], [7, 'L', x.brlOrig]].forEach(([j, col, v]) => wr.set(rr, j, v, {fmt: NUM}, 'SUMIFS(' + rng(col) + ',' + rng('I') + ',$A' + rr + ')'));
      var t = x.usd + x.brl + x.aj;
      wr.set(rr, 5, t, {fmt: NUM}, 'SUM(B' + rr + ':D' + rr + ')');
      wr.set(rr, 6, t ? x.brl / t : 0, {fmt: PCT}, 'IFERROR(C' + rr + '/E' + rr + ',0)');
      wr.set(rr, 8, taxa[k] || 0, {fmt: '0.0000'}, 'INDEX(' + CB_V + ',MATCH(A' + rr + ',' + CB_M + ',0))');
    });
    var rrt = R1 + 1;
    wr.set(rrt, 1, 'Total', {b: 1});
    [2, 3, 4, 5, 7].forEach(j => wr.set(rrt, j, wr.soma(R0, j, R1, j), {fmt: NUM, b: 1, bt: 1}, 'SUM(' + C(j) + R0 + ':' + C(j) + R1 + ')'));
    wr.set(rrt, 6, wr.v(rrt, 5) ? wr.v(rrt, 3) / wr.v(rrt, 5) : 0, {fmt: PCT, b: 1, bt: 1}, 'IFERROR(C' + rrt + '/E' + rrt + ',0)');
    var ya = 10;
    ['Ano', 'Cobrança em US$', 'Cobrança em R$ (em US$)', 'Ajuste', 'Receita total (US$)', 'Parte em R$'].forEach((h, j) => wr.set(4, ya + j, h, HDR));
    anos.forEach((y, i) => {
      var rr = R0 + i;
      wr.set(rr, ya, String(y), {b: 1});
      ['B', 'C', 'D'].forEach((col, j) => {
        var v = meses.reduce((s, k, mi) => +k.slice(0, 4) === y ? s + wr.v(R0 + mi, j + 2) : s, 0);
        wr.set(rr, ya + j + 1, v, {fmt: NUM}, 'SUMIFS(' + col + '$' + R0 + ':' + col + '$' + R1 + ',$A$' + R0 + ':$A$' + R1 + ',">="&DATE(' + y + ',1,1),$A$' + R0 + ':$A$' + R1 + ',"<"&DATE(' + (y + 1) + ',1,1))');
      });
      var t = wr.soma(rr, ya + 1, rr, ya + 3);
      wr.set(rr, ya + 4, t, {fmt: NUM, b: 1}, 'SUM(' + C(ya + 1) + rr + ':' + C(ya + 3) + rr + ')');
      wr.set(rr, ya + 5, t ? wr.v(rr, ya + 2) / t : 0, {fmt: PCT}, 'IFERROR(' + C(ya + 2) + rr + '/' + C(ya + 4) + rr + ',0)');
    });
    [10, 15, 15, 15, 15, 11, 16, 11, 3, 8, 15, 15, 12, 15, 10].forEach((w, j) => {
      wr.larg[j + 1] = w;
    });
    wr.congelar = {r: 4, c: 1};
    if (nM) wr.grafico = {
      titulo: 'Receita por mês: cobrança em US$ × cobrança em R$ (em US$)',
      col: ya - 1,
      lin: R0 + anos.length + 1,
      cat: "'Resumo mensal'!$A$" + R0 + ':$A$' + R1,
      catV: meses.map(k => engXlsxSerial(k)),
      series: [{nome: "'Resumo mensal'!$B$4", nomeV: 'Cobrança em US$', ref: "'Resumo mensal'!$B$" + R0 + ':$B$' + R1, v: meses.map((k, i) => wr.v(R0 + i, 2)), cor: '3A3A3A'}, {nome: "'Resumo mensal'!$C$4", nomeV: 'Cobrança em R$ (em US$)', ref: "'Resumo mensal'!$C$" + R0 + ':$C$' + R1, v: meses.map((k, i) => wr.v(R0 + i, 3)), cor: 'CC0000'}]
    };

    /* ---- Notas ---- */
    var wn = engXlsxFolha('Notas');
    var notas = [['Como foi feito', 1], ['Fonte: o EARL Forecast' + (info.arquivo ? ' (' + info.arquivo + ')' : '') + ', em ' + info.quando + ': ' + D.grupos.reduce((s, g) => s + g.cts.length, 0) + ' contrato(s) e ' + D.ops.length + ' operação(ões). A receita sai do mesmo cálculo da aba Indicadores, operação por operação e item PPU por item PPU.'], ['Cada item PPU tem preço em US$ ou em R$ (alguns têm os dois). A parte com preço em US$ vai para a linha "Cobrança em US$"; a parte com preço em R$ vai para "Cobrança em R$", convertida para US$ pelo câmbio do mês da operação.'], ['Mês: operação realizada (com o consumo lançado) entra no mês da data do serviço; operação prevista entra no mês do último dia da operação (a conclusão prevista).' + (D.semData ? ' ' + D.semData + ' operação(ões) sem data ficaram de fora.' : '')], ['Risco: é a receita esperada, como nos Indicadores. Operação prevista = valor × (1 − risco da linha) × (1 − risco da operação); realizada = valor × (1 − risco da operação). Operação com risco de 100% entra com zero (' + D.ops.filter(o => o.f === 0).length + ' operação(ões)). Operações canceladas não entram.'], ['Ajuste para o valor da planilha: itens AJ+ e AJ− (US$ 1 cada) que estão nas operações para a receita bater com a planilha do contrato. Não são cobrança em R$ nem em US$ de um serviço; por isso ficam numa linha própria (só nos contratos que têm).'], ['Câmbio: o do app (💱 Câmbio)' + (cbIni ? ', de ' + mesTxt(cbIni.ano, cbIni.mes) + ' a ' + mesTxt(cbFim.ano, cbFim.mes) : ': nenhum lançado (os valores em R$ não entram em US$)') + '. Mês sem câmbio usa o do último mês anterior com câmbio (antes do primeiro, o do primeiro), a mesma regra do app. Na aba Câmbio dá para trocar o câmbio: a linha "Cobrança em R$" e os totais mudam junto (o app continua com o câmbio dele).'], ['Grupos: os grupos dos cards da página inicial do app' + (D.grupos.some(g => g.nome === 'Sem grupo') ? '; contrato fora de grupo fica em "Sem grupo"' : '') + '.'], [''], ['Abas', 1], ['Receita por mês: cada contrato com uma linha para a cobrança em US$, uma para a cobrança em R$ (em US$), o ajuste (quando há) e o total; totais por grupo, total geral e a parte cobrada em R$.'], ['Resumo mensal: todos os contratos somados por mês e por ano, com o valor em R$ original e o câmbio, e o gráfico US$ × R$.'], ['Operações: uma linha por operação (sonda, poço, data, situação, risco), com o valor em R$ original. Tem filtro: dá para ver só realizadas, só um contrato etc.'], ['Câmbio: o câmbio de cada mês.'], [''], ['Cores: números em azul vêm do app (ou podem ser trocados, no caso do câmbio); números em preto são fórmulas.']];
    notas.forEach((n, i) => {
      if (n[0]) wn.set(i + 1, 1, n[0], n[1] ? {b: 1, sz: 11, wrap: 1, va: 'top'} : {wrap: 1, va: 'top'});
    });
    wn.larg = {1: 140};
    return {
      folhas: [ws, wo, wr, wc, wn],
      total: ws.v(tg.tot, colTot),
      meses
    };
  };

  /* ---- 3. o arquivo .xlsx (XML do Office + zip) ---- */
  var engXmlEsc = s => String(s == null ? '' : s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F￾￿]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  var engXlsxMontar = folhas => {
    var NS = 'http://schemas.openxmlformats.org/',
      XH = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    var fonts = ['0|0|10|000000'],
      fills = ['none', 'gray125'],
      bords = ['', 'top'],
      fmts = [],
      xfs = ['0|0|0|0|||'];
    var achar = (l, k) => {
      var i = l.indexOf(k);
      if (i < 0) {
        l.push(k);
        i = l.length - 1;
      }
      return i;
    };
    var xf = s => {
      if (!s) return 0;
      var fo = achar(fonts, [s.b ? 1 : 0, s.i ? 1 : 0, s.sz || 10, s.cor || '000000'].join('|'));
      var fi = s.fundo ? achar(fills, s.fundo) : 0;
      var bo = s.bt ? 1 : 0;
      var nf = s.fmt ? 164 + achar(fmts, s.fmt) : 0;
      return achar(xfs, [fo, fi, bo, nf, s.al || '', s.va || '', s.wrap ? 1 : ''].join('|'));
    };
    var arqs = [],
      tiposSobr = [],
      defNomes = [];
    folhas.forEach((sh, n) => {
      var ref = (r, c) => engXlsxCol(c) + r;
      var linhas = [];
      for (var r = 1; r <= sh.maxR; r++) {
        var cs = [];
        for (var c = 1; c <= sh.maxC; c++) {
          var x = sh.cel[r + ',' + c];
          if (!x) continue;
          var s = xf(x.s),
            sa = s ? ' s="' + s + '"' : '',
            a = ref(r, c);
          if (x.f) {
            var num = typeof x.v === 'number' && isFinite(x.v);
            cs.push('<c r="' + a + '"' + sa + (num ? '' : ' t="str"') + '><f>' + engXmlEsc(x.f) + '</f><v>' + (num ? String(x.v) : engXmlEsc(x.v)) + '</v></c>');
          } else if (typeof x.v === 'number' && isFinite(x.v)) cs.push('<c r="' + a + '"' + sa + '><v>' + String(x.v) + '</v></c>');else if (x.v != null && x.v !== '') cs.push('<c r="' + a + '"' + sa + ' t="inlineStr"><is><t xml:space="preserve">' + engXmlEsc(x.v) + '</t></is></c>');else if (s) cs.push('<c r="' + a + '"' + sa + '/>');
        }
        if (cs.length || sh.alt[r]) linhas.push('<row r="' + r + '"' + (sh.alt[r] ? ' ht="' + sh.alt[r] + '" customHeight="1"' : '') + '>' + cs.join('') + '</row>');
      }
      var vw = '<sheetView workbookViewId="0"' + (n === 0 ? ' tabSelected="1"' : '') + (sh.zoom ? ' zoomScale="' + sh.zoom + '" zoomScaleNormal="' + sh.zoom + '"' : '') + '>';
      if (sh.congelar && (sh.congelar.r || sh.congelar.c)) {
        var fr = sh.congelar.r,
          fc = sh.congelar.c,
          pn = fr && fc ? 'bottomRight' : fr ? 'bottomLeft' : 'topRight';
        vw += '<pane' + (fc ? ' xSplit="' + fc + '"' : '') + (fr ? ' ySplit="' + fr + '"' : '') + ' topLeftCell="' + ref(fr + 1, fc + 1) + '" activePane="' + pn + '" state="frozen"/><selection pane="' + pn + '" activeCell="' + ref(fr + 1, fc + 1) + '" sqref="' + ref(fr + 1, fc + 1) + '"/>';
      }
      vw += '</sheetView>';
      var cols = Object.keys(sh.larg).map(Number).sort((a, b) => a - b).map(c => '<col min="' + c + '" max="' + c + '" width="' + sh.larg[c] + '" customWidth="1"/>').join('');
      var xml = XH + '<worksheet xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + NS + 'officeDocument/2006/relationships">' + (sh.paisagem ? '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' : '') + '<dimension ref="A1:' + ref(sh.maxR, sh.maxC) + '"/><sheetViews>' + vw + '</sheetViews><sheetFormatPr defaultRowHeight="13.2"/>' + (cols ? '<cols>' + cols + '</cols>' : '') + '<sheetData>' + linhas.join('') + '</sheetData>' + (sh.filtro ? '<autoFilter ref="' + sh.filtro + '"/>' : '') + '<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>' + (sh.paisagem ? '<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>' : '') + (sh.grafico ? '<drawing r:id="rId1"/>' : '') + '</worksheet>';
      arqs.push({nome: 'xl/worksheets/sheet' + (n + 1) + '.xml', txt: xml});
      tiposSobr.push(['/xl/worksheets/sheet' + (n + 1) + '.xml', 'application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml']);
      var qn = "'" + sh.nome.replace(/'/g, "''") + "'";
      if (sh.filtro) defNomes.push('<definedName name="_xlnm._FilterDatabase" localSheetId="' + n + '" hidden="1">' + engXmlEsc(qn + '!' + sh.filtro.replace(/([A-Z]+)(\d+)/g, '$$$1$$$2')) + '</definedName>');
      if (sh.titulos) defNomes.push('<definedName name="_xlnm.Print_Titles" localSheetId="' + n + '">' + engXmlEsc(qn + '!$' + sh.titulos + ':$' + sh.titulos) + '</definedName>');
      if (sh.grafico) {
        var g = sh.grafico,
          k = 'chart' + (n + 1);
        arqs.push({nome: 'xl/worksheets/_rels/sheet' + (n + 1) + '.xml.rels', txt: XH + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + NS + 'officeDocument/2006/relationships/drawing" Target="../drawings/drawing' + (n + 1) + '.xml"/></Relationships>'});
        arqs.push({nome: 'xl/drawings/drawing' + (n + 1) + '.xml', txt: XH + '<xdr:wsDr xmlns:xdr="' + NS + 'drawingml/2006/spreadsheetDrawing" xmlns:a="' + NS + 'drawingml/2006/main"><xdr:oneCellAnchor><xdr:from><xdr:col>' + g.col + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>' + g.lin + '</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="9360000" cy="3240000"/><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Gráfico 1"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="' + NS + 'drawingml/2006/chart"><c:chart xmlns:c="' + NS + 'drawingml/2006/chart" xmlns:r="' + NS + 'officeDocument/2006/relationships" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>'});
        arqs.push({nome: 'xl/drawings/_rels/drawing' + (n + 1) + '.xml.rels', txt: XH + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + NS + 'officeDocument/2006/relationships/chart" Target="../charts/' + k + '.xml"/></Relationships>'});
        var cache = (vs, fmt) => '<c:numCache><c:formatCode>' + engXmlEsc(fmt) + '</c:formatCode><c:ptCount val="' + vs.length + '"/>' + vs.map((v, i) => '<c:pt idx="' + i + '"><c:v>' + String(v) + '</c:v></c:pt>').join('') + '</c:numCache>';
        var titulo = (t, sz) => '<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:pPr><a:defRPr sz="' + sz + '" b="1"/></a:pPr><a:r><a:rPr lang="pt-BR" sz="' + sz + '" b="1"/><a:t>' + engXmlEsc(t) + '</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>';
        var ser = g.series.map((s, i) => '<c:ser><c:idx val="' + i + '"/><c:order val="' + i + '"/><c:tx><c:strRef><c:f>' + engXmlEsc(s.nome) + '</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>' + engXmlEsc(s.nomeV) + '</c:v></c:pt></c:strCache></c:strRef></c:tx><c:spPr><a:solidFill><a:srgbClr val="' + s.cor + '"/></a:solidFill></c:spPr><c:invertIfNegative val="0"/><c:cat><c:numRef><c:f>' + engXmlEsc(g.cat) + '</c:f>' + cache(g.catV, 'mmm/yy') + '</c:numRef></c:cat><c:val><c:numRef><c:f>' + engXmlEsc(s.ref) + '</c:f>' + cache(s.v, 'General') + '</c:numRef></c:val></c:ser>').join('');
        arqs.push({nome: 'xl/charts/' + k + '.xml', txt: XH + '<c:chartSpace xmlns:c="' + NS + 'drawingml/2006/chart" xmlns:a="' + NS + 'drawingml/2006/main" xmlns:r="' + NS + 'officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart>' + titulo(g.titulo, 1200) + '<c:autoTitleDeleted val="0"/><c:plotArea><c:layout/><c:barChart><c:barDir val="col"/><c:grouping val="stacked"/><c:varyColors val="0"/>' + ser + '<c:gapWidth val="60"/><c:overlap val="100"/><c:axId val="10"/><c:axId val="100"/></c:barChart><c:catAx><c:axId val="10"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:numFmt formatCode="mmm/yy" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="100"/><c:crosses val="autoZero"/><c:auto val="0"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx><c:valAx><c:axId val="100"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="E0E0E0"/></a:solidFill></a:ln></c:spPr></c:majorGridlines>' + titulo('US$', 900) + '<c:numFmt formatCode="#,##0" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="10"/><c:crosses val="autoZero"/><c:crossBetween val="between"/></c:valAx></c:plotArea><c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="900"><a:latin typeface="Arial"/></a:defRPr></a:pPr><a:endParaRPr lang="pt-BR"/></a:p></c:txPr></c:chartSpace>'});
        tiposSobr.push(['/xl/drawings/drawing' + (n + 1) + '.xml', 'application/vnd.openxmlformats-officedocument.drawing+xml'], ['/xl/charts/' + k + '.xml', 'application/vnd.openxmlformats-officedocument.drawingml.chart+xml']);
      }
    });
    var fontXml = fonts.map(k => {
      var p = k.split('|');
      return '<font>' + (p[0] === '1' ? '<b/>' : '') + (p[1] === '1' ? '<i/>' : '') + '<sz val="' + p[2] + '"/><color rgb="FF' + p[3] + '"/><name val="Arial"/><family val="2"/></font>';
    }).join('');
    var fillXml = fills.map(k => k === 'none' || k === 'gray125' ? '<fill><patternFill patternType="' + k + '"/></fill>' : '<fill><patternFill patternType="solid"><fgColor rgb="FF' + k + '"/><bgColor indexed="64"/></patternFill></fill>').join('');
    var bordXml = bords.map(k => '<border><left/><right/>' + (k === 'top' ? '<top style="thin"><color rgb="FFBFBFBF"/></top>' : '<top/>') + '<bottom/><diagonal/></border>').join('');
    var xfXml = xfs.map(k => {
      var p = k.split('|'),
        al = p[4] || p[5] || p[6];
      return '<xf numFmtId="' + p[3] + '" fontId="' + p[0] + '" fillId="' + p[1] + '" borderId="' + p[2] + '" xfId="0"' + (p[3] !== '0' ? ' applyNumberFormat="1"' : '') + (p[0] !== '0' ? ' applyFont="1"' : '') + (p[1] !== '0' ? ' applyFill="1"' : '') + (p[2] !== '0' ? ' applyBorder="1"' : '') + (al ? ' applyAlignment="1"><alignment' + (p[4] ? ' horizontal="' + p[4] + '"' : '') + (p[5] ? ' vertical="' + p[5] + '"' : '') + (p[6] ? ' wrapText="1"' : '') + '/></xf>' : '/>');
    }).join('');
    arqs.push({nome: 'xl/styles.xml', txt: XH + '<styleSheet xmlns="' + NS + 'spreadsheetml/2006/main">' + (fmts.length ? '<numFmts count="' + fmts.length + '">' + fmts.map((f, i) => '<numFmt numFmtId="' + (164 + i) + '" formatCode="' + engXmlEsc(f) + '"/>').join('') + '</numFmts>' : '') + '<fonts count="' + fonts.length + '">' + fontXml + '</fonts><fills count="' + fills.length + '">' + fillXml + '</fills><borders count="' + bords.length + '">' + bordXml + '</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="' + xfs.length + '">' + xfXml + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'});
    arqs.push({nome: 'xl/workbook.xml', txt: XH + '<workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + NS + 'officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets>' + folhas.map((sh, n) => '<sheet name="' + engXmlEsc(sh.nome) + '" sheetId="' + (n + 1) + '" r:id="rId' + (n + 1) + '"/>').join('') + '</sheets>' + (defNomes.length ? '<definedNames>' + defNomes.join('') + '</definedNames>' : '') + '<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>'});
    arqs.push({nome: 'xl/_rels/workbook.xml.rels', txt: XH + '<Relationships xmlns="' + NS + 'package/2006/relationships">' + folhas.map((sh, n) => '<Relationship Id="rId' + (n + 1) + '" Type="' + NS + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (n + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (folhas.length + 1) + '" Type="' + NS + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'});
    arqs.push({nome: '_rels/.rels', txt: XH + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + NS + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="' + NS + 'package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'});
    var agora = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    arqs.push({nome: 'docProps/core.xml', txt: XH + '<cp:coreProperties xmlns:cp="' + NS + 'package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Receita por contrato e mês (US$ e R$)</dc:title><dc:creator>EARL Forecast</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">' + agora + '</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">' + agora + '</dcterms:modified></cp:coreProperties>'});
    tiposSobr.push(['/xl/workbook.xml', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml'], ['/xl/styles.xml', 'application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml'], ['/docProps/core.xml', 'application/vnd.openxmlformats-package.core-properties+xml']);
    arqs.unshift({nome: '[Content_Types].xml', txt: XH + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' + tiposSobr.map(t => '<Override PartName="' + t[0] + '" ContentType="' + t[1] + '"/>').join('') + '</Types>'});
    return arqs;
  };
  var ENG_CRC32 = null;
  var engCrc32 = u8 => {
    if (!ENG_CRC32) {
      ENG_CRC32 = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1;
        ENG_CRC32[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) crc = ENG_CRC32[(crc ^ u8[i]) & 255] ^ crc >>> 8;
    return (crc ^ 0xFFFFFFFF) >>> 0;
  };
  // comprime com o próprio navegador (deflate); sem suporte, o arquivo vai sem compressão (o Excel abre do mesmo jeito)
  var engDeflate = async u8 => {
    try {
      if (window.EARL_XLSX_SEM_COMPRESSAO || typeof CompressionStream !== 'function') return null;
      var st = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(st).arrayBuffer());
    } catch (e) {
      return null;
    }
  };
  var engXlsxZip = async arqs => {
    var enc = new TextEncoder(),
      partes = [],
      central = [],
      ofs = 0;
    var d = new Date(),
      dosT = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1,
      dosD = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
    for (var i = 0; i < arqs.length; i++) {
      var nome = enc.encode(arqs[i].nome),
        dados = enc.encode(arqs[i].txt);
      var crc = engCrc32(dados),
        comp = await engDeflate(dados),
        met = comp && comp.length < dados.length ? 8 : 0,
        corpo = met ? comp : dados;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true);
      h.setUint16(4, 20, true);
      h.setUint16(6, 0x0800, true);
      h.setUint16(8, met, true);
      h.setUint16(10, dosT, true);
      h.setUint16(12, dosD, true);
      h.setUint32(14, crc, true);
      h.setUint32(18, corpo.length, true);
      h.setUint32(22, dados.length, true);
      h.setUint16(26, nome.length, true);
      partes.push(new Uint8Array(h.buffer), nome, corpo);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true);
      c.setUint16(4, 20, true);
      c.setUint16(6, 20, true);
      c.setUint16(8, 0x0800, true);
      c.setUint16(10, met, true);
      c.setUint16(12, dosT, true);
      c.setUint16(14, dosD, true);
      c.setUint32(16, crc, true);
      c.setUint32(20, corpo.length, true);
      c.setUint32(24, dados.length, true);
      c.setUint16(28, nome.length, true);
      c.setUint32(42, ofs, true);
      central.push(new Uint8Array(c.buffer), nome);
      ofs += 30 + nome.length + corpo.length;
    }
    var tamC = central.reduce((s, p) => s + p.length, 0);
    var e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true);
    e.setUint16(8, arqs.length, true);
    e.setUint16(10, arqs.length, true);
    e.setUint32(12, tamC, true);
    e.setUint32(16, ofs, true);
    var todas = partes.concat(central, [new Uint8Array(e.buffer)]);
    var out = new Uint8Array(todas.reduce((s, p) => s + p.length, 0)),
      p = 0;
    todas.forEach(x => {
      out.set(x, p);
      p += x.length;
    });
    return out;
  };
  // para os testes: monta a planilha dos contratos `ids` sem baixar (bytes, nome e total)
  window.engRxGerar = async ids => {
    var quando = engCarimboArq();
    var D = engRxDados(ids);
    if (!D.ops.length) throw new Error('nenhuma operação com data nos contratos marcados');
    var P = engRxPlanilha(D, {arquivo: engShArqAberto(), quando: new Date().toLocaleString('pt-BR', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'})});
    var bytes = await engXlsxZip(engXlsxMontar(P.folhas));
    return {bytes, nome: 'EARL_FORECAST_RECEITA_USD_BRL_' + quando + '.xlsx', total: P.total, totalApp: D.total, ops: D.ops.length};
  };

  /* ---- 4. a janela: escolher os contratos e baixar ---- */
  var engRxAbrir = () => {
    var ativos = engContratos.slice();
    var pac = engPacoteGerencial(ativos.map(c => c.id), '');
    var nOps = {},
      rec = {};
    pac.operacoes.forEach(o => {
      nOps[o.contratoId] = (nOps[o.contratoId] || 0) + 1;
      var f = o.risco >= 100 ? 0 : 1 - (Number(o.risco) || 0) / 100;
      rec[o.contratoId] = (rec[o.contratoId] || 0) + f * (o.realizado ? (o.receita || {}).usd || 0 : ((o.previsto || {}).receita || {}).usd || 0);
    });
    var grDe = {};
    engCardsLista(engContratos).forEach(it => {
      if (it.tipo === 'gr') (it.g.cts || []).forEach(c => {
        if (!(c.id in grDe)) grDe[c.id] = it.g.nome || '';
      });
    });
    var linhas = [];
    engCardsLista(engContratos).forEach(it => {
      (it.tipo === 'gr' ? it.g.cts || [] : [it.ct]).forEach(c => {
        if (c && !linhas.some(l => l.id === c.id)) linhas.push({id: c.id, nome: c.name || '', cliente: c.clientName || '', grupo: grDe[c.id] || '', ops: nOps[c.id] || 0, rec: rec[c.id] || 0});
      });
    });
    ativos.forEach(c => {
      if (!linhas.some(l => l.id === c.id)) linhas.push({id: c.id, nome: c.name || '', cliente: c.clientName || '', grupo: grDe[c.id] || '', ops: nOps[c.id] || 0, rec: rec[c.id] || 0});
    });
    setEngRx({linhas, sel: linhas.filter(l => l.ops).map(l => l.id), gerando: false, feito: '', erro: ''});
  };
  var engRxBaixar = async () => {
    var g = engRx;
    if (!g || !g.sel.length || g.gerando) return;
    setEngRx(x => x && {...x, gerando: true, erro: ''});
    try {
      var r = await window.engRxGerar(g.linhas.filter(l => g.sel.includes(l.id)).map(l => l.id));
      forceDownload([new File([r.bytes], r.nome, {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})]);
      setEngRx(x => x && {...x, gerando: false, feito: r.nome});
    } catch (e) {
      console.error('receita US$/R$', e);
      setEngRx(x => x && {...x, gerando: false, erro: String(e && e.message || e)});
    }
  };
  var renderEngRx = () => {
    var g = engRx;
    if (!g) return null;
    var fechar = () => setEngRx(null);
    var set = patch => setEngRx(x => x && {...x, ...patch});
    var marcar = id => set({sel: g.sel.includes(id) ? g.sel.filter(y => y !== id) : [...g.sel, id]});
    var todos = g.linhas.length > 0 && g.sel.length === g.linhas.length;
    var nOpsSel = g.linhas.filter(l => g.sel.includes(l.id)).reduce((s, l) => s + l.ops, 0);
    var temGr = g.linhas.some(l => l.grupo);
    var usd = v => 'US$ ' + Number(v || 0).toLocaleString('pt-BR', {maximumFractionDigits: 0});
    return engH("div", {
      className: "overlay",
      style: {zIndex: 300},
      onClick: e => {} // só fecha pelos botões
    }, engH("div", {
      className: "modal ec-modal eng-rx",
      onClick: e => e.stopPropagation()
    }, engH("div", {
      className: "modal-title"
    }, engH("span", null, "💲 Receita por contrato e mês (US$ e R$)"), engH("button", {
      className: "modal-close",
      onClick: fechar
    }, "\xD7")), engH("div", {
      className: "ec-imp-ajuda"
    }, "Baixa uma planilha Excel com a receita de cada contrato, ", engH("b", null, "mês a mês, tudo em US$"), ", em linhas separadas: o que é ", engH("b", null, "cobrado em US$"), " (itens com preço em dólar) e o que é ", engH("b", null, "cobrado em R$"), " (itens com preço em reais, convertidos pelo câmbio do mês), e o ajuste AJ+/AJ− quando o contrato tem. É a receita esperada dos Indicadores (com o risco). Vêm também o resumo por mês com o gráfico, a lista das operações e o câmbio."), engH("div", {
      className: "tbl-scroll"
    }, engH("table", {
      className: "db-table eng-rx-tab",
      "data-tf": "0"
    }, engH("thead", null, engH("tr", null, engH("th", null, engH("input", {
      type: "checkbox",
      className: "eng-rx-todos",
      checked: todos,
      onChange: () => set({sel: todos ? [] : g.linhas.map(l => l.id)}),
      "aria-label": "Marcar todos"
    })), temGr && engH("th", null, "Grupo"), engH("th", null, "Contrato"), engH("th", null, "Cliente"), engH("th", null, "Operações"), engH("th", null, "Receita esperada"))), engH("tbody", null, g.linhas.map(l => {
      var on = g.sel.includes(l.id);
      return engH("tr", {
        key: l.id,
        className: on ? 'ec-imp-on' : '',
        style: {cursor: 'pointer'},
        onClick: e => {
          if (e.target.tagName !== 'INPUT') marcar(l.id);
        }
      }, engH("td", null, engH("input", {
        type: "checkbox",
        className: "eng-rx-cb",
        checked: on,
        onChange: () => marcar(l.id),
        "aria-label": 'Incluir ' + l.nome
      })), temGr && engH("td", null, l.grupo ? '🗂 ' + l.grupo : '—'), engH("td", null, engH("b", null, l.nome)), engH("td", null, l.cliente || '—'), engH("td", {className: "ec-num"}, l.ops), engH("td", {className: "ec-num"}, usd(l.rec)));
    })))), engH("div", {
      className: "eng-expsel-nome"
    }, engH("span", null, "Arquivo"), engH("code", {
      className: "eng-rx-arqnome"
    }, 'EARL_FORECAST_RECEITA_USD_BRL_' + engCarimboArq() + '.xlsx'), !engCambioLista().length && engH("em", {
      className: "eng-rx-semcb"
    }, '⚠ Nenhum câmbio lançado (💱 Câmbio): os valores em R$ não entram em US$, como nos Indicadores.'), g.feito && engH("em", {
      className: "eng-rx-feito"
    }, '✓ Baixado: ' + g.feito), g.erro && engH("em", {
      className: "eng-rx-erro"
    }, '⚠ Não foi possível gerar a planilha: ' + g.erro)), engH("div", {
      className: "ec-foot"
    }, engH("span", null, g.sel.length + ' de ' + g.linhas.length + ' contrato(s) · ' + nOpsSel + ' operação(ões)'), engH("span", {
      style: {flex: 1}
    }), engH("button", {
      className: "btn-o",
      onClick: fechar
    }, g.feito ? "Fechar" : "Cancelar"), engH("button", {
      className: "btn-r eng-rx-ok",
      disabled: !g.sel.length || !nOpsSel || g.gerando,
      onClick: () => engRxBaixar()
    }, g.gerando ? 'Gerando…' : !g.sel.length ? 'Marque um contrato' : !nOpsSel ? 'Sem operações nos marcados' : '⬇ Baixar a planilha (Excel)'))));
  };
  /* ================= fim e35 ================= */
