"""e31 (correção pedida pelo Hugo, 04/12/2026): "as informações de SO, WBS e VIDA são individuais por operação".
Blocos de patch do código do EARL (chamados pelo patch_engenharia.py e pelo build_incremental.py, como o patch_e29/e30).

- pendências do handover: a Sales Order (9 dígitos) de cada operação (hoSoDe, eng_e30.js), não uma só;
- itens do handover: cada operação mostra a sua SO e WBS (engHoSoWbsTag); o "alterar" abre o passo de SO, WBS e VIDA;
- revisão de um handover enviado: a SO e a WBS da operação (engHoSoIni / engHoWbsIni), não a do handover."""


def aplicar(rep):
    rep("var EARL_VERSION = 'EARL Forecast e30 (base v115)';", "var EARL_VERSION = 'EARL Forecast e31 (base v115)';")
    rep(r"""    var so = String(hd.so || '').trim(),
      wbs = String(hd.wbs || '').trim();
    var out = [];
    if (!so) out.push('Sales Order');else if (!soValida(so)) out.push('Sales Order com 9 dígitos');""",
        r"""    var out = [];
    var semSo = c.ops.filter(j => !soValida(String(hoSoDe(hd, j) || '').trim())); // e31: a SO de cada operação
    if (semSo.length) out.push('Sales Order (9 dígitos) de ' + semSo.map(j => j.well || j.tipoOp).join(', '));""")
    rep(r'''      }, fmtD(j.date)), j.contingencia && React.createElement("span", {
        className: "eng-cont-pill"
      }, 'Contingência · risco ' + (j.riscoRec || 0) + '%'), vidaExigido(j.tipoOp) ? React.createElement("label", {
        className: 'ho-vida' + (vidaValida(v) ? '' : ' err'),
        title: "N\xBA VIDA \u2014 obrigat\xF3rio para enviar"''',
        r'''      }, fmtD(j.date)), j.contingencia && React.createElement("span", {
        className: "eng-cont-pill"
      }, 'Contingência · risco ' + (j.riscoRec || 0) + '%'), engHoSoWbsTag(hd, j), vidaExigido(j.tipoOp) ? React.createElement("label", {
        className: 'ho-vida' + (vidaValida(v) ? '' : ' err'),
        title: "N\xBA VIDA \u2014 obrigat\xF3rio para enviar"''')
    rep(r"""    }, React.createElement("span", null, 'Sales Order: ', React.createElement("b", null, so || '—')), React.createElement("span", null, 'WBS: ', React.createElement("b", null, wbs || '—')), !ro && React.createElement("button", {
      className: "btn-o",
      style: {
        fontSize: 10.5,
        padding: '3px 9px'
      },
      onClick: () => setHoDraft(x => ({
        ...x,
        step: 'id'
      }))
    }, "alterar")""",
        r"""    }, React.createElement("span", null, 'Sales Order, WBS e Nº VIDA: de cada operação'), !ro && React.createElement("button", {
      className: "btn-o eng-ho-alterar",
      style: {
        fontSize: 10.5,
        padding: '3px 9px'
      },
      onClick: () => setHoDraft(x => ({
        ...x,
        step: 'id'
      }))
    }, "alterar SO, WBS e VIDA")""")
    rep(r"""        so: soLimpa(ex.salesOrder || pj.salesOrder || ''),
        wbs: ex.wbs || pj.wbs || '',""",
        r"""        so: engHoSoIni(ex, pj), // e31: a SO e a WBS desta operação
        wbs: engHoWbsIni(ex, pj),""")
