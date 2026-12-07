"""e34 (pedido do Hugo, 07/12/2026). Blocos de patch do código do EARL (chamados pelo patch_engenharia.py e pelo
build_incremental.py, como o patch_e29..e33). A conta nova está no eng_e32.js (engNecCen, engCenCont).

- necessidade do embarque (handover): o maior entre o cenário firme + backup e o cenário de contingência, por produto,
  nas operações do handover (antes: Σ por operação de max(firme × (1 + backup), contingência), que somava os dois
  cenários quando o firme e a contingência estavam em operações diferentes)."""


def aplicar(rep):
    rep("var EARL_VERSION = 'EARL Forecast e33 (base v115)';", "var EARL_VERSION = 'EARL Forecast e34 (base v115)';")
    rep("""      var nec = Math.round(engNecCen(it, bu) * 100) / 100; // e32: Σ por operação de max(firme × (1 + backup), contingência)""",
        """      var nec = Math.round(engNecCen(it, bu) * 100) / 100; // e34: max(cenário firme + backup, cenário de contingência)""")
