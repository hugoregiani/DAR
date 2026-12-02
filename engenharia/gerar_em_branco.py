#!/usr/bin/env python3
"""Gera o EARL Forecast "em branco": o mesmo app do EARL_Engenharia.html, mas que abre SEM NENHUM CONTRATO
(pedido do Hugo, 02/12/2026: "Me mande a última versão do app sem nenhum contrato carregado").

O arquivo padrão traz os 16 contratos da semente do EARL (CONTRATOS_SEED), que a migração recria a cada abertura. Aqui:
- na primeira abertura (sem dados guardados), os contratos da semente vão para db.ctApagados — a mesma lista usada
  quando a pessoa apaga um contrato (e15), que impede a migração de recriá-los; o arquivo fica em branco;
- o armazenamento tem prefixo próprio ('earlengbranco:'), para o arquivo abrir em branco mesmo num navegador que já
  tem os dados de outro arquivo do EARL Forecast, e para não mexer nesses dados.
Importar um contrato (⬆ Importar dados) tira o id dele da lista de apagados (eng_app.js), então ele entra normalmente.

Uso: python3 gerar_em_branco.py EARL_Engenharia.html EARL_Forecast_Vnn_em_branco.html
"""
import sys

src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()


def rep(a, b):
    global s
    c = s.count(a)
    if c != 1:
        raise SystemExit('ERRO: esperava 1 ocorrência, achei %d: %r' % (c, a[:100]))
    s = s.replace(a, b)


rep("var P='earleng:';", "var P='earlengbranco:';")
rep("var loadDB = () => {\n", """/* arquivo em branco (gerar_em_branco.py): na primeira abertura, os contratos da semente vão para ctApagados (a migração
   não os recria) e saem as operações, os templates e as contagens ligados a eles */
var engSemContratosSeed = d => {
  try {
    var em = new Date().toISOString();
    var ap = Array.isArray(d.ctApagados) ? d.ctApagados.slice() : [];
    var ids = new Set();
    (d.contratos || []).forEach(c => {
      if (!c || !c.id) return;
      ids.add(c.id);
      if (!ap.some(x => x && x.id === c.id)) ap.push({
        id: c.id,
        numero: c.numero || '',
        nome: c.name || '',
        em,
        operacoes: 0,
        arquivado: true
      });
    });
    d.ctApagados = ap;
    d.contratos = [];
    d.plannedJobs = [];
    d.handovers = [];
    d.opTemplates = (d.opTemplates || []).filter(t => !t || !t.contratoId || !ids.has(t.contratoId));
    d.invSondas = (d.invSondas || []).filter(v => !v || !v.ctId || !ids.has(v.ctId));
    if (d.gerCfg) d.gerCfg = {
      ...d.gerCfg,
      contratos: []
    };
  } catch (e) {}
  return d;
};
var loadDB = () => {
""")
rep("  return engQuimMig(migrateDB(JSON.parse(JSON.stringify(SEED_DB))));",
    "  return engQuimMig(engSemContratosSeed(migrateDB(JSON.parse(JSON.stringify(SEED_DB)))));")
open(out, 'w', encoding='utf-8').write(s)
print('ok →', out, '(%.1f MB)' % (len(s.encode('utf-8')) / 1e6))
