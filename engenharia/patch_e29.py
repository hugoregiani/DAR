"""e29 (pedidos do Hugo, 03/12/2026): blocos de patch do código do EARL para a e29.
Chamado pelo patch_engenharia.py (montagem completa, com o arquivo-base do EARL) e pelo build_incremental.py
(montagem a partir da versão já montada). aplicar(rep) recebe a função rep(velho, novo, n=1) do montador."""


def aplicar(rep):
    rep("var EARL_VERSION = 'EARL Forecast e28 (base v115)';", "var EARL_VERSION = 'EARL Forecast e29 (base v115)';")
    # ---- operação concluída travada (pedido do Hugo: "bloqueada para edição a menos que seja reaberta") ----
    rep("""    var travado = !tplMode && (fase === 'assumida' || fase === 'finalizada' || comLifecycle || !!d.id && engCancelada(d)); // e28: cancelada""",
        """    var travado = !tplMode && (fase === 'assumida' || fase === 'finalizada' || comLifecycle || !!d.id && (engCancelada(d) || engConcluida(d))); // e28: cancelada; e29: concluída""")
    rep("""      disabled: !tplMode && !!d.id && engCancelada(d)
    }, """, """      disabled: !tplMode && !!d.id && (engCancelada(d) || engConcluida(d)) // e29: a concluída também (só reabrindo)
    }, """)
    rep("""!tplMode && d.id && !engCancelada(d) && React.createElement("button", {
      className: "btn-o ec-btn-cons",""", """!tplMode && d.id && !engCancelada(d) && !engConcluida(d) && React.createElement("button", {
      className: "btn-o ec-btn-cons",""")
    rep("""      }, "Duplicar"), !engCancelada(j) && React.createElement("button", {
        className: "btn-o ec-btn-cons",""", """      }, "Duplicar"), !engCancelada(j) && !engConcluida(j) && React.createElement("button", {
        className: "btn-o ec-btn-cons",""")
    rep("var pjTravadaEng = useCallback(j => !!j && (j.status === PJ_STATUS.CANC || ['coordenacao',",
        "var pjTravadaEng = useCallback(j => !!j && (j.status === PJ_STATUS.CANC || !!(j.concluida || j.ppuCons) || ['coordenacao',")
    # ---- filtros da barra do contrato com busca e seleção múltipla (pedido do Hugo: "todos os filtros em drop list
    #      devem permitir a escrita e a seleção múltipla através de checkbox à esquerda da opção") ----
    # Sonda / Tipo / Status passam de um valor só para listas (vazia = todos), com o MultiSel do EARL (busca + caixinhas).
    # O filtro guardado de antes (texto) vira lista.
    rep("""  var [planF, setPlanF] = useState(() => engFiltroIni('planF', {
    rig: '',
    cliente: '',
    tipo: '',
    status: ''
  }));""", """  var engFLista = v => Array.isArray(v) ? v.filter(x => x != null && x !== '').map(String) : v != null && v !== '' ? [String(v)] : []; // e29
  var [planF, setPlanF] = useState(() => {
    var f = engFiltroIni('planF', {}) || {};
    return {
      rig: engFLista(f.rig),
      cliente: engFLista(f.cliente),
      tipo: engFLista(f.tipo),
      status: engFLista(f.status)
    };
  });""")
    rep("""    if (planF.rig) l = l.filter(j => j.rigId === planF.rig);
    if (planF.cliente) l = l.filter(j => j.clienteName === planF.cliente);
    if (planF.tipo) l = l.filter(j => j.tipoOp === planF.tipo);
    if (planF.status) l = l.filter(j => (j.status || PJ_STATUS.PLAN) === planF.status);""", """    if (planF.rig.length) l = l.filter(j => planF.rig.includes(String(j.rigId))); // e29: listas
    if (planF.cliente.length) l = l.filter(j => planF.cliente.includes(j.clienteName));
    if (planF.tipo.length) l = l.filter(j => planF.tipo.includes(j.tipoOp));
    if (planF.status.length) l = l.filter(j => planF.status.includes(j.status || PJ_STATUS.PLAN));""")
    rep("""    }, l))), React.createElement("select", {
      className: "sel",
      style: {
        width: 'auto'
      },
      value: planF.rig,
      onChange: e => setPlanF(f => ({
        ...f,
        rig: e.target.value
      }))
    }, React.createElement("option", {
      value: ""
    }, "Sonda (todas)"), engRigsFiltro().map(r => React.createElement("option", {
      key: r.id,
      value: r.id
    }, rigFmt(r)))), React.createElement("select", {
      className: "sel",
      style: {
        width: 'auto'
      },
      value: planF.tipo,
      onChange: e => setPlanF(f => ({
        ...f,
        tipo: e.target.value
      }))
    }, React.createElement("option", {
      value: ""
    }, "Tipo (todos)"), TIPOS_OP.map(t => React.createElement("option", {
      key: t.op,
      value: t.op
    }, t.op))), React.createElement("select", {
      className: "sel",
      style: {
        width: 'auto'
      },
      value: planF.status,
      onChange: e => setPlanF(f => ({
        ...f,
        status: e.target.value
      }))
    }, React.createElement("option", {
      value: ""
    }, "Status (todos)"), Object.values(PJ_STATUS).map(s => React.createElement("option", {
      key: s,
      value: s
    }, PJ_STATUS_META[s].label))), """, """    }, l))), React.createElement("span", {
      className: "eng-mf-flt eng-pf-flt"
    }, React.createElement(MultiSel, {
      label: "Sonda",
      options: engRigsFiltro().map(r => ({
        v: String(r.id),
        l: rigFmt(r)
      })),
      value: planF.rig,
      onChange: v => setPlanF(f => ({
        ...f,
        rig: v
      }))
    }), React.createElement(MultiSel, {
      label: "Tipo",
      options: TIPOS_OP.map(t => ({
        v: t.op,
        l: t.op
      })),
      value: planF.tipo,
      onChange: v => setPlanF(f => ({
        ...f,
        tipo: v
      }))
    }), React.createElement(MultiSel, {
      label: "Status",
      options: Object.values(PJ_STATUS).map(s => ({
        v: s,
        l: PJ_STATUS_META[s].label
      })),
      value: planF.status,
      onChange: v => setPlanF(f => ({
        ...f,
        status: v
      }))
    }), planF.rig.length + planF.tipo.length + planF.status.length > 0 && React.createElement("button", {
      className: "btn-o eng-pf-limpar",
      style: {
        fontSize: 10.5,
        padding: '4px 9px'
      },
      onClick: () => setPlanF(f => ({
        ...f,
        rig: [],
        tipo: [],
        status: []
      }))
    }, "Limpar")), """)
