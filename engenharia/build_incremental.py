#!/usr/bin/env python3
"""Monta o EARL_Engenharia.html (EARL Forecast) a partir de uma versão JÁ MONTADA, sem o arquivo-base do EARL.

Por que existe (03/12/2026): o patch_engenharia.py monta o app a partir do arquivo-base do EARL
(EARL_HAL_CMT_115_SIMULACAO.html), que não estava mais disponível nesta sessão. Este script parte do
EARL_Engenharia.html de uma revisão do git (a "base montada") e troca só o que é nosso:
  - cada módulo eng_*.js (o texto da revisão base é trocado pelo atual; módulos novos entram depois do último);
  - o eng.css, o eng_tabelas.js e o eng_redim.js (inseridos como texto pelo patch);
  - o Gerencial embutido (ENG_GER_HTML), montado de novo a partir do gerencial/gerencial.html atual;
  - os blocos novos de patch do código do EARL (patch_e29.py e seguintes, a mesma função aplicar() que o
    patch_engenharia.py chama), aplicados por cima.
O resultado é o mesmo que o patch_engenharia.py daria com a base. Quando a base voltar, o patch_engenharia.py
continua valendo (ele também chama os patch_eNN.py).

Uso: python3 build_incremental.py <revisão base, ex. 703a8dd> <saída.html>
"""
import json
import os
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
REV, OUT = sys.argv[1], sys.argv[2]


def git(caminho):
    """Arquivo do repositório na revisão base (None se não existia)."""
    try:
        return subprocess.run(['git', 'show', REV + ':' + caminho], cwd=RAIZ, check=True, capture_output=True).stdout.decode('utf-8')
    except subprocess.CalledProcessError:
        return None


def atual(nome):
    return open(os.path.join(AQUI, nome), encoding='utf-8').read()


s = git('engenharia/EARL_Engenharia.html')
assert s, 'não achei engenharia/EARL_Engenharia.html na revisão ' + REV


def trocar(velho, novo, rotulo):
    global s
    c = s.count(velho)
    if c != 1:
        raise SystemExit('ERRO (%s): esperava 1 ocorrência do texto antigo, achei %d' % (rotulo, c))
    s = s.replace(velho, novo)


def rep(old, new, n=1):
    global s
    c = s.count(old)
    if c != n:
        raise SystemExit('ERRO: esperava %d ocorrência(s), achei %d: %r' % (n, c, old[:120]))
    s = s.replace(old, new)


# 1. módulos do app (na ordem do patch_engenharia.py); os novos entram depois do último que já existia
MODULOS = ['eng_app.js', 'eng_contratos.js', 'eng_quimicos.js', 'eng_inventario.js', 'eng_cambio.js', 'eng_logo.js', 'eng_e17.js',
           'eng_e19.js', 'eng_e22.js', 'eng_e23.js', 'eng_e25.js', 'eng_e27.js', 'eng_e28.js', 'eng_e29.js', 'eng_e30.js', 'eng_e32.js', 'eng_e33.js', 'eng_e35.js', 'eng_e36.js']
ultimo = None
for m in MODULOS:
    velho, novo = git('engenharia/' + m), atual(m)
    if velho is None:
        assert ultimo is not None
        trocar(ultimo, ultimo + '\n' + novo, m + ' (novo)')
        ultimo = ultimo + '\n' + novo
        continue
    if velho != novo:
        trocar(velho, novo, m)
    ultimo = novo

# 2. CSS e scripts avulsos (inseridos como texto)
for m in ['eng.css', 'eng_tabelas.js', 'eng_redim.js']:
    velho, novo = git('engenharia/' + m), atual(m)
    if velho != novo:
        trocar(velho, novo, m)


# 3. Gerencial embutido: o mesmo tratamento do patch_engenharia.py
def ger_lit(ger):
    for _m, _v in [('/*__LIB_XLSX__*/', ''), ('/*__LIB_JSZIP__*/', ''), ('__LOGO_HAL__', 'data:,'), ('__LOGO_EARL__', 'data:,')]:
        assert ger.count(_m) == 1, _m
        ger = ger.replace(_m, _v)
    assert ger.count('<body>\n') == 1
    ger = ger.replace('<body>\n', '<body>\n<script type="application/json" id="earlger-embutido">{"app":"engenharia"}</script>\n')
    return json.dumps(ger, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--')


gv, gn = git('gerencial/gerencial.html'), open(os.path.join(RAIZ, 'gerencial', 'gerencial.html'), encoding='utf-8').read()
if gv != gn:
    trocar('var ENG_GER_HTML = ' + ger_lit(gv) + ';', 'var ENG_GER_HTML = ' + ger_lit(gn) + ';', 'gerencial.html')

# 4. blocos novos de patch do código do EARL (os mesmos que o patch_engenharia.py aplica)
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

open(OUT, 'w', encoding='utf-8').write(s)
print('ok →', OUT, '(%.1f MB)' % (len(s.encode('utf-8')) / 1e6))
