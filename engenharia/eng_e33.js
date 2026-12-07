  /* ================= e33 (pedidos do Hugo, 04/12/2026) ================= */

  /* ---- Cores das sondas no exportar/importar ----
     Pedido: "Manter as configurações de cores das sondas ao importar o arquivo. Caso haja conflito (mesma sonda em dois
     arquivos), priorize o contrato de serviço". As cores ficam no navegador (eng_cores_sonda_v1, e17/e19); agora cada
     .json exportado leva as cores das sondas dos dados dele (coresSonda: {rigId: '#RRGGBB'}) e o importar aplica.
     Conflito (a mesma sonda com cores diferentes, aqui ou em outros arquivos): vale a cor de onde a sonda é de um
     contrato de serviço (Tipo = "Contrato de serviço", o padrão); entre iguais, a do arquivo importado por último (os
     arquivos entram do exportado primeiro ao último). Sonda que não é dos contratos importados não muda de cor. */
  var engCorOk = c => /^#[0-9a-f]{6}$/i.test(String(c || ''));
  var engCtServico = c => (CT_KINDS.find(x => x.k === (c && c.kind)) || CT_KINDS[0]).k === 'servico';
  // as cores das sondas que aparecem nos dados (operações e contagens do inventário)
  var engCoresDoDb = out => {
    var ids = new Set();
    (out && out.plannedJobs || []).forEach(j => j && j.rigId && ids.add(j.rigId));
    (out && out.invSondas || []).forEach(v => v && v.rigId && ids.add(v.rigId));
    var o = {};
    ids.forEach(id => {
      var c = (engCoresSonda || {})[id];
      if (engCorOk(c)) o[id] = c;
    });
    return o;
  };
  // a sonda nos contratos (das operações ou das contagens de inventário de cada contrato)
  var engCtsDaSondaEm = (dados, cts, rid) => cts.filter(c => (dados.plannedJobs || []).some(j => j && j.rigId === rid && pjDoContrato(j, c)) || (dados.invSondas || []).some(v => v && v.rigId === rid && v.ctId === c.id));
  // aplica as cores dos arquivos importados (sel = chaves "<arquivo>|<contrato>" marcadas; null = todos os contratos,
  // no "Substituir tudo", em que os contratos daqui saem e não contam como serviço). Devolve quantas sondas mudaram.
  var engCoresImportar = (arqs, sel) => {
    var aqui = {};
    try {
      var v = JSON.parse(localStorage.getItem('eng_cores_sonda_v1') || '{}');
      if (v && typeof v === 'object') aqui = v;
    } catch (e) {}
    var ctsAqui = sel ? (db.contratos || []).filter(c => !c.archived) : [];
    var cand = {};
    Object.keys(aqui).forEach(rid => {
      if (engCorOk(aqui[rid])) cand[rid] = [{
        cor: aqui[rid],
        svc: engCtsDaSondaEm(db, ctsAqui, rid).some(engCtServico)
      }];
    });
    (arqs || []).forEach((a, i) => {
      var cores = a && a.cores;
      if (!cores || typeof cores !== 'object' || !a.dados) return;
      var pre = (a.k || i) + '|';
      var ids = sel ? sel.filter(k => k.indexOf(pre) === 0).map(k => k.slice(pre.length)) : (a.dados.contratos || []).map(c => c.id);
      var cts = (a.dados.contratos || []).filter(c => ids.includes(c.id));
      if (!cts.length) return;
      Object.keys(cores).forEach(rid => {
        if (!engCorOk(cores[rid])) return;
        var us = engCtsDaSondaEm(a.dados, cts, rid);
        if (!us.length) return; // a sonda não é dos contratos importados deste arquivo
        (cand[rid] = cand[rid] || []).push({
          cor: cores[rid],
          svc: us.some(engCtServico)
        });
      });
    });
    var novo = {
        ...aqui
      },
      n = 0;
    Object.keys(cand).forEach(rid => {
      var l = cand[rid].filter(x => x.svc);
      if (!l.length) l = cand[rid];
      var c = l[l.length - 1].cor;
      if (novo[rid] !== c) {
        novo[rid] = c;
        n++;
      }
    });
    if (n) {
      try {
        localStorage.setItem('eng_cores_sonda_v1', JSON.stringify(novo));
      } catch (e) {}
      setEngCoresSonda(novo);
    }
    return n;
  };
  window.engCoresImportar = engCoresImportar; // para os testes

  /* ---- COGS da operação sem a contingência da química/casing ----
     Pedido: "Para químicos e casing assinalados como contingência individualmente, o valor do COGS desses itens não
     deve ser contabilizado para o COGS final da Operação". Muda o e32 (lá o COGS era o maior cenário): agora o COGS
     (janela da operação, resumo, Lista, Indicadores) leva só as linhas firmes de cada produto. A contingência continua
     valendo para o embarque (handover: o pior cenário) e aparece para consulta (qtdContingencia no pacote). Na
     conclusão, a contingência usada passa a ser firme e entra no COGS. */
  var engMatCogs = lista => engMatCen(lista).filter(x => x.qFirme > 0).map(x => ({
    ...x,
    qty: x.qFirme
  }));

  /* ---- Handover: pior cenário, COGS a embarcar, a prévia nos itens e no e-mail ----
     Pedidos: "mostrar o valor do COGS na coluna A Embarcar, por químico e o total; o mesmo para Casing"; "o Consumo
     total deve considerar o pior cenário para embarque de material: o cenário firme + BU ou a contingência sem BU, o que
     for maior" (o somatório não considerava as operações de contingência: elas ficavam numa linha separada); "depois de
     SO, WBS e VIDA, continuar vendo a prévia do embarque exatamente igual à do Fechar embarque por operação, e também no
     e-mail, com as operações e as quantidades, para revisar os cálculos; manter o Copiar previsto → solicitado"; "um
     botão de voltar".
     - hoCalc (patch_e33.py): a operação inteira em contingência entra na MESMA linha do produto, como o cenário de
       contingência dela (sem backup). Consumo total = engNecCen. e34 (07/12/2026): o maior entre o cenário firme +
       backup (Σ firme × (1 + backup)) e o cenário de contingência (Σ por operação de max(firme, contingência), sem
       backup) — antes era Σ por operação de max(firme × (1 + backup), contingência), que somava os dois cenários
       quando o firme e a contingência estavam em operações diferentes.
     - COGS a embarcar = A embarcar × COGS unitário do Banco de Dados (químicas, casing, custos; US$); total por tabela.
     - engHoPrevia: a tabela da prévia (passo "Fechar embarque", passo dos itens; o e-mail tem a mesma no hoEmailMontar). */
  var engR2 = v => Math.round((Number(v) || 0) * 100) / 100;
  var engUsdTxt = v => v == null ? '—' : 'US$ ' + Number(v || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  // COGS unitário (US$) da linha do handover; null = o produto não tem COGS no Banco de Dados
  var engHoCogsU = q => q ? engInvCogsU({
    sap: q.sap,
    nome: q.produto
  }) : null;
  // COGS do que vai embarcar (null = sem COGS)
  var engHoCogsEmb = q => {
    var u = engHoCogsU(q);
    return u == null ? null : engR2(u * (Number(q && q.solicitado) || 0));
  };
  // soma de uma lista de linhas: {usd, sem: linhas a embarcar sem COGS}
  var engHoCogsTot = linhas => (linhas || []).reduce((a, q) => {
    if (!(Number(q.solicitado) > 0)) return a;
    var v = engHoCogsEmb(q);
    if (v == null) a.sem++;else a.usd = engR2(a.usd + v);
    return a;
  }, {
    usd: 0,
    sem: 0
  });
  var engHoCogsCel = q => !(Number(q.solicitado) > 0) ? '–' : engHoCogsU(q) == null ? 'sem COGS' : engUsdTxt(engHoCogsEmb(q));
  // firme com o backup da linha (Σ firme × (1 + backup))
  var engHoFirmeBu = q => engR2((Number(q.previsto) || 0) * (1 + (Number(q.backup) || 0) / 100));
  var engHoOpCab = j => (j.date ? fmtD(j.date) : 'sem data') + ' · ' + engNomeOp(j) + (j.contingencia ? ' (contingência)' : '');
  // a tabela da prévia do embarque (químicas ou casing)
  var engHoPrevia = (c, tit, linhas, cls) => {
    var ops = c.ops || [];
    var tot = engHoCogsTot(linhas);
    return engH("div", {
      className: 'eng-hosel-sec ' + cls
    }, engH("div", {
      className: "eng-hosel-st"
    }, tit + ' (' + linhas.length + ')'), linhas.length ? engH("div", {
      className: "tbl-scroll"
    }, engH("table", {
      className: "db-table eng-hosel-prev",
      "data-tf": "0" // tabela de conferência: sem os botões de filtro/ordem (e12), mais estreita
    }, engH("thead", null, engH("tr", null, engH("th", null, "SAP"), engH("th", null, "Produto"), engH("th", null, "Unid."), ops.map(j => engH("th", {
      key: j.id,
      className: 'ec-num' + (j.contingencia ? ' eng-hosel-thcont' : ''),
      title: engHoOpRot(j) + (j.contingencia ? ' — operação em contingência: entra como o cenário de contingência (sem backup)' : '')
    }, j.date ? fmtD(j.date) : '—', engH("br", null), engH("span", {
      className: "eng-hosel-thop"
    }, engNomeOp(j)), j.contingencia && engH("span", {
      className: "eng-hosel-thc"
    }, " (conting\xEAncia)"))), engH("th", {
      className: "ec-num"
    }, "Firme"), engH("th", {
      className: "ec-num"
    }, "Backup %"), engH("th", {
      className: "ec-num eng-hosel-thcf",
      title: "\u03A3 firme \xD7 (1 + backup)"
    }, "Cen\xE1rio firme + backup"), engH("th", {
      className: "ec-num eng-hosel-thcc",
      title: "Sem backup: as opera\xE7\xF5es firmes com o firme, a conting\xEAncia no lugar do firme da mesma opera\xE7\xE3o e as opera\xE7\xF5es em conting\xEAncia com a delas (em cada opera\xE7\xE3o, o maior entre o firme e a conting\xEAncia)"
    }, "Cen\xE1rio de conting\xEAncia (sem backup)"), engH("th", {
      className: "ec-num",
      title: "O maior entre o cen\xE1rio firme + backup e o cen\xE1rio de conting\xEAncia: atende as opera\xE7\xF5es com a menor quantidade"
    }, "Consumo total (pior cen\xE1rio)"), engH("th", {
      className: "ec-num"
    }, "A bordo"), engH("th", {
      className: "ec-num"
    }, "A embarcar"), engH("th", {
      className: "ec-num"
    }, "COGS a embarcar (US$)"))), engH("tbody", null, linhas.map(q => {
      var emb = Number(q.solicitado) || 0;
      return engH("tr", {
        key: q.key,
        className: q.cont ? 'ho-cont' : ''
      }, engH("td", {
        className: "mono"
      }, q.sap || '—'), engH("td", null, q.produto, q.cont && engH("span", {
        className: "eng-cont-pill"
      }, "conting\xEAncia")), engH("td", null, q.uom || ''), ops.map(j => engH("td", {
        key: j.id,
        className: "ec-num"
      }, engHoQtdTxt((q.porOp || {})[j.id]) || '–')), engH("td", {
        className: "ec-num"
      }, fmtNum(q.previsto)), engH("td", {
        className: "ec-num"
      }, fmtNum(q.backup) + '%'), engH("td", {
        className: "ec-num"
      }, fmtNum(engHoFirmeBu(q))), engH("td", {
        className: "ec-num eng-hosel-cc"
      }, engCenCont(q) != null ? fmtNum(engCenCont(q)) : '–'), engH("td", {
        className: "ec-num eng-hosel-cons"
      }, fmtNum(q.necessidade)), engH("td", {
        className: "ec-num"
      }, q.aBordo != null ? fmtNum(q.aBordo) : '—'), engH("td", {
        className: 'ec-num eng-hosel-emb' + (emb > 0 ? ' on' : '')
      }, emb > 0 ? fmtNum(emb) : '– (coberto)'), engH("td", {
        className: 'ec-num eng-hosel-cogs' + (emb > 0 && engHoCogsU(q) == null ? ' sem' : '')
      }, engHoCogsCel(q)));
    })), engH("tfoot", null, engH("tr", {
      className: "eng-ho-tot"
    }, engH("td", {
      colSpan: 10 + ops.length
    }, 'Total a embarcar — ' + tit.toLowerCase() + (tot.sem ? ' (' + tot.sem + ' item(ns) sem COGS no Banco de Dados, fora do total)' : '')), engH("td", {
      className: "ec-num eng-hosel-cogs-tot"
    }, engUsdTxt(tot.usd)))))) : engH("div", {
      className: "eng-help"
    }, 'Nenhum item previsto nas operações marcadas.'));
  };
  // a linha de resumo da prévia
  var engHoPreviaRes = (hd, c) => {
    var nEmb = c.quim.concat(c.cas).filter(q => Number(q.solicitado) > 0).length;
    var tq = engHoCogsTot(c.quim),
      tc = engHoCogsTot(c.cas);
    return engH("div", {
      className: "eng-help eng-hosel-res"
    }, engH("b", null, nEmb + ' item(ns) a embarcar'), ' · ', engH("b", {
      className: "eng-hosel-cogs-geral"
    }, 'COGS a embarcar ' + engUsdTxt(engR2(tq.usd + tc.usd))), ' (químicas ' + engUsdTxt(tq.usd) + ' · casing ' + engUsdTxt(tc.usd) + ')', ' · backup padrão ' + fmtNum(hoBuDe(hd, 'quim')) + '% (químicas) e ' + fmtNum(hoBuDe(hd, 'cas')) + '% (casing) no firme. Consumo total = o pior cenário: o maior entre o cenário firme + backup e o cenário de contingência (sem backup: as operações firmes com o firme, a contingência no lugar do firme da mesma operação e as operações em contingência com a delas). ', c.ab ? 'A bordo: ' + c.ab.fonte + '.' : 'Sem contagem no Inventário das sondas nem DAR desta sonda: a bordo = 0.', c.eqp.length ? ' Equipamentos: ' + c.eqp.length + ' tipo(s).' : '', c.offshore ? c.pes.length ? ' Pessoal: ' + c.pes.length + ' embarque(s).' : '' : c.equipe.length ? ' Pessoal: ' + c.equipe.length + ' função(ões).' : '');
  };
  // Excel da prévia (o mesmo nos dois passos)
  var engHoPreviaXls = c => {
    var ops = c.ops || [];
    var cab = ['SAP', 'Produto', 'Unidade', ...ops.map(engHoOpCab), 'Firme', 'Backup %', 'Cenário firme + backup', 'Contingência (sem backup)', 'Cenário de contingência (sem backup)', 'Consumo total (pior cenário)', 'A bordo', 'A embarcar', 'COGS unitário (US$)', 'COGS a embarcar (US$)'];
    var celX = v => !v ? '' : v.c ? engHoQtdTxt(v) : v.f || '';
    var lin = l => {
      var t = engHoCogsTot(l);
      return [...l.map(q => [q.sap || '', q.produto + (q.cont ? ' (contingência)' : ''), q.uom || '', ...ops.map(j => celX((q.porOp || {})[j.id])), q.previsto, q.backup, engHoFirmeBu(q), Number(q.contQ) || '', engCenCont(q) != null ? engCenCont(q) : '', q.necessidade, q.aBordo != null ? q.aBordo : '', Number(q.solicitado) || 0, engHoCogsU(q) != null ? engHoCogsU(q) : '', Number(q.solicitado) > 0 && engHoCogsU(q) != null ? engHoCogsEmb(q) : '']), ['', 'Total a embarcar' + (t.sem ? ' (' + t.sem + ' sem COGS)' : ''), '', ...ops.map(() => ''), '', '', '', '', '', '', '', '', '', t.usd]];
    };
    var larg = [12, 40, 9, ...ops.map(() => 22), 11, 10, 14, 14, 18, 16, 11, 12, 13, 15];
    engBaixarXlsx('Previa handover ' + (engRigCod(c.rig) || 'sonda') + ' ' + todayStr(), [['Químicas', [cab, ...lin(c.quim)], larg], ['Casing', [cab, ...lin(c.cas)], larg], ['Operações', [['Sonda', 'Data', 'Poço', 'Título', 'Operação', 'Contrato', 'Contingência'], ...ops.map(j => [rigFmt(c.rig), j.date ? fmtD(j.date) : '', j.well || '', engTitOp(j), tipoTxt(j) || j.tipoOp || '', (ctDoJob(j) || {}).name || j.contratoLabel || '', j.contingencia ? 'Sim' : 'Não'])], [24, 12, 18, 30, 26, 30, 13]]]);
  };
  // a seção "Prévia do embarque" no passo dos itens (a mesma do "Fechar embarque por operação")
  var engHoPreviaSec = (hd, c, sec) => engH("div", {
    className: "eng-sec eng-ho-previa"
  }, engH("div", {
    className: "eng-sec-h"
  }, engH("span", {
    className: "eng-sec-n"
  }, sec()), "Pr\xE9via do embarque", engH("span", {
    style: {
      flex: 1
    }
  }), engH("button", {
    type: "button",
    className: "btn-o eng-ho-previa-xls",
    style: {
      fontSize: 10.5,
      padding: '3px 9px'
    },
    onClick: () => engHoPreviaXls(c)
  }, "⬇ Excel da pr\xE9via")), engHoPreviaRes(hd, c), engHoPrevia(c, 'Químicas', c.quim, 'eng-hosel-quim'), engHoPrevia(c, 'Casing equipment', c.cas, 'eng-hosel-cas'), engH("div", {
    className: "eng-help"
  }, 'A prévia acompanha o que você ajustar nas tabelas abaixo (backup, solicitado). "A embarcar" é o "Solicitado p/ envio".'));
  // COGS na tabela dos itens (coluna depois do "Solicitado p/ envio" e o total no rodapé)
  var engHoCogsTd = q => engH("td", {
    className: 'r mono eng-ho-cogs' + (Number(q.solicitado) > 0 && engHoCogsU(q) == null ? ' sem' : '')
  }, engHoCogsCel(q));
  var engHoCogsFoot = (linhas, n) => {
    if (!linhas.length) return null;
    var t = engHoCogsTot(linhas);
    return engH("tfoot", null, engH("tr", {
      className: "eng-ho-tot"
    }, engH("td", {
      colSpan: n - 1,
      className: "r"
    }, 'COGS total a embarcar' + (t.sem ? ' (' + t.sem + ' item(ns) sem COGS no Banco de Dados, fora do total)' : '')), engH("td", {
      className: "r mono eng-ho-cogs-tot"
    }, engUsdTxt(t.usd))));
  };
