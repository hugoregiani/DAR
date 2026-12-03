  /* ================= e29 (pedidos do Hugo, 03/12/2026) ================= */

  /* ---- Contratos: excluir vários de uma vez ----
     "🗑 Excluir contratos" (barra acima dos cards) liga o modo de seleção: cada card de contrato ganha uma caixinha à
     esquerda (clicar no card marca/desmarca; os grupos abrem para mostrar os contratos deles) e "Apagar selecionados"
     apaga de uma vez, com o mesmo cuidado do "🗑 Apagar contrato" de um contrato só (e15): saem as operações (com
     consumos e handovers), as contagens de inventário e os templates; com operações, confirma digitando APAGAR. */
  var [engExcl, setEngExcl] = useState(null); // null = fora do modo; {sel: [ids dos contratos marcados]}
  var engExclTog = id => setEngExcl(x => x ? {
    ...x,
    sel: x.sel.indexOf(id) >= 0 ? x.sel.filter(y => y !== id) : [...x.sel, id]
  } : x);
  var engCtApagarVarios = ids => {
    var cts = (db.contratos || []).filter(c => ids.indexOf(c.id) >= 0);
    if (!cts.length) return;
    var sel = new Set(cts.map(c => c.id));
    var ops = (db.plannedJobs || []).filter(j => cts.some(c => pjDoContrato(j, c)));
    var nCons = ops.filter(j => j.ppuCons).length;
    var ultimo = !(db.contratos || []).some(c => !sel.has(c.id) && !c.archived);
    var vazios = ultimo ? (db.contratos || []).filter(c => !sel.has(c.id) && c.archived && !(db.plannedJobs || []).some(j => pjDoContrato(j, c))) : [];
    var nomes = cts.map(c => c.name || '—');
    askConfirm({
      title: cts.length > 1 ? 'Apagar ' + cts.length + ' contratos' : 'Apagar o contrato',
      okLabel: ops.length ? 'Apagar contratos e operações' : 'Apagar contratos',
      danger: true,
      msg: engH("span", {
        className: "eng-excl-msg"
      }, "Apagar ", engH("b", null, cts.length + ' contrato(s)'), ": ", nomes.join(', '), ops.length ? engH(React.Fragment, null, ", e as ", engH("b", null, ops.length + " operação(ões)"), " deles" + (nCons ? ' (' + nCons + ' com consumo lançado)' : '') + "? Itens PPU, valores, reajustes e consumos também são apagados.") : "? Eles não têm operações."),
      hint: (ultimo ? 'Não sobra nenhum contrato ativo: o arquivo fica em branco. ' : '') + 'Não dá para desfazer (só pelo “⬇ Exportar dados” de antes). Para só tirar o card da página inicial, use Arquivar.' + (ops.length ? ' Para confirmar, digite APAGAR.' : ''),
      input: ops.length ? {
        placeholder: 'digite APAGAR',
        required: true
      } : undefined,
      onOk: val => {
        if (ops.length && String(val || '').trim().toUpperCase() !== 'APAGAR') {
          setSyncErr('Os contratos não foram apagados: para confirmar, digite APAGAR.');
          return;
        }
        var opIds = new Set(ops.map(j => j.id));
        var fora = new Set([...sel, ...vazios.map(c => c.id)]);
        var agora = new Date().toISOString();
        updateDB(d => ({
          ...d,
          contratos: (d.contratos || []).filter(c => !fora.has(c.id)),
          plannedJobs: (d.plannedJobs || []).filter(j => !opIds.has(j.id)),
          handovers: (d.handovers || []).filter(h => !((h.opIds || []).length && h.opIds.every(id => opIds.has(id)))),
          invSondas: (d.invSondas || []).filter(v => !fora.has(v.ctId)),
          opTemplates: (d.opTemplates || []).filter(t => !fora.has(t.contratoId)),
          ctApagados: [...(Array.isArray(d.ctApagados) ? d.ctApagados : []).filter(x => x && !fora.has(x.id)), ...cts.map(ct => ({
            id: ct.id,
            numero: ct.numero || '',
            nome: ct.name || '',
            em: agora,
            operacoes: ops.filter(j => pjDoContrato(j, ct)).length
          })), ...vazios.map(c => ({
            id: c.id,
            numero: c.numero || '',
            nome: c.name || '',
            em: agora,
            operacoes: 0,
            arquivado: true
          }))],
          gerCfg: d.gerCfg ? {
            ...d.gerCfg,
            contratos: (d.gerCfg.contratos || []).filter(id => !fora.has(id))
          } : d.gerCfg,
          expCfg: d.expCfg ? {
            ...d.expCfg,
            contratos: (d.expCfg.contratos || []).filter(id => !fora.has(id))
          } : d.expCfg
        }), {
          kind: 'Contrato',
          action: 'Exclusão',
          name: nomes.join(', '),
          user: currentUser() || '—',
          detail: cts.length + ' contrato(s) e ' + opIds.size + ' operação(ões) apagados · "🗑 Excluir contratos" da página inicial'
        });
        if (planCt && fora.has(planCt)) setPlanCt('');
        setEngExcl(null);
        setOkMsg(cts.length + ' contrato(s) apagado(s)' + (opIds.size ? ' e ' + opIds.size + ' operação(ões)' : '') + (ultimo ? ' · o arquivo ficou em branco' : ''));
        setTimeout(() => setOkMsg(''), 6000);
      }
    });
  };
  // o card do contrato no modo de seleção: caixinha à esquerda; clicar marca/desmarca (não abre o contrato)
  var engExclCard = (el, ct) => {
    var on = engExcl.sel.indexOf(ct.id) >= 0;
    var tog = e => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      engExclTog(ct.id);
    };
    return React.cloneElement(el, {
      className: (el.props.className || '') + ' eng2-excl' + (on ? ' eng2-excl-on' : ''),
      onClick: tog,
      onKeyDown: e => {
        if (e.key === 'Enter' || e.key === ' ') tog(e);
      },
      title: (on ? 'Desmarcar ' : 'Marcar para apagar: ') + ct.name,
      'aria-pressed': on
    }, engH("label", {
      key: "excl",
      className: "eng2-excl-chk",
      onClick: e => e.stopPropagation()
    }, engH("input", {
      type: "checkbox",
      checked: on,
      onChange: () => engExclTog(ct.id),
      "aria-label": 'Marcar ' + ct.name + ' para apagar'
    })), ...React.Children.toArray(el.props.children));
  };
  // a barra do modo de seleção (no lugar da barra dos cards)
  var engExclBarra = () => {
    var ativos = (db.contratos || []).filter(c => !c.archived);
    var n = engExcl.sel.length;
    return engH("div", {
      className: "eng2-cards-barra eng2-excl-barra"
    }, engH("b", null, "🗑 Excluir contratos"), engH("span", null, "Marque à esquerda de cada card os contratos que quer apagar."), engH("button", {
      type: "button",
      className: "btn-o eng2-excl-todos",
      onClick: () => setEngExcl(x => ({
        ...x,
        sel: n === ativos.length ? [] : ativos.map(c => c.id)
      }))
    }, n === ativos.length && n ? 'Desmarcar todos' : 'Marcar todos'), engH("span", {
      style: {
        flex: 1
      }
    }), engH("button", {
      type: "button",
      className: "btn-o eng2-excl-canc",
      onClick: () => setEngExcl(null)
    }, "Cancelar"), engH("button", {
      type: "button",
      className: "btn-r eng2-excl-ok",
      disabled: !n,
      onClick: () => engCtApagarVarios(engExcl.sel)
    }, 'Apagar selecionados' + (n ? ' (' + n + ')' : '')));
  };
