  /* ================= e30 (pedidos do Hugo, 04/12/2026) ================= */

  /* ---- Handover pela barra: "✉ Handover" ao lado de "⧉ Criar template" ----
     Pedido: "Remova o botão de handover de dentro dos boxes das operações e o coloque ao lado do botão Criar Template.
     Ao abrir o handover o usuário deve escolher a sonda e as opções de operação devem surgir logo abaixo, podendo o
     usuário selecionar mais de uma operação" — a mesma dinâmica do "Previsão de Embarque › Fechar embarque por operação"
     do Painel de Compras: sonda → meses (filtro da lista) → operações com caixinha (várias, de vários meses) → prévia
     do embarque (químicas e casing por operação, consumo, backup, a bordo, a embarcar) → SO, WBS e VIDA (de cada
     operação) → itens (backup, solicitado, lotes) → "✓ Fechar embarque e gerar o e-mail (.eml)" (a pré-visualização e
     os destinatários de sempre; Para/Cc ficam salvos para os próximos envios).
     O passo novo é hoDraft.step === 'sel' (o renderHandover chama renderEngHoSel); o passo 'id' é o renderEngHoId (a
     VIDA de cada operação marcada). Na janela da operação não há mais botão de handover; o "Handover" da Lista e o
     abrirHandover de uma operação sem handover abrem esta janela com a sonda e a operação já marcadas. */
  // operação que pode entrar num handover: com sonda, não é disponibilidade (vai pelo HI), nem cancelada, nem concluída,
  // de contrato ativo (e do contrato aberto, quando há um)
  var engHoOk = j => !!j && !!j.rigId && !ehDispTipo(j.tipoOp) && !engCancelada(j) && j.status !== PJ_STATUS.CANC && !engConcluida(j) && !(ctDoJob(j) || {}).archived && (!ctSel || pjDoContrato(j, ctSel));
  // ainda sem handover (as que já têm aparecem com o selo e se revisam em "Handovers enviados desta sonda")
  var engHoLivre = j => (j.status || PJ_STATUS.PLAN) === PJ_STATUS.PLAN && !handoverDoJob(j);
  var engHoOps = () => (db.plannedJobs || []).filter(j => engHoOk(j) && (engHoLivre(j) || handoverDoJob(j))).sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.well || '').localeCompare(String(b.well || '')));
  var engHoMes = j => String(j && j.date || '').slice(0, 7) || '';
  var engHoMesTxt = k => k ? engMesTxt(k) : 'sem data';
  var engHoNovo = (rigId, ops) => ({
    step: 'sel',
    origem: 'sel',
    selRig: rigId || '',
    selMeses: null,
    opIds: (ops || []).map(j => j.id),
    pjId: null, // e31: a operação principal só é definida no "Continuar" (os campos de cada uma vêm dela mesma)
    base: null,
    so: '',
    wbs: '',
    vida: '',
    vidas: {},
    buQuim: HO_BU_PADRAO,
    buCas: HO_BU_PADRAO,
    quim: {},
    cas: {},
    eqp: {},
    pes: {},
    editId: null,
    readOnly: false
  });
  // abre a janela; com uma operação (sem handover), já com a sonda dela e ela marcada. false = não serve (fluxo antigo)
  var engHoAbrirSel = (pj, rigId) => {
    if (pj && !(engHoOk(pj) && engHoLivre(pj))) return false;
    setHoDraft(engHoNovo(pj ? pj.rigId : rigId, pj ? [pj] : []));
    return true;
  };
  window.engHoAbrir = rigId => engHoAbrirSel(null, rigId); // para os testes
  var engHoBotao = () => engH("button", {
    className: "btn-o eng-ho-ab",
    style: {
      marginLeft: 'auto'
    },
    title: "Handover para o campo: escolha a sonda, marque as opera\xE7\xF5es (uma ou v\xE1rias), confira o embarque e gere o e-mail (.eml)",
    onClick: () => engHoAbrirSel(null, planF && Array.isArray(planF.rig) && planF.rig.length === 1 ? planF.rig[0] : '')
  }, "✉ Handover");
  // quantidade de cada produto numa operação, com a mesma chave das linhas do handover (hoCalc: SAP ou nome; ":cont" =
  // operação em contingência). e32: {f: firme, c: contingência da linha} (a contingência da química/casing é o outro
  // cenário do produto, na mesma linha)
  var engHoQtdOp = (j, campo, pref) => {
    var o = {};
    (j[campo] || []).forEach(n => {
      var k0 = n && (n.sap || n.name) ? pref + (n.sap || normNome(n.name)) : '';
      if (!k0) return;
      var k = k0 + (j.contingencia ? ':cont' : '');
      var x = o[k] || (o[k] = {
        f: 0,
        c: 0
      });
      if (n.cont) x.c += parseFloat(n.qty) || 0;else x.f += parseFloat(n.qty) || 0;
    });
    return o;
  };
  // célula da prévia: "50" / "50 · cont. 80" / "cont. 80"
  var engHoQtdTxt = v => !v || !v.f && !v.c ? '' : [v.f ? fmtNum(v.f) : '', v.c ? 'cont. ' + fmtNum(v.c) : ''].filter(Boolean).join(' · ');
  var engHoOpRot = j => (j.date ? fmtD(j.date) : 'sem data') + ' · ' + engNomeOp(j) + (engTitOp(j) && j.well ? ' (' + j.well + ')' : '') + ' · ' + (tipoTxt(j) || j.tipoOp || '') + (j.casing ? ' ' + j.casing : '');
  /* e31 (correção pedida pelo Hugo, 04/12/2026): "as informações de SO, WBS e VIDA são individuais por operação".
     Como já era a VIDA (hd.vida = da operação principal, hd.pjId; hd.vidas = das outras), a SO fica em hd.so/hd.sos e a
     WBS em hd.wbs/hd.wbss. Sem valor no rascunho, vale o que a própria operação já tem. */
  var hoSoDe = (hd, j) => j.id === hd.pjId ? hd.so || '' : (hd.sos || {})[j.id] != null ? hd.sos[j.id] : soLimpa(j.salesOrder || '');
  var hoWbsDe = (hd, j) => j.id === hd.pjId ? hd.wbs || '' : (hd.wbss || {})[j.id] != null ? hd.wbss[j.id] : String(j.wbs || '').trim();
  // os três campos das operações marcadas, com p0 como principal, sem perder o que já foi digitado (ao voltar e mudar a seleção)
  var engHoCampos = (x, ops, p0) => {
    var mapa = (k, ks, daOp) => {
      var m = {
        ...(x[ks] || {})
      };
      if (x.pjId) m[x.pjId] = x[k] || '';
      var v = j => m[j.id] != null ? m[j.id] : daOp(j);
      return {
        [k]: v(p0),
        [ks]: Object.fromEntries(ops.filter(j => j.id !== p0.id).map(j => [j.id, v(j)]))
      };
    };
    return {
      ...mapa('so', 'sos', j => soLimpa(j.salesOrder || '')),
      ...mapa('wbs', 'wbss', j => String(j.wbs || '').trim()),
      ...mapa('vida', 'vidas', j => vidaLimpa(j.vida || ''))
    };
  };
  // revisão de um handover enviado: a SO e a WBS da operação (antes da e31 o handover tinha uma SO só)
  var engHoSoIni = (ex, pj) => {
    var o = (ex && ex.operacoes || []).find(x => x.id === pj.id) || {};
    var v = soLimpa(pj.salesOrder || o.salesOrder || '');
    return v || (soValida(soLimpa(ex && ex.salesOrder || '')) ? soLimpa(ex.salesOrder) : '');
  };
  var engHoWbsIni = (ex, pj) => {
    var o = (ex && ex.operacoes || []).find(x => x.id === pj.id) || {};
    return String(pj.wbs || (o.wbs != null ? o.wbs : ex && ex.wbs) || '').trim();
  };
  // SO e WBS de cada operação na lista dos itens do handover
  var engHoSoWbsTag = (hd, j) => {
    var so = String(hoSoDe(hd, j) || '').trim(),
      wbs = String(hoWbsDe(hd, j) || '').trim();
    return engH("span", {
      className: 'ho-sowbs' + (soValida(so) ? '' : ' err'),
      title: soValida(so) ? 'Sales Order e WBS desta operação ("alterar", abaixo)' : 'Falta a Sales Order (9 números) desta operação: use "alterar", abaixo'
    }, 'SO ', engH("b", null, so || '—'), wbs ? engH(React.Fragment, null, ' · WBS ', engH("b", null, wbs)) : null);
  };
  var renderEngHoSel = hd => {
    var set = patch => setHoDraft(x => ({
      ...x,
      ...patch
    }));
    var fechar = () => setHoDraft(null);
    var todas = engHoOps();
    var rigs = [...new Set(todas.map(j => j.rigId))].map(id => (db.rigs || []).find(r => r.id === id)).filter(Boolean).sort((a, b) => rigFmt(a).localeCompare(rigFmt(b), 'pt', {
      numeric: true
    }));
    var rig = rigs.find(r => r.id === hd.selRig) || null;
    var opsRig = rig ? todas.filter(j => j.rigId === rig.id) : [];
    var meses = [...new Set(opsRig.map(engHoMes))];
    var mSel = Array.isArray(hd.selMeses) ? hd.selMeses : meses;
    var vis = opsRig.filter(j => mSel.includes(engHoMes(j)));
    var livres = vis.filter(engHoLivre);
    var sel = (hd.opIds || []).filter(id => opsRig.some(j => j.id === id && engHoLivre(j)));
    var selOps = opsRig.filter(j => sel.includes(j.id));
    var nVisSel = livres.filter(j => sel.includes(j.id)).length;
    var cts = [...new Set(selOps.map(engCtChave))];
    var ctNomes = cts.map(k => {
      var j = selOps.find(x => engCtChave(x) === k);
      return (ctDoJob(j) || {}).name || j.contratoLabel || '—';
    });
    var mesesSel = [...new Set(selOps.map(engHoMes))].map(engHoMesTxt);
    var c = selOps.length ? hoCalc({
      ...hd,
      opIds: selOps.map(j => j.id),
      pjId: selOps[0].id,
      base: selOps[0]
    }) : null;
    var qOps = selOps.map(j => ({
      j,
      q: engHoQtdOp(j, 'chems', 'q:'),
      c: engHoQtdOp(j, 'casingNeeds', 'c:')
    }));
    var tog = id => set({
      opIds: sel.includes(id) ? sel.filter(x => x !== id) : [...sel, id]
    });
    var todasVis = marcar => set({
      opIds: marcar ? [...new Set([...sel, ...livres.map(j => j.id)])] : sel.filter(id => !livres.some(j => j.id === id))
    });
    var envs = rig ? (db.handovers || []).filter(h => h && h.status === 'email' && !h.adicional && h.rigId === rig.id && (!ctSel || h.contratoId === ctSel.id || pjDoContrato({
      contratoLabel: h.contratoLabel
    }, ctSel))).sort((a, b) => String(b.email && b.email.em || b.atualizadoEm || '').localeCompare(String(a.email && a.email.em || a.atualizadoEm || ''))) : [];
    var continuar = () => {
      if (!selOps.length || cts.length > 1) return;
      var p0 = selOps[0];
      setHoDraft(x => ({
        ...x,
        ...engHoCampos(x, selOps, p0),
        step: 'id',
        origem: 'sel',
        pjId: p0.id,
        base: p0,
        opIds: selOps.map(j => j.id)
      }));
    };
    var excelPrevia = () => {
      if (!c) return;
      var cab = ['SAP', 'Produto', 'Unidade', ...qOps.map(o => engHoOpRot(o.j)), 'Consumo total (firme)', 'Contingência (sem backup)', 'Backup %', 'Necessidade c/ backup', 'A bordo', 'A embarcar'];
      // e32: a célula da operação é o firme (número) ou o texto "50 · cont. 80" quando há contingência
      var celX = v => !v ? '' : v.c ? engHoQtdTxt(v) : v.f || '';
      var lin = (l, k) => l.map(q => [q.sap || '', q.produto + (q.cont ? ' (contingência)' : ''), q.uom || '', ...qOps.map(o => celX(o[k][q.key])), q.previsto, Number(q.contQ) || '', q.backup, q.necessidade, q.aBordo != null ? q.aBordo : '', Number(q.solicitado) || 0]);
      var larg = [12, 40, 9, ...qOps.map(() => 22), 13, 14, 10, 18, 11, 12];
      engBaixarXlsx('Previa handover ' + (engRigCod(rig) || 'sonda') + ' ' + todayStr(), [['Químicas', [cab, ...lin(c.quim, 'q')], larg], ['Casing', [cab, ...lin(c.cas, 'c')], larg], ['Operações', [['Sonda', 'Data', 'Poço', 'Título', 'Operação', 'Contrato', 'Contingência'], ...selOps.map(j => [rigFmt(rig), j.date ? fmtD(j.date) : '', j.well || '', engTitOp(j), tipoTxt(j) || j.tipoOp || '', (ctDoJob(j) || {}).name || j.contratoLabel || '', j.contingencia ? 'Sim' : 'Não'])], [24, 12, 18, 30, 26, 30, 13]]]);
    };
    var tabela = (tit, linhas, k, cls) => engH("div", {
      className: 'eng-hosel-sec ' + cls
    }, engH("div", {
      className: "eng-hosel-st"
    }, tit + ' (' + linhas.length + ')'), linhas.length ? engH("div", {
      className: "tbl-scroll"
    }, engH("table", {
      className: "db-table eng-hosel-prev"
    }, engH("thead", null, engH("tr", null, engH("th", null, "SAP"), engH("th", null, "Produto"), engH("th", null, "Unid."), qOps.map(o => engH("th", {
      key: o.j.id,
      className: "ec-num",
      title: engHoOpRot(o.j)
    }, o.j.date ? fmtD(o.j.date) : '—', engH("br", null), engH("span", {
      className: "eng-hosel-thop"
    }, engNomeOp(o.j)))), engH("th", {
      className: "ec-num"
    }, "Consumo total"), engH("th", {
      className: "ec-num"
    }, "Backup %"), engH("th", {
      className: "ec-num"
    }, "Necessidade c/ backup"), engH("th", {
      className: "ec-num"
    }, "A bordo"), engH("th", {
      className: "ec-num"
    }, "A embarcar"))), engH("tbody", null, linhas.map(q => {
      var emb = Number(q.solicitado) || 0;
      return engH("tr", {
        key: q.key,
        className: q.cont ? 'ho-cont' : ''
      }, engH("td", {
        className: "mono"
      }, q.sap || '—'), engH("td", null, q.produto, q.cont && engH("span", {
        className: "eng-cont-pill"
      }, "conting\xEAncia")), engH("td", null, q.uom || ''), qOps.map(o => engH("td", {
        key: o.j.id,
        className: "ec-num"
      }, engHoQtdTxt(o[k][q.key]) || '–')), engH("td", {
        className: "ec-num"
      }, fmtNum(q.previsto), engCenTag(q)), engH("td", {
        className: "ec-num"
      }, fmtNum(q.backup) + '%'), engH("td", {
        className: "ec-num"
      }, fmtNum(q.necessidade)), engH("td", {
        className: "ec-num"
      }, q.aBordo != null ? fmtNum(q.aBordo) : '—'), engH("td", {
        className: 'ec-num eng-hosel-emb' + (emb > 0 ? ' on' : '')
      }, emb > 0 ? fmtNum(emb) : '– (coberto)'));
    })))) : engH("div", {
      className: "eng-help"
    }, 'Nenhum item previsto nas operações marcadas.'));
    var nEmb = c ? c.quim.concat(c.cas).filter(q => Number(q.solicitado) > 0).length : 0;
    return engH("div", {
      className: "overlay",
      style: {
        zIndex: 270
      },
      onClick: e => {} // só fecha pelos botões (como a janela da operação)
    }, engH("div", {
      className: "modal eng-modal eng-hosel",
      onClick: e => e.stopPropagation()
    }, engH("div", {
      className: "eng-mh"
    }, engH("div", {
      style: {
        minWidth: 0,
        flex: 1
      }
    }, engH("div", {
      className: "eng-mh-k"
    }, "Handover"), engH("div", {
      className: "eng-mh-t"
    }, "✉ Fechar embarque por opera\xE7\xE3o")), engH("button", {
      className: "modal-close",
      onClick: fechar
    }, "\xD7")), engH("div", {
      className: "eng-mb"
    }, engH("div", {
      className: "eng-help",
      style: {
        marginTop: 0
      }
    }, "Escolha a ", engH("b", null, "sonda"), " e marque as ", engH("b", null, "opera\xE7\xF5es"), " que v\xE3o neste embarque (uma ou v\xE1rias, de um m\xEAs ou de v\xE1rios). A pr\xE9via mostra o que cada opera\xE7\xE3o consome, o backup, o que j\xE1 est\xE1 a bordo e o que precisa embarcar. Depois: Sales Order, WBS e VIDA, os itens (backup, solicitado, lotes) e o e-mail (.eml)."), engH("div", {
      className: "eng-hosel-top"
    }, engH("div", {
      className: "fld"
    }, engH("label", {
      className: "lbl"
    }, "Sonda"), engH("select", {
      className: "sel eng-hosel-rig",
      value: rig ? rig.id : '',
      onChange: e => set({
        selRig: e.target.value,
        selMeses: null,
        opIds: []
      })
    }, engH("option", {
      value: ""
    }, rigs.length ? 'Escolha a sonda…' : '(nenhuma operação para handover)'), rigs.map(r => engH("option", {
      key: r.id,
      value: r.id
    }, rigFmt(r) + ' (' + todas.filter(j => j.rigId === r.id && engHoLivre(j)).length + ')')))), rig && meses.length > 0 && engH("div", {
      className: "eng-hosel-meses"
    }, engH("div", {
      className: "lbl"
    }, "Meses (filtro da lista)"), engH("div", {
      className: "eng-hosel-ml"
    }, meses.map(m => engH("label", {
      key: m || 'x',
      className: "ec-ck"
    }, engH("input", {
      type: "checkbox",
      checked: mSel.includes(m),
      onChange: () => set({
        selMeses: mSel.includes(m) ? mSel.filter(x => x !== m) : [...mSel, m]
      })
    }), engHoMesTxt(m)))))), !rig ? engH("div", {
      className: "eng-hosel-vazio"
    }, rigs.length ? 'Escolha a sonda: as operações dela aparecem aqui embaixo.' : ctSel ? 'Nenhuma operação prevista com sonda neste contrato (as concluídas, as canceladas e as de disponibilidade não entram).' : 'Nenhuma operação prevista com sonda (as concluídas, as canceladas e as de disponibilidade não entram).') : engH(React.Fragment, null, engH("div", {
      className: "eng-hosel-bar"
    }, engH("label", {
      className: "ec-ck eng-hosel-todas"
    }, engH("input", {
      type: "checkbox",
      checked: livres.length > 0 && nVisSel === livres.length,
      ref: el => {
        if (el) el.indeterminate = nVisSel > 0 && nVisSel < livres.length;
      },
      disabled: !livres.length,
      onChange: e => todasVis(e.target.checked)
    }), engH("b", null, "Opera\xE7\xF5es")), engH("span", {
      className: "eng-hosel-conta"
    }, selOps.length + ' operação(ões) marcada(s)' + (mesesSel.length ? ' · ' + mesesSel.join(', ') : ''))), engH("div", {
      className: "eng-hosel-ops"
    }, vis.length ? vis.map((j, i) => {
      var h = handoverDoJob(j);
      var livre = engHoLivre(j);
      var cab = i === 0 || engHoMes(vis[i - 1]) !== engHoMes(j);
      return engH(React.Fragment, {
        key: j.id
      }, cab && engH("div", {
        className: "eng-hosel-mes"
      }, engHoMesTxt(engHoMes(j))), engH("label", {
        className: 'eng-hosel-op' + (livre ? '' : ' dis') + (sel.includes(j.id) ? ' on' : ''),
        title: livre ? '' : 'Esta operação já tem handover: para revisar ou reenviar, use "Handovers enviados desta sonda", abaixo'
      }, engH("input", {
        type: "checkbox",
        checked: sel.includes(j.id),
        disabled: !livre,
        onChange: () => tog(j.id)
      }), engH("span", {
        className: "eng-hosel-opt"
      }, engHoOpRot(j)), !ctSel && engH("span", {
        className: "eng-hosel-ct"
      }, (ctDoJob(j) || {}).name || j.contratoLabel || ''), j.contingencia && engH("span", {
        className: "eng-cont-pill"
      }, 'Contingência · ' + (Number(j.risco) || 0) + '%'), h && engH("span", {
        className: "hm-tag"
      }, '✉ handover v' + (h.versao || 1))));
    }) : engH("div", {
      className: "eng-help"
    }, "Nenhuma opera\xE7\xE3o nos meses marcados.")), cts.length > 1 && engH("div", {
      className: "fld-err eng-hosel-cts"
    }, '⚠ O handover é de um contrato só: as operações marcadas são de ' + cts.length + ' contratos (' + ctNomes.join(', ') + '). Desmarque as de outro contrato.'), engH("div", {
      className: "hm-sec ec-sec"
    }, "Pr\xE9via do embarque"), !c ? engH("div", {
      className: "eng-hosel-vazio"
    }, "Marque as opera\xE7\xF5es acima para ver o embarque.") : engH(React.Fragment, null, engH("div", {
      className: "eng-help eng-hosel-res"
    }, engH("b", null, nEmb + ' item(ns) a embarcar'), ' · backup padrão ' + fmtNum(hoBuDe(hd, 'quim')) + '% (químicas) e ' + fmtNum(hoBuDe(hd, 'cas')) + '% (casing) no firme; a contingência da química/casing é o outro cenário, sem backup, e vale o maior (firme + backup ou a contingência) — ajuste no passo dos itens. ', c.ab ? 'A bordo: ' + c.ab.fonte + '.' : 'Sem contagem no Inventário das sondas nem DAR desta sonda: a bordo = 0.', c.eqp.length ? ' Equipamentos: ' + c.eqp.length + ' tipo(s).' : '', c.offshore ? c.pes.length ? ' Pessoal: ' + c.pes.length + ' embarque(s).' : '' : c.equipe.length ? ' Pessoal: ' + c.equipe.length + ' função(ões).' : ''), tabela('Químicas', c.quim, 'q', 'eng-hosel-quim'), tabela('Casing equipment', c.cas, 'c', 'eng-hosel-cas'))), rig && engH(React.Fragment, null, engH("div", {
      className: "hm-sec ec-sec"
    }, 'Handovers enviados desta sonda (' + envs.length + ')'), envs.length ? engH("div", {
      className: "tbl-scroll"
    }, engH("table", {
      className: "db-table eng-hosel-env"
    }, engH("thead", null, engH("tr", null, engH("th", null, "Enviado em"), engH("th", null, "Vers\xE3o"), engH("th", null, "Opera\xE7\xF5es"), engH("th", null, "SO"), engH("th", null, "Para"), engH("th", null))), engH("tbody", null, envs.map(h => {
      var pj0 = (db.plannedJobs || []).find(j => j.id === (h.opIds || [])[0]);
      var e = h.email || {};
      return engH("tr", {
        key: h.id
      }, engH("td", null, fmtDH(e.em || h.atualizadoEm)), engH("td", null, 'v' + (h.versao || 1)), engH("td", null, (h.operacoes || []).map(o => (o.date ? fmtD(o.date) + ' ' : '') + (o.well || o.tipoOp || '—')).join(', ')), engH("td", {
        className: "mono"
      }, h.salesOrder || '—'), engH("td", null, (e.para || []).join(', ') || '—'), engH("td", {
        style: {
          whiteSpace: 'nowrap'
        }
      }, engH("button", {
        className: "btn-o eng-hosel-rev",
        disabled: !pj0,
        onClick: () => pj0 && abrirHandover(pj0)
      }, "✎ Revisar / reenviar"), ' ', engH("button", {
        className: "btn-o eng-hosel-eml",
        onClick: () => baixarEmailHo(h)
      }, "⬇ .eml")));
    })))) : engH("div", {
      className: "eng-help"
    }, "Nenhum handover enviado para esta sonda" + (ctSel ? ' neste contrato.' : '.')))), engH("div", {
      className: "eng-mf"
    }, engH("button", {
      className: "btn-o eng-hosel-xls",
      disabled: !c,
      onClick: excelPrevia
    }, "⬇ Excel da pr\xE9via (sem fechar)"), engH("span", {
      style: {
        flex: 1
      }
    }), engH("button", {
      className: "btn-o",
      onClick: fechar
    }, "Cancelar"), engH("button", {
      className: "btn-r eng-hosel-ok",
      disabled: !selOps.length || cts.length > 1,
      onClick: continuar
    }, "Continuar → SO, WBS e VIDA"))));
  };

  /* ---- passo "SO, WBS e VIDA" (antes de tudo, como sempre). e31: uma linha por operação, cada uma com a sua Sales Order
     (obrigatória, 9 números), a sua WBS (opcional) e o seu Nº VIDA (quando a operação exige) ---- */
  var renderEngHoId = hd => {
    var c = hoCalc(hd);
    var ops = c.ops;
    var fechar = () => setHoDraft(null);
    var soDe = j => String(hoSoDe(hd, j) || '').trim();
    var semSo = ops.filter(j => !soValida(soDe(j)));
    var falta = ops.filter(j => vidaExigido(j.tipoOp) && !vidaValida(hoVidaDe(hd, j)));
    var pronto = !semSo.length && !falta.length && ops.length > 0;
    var setCampo = (k, ks) => (j, nv) => setHoDraft(x => j.id === x.pjId ? {
      ...x,
      [k]: nv
    } : {
      ...x,
      [ks]: {
        ...(x[ks] || {}),
        [j.id]: nv
      }
    });
    var setSo = setCampo('so', 'sos'),
      setWbs = setCampo('wbs', 'wbss'),
      setVida = setCampo('vida', 'vidas');
    return engH("div", {
      className: "overlay",
      style: {
        zIndex: 270
      },
      onClick: e => {}
    }, engH("div", {
      className: "modal eng-hoid",
      style: {
        width: 860,
        maxWidth: '96vw'
      },
      onClick: e => e.stopPropagation()
    }, engH("div", {
      className: "modal-title"
    }, engH("span", null, "Enviar Handover"), engH("button", {
      className: "modal-close",
      onClick: fechar
    }, "\xD7")), engH("div", {
      style: {
        fontSize: 12,
        color: 'var(--ink-2)'
      }
    }, engH("b", null, rigFmt(c.rig) || '—'), ' · ' + ops.length + ' operação(ões)' + (c.cliente ? ' · ' + c.cliente : '')), engH("div", {
      className: "eng-help",
      style: {
        marginTop: 0
      }
    }, 'A Sales Order, a WBS e o Nº VIDA são de cada operação. A SO (9 números) é obrigatória em todas — sem ela o handover não avança; a WBS é opcional; o Nº VIDA é pedido nas operações que exigem (bombeio e acidificação dispensam). Vêm preenchidos com o que cada operação já tem.'), engH("div", {
      className: "tbl-scroll"
    }, engH("table", {
      className: "db-table eng-hoid-tab",
      "data-tf": "0" // formulário: sem o filtro/ordem das tabelas (e12)
    }, engH("thead", null, engH("tr", null, engH("th", null, "Opera\xE7\xE3o"), engH("th", null, "Sales Order *"), engH("th", null, "WBS"), engH("th", null, "N\xBA VIDA *"))), engH("tbody", null, ops.map((j, k) => {
      var so = soDe(j),
        v = hoVidaDe(hd, j);
      return engH("tr", {
        key: j.id,
        className: "eng-hoid-op"
      }, engH("td", {
        className: "eng-hoid-opt"
      }, engHoOpRot(j)), engH("td", null, engH("input", {
        className: 'ipt eng-hoid-so' + (!soValida(so) ? ' ipt-err' : ''),
        autoFocus: k === 0,
        inputMode: "numeric",
        value: hoSoDe(hd, j),
        placeholder: "9 d\xEDgitos \u2014 ex.: 460067500",
        title: so && !soValida(so) ? 'A SO tem exatamente 9 números (' + so.length + '/9)' : '',
        onChange: e => setSo(j, soLimpa(e.target.value))
      })), engH("td", null, engH("input", {
        className: "ipt eng-hoid-wbs",
        value: hoWbsDe(hd, j),
        placeholder: "n\xBA do elemento WBS",
        onChange: e => setWbs(j, e.target.value)
      })), engH("td", null, vidaExigido(j.tipoOp) ? engH(VidaInput, {
        compact: true,
        value: v,
        err: !vidaValida(v),
        onChange: nv => setVida(j, nv)
      }) : engH("span", {
        className: "ho-vida na"
      }, "sem VIDA")));
    })))), semSo.length > 0 && engH("div", {
      className: "fld-err eng-hoid-err-so"
    }, 'Falta a Sales Order (9 números) de: ' + semSo.map(j => engNomeOp(j) + (soDe(j) ? ' (' + soDe(j).length + '/9)' : '')).join(', ') + '.'), falta.length > 0 && engH("div", {
      className: "fld-err eng-hoid-err-vida"
    }, 'Falta o Nº VIDA (H seguido de 6 números) de: ' + falta.map(j => engNomeOp(j)).join(', ') + '.'), engH("div", {
      style: {
        display: 'flex',
        gap: 8,
        justifyContent: 'flex-end',
        flexWrap: 'wrap'
      }
    }, hd.origem === 'sel' && !hd.editId && engH("button", {
      className: "btn-o eng-hoid-volta",
      onClick: () => setHoDraft(x => ({
        ...x,
        step: 'sel',
        selRig: x.selRig || (c.rig || {}).id || ''
      }))
    }, "\u2190 Voltar \xE0s opera\xE7\xF5es"), engH("span", {
      style: {
        flex: 1
      }
    }), engH("button", {
      className: "btn-o",
      onClick: fechar
    }, "Cancelar"), engH("button", {
      className: "btn-r eng-hoid-ok",
      disabled: !pronto,
      onClick: () => setHoDraft(x => ({
        ...x,
        step: 'itens'
      }))
    }, "Continuar \u2192"))));
  };
