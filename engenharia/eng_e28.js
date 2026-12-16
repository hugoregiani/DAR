  /* ================= e28 (pedidos do Hugo, 30/11/2026) =================
     1. "Título da operação" (campo livre, 1ª linha da seção 1 da janela da operação): é o nome mostrado nas barras do
        Gantt, no calendário, na janela do dia e na lista (sem título, fica como antes: poço ou tipo de operação).
     2. "⊘ Marcar como cancelada": marca a operação como cancelada (status CANCELADA + cancelada {em, por, motivo,
        statusAnt}); a janela fica travada (só "↺ Reativar operação"); no Gantt, no calendário e na lista ela aparece
        apagada, como uma sombra; continua fora da receita, do COGS, da fila da sonda e das exportações.
     3. Concluir operação: "💾 Salvar e concluir depois" guarda o que já foi lançado (concRasc) sem concluir; o botão da
        janela da operação vira "✓ Continuar a conclusão".
     4. "⚖ Divergências" na operação concluída: previsto × consumido de cada item (PPU, químicas, casing, pessoal),
        com a diferença em quantidade, em % e em US$, e os comentários da conclusão. */
  var engTitOp = j => String(j && j.titulo || '').trim();
  var engNomeOp = j => engTitOp(j) || j && (j.well || j.tipoOp) || '—';
  var engCancelada = j => !!j && j.status === PJ_STATUS.CANC;
  // químicas que se escolhem (janela da operação e da conclusão): o banco de químicas do app (Banco de Dados → Químicas)
  var engCatQuim = () => {
    var l = (db.quimicos || []).filter(q => q && String(q.sap || '').trim()).map(q => ({
      sap: String(q.sap).trim(),
      name: String(q.nome || q.name || '').trim() || String(q.sap).trim(),
      unit: String(q.unid || q.unit || '').trim()
    }));
    if (!l.length) return chemCatalog;
    return l.sort((a, b) => a.name.localeCompare(b.name, 'pt') || a.sap.localeCompare(b.sap));
  };
  var engCatCas = () => (db.casingEquip || []).filter(c => c && String(c.name || c.desc || '').trim()).map(c => ({
    sap: String(c.sap || ''),
    name: String(c.name || c.desc || '').trim(),
    unit: String(c.unit || c.uom || '').trim()
  })).sort((a, b) => a.name.localeCompare(b.name, 'pt'));
  // busca por SAP ou nome (sem acento, sem diferenciar maiúsculas)
  var engNormBusca = s => asciiName(String(s || '')).toLowerCase();
  var engBuscaCat = (cat, q, n) => {
    var t = engNormBusca(q).trim();
    if (!t) return [];
    var ps = t.split(/\s+/).filter(Boolean);
    var l = (cat || []).filter(i => {
      var s = engNormBusca((i.sap || '') + ' ' + (i.name || ''));
      return ps.every(p => s.indexOf(p) >= 0);
    });
    // o SAP digitado exatamente vem primeiro
    l.sort((a, b) => (String(b.sap) === t) - (String(a.sap) === t));
    return l.slice(0, n || 40);
  };

  /* ---- cancelar / reativar ---- */
  var engCancelar = d => {
    if (!d || !d.id) return;
    askConfirm({
      title: 'Marcar a operação como cancelada',
      okLabel: '⊘ Marcar como cancelada',
      danger: true,
      msg: engH("span", null, "Marcar ", engH("b", null, engNomeOp(d), d.well && engTitOp(d) ? ' · ' + d.well : '', " \xB7 ", tipoTxt(d) || d.tipoOp), " como cancelada?"),
      hint: 'A janela fica travada para edição e a operação aparece apagada (como uma sombra) no Gantt, no calendário e na lista. Ela sai da receita, do COGS e da fila da sonda. Dá para reativar depois.',
      input: {
        label: 'Motivo (opcional)',
        placeholder: 'Ex.: cliente adiou a operação'
      },
      onOk: mot => {
        var motivo = String(mot || '').trim();
        var reg = {
          em: new Date().toISOString(),
          por: (db.hoMail || {}).nome || currentUser() || '',
          motivo
        };
        var muda = j => ({
          ...j,
          status: PJ_STATUS.CANC,
          cancelada: {
            ...reg,
            statusAnt: j.status && j.status !== PJ_STATUS.CANC ? j.status : PJ_STATUS.PLAN
          }
        });
        updateDB(x => ({
          ...x,
          plannedJobs: comLog((x.plannedJobs || []).map(j => j.id === d.id ? muda(j) : j), [d.id], logE('Operação cancelada', {
            detalhe: motivo
          }))
        }), {
          kind: 'Operação',
          action: 'Alteração',
          name: (d.well || '') + ' · ' + (d.tipoOp || ''),
          user: currentUser() || '—',
          detail: 'Cancelada' + (motivo ? ': ' + motivo : '')
        });
        setPlanDraft(x => x && x.id === d.id ? muda(x) : x);
        setOkMsg('Operação cancelada ⊘');
        setTimeout(() => setOkMsg(''), 4000);
      }
    });
  };
  var engReativar = d => askConfirm({
    title: 'Reativar a operação',
    okLabel: '↺ Reativar',
    msg: engH("span", null, "Reativar ", engH("b", null, engNomeOp(d), " \xB7 ", tipoTxt(d) || d.tipoOp), "?"),
    hint: 'A operação volta para o planejamento (entra de novo na receita, no COGS e na fila da sonda) e a janela pode ser editada.',
    onOk: () => {
      var muda = j => {
        var o = {
          ...j,
          status: j.cancelada && j.cancelada.statusAnt || PJ_STATUS.PLAN
        };
        delete o.cancelada;
        return o;
      };
      updateDB(x => ({
        ...x,
        plannedJobs: comLog((x.plannedJobs || []).map(j => j.id === d.id ? muda(j) : j), [d.id], logE('Operação reativada'))
      }), {
        kind: 'Operação',
        action: 'Alteração',
        name: (d.well || '') + ' · ' + (d.tipoOp || ''),
        user: currentUser() || '—',
        detail: 'Reativada'
      });
      setPlanDraft(x => x && x.id === d.id ? muda(x) : x);
      setOkMsg('Operação reativada ✓');
      setTimeout(() => setOkMsg(''), 4000);
    }
  });
  // faixa no topo da janela da operação: cancelada ou conclusão em andamento (rascunho)
  var engE28Banner = d => {
    if (!d || !d.id || d.__tpl) return null;
    if (engCancelada(d)) {
      var c = d.cancelada || {};
      return engH("div", {
        className: "eng-canc-banner"
      }, engH("b", null, "⊘ Opera\xE7\xE3o cancelada"), engH("span", null, [c.em ? 'em ' + fmtDH(c.em) : '', c.por ? 'por ' + c.por : ''].filter(Boolean).join(' ')), c.motivo ? engH("span", {
        className: "eng-canc-mot"
      }, '“' + c.motivo + '”') : null, engH("em", null, "A janela est\xE1 travada. Para editar, use “↺ Reativar opera\xE7\xE3o”."));
    }
    if (d.concRasc && !engConcluida(d)) return engH("div", {
      className: "eng-rasc-banner"
    }, engH("b", null, "📝 Conclus\xE3o em andamento"), engH("span", null, 'rascunho salvo em ' + fmtDH(d.concRasc.em) + (d.concRasc.por ? ' por ' + d.concRasc.por : '')), engH("em", null, "Use “✓ Continuar a conclus\xE3o” para terminar."));
    return null;
  };
  // botões do rodapé da janela da operação (no lugar do engConcBotoes)
  var engE28Botoes = (d, travado, salvar) => {
    if (!d || !d.id || d.__tpl) return null;
    if (engCancelada(d)) return engH(React.Fragment, null, engH("span", {
      className: "ec-tag eng-canc-chip",
      title: d.cancelada ? 'Cancelada em ' + fmtDH(d.cancelada.em) + (d.cancelada.por ? ' por ' + d.cancelada.por : '') : 'Cancelada'
    }, "⊘ Cancelada"), engH("button", {
      className: "btn-o eng-reativar",
      title: "Volta a opera\xE7\xE3o para o planejamento",
      onClick: () => engReativar(d)
    }, "↺ Reativar opera\xE7\xE3o"));
    var conc = engConcluida(d);
    var nDiv = conc ? engDivergencias(d).nDiv : 0;
    return engH(React.Fragment, null, engConcBotoes(d, travado, salvar), conc && engH("button", {
      className: 'btn-o eng-div-btn' + (nDiv ? ' tem' : ''),
      title: "Previsto \xD7 consumido de cada item desta opera\xE7\xE3o",
      onClick: () => setEngDiv({
        pjId: d.id,
        so: true
      })
    }, "⚖ Diverg\xEAncias", engH("b", null, nDiv)), !conc && engH("button", {
      className: "btn-o eng-cancelar",
      title: "Marca a opera\xE7\xE3o como cancelada (fica apagada no Gantt e no calend\xE1rio, fora da receita)",
      onClick: () => engCancelar(d)
    }, "⊘ Marcar como cancelada"));
  };

  /* ---- divergências: previsto × consumido ---- */
  var [engDiv, setEngDiv] = useState(null);
  var engDivergencias = pj => {
    var c = pj && pj.ppuCons || null;
    var vazio = {
      secs: [],
      nDiv: 0,
      c
    };
    if (!c) return vazio;
    var ct = ctDoJob(pj);
    var data = c.data || pj.date;
    var idx = engRcCache.idx || (engRcCache.idx = engCogsIdx());
    var sit = (p, r) => Math.abs(r - p) < 1e-9 ? 'igual' : !p ? 'não previsto' : !r ? 'não usado' : r > p ? 'a mais' : 'a menos';
    var junta = (prev, real, chave, info, unitUsd) => {
      var m = {};
      var ord = [];
      var put = (l, campo) => (l || []).forEach(n => {
        var k = chave(n);
        if (!k) return;
        if (!m[k]) {
          m[k] = {
            k,
            prev: 0,
            real: 0,
            ovReal: 0,
            ovQtd: 0,
            n
          };
          ord.push(k);
        }
        m[k][campo] += engNum(n.qty) || 0;
        // e29: COGS final informado na conclusão (US$) na linha consumida
        var ov = campo === 'real' && n.usdTot != null && n.usdTot !== '' ? engNum(n.usdTot) : null;
        if (ov != null) {
          m[k].ovReal += ov;
          m[k].ovQtd += engNum(n.qty) || 0;
        }
      });
      put(prev, 'prev');
      put(real, 'real');
      return ord.map(k => {
        var x = m[k],
          u = unitUsd(x.n),
          dif = x.real - x.prev;
        var vPrev = u != null ? x.prev * u : null;
        var vReal = x.ovQtd ? x.ovReal + (u != null ? (x.real - x.ovQtd) * u : 0) : u != null ? x.real * u : null;
        return {
          ...info(x.n),
          k,
          prev: x.prev,
          real: x.real,
          dif,
          pct: x.prev ? dif / x.prev * 100 : null,
          u,
          vPrev,
          vReal,
          vDif: vReal != null && vPrev != null ? vReal - vPrev : vReal != null && !x.prev ? vReal : null,
          manual: !!x.ovQtd,
          sit: sit(x.prev, x.real)
        };
      });
    };
    var ppu = junta(pj.ppuNeeds, c.linhas, n => n && n.ref, n => {
      var it = ct && (ct.items || []).find(i => i.ref === n.ref) || {};
      return {
        cod: n.ref,
        nome: n.desc || it.desc || '',
        unid: n.unit || it.unit || ''
      };
    }, n => ct ? engUsdLinha(1, ctPreco(ct, n.ref, data), data) : null);
    var mat = n => ({
      cod: n.sap || '',
      nome: n.name || n.sap || '',
      unid: n.unit || ''
    });
    var cogsU = n => {
      var cc = engCogsDe(idx, n);
      return cc ? engNum(cc.usd) : null;
    };
    // e32: o previsto de química/casing é o maior cenário de cada produto (firme ou contingência)
    var quim = junta(engMatCen(pj.chems), c.quim, engKeyMat, mat, cogsU);
    var cas = junta(engMatCen(pj.casingNeeds), c.cas, engKeyMat, mat, cogsU);
    var dur = Number(pj.durationDays) || 1;
    var pesPrev = (pj.peopleNeeds || []).map(n => ({
      funcao: n.funcao,
      qty: engPesPrev(pj, n).hd // e36: duração + dias antes + dias depois
    }));
    var pesReal = (c.pes || []).map(p => ({
      funcao: p.funcao,
      qty: engNum(p.hd) || (engNum(p.pessoas) || 0) * (engNum(p.dias) || 0)
    }));
    var pes = junta(pesPrev, pesReal, n => n && n.funcao, n => ({
      cod: '',
      nome: n.funcao,
      unid: 'homem-dia'
    }), () => null);
    var secs = [{
      k: 'ppu',
      tit: 'Itens PPU (receita)',
      codT: 'Item',
      l: ppu,
      vT: 'Valor US$ (preço do contrato)'
    }, {
      k: 'quim',
      tit: 'Químicas (COGS)',
      codT: 'SAP',
      l: quim,
      vT: 'COGS US$'
    }, {
      k: 'cas',
      tit: 'Casing equipment (COGS)',
      codT: 'SAP',
      l: cas,
      vT: 'COGS US$'
    }, {
      k: 'pes',
      tit: 'Pessoal (homem-dia; previsto = pessoas × duração da operação)',
      codT: '',
      l: pes,
      vT: ''
    }];
    var soma = (l, k) => l.reduce((a, x) => a + (x[k] || 0), 0);
    return {
      secs,
      c,
      nDiv: secs.reduce((a, s) => a + s.l.filter(x => x.sit !== 'igual').length, 0),
      recPrev: soma(ppu, 'vPrev'),
      recReal: soma(ppu, 'vReal'),
      cogsPrev: soma(quim, 'vPrev') + soma(cas, 'vPrev'),
      cogsReal: soma(quim, 'vReal') + soma(cas, 'vReal')
    };
  };
  var renderEngDiv = () => {
    if (!engDiv) return null;
    var pj = (db.plannedJobs || []).find(j => j.id === engDiv.pjId);
    if (!pj) return null;
    var D = engDivergencias(pj);
    var c = D.c || {};
    var rig = (db.rigs || []).find(r => r.id === pj.rigId) || {};
    var ct = ctDoJob(pj);
    var fechar = () => setEngDiv(null);
    var fN = v => fmtNum(Math.round(v * 100) / 100);
    var dif = v => (v > 0 ? '+' : v < 0 ? '−' : '') + fN(Math.abs(v));
    var difU = v => v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + fmtUSD(Math.abs(v));
    var SIT = {
      'igual': 'Igual',
      'a mais': 'A mais',
      'a menos': 'A menos',
      'não previsto': 'Não previsto',
      'não usado': 'Não usado'
    };
    var cls = s => 'eng-div-sit eng-div-' + s.replace(/[^a-z]/g, '');
    var resumo = (rot, p, r, k) => engH("div", {
      className: 'eng-div-k eng-div-k-' + k
    }, engH("span", null, rot), engH("b", null, fmtUSD(r)), engH("em", null, 'previsto ' + fmtUSD(p) + ' · ', engH("i", {
      className: r - p > 1e-6 ? 'pos' : r - p < -1e-6 ? 'neg' : ''
    }, difU(r - p))));
    return engH("div", {
      className: "overlay",
      style: {
        zIndex: 276
      },
      onClick: e => {}
    }, engH("div", {
      className: "modal ec-modal eng-div-modal",
      onClick: e => e.stopPropagation()
    }, engH("div", {
      className: "modal-title"
    }, engH("span", null, '⚖ Divergências — ' + engNomeOp(pj) + (engTitOp(pj) && pj.well ? ' · ' + pj.well : '') + ' · ' + (tipoTxt(pj) || pj.tipoOp || '')), engH("button", {
      className: "modal-close",
      onClick: fechar
    }, "\xD7")), engH("div", {
      className: "ec-cons-id"
    }, [rigFmt(rig), ct ? ct.name : '', 'serviço em ' + fmtD(c.data || pj.date), pj.concluida ? 'concluída em ' + fmtDH(pj.concluida.em) + (pj.concluida.por ? ' por ' + pj.concluida.por : '') : ''].filter(Boolean).join(' · ')), engH("div", {
      className: "eng-div-ks"
    }, resumo('Receita realizada', D.recPrev, D.recReal, 'rec'), resumo('COGS realizado', D.cogsPrev, D.cogsReal, 'cogs'), engH("div", {
      className: "eng-div-k eng-div-k-n"
    }, engH("span", null, "Linhas com diverg\xEAncia"), engH("b", null, D.nDiv), engH("em", null, 'de ' + D.secs.reduce((a, s) => a + s.l.length, 0) + ' linha(s)'))), engH("div", {
      className: "eng-div-obs"
    }, engH("b", null, "Coment\xE1rios da conclus\xE3o"), engH("span", null, String(c.obs || '').trim() || 'Nenhum comentário.')), engH("label", {
      className: "eng-div-so"
    }, engH("input", {
      type: "checkbox",
      checked: !!engDiv.so,
      onChange: e => {
        var v = e.target.checked;
        setEngDiv(x => ({
          ...x,
          so: v
        }));
      }
    }), " Mostrar s\xF3 as linhas com diverg\xEAncia"), D.secs.map(s => {
      var l = engDiv.so ? s.l.filter(x => x.sit !== 'igual') : s.l;
      if (!s.l.length) return null;
      var temV = s.k !== 'pes';
      return engH(React.Fragment, {
        key: s.k
      }, engH("div", {
        className: "hm-sec ec-sec"
      }, s.tit + ' — ' + s.l.filter(x => x.sit !== 'igual').length + ' com divergência de ' + s.l.length), l.length ? engH("div", {
        className: "tbl-scroll"
      }, engH("table", {
        className: 'db-table eng-div-tab eng-div-tab-' + s.k
      }, engH("thead", null, engH("tr", null, [s.codT, 'Descrição', 'Unid.', 'Previsto', 'Consumido', 'Diferença', 'Dif. %'].concat(temV ? ['Unit. US$', 'Dif. ' + s.vT] : []).concat(['Situação']).filter((h, i) => i || s.codT).map((h, i) => engH("th", {
        key: i
      }, h)))), engH("tbody", null, l.map(x => engH("tr", {
        key: x.k,
        className: x.sit === 'igual' ? '' : 'eng-div-tr'
      }, s.codT ? engH("td", null, x.cod || '—') : null, engH("td", {
        className: "ec-desc"
      }, x.nome || '—'), engH("td", null, x.unid || ''), engH("td", {
        className: "ec-num"
      }, fN(x.prev)), engH("td", {
        className: "ec-num"
      }, fN(x.real)), engH("td", {
        className: 'ec-num eng-div-dif' + (x.dif > 1e-9 ? ' pos' : x.dif < -1e-9 ? ' neg' : '')
      }, dif(x.dif)), engH("td", {
        className: "ec-num"
      }, x.pct == null ? '—' : (x.pct > 0 ? '+' : '') + fmtNum(Math.round(x.pct * 10) / 10) + '%'), temV ? engH("td", {
        className: "ec-num"
      }, x.u == null ? '—' : fmtPUSD(x.u)) : null, temV ? engH("td", {
        className: 'ec-num' + (x.manual ? ' eng-div-man' : ''),
        title: x.manual ? 'O COGS final desta linha foi informado na conclusão: realizado ' + fmtUSD(x.vReal) : undefined
      }, difU(x.vDif), x.manual ? ' ✎' : '') : null, engH("td", null, engH("span", {
        className: cls(x.sit)
      }, SIT[x.sit] || x.sit))))))) : engH("div", {
        className: "eng-help"
      }, "Sem diverg\xEAncia nesta se\xE7\xE3o."));
    }), engH("div", {
      className: "ec-foot"
    }, engH("span", {
      style: {
        flex: 1
      }
    }), engH("button", {
      className: "btn-o",
      onClick: fechar
    }, "Fechar"))));
  };
