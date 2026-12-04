"""e32 (pedido do Hugo, 04/12/2026): química e casing em contingência sem risco individual (cenário alternativo,
sem backup; vale o maior cenário) e operação inteira em contingência sem contingência nas linhas.
Blocos de patch do código do EARL (chamados pelo patch_engenharia.py e pelo build_incremental.py, como o patch_e29/30/31).
As funções novas (engNecCen, engCenTag, engContBloq, engContBloqAviso, engMarcarOpCont, engContLimpo) estão no eng_e32.js.

- ResPicker: props novas `contCen` (químicas/casing: caixinha "Contingência" sem o %, "sem backup", total do COGS pelo
  maior cenário de cada produto, resumo "firme · contingência → consumo previsto") e `contBloq` (operação em
  contingência: a caixinha das linhas fica bloqueada; a linha já marcada ainda pode ser desmarcada);
- janela da operação: as props nas 5 listas, o aviso das linhas marcadas numa operação em contingência, marcar a
  operação desmarca as linhas (engMarcarOpCont) e salvar limpa as antigas (engContLimpo);
- handover (hoCalc): a linha em contingência da química/casing entra na mesma linha do produto (contQ) e a necessidade
  é Σ por operação de max(firme × (1 + backup), contingência) (engNecCen); na tabela dos itens, o selo engCenTag;
  "Copiar previsto → solicitado" usa o maior cenário;
- pílula "Risco": só itens PPU, pessoal e equipamentos (química/casing não têm mais risco)."""


