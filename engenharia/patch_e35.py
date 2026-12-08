"""e35 (pedido do Hugo, 08/12/2026). Blocos de patch do código do EARL (chamados pelo patch_engenharia.py e pelo
build_incremental.py, como o patch_e29..e34). O código novo está no eng_e35.js.

- botão "💲 Receita em US$ e R$" na barra de ferramentas (eng_app.js): planilha Excel com a receita de cada contrato,
  mês a mês, tudo em US$, com linhas separadas para a cobrança em US$ e a cobrança em R$ (convertida pelo câmbio do
  mês) e o ajuste AJ+/AJ−; a janela (renderEngRx) entra na lista de janelas do app, depois do "⬇ Exportar dados"."""


def aplicar(rep):
    rep("var EARL_VERSION = 'EARL Forecast e34 (base v115)';", "var EARL_VERSION = 'EARL Forecast e35 (base v115)';")
    rep("renderEngDiv(), renderEngExpSel(),", "renderEngDiv(), renderEngExpSel(), renderEngRx(),")
