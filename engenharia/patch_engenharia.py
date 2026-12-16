#!/usr/bin/env python3
"""EARL Engenharia (avulso) — desmembra a Engenharia do EARL v115.

Parte do EARL_HAL_CMT_115_SIMULACAO.html (app já compilado) e gera um HTML que:
  * abre sem login (sem senha), direto na escolha da região (Nordeste / Sudeste) e na Engenharia;
  * não traz os dados fictícios da simulação (começa com o cadastro do EARL: contratos, sondas
    offshore, químicas, casing, pessoas e equipamentos);
  * troca o envio do handover para a coordenação/logística por um e-mail (.eml) gerado no app;
  * tem cadastro de sondas, backup e restauração dos dados (ficam só no navegador);
  * leva React, ReactDOM, xlsx e jsPDF embutidos (funciona sem internet).

Uso:
  python3 patch_engenharia.py EARL_HAL_CMT_115_SIMULACAO.html EARL_Engenharia.html <pasta node_modules>
A pasta node_modules precisa de react@18.2.0, react-dom@18.2.0, xlsx@0.18.5 e jspdf@2.5.1
(as mesmas versões que o EARL carrega do cdnjs).
Cada troca confere que o trecho original existe o número de vezes esperado.
"""
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
SRC, OUT, NM = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(SRC, encoding='utf-8').read()


def rep(old, new, n=1):
    global s
    c = s.count(old)
    if c != n:
        msg = 'ERRO: esperava %d ocorrência(s), achei %d: %r' % (n, c, old[:120])
        if os.environ.get('CHECAR'):  # CHECAR=1 lista todas as falhas sem parar
            print(msg)
            return
        raise SystemExit(msg)
    s = s.replace(old, new)


# ---------------------------------------------------------------- casca do HTML
# 1. Sai a simulação (dados fictícios, selo, "Reiniciar"); entra um armazenamento isolado.
a = s.find('<script id="earl-sim-dados"')
b = s.find('</style>', s.find('.earl-sim-tag{', a)) + len('</style>')
bloco = s[a:b]
assert a > 0 and 'EARL_SIMULACAO' in bloco and 'earl-sim-tag' in bloco, 'bloco da simulação não encontrado'
ARMAZ = r'''<script>
/* EARL Engenharia (avulso): os dados ficam neste navegador, com prefixo próprio, para não
   misturar com outros arquivos do EARL abertos do disco (file:// divide o mesmo armazenamento). */
(function(){
  var P='earleng:';var SP=Storage.prototype,G=SP.getItem,S=SP.setItem,R=SP.removeItem;
  /* armazenamento bloqueado (arquivo aberto dentro de uma pré-visualização): o app abre com um armazenamento
     só na memória, mostra os dados e avisa que nada fica salvo */
  function memoria(){var m={},o={getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null;},setItem:function(k,v){m[k]=String(v);},removeItem:function(k){delete m[k];},clear:function(){m={};},key:function(i){return Object.keys(m)[i]||null;}};Object.defineProperty(o,'length',{get:function(){return Object.keys(m).length;}});return o;}
  ['localStorage','sessionStorage'].forEach(function(n){var b=false;try{window[n].getItem('earl');}catch(e){b=true;}
    if(b){try{Object.defineProperty(window,n,{configurable:true,value:memoria()});}catch(e){}if(n==='localStorage')window.EARL_ARMAZ_BLOQUEADO=true;}});
  /* e13: valores grandes (o banco de dados) ficam comprimidos (LZ-String, ~7x menor): os arquivos abertos do disco dividem
     o mesmo espaço do navegador e, sem isso, poucos contratos abertos já o enchiam. Ler e gravar continua igual para o
     app; valor antigo, sem compressão, é lido como está e comprimido na próxima gravação. Z(v) = como fica gravado. */
  var LZ='\u2603lz1:',ultC=null,ultD=null;
  var Z=function(v){v=String(v);if(v.length<20000||!window.LZString)return v;try{var c=LZ+LZString.compressToUTF16(v);return c.length<v.length?c:v;}catch(e){return v;}};
  var U=function(v){if(v==null||v.charCodeAt(0)!==0x2603||v.indexOf(LZ)!==0)return v;if(v===ultC)return ultD;try{var d=LZString.decompressFromUTF16(v.slice(LZ.length));if(d!=null){ultC=v;ultD=d;return d;}}catch(e){}return v;};
  SP.getItem=function(k){return U(G.call(this,P+k));};
  SP.setItem=function(k,v){return S.call(this,P+k,Z(v));};
  SP.removeItem=function(k){return R.call(this,P+k);};
  try{var IO=IDBFactory.prototype.open;IDBFactory.prototype.open=function(n,v){return v===undefined?IO.call(this,P+n):IO.call(this,P+n,v);};}catch(e){}
  window.EARL_ENG_AVULSO=true;
  window.EARL_ARMAZ={P:P,G:G,S:S,R:R,Z:Z,U:U}; /* funções originais, sem prefixo: tela "Espaço do navegador"; Z/U: comprimir/descomprimir */
})();
</script>'''
LZS = open(os.path.join(NM, 'lz-string', 'libs', 'lz-string.min.js'), encoding='utf-8').read()
assert '</script' not in LZS.lower()
ARMAZ = '<script>/* lz-string 1.5.0 (MIT, Pieroxy) — compressão dos dados no navegador (e13) */\n' + LZS + '\n</script>\n' + ARMAZ
s = s[:a] + ARMAZ + s[b:]
assert 'earl-sim-dados' not in s and 'earlsim115' not in s

rep('<title>EARL — Halliburton Cementing — SIMULAÇÃO</title>', '<title>EARL — Forecast</title>')
# e16 (25/11/2026, pedido do Hugo): o app passa a se chamar "Forecast" (os nomes internos — arquivos,
# prefixos do armazenamento earleng*, tipos das planilhas EARL-Eng-* do Painel de Compras — continuam os mesmos,
# para ninguém perder dados nem quebrar o Painel de Compras)
rep("    plan: {\n      label: 'Engenharia',", "    plan: {\n      label: 'Forecast',")
rep(r'''}, "Engenharia"), React.createElement("p", {
      className: "pg-sub"
    }, "Planejamento de opera\xE7\xF5es.")), React.createElement("div", {''', r'''}, "Forecast"), React.createElement("p", {
      className: "pg-sub"
    }, "Indicadores e contratos.")), React.createElement("div", {''')

