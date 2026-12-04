"""e33 (pedidos do Hugo, 04/12/2026). Blocos de patch do código do EARL (chamados pelo patch_engenharia.py e pelo
build_incremental.py, como o patch_e29..e32). As funções novas estão no eng_e33.js.

- janela da operação (ResPicker com contCen): a química/casing em contingência fica FORA do COGS da operação (o total
  da seção soma só as linhas firmes; a linha em contingência mostra "sem backup · fora do COGS");
- handover (hoCalc): a operação inteira em contingência entra na mesma linha do produto, como o cenário de contingência
  dela (sem backup) — o consumo total é o pior cenário somado operação a operação (engNecCen);
- passo dos itens do handover: a seção "Prévia do embarque" (a mesma do "Fechar embarque por operação", com o COGS a
  embarcar), a coluna "COGS a embarcar (US$)" com o total, "Consumo total (pior cenário)" no lugar de "Necessidade
  c/ backup" e o botão "← Voltar" (SO, WBS e VIDA)."""


def aplicar(rep):
    rep("var EARL_VERSION = 'EARL Forecast e32 (base v115)';", "var EARL_VERSION = 'EARL Forecast e33 (base v115)';")

    # ---- ResPicker: COGS só das linhas firmes ----
    rep("""    rpSoma = {
      t: Object.values(rpG).reduce((a, g) => a + Math.max(g.f, g.c), 0),
      sem: rpSoma.sem
    };""", """    rpSoma = {
      t: Object.values(rpG).reduce((a, g) => a + g.f, 0), // e33: a contingência da química/casing fica fora do COGS
      sem: (sel || []).filter(x => !x.cont && rpVal(x).u == null).length
    };""")
    rep("""  }, "sem backup"), x.cont && !contCen && React.createElement(React.Fragment, null, React.createElement("input", {""",
        """  }, "sem backup \\xB7 fora do COGS"), x.cont && !contCen && React.createElement(React.Fragment, null, React.createElement("input", {""")
    rep("""    title: contCen ? "Por produto, o maior cen\\xE1rio: o firme ou a conting\\xEAncia (sem backup)" : "Soma""",
        """    title: contCen ? "S\\xF3 as linhas firmes: a conting\\xEAncia (cen\\xE1rio alternativo, sem backup) fica fora do COGS da opera\\xE7\\xE3o; no embarque (handover) vale o pior cen\\xE1rio" : "Soma""")
    rep("""' (sem backup) → consumo previsto ' + fmtNum(Math.max(t - tc, tc)) + un + ' (o maior cenário)' : ' — '""",
        """' (sem backup, fora do COGS) → no COGS ' + fmtNum(t - tc) + un + '; no embarque, o pior cenário' : ' — '""")
    rep("""      somaLabel: 'COGS das químicas (maior cenário)'""", """      somaLabel: 'COGS das químicas (sem a contingência)'""")
    rep("""      somaLabel: 'COGS do casing (maior cenário)'""", """      somaLabel: 'COGS do casing (sem a contingência)'""")

    # ---- hoCalc: a operação em contingência na mesma linha do produto (cenário de contingência, sem backup) ----
    rep("""        var alt = !!(cen && n.cont);
        var ct = contDe(j, alt ? null : n);""", """        // e33: química/casing — a linha em contingência E a operação inteira em contingência são o cenário de
        // contingência do produto, na mesma linha (sem backup); o consumo total é o pior cenário de cada operação
        var alt = !!(cen && (n.cont || j.contingencia));
        var ct = alt ? {
          cont: false,
          chance: null
        } : contDe(j, n);""")

    # ---- passo dos itens: a prévia do embarque ----
    rep("""      onClick: () => setHoDraft(x => ({
        ...x,
        step: 'id'
      }))
    }, "alterar SO, WBS e VIDA"))), React.createElement("div", {
      className: "eng-sec"
    }, React.createElement("div", {
      className: "eng-sec-h"
    }, React.createElement("span", {
      className: "eng-sec-n"
    }, sec()), "Qu\\xEDmicas para o campo"),""", """      onClick: () => setHoDraft(x => ({
        ...x,
        step: 'id'
      }))
    }, "alterar SO, WBS e VIDA"))), engHoPreviaSec(hd, c, sec), React.createElement("div", {
      className: "eng-sec"
    }, React.createElement("div", {
      className: "eng-sec-h"
    }, React.createElement("span", {
      className: "eng-sec-n"
    }, sec()), "Qu\\xEDmicas para o campo"),""")
    # tabela dos itens: "Consumo total (pior cenário)" e a coluna do COGS a embarcar
    rep("""    }, "Necessidade c/ backup"), React.createElement("th", {
      className: "r"
    }, "A bordo"), React.createElement("th", {
      className: "r"
    }, "Diferen\\xE7a a mobilizar"), React.createElement("th", {
      className: "r"
    }, "Solicitado p/ envio"))), React.createElement("tbody", null, linhas.map(q => {""", """    }, "Consumo total (pior cen\\xE1rio)"), React.createElement("th", {
      className: "r"
    }, "A bordo"), React.createElement("th", {
      className: "r"
    }, "Diferen\\xE7a a mobilizar"), React.createElement("th", {
      className: "r"
    }, "Solicitado p/ envio"), React.createElement("th", {
      className: "r"
    }, "COGS a embarcar (US$)"))), React.createElement("tbody", null, linhas.map(q => {""")
    rep("""        onChange: e => setLinha(tipo, q.key, {
          solicitado: e.target.value
        }),
        style: {
          width: 96
        }
      }))), comLote && React.createElement("tr", {
        className: "ho-lot-row"
      }, React.createElement("td", {
        colSpan: 8
      }, React.createElement(LotesEditor, {""", """        onChange: e => setLinha(tipo, q.key, {
          solicitado: e.target.value
        }),
        style: {
          width: 96
        }
      })), engHoCogsTd(q)), comLote && React.createElement("tr", {
        className: "ho-lot-row"
      }, React.createElement("td", {
        colSpan: 9
      }, React.createElement(LotesEditor, {""")
    rep("""      }))), abaixo && React.createElement("tr", {
        className: "ho-just-row"
      }, React.createElement("td", {
        colSpan: 8
      }, React.createElement("label", {
        className: "ho-just"
      },""", """      }))), abaixo && React.createElement("tr", {
        className: "ho-just-row"
      }, React.createElement("td", {
        colSpan: 9
      }, React.createElement("label", {
        className: "ho-just"
      },""")
    rep("""    }), !linhas.length && React.createElement("tr", null, React.createElement("td", {
      colSpan: 8,
      style: {
        color: 'var(--ink-3)',
        fontStyle: 'italic'
      }
    }, vazio)))));
    var nQ = c.quim.filter(q => Number(q.solicitado) > 0).length,""", """    }), !linhas.length && React.createElement("tr", null, React.createElement("td", {
      colSpan: 9,
      style: {
        color: 'var(--ink-3)',
        fontStyle: 'italic'
      }
    }, vazio))), engHoCogsFoot(linhas, 9)));
    var nQ = c.quim.filter(q => Number(q.solicitado) > 0).length,""")
    # rodapé do passo dos itens: "← Voltar" (SO, WBS e VIDA; de lá, às operações)
    rep("""    })))), React.createElement("div", {
      className: "eng-mf"
    }, !ro && pend.length > 0 && React.createElement("span", {
      className: "ho-pend"
    },""", """    })))), React.createElement("div", {
      className: "eng-mf"
    }, !ro && React.createElement("button", {
      className: "btn-o eng-ho-volta",
      title: "Voltar ao passo anterior (Sales Order, WBS e N\\xBA VIDA; de l\\xE1, \\xE0s opera\\xE7\\xF5es). O que voc\\xEA j\\xE1 ajustou aqui fica guardado.",
      onClick: () => setHoDraft(x => ({
        ...x,
        step: 'id'
      }))
    }, "\\u2190 Voltar"), !ro && pend.length > 0 && React.createElement("span", {
      className: "ho-pend"
    },""")
