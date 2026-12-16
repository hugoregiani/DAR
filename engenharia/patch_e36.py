"""e36 (pedidos do Hugo, 16/12/2026). Blocos de patch do código do EARL (chamados pelo patch_engenharia.py e pelo
build_incremental.py, como o patch_e29..e35). O código novo está no eng_e36.js.

- Calendário: a operação de vários dias mostra o cartão no 1º dia e uma faixa de continuação ("↳ … 2/3") nos outros
  (antes parecia uma cópia em cada dia; excluir "uma" excluía "as duas" porque é a mesma operação).
- Janela da operação: "Sales Order - Faturamento" (salesOrder) e "Sales Order - Consignação" (soConsig, usada no
  handover e na baixa de materiais); Nº VIDA obrigatório na PWC e opcional (campo habilitado) nos tipos "optional"
  (Outros, Perfuração, ...).
- Diárias de pessoal: o desembarque conta do FIM da operação (D = início, F = fim); dias a bordo = duração + dias
  antes + dias depois (10 dias, D−2 e F+2 = 14).
- Handover: o consumo das operações com handover enviado e ainda não concluídas sai do saldo a bordo; data do barco;
  "💾 Salvar rascunho" nos itens; o complemento não conta como o handover da operação (handoverDoJob).
"""


def aplicar(rep):
    rep("var EARL_VERSION = 'EARL Forecast e35 (base v115)';", "var EARL_VERSION = 'EARL Forecast e36 (base v115)';")
    rep("renderEngDiv(), renderEngExpSel(), renderEngRx(),", "renderEngDiv(), renderEngExpSel(), renderEngRx(), renderEngHoComp(),")

    # ---- PWC com Nº VIDA (obrigatório) ----
    rep("""  op: 'PWC',
  casing: false,
  vida: 'blocked'
}""", """  op: 'PWC',
  casing: false,
  vida: 'required' // e36: "para operações de PWC o campo Nº Vida deve ser habilitado"
}""")

    # ---- handover: a SO é a de consignação ----
    rep("""  var so = String(pj && pj.salesOrder || '').trim();
  if (!so) f.push('Sales Order');else if (!soValida(so)) f.push('Sales Order com 9 dígitos');""",
        """  var so = String(pj && pj.soConsig || '').trim(); // e36: o handover usa a SALES ORDER - CONSIGNAÇÃO
  if (!so) f.push('Sales Order - Consignação');else if (!soValida(so)) f.push('Sales Order - Consignação com 9 dígitos');""")

    # ---- diárias: o desembarque conta do fim da operação ----
    rep("""var pePessoas = (n, date) => {""", """var pePessoas = (n, date, fim) => {""")
    rep("""      p.desemb = dAdd(date, Number(p.offDesemb) || 0);""",
        """      p.desemb = dAdd(fim || date, Number(p.offDesemb) || 0); // e36: desembarque = F (último dia) + dias depois""")
    rep("""          pessoas: pePessoas({
            ...n,
            qty: q
          }, draft.date)""", """          pessoas: pePessoas({
            ...n,
            qty: q
          }, draft.date, draft.date ? dAdd(draft.date, Math.max(1, Number(draft.durationDays) || durOfTipo(t)) - 1) : '')""")
    rep("""      salesOrder: String(draft.salesOrder || '').trim(),
      vida: vidaExigido(t) ? String(draft.vida || '').trim() : '',""",
        """      salesOrder: String(draft.salesOrder || '').trim(),
      soConsig: soLimpa(draft.soConsig || ''), // e36: SALES ORDER - CONSIGNAÇÃO (handover e baixa de materiais)
      vida: vidaModeOf(t) !== 'blocked' ? String(draft.vida || '').trim() : '', // e36: a opcional também fica""")
    rep("""    if (offshore) ops.forEach(j => (j.peopleNeeds || []).forEach(n => pePessoas(n, j.date).forEach((p, i) => {""",
        """    if (offshore) ops.forEach(j => (j.peopleNeeds || []).forEach(n => pePessoas(n, j.date, j.date ? pjEnd(j) : '').forEach((p, i) => {""")
    rep("""      var ps = pePessoas(n, x.date).map(p => ({
        ...p
      }));""", """      var ps = pePessoas(n, x.date, x.date ? pjEnd(x) : '').map(p => ({
        ...p
      }));""")
    rep("""        if (ps[pi].desemb) ps[pi].offDesemb = dDiff(x.date, ps[pi].desemb);""",
        """        if (ps[pi].desemb) ps[pi].offDesemb = dDiff(pjEnd(x), ps[pi].desemb); // e36: conta do fim""")
    rep("""React.createElement("span", null, 'Quando cada pessoa embarca e desembarca. Com 🔗 a data acompanha a da operação (D = ' + (d.date ? fmtD(d.date) : 'data prevista') + ').')), (d.peopleNeeds || []).map((n, ni) => {
      var ps = pePessoas(n, d.date);""",
        """React.createElement("span", null, 'Quando cada pessoa embarca e desembarca. Com 🔗 a data acompanha a da operação (D = início, ' + (d.date ? fmtD(d.date) : 'data prevista') + '; F = fim, ' + (d.date ? fmtD(pjEnd(d)) : 'último dia') + '). Dias a bordo = dias antes do início + duração da operação + dias depois do fim (ex.: 10 dias, embarque D−2 e desembarque F+2 = 14 dias).')), (d.peopleNeeds || []).map((n, ni) => {
      var ps = pePessoas(n, d.date, d.date ? pjEnd(d) : '');""")
    rep("""      }, "Desembarque D"), React.createElement("input", {""", """      }, "Desembarque F"), React.createElement("input", {""")
    rep("""      }), React.createElement("b", {
        className: "eng-emb-d"
      }, p.desemb ? fmtD(p.desemb) : '—')) : React.createElement(React.Fragment, null, React.createElement("span", {""",
        """      }), React.createElement("b", {
        className: "eng-emb-d"
      }, p.desemb ? fmtD(p.desemb) : '—'), p.emb && p.desemb && React.createElement("span", {
        className: "eng-emb-dias",
        title: "Dias a bordo (embarque e desembarque contam)"
      }, Math.max(1, dDiff(p.emb, p.desemb) + 1) + ' dias')) : React.createElement(React.Fragment, null, React.createElement("span", {""")

    # ---- janela da operação: SO de faturamento e de consignação; VIDA opcional habilitada ----
    rep("""    var ok = tplMode ? !!d.tipoOp : !!(d.tipoOp && d.date && (!d.salesOrder || soValida(d.salesOrder)) && (d.tipoOp !== TIPO_OUTROS || String(d.tipoOutro || '').trim()));""",
        """    var ok = tplMode ? !!d.tipoOp : !!(d.tipoOp && d.date && (!d.salesOrder || soValida(d.salesOrder)) && (!d.soConsig || soValida(d.soConsig)) && (d.tipoOp !== TIPO_OUTROS || String(d.tipoOutro || '').trim()));""")
    rep("""    }))), !tplMode && React.createElement("div", {
      className: "g3"
    }, React.createElement("div", {
      className: "fld"
    }, React.createElement("label", {
      className: "lbl"
    }, "Sales Order"), React.createElement("input", {
      className: "ipt",
      inputMode: "numeric",
      value: d.salesOrder || '',
      onChange: e => set('salesOrder', soLimpa(e.target.value)),
      placeholder: "9 d\\xEDgitos \\u2014 pode ficar em branco"
    }), d.salesOrder && !soValida(d.salesOrder) && React.createElement("div", {
      className: "fld-err"
    }, 'A SO tem exatamente 9 números (' + String(d.salesOrder).length + '/9).')), React.createElement("div", {""",
        """    }))), !tplMode && React.createElement("div", {
      className: "g3 eng-g4"
    }, React.createElement("div", {
      className: "fld"
    }, React.createElement("label", {
      className: "lbl",
      title: "A SO do faturamento (reconhecimento de receita)"
    }, "Sales Order - Faturamento"), React.createElement("input", {
      className: "ipt eng-so-fat",
      inputMode: "numeric",
      value: d.salesOrder || '',
      onChange: e => set('salesOrder', soLimpa(e.target.value)),
      placeholder: "9 d\\xEDgitos \\u2014 pode ficar em branco"
    }), d.salesOrder && !soValida(d.salesOrder) && React.createElement("div", {
      className: "fld-err"
    }, 'A SO tem exatamente 9 números (' + String(d.salesOrder).length + '/9).')), React.createElement("div", {
      className: "fld"
    }, React.createElement("label", {
      className: "lbl",
      title: "A SO usada no envio do handover e na baixa de materiais"
    }, "Sales Order - Consigna\\xE7\\xE3o"), React.createElement("input", {
      className: "ipt eng-so-consig",
      inputMode: "numeric",
      value: d.soConsig || '',
      onChange: e => set('soConsig', soLimpa(e.target.value)),
      placeholder: "9 d\\xEDgitos \\u2014 handover e baixa"
    }), d.soConsig && !soValida(d.soConsig) && React.createElement("div", {
      className: "fld-err"
    }, 'A SO tem exatamente 9 números (' + String(d.soConsig).length + '/9).')), React.createElement("div", {""")
    rep("""    }, "N\\xBA VIDA"), React.createElement(VidaInput, {
      value: vidaExigido(d.tipoOp) ? d.vida || '' : '',
      disabled: !vidaExigido(d.tipoOp),
      onChange: v => set('vida', v),
      placeholder: vidaExigido(d.tipoOp) ? '6 números — obrigatório no handover' : 'não se aplica a este serviço'
    }), vidaExigido(d.tipoOp) && d.vida && !vidaValida(d.vida) && React.createElement("div", {""",
        """    }, "N\\xBA VIDA"), React.createElement(VidaInput, {
      value: vidaModeOf(d.tipoOp) !== 'blocked' ? d.vida || '' : '',
      disabled: vidaModeOf(d.tipoOp) === 'blocked',
      onChange: v => set('vida', v),
      placeholder: vidaExigido(d.tipoOp) ? '6 números — obrigatório no handover' : vidaModeOf(d.tipoOp) === 'optional' ? '6 números — opcional' : 'não se aplica a este serviço'
    }), vidaModeOf(d.tipoOp) !== 'blocked' && d.vida && !vidaValida(d.vida) && React.createElement("div", {""")

    # ---- handover: o complemento não é o handover da operação; a operação nova do complemento é do handover pai ----
    rep("""  var handoverDoJob = useCallback(pj => pj && pj.id ? (db.handovers || []).find(h => h.status !== 'cancelado' && !h.adicional && (h.opIds || []).includes(pj.id)) || null : null, [db.handovers]);""",
        """  var handoverDoJob = useCallback(pj => {
    if (!pj || !pj.id) return null;
    var hs = db.handovers || [];
    var h = hs.find(h => h.status !== 'cancelado' && !h.adicional && !h.complemento && (h.opIds || []).includes(pj.id));
    if (h) return h;
    // e36: a operação nova incluída num complemento fica com o handover que foi complementado
    var cp = hs.find(h => h.complemento && h.status !== 'cancelado' && (h.opsNovas || []).includes(pj.id));
    return cp && hs.find(h => h.id === cp.paiId) || null;
  }, [db.handovers]);""")
    rep("""        fonte: 'Inventário das sondas, contagem de ' + fmtD(cInv.data) + (cInv.por ? ' (' + cInv.por + ')' : ''),""",
        """        fonte: 'Inventário das sondas, ' + (cInv.mov ? cInv.mov.tipo === 'estorno' ? 'estorno da baixa do consumo de ' : 'baixa automática do consumo de ' : 'contagem de ') + fmtD(cInv.data) + (cInv.por ? ' (' + cInv.por + ')' : ''),""")
    # o saldo a bordo sem o consumo das operações com handover enviado (e ainda não concluídas)
    rep("""    var ab = saldoABordo(rig.id);
    var offshore = !!rig.id && rigAmbiente(rig) === 'offshore';""", """    var ab = saldoABordo(rig.id);
    var rsv = engHoReserva(rig.id, ops, ab); // e36
    var offshore = !!rig.id && rigAmbiente(rig) === 'offshore';""")
    rep("""      if (ab) bordo = it.sap && ab.bySap[String(it.sap)] != null ? ab.bySap[String(it.sap)] : ab.byNome[normNome(it.produto)] || 0;
      var dif = Math.max(0, Math.round((nec - (bordo || 0)) * 100) / 100);""",
        """      if (ab) bordo = it.sap && ab.bySap[String(it.sap)] != null ? ab.bySap[String(it.sap)] : ab.byNome[normNome(it.produto)] || 0;
      // e36: o consumo previsto das operações com handover enviado e ainda não concluídas sai do saldo a bordo
      var rs = engHoResDe(rsv, tipo, String(k).replace(/:cont$/, '')),
        bordoInv = bordo;
      if (rs && bordo != null) bordo = Math.max(0, engR2(bordo - rs.qtd));
      var dif = Math.max(0, Math.round((nec - (bordo || 0)) * 100) / 100);""")
    rep("""        calc: sq.passos.length > 1 || Number(it.contQ) > 0 ? engCalcTxt(sq, ops) : '',
        aBordo: bordo,""", """        calc: sq.passos.length > 1 || Number(it.contQ) > 0 ? engCalcTxt(sq, ops) : '',
        aBordo: bordo,
        aBordoInv: bordoInv,
        reservado: rs && bordoInv != null ? engR2(Math.min(bordoInv, rs.qtd)) : 0,
        reservOps: rs ? rs.ops : [],""")
    rep("""    return {
      ops,
      rig,
      ab,
      offshore,
      equipe,""", """    return {
      ops,
      rig,
      ab,
      reserva: rsv,
      offshore,
      equipe,""")
    # rascunho e data do barco no handover revisado / nos itens
    rep("""      comentarios: ex.comentarios || '',""", """      comentarios: ex.comentarios || '',
      dataBarco: ex.dataBarco || '',""")
    rep("""    }, hd.status === 'email' && hoEmailBanner((db.handovers || []).find(h => h.id === hd.editId)), ro && React.createElement("div", {""",
        """    }, hd.status === 'email' && hoEmailBanner((db.handovers || []).find(h => h.id === hd.editId)), !ro && engHoBarcoBox(hd), ro && React.createElement("div", {""")
    rep("""      }, "\\u2014") : fmtNum(q.aBordo)), React.createElement("td", {
        className: "r mono ho-dif\"""", """      }, "\\u2014") : React.createElement(React.Fragment, null, fmtNum(q.aBordo), engHoRsvTag(q))), React.createElement("td", {
        className: "r mono ho-dif\"""")
    rep("""    }, ro ? 'Fechar' : 'Cancelar'), !ro && React.createElement("button", {
      className: "btn-r",
      disabled: pend.length > 0,""", """    }, ro ? 'Fechar' : 'Cancelar'), !ro && engHoRascBotao(hd), !ro && React.createElement("button", {
      className: "btn-r",
      disabled: pend.length > 0,""")

    # ---- calendário: nos outros dias da operação, a faixa de continuação ----
    rep("""    }, "abrir")), (byDay[d] || []).slice(0, 3).map(j => {
      var mj = mobOfPlanned(j);
      return React.createElement("div", {""", """    }, "abrir")), (byDay[d] || []).slice(0, 3).map(j => {
      var mj = mobOfPlanned(j);
      var engSg = engCalSeg(j, d); // e36: a operação de vários dias — cartão no 1º dia, faixa de continuação nos outros
      if (engSg.k > 1) return engCalCont(j, d, engSg);
      return React.createElement("div", {""")
    rep("""      }, (rigById[j.rigId] || {}).name || '', " \\xB7 ", engNomeOp(j), engCalTipo(j), engRcCal(j)), mj && React.createElement("span", {""",
        """      }, (rigById[j.rigId] || {}).name || '', " \\xB7 ", engNomeOp(j), engCalTipo(j), engRcCal(j)), engCalDur(j), mj && React.createElement("span", {""")
