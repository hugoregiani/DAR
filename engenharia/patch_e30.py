"""e30 (pedidos do Hugo, 04/12/2026): blocos de patch do código do EARL para a e30.
Chamado pelo patch_engenharia.py (montagem completa, com o arquivo-base do EARL) e pelo build_incremental.py
(montagem a partir da versão já montada). aplicar(rep) recebe a função rep(velho, novo, n=1) do montador.

Handover pela barra (pedido: "Remova o botão de handover de dentro dos boxes das operações e o coloque ao lado do
botão Criar Template"): o "✉ Handover" (engHoBotao, eng_e30.js) entra antes do "⧉ Criar template"; a janela da
operação perde os botões de handover (o banner do handover enviado passa a apontar para a barra); o abrirHandover de
uma operação ainda sem handover abre a janela nova (sonda → operações), com ela marcada; o renderHandover desenha os
passos 'sel' (renderEngHoSel) e 'id' (renderEngHoId: SO, WBS e a VIDA de cada operação)."""


def aplicar(rep):
    rep("var EARL_VERSION = 'EARL Forecast e29 (base v115)';", "var EARL_VERSION = 'EARL Forecast e30 (base v115)';")
    # "✉ Handover" ao lado do "⧉ Criar template" (ele fica com o marginLeft: 'auto' que empurra os botões para a direita)
    rep(r'''}, "+")), React.createElement("button", {
      className: "btn-o",
      style: {
        marginLeft: 'auto'
      },
      title: "Monta uma''', r'''}, "+")), engHoBotao(), React.createElement("button", {
      className: "btn-o",
      title: "Monta uma''')
    # janela da operação: sem os botões de handover ("Enviar Handover →", "Handover vN — revisar / reenviar", "Ver handover")
    rep(r''', !tplMode && (hoAtual ? React.createElement("button", {
      className: "btn-g",
      onClick: () => abrirHandover(d)
    }, hoAtual.status === 'email' ? '\u2709 Handover v' + (hoAtual.versao || 1) + ' — revisar / reenviar' : hoAtual.status === 'reprovado' && !travado ? '✎ Revisar e reenviar' : '▤ Ver handover') : !travado && (d.status || PJ_STATUS.PLAN) === PJ_STATUS.PLAN && (false ? React.createElement("button", {
      className: "btn-g",
      disabled: !ok || !soValida(d.salesOrder),
      title: soValida(d.salesOrder) ? 'Salva a operação e abre o HI da disponibilidade' : 'Informe a Sales Order (9 dígitos)',
      onClick: () => {
        var salvo = savePlanned(d);
        if (salvo) gerarHIDisp(salvo);
      }
    }, "Gerar HI da disponibilidade \u2192") : React.createElement("button", {
      className: "btn-g",
      disabled: !ok,
      title: "Salva a opera\xE7\xE3o e abre o handover para o campo",
      onClick: () => {
        var salvo = savePlanned(d);
        if (salvo) abrirHandover(salvo);
      }
    }, "Enviar Handover \u2192")))''', '')
    rep("}, hoEmailBanner(hoAtual), engConsBanner(d)", "}, hoEmailBanner(hoAtual, true), engConsBanner(d)")
    # operação ainda sem handover: abre a janela nova (sonda → operações) com ela marcada
    rep("""    var ex = handoverDoJob(pj);
    if (ex) {
      var quim = {},""", """    var ex = handoverDoJob(pj);
    if (!ex && engHoAbrirSel(pj)) return; // e30
    if (ex) {
      var quim = {},""")
    rep("""  var renderHandover = () => {
    var hd = hoDraft;
    if (!hd) return null;""", """  var renderHandover = () => {
    var hd = hoDraft;
    if (!hd) return null;
    if (hd.step === 'sel') return renderEngHoSel(hd); // e30: sonda → operações → prévia do embarque
    if (hd.step === 'id') return renderEngHoId(hd); // e30: SO, WBS e a VIDA de cada operação""")
