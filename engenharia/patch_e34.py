"""e34 (pedido do Hugo, 07/12/2026). Blocos de patch do código do EARL (chamados pelo patch_engenharia.py e pelo
build_incremental.py, como o patch_e29..e33). A conta nova está no eng_e32.js (engNecSeq, engNecCen, engCalcTxt).

- necessidade do embarque (handover), por produto, com as operações do handover em ordem de data: em cada operação o
  pior cenário (o maior entre o firme × (1 + backup) e a contingência, sem backup); o consumo da operação é o firme
  (sem firme, a contingência); o que sobra de uma operação (o backup) é o estoque da próxima. Necessidade = o maior
  valor de (consumo das operações anteriores + o pior cenário da operação). Antes: Σ por operação de
  max(firme × (1 + backup), contingência), que somava o backup de cada operação e os dois cenários.
- a linha do handover leva o consumo previsto (consumo), a mesma conta sem backup (necSemBu, o "Copiar previsto") e
  o texto de como o consumo total foi calculado (calc); nos itens, a coluna "Consumo previsto"."""


def aplicar(rep):
    rep("var EARL_VERSION = 'EARL Forecast e33 (base v115)';", "var EARL_VERSION = 'EARL Forecast e34 (base v115)';")
    rep("""    var ops = (hd.opIds || []).map(id => hoOp(hd, id)).filter(Boolean);
""", """    var ops = (hd.opIds || []).map(id => hoOp(hd, id)).filter(Boolean);
    var ordIds = engHoOrdOps(ops).map(j => j.id); // e34: a sequência das operações (por data)
""")
    rep("""      var nec = Math.round(engNecCen(it, bu) * 100) / 100; // e32: Σ por operação de max(firme × (1 + backup), contingência)""",
        """      var sq = engNecSeq(it, bu, ordIds); // e34: o backup de uma operação é o estoque da próxima
      var nec = sq.nec;""")
    rep("""        backup: bu,
        necessidade: nec,
        aBordo: bordo,""", """        backup: bu,
        necessidade: nec,
        consumo: sq.cons,
        necSemBu: engNecSeq(it, 0, ordIds).nec,
        calc: sq.passos.length > 1 || Number(it.contQ) > 0 ? engCalcTxt(sq, ops) : '',
        aBordo: bordo,""")
    rep("""          solicitado: engConsCen(q) // e32: o maior cenário de cada operação (sem backup)""",
        """          solicitado: engConsCen(q) // e34: a conta do consumo total sem o backup""")
    rep('''    }, "Necessidade da opera\\xE7\\xE3o"), React.createElement("th", {''',
        '''    }, "Consumo previsto"), React.createElement("th", {''')
    rep('''      }, fmtNum(q.previsto), engCenTag(q)), React.createElement("td", {''',
        '''      }, fmtNum(q.consumo != null ? q.consumo : q.previsto), engCenTag(q)), React.createElement("td", {''')
