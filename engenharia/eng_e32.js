  /* ================= e32 (pedido do Hugo, 04/12/2026) ================= */

  /* ---- Química e casing em contingência: cenário alternativo, sem risco e sem backup ----
     Pedido: "os produtos assinalados como contingência não devem ter um percentual de risco individual, devem ser
     contabilizados para o consumo sem back up, porém deve ser levado em consideração toda a operação para o cálculo
     da química necessária". Ex.: D-Air 50 gal firme + D-Air 80 gal em contingência na mesma operação = um dos dois
     cenários acontece. Firme: 50 + 50 (BU) = 100; contingência: 80 + 0 (BU) = 80. Necessário = 100 (o maior; atende
     os dois). Itens PPU (e pessoal/equipamentos) continuam com o risco de cada linha.
     Decisão do Hugo (pergunta desta entrega): no COGS e no consumo previsto entra o MAIOR cenário, sem backup
     (no exemplo, 80 gal).
     - por operação e produto: firme = Σ linhas sem contingência; cont = Σ linhas em contingência;
       consumo (COGS, Indicadores, planilha, inventário) = max(firme, cont);
       necessidade do handover = max(firme × (1 + backup), cont), somada operação a operação (hoCalc, patch_e32.py).
     - na operação inteira em contingência, as linhas não podem ter contingência individual (evita contar o risco duas
       vezes): a caixinha das linhas fica bloqueada, marcar a operação desmarca as linhas e salvar limpa as antigas. */
  var engCenK = n => n && n.sap ? 's:' + String(n.sap).trim() : 'n:' + normNome(n && (n.name || n.nome) || '');
  // produtos de uma lista (chems/casingNeeds): [{k, sap, name, unit, f (firme), c (contingência), qty = max(f, c)}]
  var engCenMat = lista => {
    var m = new Map();
    (lista || []).forEach(n => {
      if (!n || !(n.sap || n.name)) return;
      var q = engNum(n.qty) || 0;
      var k = engCenK(n);
      var x = m.get(k) || {
        k,
        sap: n.sap || '',
        name: n.name || n.sap || '',
        unit: n.unit || '',
        f: 0,
        c: 0
      };
      if (n.cont) x.c += q;else x.f += q;
      m.set(k, x);
    });
    return [...m.values()].map(x => ({
      ...x,
      qty: Math.max(x.f, x.c)
    }));
  };
  // a lista já resolvida (uma linha por produto, quantidade = o maior cenário, sem contingência): é o que entra no
  // COGS e no consumo previsto
  var engMatCen = lista => engCenMat(lista).filter(x => x.qty > 0).map(x => ({
    sap: x.sap,
    name: x.name,
    unit: x.unit,
    qty: x.qty,
    qFirme: x.f,
    qCont: x.c
  }));
  /* necessidade de uma linha do handover (e34, correção pedida pelo Hugo, 07/12/2026). Pedido: "o app soma o cenário
     firme + BU e ainda soma o cenário de contingência sem BU, quando deveria prever apenas para cobrir o pior cenário,
     o que atende as operações simultaneamente com a menor quantidade de produto possível"; e depois: "em uma mesma
     operação, uma química que tem um cenário firme e uma contingência: considerar o pior cenário (50 firme, BU 100%, e
     80 de contingência na mesma operação = 100 galões); quando houver mais de um cenário na mesma operação, na mesma
     química, considerar o consumo do cenário firme; e numa sequência de operações, todo o backup de uma operação
     anterior deve ser considerado como estoque para a próxima operação".
     Antes (e32/e33) era Σ por operação de max(firme × (1 + backup), contingência): o backup de cada operação se
     somava e, com o firme numa operação e a contingência noutra, os dois cenários também. Agora, por produto, com as
     operações do handover em ordem de data (k = 1, 2, …):
       pior cenário da operação  R_k = max(firme_k × (1 + backup), contingência_k)   (contingência sem backup)
       consumo da operação       C_k = firme_k; sem firme (operação inteira ou linha só em contingência) = contingência_k
       necessidade               = max sobre k de (C_1 + … + C_(k−1) + R_k)
     ou seja: o que sobra de uma operação (o backup que não foi usado) é o estoque da próxima. Exemplos (BU 100%):
     50 firme + 80 cont. na mesma operação → 100; operação 1 com 50 firme e operação 2 inteira em contingência com 80
     → max(100, 50 + 80) = 130; duas operações com 50 firme cada → max(100, 50 + 100) = 150 (antes 200). */
  var engHoR2 = v => Math.round((Number(v) || 0) * 100) / 100;
  // as operações em ordem de data (a mesma ordem da lista do handover)
  var engHoOrdOps = ops => [...(ops || [])].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.well || '').localeCompare(String(b.well || '')));
  // a conta passo a passo: {nec, cons (consumo previsto), passos [{id, f, c, r, cons, antes, tot, porCont}], pico, bu}
  var engNecSeq = (it, bu, ordem) => {
    var b = Number(bu) || 0,
      fb = 1 + b / 100;
    var po = it && it.porOp;
    if (!po || !Object.keys(po).length) {
      var pv = Number(it && it.previsto) || 0;
      return {
        nec: engHoR2(pv * fb),
        cons: engHoR2(pv),
        passos: [],
        pico: null,
        bu: b
      };
    }
    var ids = (ordem || []).filter(id => po[id]);
    Object.keys(po).forEach(id => {
      if (!ids.includes(id)) ids.push(id);
    });
    var antes = 0,
      nec = 0,
      pico = null,
      passos = [];
    ids.forEach(id => {
      var f = Number(po[id].f) || 0,
        c = Number(po[id].c) || 0;
      if (!f && !c) return;
      var rf = f * fb,
        r = Math.max(rf, c);
      var p = {
        id,
        f,
        c,
        r: engHoR2(r),
        cons: f > 0 ? f : c,
        antes: engHoR2(antes),
        tot: engHoR2(antes + r),
        porCont: c > rf + 1e-9
      };
      passos.push(p);
      if (p.tot > nec + 1e-9) {
        nec = p.tot;
        pico = p;
      }
      antes += p.cons;
    });
    return {
      nec: engHoR2(nec),
      cons: engHoR2(antes),
      passos,
      pico,
      bu: b
    };
  };
  var engNecCen = (it, bu, ordem) => engNecSeq(it, bu, ordem).nec;
  // "Copiar previsto → solicitado": a mesma conta sem o backup (o hoCalc guarda em necSemBu)
  var engConsCen = it => it && it.necSemBu != null ? it.necSemBu : engNecSeq(it, 0).nec;
  // como o consumo total foi calculado (o passo que dá o maior valor), para conferir na tela, no Excel e no e-mail:
  // "50 consumido nas operações anteriores + contingência 80 (sem backup) na operação 10/12 X2 → 130"
  var engCalcTxt = (sq, ops) => {
    var p = sq && sq.pico;
    if (!p) return '';
    var j = (ops || []).find(o => o.id === p.id);
    var rot = j ? (j.date ? fmtD(j.date) + ' ' : '') + (engNomeOp(j) || j.well || '') + (j.contingencia ? ' (contingência)' : '') : '';
    var fbTxt = 'firme ' + fmtNum(p.f) + (sq.bu ? ' + backup ' + fmtNum(sq.bu) + '% = ' + fmtNum(engHoR2(p.f * (1 + sq.bu / 100))) : '');
    var oper = p.porCont ? 'contingência ' + fmtNum(p.c) + ' (sem backup)' + (p.f > 0 ? ', maior que o ' + fbTxt : '') : fbTxt + (p.c > 0 ? ', que cobre a contingência ' + fmtNum(p.c) : '');
    return (p.antes > 0 ? fmtNum(p.antes) + ' consumido nas operações anteriores + ' : '') + oper + (rot ? ' na operação ' + rot : '') + (p.antes > 0 ? ' → ' + fmtNum(p.tot) : '');
  };
  // selo da linha do handover (químicas e casing) com contingência: o firme e a contingência; a conta do consumo total
  // (calc) fica no título e na prévia do embarque, logo acima
  var engCenTag = q => q && Number(q.contQ) > 0 ? engH("div", {
    className: "eng-cen-tag",
    title: 'Consumo total (pior cenário): em cada operação, o maior entre o firme + backup e a contingência (sem backup); numa sequência de operações, o que sobra de uma operação (o backup) é o estoque da próxima.' + (q.calc ? ' Aqui: ' + q.calc + '.' : '')
  }, 'firme ' + fmtNum(q.previsto) + ' · contingência ' + fmtNum(q.contQ) + (q.uom ? ' ' + q.uom : '')) : null;

  /* ---- operação inteira em contingência: sem contingência nas linhas ---- */
  var ENG_CONT_LIN = ['ppuNeeds', 'chems', 'casingNeeds', 'peopleNeeds', 'equipNeeds'];
  var engContBloq = d => d && d.contingencia ? 'A operação inteira já está em contingência: as linhas não podem ter contingência individual (para não contar o risco duas vezes).' : null;
  var engNContLin = d => ENG_CONT_LIN.reduce((a, k) => a + (Array.isArray(d && d[k]) ? d[k].filter(n => n && n.cont).length : 0), 0);
  // as listas da operação sem a contingência das linhas (o que muda; {} se nada)
  var engSemContLinhas = d => {
    var o = {};
    ENG_CONT_LIN.forEach(k => {
      if (!Array.isArray(d && d[k]) || !d[k].some(n => n && n.cont)) return;
      o[k] = d[k].map(n => {
        if (!n || !n.cont) return n;
        var m = {
          ...n,
          cont: false
        };
        delete m.chance;
        return m;
      });
    });
    return o;
  };
  // ao salvar: operação em contingência não guarda linha em contingência
  var engContLimpo = d => d && d.contingencia && engNContLin(d) ? {
    ...d,
    ...engSemContLinhas(d)
  } : d;
  // marcar a caixa "Operação em contingência": desmarca a contingência das linhas (e avisa)
  var engMarcarOpCont = v => setPlanDraft(x => {
    if (!x) return x;
    var n = v ? engNContLin(x) : 0;
    if (n) {
      setOkMsg(n + ' linha(s) deixaram de ser contingência individual: a operação inteira ficou em contingência');
      setTimeout(() => setOkMsg(''), 6000);
    }
    return {
      ...x,
      contingencia: v,
      ...(n ? engSemContLinhas(x) : {})
    };
  });
  // aviso na seção "Previsão de recursos" da operação em contingência que ainda tem linhas em contingência (de antes)
  var engContBloqAviso = d => {
    var n = d && d.contingencia ? engNContLin(d) : 0;
    return n ? engH("div", {
      className: "ec-aviso eng-cont-bloq"
    }, engContBloq(d) + ' ' + n + ' linha(s) ainda estão marcadas; ao salvar, elas deixam de ser contingência individual. ', engH("button", {
      type: "button",
      className: "btn-o eng-cont-bloq-ok",
      onClick: () => setPlanDraft(x => x ? {
        ...x,
        ...engSemContLinhas(x)
      } : x)
    }, "Desmarcar agora")) : null;
  };
