  /* ===== e27 (Hugo, 28/11/2026): valor unitário e total em US$ na "Previsão de recursos" da janela da operação =====
     "preciso ver no box da operação o valor unitário (somente o final em US$) do item PPU e o total considerando a
     quantidade inserida pelo usuário. Também preciso do mesmo exercício para o COGS dos químicos e Casing."
     O ResPicker (patch, bloco e27) ganha as colunas "US$ unit." e "Total US$" quando recebe `valor`; estas funções
     dizem o valor unitário de cada linha:
     - PPU: o preço do contrato na data da operação (com os reajustes), em US$ — a parte em R$ convertida pelo câmbio do
       mês (o mesmo cálculo da receita da operação, engRC/engUsdLinha);
     - Químicas e Casing: o COGS em US$ do Banco de Dados (o mesmo de engCogsSoma).
     O total da linha é quantidade × valor unitário, valor cheio (sem descontar riscos), como no rodapé da janela. */
  var engVal27Ppu = (ct, x, data) => {
    var dt = data || todayStr();
    if (!ct) return {
      u: null,
      tit: 'Escolha o contrato da operação'
    };
    if (!x || !x.code) return {
      u: null,
      tit: 'Item sem código PPU'
    };
    var p = ctPreco(ct, x.code, dt);
    if (p.usd == null && p.brl == null) return {
      u: null,
      tit: 'Item sem preço na price list do contrato'
    };
    var cb = p.brl != null ? engCambioDe(dt) : null;
    var u = engUsdLinha(1, p, dt);
    if (p.brl != null && !cb) return {
      u: p.usd != null ? p.usd : null,
      tit: 'Preço em R$ sem câmbio cadastrado — cadastre o câmbio do mês (botão Câmbio)'
    };
    var partes = ['Preço do contrato' + (p.reaj ? ' (reajuste desde ' + fmtD(p.desde) + ')' : '') + (data ? ' na data da operação' : ' hoje (operação sem data)')];
    if (p.usd != null) partes.push('US$ ' + fmtNum(p.usd));
    if (p.brl != null) partes.push('R$ ' + fmtNum(p.brl) + ' ÷ câmbio ' + engCambioTxt(cb));
    return {
      u,
      tit: partes.join(' · ')
    };
  };
  var engVal27Cogs = x => {
    var C = engRcCache;
    if (!C.idx) C.idx = engCogsIdx();
    var c = x ? engCogsDe(C.idx, {
      sap: x.code,
      name: x.label
    }) : null;
    var u = c ? engNum(c.usd) : null;
    if (u == null) return {
      u: null,
      tit: c && engNum(c.brl) != null ? 'COGS só em R$ no Banco de Dados (cadastre em US$)' : 'Sem COGS no Banco de Dados'
    };
    return {
      u,
      tit: 'COGS do Banco de Dados' + (c.unid || c.unit ? ' por ' + (c.unid || c.unit) : '')
    };
  };