def aplicar(rep):
    rep("var EARL_VERSION = 'EARL Forecast e31 (base v115)';", "var EARL_VERSION = 'EARL Forecast e32 (base v115)';")

    # ---- ResPicker ----
    rep("""  totalLabel = 'Total US$',
  somaLabel = 'Total'
}) {""", """  totalLabel = 'Total US$',
  somaLabel = 'Total',
  contCen,
  contBloq
}) {""")
    rep("""  var nCont = (sel || []).filter(x => x.cont).length;
  return React.createElement("div", {
    className: "rp"
  }""", """  /* e32: químicas/casing (contCen): por produto, o maior cenário (firme ou contingência), sem backup */
  if (rpSoma && contCen) {
    var rpG = {};
    (sel || []).forEach(x => {
      var v = rpVal(x);
      var g = rpG[baseK(x.key)] || (rpG[baseK(x.key)] = {
        f: 0,
        c: 0
      });
      if (v.u == null) return;
      if (x.cont) g.c += v.t;else g.f += v.t;
    });
    rpSoma = {
      t: Object.values(rpG).reduce((a, g) => a + Math.max(g.f, g.c), 0),
      sem: rpSoma.sem
    };
  }
  var nCont = (sel || []).filter(x => x.cont).length;
  return React.createElement("div", {
    className: "rp"
  }""")
    rep("""  }, "Conting\\xEAncia \\xB7 risco"), React.createElement("span", null)), sel.map(x => React.createElement("div", {""",
        """  }, contCen ? "Conting\\xEAncia" : "Conting\\xEAncia \\xB7 risco"), React.createElement("span", null)), sel.map(x => React.createElement("div", {""")
    rep("""    title: "Marque se esta linha pode ou n\\xE3o acontecer e informe o risco de n\\xE3o acontecer"
  }, React.createElement("input", {
    type: "checkbox",
    checked: !!x.cont,
    disabled: disabled,
    onChange: e => onCont(x.key, e.target.checked ? {
      cont: true,
      chance: x.chance == null || x.chance === '' ? 100 : x.chance
    } : {
      cont: false
    })
  }), React.createElement("span", null, "Conting\\xEAncia")), x.cont && React.createElement(React.Fragment, null, React.createElement("input", {""",
        """    title: contBloq || (contCen ? "Cen\\xE1rio alternativo da opera\\xE7\\xE3o (sem risco e sem backup): vale o maior cen\\xE1rio \\u2014 o firme com backup ou a conting\\xEAncia" : "Marque se esta linha pode ou n\\xE3o acontecer e informe o risco de n\\xE3o acontecer")
  }, React.createElement("input", {
    type: "checkbox",
    checked: !!x.cont,
    disabled: disabled || !!contBloq && !x.cont,
    onChange: e => onCont(x.key, e.target.checked ? {
      cont: true,
      chance: contCen ? null : x.chance == null || x.chance === '' ? 100 : x.chance
    } : {
      cont: false
    })
  }), React.createElement("span", null, "Conting\\xEAncia")), x.cont && contCen && React.createElement("i", {
    className: "rp-cen"
  }, "sem backup"), x.cont && !contCen && React.createElement(React.Fragment, null, React.createElement("input", {""")
    rep("""    title: "Soma de quantidade \\xD7 valor unit\\xE1rio das linhas acima (valor cheio, sem descontar riscos)"
  },""", """    title: contCen ? "Por produto, o maior cen\\xE1rio: o firme ou a conting\\xEAncia (sem backup)" : "Soma de quantidade \\xD7 valor unit\\xE1rio das linhas acima (valor cheio, sem descontar riscos)"
  },""")
    rep("""    var t = g.reduce((a, x) => a + (parseFloat(x.qty) || 0), 0);
    return React.createElement("span", {
      key: g[0].key
    }, React.createElement("b", null, (g[0].code ? g[0].code + ' · ' : '') + g[0].label), ' — ' + g.length + ' linhas · total ' + fmtNum(t) + (g[0].unit ? ' ' + g[0].unit : ''));""",
        """    var t = g.reduce((a, x) => a + (parseFloat(x.qty) || 0), 0);
    // e32: química/casing com linha em contingência: os dois cenários e o que entra no consumo
    var tc = contCen ? g.filter(x => x.cont).reduce((a, x) => a + (parseFloat(x.qty) || 0), 0) : 0;
    var un = g[0].unit ? ' ' + g[0].unit : '';
    return React.createElement("span", {
      key: g[0].key,
      className: tc ? 'rp-sum-cen' : undefined
    }, React.createElement("b", null, (g[0].code ? g[0].code + ' · ' : '') + g[0].label), tc ? ' — firme ' + fmtNum(t - tc) + un + ' · contingência ' + fmtNum(tc) + un + ' (sem backup) → consumo previsto ' + fmtNum(Math.max(t - tc, tc)) + un + ' (o maior cenário)' : ' — ' + g.length + ' linhas · total ' + fmtNum(t) + un);""")

    # ---- janela da operação ----
    rep("""      onChange: e => {
        var v = e.target.checked;
        setPlanDraft(x => ({
          ...x,
          contingencia: v
        }));
      }
    }), React.createElement("span", null, "Opera\\xE7\\xE3o em conting\\xEAncia (pode ou n\\xE3o acontecer)")),""",
        """      onChange: e => engMarcarOpCont(e.target.checked) // e32: marcar a operação desmarca a contingência das linhas
    }), React.createElement("span", null, "Opera\\xE7\\xE3o em conting\\xEAncia (pode ou n\\xE3o acontecer)")),""")
    rep("""    }, "3"), "Previs\\xE3o de recursos"), React.createElement(ResPicker, _extends({
      title: "Itens PPU",""", """    }, "3"), "Previs\\xE3o de recursos"), engContBloqAviso(d), React.createElement(ResPicker, _extends({
      title: "Itens PPU",
      contBloq: engContBloq(d),""")
    rep("""      title: "Qu\\xEDmicas",
      codeLabel: "SAP",
      disabled: travado,""", """      title: "Qu\\xEDmicas",
      codeLabel: "SAP",
      disabled: travado,
      contCen: true,
      contBloq: engContBloq(d),""")
    rep("""      somaLabel: 'COGS das químicas (valor cheio)'""", """      somaLabel: 'COGS das químicas (maior cenário)'""")
    rep("""      title: "Casing equipment",
      codeLabel: "SAP",
      disabled: travado,""", """      title: "Casing equipment",
      codeLabel: "SAP",
      disabled: travado,
      contCen: true,
      contBloq: engContBloq(d),""")
    rep("""      somaLabel: 'COGS do casing (valor cheio)'""", """      somaLabel: 'COGS do casing (maior cenário)'""")
    rep("""      title: "Pessoal",
      showCode: false,
      qtyStep: "1",
      disabled: travado,""", """      title: "Pessoal",
      showCode: false,
      qtyStep: "1",
      disabled: travado,
      contBloq: engContBloq(d),""")
    rep("""      title: "Equipamentos",
      showCode: false,
      qtyStep: "1",
      disabled: travado,""", """      title: "Equipamentos",
      showCode: false,
      qtyStep: "1",
      disabled: travado,
      contBloq: engContBloq(d),""")
    rep("""  var savePlanned = draftIn => {
    var {
      __tpl,
      ...draft
    } = draftIn || {};""", """  var savePlanned = draftIn => {
    var {
      __tpl,
      ...draft
    } = draftIn || {};
    draft = engContLimpo(draft); // e32: operação em contingência não guarda linha em contingência""")

    # ---- handover: químicas e casing pelo maior cenário ----
    rep("""    var agg = (field, keyOf, map) => {""", """    var agg = (field, keyOf, map) => {
      var cen = field === 'chems' || field === 'casingNeeds'; // e32: a contingência da química/casing é um cenário alternativo""")
    rep("""        var ct = contDe(j, n);
        var k = k0 + (ct.cont ? ':cont' : '');
        if (!o[k]) o[k] = {
          ...map(n),
          previsto: 0,
          cont: ct.cont,
          chance: ct.chance
        };else if (ct.cont) o[k].chance = Math.max(Number(o[k].chance) || 0, Number(ct.chance) || 0);
        o[k].previsto += parseFloat(n.qty) || 0;
      }));""", """        var alt = !!(cen && n.cont);
        var ct = contDe(j, alt ? null : n);
        var k = k0 + (ct.cont ? ':cont' : '');
        if (!o[k]) o[k] = {
          ...map(n),
          previsto: 0,
          contQ: 0,
          porOp: {},
          cont: ct.cont,
          chance: ct.chance
        };else if (ct.cont) o[k].chance = Math.max(Number(o[k].chance) || 0, Number(ct.chance) || 0);
        // e32: firme (f) e contingência (c) de cada operação; a linha mostra o firme em "previsto" e a contingência em contQ
        var qn = parseFloat(n.qty) || 0;
        var po = o[k].porOp[j.id] || (o[k].porOp[j.id] = {
          f: 0,
          c: 0
        });
        if (alt) {
          o[k].contQ += qn;
          po.c += qn;
        } else {
          o[k].previsto += qn;
          po.f += qn;
        }
      }));""")
    rep("""      var nec = Math.round((Number(it.previsto) || 0) * (1 + bu / 100) * 100) / 100;""",
        """      var nec = Math.round(engNecCen(it, bu) * 100) / 100; // e32: Σ por operação de max(firme × (1 + backup), contingência)""")
    rep("""      }, fmtNum(q.previsto)), React.createElement("td", {
        className: "r"
      }, React.createElement("input", {""", """      }, fmtNum(q.previsto), engCenTag(q)), React.createElement("td", {
        className: "r"
      }, React.createElement("input", {""")
    rep("""          solicitado: q.previsto
        }]))""", """          solicitado: engConsCen(q) // e32: o maior cenário de cada operação (sem backup)
        }]))""")

    # ---- pílula "Risco": química/casing não têm mais risco de linha ----
    rep("""    if (k === 'risco') return rr > 0 || linhas.some(n => n && n.cont && n.chance != null && n.chance !== '' && Number(n.chance) < 100);""",
        """    if (k === 'risco') return rr > 0 || ['ppuNeeds', 'peopleNeeds', 'equipNeeds'].some(kk => (Array.isArray(j[kk]) ? j[kk] : []).some(n => n && n.cont && n.chance != null && n.chance !== '' && Number(n.chance) < 100)); // e32""")
