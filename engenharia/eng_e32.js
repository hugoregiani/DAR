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
  // necessidade de uma linha do handover: Σ por operação de max(firme × (1 + backup), contingência)
  var engNecCen = (it, bu) => {
    var f = 1 + (Number(bu) || 0) / 100;
    var po = it && it.porOp;
    if (!po || !Object.keys(po).length) return (Number(it && it.previsto) || 0) * f;
    return Object.values(po).reduce((a, p) => a + Math.max((p.f || 0) * f, p.c || 0), 0);
  };
  // consumo previsto de uma linha do handover (sem backup): Σ por operação do maior cenário, max(firme, contingência)
  var engConsCen = it => {
    var po = it && it.porOp;
    var v = po && Object.keys(po).length ? Object.values(po).reduce((a, p) => a + Math.max(p.f || 0, p.c || 0), 0) : Number(it && it.previsto) || 0;
    return Math.round(v * 100) / 100;
  };
  // selo da linha do handover com contingência (químicas e casing): "contingência 80 (sem backup) · maior cenário"
  var engCenTag = q => q && Number(q.contQ) > 0 ? engH("div", {
    className: "eng-cen-tag",
    title: 'Cenário de contingência (sem backup). A necessidade atende o maior cenário de cada operação: firme + backup ou a contingência.'
  }, 'contingência ' + fmtNum(q.contQ) + (q.uom ? ' ' + q.uom : '') + ' (sem backup)') : null;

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
