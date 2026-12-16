  /* ================= e36 (pedidos do Hugo, 16/12/2026) =================
     1. Calendário: "o forecast fica duplicando as operações quando muda a data (...) se eu excluo uma, ele exclui as
        duas (...) é só no calendário". Não era cópia: a operação de vários dias aparecia igual em cada dia. Agora o
        cartão completo fica no 1º dia e os outros dias mostram uma faixa fina de continuação ("↳ … 2/3").
     2. Diárias de pessoal: dias a bordo = duração da operação + dias antes do início + dias depois do fim (10 dias,
        embarque D−2 e desembarque F+2 = 14). O desembarque passa a contar do FIM da operação (antes, do início).
        Receita e COGS do mês: pela data de conclusão da operação (prevista: o último dia; concluída: a data lançada).
     3. Handover: salvar o rascunho em qualquer etapa; "＋ Complementar" um handover enviado (materiais a mais ou
        operação nova, justificativa obrigatória, outro e-mail); o consumo das operações com handover já enviado e ainda
        não concluídas sai do saldo a bordo; data do barco (grifada em amarelo no e-mail).
     4. Concluir operação: "Encaminhar Baixa para OTC" (etapa nova com SO de faturamento, VIDA, WBS e SO de consignação
        por seção, Químicos Baroid, saldo SAP e status por item, e-mail .eml); ao concluir, o consumo sai do
        inventário da sonda (histórico das movimentações no cartão da sonda). */

  /* ---- 1. calendário ---- */
  var engCalSeg = (j, d) => {
    var n = Math.max(1, Number(j && j.durationDays) || durOfTipo(j && j.tipoOp));
    var k = j && j.date && d ? dDiff(j.date, d) + 1 : 1;
    return {
      k,
      n
    };
  };
  // os outros dias de uma operação de vários dias: faixa fina, a mesma operação (clique abre)
  var engCalCont = (j, d, sg) => {
    var cor = PJ_GANTT_COR[pjCor(j)] || PJ_GANTT_COR.criada;
    return engH("div", {
      key: j.id,
      className: 'eng-cal-cont' + (engCancelada(j) ? ' eng-canc' : ''),
      "data-cal-cont": j.id,
      onClick: () => setPlanDraft({
        ...j
      }),
      title: 'Continuação de "' + (engNomeOp(j) || j.well || j.tipoOp || '') + '" — é a mesma operação, não uma cópia (' + fmtD(j.date) + ' → ' + fmtD(pjEnd(j)) + ', dia ' + sg.k + ' de ' + sg.n + '). Clique para abrir.',
      style: {
        color: cor.t,
        background: cor.c,
        ...engBarraCor(j, cor, 2)
      }
    }, engH("span", null, '↳ ' + ((rigById[j.rigId] || {}).name || '') + ' · ' + (engNomeOp(j) || '')), engH("b", null, sg.k + '/' + sg.n));
  };
  // no cartão do 1º dia: quantos dias e até quando
  var engCalDur = j => {
    var n = Math.max(1, Number(j && j.durationDays) || durOfTipo(j && j.tipoOp));
    return n > 1 && j.date ? engH("span", {
      className: "eng-cal-dur",
      title: n + ' dias: ' + fmtD(j.date) + ' → ' + fmtD(pjEnd(j)) + ' (nos outros dias aparece a faixa de continuação)'
    }, n + 'd → ' + fmtD(pjEnd(j)).slice(0, 5)) : null;
  };

  /* ---- 2. diárias de pessoal ---- */
  var engFimOp = j => j && j.date ? pjEnd(j) : '';
  // homem-dia previsto de uma linha de pessoal: offshore = Σ dias a bordo de cada pessoa (embarque → desembarque,
  // os dois dias contam); onshore = pessoas × duração
  var engPesPrev = (j, n) => {
    var q = Math.max(0, Math.round(engNum(n && n.qty) || 0));
    var dur = Math.max(1, Number(j && j.durationDays) || durOfTipo(j && j.tipoOp));
    if (!q) return {
      pessoas: 0,
      dias: 0,
      hd: 0
    };
    var rig = (db.rigs || []).find(r => r.id === (j && j.rigId));
    if (rig && rigAmbiente(rig) === 'offshore' && j.date) {
      var hd = pePessoas(n, j.date, engFimOp(j)).reduce((a, p) => a + (p.emb && p.desemb ? Math.max(1, dDiff(p.emb, p.desemb) + 1) : dur), 0);
      return {
        pessoas: q,
        dias: engR2(hd / q),
        hd
      };
    }
    return {
      pessoas: q,
      dias: dur,
      hd: q * dur
    };
  };
  // por função (as linhas da mesma função somadas)
  var engPesPrevFuncao = (j, funcao) => (j && j.peopleNeeds || []).filter(n => n && n.funcao === funcao).reduce((a, n) => {
    var v = engPesPrev(j, n);
    a.pessoas += v.pessoas;
    a.hd += v.hd;
    a.dias = a.pessoas ? engR2(a.hd / a.pessoas) : 0;
    return a;
  }, {
    pessoas: 0,
    dias: 0,
    hd: 0
  });

  /* ---- 3. handover: rascunho em qualquer etapa ---- */
  var engHoRascLista = () => Array.isArray(db.hoRascunhos) ? db.hoRascunhos : [];
  var engHoRascSalvar = hd => {
    if (!hd) return;
    var id = hd.rascId || 'hor_' + uid();
    var agora = new Date().toISOString();
    var p0 = hoOp(hd, hd.pjId || (hd.opIds || [])[0]) || hd.base || {};
    var rigId = hd.selRig || p0.rigId || '';
    var rig = (db.rigs || []).find(r => r.id === rigId) || {};
    var {
      mailNovo,
      ...resto
    } = hd;
    var reg = {
      id,
      rigId,
      salvoEm: agora,
      por: (db.hoMail || {}).nome || currentUser() || '',
      passo: hd.step || 'sel',
      opIds: [...(hd.opIds || [])],
      editId: hd.editId || null,
      draft: {
        ...resto,
        rascId: id
      }
    };
    updateDB(d => ({
      ...d,
      hoRascunhos: [...(Array.isArray(d.hoRascunhos) ? d.hoRascunhos : []).filter(r => r.id !== id), reg]
    }), {
      kind: 'Handover',
      action: 'Rascunho',
      name: (rigFmt(rig) || '—') + ' — ' + (hd.opIds || []).length + ' operação(ões)',
      user: reg.por || '—',
      detail: 'Rascunho salvo na etapa ' + (ENG_HO_PASSO[reg.passo] || reg.passo)
    });
    setHoDraft(x => x ? {
      ...x,
      rascId: id
    } : x);
    setOkMsg('💾 Rascunho do handover salvo — continue depois em “✉ Handover” › Rascunhos salvos');
    setTimeout(() => setOkMsg(''), 5000);
  };
  var ENG_HO_PASSO = {
    sel: 'Operações',
    id: 'SO, WBS e VIDA',
    itens: 'Itens',
    mail: 'E-mail',
    conf: 'Itens'
  };
  var engHoRascBotao = hd => hd && !hd.readOnly ? engH("button", {
    type: "button",
    className: "btn-o eng-ho-rasc",
    title: "Guarda tudo o que já foi preenchido neste handover (operações, SO/WBS/VIDA, itens, e-mail) para continuar depois, em “✉ Handover” › Rascunhos salvos",
    onClick: () => engHoRascSalvar(hd)
  }, hd.rascId ? '💾 Salvar rascunho (atualizar)' : '💾 Salvar rascunho') : null;
  var engHoRascExcluir = r => askConfirm({
    title: 'Excluir o rascunho do handover',
    okLabel: 'Excluir',
    danger: true,
    msg: engH("span", null, 'Excluir o rascunho salvo em ', engH("b", null, fmtDH(r.salvoEm)), '?'),
    onOk: () => updateDB(d => ({
      ...d,
      hoRascunhos: (Array.isArray(d.hoRascunhos) ? d.hoRascunhos : []).filter(x => x.id !== r.id)
    }))
  });
  // a lista dos rascunhos (na 1ª janela do handover)
  var engHoRascSec = hd => {
    var l = engHoRascLista().slice().sort((a, b) => String(b.salvoEm || '').localeCompare(String(a.salvoEm || '')));
    if (!l.length) return null;
    return engH("div", {
      className: "eng-ho-rascs"
    }, engH("div", {
      className: "hm-sec ec-sec"
    }, 'Rascunhos salvos (' + l.length + ')'), engH("div", {
      className: "tbl-scroll"
    }, engH("table", {
      className: "db-table eng-ho-rasc-tab",
      "data-tf": "0"
    }, engH("thead", null, engH("tr", null, engH("th", null, "Salvo em"), engH("th", null, "Sonda"), engH("th", null, "Etapa"), engH("th", null, "Opera\xE7\xF5es"), engH("th", null))), engH("tbody", null, l.map(r => {
      var rig = (db.rigs || []).find(x => x.id === r.rigId) || {};
      var ops = (r.opIds || []).map(id => (db.plannedJobs || []).find(j => j.id === id)).filter(Boolean);
      return engH("tr", {
        key: r.id,
        className: 'eng-ho-rasc-l' + (hd && hd.rascId === r.id ? ' on' : '')
      }, engH("td", null, fmtDH(r.salvoEm), r.por ? engH("div", {
        className: "eng-help",
        style: {
          margin: 0
        }
      }, r.por) : null), engH("td", null, rigFmt(rig) || '—'), engH("td", null, ENG_HO_PASSO[r.passo] || r.passo || '—', r.editId ? ' (revisão)' : ''), engH("td", null, ops.length ? ops.map(j => (j.date ? fmtD(j.date).slice(0, 5) + ' ' : '') + engNomeOp(j)).join(', ') : '—'), engH("td", {
        style: {
          whiteSpace: 'nowrap'
        }
      }, engH("button", {
        type: "button",
        className: "btn-r eng-ho-rasc-cont",
        onClick: () => setHoDraft({
          ...r.draft,
          rascId: r.id
        })
      }, "\u21BB Continuar"), ' ', engH("button", {
        type: "button",
        className: "btn-o eng-ho-rasc-x",
        title: "Excluir o rascunho",
        onClick: () => engHoRascExcluir(r)
      }, "\uD83D\uDDD1")));
    })))));
  };

  /* ---- 4. data do barco ---- */
  var engHoBarcoBox = hd => engH("div", {
    className: "eng-ho-barco"
  }, engH("label", {
    className: "lbl"
  }, "\uD83D\uDEA2 Data do barco (carregamento)"), engH("input", {
    type: "date",
    className: "ipt eng-ho-barco-in",
    value: hd.dataBarco || '',
    disabled: !!hd.readOnly,
    onChange: e => {
      var v = e.target.value;
      setHoDraft(x => ({
        ...x,
        dataBarco: v
      }));
    }
  }), engH("span", {
    className: "eng-help",
    style: {
      margin: 0
    }
  }, "O barco que atende o carregamento. Vai no e-mail, grifada em amarelo."));
  var engBarcoHtml = dt => dt ? `<div style="margin:0 0 12px"><span style="background:#FFFF00;color:#2A2F30;font-weight:700;font-size:13px;padding:3px 8px">&#128674; Data do barco (carregamento): ${hEsc(fmtD(dt))}</span></div>` : '';

  /* ---- 5. o consumo das operações com handover já enviado (e não concluídas) sai do saldo a bordo ----
     O inventário da sonda já tem o que foi embarcado para elas, mas não o consumo (a operação ainda não foi concluída).
     Por produto, o consumo previsto de cada uma (o firme; sem firme, a contingência). As que terminaram antes da
     contagem do inventário não entram (a contagem já mostra o consumo delas). */
  var engHoEnviado = j => !!(j && (handoverDoJob(j) || j.handoverId || j.hoEmailEm));
  var engHoReserva = (rigId, ops, ab) => {
    if (!rigId) return null;
    var ids = new Set((ops || []).map(j => j.id));
    // a data da última contagem física (as baixas automáticas de consumo não contam: não mostram o consumo das outras)
    var fis = (Array.isArray(db.invSondas) ? db.invSondas : []).filter(c => c && c.rigId === rigId && !c.mov).sort(engInvOrdD)[0];
    var dataInv = fis ? fis.data || '' : ab && ab.data || '';
    var pend = (db.plannedJobs || []).filter(j => j && j.rigId === rigId && !ids.has(j.id) && !engConcluida(j) && !engCancelada(j) && j.status !== PJ_STATUS.CANC && engHoEnviado(j) && (!dataInv || !j.date || engFimOp(j) >= dataInv)).sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    if (!pend.length) return null;
    var o = {
      quim: {},
      cas: {}
    };
    pend.forEach(j => [['chems', 'q:', o.quim], ['casingNeeds', 'c:', o.cas]].forEach(([campo, pref, m]) => {
      var q = engHoQtdOp(j, campo, pref);
      Object.keys(q).forEach(k => {
        var v = q[k];
        var cons = v.f > 0 ? v.f : v.c;
        if (!(cons > 0)) return;
        var x = m[k] || (m[k] = {
          qtd: 0,
          ops: []
        });
        x.qtd = engR2(x.qtd + cons);
        x.ops.push({
          id: j.id,
          qtd: engR2(cons)
        });
      });
    }));
    return {
      ops: pend,
      quim: o.quim,
      cas: o.cas,
      dataInv
    };
  };
  var engHoResDe = (rsv, tipo, k) => rsv && (rsv[tipo === 'cas' ? 'cas' : 'quim'] || {})[k] || null;
  var engHoOpCurta = j => (j.date ? fmtD(j.date).slice(0, 5) + ' ' : '') + engNomeOp(j);
  // na célula "A bordo": de onde veio o número
  var engHoRsvTag = q => q && Number(q.reservado) > 0 ? engH("div", {
    className: "eng-ho-rsv",
    title: 'Consumo previsto das operações com handover já enviado e ainda não concluídas: ' + (q.reservOps || []).map(x => {
      var j = (db.plannedJobs || []).find(y => y.id === x.id);
      return (j ? engHoOpCurta(j) : x.id) + ' (' + fmtNum(x.qtd) + ')';
    }).join(', ')
  }, 'inventário ' + fmtNum(q.aBordoInv) + ' − ' + fmtNum(q.reservado) + ' reservado') : null;
  var engHoRsvAviso = c => c && c.reserva && c.reserva.ops.length ? engH("div", {
    className: "eng-ho-rsv-aviso"
  }, engH("b", null, '↺ Saldo a bordo já descontado do consumo de ' + c.reserva.ops.length + ' operação(ões) com handover enviado e ainda não concluída(s): '), c.reserva.ops.map(j => engHoOpCurta(j)).join(' · '), '. O inventário já tem o que foi embarcado para elas, mas não o consumo (conta o firme de cada produto; sem firme, a contingência)' + (c.reserva.dataInv ? '; as que terminaram antes da contagem de ' + fmtD(c.reserva.dataInv) + ' não entram' : '') + '.') : null;

  // a nota do e-mail do handover (texto puro; quem chama escapa)
  var engHoRsvNota = rec => {
    var l = rec && rec.reservaOps || [];
    return l.length ? ' Saldo na sonda já descontado do consumo previsto de ' + l.length + ' operação(ões) com handover enviado e ainda não concluída(s) (o inventário já tem o que foi embarcado para elas, mas não o consumo): ' + l.map(o => (o.date ? fmtD(o.date) + ' ' : '') + (o.titulo || o.well || o.tipo || '—')).join('; ') + '.' : '';
  };

  /* ---- 6. complementar um handover enviado ---- */
  var [engHoComp, setEngHoComp] = useState(null);
  var engHoCompsDe = paiId => (db.handovers || []).filter(h => h && h.complemento && h.paiId === paiId && h.status !== 'cancelado').sort((a, b) => (a.n || 0) - (b.n || 0));
  var engHoCompAbrir = pai => {
    if (!pai) return;
    setEngHoComp({
      paiId: pai.id,
      novas: [],
      linhas: [],
      just: '',
      dataBarco: '',
      somarPrev: true,
      ids: {},
      busca: '',
      tipo: 'quim'
    });
  };
  var engHoCompOpsPai = pai => (pai.opIds || []).map(id => (db.plannedJobs || []).find(j => j.id === id)).filter(Boolean);
  // operações que podem entrar no complemento: a mesma sonda e o mesmo contrato, ainda sem handover
  var engHoCompCands = pai => {
    var ops = engHoCompOpsPai(pai);
    var cts = new Set(ops.map(engCtChave));
    return (db.plannedJobs || []).filter(j => j.rigId === pai.rigId && engHoOk(j) && engHoLivre(j) && (!cts.size || cts.has(engCtChave(j)))).sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  };
  // os materiais de uma operação nova (o que precisa embarcar, como no handover)
  var engHoCompLinhasOp = j => {
    var c = hoCalc({
      ...engHoNovo(j.rigId, [j]),
      pjId: j.id,
      base: j,
      opIds: [j.id]
    });
    return [...c.quim.map(q => [q, 'quim']), ...c.cas.map(q => [q, 'cas'])].filter(([q]) => Number(q.solicitado) > 0).map(([q, tipo]) => ({
      k: uid(),
      opId: j.id,
      tipo,
      sap: q.sap || '',
      nome: q.produto || q.sap || '',
      unid: q.uom || '',
      qty: engNumTxt(q.solicitado),
      auto: true
    }));
  };
  var engHoCompCogsU = l => engInvCogsU({
    sap: l.sap,
    nome: l.nome
  });
  var engHoCompRec = (st, pai, sel) => {
    var agora = new Date().toISOString();
    var ops = engHoCompOpsPai(pai);
    var novas = st.novas.map(id => (db.plannedJobs || []).find(j => j.id === id)).filter(Boolean);
    var todas = ops.concat(novas);
    var linhas = st.linhas.filter(l => (engNum(l.qty) || 0) > 0);
    var idsUsados = [...new Set(linhas.map(l => l.opId).concat(st.novas))];
    var opRec = j => {
      var nova = st.novas.includes(j.id);
      var x = (st.ids || {})[j.id] || {};
      var o = (pai.operacoes || []).find(y => y.id === j.id) || {};
      return {
        id: j.id,
        nova,
        well: j.well || '',
        titulo: engTitOp(j),
        tipoOp: j.tipoOp || '',
        tipo: tipoTxt(j) || j.tipoOp || '',
        casing: j.casing || '',
        date: j.date || '',
        salesOrder: nova ? soLimpa(x.so != null ? x.so : j.soConsig || '') : o.salesOrder || soLimpa(j.soConsig || ''),
        wbs: nova ? String(x.wbs != null ? x.wbs : j.wbs || '').trim() : o.wbs != null ? o.wbs : String(j.wbs || '').trim(),
        vida: nova ? vidaLimpa(x.vida != null ? x.vida : j.vida || '') : o.vida || vidaLimpa(j.vida || ''),
        vidaReq: vidaExigido(j.tipoOp)
      };
    };
    return {
      id: 'hoc_' + uid(),
      complemento: true,
      paiId: pai.id,
      paiVersao: pai.versao || 1,
      paiEm: pai.email && pai.email.em || pai.atualizadoEm || '',
      n: engHoCompsDe(pai.id).length + 1,
      status: 'email',
      loc: pai.loc,
      contratoId: pai.contratoId || '',
      contratoLabel: pai.contratoLabel || '',
      contratoNumero: pai.contratoNumero || '',
      clienteName: pai.clienteName || '',
      rigId: pai.rigId || '',
      sonda: pai.sonda || '',
      base: pai.base || '',
      offshore: !!pai.offshore,
      salesOrder: pai.salesOrder || '',
      opIds: todas.filter(j => idsUsados.includes(j.id)).map(j => j.id),
      opsNovas: novas.map(j => j.id),
      operacoes: todas.filter(j => idsUsados.includes(j.id)).map(opRec),
      itens: linhas.map(l => {
        var u = engHoCompCogsU(l);
        var q = engNum(l.qty) || 0;
        return {
          opId: l.opId,
          tipo: l.tipo === 'cas' ? 'cas' : 'quim',
          sap: l.sap || '',
          produto: l.nome || l.sap || '',
          uom: l.unid || '',
          qty: q,
          cogsU: u,
          cogs: u == null ? null : engR2(u * q),
          auto: !!l.auto
        };
      }),
      justificativa: String(st.just || '').trim(),
      dataBarco: st.dataBarco || '',
      somarPrev: !!st.somarPrev,
      engenheiro: String(sel && sel.nome || '').trim(),
      criadoEm: agora,
      atualizadoEm: agora,
      email: sel ? {
        em: agora,
        para: [...sel.para],
        cc: [...sel.cc],
        por: String(sel.nome || '').trim()
      } : null
    };
  };
  var engHoCompEmail = rec => {
    var ops = rec.operacoes || [];
    var o0 = ops.find(o => !o.nova) || ops[0] || {};
    var nomeOp = o => [o.tipo || o.tipoOp, o.casing].filter(Boolean).join(' ');
    var opRot = o => (o.date ? fmtD(o.date) + ' ' : '') + (o.titulo || o.well || nomeOp(o) || '—');
    var assunto = ['COMPLEMENTO ' + (rec.n || 1) + ' DE HANDOVER', rec.sonda || 'SEM SONDA', (o0.well || nomeOp(o0) || 'Operação'), 'SO ' + ([...new Set(ops.map(o => o.salesOrder).filter(Boolean))].join(' / ') || rec.salesOrder || '—')].join(' - ').toUpperCase();
    var arquivo = asciiName(fnSafe(assunto)).slice(0, 180) + '.eml';
    var quando = rec.email && rec.email.em || rec.criadoEm || new Date().toISOString();
    var regiao = hoRegiaoLbl(rec.loc);
    var opDe = id => ops.find(o => o.id === id) || {};
    var itens = rec.itens || [];
    var totU = engR2(itens.reduce((a, i) => a + (i.cogs || 0), 0)),
      semC = itens.filter(i => i.cogs == null).length;
    var html = '';
    var add = s => {
      html += s;
    };
    add(`<div style="font-family:Segoe UI,Arial,sans-serif;color:#43494E;max-width:1280px">`);
    add(`<div style="border-bottom:2px solid #CC0000;padding:0 0 5px;margin-bottom:10px"><span style="font-size:13px;font-weight:800;color:#CC0000;letter-spacing:.5px">HALLIBURTON</span><span style="font-size:12px;color:#8E979D"> | Cementing · Engenharia ${hEsc(regiao)}</span></div>`);
    add(`<div style="font-size:15px;font-weight:700;margin-bottom:2px;color:#2A2F30">Complemento ${hEsc(rec.n || 1)} do handover — ${hEsc(rec.sonda || '—')}</div>`);
    add(`<div style="font-size:11.5px;color:#6B7280;margin-bottom:12px">Handover enviado em ${hEsc(rec.paiEm ? fmtDH(rec.paiEm) : '—')} (versão ${hEsc(rec.paiVersao || 1)}) · complemento gerado em ${hEsc(fmtDH(quando))}</div>`);
    add(engBarcoHtml(rec.dataBarco));
    add(mailP('Prezados,<br>segue o <b>complemento ' + hEsc(rec.n || 1) + '</b> do handover desta sonda, com os materiais a mais para o embarque' + ((rec.opsNovas || []).length ? ' e a(s) operação(ões) que surgiram depois do envio' : '') + '.'));
    add(mailH2('Justificativa'));
    add(mailP('<b>' + hEsc(rec.justificativa || '—').replace(/\n/g, '<br>') + '</b>'));
    add(mailH2('Operações (' + ops.length + ')'));
    add(mailTable(['Poço', 'Título / operação', 'Data', 'SO - Consignação', 'WBS', 'Nº VIDA', 'Situação'], ops.map(o => [o.well || '—', [o.titulo, nomeOp(o)].filter(Boolean).join(' — ') || '—', o.date ? fmtD(o.date) : '—', o.salesOrder || '—', o.wbs || '—', o.vida || (o.vidaReq ? '—' : 'N/A'), o.nova ? 'NOVA — incluída neste complemento' : 'do handover enviado'])));
    add(mailH2('Materiais a embarcar (' + itens.length + ')'));
    var tab = mailTable(['Operação', 'Tipo', 'SAP', 'Produto', 'Unid.', 'Quantidade', 'COGS unit. (US$)', 'COGS (US$)'], itens.map(i => [opRot(opDe(i.opId)), i.tipo === 'cas' ? 'Casing' : 'Química', i.sap || '—', i.produto || '—', i.uom || '', hoNum(i.qty), i.cogsU == null ? 'sem COGS' : engUsdTxt(i.cogsU), i.cogs == null ? 'sem COGS' : engUsdTxt(i.cogs)]));
    var TD = 'padding:5px 8px;border-top:2px solid #B9BFC4;font-size:12px;font-weight:700;color:#2A2F30;';
    if (itens.length) tab = tab.replace('</tbody></table>', `</tbody><tfoot><tr><td colspan="7" style="${TD}text-align:right">${hEsc('Total do complemento' + (semC ? ' (' + semC + ' item(ns) sem COGS, fora do total)' : ''))}</td><td style="${TD}white-space:nowrap">${hEsc(engUsdTxt(totU))}</td></tr></tfoot></table>`);
    add(tab);
    add(mailP('Atenciosamente,<br><b>' + hEsc(rec.engenheiro || 'Engenharia') + '</b><br>Engenharia · Halliburton Cementing · ' + hEsc(regiao)));
    add(`<div style="border-top:1px solid #E8EAEC;margin-top:16px;padding-top:6px;font-size:10.5px;color:#9CA3AF">Complemento de handover gerado pelo EARL Forecast em ${hEsc(fmtDH(quando))}.</div></div>`);
    var T = [assunto, ''];
    if (rec.dataBarco) T.push('>>> DATA DO BARCO (CARREGAMENTO): ' + fmtD(rec.dataBarco) + ' <<<', '');
    T.push('Prezados,', 'segue o complemento ' + (rec.n || 1) + ' do handover desta sonda (handover enviado em ' + (rec.paiEm ? fmtDH(rec.paiEm) : '—') + ', versão ' + (rec.paiVersao || 1) + ').', '');
    T.push('JUSTIFICATIVA: ' + (rec.justificativa || '—'), '', 'OPERAÇÕES');
    ops.forEach(o => T.push('- ' + [o.well || '—', o.titulo || nomeOp(o), o.date ? fmtD(o.date) : '', 'SO ' + (o.salesOrder || '—'), o.wbs ? 'WBS ' + o.wbs : '', 'VIDA ' + (o.vida || (o.vidaReq ? '—' : 'N/A')), o.nova ? 'NOVA' : ''].filter(Boolean).join(' · ')));
    T.push('', 'MATERIAIS A EMBARCAR');
    itens.forEach(i => T.push('- ' + [matNm(i.sap, i.produto), hoNum(i.qty) + ' ' + (i.uom || ''), opRot(opDe(i.opId)), i.cogs == null ? 'sem COGS' : 'COGS ' + engUsdTxt(i.cogs)].join(' · ')));
    T.push('- Total do complemento: ' + engUsdTxt(totU), '', 'Atenciosamente,', rec.engenheiro || 'Engenharia', 'Engenharia · Halliburton Cementing · ' + regiao);
    return {
      assunto,
      arquivo,
      html,
      text: T.join('\n')
    };
  };
  var engHoCompBaixar = async h => {
    try {
      var em = engHoCompEmail(h);
      var blob = await buildEmlBlob({
        to: h.email && h.email.para || [],
        cc: h.email && h.email.cc || [],
        subject: em.assunto,
        html: em.html,
        text: em.text
      });
      forceDownload([new File([blob], em.arquivo, {
        type: 'message/rfc822'
      })]);
      setOkMsg('✉ E-mail do complemento baixado — abra o arquivo .eml no Outlook para enviar');
      setTimeout(() => setOkMsg(''), 4500);
    } catch (e) {
      setSyncErr('Falha ao gerar o e-mail: ' + (e && e.message || e));
    }
  };
  // somar uma linha à previsão da operação (química/casing firme)
  var engSomaPrev = (lista, l) => {
    var out = (lista || []).map(n => ({
      ...n
    }));
    var i = out.findIndex(n => n && !n.cont && (l.sap ? String(n.sap || '') === String(l.sap) : normNome(n.name) === normNome(l.nome)));
    var q = engNum(l.qty) || 0;
    if (i >= 0) out[i].qty = engR4((engNum(out[i].qty) || 0) + q);else out.push({
      sap: l.sap || '',
      name: l.nome || l.sap || '',
      unit: l.unid || '',
      qty: q
    });
    return out;
  };
  var engHoCompGerar = async (st, pai, sel) => {
    var rec = engHoCompRec(st, pai, sel);
    var em = engHoCompEmail(rec);
    rec.email.assunto = em.assunto;
    rec.email.arquivo = em.arquivo;
    var blob;
    try {
      blob = await buildEmlBlob({
        to: sel.para,
        cc: sel.cc,
        subject: em.assunto,
        html: em.html,
        text: em.text
      });
    } catch (e) {
      setSyncErr('Falha ao gerar o e-mail: ' + (e && e.message || e));
      return;
    }
    forceDownload([new File([blob], em.arquivo, {
      type: 'message/rfc822'
    })]);
    var agora = rec.criadoEm;
    var resumo = rec.itens.length + ' material(is)' + (rec.opsNovas.length ? ' · ' + rec.opsNovas.length + ' operação(ões) nova(s)' : '') + ' · ' + engUsdTxt(engR2(rec.itens.reduce((a, i) => a + (i.cogs || 0), 0)));
    updateDB(d => {
      var pjs = (d.plannedJobs || []).map(j => {
        var o = rec.operacoes.find(x => x.id === j.id);
        if (!o) return j;
        var x = {
          ...j
        };
        if (o.nova) {
          x.handoverId = pai.id;
          x.hoEmailEm = agora;
          x.hoEmailVersao = pai.versao || 1;
          x.soConsig = o.salesOrder || x.soConsig || '';
          x.wbs = o.wbs != null && o.wbs !== '' ? o.wbs : x.wbs || '';
          if (o.vida) x.vida = o.vida;
        }
        // os materiais a mais somados à previsão da operação (consumo e COGS); os da operação nova já são dela
        if (rec.somarPrev) rec.itens.filter(i => i.opId === j.id && !i.auto).forEach(i => {
          var l = {
            sap: i.sap,
            nome: i.produto,
            unid: i.uom,
            qty: i.qty
          };
          if (i.tipo === 'cas') x.casingNeeds = engSomaPrev(x.casingNeeds, l);else x.chems = engSomaPrev(x.chems, l);
        });
        return x;
      });
      return {
        ...d,
        handovers: [...(d.handovers || []), rec],
        hoMail: {
          ...(d.hoMail || {}),
          emails: sel.lista,
          to: sel.para,
          cc: sel.cc,
          nome: rec.engenheiro || (d.hoMail || {}).nome
        },
        plannedJobs: comLog(pjs, rec.operacoes.map(o => o.id), logE('Complemento ' + rec.n + ' do handover enviado por e-mail', {
          detalhe: resumo + ' · para: ' + sel.para.join(', '),
          comentario: rec.justificativa
        }))
      };
    }, {
      kind: 'Handover',
      action: 'Complemento',
      name: (rec.sonda || '—') + ' — complemento ' + rec.n,
      user: rec.engenheiro || '—',
      detail: 'E-mail ' + em.assunto + ' · para ' + sel.para.join(', ')
    });
    setEngHoComp(null);
    setOkMsg('✉ E-mail do complemento ' + rec.n + ' gerado — abra o arquivo .eml no Outlook, confira e clique em Enviar');
    setTimeout(() => setOkMsg(''), 8000);
  };

  /* destinatários (Para/Cc) com a lista salva — o mesmo jeito do e-mail do handover */
  var engDest = (st, set, cfg, salvarLista, pref) => {
    var lista = st.mailLista != null ? st.mailLista : cfg.emails || [];
    var para = st.mailTo != null ? st.mailTo : (cfg.to || []).filter(e => lista.includes(e));
    var cc = st.mailCc != null ? st.mailCc : (cfg.cc || []).filter(e => lista.includes(e));
    var nome = st.mailNome != null ? st.mailNome : cfg.nome || (db.hoMail || {}).nome || '';
    var novo = st.mailNovo || '';
    var novoOk = hoEmailValido(novo);
    var igual = novoOk ? lista.find(x => x.toLowerCase() === novo.trim().toLowerCase()) : null;
    var adicionar = onde => {
      if (!novoOk) return;
      var e = igual || novo.trim();
      var l = igual ? lista : [...lista, e];
      set({
        mailLista: l,
        mailNovo: '',
        mailTo: onde === 'to' ? [...para.filter(x => x !== e), e] : para.filter(x => x !== e),
        mailCc: onde === 'cc' ? [...cc.filter(x => x !== e), e] : cc.filter(x => x !== e)
      });
      if (!igual) salvarLista(l);
    };
    var tirar = e => {
      var l = lista.filter(x => x !== e);
      set({
        mailLista: l,
        mailTo: para.filter(x => x !== e),
        mailCc: cc.filter(x => x !== e)
      });
      salvarLista(l);
    };
    var marcar = (e, onde) => {
      if (onde === 'to') set({
        mailTo: para.includes(e) ? para.filter(x => x !== e) : [...para, e],
        mailCc: cc.filter(x => x !== e)
      });else set({
        mailCc: cc.includes(e) ? cc.filter(x => x !== e) : [...cc, e],
        mailTo: para.filter(x => x !== e)
      });
    };
    var ui = engH(React.Fragment, null, engH("div", {
      className: "tbl-scroll"
    }, engH("table", {
      className: "db-table hm-tab " + pref + '-dest',
      "data-tf": "0"
    }, engH("thead", null, engH("tr", null, engH("th", {
      style: {
        width: 54
      }
    }, "Para"), engH("th", {
      style: {
        width: 54
      }
    }, "Cc"), engH("th", null, "E-mail"), engH("th", {
      style: {
        width: 40
      }
    }))), engH("tbody", null, lista.map(e => engH("tr", {
      key: e
    }, engH("td", null, engH("input", {
      type: "checkbox",
      className: pref + '-to',
      checked: para.includes(e),
      onChange: () => marcar(e, 'to'),
      "aria-label": 'Para: ' + e
    })), engH("td", null, engH("input", {
      type: "checkbox",
      className: pref + '-cc',
      checked: cc.includes(e),
      onChange: () => marcar(e, 'cc'),
      "aria-label": 'Cc: ' + e
    })), engH("td", {
      className: "hm-addr"
    }, e), engH("td", null, engH("button", {
      type: "button",
      className: "btn-o hm-x",
      title: "Tirar da lista salva",
      onClick: () => tirar(e)
    }, "\xD7")))), !lista.length && engH("tr", null, engH("td", {
      colSpan: 4,
      style: {
        color: 'var(--ink-3)',
        fontStyle: 'italic'
      }
    }, "Nenhum e-mail na lista ainda — adicione abaixo."))))), engH("div", {
      className: "hm-add"
    }, engH("input", {
      className: 'ipt ' + pref + '-novo' + (novo && !novoOk ? ' ipt-err' : ''),
      type: "email",
      value: novo,
      placeholder: "e-mail — ex.: nome@halliburton.com",
      onChange: e => set({
        mailNovo: e.target.value
      }),
      onKeyDown: e => {
        if (e.key === 'Enter') adicionar('to');
      }
    }), engH("button", {
      type: "button",
      className: 'btn-o ' + pref + '-addto',
      disabled: !novoOk,
      onClick: () => adicionar('to')
    }, "＋ Para"), engH("button", {
      type: "button",
      className: 'btn-o ' + pref + '-addcc',
      disabled: !novoOk,
      onClick: () => adicionar('cc')
    }, "＋ Cc")), novo && !novoOk && engH("div", {
      className: "fld-err"
    }, "E-mail incompleto."), engH("div", {
      className: "fld",
      style: {
        marginTop: 10
      }
    }, engH("label", {
      className: "lbl"
    }, "Seu nome (assina o e-mail)"), engH("input", {
      className: 'ipt ' + pref + '-nome',
      value: nome,
      placeholder: "ex.: Hugo Regiani",
      onChange: e => set({
        mailNome: e.target.value
      })
    })));
    return {
      lista,
      para,
      cc,
      nome,
      ui
    };
  };
  var engPrevEmail = html => engH("details", {
    className: "hm-prev"
  }, engH("summary", null, "👁 Pr\xE9-visualizar o e-mail"), engH("iframe", {
    title: "Pr\xE9-visualiza\xE7\xE3o do e-mail",
    sandbox: "",
    srcDoc: '<!doctype html><meta charset="utf-8"><body style="margin:12px;background:#fff">' + html + '</body>'
  }));

  var renderEngHoComp = () => {
    var st = engHoComp;
    if (!st) return null;
    var pai = (db.handovers || []).find(h => h.id === st.paiId);
    if (!pai) return null;
    var set = patch => setEngHoComp(x => x ? {
      ...x,
      ...(typeof patch === 'function' ? patch(x) : patch)
    } : x);
    var fechar = () => setEngHoComp(null);
    var opsPai = engHoCompOpsPai(pai);
    var cands = engHoCompCands(pai);
    var novas = st.novas.map(id => (db.plannedJobs || []).find(j => j.id === id)).filter(Boolean);
    var todas = opsPai.concat(novas);
    var opDe = id => todas.find(j => j.id === id);
    var tog = j => set(x => x.novas.includes(j.id) ? {
      novas: x.novas.filter(id => id !== j.id),
      linhas: x.linhas.filter(l => !(l.auto && l.opId === j.id))
    } : {
      novas: [...x.novas, j.id],
      linhas: [...x.linhas, ...engHoCompLinhasOp(j)]
    });
    var setId = (j, k, v) => set(x => ({
      ids: {
        ...(x.ids || {}),
        [j.id]: {
          ...((x.ids || {})[j.id] || {}),
          [k]: v
        }
      }
    }));
    var idDe = (j, k, daOp) => {
      var x = (st.ids || {})[j.id] || {};
      return x[k] != null ? x[k] : daOp;
    };
    var setL = (k, patch) => set(x => ({
      linhas: x.linhas.map(l => l.k === k ? {
        ...l,
        ...patch
      } : l)
    }));
    var cat = st.tipo === 'cas' ? engInvCatCas() : engInvCat();
    var busca = String(st.busca || '').trim();
    var achado = busca ? cat.find(c => (c.sap + ' — ' + c.nome) === busca) || cat.find(c => c.sap === busca.split(' — ')[0].trim()) || cat.find(c => normNome(c.nome) === normNome(busca)) : null;
    var addMat = () => {
      if (!achado) return;
      set(x => ({
        busca: '',
        linhas: [...x.linhas, {
          k: uid(),
          opId: (todas[0] || {}).id || '',
          tipo: x.tipo === 'cas' ? 'cas' : 'quim',
          sap: achado.sap,
          nome: achado.nome,
          unid: achado.unid,
          qty: ''
        }]
      }));
    };
    var dest = engDest(st, set, db.hoMail || {}, l => updateDB(d => ({
      ...d,
      hoMail: {
        ...(d.hoMail || {}),
        emails: l
      }
    })), 'eng-hocomp');
    var linhasOk = st.linhas.filter(l => (engNum(l.qty) || 0) > 0);
    var falta = [];
    if (!linhasOk.length && !novas.length) falta.push('um material com quantidade ou uma operação nova');
    if (!String(st.just || '').trim()) falta.push('a justificativa');
    novas.forEach(j => {
      if (!soValida(soLimpa(idDe(j, 'so', j.soConsig || '')))) falta.push('a SO - Consignação de ' + engNomeOp(j));
      if (vidaExigido(j.tipoOp) && !vidaValida(idDe(j, 'vida', j.vida || ''))) falta.push('o Nº VIDA de ' + engNomeOp(j));
    });
    if (st.linhas.some(l => (engNum(l.qty) || 0) > 0 && !opDe(l.opId))) falta.push('a operação de cada material');
    if (!dest.para.length) falta.push('ao menos um destinatário em “Para”');
    var rec = engHoCompRec(st, pai, dest);
    var em = engHoCompEmail(rec);
    var totU = engR2(rec.itens.reduce((a, i) => a + (i.cogs || 0), 0));
    var rotOp = j => (j.date ? fmtD(j.date) : 'sem data') + ' · ' + engNomeOp(j) + (engTitOp(j) && j.well ? ' (' + j.well + ')' : '');
    return engH("div", {
      className: "overlay",
      style: {
        zIndex: 275
      },
      onClick: e => {}
    }, engH("div", {
      className: "modal eng-modal eng-hocomp",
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
    }, '＋ Complementar o handover — ' + (pai.sonda || '—'))), engH("button", {
      className: "modal-close",
      onClick: fechar
    }, "\xD7")), engH("div", {
      className: "eng-mb"
    }, engH("div", {
      className: "eng-help",
      style: {
        marginTop: 0
      }
    }, 'Handover enviado em ', engH("b", null, fmtDH(pai.email && pai.email.em || pai.atualizadoEm)), ' (versão ' + (pai.versao || 1) + ')' + (engHoCompsDe(pai.id).length ? ' · já tem ' + engHoCompsDe(pai.id).length + ' complemento(s)' : '') + '. Acrescente materiais ao embarque (de uma operação do handover ou de uma operação nova, que surgiu depois do envio). Sai outro e-mail, com a justificativa.'), engH("div", {
      className: "hm-sec ec-sec"
    }, "1. Opera\xE7\xF5es do handover"), engH("div", {
      className: "eng-hocomp-ops"
    }, opsPai.map(j => engH("span", {
      key: j.id,
      className: "hm-tag"
    }, rotOp(j)))), engH("div", {
      className: "hm-sec ec-sec"
    }, "2. Incluir opera\xE7\xE3o nova (surgiu depois do envio)"), cands.length ? engH("div", {
      className: "eng-hocomp-cands"
    }, cands.map(j => {
      var on = st.novas.includes(j.id);
      return engH("div", {
        key: j.id,
        className: 'eng-hocomp-cand' + (on ? ' on' : '')
      }, engH("label", {
        className: "ec-ck"
      }, engH("input", {
        type: "checkbox",
        className: "eng-hocomp-nova",
        checked: on,
        onChange: () => tog(j)
      }), rotOp(j)), on && engH("div", {
        className: "eng-hocomp-ids"
      }, engH("label", null, 'SO - Consignação *', engH("input", {
        className: 'ipt eng-hocomp-so' + (soValida(soLimpa(idDe(j, 'so', j.soConsig || ''))) ? '' : ' ipt-err'),
        inputMode: "numeric",
        value: idDe(j, 'so', soLimpa(j.soConsig || '')),
        placeholder: "9 d\xEDgitos",
        onChange: e => setId(j, 'so', soLimpa(e.target.value))
      })), engH("label", null, 'WBS', engH("input", {
        className: "ipt eng-hocomp-wbs",
        value: idDe(j, 'wbs', j.wbs || ''),
        onChange: e => setId(j, 'wbs', e.target.value)
      })), vidaModeOf(j.tipoOp) !== 'blocked' ? engH("label", null, 'Nº VIDA' + (vidaExigido(j.tipoOp) ? ' *' : ''), engH(VidaInput, {
        compact: true,
        value: idDe(j, 'vida', vidaLimpa(j.vida || '')),
        err: vidaExigido(j.tipoOp) && !vidaValida(idDe(j, 'vida', j.vida || '')),
        onChange: v => setId(j, 'vida', v)
      })) : engH("span", {
        className: "ho-vida na"
      }, "sem VIDA")));
    })) : engH("div", {
      className: "eng-help"
    }, "Nenhuma opera\xE7\xE3o nova desta sonda e deste contrato sem handover."), engH("div", {
      className: "hm-sec ec-sec"
    }, '3. Materiais a embarcar (' + st.linhas.length + ')'), engH("div", {
      className: "eng-hocomp-add"
    }, engH("select", {
      className: "sel eng-hocomp-tipo",
      value: st.tipo,
      onChange: e => set({
        tipo: e.target.value,
        busca: ''
      })
    }, engH("option", {
      value: "quim"
    }, "\uD83E\uDDEA Qu\xEDmica"), engH("option", {
      value: "cas"
    }, "\uD83D\uDD29 Casing")), engH("input", {
      className: "ipt eng-hocomp-busca",
      list: "eng-hocomp-cat",
      value: st.busca || '',
      placeholder: 'SAP ou nome — só o banco de dados do app (' + (st.tipo === 'cas' ? 'Casing equipment' : 'Químicos') + ')',
      onChange: e => set({
        busca: e.target.value
      }),
      onKeyDown: e => {
        if (e.key === 'Enter') addMat();
      }
    }), engH("datalist", {
      id: "eng-hocomp-cat"
    }, cat.slice(0, 600).map(c => engH("option", {
      key: c.sap,
      value: c.sap + ' — ' + c.nome
    }))), engH("button", {
      type: "button",
      className: "btn-o eng-hocomp-addmat",
      disabled: !achado || !todas.length,
      onClick: addMat
    }, "＋ Adicionar")), busca && !achado && engH("div", {
      className: "fld-err"
    }, "N\xE3o achei este produto no banco de dados do app."), st.linhas.length > 0 && engH("div", {
      className: "tbl-scroll"
    }, engH("table", {
      className: "db-table eng-hocomp-tab",
      "data-tf": "0"
    }, engH("thead", null, engH("tr", null, engH("th", null, "Opera\xE7\xE3o"), engH("th", null, "Tipo"), engH("th", null, "SAP"), engH("th", null, "Produto"), engH("th", null, "Unid."), engH("th", {
      className: "r"
    }, "Quantidade"), engH("th", {
      className: "r"
    }, "COGS (US$)"), engH("th", null))), engH("tbody", null, st.linhas.map(l => {
      var u = engHoCompCogsU(l),
        q = engNum(l.qty) || 0;
      return engH("tr", {
        key: l.k,
        className: "eng-hocomp-l"
      }, engH("td", null, engH("select", {
        className: "sel eng-hocomp-op",
        value: l.opId,
        onChange: e => setL(l.k, {
          opId: e.target.value
        })
      }, todas.map(j => engH("option", {
        key: j.id,
        value: j.id
      }, rotOp(j))))), engH("td", null, l.tipo === 'cas' ? 'Casing' : 'Química', l.auto ? engH("div", {
        className: "eng-help",
        style: {
          margin: 0
        }
      }, "da opera\xE7\xE3o nova") : null), engH("td", {
        className: "mono"
      }, l.sap || '—'), engH("td", null, l.nome), engH("td", null, l.unid || ''), engH("td", {
        className: "r"
      }, engH("input", {
        className: "qty-input eng-hocomp-qtd",
        value: l.qty,
        inputMode: "decimal",
        onChange: e => setL(l.k, {
          qty: e.target.value
        }),
        style: {
          width: 80
        }
      })), engH("td", {
        className: "r mono"
      }, q > 0 ? u == null ? 'sem COGS' : engUsdTxt(engR2(u * q)) : '–'), engH("td", null, engH("button", {
        type: "button",
        className: "btn-o hm-x",
        title: "Tirar",
        onClick: () => set(x => ({
          linhas: x.linhas.filter(y => y.k !== l.k)
        }))
      }, "\xD7")));
    })), engH("tfoot", null, engH("tr", {
      className: "eng-ho-tot"
    }, engH("td", {
      colSpan: 6,
      className: "r"
    }, 'Total do complemento'), engH("td", {
      className: "r mono eng-hocomp-tot"
    }, engUsdTxt(totU)), engH("td", null))))), engH("label", {
      className: "ec-ck eng-hocomp-somar"
    }, engH("input", {
      type: "checkbox",
      checked: !!st.somarPrev,
      onChange: e => set({
        somarPrev: e.target.checked
      })
    }), 'Somar os materiais acrescentados à previsão da operação (consumo e COGS). Desmarque se for só backup a mais.'), engH("div", {
      className: "hm-sec ec-sec"
    }, "4. Data do barco e justificativa"), engH("div", {
      className: "eng-ho-barco"
    }, engH("label", {
      className: "lbl"
    }, "\uD83D\uDEA2 Data do barco (carregamento)"), engH("input", {
      type: "date",
      className: "ipt eng-hocomp-barco",
      value: st.dataBarco || '',
      onChange: e => set({
        dataBarco: e.target.value
      })
    })), engH("div", {
      className: "fld"
    }, engH("label", {
      className: "lbl"
    }, "Justificativa *"), engH("textarea", {
      className: 'ipt eng-hocomp-just' + (String(st.just || '').trim() ? '' : ' ipt-err'),
      rows: 3,
      style: {
        width: '100%',
        boxSizing: 'border-box'
      },
      value: st.just || '',
      placeholder: "Por que este complemento? (obrigat\xF3rio — vai no e-mail)",
      onChange: e => set({
        just: e.target.value
      })
    })), engH("div", {
      className: "hm-sec ec-sec"
    }, "5. Destinat\xE1rios"), dest.ui, engH("div", {
      className: "hm-sum",
      style: {
        marginTop: 10
      }
    }, engH("div", {
      className: "hm-k"
    }, "Assunto"), engH("div", {
      className: "hm-assunto eng-hocomp-assunto"
    }, em.assunto)), engPrevEmail(em.html)), engH("div", {
      className: "eng-mf"
    }, falta.length > 0 && engH("span", {
      className: "ho-pend"
    }, 'Para gerar, falta: ' + falta.join(' · ')), engH("span", {
      style: {
        flex: 1
      }
    }), engH("button", {
      className: "btn-o",
      onClick: fechar
    }, "Cancelar"), engH("button", {
      className: "btn-r eng-hocomp-ok",
      disabled: falta.length > 0,
      onClick: () => engHoCompGerar(st, pai, dest)
    }, "\u2713 Gerar o e-mail do complemento (.eml)"))));
  };

  /* ---- 7. concluir: "Encaminhar Baixa para OTC" ----
     A janela da conclusão (renderEngCons, concluir) ganha uma etapa: depois do consumo, "📤 Encaminhar Baixa para OTC"
     mostra a SO de faturamento e a VIDA (para corrigir), as seções Itens PPU, Químicos, Químicos Baroid e Casing
     equipment (WBS e SO de consignação de cada uma; o saldo SAP e a conversão de cada item, de livre escrita; o status
     OK / SALDO PENDENTE) e os destinatários (salvos). "✓ Concluir e gerar o e-mail para OTC (.eml)" conclui a
     operação, baixa o .eml e tira o consumo do inventário da sonda. */
  var ENG_OTC_SECS = [['ppu', 'Itens PPU', false], ['quim', 'Químicos', true], ['bar', 'Químicos Baroid', true], ['cas', 'Casing equipment', true]];
  var engOtcIni = pj => {
    var o = pj && pj.otc || {};
    var secs = o.secs || {};
    var wbs0 = String(pj && pj.wbs || '').trim(),
      so0 = soLimpa(pj && pj.soConsig || '');
    var sec = k => ({
      wbs: secs[k] && secs[k].wbs != null ? secs[k].wbs : k === 'ppu' ? '' : wbs0,
      soConsig: secs[k] && secs[k].soConsig != null ? secs[k].soConsig : so0
    });
    return {
      soFat: soLimpa(o.soFat != null ? o.soFat : pj && pj.salesOrder || ''),
      vida: vidaLimpa(o.vida != null ? o.vida : pj && pj.vida || ''),
      secs: {
        ppu: sec('ppu'),
        quim: sec('quim'),
        bar: sec('bar'),
        cas: sec('cas')
      },
      baroid: Array.isArray(o.baroid) ? [...o.baroid] : null,
      saldo: {
        ...(o.saldo || {})
      },
      conv: {
        ...(o.conv || {})
      }
    };
  };
  // Baroid: o que foi marcado nesta operação; sem marcação, o que já foi marcado antes (em qualquer operação)
  var engOtcEhBaroid = (otc, key) => Array.isArray(otc.baroid) ? otc.baroid.includes(key) : ((db.otcCfg || {}).baroid || []).includes(key);
  var engOtcItens = (ctx, otc) => {
    var ppu = ctx.rows.filter(r => r.q > 0).map(r => ({
      key: 'p:' + r.l.ref,
      sap: r.l.ref,
      desc: r.it.desc || '',
      qty: r.q,
      unid: r.it.unit || '',
      cogsU: null
    }));
    var mat = (lista, pref) => (lista || []).filter(m => (engNum(m.qty) || 0) > 0).map(m => {
      var q = engNum(m.qty);
      var c = engCogsDe(ctx.cIdx, m);
      var u = c ? engNum(c.usd) : null;
      var ov = m.usdTot != null && m.usdTot !== '' ? engNum(m.usdTot) : null;
      if (ov != null && q > 0) u = ov / q;
      return {
        key: pref + engKeyMat(m),
        sap: m.sap || '',
        desc: m.name || m.sap || '',
        qty: q,
        unid: m.unit || '',
        cogsU: u
      };
    });
    var quim = mat(engCons.quim, 'q:');
    return {
      ppu,
      quim: quim.filter(i => !engOtcEhBaroid(otc, i.key)),
      bar: quim.filter(i => engOtcEhBaroid(otc, i.key)),
      cas: mat(engCons.cas, 'c:')
    };
  };
  var engOtcStatus = (otc, i) => {
    var s = engNum((otc.saldo || {})[i.key]);
    return s != null && s >= i.qty - 1e-9 ? 'ok' : 'pend';
  };
  var engOtcEmail = (ctx, otc, itens, nome) => {
    var pj = ctx.pj,
      rig = ctx.rig || {},
      ct = ctx.ct;
    var sonda = rigFmt(rig) || '—',
      poco = pj.well || '—',
      tit = engTitOp(pj) || tipoTxt(pj) || pj.tipoOp || '—';
    var cliente = pj.clienteName || ct && ct.clientName || '';
    var assunto = 'Reconhecimento de Receita / Reporte de Consumo- ' + sonda + ' | ' + poco + ' | ' + tit;
    var arquivo = asciiName(fnSafe(assunto)).slice(0, 180) + '.eml';
    var data = ctx.data ? fmtD(ctx.data) : '—';
    var soFat = otc.soFat || '—';
    var soSec = k => String(otc.secs[k] && otc.secs[k].soConsig || '').trim();
    var comItens = ENG_OTC_SECS.filter(([k]) => itens[k].length);
    var soCons = [...new Set(comItens.map(([k]) => soSec(k)).filter(Boolean))];
    var soConsTxt = soCons.length > 1 ? comItens.filter(([k]) => soSec(k)).map(([k, t]) => soSec(k) + ' (' + t + ')').join(' · ') : soCons[0] || '—';
    var COLS = ['CLIENTE', 'POÇO', 'TÍTULO DA OPERAÇÃO', 'SALES ORDER - CONSIGNAÇÃO', 'SALES ORDER - FATURAMENTO', 'SAP', 'DESCRIÇÃO', 'QUANTIDADE', 'UOM', 'CONVERSÃO', 'SALDO SAP', 'UOM', 'STATUS', 'COGS UNITÁRIO (USD)', 'COGS TOTAL (USD)'];
    var TH = 'padding:5px 7px;border:1px solid #B9BFC4;background:#E8EAEC;font-size:11px;font-weight:700;color:#2A2F30;text-align:left;white-space:nowrap;';
    var TD = 'padding:4px 7px;border:1px solid #D4DADD;font-size:12px;color:#2A2F30;vertical-align:top;';
    var num = v => v == null || v === '' ? '—' : fmtNum(v);
    var usd = v => v == null ? '—' : engUsdTxt(v);
    var linhaVals = (k, i) => {
      var stt = engOtcStatus(otc, i);
      var saldo = String((otc.saldo || {})[i.key] || '').trim();
      return {
        cel: [cliente || '—', poco, tit, soSec(k) || '—', soFat, i.sap || '—', i.desc || '—', num(i.qty), i.unid || '', String((otc.conv || {})[i.key] || '').trim() || '—', saldo || '—', i.unid || '', stt === 'ok' ? 'OK' : 'SALDO PENDENTE', usd(i.cogsU == null ? null : engR2(i.cogsU)), usd(i.cogsU == null ? null : engR2(i.cogsU * i.qty))],
        stt
      };
    };
    var tabela = (k, t) => {
      var l = itens[k];
      var cab = `<div style="font-size:13px;font-weight:700;color:#2A2F30;margin:16px 0 4px">${hEsc(t)} (${l.length})</div>` + (k !== 'ppu' || soSec(k) ? `<div style="font-size:11.5px;color:#6B7280;margin:0 0 6px">${otc.secs[k] && String(otc.secs[k].wbs || '').trim() ? 'WBS: <b>' + hEsc(String(otc.secs[k].wbs).trim()) + '</b> · ' : ''}SALES ORDER - CONSIGNAÇÃO: <b>${hEsc(soSec(k) || '—')}</b></div>` : '');
      if (!l.length) return cab + '<p style="font-size:12px;color:#8E979D;margin:2px 0 12px">— sem itens —</p>';
      var th = COLS.map(h => `<th style="${TH}">${hEsc(h)}</th>`).join('');
      var tr = l.map(i => {
        var v = linhaVals(k, i);
        return '<tr>' + v.cel.map((c, n) => n === 12 ? `<td style="${TD}font-weight:700;white-space:nowrap;color:#FFFFFF;background:${v.stt === 'ok' ? '#2E7D32' : '#C62828'}">${hEsc(c)}</td>` : `<td style="${TD}${n >= 7 && n !== 9 && n !== 11 ? 'text-align:right;white-space:nowrap;' : ''}">${hEsc(c)}</td>`).join('') + '</tr>';
      }).join('');
      var tot = l.reduce((a, i) => a + (i.cogsU == null ? 0 : i.cogsU * i.qty), 0);
      var foot = k === 'ppu' ? '' : `<tfoot><tr><td colspan="14" style="${TD}text-align:right;font-weight:700">${hEsc('Total ' + t)}</td><td style="${TD}text-align:right;font-weight:700;white-space:nowrap">${hEsc(usd(engR2(tot)))}</td></tr></tfoot>`;
      return cab + `<table cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:2px 0 14px;font-family:Segoe UI,Arial,sans-serif"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody>${foot}</table>`;
    };
    var bullets = [['Data', data], ['Sonda', sonda], ['Poço', poco], ['Título da operação', tit], ['Sales Order - Consignação', soConsTxt], ['Sales Order - Faturamento', soFat]];
    if (otc.vida) bullets.push(['Nº VIDA', otc.vida]);
    var html = `<div style="font-family:Segoe UI,Arial,sans-serif;color:#2A2F30;font-size:13px">` + '<p style="margin:0 0 10px">Prezados,</p><p style="margin:0 0 10px">Por gentileza prosseguir com a baixa de materiais conforme abaixo:</p>' + '<ul style="margin:0 0 12px;padding-left:22px">' + bullets.map(b => `<li style="margin:2px 0"><b>${hEsc(b[0])}:</b> ${hEsc(b[1])}</li>`).join('') + '</ul>' + ENG_OTC_SECS.map(([k, t]) => tabela(k, t)).join('') + `<p style="margin:16px 0 0">Atenciosamente,<br><b>${hEsc(nome || 'Engenharia')}</b></p></div>`;
    var T = ['Prezados,', '', 'Por gentileza prosseguir com a baixa de materiais conforme abaixo:', ''];
    bullets.forEach(b => T.push('• ' + b[0] + ': ' + b[1]));
    ENG_OTC_SECS.forEach(([k, t]) => {
      T.push('', t.toUpperCase() + (otc.secs[k] && String(otc.secs[k].wbs || '').trim() ? ' — WBS ' + String(otc.secs[k].wbs).trim() : '') + ' — SO consignação ' + (soSec(k) || '—'));
      if (!itens[k].length) T.push('- (sem itens)');
      itens[k].forEach(i => T.push('- ' + linhaVals(k, i).cel.join(' | ')));
    });
    T.push('', 'Atenciosamente,', nome || 'Engenharia');
    return {
      assunto,
      arquivo,
      html,
      text: T.join('\n')
    };
  };
  var engOtcSalvarCfg = (d, otc) => {
    // o que foi marcado como Baroid vale para as próximas (por SAP/nome)
    var b = new Set((d.otcCfg || {}).baroid || []);
    var marcados = otc.baroidUsados || [];
    (otc.naoBaroidUsados || []).forEach(k => b.delete(k));
    marcados.forEach(k => b.add(k));
    return {
      ...d,
      otcCfg: {
        ...(d.otcCfg || {}),
        baroid: [...b]
      }
    };
  };
  var renderEngOtc = ctx => {
    var pj = ctx.pj,
      rig = ctx.rig || {};
    var otc = engCons.otc || engOtcIni(pj);
    var setO = fn => setEngCons(x => x ? {
      ...x,
      otc: fn(x.otc || engOtcIni(pj))
    } : x);
    var setSec = (k, campo, v) => setO(o => ({
      ...o,
      secs: {
        ...o.secs,
        [k]: {
          ...o.secs[k],
          [campo]: v
        }
      }
    }));
    var setItem = (campo, key, v) => setO(o => ({
      ...o,
      [campo]: {
        ...(o[campo] || {}),
        [key]: v
      }
    }));
    var itens = engOtcItens(ctx, otc);
    var togBaroid = key => setO(o => {
      var atual = [...itens.quim, ...itens.bar].filter(i => engOtcEhBaroid(o, i.key)).map(i => i.key);
      return {
        ...o,
        baroid: atual.includes(key) ? atual.filter(k => k !== key) : [...atual, key]
      };
    });
    var setM = patch => setEngCons(x => x ? {
      ...x,
      otcMail: {
        ...(x.otcMail || {}),
        ...patch
      }
    } : x);
    var dest = engDest(engCons.otcMail || {}, setM, db.otcMail || {}, l => updateDB(d => ({
      ...d,
      otcMail: {
        ...(d.otcMail || {}),
        emails: l
      }
    })), 'eng-otc');
    var em = engOtcEmail(ctx, otc, itens, dest.nome);
    var modoVida = vidaModeOf(pj.tipoOp);
    var falta = [];
    if (otc.soFat && !soValida(otc.soFat)) falta.push('SO de faturamento com 9 números');
    ENG_OTC_SECS.forEach(([k, t]) => {
      var v = String(otc.secs[k] && otc.secs[k].soConsig || '').trim();
      if (v && !soValida(v)) falta.push('SO de consignação (' + t + ') com 9 números');
    });
    if (modoVida === 'required' && otc.vida && !vidaValida(otc.vida)) falta.push('Nº VIDA no formato H + 6 números');
    if (!dest.para.length) falta.push('ao menos um destinatário em “Para”');
    var nPend = ENG_OTC_SECS.reduce((a, [k]) => a + itens[k].filter(i => engOtcStatus(otc, i) !== 'ok').length, 0);
    var concluir = async () => {
      if (falta.length) return;
      var agora = new Date().toISOString();
      var blob;
      try {
        blob = await buildEmlBlob({
          to: dest.para,
          cc: dest.cc,
          subject: em.assunto,
          html: em.html,
          text: em.text
        });
      } catch (e) {
        setSyncErr('Falha ao gerar o e-mail: ' + (e && e.message || e));
        return;
      }
      forceDownload([new File([blob], em.arquivo, {
        type: 'message/rfc822'
      })]);
      var todosQ = [...itens.quim, ...itens.bar];
      ctx.concluirOtc({
        estado: {
          ...otc,
          baroid: itens.bar.map(i => i.key)
        },
        envio: {
          em: agora,
          para: [...dest.para],
          cc: [...dest.cc],
          por: String(dest.nome || '').trim(),
          assunto: em.assunto,
          arquivo: em.arquivo,
          pendentes: nPend
        },
        mail: {
          emails: dest.lista,
          to: dest.para,
          cc: dest.cc,
          nome: String(dest.nome || '').trim()
        },
        baroidUsados: itens.bar.map(i => i.key),
        naoBaroidUsados: todosQ.filter(i => !itens.bar.includes(i)).map(i => i.key)
      });
    };
    var secTab = (k, t, temWbs, num) => {
      var l = itens[k];
      var tot = l.reduce((a, i) => a + (i.cogsU == null ? 0 : i.cogsU * i.qty), 0);
      var ehQ = k === 'quim' || k === 'bar';
      return engH("div", {
        key: k,
        className: 'eng-otc-sec eng-otc-sec-' + k
      }, engH("div", {
        className: "eng-otc-sh"
      }, engH("b", null, num + '. ' + t + ' (' + l.length + ')'), temWbs && engH("label", null, 'WBS', engH("input", {
        className: 'ipt eng-otc-wbs eng-otc-wbs-' + k,
        value: otc.secs[k].wbs || '',
        placeholder: "elemento WBS",
        onChange: e => setSec(k, 'wbs', e.target.value)
      })), engH("label", null, 'SALES ORDER - CONSIGNAÇÃO', engH("input", {
        className: 'ipt eng-otc-so eng-otc-so-' + k + (otc.secs[k].soConsig && !soValida(otc.secs[k].soConsig) ? ' ipt-err' : ''),
        inputMode: "numeric",
        value: otc.secs[k].soConsig || '',
        placeholder: "9 d\xEDgitos",
        onChange: e => setSec(k, 'soConsig', soLimpa(e.target.value))
      }))), l.length ? engH("div", {
        className: "tbl-scroll"
      }, engH("table", {
        className: "db-table eng-otc-tab",
        "data-tf": "0"
      }, engH("thead", null, engH("tr", null, ehQ && engH("th", {
        title: "Marque os produtos da Baroid: eles v\xE3o para a se\xE7\xE3o Qu\xEDmicos Baroid"
      }, "Baroid"), engH("th", null, k === 'ppu' ? 'Item' : 'SAP'), engH("th", null, "Descri\xE7\xE3o"), engH("th", {
        className: "r"
      }, "Quantidade"), engH("th", null, "UOM"), engH("th", null, "Convers\xE3o"), engH("th", null, "Saldo SAP"), engH("th", null, "UOM"), engH("th", null, "Status"), engH("th", {
        className: "r"
      }, "COGS unit\xE1rio (USD)"), engH("th", {
        className: "r"
      }, "COGS total (USD)"))), engH("tbody", null, l.map(i => {
        var stt = engOtcStatus(otc, i);
        return engH("tr", {
          key: i.key,
          className: "eng-otc-row",
          "data-k": i.key
        }, ehQ && engH("td", null, engH("input", {
          type: "checkbox",
          className: "eng-otc-baroid",
          checked: k === 'bar',
          title: k === 'bar' ? 'Tirar da seção Químicos Baroid' : 'Marcar como Baroid (vai para a seção Químicos Baroid)',
          onChange: () => togBaroid(i.key)
        })), engH("td", {
          className: "mono"
        }, i.sap || '—'), engH("td", null, i.desc), engH("td", {
          className: "r mono"
        }, fmtNum(i.qty)), engH("td", null, i.unid || ''), engH("td", null, engH("input", {
          className: "ipt eng-otc-conv",
          value: (otc.conv || {})[i.key] || '',
          placeholder: "livre",
          onChange: e => setItem('conv', i.key, e.target.value),
          style: {
            width: 110
          }
        })), engH("td", null, engH("input", {
          className: "ipt eng-otc-saldo",
          value: (otc.saldo || {})[i.key] || '',
          placeholder: "saldo no SAP",
          onChange: e => setItem('saldo', i.key, e.target.value),
          style: {
            width: 110
          }
        })), engH("td", null, i.unid || ''), engH("td", null, engH("span", {
          className: 'eng-otc-st ' + (stt === 'ok' ? 'ok' : 'pend')
        }, stt === 'ok' ? 'OK' : 'SALDO PENDENTE')), engH("td", {
          className: "r mono"
        }, i.cogsU == null ? '—' : engUsdTxt(engR2(i.cogsU))), engH("td", {
          className: "r mono"
        }, i.cogsU == null ? '—' : engUsdTxt(engR2(i.cogsU * i.qty))));
      })), k !== 'ppu' && engH("tfoot", null, engH("tr", {
        className: "eng-ho-tot"
      }, engH("td", {
        colSpan: ehQ ? 10 : 9,
        className: "r"
      }, 'Total ' + t), engH("td", {
        className: "r mono"
      }, engUsdTxt(engR2(tot))))))) : engH("div", {
        className: "eng-help"
      }, k === 'bar' ? 'Nenhum químico marcado como Baroid (marque a caixinha "Baroid" na seção Químicos).' : 'Sem itens nesta seção.'));
    };
    return engH("div", {
      className: "overlay",
      style: {
        zIndex: 262
      },
      onClick: e => {}
    }, engH("div", {
      className: "modal ec-modal ec-cons-modal eng-otc",
      onClick: e => e.stopPropagation()
    }, engH("div", {
      className: "modal-title"
    }, engH("span", null, '📤 Encaminhar Baixa para OTC — ' + (pj.well || 'poço a definir') + ' · ' + (tipoTxt(pj) || pj.tipoOp || '')), engH("button", {
      className: "modal-close",
      onClick: ctx.fechar
    }, "\xD7")), engH("div", {
      className: "ec-cons-id"
    }, [rigFmt(rig), engTitOp(pj), ctx.data ? 'concluída em ' + fmtD(ctx.data) : '', ctx.ct ? ctx.ct.name : ''].filter(Boolean).join(' · ')), engH("div", {
      className: "eng-help",
      style: {
        marginTop: 0
      }
    }, 'Confira a Sales Order de faturamento e o Nº VIDA, informe a WBS e a Sales Order de consignação de cada seção e o saldo SAP de cada item. Marque os químicos da Baroid (vão para a seção Químicos Baroid). “✓ Concluir” conclui a operação, gera o e-mail (.eml) para a OTC e tira o consumo do inventário da sonda.'), engH("div", {
      className: "eng-otc-top"
    }, engH("div", {
      className: "fld"
    }, engH("label", {
      className: "lbl"
    }, "SALES ORDER - FATURAMENTO"), engH("input", {
      className: 'ipt eng-otc-sofat' + (otc.soFat && !soValida(otc.soFat) ? ' ipt-err' : ''),
      inputMode: "numeric",
      value: otc.soFat || '',
      placeholder: "9 d\xEDgitos",
      onChange: e => {
        var v = soLimpa(e.target.value);
        setO(o => ({
          ...o,
          soFat: v
        }));
      }
    })), engH("div", {
      className: "fld"
    }, engH("label", {
      className: "lbl"
    }, "N\xBA VIDA" + (modoVida === 'required' ? '' : modoVida === 'optional' ? ' (opcional)' : '')), modoVida === 'blocked' ? engH("input", {
      className: "ipt",
      disabled: true,
      value: '',
      placeholder: "n\xE3o se aplica a este servi\xE7o"
    }) : engH(VidaInput, {
      value: otc.vida || '',
      err: !!otc.vida && !vidaValida(otc.vida),
      onChange: v => setO(o => ({
        ...o,
        vida: v
      }))
    }))), ENG_OTC_SECS.map(([k, t, w], n) => secTab(k, t, w, n + 1)), nPend > 0 && engH("div", {
      className: "eng-otc-pend-aviso"
    }, nPend + ' item(ns) com SALDO PENDENTE (o saldo SAP é menor que a quantidade a baixar ou não foi informado). Dá para enviar assim: o status vai no e-mail.'), engH("div", {
      className: "hm-sec ec-sec"
    }, "Destinat\xE1rios (OTC)"), engH("div", {
      className: "eng-help",
      style: {
        marginTop: 0
      }
    }, "Marque quem recebe em Para e em Cc. A lista fica salva para os pr\xF3ximos envios."), dest.ui, engH("div", {
      className: "hm-sum",
      style: {
        marginTop: 10
      }
    }, engH("div", {
      className: "hm-k"
    }, "Assunto"), engH("div", {
      className: "hm-assunto eng-otc-assunto"
    }, em.assunto), engH("div", {
      className: "hm-k"
    }, "Arquivo"), engH("div", {
      className: "hm-arq"
    }, em.arquivo)), engPrevEmail(em.html), engH("div", {
      className: "ec-foot"
    }, engH("button", {
      className: "btn-o eng-otc-volta",
      onClick: () => setEngCons(x => x ? {
        ...x,
        passo: null
      } : x)
    }, "\u2190 Voltar ao consumo"), falta.length > 0 && engH("span", {
      className: "ho-pend"
    }, 'Falta: ' + falta.join(' · ')), engH("span", {
      style: {
        flex: 1
      }
    }), engH("button", {
      className: "btn-o",
      onClick: ctx.fechar
    }, "Cancelar"), engH("button", {
      className: "btn-o eng-otc-rasc",
      title: "Guarda o consumo e o que foi preenchido aqui, sem concluir; d\xE1 para continuar depois",
      onClick: ctx.salvarRasc
    }, "\uD83D\uDCBE Salvar e concluir depois"), engH("button", {
      className: "btn-r eng-otc-ok",
      disabled: falta.length > 0,
      onClick: concluir
    }, "\u2713 Concluir e gerar o e-mail para OTC (.eml)"))));
  };
  // a operação concluída guarda o que foi enviado (SO de faturamento e VIDA corrigidas vão para a operação)
  var engOtcAplicar = (j, otcRec) => {
    if (!otcRec || !j) return j;
    var e = otcRec.estado || {};
    return {
      ...j,
      otc: {
        ...e,
        email: otcRec.envio
      },
      salesOrder: e.soFat != null ? e.soFat : j.salesOrder,
      vida: vidaModeOf(j.tipoOp) !== 'blocked' && e.vida != null ? e.vida : j.vida
    };
  };
  var engOtcBaixarDeNovo = async j => {
    var o = j && j.otc;
    if (!o || !o.email) return;
    var c = j.ppuCons || {};
    var ct = ctDoJob(j);
    var rig = (db.rigs || []).find(r => r.id === j.rigId) || {};
    var cIdx = engCogsIdx();
    var rows = (c.linhas || []).map(l => ({
      l,
      it: {
        desc: l.desc || '',
        unit: l.unit || ''
      },
      q: engNum(l.qty) || 0
    }));
    var itens = (() => {
      var mat = (lista, pref) => (lista || []).filter(m => (engNum(m.qty) || 0) > 0).map(m => {
        var q = engNum(m.qty);
        var cc = engCogsDe(cIdx, m);
        var u = cc ? engNum(cc.usd) : null;
        if (m.usdTot != null && m.usdTot !== '' && q > 0) u = engNum(m.usdTot) / q;
        return {
          key: pref + engKeyMat(m),
          sap: m.sap || '',
          desc: m.name || m.sap || '',
          qty: q,
          unid: m.unit || '',
          cogsU: u
        };
      });
      var quim = mat(c.quim, 'q:');
      var b = new Set(o.baroid || []);
      return {
        ppu: rows.filter(r => r.q > 0).map(r => ({
          key: 'p:' + r.l.ref,
          sap: r.l.ref,
          desc: r.it.desc,
          qty: r.q,
          unid: r.it.unit,
          cogsU: null
        })),
        quim: quim.filter(i => !b.has(i.key)),
        bar: quim.filter(i => b.has(i.key)),
        cas: mat(c.cas, 'c:')
      };
    })();
    try {
      var em = engOtcEmail({
        pj: j,
        rig,
        ct,
        data: c.data || j.date
      }, o, itens, o.email.por);
      var blob = await buildEmlBlob({
        to: o.email.para || [],
        cc: o.email.cc || [],
        subject: em.assunto,
        html: em.html,
        text: em.text
      });
      forceDownload([new File([blob], em.arquivo, {
        type: 'message/rfc822'
      })]);
      setOkMsg('✉ E-mail da baixa (OTC) baixado de novo');
      setTimeout(() => setOkMsg(''), 4000);
    } catch (e) {
      setSyncErr('Falha ao gerar o e-mail: ' + (e && e.message || e));
    }
  };

  /* ---- 8. inventário da sonda: baixa automática do consumo ao concluir (e estorno ao reabrir) ----
     Cada movimentação é um registro novo no histórico da sonda (invSondas), feito a partir do último: o que foi
     consumido sai das quantidades e o registro guarda mov {tipo: 'consumo' | 'estorno', pjId, op, itens[antes,
     depois]}. Se a última contagem física é de DEPOIS da conclusão, ela já mostra o consumo: não baixa. */
  // o registro novo fica sempre depois do último da sonda (mesmo com o relógio no mesmo milissegundo)
  var engInvAgora = base => {
    var t = Date.now(),
      b = Date.parse(base && base.atualizadoEm || '') || 0;
    return new Date(Math.max(t, b + 1)).toISOString();
  };
  var engInvOrdD = (a, b) => String(b.data || '').localeCompare(String(a.data || '')) || String(b.atualizadoEm || '').localeCompare(String(a.atualizadoEm || ''));
  var engOpRotInv = pj => [pj.date ? fmtD(pj.date) : '', engNomeOp(pj), engTitOp(pj) && pj.well ? '(' + pj.well + ')' : ''].filter(Boolean).join(' ');
  var engInvBaixaDb = (d, pj, reg, por) => {
    var inv = Array.isArray(d.invSondas) ? d.invSondas : [];
    var base = inv.filter(c => c.rigId === pj.rigId).sort(engInvOrdD)[0];
    if (!base) return {
      d,
      info: {
        semInv: true
      }
    };
    var dataConc = reg.data || todayStr();
    if (!base.mov && String(base.data || '') > dataConc) return {
      d,
      info: {
        posterior: base.data
      }
    };
    var cons = [...(reg.quim || []).map(m => ({
      ...m,
      tipo: 'quim'
    })), ...(reg.cas || []).map(m => ({
      ...m,
      tipo: 'cas'
    }))].filter(m => (engNum(m.qty) || 0) > 0);
    if (!cons.length) return {
      d,
      info: {
        nada: true
      }
    };
    var itens = (base.itens || []).map(i => ({
      ...i
    }));
    var movItens = [];
    cons.forEach(m => {
      var sap = String(m.sap || '').trim();
      var q = engNum(m.qty) || 0;
      var i = itens.find(x => sap ? String(x.sap || '').trim() === sap : normNome(x.nome) === normNome(m.name));
      if (!i) {
        movItens.push({
          sap,
          nome: m.name || sap,
          unid: m.unit || '',
          tipo: m.tipo,
          qtd: q,
          antes: null,
          depois: null,
          fora: true
        });
        return;
      }
      var antes = engNum(i.qtd) || 0,
        depois = engR4(Math.max(0, antes - q));
      i.qtd = depois;
      movItens.push({
        sap: i.sap,
        nome: i.nome,
        unid: i.unid || m.unit || '',
        tipo: m.tipo,
        qtd: q,
        antes,
        depois
      });
    });
    var agora = engInvAgora(base);
    var rec = {
      id: 'inv_' + uid(),
      rigId: pj.rigId,
      sonda: base.sonda || '',
      ctId: base.ctId || '',
      data: dataConc > String(base.data || '') ? dataConc : base.data,
      por: por || '',
      obs: 'Baixa automática do consumo da operação ' + engOpRotInv(pj),
      itens,
      criadoEm: agora,
      atualizadoEm: agora,
      mov: {
        tipo: 'consumo',
        pjId: pj.id,
        op: engOpRotInv(pj),
        data: dataConc,
        baseId: base.id,
        itens: movItens
      }
    };
    return {
      d: {
        ...d,
        invSondas: [...inv, rec]
      },
      info: {
        rec,
        n: movItens.filter(x => !x.fora).length,
        fora: movItens.filter(x => x.fora).length
      }
    };
  };
  var engInvEstornoDb = (d, pjId, por) => {
    var inv = Array.isArray(d.invSondas) ? d.invSondas : [];
    var mv = inv.filter(c => c.mov && c.mov.tipo === 'consumo' && c.mov.pjId === pjId && !c.mov.estornadoEm).sort(engInvOrdD)[0];
    if (!mv) return d;
    var base = inv.filter(c => c.rigId === mv.rigId).sort(engInvOrdD)[0];
    var itens = (base.itens || []).map(i => ({
      ...i
    }));
    var movItens = [];
    (mv.mov.itens || []).filter(x => !x.fora).forEach(x => {
      var i = itens.find(y => x.sap ? String(y.sap || '').trim() === String(x.sap).trim() : normNome(y.nome) === normNome(x.nome));
      var antes = i ? engNum(i.qtd) || 0 : 0;
      var depois = engR4(antes + (Number(x.qtd) || 0));
      if (i) i.qtd = depois;else itens.push({
        sap: x.sap,
        nome: x.nome,
        unid: x.unid || '',
        qtd: depois,
        ...(x.tipo === 'cas' ? {
          tipo: 'cas'
        } : {})
      });
      movItens.push({
        ...x,
        antes,
        depois
      });
    });
    var agora = engInvAgora(base);
    var rec = {
      id: 'inv_' + uid(),
      rigId: mv.rigId,
      sonda: base.sonda || mv.sonda || '',
      ctId: base.ctId || '',
      data: base.data,
      por: por || '',
      obs: 'Estorno da baixa do consumo (operação reaberta): ' + (mv.mov.op || ''),
      itens,
      criadoEm: agora,
      atualizadoEm: agora,
      mov: {
        tipo: 'estorno',
        pjId,
        op: mv.mov.op || '',
        de: mv.id,
        itens: movItens
      }
    };
    return {
      ...d,
      invSondas: [...inv.map(c => c.id === mv.id ? {
        ...c,
        mov: {
          ...c.mov,
          estornadoEm: agora
        }
      } : c), rec]
    };
  };
  var engInvBaixaMsg = info => !info ? '' : info.semInv ? ' · a sonda não tem inventário: nada foi baixado' : info.posterior ? ' · a contagem do inventário (' + fmtD(info.posterior) + ') é de depois da conclusão: nada foi baixado' : info.nada ? '' : ' · ' + info.n + ' produto(s) baixado(s) do inventário da sonda' + (info.fora ? ' (' + info.fora + ' não estava(m) no inventário)' : '');
  // a movimentação no histórico do cartão da sonda
  var [engInvMovAb, setEngInvMovAb] = useState({});
  var engInvMovTxt = h => h && h.mov ? h.mov.tipo === 'estorno' ? '↺ Estorno da baixa — ' + (h.mov.op || '') : '⬇ Baixa do consumo — ' + (h.mov.op || '') + (h.mov.estornadoEm ? ' (estornada)' : '') : '';
  var engInvMovDet = h => !h || !h.mov || !engInvMovAb[h.id] ? null : engH("div", {
    className: "ei-mov-det"
  }, engH("table", {
    className: "db-table",
    "data-tf": "0"
  }, engH("thead", null, engH("tr", null, engH("th", null, "SAP"), engH("th", null, "Produto"), engH("th", {
    className: "r"
  }, h.mov.tipo === 'estorno' ? 'Devolvido' : 'Consumido'), engH("th", {
    className: "r"
  }, "Antes"), engH("th", {
    className: "r"
  }, "Depois"))), engH("tbody", null, (h.mov.itens || []).map((x, i) => engH("tr", {
    key: i
  }, engH("td", {
    className: "mono"
  }, x.sap || '—'), engH("td", null, x.nome || '—'), engH("td", {
    className: "r mono"
  }, fmtNum(x.qtd) + ' ' + (x.unid || '')), engH("td", {
    className: "r mono"
  }, x.fora ? 'não estava' : fmtNum(x.antes)), engH("td", {
    className: "r mono"
  }, x.fora ? '—' : fmtNum(x.depois)))))));