# 2. Bibliotecas embutidas (mesmas versões do cdnjs).
LIBS = [
    ('https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js', 'react/umd/react.production.min.js'),
    ('https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.production.min.js', 'react-dom/umd/react-dom.production.min.js'),
    ('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js', 'xlsx/dist/xlsx.full.min.js'),
    ('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'jspdf/dist/jspdf.umd.min.js'),
]
for url, arq in LIBS:
    js = open(os.path.join(NM, arq), encoding='utf-8').read()
    # Dentro de <script> só "</script" fecha o bloco, e "<!--" seguido de "<script" o desvia.
    assert '</script' not in js.lower(), arq
    js = js.replace('/<!--', '/<\\!--')  # regex do xlsx (sem flag u): "\!" é o mesmo "!"
    assert '<!--' not in js, arq
    rep('<script src="%s"></script>' % url, '<script>/* %s (embutido) */\n%s\n</script>' % (url.rsplit('/libs/', 1)[1], js))

# 3. CSS do avulso no fim do último <style>.
css = open(os.path.join(AQUI, 'eng.css'), encoding='utf-8').read()
i = s.rfind('</style>\n</head>')
assert i > 0
s = s[:i] + css + s[i:]

# ---------------------------------------------------------------- app (código compilado)
rep("var EARL_VERSION = 'EARL v115';", "var EARL_VERSION = 'EARL Forecast e28 (base v115)';")
rep("var HO_ST = {\n  pendente: {", "var HO_ST = {\n  email: {\n    label: 'Enviado por e-mail',\n    c: '#304220',\n    bg: '#F1F5EC',\n    brd: '#D9E4CC'\n  },\n  pendente: {")
# quem gera o e-mail assina os registros (sem login)
rep("  var currentUser = () => authUser && authUser.email || sbUser || '';",
    "  var currentUser = () => authUser && authUser.email || sbUser || EARL_DB_REF && EARL_DB_REF.hoMail && EARL_DB_REF.hoMail.nome || '';")

# Sem login / sem senha
rep("  var needLogin = !authUser && !adminUnlocked;", "  var needLogin = false;")
rep("  if (authChecking && syncCfgReady(sbCfg)) {", "  if (false) {")

# Só a Engenharia, sem escolha de região: a aba é sempre 'plan' e o recorte é sempre o Brasil
# (todos os contratos e todas as operações; a região de cada operação sai da sonda).
rep("  var [mainTab, setMainTab] = useState('home');", "  var [mainTabEstado, setMainTab] = useState('plan');\n  var mainTab = 'plan';")
rep("      return localStorage.getItem('hal_earl_location_v1') || '';",
    "      return 'brasil';")
rep("    setHubLocation(loc || '');\n  };", "    setHubLocation('brasil');\n    setPlanCt('');\n    setPlanDraft(null);\n  };")
# Trilha: Engenharia / contrato (sem "trocar locação" e sem região)
rep("    var out = [{\n      key: 'hub',", "    var out = false ? [{\n      key: 'hub',")
rep("      title: 'Trocar locação'\n    }];\n    if (locLabel) out.push({", "      title: 'Trocar locação'\n    }] : [];\n    if (false) out.push({")
# Região da operação = base da sonda (ou do contrato)
rep("    loc: hubLocation === 'macae' ? 'macae' : 'nne',\n    clienteName: '',", "    loc: '',\n    clienteName: '',")
rep("      loc: draft.loc || (hubLocation === 'macae' ? 'macae' : 'nne'),",
    "      loc: regiaoDaBase(((db.rigs || []).find(r => r.id === draft.rigId) || {}).base) || ((ct0 => ct0 ? ctrRegioes(ct0)[0] : '')((db.contratos || []).find(c => c.id === draft.contratoId))) || draft.loc || 'nne',")
rep(": tplMode && hubLocation === 'macae';", ": tplMode && !!ctObj && ctrRegioes(ctObj).includes('macae');")
# Salvar a operação não mexe no consumo lançado (ele é gravado pela janela de consumo)
rep("      if (i >= 0) list[i] = {\n        ...clean,\n        log:", "      if (i >= 0) list[i] = {\n        ...clean,\n        ppuCons: list[i].ppuCons,\n        log:")
rep("  if (safeTab === 'db' && hubLocation !== 'brasil') safeTab = 'home';\n",
    "  if (safeTab === 'db' && hubLocation !== 'brasil') safeTab = 'home';\n  if (hubLocation) safeTab = 'plan';\n")

# Voltar: da Engenharia (sem contrato) volta para a escolha da região.
rep("    if (h.length > 1) {\n      var next = h.slice(0, -1);",
    "    if (h.length > 1 && h[h.length - 2].tab !== 'home') {\n      var next = h.slice(0, -1);")
rep("    if (mainTab !== 'home') {\n      navSkipRef.current = true;\n      clearSubState();\n      setMainTab('home');",
    "    if (false) {\n      navSkipRef.current = true;\n      clearSubState();\n      setMainTab('home');")
# "Nordeste/Sudeste" na trilha leva à página inicial da Engenharia
rep("  var navHome = useCallback(() => {\n    clearSubState();",
    "  var navHome = useCallback(() => {\n    setPlanCt('');\n    setPlanDraft(null);\n    clearSubState();")
# Ajustes não existe aqui
rep("  var irParaAjustes = tab => {\n    if (tab) setDbTab(tab);", "  var irParaAjustes = tab => {\n    return;\n    if (tab) setDbTab(tab);")
rep(r'''"Cadastre os contratos e as linhas PPU em Ajustes \u2192 Contratos."), React.createElement("button", {
      className: "btn-r",
      style: {
        marginTop: 12
      },
      onClick: () => irParaAjustes('contratos')
    }, "Abrir Contratos em Ajustes (Brasil) \u2192")));''',
    r'''"Cadastre os contratos e os itens PPU no bot\xE3o Contratos."), React.createElement("button", {
      className: "btn-r",
      style: {
        marginTop: 12
      },
      onClick: () => abrirEngContratos()
    }, "Abrir Contratos \u2192")));''')

# Cabeçalho: sem sino de pendências, sem "Configurar sync"; título "Engenharia".
rep('''}, "EARL"))), React.createElement("div", {
      className: "hdr-title",
      style: {
        flex: 1
      }
    }), mainTab === 'mob' ''', '''}, "EARL"))), React.createElement("div", {
      className: "hdr-title",
      style: {
        flex: 1
      }
    }, React.createElement("span", {
      className: "eng-hdr-tag"
    }, "Forecast")), mainTab === 'mob' ''')
rep("hubLocation && (authUser || adminUnlocked) && (() => {\n      var meus = pendMinhas();",
    "false && (() => {\n      var meus = pendMinhas();")
rep('''    }), React.createElement("button", {
      className: `sb-badge ${statusCls[sbStatus]}`,''', '''    }), false && React.createElement("button", {
      className: `sb-badge ${statusCls[sbStatus]}`,''')
# Barra: no lugar do Admin, Sondas · Backup · Restaurar
rep('''    })), !adminUnlocked && React.createElement("button", {
      className: "nav-admin-btn",''', '''    })), renderEngTools(), false && React.createElement("button", {
      className: "nav-admin-btn",''')
rep('''}, "Admin")), adminUnlocked && React.createElement("button", {
      className: "nav-admin-btn unlocked",''', '''}, "Admin")), false && React.createElement("button", {
      className: "nav-admin-btn unlocked",''')

# Escolha da região: só Nordeste e Sudeste
rep('''    }), React.createElement(Tile, {
      onClick: () => setLocation('brasil'),
      map: "brasil",
      name: "BRASIL",
      sub: "Vis\\xE3o consolidada",
      badge: "LIDERAN\\xC7A",
      bg: "linear-gradient(150deg,#94202D 0%,#720F1A 50%,#4A0A11 100%)"
    })), React.createElement("div", {''', '''    })), React.createElement("div", {''')
rep('''      className: "hub-grid"
    }, React.createElement(Tile, {
      onClick: () => setLocation('nordeste'),''', '''      className: "hub-grid eng-hub2"
    }, React.createElement(Tile, {
      onClick: () => setLocation('nordeste'),''')
rep(r'"Selecione a loca\xE7\xE3o para continuar"', r'"Engenharia \xB7 selecione a regi\xE3o para continuar"')

# Sem servidor: não mostrar "Sem conexão com o servidor" a cada alteração
rep("      } else {\n        setSyncErr('⚠ Sem conexão com o servidor — banco de dados salvo apenas neste aparelho.');\n      }",
    "      } else {}")

# Cobertura de materiais no Gantt depende do DAR/estoque das bases — não há aqui.
rep("      return calcCobertura(db, todayStr());", "      return {};")

# Anel da Visão geral: % com handover enviado
rep("var prontas = prox30.filter(j => j.status === PJ_STATUS.REL || j.status === PJ_STATUS.TAKEN).length;",
    "var prontas = prox30.filter(j => !!handoverDoJob(j)).length;")
rep("' prontas para o campo'", "' com handover enviado'")
rep('"prontas para o campo")', '"com handover enviado")')

# ---------------------------------------------------------------- handover → e-mail
rep("        readOnly: ex.status !== 'reprovado',", "        readOnly: ex.status !== 'reprovado' && ex.status !== 'email',")
rep("    var semGente = c.ops.filter(j => !(j.peopleNeeds || []).some(n => Number(n.qty) > 0));",
    "    var semGente = c.ops.filter(j => !ehDispTipo(j.tipoOp) && !(j.peopleNeeds || []).some(n => Number(n.qty) > 0));")
# Disponibilidade também sai por handover (o HI é do campo)
rep('(d.status || PJ_STATUS.PLAN) === PJ_STATUS.PLAN && (ehDisp ? React.createElement("button", {',
    '(d.status || PJ_STATUS.PLAN) === PJ_STATUS.PLAN && (false ? React.createElement("button", {')
rep("}, hoAtual.status === 'reprovado' && !travado ? '✎ Revisar e reenviar' : '▤ Ver handover')",
    "}, hoAtual.status === 'email' ? '\\u2709 Handover v' + (hoAtual.versao || 1) + ' — revisar / reenviar' : hoAtual.status === 'reprovado' && !travado ? '✎ Revisar e reenviar' : '▤ Ver handover')")
# Formulário da operação: aviso do e-mail já enviado
rep('''      className: "eng-mb"
    }, (() => {
      var mob = mobOfPlanned(d);''', '''      className: "eng-mb"
    }, hoEmailBanner(hoAtual), engConsBanner(d), (() => {
      var mob = mobOfPlanned(d);''')
# Janela do handover
rep("}, hd.editId ? ro ? 'Handover' : 'Revisar handover devolvido' : 'Enviar handover'), React.createElement(\"div\", {",
    "}, hd.editId ? ro ? 'Handover' : hd.status === 'email' ? 'Handover já enviado — nova versão' : 'Revisar handover devolvido' : 'Enviar handover'), React.createElement(\"div\", {")
rep('''    }, ro && React.createElement("div", {
      className: "eng-lock",
      style: {
        marginBottom: 12
      }
    }, React.createElement("b", null, hd.status === 'pendente' ''', '''    }, hd.status === 'email' && hoEmailBanner((db.handovers || []).find(h => h.id === hd.editId)), ro && React.createElement("div", {
      className: "eng-lock",
      style: {
        marginBottom: 12
      }
    }, React.createElement("b", null, hd.status === 'pendente' ''')
rep('''      onClick: () => setHoDraft(x => ({
        ...x,
        step: 'conf'
      }))
    }, "\\u2713 Conclu\\xEDdo"))));''', '''      onClick: () => setHoDraft(x => ({
        ...x,
        step: 'mail'
      }))
    }, "Continuar para o e-mail \\u2192"))));''')
rep('    if (hd.step === \'conf\') return React.createElement("div", {',
    '    if (hd.step === \'mail\') return renderHoMail(hd, c);\n    if (hd.step === \'conf\') return React.createElement("div", {')
rep("}, c.offshore ? 'Aprovado, o pedido vai para o app Equipamentos escolher as unidades e para a Logística embarcar.' : 'Onshore: o supervisor escolhe as unidades na mobilização.')",
    "}, 'Vai no e-mail do handover: o tipo e a quantidade solicitada.')")
rep(r'placeholder: "Informa\xE7\xF5es para a coordena\xE7\xE3o, a log\xEDstica e o campo\u2026"',
    r'placeholder: "Informa\xE7\xF5es para quem recebe o e-mail: log\xEDstica, coordena\xE7\xE3o e campo\u2026"')
# Aba Handovers = e-mails gerados
rep("  var renderPlanHandovers = () => {", "  var renderPlanHandovers = () => renderHoEmails();\n  var renderPlanHandoversEARL = () => {")
# Lista: selo do e-mail e botão
rep('''pjBadge(j.status), j.contingencia && React.createElement("div", {
        className: "eng-cont-pill"''', '''pjBadge(j.status), hoEmailTag(j), engConsTag(j), engRiscoTag(j), j.contingencia && React.createElement("div", {
        className: "eng-cont-pill"''')
rep('''        onClick: () => abrirHandover(j)
      }, "Handover \\u2192")));''', '''        onClick: () => abrirHandover(j)
      }, handoverDoJob(j) ? '\\u2709 Handover v' + (handoverDoJob(j).versao || 1) + ' \\u2192' : "Handover \\u2192")));''')

# Texto do cadastro de sondas (aqui não há o app Sondas)
rep(r'Toda sonda ganha a sua p\xE1gina no app Sondas, com o invent\xE1rio a bordo (DAR), servi\xE7os, pessoas e hist\xF3rico."',
    r'As sondas cadastradas aqui aparecem no campo Sonda das opera\xE7\xF5es da Engenharia."')

# Contratos: aba "Consumo e receita", consumo de PPU na operação e na Lista
rep("[['gantt', 'Gantt'], ['cal', 'Calendário'], ['list', 'Lista'], ['ho', 'Handovers']]",
    "[['gantt', 'Gantt'], ['cal', 'Calendário'], ['list', 'Lista'], ['ho', 'Handovers'], ['inv', 'Inventário das sondas']]") # e18: sem a pílula "Consumo e receita" (a receita está nos Indicadores)
rep("planView === 'ho' && renderPlanHandovers()));", "planView === 'ho' && renderPlanHandovers(), planView === 'rec' && renderEngReceita(), planView === 'inv' && renderEngInventario()));")
rep('''      onClick: () => setLogView(d.id)
    }, "\\u2630 Log"),''', '''      onClick: () => setLogView(d.id)
    }, "\\u2630 Log"), !tplMode && d.id && React.createElement("button", {
      className: "btn-o ec-btn-cons",
      title: "Lan\\xE7ar o consumo de PPU desta opera\\xE7\\xE3o (baixa o saldo do contrato e gera a receita)",
      onClick: () => abrirEngCons(d)
    }, "\\u03A3 Consumo PPU"),''')
rep('''        onClick: () => duplicatePlanned(j)
      }, "Duplicar"),''', '''        onClick: () => duplicatePlanned(j)
      }, "Duplicar"), React.createElement("button", {
        className: "btn-o ec-btn-cons",
        style: {
          fontSize: 10
        },
        onClick: () => abrirEngCons(j)
      }, "\\u03A3 Consumo"),''')

# e5: risco da receita/COGS na operação (seção 2 do formulário) e etiqueta na Lista
rep("aparece em roxo no Gantt.')))), React.createElement(\"div\", {", "aparece em roxo no Gantt.')), engRiscoCampo(d, set))), React.createElement(\"div\", {")

# e10: contingência = risco de NÃO acontecer (o mesmo valor do "Risco da receita / COGS", riscoRec): 0% = entra
# inteira na receita, no COGS e nas químicas; 100% = fica mapeada, mas fora. O campo antigo "risco" (chance de
# acontecer, usado no forecast de químicas do EARL) vira 100 − riscoRec ao salvar (e na migração do loadDB).
rep("""        setPlanDraft(x => ({
          ...x,
          contingencia: v,
          ...(v ? {
            risco: x.risco === '' || x.risco == null ? 50 : x.risco
          } : {})
        }));""", """        setPlanDraft(x => ({
          ...x,
          contingencia: v
        }));""")
rep("""d.contingencia ? React.createElement("div", {
      className: "eng-risco"
    }, React.createElement("span", null, "Risco de acontecer"), React.createElement("input", {
      type: "range",
      min: "0",
      max: "100",
      step: "5",
      value: Number(d.risco) || 0,
      onChange: e => set('risco', e.target.value)
    }), React.createElement("input", {
      className: "qty-input",
      type: "number",
      min: "0",
      max: "100",
      value: d.risco == null ? '' : d.risco,
      onChange: e => set('risco', e.target.value)
    }), React.createElement("b", null, "%")) : React.createElement("div", {""", """d.contingencia ? engContRisco(d, set) : React.createElement("div", {""")
rep("      risco: draft.contingencia ? Math.max(0, Math.min(100, Math.round(Number(draft.risco) || 0))) : null,",
    "      risco: draft.contingencia ? 100 - Math.max(0, Math.min(100, Math.round(Number(draft.riscoRec) || 0))) : null,")
rep("var TPL_FIELDS = ['tipoOp', 'casing', 'durationDays', 'anchor', 'contingencia', 'risco', 'notes',",
    "var TPL_FIELDS = ['tipoOp', 'casing', 'durationDays', 'anchor', 'contingencia', 'risco', 'riscoRec', 'notes',")
# o que aparece no Gantt, na lista e nas escolhas de operação: o risco de não acontecer
rep("j.contingencia ? ` · risco ${j.risco || 0}%` : ''", "j.contingencia ? ` · risco ${j.riscoRec || 0}%` : ''", 2)
rep("(j.contingencia ? ` · ${j.risco || 0}%` : '')", "(j.contingencia ? ` · risco ${j.riscoRec || 0}%` : '')", 2)
rep("'Contingência · ' + (j.risco || 0) + '%'", "'Contingência · risco ' + (j.riscoRec || 0) + '%'", 3)
rep("(j.contingencia ? ' (' + (j.risco || 0) + '%)' : '')", "(j.contingencia ? ' (risco ' + (j.riscoRec || 0) + '%)' : '')", 2)
# linhas em contingência (itens PPU, químicas, casing, pessoal, equipamentos): a linha continua guardando a chance de
# acontecer (como no EARL); a tela mostra e edita o risco de não acontecer = 100 − chance. Marcar = risco 0%.
rep('"Conting\\xEAncia \\xB7 chance"', '"Conting\\xEAncia \\xB7 risco"')
rep("""    onChange: e => onCont(x.key, e.target.checked ? {
      cont: true,
      chance: x.chance == null || x.chance === '' ? 50 : x.chance
    } : {""", """    onChange: e => onCont(x.key, e.target.checked ? {
      cont: true,
      chance: x.chance == null || x.chance === '' ? 100 : x.chance
    } : {""")
rep("""    title: "Chance de esta linha acontecer",
    value: x.chance == null ? '' : x.chance,
    onChange: e => onCont(x.key, {
      chance: e.target.value
    })""", """    title: "Risco de esta linha n\\xE3o acontecer: 0% = conta inteira; 100% = fica mapeada, mas fora da receita, do COGS e das qu\\xEDmicas",
    value: x.chance == null || x.chance === '' ? '' : Math.max(0, Math.min(100, 100 - Number(x.chance))),
    onChange: e => onCont(x.key, {
      chance: e.target.value === '' ? '' : 100 - Math.max(0, Math.min(100, Number(e.target.value) || 0))
    })""")
rep('title: "Marque se esta linha pode ou n\\xE3o acontecer"', 'title: "Marque se esta linha pode ou n\\xE3o acontecer e informe o risco de n\\xE3o acontecer"')

# e10: saldo da sonda no handover (coluna "Saldo na sonda" do e-mail e "A bordo" da janela): a última contagem do
# Inventário das sondas (aba do contrato); sem contagem, o DAR do EARL (quando a sonda tiver).
rep("""  var saldoABordo = useCallback(rigId => {
    var rig = (db.rigs || []).find(r => r.id === rigId);
    if (!rig) return null;""", """  var saldoABordo = useCallback(rigId => {
    var rig = (db.rigs || []).find(r => r.id === rigId);
    if (!rig) return null;
    var cInv = (Array.isArray(db.invSondas) ? db.invSondas : []).filter(c => c.rigId === rig.id).sort((a, b) => String(b.data || '').localeCompare(String(a.data || '')) || String(b.atualizadoEm || '').localeCompare(String(a.atualizadoEm || '')))[0];
    if (cInv) {
      var oi = {
        bySap: {},
        byNome: {},
        fonte: 'Inventário das sondas, contagem de ' + fmtD(cInv.data) + (cInv.por ? ' (' + cInv.por + ')' : ''),
        data: cInv.data
      };
      (cInv.itens || []).forEach(i => {
        var v = parseFloat(String(i.qtd == null ? '' : i.qtd).replace(',', '.')) || 0;
        if (i.sap) oi.bySap[String(i.sap)] = (oi.bySap[String(i.sap)] || 0) + v;
        var kn = normNome(i.nome);
        if (kn) oi.byNome[kn] = (oi.byNome[kn] || 0) + v;
      });
      return oi;
    }""")
rep("  }, [db.rigs, db.darItems, db.macaeDar]);", "  }, [db.rigs, db.darItems, db.macaeDar, db.invSondas]);")

# e10: Lista com o horizonte "Todas" (todas as operações do contrato, passadas e futuras, por data)
rep("""    var lim = dAdd(hoje, planListDays);
    var list = planFiltered.filter(j => j.status !== PJ_STATUS.CANC && j.date >= dAdd(hoje, -3) && j.date <= lim);""", """    var listaTodas = planListDays === 'todas';
    var lim = listaTodas ? '' : dAdd(hoje, planListDays);
    var list = planFiltered.filter(j => j.status !== PJ_STATUS.CANC && (listaTodas || j.date >= dAdd(hoje, -3) && j.date <= lim));
    if (listaTodas) list = list.slice().sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));""")
rep("""      onClick: () => setPlanListDays(n)
    }, n, " dias")), React.createElement("span", {""", """      onClick: () => setPlanListDays(n)
    }, n, " dias")), React.createElement("button", {
      key: "todas",
      className: (planListDays === 'todas' ? 'btn-r' : 'btn-o') + ' eng-lista-todas',
      style: {
        fontSize: 11
      },
      title: "Todas as opera\\xE7\\xF5es, passadas e futuras, por data",
      onClick: () => setPlanListDays('todas')
    }, "Todas"), React.createElement("span", {""")

# e10: sondas identificadas como "NOME PETROBRAS - NOME DA SONDA" (só o nome quando não há nome Petrobras). O mapa
# rigById (Gantt, calendário, lista, logs) já entrega o nome nesse formato; os seletores e o handover usam rigFmt.
rep("""  var rigById = useMemo(() => {
    var m = {};
    (db.rigs || []).forEach(r => m[r.id] = r);
    return m;
  }, [db.rigs]);""", """  var rigById = useMemo(() => {
    var m = {};
    (db.rigs || []).forEach(r => m[r.id] = {
      ...r,
      name: rigFmt(r) || r.name
    });
    return m;
  }, [db.rigs]);""")
rep("""    }, "Sonda (todas)"), (db.rigs || []).filter(r => r.active !== false).map(r => React.createElement("option", {
      key: r.id,
      value: r.id
    }, r.name))), React.createElement("select", {""", """    }, "Sonda (todas)"), (db.rigs || []).filter(r => r.active !== false).map(r => React.createElement("option", {
      key: r.id,
      value: r.id
    }, rigFmt(r)))), React.createElement("select", {""")
rep("""    }, rigsCli.map(r => React.createElement("option", {
      key: r.id,
      value: r.id
    }, r.name))), rigsCli.length > 0 ? React.createElement("optgroup", {
      label: "Outras sondas"
    }, rigsOutros.map(r => React.createElement("option", {
      key: r.id,
      value: r.id
    }, r.name))) : rigsOutros.map(r => React.createElement("option", {
      key: r.id,
      value: r.id
    }, r.name)))), React.createElement("div", {""", """    }, rigsCli.map(r => React.createElement("option", {
      key: r.id,
      value: r.id
    }, rigFmt(r)))), rigsCli.length > 0 ? React.createElement("optgroup", {
      label: "Outras sondas"
    }, rigsOutros.map(r => React.createElement("option", {
      key: r.id,
      value: r.id
    }, rigFmt(r)))) : rigsOutros.map(r => React.createElement("option", {
      key: r.id,
      value: r.id
    }, rigFmt(r))))), React.createElement("div", {""")
rep("}, 'Handover — ' + (c.rig.name || '—'))), hd.status && hoBadge(hd.status)", "}, 'Handover — ' + (rigFmt(c.rig) || '—'))), hd.status && hoBadge(hd.status)")
rep("operação(ões) da sonda ' + (c.rig.name || '—') + ' para a Coordenação aprovar", "operação(ões) da sonda ' + (rigFmt(c.rig) || '—') + ' para a Coordenação aprovar")
rep('}, React.createElement("b", null, p.rig.name), React.createElement("span", null, p.ops.length ?', '}, React.createElement("b", null, rigFmt(p.rig)), React.createElement("span", null, p.ops.length ?')

# e6: gravação recusada pelo navegador: mensagem certa para a Engenharia e aviso na página inicial
rep("""      if (!saveDB(next)) setTimeout(() => setSyncErr('⚠ O navegador recusou a gravação — o armazenamento local está cheio ' + 'e esta alteração NÃO foi salva neste aparelho. Costuma ser anexo de nota fiscal grande demais: ' + 'apague anexos antigos em Granéis & HCl (ou exporte o banco) e repita a operação.'), 0);""",
    """      if (!saveDB(next)) setTimeout(() => {
        setSyncErr('⚠ O navegador recusou a gravação e esta alteração NÃO foi salva neste computador. O espaço do navegador para arquivos abertos do disco está cheio (ele é dividido com o EARL completo, as simulações, o Gerencial e os testes). Use “Ver e liberar espaço” na página inicial, ou “⬇ Exportar dados” para não perder o que foi feito.');
        engEspacoFalhou();
      }, 0);""")

# e5: painel "Receita e COGS" na página inicial da Engenharia
# e16: duas abas na página inicial — Indicadores (o Gerencial embutido) e Contratos (os cards)
rep("engContratos.length + ' contrato(s) vigente(s)')), engAlerta(planJobs), React.createElement(\"div\", {", "engContratos.length + ' contrato(s) vigente(s)')), engAlerta(planJobs), renderEngEspacoAviso(), renderEngHomeTabs(), engHomeTab === 'ind' ? renderEngIndicadores() : React.createElement(\"div\", {")
# e8: card do contrato com o botão ⋯ (Arquivar / Apagar)
rep('''      }, b))), React.createElement("span", {
        className: "eng2-go",
        "aria-hidden": "true"
      }, "\\u2192"));
    })), !engContratos.length && React.createElement("div", {''', '''      }, b))), engCtMenu(ct), React.createElement("span", {
        className: "eng2-go",
        "aria-hidden": "true"
      }, "\\u2192"));
    })), engHomeTab !== 'ind' && !engContratos.length && React.createElement("div", {''')

# e6: banco de produtos químicos. A base (quimicos_base.json, tabela Químicos da aba Forecast) entra uma vez
# em cada computador, no loadDB, quando o banco ainda não tem produtos químicos (flag quimBaseV1).
import json as _json
_base = _json.load(open(os.path.join(AQUI, 'quimicos_base.json'), encoding='utf-8'))
_lit = _json.dumps(_base, ensure_ascii=False).replace('</', '<\\/')
_ger = open(os.path.join(AQUI, '..', 'gerencial', 'gerencial.html'), encoding='utf-8').read()
for _m, _v in [('/*__LIB_XLSX__*/', ''), ('/*__LIB_JSZIP__*/', ''), ('__LOGO_HAL__', 'data:,'), ('__LOGO_EARL__', 'data:,')]:
    assert _ger.count(_m) == 1, _m
    _ger = _ger.replace(_m, _v)
assert _ger.count('<body>\n') == 1
_ger = _ger.replace('<body>\n', '<body>\n<script type="application/json" id="earlger-embutido">{"app":"engenharia"}</script>\n')
_gerLit = _json.dumps(_ger, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--')
rep("var loadDB = () => {\n", """/* EARL Engenharia e8: a seção "Receita e margem" do EARL Gerencial (gerencial/gerencial.html), no modo embutido */
/* e10: nome da sonda para mostrar: "NOME PETROBRAS - NOME DA SONDA" (só o nome quando não há nome Petrobras) */
var rigFmt = r => {
  if (!r) return '';
  var np = String(r.nomePetrobras || '').trim(),
    nm = String(r.name || '').trim();
  return np && nm && normNome(np) !== normNome(nm) ? np + ' - ' + nm : nm || np;
};
var ENG_GER_HTML = """ + _gerLit + """;
/* EARL Engenharia (avulso) e6: banco inicial de produtos químicos */
var ENG_QUIM_BASE = %s;
var engQuimMig = d => {
  try {
    if (d && !d.quimBaseV1) {
      if (!Array.isArray(d.quimicos) || !d.quimicos.length) {
        d.quimicos = ENG_QUIM_BASE.itens.map(q => ({
          id: 'q_' + q.sap,
          sap: q.sap,
          nome: q.nome,
          unid: q.unid,
          usd: q.usd,
          atualizadoEm: ENG_QUIM_BASE.geradoEm
        }));
        d.quimHist = [...(Array.isArray(d.quimHist) ? d.quimHist : []), {
          id: 'qh_base',
          em: ENG_QUIM_BASE.geradoEm,
          por: '',
          origem: 'base',
          arquivo: ENG_QUIM_BASE.origem,
          novos: d.quimicos.length,
          alterados: 0,
          removidos: 0,
          total: d.quimicos.length
        }];
      }
      d.quimBaseV1 = new Date().toISOString();
    }
  } catch (e) {}
  /* e18 (pedido do Hugo, 26/11/2026): COGS do Cimento Classe G (SAP 100003685) = US$ 7,77/sk em todos os arquivos.
     Corrige uma vez em cada arquivo (flag cogsCimentoGV1 {em, de, para}); depois, quem mudar o valor no banco de
     químicos fica com o seu. Entra no histórico do banco de químicos. */
  try {
    if (d && !d.cogsCimentoGV1) {
      var agoraCg = new Date().toISOString();
      d.quimicos = Array.isArray(d.quimicos) ? d.quimicos : [];
      var cg = d.quimicos.find(q => q && String(q.sap).trim() === '100003685');
      var deCg = cg ? cg.usd : null;
      if (!cg) d.quimicos.push({
        id: 'q_100003685',
        sap: '100003685',
        nome: 'CIMENTO CLASS G',
        unid: 'SK',
        usd: 7.77,
        atualizadoEm: agoraCg
      });else if (Number(cg.usd) !== 7.77) {
        cg.usd = 7.77;
        cg.atualizadoEm = agoraCg;
      }
      if (Number(deCg) !== 7.77) d.quimHist = [...(Array.isArray(d.quimHist) ? d.quimHist : []), {
        id: 'qh_e18_cimento_g',
        em: agoraCg,
        por: '',
        origem: 'correção',
        arquivo: 'Correção do COGS do Cimento Classe G (SAP 100003685): ' + (deCg == null ? '' : 'US$ ' + deCg + ' → ') + 'US$ 7,77/sk',
        novos: deCg == null ? 1 : 0,
        alterados: deCg == null ? 0 : 1,
        removidos: 0,
        total: d.quimicos.length
      }];
      d.cogsCimentoGV1 = {
        em: agoraCg,
        de: deCg,
        para: 7.77
      };
    }
  } catch (e) {}
  /* e10: operação em contingência: o risco de não acontecer é o riscoRec; a chance de acontecer (campo risco, usado no
     forecast de químicas) passa a ser 100 − riscoRec. Modelos de operação em contingência sem riscoRec ficam com 0%%. */
  try {
    var rnum = v => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
    (d && d.plannedJobs || []).forEach(j => {
      if (j && j.contingencia) j.risco = 100 - rnum(j.riscoRec);
    });
    (d && d.opTemplates || []).forEach(t => {
      var f = t && t.fields;
      if (f && f.contingencia) {
        if (f.riscoRec == null || f.riscoRec === '') f.riscoRec = 0;
        f.risco = 100 - rnum(f.riscoRec);
      }
    });
  } catch (e) {}
  /* e12: banco de casing equipment = db.casingEquip (o catálogo de casing do EARL, que as operações usam) com o valor em
     US$ (usd) e a data (atualizadoEm). Uma vez: cada item ganha id (ce_<SAP>, para juntar dados de outro computador) e o
     custo de casing que estava em Custos (COGS) (db.cogsItens com SAP e só US$, que não é ajuste AJ- nem químico do banco
     de químicos) passa para o banco de casing; o que não é casing (R$, sem SAP, ajustes) continua em Custos. */
  try {
    if (d && !d.casDbV1) {
      if (!Array.isArray(d.casingEquip)) d.casingEquip = [];
      var qSap = new Set((d.quimicos || []).map(q => String(q && q.sap || '').trim()).filter(Boolean));
      var fica = [],
        mov = 0,
        novosCe = 0;
      (d.cogsItens || []).forEach(c => {
        var sap = String(c && c.sap || '').trim();
        if (!c || !sap || /^AJ-/i.test(sap) || qSap.has(sap) || typeof c.usd !== 'number' || c.brl != null && c.brl !== '') {
          fica.push(c);
          return;
        }
        var e = d.casingEquip.find(x => x && String(x.sap || '').trim() === sap);
        if (e) {
          if (e.usd == null) {
            e.usd = c.usd;
            e.atualizadoEm = c.atualizadoEm || e.atualizadoEm;
          }
        } else {
          d.casingEquip.push({
            id: 'ce_' + sap,
            sap,
            name: String(c.nome || '').trim() || sap,
            unit: String(c.unid || '').trim() || 'EA',
            origem: 'Custos (COGS)',
            usd: c.usd,
            atualizadoEm: c.atualizadoEm || new Date().toISOString()
          });
          novosCe++;
        }
        mov++;
      });
      d.casingEquip.forEach(x => {
        if (x && !x.id && String(x.sap || '').trim()) x.id = 'ce_' + String(x.sap).trim();
      });
      if (mov) {
        d.cogsItens = fica;
        d.casHist = [...(d.casHist || []), {
          id: 'ce_h_mig',
          em: new Date().toISOString(),
          por: '',
          origem: 'custos',
          arquivo: mov + ' item(ns) de casing',
          novos: novosCe,
          alterados: mov - novosCe,
          removidos: 0,
          total: d.casingEquip.length
        }];
      }
      d.casDbV1 = new Date().toISOString();
    }
  } catch (e) {}
  /* e8: contrato apagado pelo card não volta pela migração da semente (que recria pelo número) */
  try {
    if (d && Array.isArray(d.ctApagados) && d.ctApagados.length) {
      var ap = new Set(d.ctApagados.map(x => x && x.id));
      d.contratos = (d.contratos || []).filter(c => !ap.has(c.id));
    }
  } catch (e) {}
  return d;
};
var loadDB = () => {
""" % _lit)
rep("      if (d.people && d.people.length > 0) return migrateDB(d);", "      if (d.people && d.people.length > 0) return engQuimMig(migrateDB(d));")
rep("  return migrateDB(JSON.parse(JSON.stringify(SEED_DB)));", "  return engQuimMig(migrateDB(JSON.parse(JSON.stringify(SEED_DB))));")

# Código novo (antes de renderHandover) e janelas novas na árvore
novo = open(os.path.join(AQUI, 'eng_app.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_contratos.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_quimicos.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_inventario.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_cambio.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_logo.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e17.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e19.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e22.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e23.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e25.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e27.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e28.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e29.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e30.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e32.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e33.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e35.js'), encoding='utf-8').read() + '\n' + open(os.path.join(AQUI, 'eng_e36.js'), encoding='utf-8').read()
rep("  var renderHandover = () => {\n", novo.rstrip('\n') + "\n  var renderHandover = () => {\n")
rep("renderRigForm(), renderConfirmBox(),", "renderEngSondas(), renderEngContratos(), renderEngQuim(), renderEngCasDb(), renderEngEspaco(), renderEngCons(), renderEngImpDados(), renderEngGer(), renderEngInvEd(), renderEngExp(), renderEngCambio(), renderEngLogo(), renderRigForm(), renderConfirmBox(),")
# sonda salva com data de alteração (para o "juntar" da importação ficar com a mais recente)
rep("      regiao: regiaoDaBase(rigDraft.base) || rigDraft.regiao || 'nne',", "      regiao: regiaoDaBase(rigDraft.base) || rigDraft.regiao || 'nne',\n      updatedAt: new Date().toISOString(),")

# e13: a logo no topo do contrato vira botão para inserir/trocar a logo do cliente (eng_logo.js)
rep("""    }, ctSel ? React.createElement(ClientMark, {
      nome: ctSel.clientName,
      src: clientLogoOf(db, ctSel.clientName),
      size: 46
    }) : React.createElement(ClientMark, {""", """    }, ctSel ? engLogoBotao(ctSel.clientName, 46) : React.createElement(ClientMark, {""")

# ---------------------------------------------------------------- e14: segurança (23/11/2026)
# O antivírus do SharePoint/OneDrive (Microsoft) marcou os arquivos como "Malicious Payload". Era falso positivo
# (ClamAV: 0 vírus; os modelos não têm macro nem JavaScript), mas o EARL v115 traz, para os relatórios de campo
# (CSS, KPI, Job Log), três coisas com o mesmo desenho de ataque ("HTML smuggling" e phishing):
#   * modelos Word/Excel/PDF escondidos em base64 dentro do HTML;
#   * a JSZip em base64 executada com atob → <script> (e, se falhar, baixada do cdnjs);
#   * o login Microsoft (MSAL de alcdn.msauth.net, login.microsoftonline.com, Graph com Mail.Send) e o
#     carregamento de pdf-lib/pdf.js da internet.
# Nada disso é usado na Engenharia: sai daqui. E o arquivo ganha uma política de segurança (CSP) que proíbe
# carregar código ou enviar dados para qualquer endereço da internet.
for nome in ('CSS_XLSX_B64', 'CSS_BLANK_PDF_B64', 'JSZIP_B64', 'JOBLOG_DOCX_B64', 'KPI_XLSX_B64'):
    s, n = re.subn(r'var %s = "[A-Za-z0-9+/=]+";' % nome,
                   'var %s = ""; /* e14: modelo de relatório de campo removido (não usado na Engenharia) */' % nome, s)
    assert n == 1, nome
SEM_INTERNET = ("Promise.reject(new Error('EARL Forecast: recurso do EARL de campo, indisponível neste arquivo "
                "(ele não carrega nada da internet).'))")
i = s.index('var ensureJSZip = () => {')
j = s.index('\n};\n', i) + 4
assert 'atob(JSZIP_B64)' in s[i:j] and 'cdnjs' in s[i:j]
s = s[:i] + 'var ensureJSZip = () => ' + SEM_INTERNET + ';\n' + s[j:]
i = s.index('var loadScriptOnce = url => new Promise(')
j = s.index('\n});\n', i) + 5
assert 's.src = url' in s[i:j] and s.count('var loadScriptOnce') == 1
s = s[:i] + 'var loadScriptOnce = url => ' + SEM_INTERNET + ';\n' + s[j:]
rep("loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js')", "loadScriptOnce('')")
rep("var PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';", "var PDFJS_URL = '';")
rep("var GRAPH_BASE = 'https://graph.microsoft.com/v1.0';", "var GRAPH_BASE = '';")
rep("var GRAPH_SCOPES = ['User.Read', 'Files.ReadWrite.All', 'Sites.ReadWrite.All', 'Mail.Send'];", "var GRAPH_SCOPES = [];")
rep("var MSAL_CDN = 'https://alcdn.msauth.net/browser/3.7.1/js/msal-browser.min.js';", "var MSAL_CDN = '';")
rep("authority: 'https://login.microsoftonline.com/' + cfg.tenantId,", "authority: '',")
rep('placeholder: "https://prod-xx.westus.logic.azure.com:443/workflows/...",', 'placeholder: "",')
rep('placeholder: "https://prod-xx.brazilsouth.logic.azure.com:443/workflows/...",', 'placeholder: "",')
# CSP: só o código do próprio arquivo roda; nada é buscado nem enviado para a internet (fetch, XHR, imagens, fontes,
# formulários, iframes de fora). Os downloads (Excel, .eml, backup) são blob:/data: e continuam funcionando.
CSP = ("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; "
       "font-src data:; media-src data: blob:; connect-src data: blob:; frame-src blob: data:; child-src blob: data:; "
       "worker-src blob:; form-action 'none'; base-uri 'none'; object-src 'none'")
rep('<head>\n', '<head>\n<meta charset="UTF-8">\n<meta http-equiv="Content-Security-Policy" content="%s">\n'
    '<meta name="referrer" content="no-referrer">\n' % CSP)
assert 'UEsDB' not in s and 'JVBER' not in s, 'sobrou arquivo Office/PDF em base64'
for proibido in ('login.microsoftonline.com', 'graph.microsoft.com', 'msauth.net', 'atob(JSZIP_B64)', 'logic.azure.com'):
    assert proibido not in s, proibido

# e15: "🗑 Apagar contrato" no topo do contrato (além do ⋯ do card): apaga o contrato e tudo o que é dele
rep(r"""    }, "\u21C4 Trocar contrato")), React.createElement("div", {
      className: "toolbar"
    }""", r"""    }, "\u21C4 Trocar contrato"), ctSel && React.createElement("button", {
      className: "btn-o eng2-ctbar-apagar",
      title: "Apagar este contrato e tudo o que é dele (operações, consumos, handovers, inventário)",
      onClick: () => engCtApagar(ctSel)
    }, "\uD83D\uDDD1 Apagar contrato")), React.createElement("div", {
      className: "toolbar"
    }""")

# e17 (pedido do Hugo, 25/11/2026): eng_e17.js — filtro de sonda só com as sondas que têm operação; "✓ Concluir
# operação" (contingências respondidas antes); cor das linhas de cada sonda no Gantt; receita e COGS de cada operação
# (US$, valor cheio) no Gantt, no Calendário e na Lista.
rep("renderEngCons(), renderEngImpDados(),", "renderEngCons(), renderEngConc(), renderEngCorPop(), renderEngCoresCss(), renderEngImpDados(),")
rep('}, "Sonda (todas)"), (db.rigs || []).filter(r => r.active !== false).map(r => React.createElement("option", {',
    '}, "Sonda (todas)"), engRigsFiltro().map(r => React.createElement("option", {')
rep("""    if (pj.contingencia) return 'contingencia';
    if (pj.status === PJ_STATUS.COORD) return 'coordenacao';""", """    if (engConcluida(pj)) return 'concluida'; // e17: concluída (consumo lançado) fica preta no Gantt
    if (pj.contingencia) return 'contingencia';
    if (pj.status === PJ_STATUS.COORD) return 'coordenacao';""")
rep(r"""      onClick: () => abrirEngCons(d)
    }, "\u03A3 Consumo PPU"),""", r"""      onClick: () => abrirEngCons(d)
    }, "\u03A3 Consumo PPU"), !tplMode && d.id && engConcBotoes(d, travado, savePlanned),""")
# Gantt: o nome da sonda escolhe a cor das linhas (no app avulso não há a página da sonda)
rep("""        title: rid ? 'Abrir a página da sonda' : '',
        onClick: () => {
          if (rid) {
            setRigSel(rid);
            setRigTab('ficha');
            setMainTab('rig');
          }
        }""", """        title: rid ? 'Escolher a cor das linhas desta sonda' : '',
        className: rid ? 'eng-rig-cor-b' : '',
        onClick: e => engAbrirCor(rid, e)""", 2)
rep(r"""      return React.createElement("div", {
        key: j.id,
        style: {
          display: 'flex',
          borderTop: '1px solid var(--line)'
        }
      }, React.createElement("div", {
        onClick: () => setPlanDraft({
          ...j
        }),
        title: "Abrir a opera\xE7\xE3o",""", r"""      return React.createElement("div", {
        key: j.id,
        className: "eng-gj",
        "data-rigrow": j.rigId || '',
        style: {
          display: 'flex',
          borderTop: '1px solid var(--line)'
        }
      }, React.createElement("div", {
        onClick: () => setPlanDraft({
          ...j
        }),
        title: "Abrir a opera\xE7\xE3o",""")
rep(r"""}, j.well || '—', " \xB7 ", tipoTxt(j))) : React.createElement(React.Fragment, null, React.createElement("div", {""",
    r"""}, j.well || '—', " \xB7 ", tipoTxt(j)), engRcLinha(j)) : React.createElement(React.Fragment, null, React.createElement("div", {""")
rep("""      }, j.well || '—'))), React.createElement("div", {
        style: {
          width: W,
          flexShrink: 0,
          position: 'relative',
          height: 38,""", """      }, j.well || '—'), engRcLinha(j))), React.createElement("div", {
        style: {
          width: W,
          flexShrink: 0,
          position: 'relative',
          minHeight: 38,
          alignSelf: 'stretch',""")
rep("${cobTit(j)}", "${cobTit(j)}${engRcTit(j)}", 2)
rep("title: `${j.tipoOp} · ${j.well || '—'}` + (mj ? ' — ▤ abre a operação completa' : ''),",
    "title: `${j.tipoOp} · ${j.well || '—'}` + (mj ? ' — ▤ abre a operação completa' : '') + engRcTit(j),")
rep(r"""}, (rigById[j.rigId] || {}).name || '', " \xB7 ", j.well || j.tipoOp), mj && React.createElement("span", {""",
    r"""}, (rigById[j.rigId] || {}).name || '', " \xB7 ", j.well || j.tipoOp, engRcCal(j)), mj && React.createElement("span", {""")
# Lista: receita e COGS (US$) e "✓ Concluída"
rep("""React.createElement("th", null, "Cliente / contrato"), React.createElement("th", null, "Status"), React.createElement("th", null))), React.createElement("tbody", null, list.map(j => {
      var slip = pjSlip(j);""", """React.createElement("th", null, "Cliente / contrato"), React.createElement("th", null, "Status"), React.createElement("th", null, "Receita (US$)"), React.createElement("th", null, "COGS (US$)"), React.createElement("th", null))), React.createElement("tbody", null, list.map(j => {
      var slip = pjSlip(j);""")
rep("""'Contingência · risco ' + (j.riscoRec || 0) + '%')), React.createElement("td", {
        className: "actions",""", """'Contingência · risco ' + (j.riscoRec || 0) + '%')), engRcTd(j, 'rec'), engRcTd(j, 'cogs'), React.createElement("td", {
        className: "actions",""")
rep("pjBadge(j.status), hoEmailTag(j), engConsTag(j),", "pjBadge(j.status), hoEmailTag(j), engConcTag(j), engConsTag(j),")

# e17 (2ª parte, 26/11/2026): pílulas de filtro, receita/COGS na janela da operação, duplicar o poço inteiro, Perfuração.
# Pílulas: o estado e o teste ficam no começo do App, porque o planBase (useMemo) roda antes do código novo.
rep("""  var [planF, setPlanF] = useState({
    rig: '',
    cliente: '',
    tipo: '',
    status: ''
  });""", """  var [planF, setPlanF] = useState({
    rig: '',
    cliente: '',
    tipo: '',
    status: ''
  });
  /* e17: pílulas de filtro do plano (eng_e17.js desenha). Grupos: situação (prev, conc, atras), marcas (cont, risco,
     fora) e handover (hoS, hoN); dentro do grupo vale "ou", entre grupos "e". */
  var [engPil, setEngPil] = useState(() => {
    try {
      var v = JSON.parse(localStorage.getItem('eng_pilulas_v1') || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  });
  var engPilOk = (j, k) => {
    var conc = !!(j && (j.concluida || j.ppuCons));
    var linhas = ['ppuNeeds', 'chems', 'casingNeeds', 'peopleNeeds', 'equipNeeds'].reduce((a, kk) => a.concat(Array.isArray(j[kk]) ? j[kk] : []), []);
    var rr = Math.max(0, Math.min(100, Number(j.riscoRec) || 0));
    var canc = j.status === PJ_STATUS.CANC; // e28: operação cancelada
    if (k === 'canc') return canc;
    if (k === 'prev') return !conc && !canc;
    if (k === 'conc') return conc && !canc;
    if (k === 'atras') return !conc && !canc && String(pjEnd(j) || j.date || '') < todayStr();
    if (k === 'cont') return !!j.contingencia || linhas.some(n => n && n.cont);
    if (k === 'risco') return rr > 0 || linhas.some(n => n && n.cont && n.chance != null && n.chance !== '' && Number(n.chance) < 100);
    if (k === 'fora') return rr >= 100;
    if (k === 'hoS') return !!(j.handoverId || j.hoEmailEm);
    if (k === 'hoN') return !(j.handoverId || j.hoEmailEm);
    return true;
  };
  var engPilFiltra = (j, sel) => [['prev', 'conc', 'atras', 'canc'], ['cont', 'risco', 'fora'], ['hoS', 'hoN']].every(g => {
    var s = g.filter(k => sel.includes(k));
    return !s.length || s.some(k => engPilOk(j, k));
  });""")
rep("""    if (planF.status) l = l.filter(j => (j.status || PJ_STATUS.PLAN) === planF.status);
    return l;
  }, [planJobs, planF]);""", """    if (planF.status) l = l.filter(j => (j.status || PJ_STATUS.PLAN) === planF.status);
    if (engPil.length) l = l.filter(j => engPilFiltra(j, engPil)); // e17: pílulas
    return l;
  }, [planJobs, planF, engPil]);""")
rep("planView === 'gantt' && renderPlanGantt(), planView === 'cal' && renderPlanCal(),", "engRenderPilulas(), planView === 'gantt' && renderPlanGantt(), planView === 'cal' && renderPlanCal(),")
# janela da operação: receita e COGS ao vivo (com a contingência e o risco), entre o formulário e os botões
rep(r"""    }, "\u25A4 Opera\xE7\xE3o completa"))), React.createElement("div", {
      className: "eng-mf"
    }""", r"""    }, "\u25A4 Opera\xE7\xE3o completa"))), !tplMode && engResumoOp(d), React.createElement("div", {
      className: "eng-mf"
    }""")
# duplicar: só a operação ou o poço inteiro
rep("""      onClick: () => {
        duplicatePlanned(d);
      }""", """      onClick: () => engDuplicar(d)""")
rep("onClick: () => duplicatePlanned(j)", "onClick: () => engDuplicar(j)")
rep("renderEngConc(), renderEngCorPop(),", "renderEngConc(), renderEngDup(), renderEngCorPop(),")
# tipo de operação "Perfuração" (antes de "Outros")
rep("""}, {
  op: 'Outros',
  casing: false,
  vida: 'optional',
  outros: true
}];""", """}, {
  op: 'Perfuração',
  casing: false,
  vida: 'optional'
}, {
  op: 'Outros',
  casing: false,
  vida: 'optional',
  outros: true
}];""")
rep("""var DUR_BY_TIPO = {
  'Cimentação primária': 3
};""", """var DUR_BY_TIPO = {
  'Cimentação primária': 3,
  'Perfuração': 3
};""")
rep("""var HORIZON_DAYS = {
  'Cimentação primária': 180
};""", """var HORIZON_DAYS = {
  'Cimentação primária': 180,
  'Perfuração': 180
};""")
_i = s.find("  'Top-job': 'Top-job',\n")
_j = s.find("  'Top-job': 'Top-job',\n", _i + 1)
assert _i > 0 and _j > _i and s.find("  'Top-job': 'Top-job',\n", _j + 1) < 0, 'Top-job nas traduções'
s = s[:_j] + "  'Perfuração': 'Perforación',\n" + s[_j:]
s = s[:_i] + "  'Perfuração': 'Drilling',\n" + s[_i:]

# e18 (pedido do Hugo, 26/11/2026): operação nova com data passada; a janela da operação só fecha pelos botões
rep("""    var ok = tplMode ? !!d.tipoOp : !!((d.rigId || ehDisp) && d.tipoOp && d.date && (!d.salesOrder || soValida(d.salesOrder)) && !(!d.id && d.date < todayStr()) && """,
    """    var ok = tplMode ? !!d.tipoOp : !!((d.rigId || ehDisp) && d.tipoOp && d.date && (!d.salesOrder || soValida(d.salesOrder)) && """)
rep("""      className: 'ipt' + (dataRetro ? ' ipt-err-hal' : ''),
      type: "date",
      min: !d.id ? todayStr() : undefined,""", """      className: 'ipt',
      type: "date",""")
rep(r"""    }), dataRetro && React.createElement("div", {
      className: "fld-err"
    }, "Data retroativa: a opera\xE7\xE3o nova come\xE7a hoje ou depois."))), React.createElement("div", {""", r"""    }), dataRetro && React.createElement("div", {
      className: "fld-hint eng-retro"
    }, "Data no passado: se a opera\xE7\xE3o j\xE1 aconteceu, depois de salvar use “✓ Concluir opera\xE7\xE3o”."))), React.createElement("div", {""")
rep("""      onClick: e => {
        if (e.target.className === 'overlay') setPlanDraft(null);
      }""", """      onClick: e => {} // e18: a janela da operação só fecha pelos botões""")

# e19 (pedido do Hugo, 27/11/2026): eng_e19.js — exportar escolhendo os contratos (nome EARL_FORECAST_…); calendário com
# o tipo da operação e a janela do dia (só as operações daquele dia); cor da sonda na barra com a faixa da legenda embaixo;
# tipo "Entrega de Cimento/Blend". As janelas mudam de tamanho (eng_redim.js, no fim do <body>).
rep("renderEngDup(), renderEngCorPop(),", "renderEngDup(), renderEngExpSel(), renderEngDia(), renderEngCorPop(),")
rep("""      onClick: () => setDiaPanel(d),
      title: "Abrir o dia completo",""", """      onClick: () => setEngDia(d),
      title: "Ver as operações deste dia (clique numa para editar)",""")
rep(""" j.well || j.tipoOp, engRcCal(j)), mj && React.createElement("span", {""", """ j.well || j.tipoOp, engCalTipo(j), engRcCal(j)), mj && React.createElement("span", {""")
rep("""          background: (PJ_GANTT_COR[pjCor(j)] || PJ_GANTT_COR.criada).c,
          display: 'flex',""", """          background: (PJ_GANTT_COR[pjCor(j)] || PJ_GANTT_COR.criada).c,
          ...engBarraCor(j, PJ_GANTT_COR[pjCor(j)] || PJ_GANTT_COR.criada, 3),
          display: 'flex',""")
rep("""          background: cor.c,
          touchAction: 'pan-y',""", """          background: cor.c,
          ...engBarraCor(j, cor, 5),
          touchAction: 'pan-y',""")
rep("""            background: cor.c,
            display: 'flex',
            alignItems: 'center',
            padding: '0 5px',""", """            background: cor.c,
            ...engBarraCor(j, cor, 4),
            display: 'flex',
            alignItems: 'center',
            padding: '0 5px',""")
rep("color: cor.t,", "color: engBarraTxt(j, cor),", 3)
rep("""as vinculadas acompanham")), React.createElement("div", {
      className: "gantt-wrap\"""", """as vinculadas acompanham"), engLgdSonda()), React.createElement("div", {
      className: "gantt-wrap\"""")
# tipo "Entrega de Cimento/Blend" (com a Perfuração, antes de "Outros")
rep("""}, {
  op: 'Perfuração',
  casing: false,
  vida: 'optional'
}, {""", """}, {
  op: 'Perfuração',
  casing: false,
  vida: 'optional'
}, {
  op: 'Entrega de Cimento/Blend',
  casing: false,
  vida: 'optional'
}, {""")
rep("  'Perfuração': 'Drilling',\n  'Top-job': 'Top-job',\n", "  'Perfuração': 'Drilling',\n  'Entrega de Cimento/Blend': 'Cement/Blend delivery',\n  'Top-job': 'Top-job',\n")
rep("  'Perfuração': 'Perforación',\n  'Top-job': 'Top-job',\n", "  'Perfuração': 'Perforación',\n  'Entrega de Cimento/Blend': 'Entrega de Cemento/Blend',\n  'Top-job': 'Top-job',\n")

# e22 (pedidos do Hugo, 27/11/2026): eng_e22.js — operação salva aparece no Gantt; desfazer/refazer (Ctrl+Z/Ctrl+Y);
# cards que se arrastam, grupos de contratos e exportar o grupo; operação sem sonda; a fila da sonda (vínculo de datas
# e reorganização) só dentro do mesmo contrato.
rep("""function planCascade(jobs, rigId, movedId) {
  var fila = jobs.filter(j => j.rigId === rigId && j.status !== PJ_STATUS.CANC).sort(""", """/* e22: as operações de contratos diferentes são independentes: a fila da sonda é por contrato; sem sonda, não há fila */
var engCtChave = j => j ? String(j.contratoId || (j.clienteName || '') + '|' + (j.contratoLabel || '')) : '';
function planCascade(jobs, rigId, movedId) {
  if (!rigId) return [];
  var movido = jobs.find(j => j && j.id === movedId);
  var ctK = movido ? engCtChave(movido) : null;
  var fila = jobs.filter(j => j.rigId === rigId && j.status !== PJ_STATUS.CANC && (ctK === null || engCtChave(j) === ctK)).sort(""")
rep("""  if (!antes || !depois || !antes.date || !depois.date || antes.rigId !== depois.rigId) return {""", """  if (!antes || !depois || !antes.date || !depois.date || !antes.rigId || antes.rigId !== depois.rigId || engCtChave(antes) !== engCtChave(depois)) return {""")
rep("""  var fila = jobs.filter(j => j && j.id !== antes.id && j.rigId === antes.rigId && j.status !== PJ_STATUS.CANC && String(j.date || '') > String(antes.date)).sort(""", """  var fila = jobs.filter(j => j && j.id !== antes.id && j.rigId === antes.rigId && engCtChave(j) === engCtChave(antes) && j.status !== PJ_STATUS.CANC && String(j.date || '') > String(antes.date)).sort(""")
# o Gantt abre mostrando as operações: sem nenhuma na janela padrão (perto de hoje), mostra tudo
rep("""    var winP = clampWinP(planWin || janelaPadrao);
""", """    if (!planWin && !jobs.some(j => dMs(pjEnd(j)) + 864e5 > janelaPadrao.s && dMs(j.date) < janelaPadrao.e)) janelaPadrao = {
      s: fullS,
      e: fullE
    }; // e22: nenhuma operação perto de hoje — abre com tudo
    var winP = clampWinP(planWin || janelaPadrao);
""")
# a operação salva fica visível
rep("""    setPlanDraft(null);
    avisoCadeia(cadeia, 'Operação planejada salva ✓');""", """    setPlanDraft(null);
    engMostrarOpNoGantt(clean); // e22: se ela ficou fora da janela do Gantt, a janela vai até ela
    avisoCadeia(cadeia, 'Operação planejada salva ✓');""")
# desfazer / refazer: o banco antes de cada alteração
rep("""function App() {
  var [db, setDB] = useState(loadDB);
""", """function App() {
  var [db, setDB] = useState(loadDB);
  // e22: desfazer/refazer (Ctrl+Z / Ctrl+Y) — o banco antes de cada alteração (até 60), só com o arquivo aberto
  var engUndoRef = useRef([]),
    engRedoRef = useRef([]);
  var [engHistN, setEngHistN] = useState(0);
""")
rep("""      } else {}
      return next;
    });
    if (logEntry) {
      setDbLog(prev => {""", """      } else {}
      if (prev !== next) {
        engUndoRef.current.push({
          db: prev,
          o: logEntry ? [logEntry.action, logEntry.kind].filter(Boolean).join(' — ') + (logEntry.name ? ': ' + logEntry.name : '') : ''
        });
        if (engUndoRef.current.length > 60) engUndoRef.current.shift();
        engRedoRef.current = [];
      }
      return next;
    });
    setEngHistN(n => n + 1);
    if (logEntry) {
      setDbLog(prev => {""")
# operação sem sonda
rep("""    var ok = tplMode ? !!d.tipoOp : !!((d.rigId || ehDisp) && d.tipoOp && d.date""", """    var ok = tplMode ? !!d.tipoOp : !!(d.tipoOp && d.date""")
rep("""    }, ehDisp ? 'Sonda (opcional)' : 'Sonda *'), React.createElement("select", {""", """    }, 'Sonda (opcional)'), React.createElement("select", {""")
# cards: ordem, grupos e arrastar (o card do contrato é o mesmo; engCardCt põe o arrastar)
rep("""    }, React.createElement("div", {
      role: "button",
      tabIndex: 0,
      className: "eng2-card eng2-hero",""", """    }, engCardsBarra(), React.createElement("div", {
      role: "button",
      tabIndex: 0,
      className: "eng2-card eng2-hero",""")
rep("""}, "\\u2192")), engContratos.map((ct, i) => {
      var lista = planJobs.filter(j => pjDoContrato(j, ct));""", """}, "\\u2192")), (rCt => engCardsLista(engContratos).map((it, i) => it.tipo === 'gr' ? engGrupoCard(it, i, faixa, abrir, tecla, rCt) : engCardCt(it.ct, i, rCt)))((ct, i) => {
      var lista = planJobs.filter(j => pjDoContrato(j, ct));""")
rep("renderEngDup(), renderEngExpSel(), renderEngDia(), renderEngCorPop(),", "renderEngDup(), renderEngExpSel(), renderEngDia(), renderEngGrDlg(), renderEngCorPop(),")

# e22: os filtros do plano (sonda, tipo, status, contrato/base/cliente, ordem, "só o que está na janela", horizonte da
# Lista, Gantt/Calendário/Lista) ficam guardados até a pessoa mudar (inclusive ao reabrir o arquivo); as pílulas já ficavam
rep("""var engCtChave = j => j ? String(j.contratoId || (j.clienteName || '') + '|' + (j.contratoLabel || '')) : '';""", """var engCtChave = j => j ? String(j.contratoId || (j.clienteName || '') + '|' + (j.contratoLabel || '')) : '';
var engFiltroIni = (k, padrao) => {
  try {
    var o = JSON.parse(localStorage.getItem('eng_filtros_v1') || '{}');
    var v = o && o[k];
    if (v == null || typeof v !== typeof padrao) return padrao;
    if (padrao && typeof padrao === 'object' && !Array.isArray(padrao)) return {
      ...padrao,
      ...v
    };
    return v;
  } catch (e) {
    return padrao;
  }
};""")
rep("""  var [planView, setPlanView] = useState('gantt');
""", """  var [planView, setPlanView] = useState(() => engFiltroIni('planView', 'gantt'));
""")
rep("""  var [planF, setPlanF] = useState({
    rig: '',
    cliente: '',
    tipo: '',
    status: ''
  });""", """  var [planF, setPlanF] = useState(() => engFiltroIni('planF', {
    rig: '',
    cliente: '',
    tipo: '',
    status: ''
  }));""")
rep("""  var [planMF, setPlanMF] = useState({
    ct: [],
    base: [],
    cli: []
  });""", """  var [planMF, setPlanMF] = useState(() => engFiltroIni('planMF', {
    ct: [],
    base: [],
    cli: []
  }));""")
rep("""  var [planOrd, setPlanOrd] = useState('nome');
""", """  var [planOrd, setPlanOrd] = useState(() => engFiltroIni('planOrd', 'nome'));
""")
rep("""  var [planSoJan, setPlanSoJan] = useState(true);
""", """  var [planSoJan, setPlanSoJan] = useState(() => engFiltroIni('planSoJan', true));
""")
rep("""  var [planListDays, setPlanListDays] = useState(15);
""", """  var [planListDays, setPlanListDays] = useState(() => {
    var v = engFiltroIni('planListDays', '');
    return v === 'todas' || Number(v) > 0 ? v === 'todas' ? v : Number(v) : 15;
  });
""")
# tipos "Disponibilidade de Pessoal" e "Disponibilidade de Equipamentos" (depois da Entrega de Cimento/Blend)
rep("""  op: 'Entrega de Cimento/Blend',
  casing: false,
  vida: 'optional'
}, {""", """  op: 'Entrega de Cimento/Blend',
  casing: false,
  vida: 'optional'
}, {
  op: 'Disponibilidade de Pessoal',
  casing: false,
  vida: 'optional'
}, {
  op: 'Disponibilidade de Equipamentos',
  casing: false,
  vida: 'optional'
}, {""")
rep("  'Entrega de Cimento/Blend': 'Cement/Blend delivery',\n", "  'Entrega de Cimento/Blend': 'Cement/Blend delivery',\n  'Disponibilidade de Pessoal': 'Personnel availability',\n  'Disponibilidade de Equipamentos': 'Equipment availability',\n")
rep("  'Entrega de Cimento/Blend': 'Entrega de Cemento/Blend',\n", "  'Entrega de Cimento/Blend': 'Entrega de Cemento/Blend',\n  'Disponibilidade de Pessoal': 'Disponibilidad de personal',\n  'Disponibilidade de Equipamentos': 'Disponibilidad de equipos',\n")

# e23 (pedido do Hugo, 27/11/2026): eng_e23.js — "📤 Compartilhar (HTML)" gera uma cópia deste arquivo do Forecast com os
# dados de agora (o Gerencial embutido chama window.engCompartilharAbrir), com o nome escolhido antes de baixar/criar o e-mail
rep("renderEngDup(), renderEngExpSel(), renderEngDia(), renderEngGrDlg(), renderEngCorPop(),", "renderEngDup(), renderEngExpSel(), renderEngDia(), renderEngGrDlg(), renderEngSh(), renderEngCorPop(),")

# e24 (Hugo, 28/11/2026: arquivo "em branco"): sem o programa rodar (pré-visualização do Outlook, do Teams, do SharePoint,
# do OneDrive) a página ficava em branco; agora mostra como abrir. O React troca o aviso pela tela ao abrir no Chrome/Edge.
rep('<div id="app"></div>', '<div id="app"><div class="earl-semjs" style="max-width:660px;margin:56px auto;padding:28px 32px;font:15px/1.5 Arial,Helvetica,sans-serif;color:#1d2125;background:#fff;border-radius:16px;box-shadow:0 6px 24px rgba(0,0,0,.12);border-top:6px solid #CC0000">'
    '<div style="font-weight:700;font-size:20px;margin-bottom:8px">EARL Forecast</div>'
    '<p style="margin:0 0 10px">Para usar: <b>salve este arquivo no computador</b> (em Downloads, na área de trabalho ou numa pasta) e <b>abra com dois cliques no Google Chrome ou no Microsoft Edge</b>. Funciona sem internet.</p>'
    '<p style="margin:0;font-size:13px;color:#5b6369">A pré-visualização do Outlook, do Teams, do SharePoint e do OneDrive não abre o EARL: nela aparece só este aviso.</p></div></div>')

# e25 (Hugo, 28/11/2026: "estou duplicando uma operação não vinculada e o app segue me perguntando se quero que mova
# operações de datas anteriores"): o "Reorganizar a fila da sonda?" só propõe mover operações POSTERIORES à que foi
# salva/movida, em cascata, enquanto estiverem vinculadas ("Vincular data à operação anterior") e encostando na anterior;
# para na primeira sem vínculo ou que não encosta. Operação sem vínculo ("Não vincular") não move nenhuma. Antes, a função
# arrumava a fila inteira da sonda (desde a primeira operação) e propunha mover operações anteriores que já estavam
# sobrepostas entre si.
rep("""function planCascade(jobs, rigId, movedId) {
  if (!rigId) return [];
  var movido = jobs.find(j => j && j.id === movedId);
  var ctK = movido ? engCtChave(movido) : null;
  var fila = jobs.filter(j => j.rigId === rigId && j.status !== PJ_STATUS.CANC && (ctK === null || engCtChave(j) === ctK)).sort((a, b) => a.date.localeCompare(b.date) || String(a.id).localeCompare(String(b.id)));
  var changes = [];
  var sim = fila.map(j => ({
    ...j
  }));
  for (var i = 1; i < sim.length; i++) {
    var prev = sim[i - 1],
      cur = sim[i];
    if (cur.anchor === 'fixed') continue;
    var minStart = dAdd(pjEnd(prev), 1);
    if (cur.date < minStart) {
      var novo = minStart;
      if (cur.id !== movedId) changes.push({
        id: cur.id,
        well: cur.well,
        tipoOp: cur.tipoOp,
        de: cur.date,
        para: novo,
        dias: dDiff(cur.date, novo)
      });
      cur.date = novo;
    }
  }
  return changes;
}""", """/* e25: só as operações POSTERIORES à salva/movida, em cascata, enquanto vinculadas e encostando; a operação sem vínculo
   ("Não vincular") não move nenhuma; nunca mexe em operação anterior (ver o patch, bloco e25) */
function planCascade(jobs, rigId, movedId) {
  if (!rigId) return [];
  var movido = jobs.find(j => j && j.id === movedId);
  if (!movido || !movido.date || movido.anchor === 'fixed' || movido.status === PJ_STATUS.CANC) return [];
  var ctK = engCtChave(movido);
  var fila = jobs.filter(j => j && j.id !== movedId && j.rigId === rigId && j.status !== PJ_STATUS.CANC && engCtChave(j) === ctK && String(j.date || '') > String(movido.date)).sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.id).localeCompare(String(b.id)));
  var changes = [];
  var fimAnt = pjEnd(movido);
  for (var cur of fila) {
    if (cur.anchor === 'fixed') break; // sem vínculo: a cascata para nela
    var minStart = dAdd(fimAnt, 1);
    if (String(cur.date) >= minStart) break; // não encosta na anterior: daqui em diante nada muda
    changes.push({
      id: cur.id,
      well: cur.well,
      tipoOp: cur.tipoOp,
      de: cur.date,
      para: minStart,
      dias: dDiff(cur.date, minStart)
    });
    fimAnt = pjEnd({
      ...cur,
      date: minStart
    });
  }
  return changes;
}""")

# e25 (Hugo, 28/11/2026): "permita que o usuário expanda e reduza a largura da primeira coluna [do Gantt] com o cursor,
# igual como foi feito na tabela dos indicadores": a largura vem de engGanttLblW (eng_e25.js) e as células do cabeçalho
# da 1ª coluna ganham a alça (engGanttAlca) e ficam presas à esquerda ao rolar para o lado, como as linhas.
rep("""    var fill = Math.max(320, (planBoxW || 1400) - LBLW0 - 6);""", """    var fill = Math.max(320, (planBoxW || 1400) - engGanttLblW - 6);""")
rep("""    var LBLW = LBLW0;""", """    var LBLW = engGanttLblW;""")
rep("""    }, React.createElement("div", {
      style: {
        width: LBLW,
        flexShrink: 0,
        borderRight: '1px solid var(--line)',
        borderBottom: '1px solid var(--line)'
      }
    }), React.createElement("div", {""", """    }, React.createElement("div", {
      style: {
        width: LBLW,
        flexShrink: 0,
        borderRight: '1px solid var(--line)',
        borderBottom: '1px solid var(--line)',
        position: 'sticky',
        left: 0,
        zIndex: 3,
        background: 'var(--surface)'
      }
    }, engGanttAlca()), React.createElement("div", {""", 2)

# e27 (Hugo, 28/11/2026): "preciso ver no box da operação o valor unitário (somente o final em US$) do item PPU e o total
# considerando a quantidade inserida pelo usuário. Também preciso do mesmo exercício para o COGS dos químicos e Casing."
# O ResPicker ganha `valor` (linha → {u: US$ unitário ou null, tit}) e mostra "US$ unit." e "Total US$" (quantidade ×
# unitário, valor cheio) depois da quantidade, com a soma da seção embaixo; as funções ficam em eng_e27.js.
rep("""  qtyLabel = 'Qtd. prevista'
}) {""", """  qtyLabel = 'Qtd. prevista',
  valor,
  valorLabel = 'US$ unit.',
  totalLabel = 'Total US$',
  somaLabel = 'Total'
}) {""")
rep("""  var cols = (showCode ? 'rp-row' : 'rp-row rp-nocode') + (onCont ? ' rp-wcont' : '');""", """  var cols = (showCode ? 'rp-row' : 'rp-row rp-nocode') + (onCont ? ' rp-wcont' : '') + (valor ? ' rp-wval' : '');
  /* e27: valor unitário e total (US$) de cada linha */
  var rpUsd = v => (v < 0 ? '-' : '') + Math.abs(v).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  var rpVal = x => {
    var v = valor ? valor(x) : null;
    v = v && typeof v === 'object' ? v : {
      u: v
    };
    var u = v.u != null && isFinite(Number(v.u)) ? Number(v.u) : null;
    var q = parseFloat(x.qty);
    return {
      u,
      t: u != null ? (isFinite(q) ? q : 0) * u : null,
      tit: v.tit || ''
    };
  };
  var rpCel = (x, k) => {
    var v = rpVal(x);
    var n = k === 'u' ? v.u : v.t;
    return React.createElement("span", {
      className: 'rp-val' + (k === 't' ? ' rp-val-t' : '') + (v.u == null ? ' rp-val-sem' : ''),
      title: k === 'u' ? v.tit : v.u == null ? v.tit : 'Quantidade × valor unitário (valor cheio, sem descontar riscos)'
    }, n == null ? '—' : rpUsd(n));
  };
  var rpSoma = valor ? (sel || []).reduce((a, x) => {
    var v = rpVal(x);
    if (v.u == null) a.sem++;else a.t += v.t;
    return a;
  }, {
    t: 0,
    sem: 0
  }) : null;""")
rep("""  }, "Unid."), React.createElement("span", null, qtyLabel), onCont && React.createElement("span", {""", """  }, "Unid."), React.createElement("span", null, qtyLabel), valor && React.createElement("span", {
    className: "rp-val"
  }, valorLabel), valor && React.createElement("span", {
    className: "rp-val rp-val-t"
  }, totalLabel), onCont && React.createElement("span", {""")
rep("""    onChange: e => onQty(x.key, e.target.value)
  }), onCont && React.createElement("span", {
    className: "rp-cont"
  }, React.createElement("label", {""", """    onChange: e => onQty(x.key, e.target.value)
  }), valor && rpCel(x, 'u'), valor && rpCel(x, 't'), onCont && React.createElement("span", {
    className: "rp-cont"
  }, React.createElement("label", {""")
rep("""  }, "\\u2715")) : React.createElement("span", null))), repetidos.length > 0 && React.createElement("div", {
    className: "rp-sum"
  }, repetidos.map(g => {""", """  }, "\\u2715")) : React.createElement("span", null))), rpSoma && React.createElement("div", {
    className: "rp-tot",
    title: "Soma de quantidade \\xD7 valor unit\\xE1rio das linhas acima (valor cheio, sem descontar riscos)"
  }, React.createElement("span", null, somaLabel), React.createElement("b", null, 'US$ ' + rpUsd(rpSoma.t)), rpSoma.sem > 0 && React.createElement("i", null, rpSoma.sem + ' linha(s) sem valor')), repetidos.length > 0 && React.createElement("div", {
    className: "rp-sum"
  }, repetidos.map(g => {""")
rep("""      items: ppuItems,
      sel: ppuSel
    }, opsPpu, {""", """      items: ppuItems,
      sel: ppuSel,
      valor: x => engVal27Ppu(ctObj, x, d.date),
      somaLabel: 'Receita prevista (valor cheio)'
    }, opsPpu, {""")
rep("""      items: chemItems,
      sel: chemSel
    }, opsChem)), React.createElement(ResPicker, _extends({""", """      items: chemItems,
      sel: chemSel,
      valor: engVal27Cogs,
      valorLabel: 'COGS unit. US$',
      totalLabel: 'COGS total US$',
      somaLabel: 'COGS das químicas (valor cheio)'
    }, opsChem)), React.createElement(ResPicker, _extends({""")
rep("""      items: casItems,
      sel: casSel
    }, opsCas)), React.createElement(ResPicker, _extends({""", """      items: casItems,
      sel: casSel,
      valor: engVal27Cogs,
      valorLabel: 'COGS unit. US$',
      totalLabel: 'COGS total US$',
      somaLabel: 'COGS do casing (valor cheio)'
    }, opsCas)), React.createElement(ResPicker, _extends({""")

# e28 (Hugo, 30/11/2026): título da operação, operação cancelada (sombra no Gantt/calendário/lista, janela travada),
# botões da janela (Divergências, Cancelar/Reativar), químicas do banco de dados do app. Código em eng_e28.js.
# 1. "Título da operação": 1ª linha da seção 1 (linha inteira), guardado em titulo
rep(r"""    }, "1"), "Identifica\xE7\xE3o"), !tplMode && React.createElement("div", {
      className: "g3"
    }, React.createElement("div", {
      className: "fld"
    }, React.createElement("label", {
      className: "lbl"
    }, 'Sonda (opcional)'),""", r"""    }, "1"), "Identifica\xE7\xE3o"), !tplMode && React.createElement("div", {
      className: "fld eng-titulo-fld"
    }, React.createElement("label", {
      className: "lbl"
    }, "T\xEDtulo da opera\xE7\xE3o"), React.createElement("input", {
      className: "ipt eng-titulo",
      maxLength: 120,
      value: d.titulo || '',
      onChange: e => set('titulo', e.target.value),
      placeholder: "Nome livre da opera\xE7\xE3o — \xE9 o que aparece no Gantt, no calend\xE1rio e na lista (ex.: Abandono do 7-ABL-40 — 2\xAA fase)"
    })), !tplMode && React.createElement("div", {
      className: "g3"
    }, React.createElement("div", {
      className: "fld"
    }, React.createElement("label", {
      className: "lbl"
    }, 'Sonda (opcional)'),""")
rep("""      wbs: String(draft.wbs || '').trim(),
      anchor: draft.anchor === 'fixed' ? 'fixed' : 'chain',""", """      wbs: String(draft.wbs || '').trim(),
      titulo: String(draft.titulo || '').trim(),
      anchor: draft.anchor === 'fixed' ? 'fixed' : 'chain',""")
# topo da janela: o título
rep("""    }, tplMode ? d.__tpl.name || 'Configuração reutilizável' : React.createElement(React.Fragment, null, d.well || 'Poço a definir', ' · ', d.tipoOp))),""",
    """    }, tplMode ? d.__tpl.name || 'Configuração reutilizável' : React.createElement(React.Fragment, null, engTitOp(d) ? engTitOp(d) + ' · ' : '', d.well || 'Poço a definir', ' · ', d.tipoOp))),""")
# duplicar a operação: não leva conclusão, rascunho nem cancelamento
rep("""      id: '',
      well: '',
      status: PJ_STATUS.PLAN,
      mobId: null,""", """      id: '',
      well: '',
      status: PJ_STATUS.PLAN,
      ppuCons: undefined,
      concluida: undefined,
      concRasc: undefined,
      cancelada: undefined,
      mobId: null,""")
# 2. cancelada: janela travada (fieldset desabilitado) e faixa no topo
rep("""    var travado = !tplMode && (fase === 'assumida' || fase === 'finalizada' || comLifecycle);""",
    """    var travado = !tplMode && (fase === 'assumida' || fase === 'finalizada' || comLifecycle || !!d.id && engCancelada(d)); // e28: cancelada""")
rep("""      var st = d.status || PJ_STATUS.PLAN;
      if (st === PJ_STATUS.PLAN && !mob) return null;""", """      var st = d.status || PJ_STATUS.PLAN;
      if ((st === PJ_STATUS.PLAN || st === PJ_STATUS.CANC) && !mob) return null; // e28: a cancelada tem a faixa própria""")
rep("""      className: "eng-mb"
    }, hoEmailBanner(hoAtual), engConsBanner(d), """, """      className: "eng-mb"
    }, hoEmailBanner(hoAtual), engConsBanner(d), engE28Banner(d), React.createElement("fieldset", {
      className: "eng-mb-fs",
      disabled: !tplMode && !!d.id && engCancelada(d)
    }, """)
rep(r"""    }, "\u25A4 Opera\xE7\xE3o completa"))), !tplMode && engResumoOp(d), React.createElement("div", {
      className: "eng-mf"
    }""", r"""    }, "\u25A4 Opera\xE7\xE3o completa")))), !tplMode && !engCancelada(d) && engResumoOp(d), React.createElement("div", {
      className: "eng-mf"
    }""")
rep("""    }, "\\u03A3 Consumo PPU"), !tplMode && d.id && engConcBotoes(d, travado, savePlanned),""", """    }, "\\u03A3 Consumo PPU"), !tplMode && d.id && engE28Botoes(d, travado, savePlanned),""")
rep("""    }, "Duplicar"), !tplMode && d.id && React.createElement("button", {
      className: "btn-o",
      title: "Tudo o que aconteceu com esta opera\\xE7\\xE3o",
      onClick: () => setLogView(d.id)
    }, "\\u2630 Log"), !tplMode && d.id && React.createElement("button", {
      className: "btn-o ec-btn-cons",""", """    }, "Duplicar"), !tplMode && d.id && React.createElement("button", {
      className: "btn-o",
      title: "Tudo o que aconteceu com esta opera\\xE7\\xE3o",
      onClick: () => setLogView(d.id)
    }, "\\u2630 Log"), !tplMode && d.id && !engCancelada(d) && React.createElement("button", {
      className: "btn-o ec-btn-cons",""")
rep("  var pjTravadaEng = useCallback(j => !!j && ['coordenacao', 'mobilizacao', 'liberada', 'assumida', 'finalizada'].includes(pjFase(j)), [pjFase]);",
    "  var pjTravadaEng = useCallback(j => !!j && (j.status === PJ_STATUS.CANC || ['coordenacao', 'mobilizacao', 'liberada', 'assumida', 'finalizada'].includes(pjFase(j))), [pjFase]); // e28: a cancelada também não se arrasta")
# 3. Gantt, calendário, lista e janela do dia: as canceladas aparecem (apagadas, como sombra) e o nome é o título
rep("""  var renderPlanGantt = () => {
    var jobs = planFiltered.filter(j => j.status !== PJ_STATUS.CANC);""", """  var renderPlanGantt = () => {
    var jobs = planFiltered.slice(); // e28: as canceladas aparecem apagadas (eng-canc)""")
rep("""        className: 'gp' + (arr ? ' gp-arr' : ''),
        title: `${j.tipoOp} · ${j.well || '—'} · ${fmtD(j.date)}""", """        className: 'gp' + (arr ? ' gp-arr' : '') + (engCancelada(j) ? ' eng-canc' : ''),
        title: `${engCancelada(j) ? 'CANCELADA · ' : ''}${engTitOp(j) ? engTitOp(j) + ' · ' : ''}${j.tipoOp} · ${j.well || '—'} · ${fmtD(j.date)}""")
rep("""          className: 'gp' + (arr ? ' gp-arr' : ''),
          title: `${j.well || '—'} · ${j.tipoOp} · ${fmtD(j.date)} → ${fmtD(pjEnd(j))}""", """          className: 'gp' + (arr ? ' gp-arr' : '') + (engCancelada(j) ? ' eng-canc' : ''),
          title: `${engCancelada(j) ? 'CANCELADA · ' : ''}${engTitOp(j) ? engTitOp(j) + ' · ' : ''}${j.well || '—'} · ${j.tipoOp} · ${fmtD(j.date)} → ${fmtD(pjEnd(j))}""")
rep("""      }, arr ? arrLbl(bs, be) : (j.well || j.tipoOp) + (j.contingencia ? ` · risco ${j.riscoRec || 0}%` : '')),""",
    """      }, arr ? arrLbl(bs, be) : engNomeOp(j) + (j.contingencia ? ` · risco ${j.riscoRec || 0}%` : '')),""")
rep("""        }, arr ? arrLbl(bs2, be2) : (j.well || j.tipoOp) + (j.contingencia ? ` · risco ${j.riscoRec || 0}%` : '')),""",
    """        }, arr ? arrLbl(bs2, be2) : engNomeOp(j) + (j.contingencia ? ` · risco ${j.riscoRec || 0}%` : '')),""")
rep("""      }, j.well || '—', " \\xB7 ", tipoTxt(j)), engRcLinha(j)) : React.createElement(React.Fragment, null, React.createElement("div", {""",
    """      }, engTitOp(j) ? engTitOp(j) + ' · ' : '', j.well || '—', " \\xB7 ", tipoTxt(j)), engRcLinha(j)) : React.createElement(React.Fragment, null, React.createElement("div", {""")
rep("""      }, tipoTxt(j)), React.createElement("div", {
        style: {
          fontSize: 10,
          color: 'var(--ink-3)',
          fontFamily: 'var(--fm)'
        }
      }, j.well || '—'), engRcLinha(j))),""", """      }, engTitOp(j) || tipoTxt(j)), React.createElement("div", {
        style: {
          fontSize: 10,
          color: 'var(--ink-3)',
          fontFamily: 'var(--fm)'
        }
      }, engTitOp(j) ? (j.well || '—') + ' · ' + tipoTxt(j) : j.well || '—'), engRcLinha(j))),""")
rep("""    planFiltered.filter(j => j.status !== PJ_STATUS.CANC).forEach(j => {
      pjDays(j).forEach(d => {
        if (dMonthKey(d) === planMonth) {""", """    planFiltered.forEach(j => { // e28: as canceladas aparecem apagadas
      pjDays(j).forEach(d => {
        if (dMonthKey(d) === planMonth) {""")
rep("""        onClick: () => setPlanDraft({
          ...j
        }),
        title: `${j.tipoOp} · ${j.well || '—'}` + (mj ? ' — ▤ abre a operação completa' : '') + engRcTit(j),""", """        onClick: () => setPlanDraft({
          ...j
        }),
        className: engCancelada(j) ? 'eng-canc eng-cal-op' : 'eng-cal-op',
        title: (engCancelada(j) ? 'CANCELADA · ' : '') + (engTitOp(j) ? engTitOp(j) + ' · ' : '') + `${j.tipoOp} · ${j.well || '—'}` + (mj ? ' — ▤ abre a operação completa' : '') + engRcTit(j),""")
rep("""      }, (rigById[j.rigId] || {}).name || '', " \\xB7 ", j.well || j.tipoOp, engCalTipo(j), engRcCal(j)),""",
    """      }, (rigById[j.rigId] || {}).name || '', " \\xB7 ", engNomeOp(j), engCalTipo(j), engRcCal(j)),""")
rep("""    var list = planFiltered.filter(j => j.status !== PJ_STATUS.CANC && (listaTodas || j.date >= dAdd(hoje, -3) && j.date <= lim));""",
    """    var list = planFiltered.filter(j => listaTodas || j.date >= dAdd(hoje, -3) && j.date <= lim); // e28: as canceladas aparecem apagadas""")
rep("""      return React.createElement("tr", {
        key: j.id
      }, React.createElement("td", {
        style: {
          whiteSpace: 'nowrap'
        }
      }, React.createElement("input", {
        type: "date",""", """      return React.createElement("tr", {
        key: j.id,
        className: engCancelada(j) ? 'eng-canc' : undefined
      }, React.createElement("td", {
        style: {
          whiteSpace: 'nowrap'
        }
      }, React.createElement("input", {
        type: "date",""")
rep("""      }, j.well || '—'), React.createElement("td", null, j.tipoOp, j.casing ? ` (${j.casing})` : ''), React.createElement("td", null, j.durationDays || durOfTipo(j.tipoOp), "d"),""",
    """      }, j.well || '—'), React.createElement("td", null, engTitOp(j) && React.createElement("b", {
        className: "eng-tit-l"
      }, engTitOp(j)), j.tipoOp, j.casing ? ` (${j.casing})` : ''), React.createElement("td", null, j.durationDays || durOfTipo(j.tipoOp), "d"),""")
# 4. químicas para escolher na janela da operação: o banco de químicas do app (Banco de Dados → Químicas)
rep("""    var chemItems = chemCatalog.map(c => ({""", """    var chemItems = engCatQuim().map(c => ({""")
rep("""      disabled: travado,
      hint: "Cat\\xE1logo do Banco de Dados \\u2192 Qu\\xEDmicas",""", """      disabled: travado,
      hint: "Banco de Dados \\u2192 Qu\\xEDmicas (busque pelo SAP ou pelo nome)",""")
# as outras listas de químicas (demanda adicional, handover…) também saem do banco de químicas do app
rep("""    if (cat === 'quimico') return chemCatalog;""", """    if (cat === 'quimico') return engCatQuim(); // e28: o banco de químicas do app""")
rep("renderEngConc(), renderEngDup(), renderEngExpSel(),", "renderEngConc(), renderEngDup(), renderEngDiv(), renderEngExpSel(),")
# lista: a cancelada não tem "Σ Consumo"
rep("""      }, "Duplicar"), React.createElement("button", {
        className: "btn-o ec-btn-cons",
        style: {
          fontSize: 10
        },""", """      }, "Duplicar"), !engCancelada(j) && React.createElement("button", {
        className: "btn-o ec-btn-cons",
        style: {
          fontSize: 10
        },""")
# legenda do Gantt: a cancelada (sombra)
rep(r"""    }), "Data prevista originalmente"), React.createElement("span", null, React.createElement("i", {""", r"""    }), "Data prevista originalmente"), React.createElement("span", null, React.createElement("i", {
      className: "eng-lgd-canc"
    }), "Cancelada"), React.createElement("span", null, React.createElement("i", {""")

# e29 e seguintes: os blocos ficam em patch_eNN.py (o build_incremental.py usa os mesmos, sem o arquivo-base)
sys.path.insert(0, AQUI)
import patch_e29  # noqa: E402
patch_e29.aplicar(rep)
import patch_e30  # noqa: E402
patch_e30.aplicar(rep)
import patch_e31  # noqa: E402
patch_e31.aplicar(rep)
import patch_e32  # noqa: E402
patch_e32.aplicar(rep)
import patch_e33  # noqa: E402
patch_e33.aplicar(rep)
import patch_e34  # noqa: E402
patch_e34.aplicar(rep)
import patch_e35  # noqa: E402
patch_e35.aplicar(rep)
import patch_e36  # noqa: E402
patch_e36.aplicar(rep)

# e12: filtro e ordem em todas as tabelas (script avulso, fora do React), no fim do <body>
tf = open(os.path.join(AQUI, 'eng_tabelas.js'), encoding='utf-8').read()
assert '</script' not in tf.lower()
i = s.rfind('</body>')
assert i > 0 and s[i:].strip() == '</body>\n</html>'.strip() or s[i:].replace('\n', '').strip() == '</body></html>', repr(s[i:i + 40])
s = s[:i] + '<script>\n' + tf + '</script>\n' + s[i:]
# e19: as janelas mudam de tamanho puxando qualquer borda ou canto (script avulso); o Gerencial tem uma cópia igual
rz = open(os.path.join(AQUI, 'eng_redim.js'), encoding='utf-8').read()
assert '</script' not in rz.lower()
_g = open(os.path.join(AQUI, '..', 'gerencial', 'gerencial.html'), encoding='utf-8').read()
_gi = _g.find('*/\n', _g.find('/* EARL_REDIM_INICIO')) + 3
assert _g.find('/* EARL_REDIM_INICIO') > 0 and _g[_gi:_g.find('/* EARL_REDIM_FIM */')] == rz, 'a cópia do eng_redim.js no gerencial.html está diferente'
i = s.rfind('</body>')
s = s[:i] + '<script>\n' + rz + '</script>\n' + s[i:]

open(OUT, 'w', encoding='utf-8').write(s)
print('ok →', OUT, '(%.1f MB)' % (len(s.encode('utf-8')) / 1e6))
