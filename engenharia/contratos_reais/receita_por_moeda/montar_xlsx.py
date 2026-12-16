# Receita por contrato e mês separada pela moeda da cobrança (08/12/2026, pedido do Hugo) — passo 2 de 2.
# Monta a planilha Excel a partir do dados.json do extrair.js: aba "Receita por mês" (cada contrato com a linha
# da cobrança em US$, a da cobrança em R$ convertida em US$, o ajuste AJ+/AJ− quando há, e o total; totais por
# grupo e geral), "Resumo mensal" (com o gráfico), "Operações" (base, com filtro), "Câmbio" (editável) e "Notas".
# Uso: python3 -I montar_xlsx.py <dados.json> <saída.xlsx> <mapa.json>   (o mapa serve para conferir as células)
# Depois: recalcular as fórmulas (skill xlsx: scripts/recalc.py) e conferir com o app (ver o README da pasta).
import json, sys, datetime as dt
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.chart import BarChart, Reference

src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src))
cts = {c['id']: c for c in d['contratos']}
_soma = {}
for o in d['ops']: _soma[o['ct']] = max(_soma.get(o['ct'], 0), abs(o['aj']))
for o in d['ops']:
    if _soma[o['ct']] < 0.5 and o['aj']: o['usd'] += o['aj']; o['aj'] = 0
nome2ct = {c['nome']: c for c in d['contratos']}
grupos = [(g['grupo'], g['contratos']) for g in d['grupos']]
ordem_g = ['Direct Sales', 'Contratos SPOT', 'Serviços', 'Drilling Contractors']
grupos.sort(key=lambda g: ordem_g.index(g[0]) if g[0] in ordem_g else 99)
grupo_de = {n: g for g, ns in grupos for n in ns}
def _quando(s):
    try:
        x = dt.datetime.fromisoformat(s.replace('Z', '+00:00')).astimezone(dt.timezone(dt.timedelta(hours=-3)))
        return x.strftime('%d/%m/%Y %Hh%M')
    except Exception: return s or '?'
EXPORT = ', '.join(sorted({_quando(g.get('geradoEm', '')) for g in d['grupos']}))
NOMES_G = ', '.join(g or '(sem grupo)' for g, _ in grupos)

# meses: do primeiro ao último com operação, sem buracos
meses_ops = sorted({o['data'][:7] for o in d['ops']})
def m2d(s): return dt.date(int(s[:4]), int(s[5:7]), 1)
ini, fim = m2d(meses_ops[0]), m2d(meses_ops[-1])
meses = []
x = ini
while x <= fim:
    meses.append(x); x = dt.date(x.year + (x.month == 12), x.month % 12 + 1, 1)

tab = {(c['ano'], c['mes']): c['valor'] for c in d['cambio']}
_mn = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
CB_INI, CB_FIM = ['%s/%02d' % (_mn[k[1] - 1], k[0] % 100) for k in (min(tab), max(tab))]
def taxa(m):
    k = (m.year, m.month)
    if k in tab: return tab[k], 'Câmbio do arquivo'
    ant = [t for t in tab if t < k]
    if ant: t = max(ant); return tab[t], 'Sem câmbio no arquivo para o mês: vale o do último mês com câmbio (%02d/%d)' % (t[1], t[0])
    t = min(tab); return tab[t], 'Sem câmbio no arquivo para o mês: vale o do primeiro mês com câmbio (%02d/%d)' % (t[1], t[0])

AR = 'Arial'
F = lambda **k: Font(name=AR, size=k.pop('size', 10), **k)
BLUE = '0000FF'
HDR = PatternFill('solid', fgColor='3A3A3A')
GRP = PatternFill('solid', fgColor='D9D9D9')
TOT = PatternFill('solid', fgColor='F2F2F2')
GTOT = PatternFill('solid', fgColor='FCE4E4')
thin = Side(style='thin', color='BFBFBF')
B_TOP = Border(top=thin)
NUM = '#,##0;(#,##0);"-"'
PCT = '0.0%;(0.0%);"-"'
MES = 'mmm/yy'

wb = Workbook()
ws = wb.active; ws.title = 'Receita por mês'
wo = wb.create_sheet('Operações')
wr = wb.create_sheet('Resumo mensal')
wc = wb.create_sheet('Câmbio')
wn = wb.create_sheet('Notas')

# ---------------- Câmbio ----------------
wc['A1'] = 'Câmbio usado para converter as cobranças em R$ para US$'; wc['A1'].font = F(bold=True, size=12)
wc['A2'] = 'R$ por US$, por mês. É o câmbio dos arquivos exportados (o mesmo nos 4). Pode trocar os números em azul: a linha "Cobrança em R$" e os totais mudam junto.'
wc['A2'].font = F(italic=True, color='595959')
for j, h in enumerate(['Mês', 'Câmbio (R$ por US$)', 'Origem'], 1):
    c = wc.cell(4, j, h); c.font = F(bold=True, color='FFFFFF'); c.fill = HDR; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
C0 = 5
for i, m in enumerate(meses):
    r = C0 + i; v, org = taxa(m)
    wc.cell(r, 1, m).number_format = MES
    c = wc.cell(r, 2, v); c.number_format = '0.0000'; c.font = F(color=BLUE)
    wc.cell(r, 3, org)
    for j in (1, 3): wc.cell(r, j).font = F()
C1 = C0 + len(meses) - 1
wc.column_dimensions['A'].width = 12; wc.column_dimensions['B'].width = 14; wc.column_dimensions['C'].width = 80
wc.freeze_panes = 'A5'
CB_M = "'Câmbio'!$A$%d:$A$%d" % (C0, C1); CB_V = "'Câmbio'!$B$%d:$B$%d" % (C0, C1)

# ---------------- Operações (base) ----------------
cols = ['Grupo', 'Cliente', 'Contrato', 'Nº do contrato', 'Operação', 'Sonda', 'Poço', 'Data', 'Mês', 'Situação',
        'Risco da operação', 'Valor cobrado em R$ (R$)', 'Câmbio (R$ por US$)', 'Cobrança em US$ (US$)',
        'Cobrança em R$ convertida (US$)', 'Ajuste para o valor da planilha (US$)', 'Receita total (US$)']
wo['A1'] = 'Operações: receita esperada de cada operação, separada pela moeda da cobrança'; wo['A1'].font = F(bold=True, size=12)
wo['A2'] = 'Números em azul vêm do EARL Forecast (já com o risco). Colunas M, O e Q são fórmulas: R$ ÷ câmbio do mês (aba Câmbio).'
wo['A2'].font = F(italic=True, color='595959')
H0 = 4
for j, h in enumerate(cols, 1):
    c = wo.cell(H0, j, h); c.font = F(bold=True, color='FFFFFF'); c.fill = HDR; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
wo.row_dimensions[H0].height = 42
ordc = {n: (ordem_g.index(g) if g in ordem_g else 99, i) for g, ns in grupos for i, n in enumerate(ns)}
ops = sorted(d['ops'], key=lambda o: (ordc[cts[o['ct']]['nome']], o['data'], o['id']))
O0 = H0 + 1
chk = {}
for i, o in enumerate(ops):
    r = O0 + i; c = cts[o['ct']]; m = m2d(o['data'][:7])
    sit = 'Realizada (consumo lançado)' if o['tipo'] == 'real' else 'Prevista'
    if o['concluida']: sit = 'Concluída'
    vals = [grupo_de[c['nome']], c['cliente'], c['nome'], c['numero'] or '', o['titulo'] or o['tipoOp'] or '', o['sonda'] or '', o['poco'] or '',
            dt.date.fromisoformat(o['data'][:10]), m, sit, (o['risco'] or 0) / 100]
    for j, v in enumerate(vals, 1): wo.cell(r, j, v).font = F()
    wo.cell(r, 8).number_format = 'dd/mm/yyyy'; wo.cell(r, 9).number_format = MES; wo.cell(r, 11).number_format = '0%'
    brl = round(o['brlOrig'], 2) if abs(o['brlOrig']) > 0.004 else 0
    wo.cell(r, 12, brl); wo.cell(r, 14, round(o['usd'], 2) if abs(o['usd']) > 0.004 else 0); wo.cell(r, 16, round(o['aj'], 2) if abs(o['aj']) > 0.004 else 0)
    for j in (12, 14, 16): wo.cell(r, j).font = F(color=BLUE); wo.cell(r, j).number_format = NUM
    wo.cell(r, 13, '=IF(L%d=0,"",INDEX(%s,MATCH(I%d,%s,0)))' % (r, CB_V, r, CB_M)).number_format = '0.0000'
    wo.cell(r, 15, '=IF(L%d=0,0,L%d/M%d)' % (r, r, r)).number_format = NUM
    wo.cell(r, 17, '=N%d+O%d+P%d' % (r, r, r)).number_format = NUM
    for j in (13, 15, 17): wo.cell(r, j).font = F()
    k = (c['nome'], m); t = chk.setdefault(k, [0, 0, 0]); t[0] += o['usd']; t[1] += o['brl']; t[2] += o['aj']
O1 = O0 + len(ops) - 1
rt = O1 + 1
wo.cell(rt, 1, 'Total').font = F(bold=True)
for j in (12, 14, 15, 16, 17):
    c = wo.cell(rt, j, '=SUM(%s%d:%s%d)' % (L(j), O0, L(j), O1)); c.font = F(bold=True); c.number_format = NUM; c.border = B_TOP
wo.auto_filter.ref = 'A%d:Q%d' % (H0, O1)
wo.freeze_panes = wo.cell(O0, 4)
for j, w in enumerate([18, 14, 22, 17, 30, 16, 16, 11, 9, 24, 9, 15, 11, 15, 15, 15, 15], 1): wo.column_dimensions[L(j)].width = w
rng = lambda col: "'Operações'!$%s$%d:$%s$%d" % (col, O0, col, O1)
OP_CT, OP_MES = rng('C'), rng('I')
COL_TIPO = {'usd': 'N', 'brl': 'O', 'aj': 'P'}

# ---------------- Receita por mês (principal) ----------------
M0 = 5  # 1ª coluna de mês (E)
ncol_m = len(meses)
anos = sorted({m.year for m in meses})
colAno = {a: M0 + ncol_m + i for i, a in enumerate(anos)}
colTot = M0 + ncol_m + len(anos)
ws['A1'] = 'Receita por contrato e mês: cobranças em US$ e em R$ (todos os valores em US$)'; ws['A1'].font = F(bold=True, size=13)
ws['A2'] = ('EARL Forecast, arquivos exportados em %s (%s). Receita esperada, com o risco, a mesma dos Indicadores do app.' % (EXPORT, NOMES_G))
ws['A3'] = ('"Cobrança em US$" = itens do contrato com preço em dólar. "Cobrança em R$" = itens com preço em reais, convertidos para US$ pelo câmbio do mês (aba Câmbio). '
            '"Ajuste" = itens AJ+/AJ− que acertam a receita da operação com o valor da planilha do contrato.')
for a in ('A2', 'A3'): ws[a].font = F(italic=True, color='595959')
HR = 5
heads = ['Grupo', 'Cliente', 'Contrato', 'Cobrança'] + meses + ['Total %d' % a for a in anos] + ['Total geral']
for j, h in enumerate(heads, 1):
    c = ws.cell(HR, j, h); c.font = F(bold=True, color='FFFFFF'); c.fill = HDR
    c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    if isinstance(h, dt.date): c.number_format = MES
ws.row_dimensions[HR].height = 30
LBL = {'usd': 'Cobrança em US$', 'brl': 'Cobrança em R$ (em US$)', 'aj': 'Ajuste para o valor da planilha'}

def totais_linha(r, bold=False, fill=None):
    for a in anos:
        js = [M0 + i for i, m in enumerate(meses) if m.year == a]
        c = ws.cell(r, colAno[a], '=SUM(%s%d:%s%d)' % (L(js[0]), r, L(js[-1]), r)); c.number_format = NUM; c.font = F(bold=True)
        if fill: c.fill = fill
    c = ws.cell(r, colTot, '=SUM(%s%d:%s%d)' % (L(colAno[anos[0]]), r, L(colAno[anos[-1]]), r)); c.number_format = NUM; c.font = F(bold=True)
    c.fill = fill or TOT

aj_ct = {n: any(abs(o['aj']) > 0.004 for o in d['ops'] if cts[o['ct']]['nome'] == n) for n in nome2ct}
r = HR + 1
D0 = r
gtot_rows = []
linhas_ct = {}
for g, ns in grupos:
    for j in range(1, colTot + 1): ws.cell(r, j).fill = GRP
    ws.cell(r, 1, g).font = F(bold=True, size=11)
    r += 1
    ga = r
    for n in ns:
        c = nome2ct[n]
        tipos = ['usd', 'brl'] + (['aj'] if aj_ct[n] else [])
        r1 = r
        for k, t in enumerate(tipos):
            ws.cell(r, 1, g); ws.cell(r, 2, c['cliente']); ws.cell(r, 3, n); ws.cell(r, 4, LBL[t])
            for j in range(1, 5): ws.cell(r, j).font = F(color='000000' if k == 0 else '808080') if j < 4 else F()
            for i, m in enumerate(meses):
                cc = ws.cell(r, M0 + i, '=SUMIFS(%s,%s,$C%d,%s,%s$%d)' % (rng(COL_TIPO[t]), OP_CT, r, OP_MES, L(M0 + i), HR))
                cc.number_format = NUM; cc.font = F()
            totais_linha(r)
            linhas_ct[(n, t)] = r
            r += 1
        ws.cell(r, 3, n).font = F(bold=True); ws.cell(r, 4, 'Total do contrato').font = F(bold=True)
        for j in range(1, colTot + 1): ws.cell(r, j).fill = TOT
        for i in range(ncol_m):
            cc = ws.cell(r, M0 + i, '=SUM(%s%d:%s%d)' % (L(M0 + i), r1, L(M0 + i), r - 1)); cc.number_format = NUM; cc.font = F(bold=True)
        totais_linha(r, fill=TOT)
        linhas_ct[(n, 'tot')] = r
        r += 1
    gb = r - 1
    tipos_g = ['usd', 'brl'] + (['aj'] if any(aj_ct[n] for n in ns) else [])
    g1 = r
    for t in tipos_g:
        ws.cell(r, 1, g).font = F(bold=True); ws.cell(r, 4, 'Total do grupo: ' + LBL[t].lower().replace('us$', 'US$').replace('r$', 'R$')).font = F(bold=True)
        for i in range(ncol_m):
            cl = L(M0 + i)
            cc = ws.cell(r, M0 + i, '=SUMIFS(%s%d:%s%d,$D$%d:$D$%d,"%s")' % (cl, ga, cl, gb, ga, gb, LBL[t])); cc.number_format = NUM; cc.font = F(bold=True)
        totais_linha(r)
        for j in range(1, colTot + 1): ws.cell(r, j).border = B_TOP if t == 'usd' else Border()
        r += 1
    ws.cell(r, 1, g).font = F(bold=True); ws.cell(r, 4, 'Total do grupo').font = F(bold=True)
    for j in range(1, colTot + 1): ws.cell(r, j).fill = GTOT
    for i in range(ncol_m):
        cl = L(M0 + i)
        cc = ws.cell(r, M0 + i, '=SUM(%s%d:%s%d)' % (cl, g1, cl, r - 1)); cc.number_format = NUM; cc.font = F(bold=True)
    totais_linha(r, fill=GTOT)
    gtot_rows.append(r)
    r += 2
D1 = r - 2
# total geral
ws.cell(r, 1, 'Todos os contratos').font = F(bold=True, size=11)
for j in range(1, colTot + 1): ws.cell(r, j).fill = GRP
r += 1
tg = {}
for t in ['usd', 'brl', 'aj']:
    ws.cell(r, 4, 'Total geral: ' + LBL[t].lower().replace('us$', 'US$').replace('r$', 'R$')).font = F(bold=True)
    for i in range(ncol_m):
        cl = L(M0 + i)
        cc = ws.cell(r, M0 + i, '=SUMIFS(%s%d:%s%d,$D$%d:$D$%d,"%s")' % (cl, D0, cl, D1, D0, D1, LBL[t])); cc.number_format = NUM; cc.font = F(bold=True)
    totais_linha(r)
    tg[t] = r; r += 1
ws.cell(r, 4, 'Total geral').font = F(bold=True, size=11)
for j in range(1, colTot + 1): ws.cell(r, j).fill = GTOT
for i in range(ncol_m):
    cl = L(M0 + i)
    cc = ws.cell(r, M0 + i, '=SUM(%s%d:%s%d)' % (cl, tg['usd'], cl, tg['aj'])); cc.number_format = NUM; cc.font = F(bold=True, size=11)
totais_linha(r, fill=GTOT)
tg['tot'] = r; r += 1
ws.cell(r, 4, 'Parte cobrada em R$ (% da receita)').font = F(italic=True)
for j in list(range(M0, M0 + ncol_m)) + list(colAno.values()) + [colTot]:
    cl = L(j)
    cc = ws.cell(r, j, '=IFERROR(%s%d/%s%d,0)' % (cl, tg['brl'], cl, tg['tot'])); cc.number_format = PCT; cc.font = F(italic=True)
r += 2
ws.cell(r, 1, 'Conferência: total geral desta aba menos o total da aba Operações (deve ser zero)').font = F(italic=True, color='595959')
cc = ws.cell(r, colTot, "=%s%d-'Operações'!Q%d" % (L(colTot), tg['tot'], rt)); cc.number_format = '#,##0.00;(#,##0.00);"-"'; cc.font = F(italic=True)
for j, w in enumerate([20, 15, 24, 44], 1): ws.column_dimensions[L(j)].width = w
for i in range(ncol_m): ws.column_dimensions[L(M0 + i)].width = 11
for a in anos: ws.column_dimensions[L(colAno[a])].width = 13
ws.column_dimensions[L(colTot)].width = 14
ws.freeze_panes = ws.cell(HR + 1, M0)
ws.sheet_view.zoomScale = 90
ws.page_setup.orientation = 'landscape'; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
ws.sheet_properties.pageSetUpPr.fitToPage = True
ws.print_title_rows = '%d:%d' % (HR, HR)

# ---------------- Resumo mensal ----------------
wr['A1'] = 'Resumo mensal: todos os contratos'; wr['A1'].font = F(bold=True, size=12)
wr['A2'] = 'Soma das operações (aba Operações) por mês. Valores em US$, exceto "Valor cobrado em R$".'; wr['A2'].font = F(italic=True, color='595959')
rh = ['Mês', 'Cobrança em US$', 'Cobrança em R$ (em US$)', 'Ajuste para o valor da planilha', 'Receita total (US$)', 'Parte cobrada em R$', 'Valor cobrado em R$ (R$)', 'Câmbio (R$ por US$)']
for j, h in enumerate(rh, 1):
    c = wr.cell(4, j, h); c.font = F(bold=True, color='FFFFFF'); c.fill = HDR; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
wr.row_dimensions[4].height = 32
R0 = 5
for i, m in enumerate(meses):
    rr = R0 + i
    wr.cell(rr, 1, m).number_format = MES
    for j, col in ((2, 'N'), (3, 'O'), (4, 'P'), (7, 'L')):
        wr.cell(rr, j, '=SUMIFS(%s,%s,$A%d)' % (rng(col), OP_MES, rr)).number_format = NUM
    wr.cell(rr, 5, '=SUM(B%d:D%d)' % (rr, rr)).number_format = NUM
    wr.cell(rr, 6, '=IFERROR(C%d/E%d,0)' % (rr, rr)).number_format = PCT
    wr.cell(rr, 8, '=INDEX(%s,MATCH(A%d,%s,0))' % (CB_V, rr, CB_M)).number_format = '0.0000'
    for j in range(1, 9): wr.cell(rr, j).font = F()
R1 = R0 + len(meses) - 1
rr = R1 + 1
wr.cell(rr, 1, 'Total').font = F(bold=True)
for j in (2, 3, 4, 5, 7):
    c = wr.cell(rr, j, '=SUM(%s%d:%s%d)' % (L(j), R0, L(j), R1)); c.number_format = NUM; c.font = F(bold=True); c.border = B_TOP
c = wr.cell(rr, 6, '=IFERROR(C%d/E%d,0)' % (rr, rr)); c.number_format = PCT; c.font = F(bold=True); c.border = B_TOP
# por ano
ya = 10
for j, h in enumerate(['Ano', 'Cobrança em US$', 'Cobrança em R$ (em US$)', 'Ajuste', 'Receita total (US$)', 'Parte em R$'], 0):
    c = wr.cell(4, ya + j, h); c.font = F(bold=True, color='FFFFFF'); c.fill = HDR; c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
for i, a in enumerate(anos):
    rr = R0 + i
    wr.cell(rr, ya, str(a)).font = F(bold=True)
    for j, col in ((1, 'B'), (2, 'C'), (3, 'D')):
        c = wr.cell(rr, ya + j, '=SUMIFS(%s$%d:%s$%d,$A$%d:$A$%d,">="&DATE(%d,1,1),$A$%d:$A$%d,"<"&DATE(%d,1,1))' % (col, R0, col, R1, R0, R1, a, R0, R1, a + 1))
        c.number_format = NUM; c.font = F()
    c = wr.cell(rr, ya + 4, '=SUM(%s%d:%s%d)' % (L(ya + 1), rr, L(ya + 3), rr)); c.number_format = NUM; c.font = F(bold=True)
    c = wr.cell(rr, ya + 5, '=IFERROR(%s%d/%s%d,0)' % (L(ya + 2), rr, L(ya + 4), rr)); c.number_format = PCT; c.font = F()
for j, w in enumerate([10, 15, 15, 15, 15, 11, 16, 11, 3, 8, 15, 15, 12, 15, 10], 1): wr.column_dimensions[L(j)].width = w
wr.freeze_panes = 'B5'
ch = BarChart(); ch.type = 'col'; ch.grouping = 'stacked'; ch.overlap = 100
ch.title = 'Receita por mês: cobrança em US$ × cobrança em R$ (em US$)'
ch.y_axis.title = 'US$'; ch.y_axis.numFmt = '#,##0'; ch.y_axis.majorGridlines = None
data = Reference(wr, min_col=2, max_col=3, min_row=4, max_row=R1)
ch.add_data(data, titles_from_data=True)
ch.set_categories(Reference(wr, min_col=1, min_row=R0, max_row=R1))
ch.x_axis.number_format = 'mmm/yy'
ch.series[0].graphicalProperties.solidFill = '3A3A3A'; ch.series[0].graphicalProperties.line.solidFill = '3A3A3A'
ch.series[1].graphicalProperties.solidFill = 'CC0000'; ch.series[1].graphicalProperties.line.solidFill = 'CC0000'
ch.roundedCorners = False; ch.legend.position = 'b'; ch.legend.overlay = False; ch.title.overlay = False; ch.y_axis.title.overlay = False
ch.x_axis.delete = False; ch.y_axis.delete = False
ch.height = 9; ch.width = 26
wr.add_chart(ch, 'J%d' % (R0 + len(anos) + 2))

# ---------------- Notas ----------------
notas = [
    ('Como foi feito', True),
    ('Fonte: %d arquivo(s) exportado(s) do EARL Forecast em %s (%s): %d contratos e %d operações.' % (len(d['grupos']), EXPORT, NOMES_G, len(d['contratos']), len(ops)), False),
    ('Os arquivos foram importados no próprio app (com o câmbio do arquivo) e a receita saiu do mesmo cálculo da aba Indicadores, operação por operação e item PPU por item PPU.', False),
    ('Cada item PPU tem preço em US$ ou em R$ (alguns têm os dois). A parte com preço em US$ vai para a linha "Cobrança em US$"; a parte com preço em R$ vai para "Cobrança em R$", convertida para US$ pelo câmbio do mês da operação.', False),
    ('Mês: operação realizada (com o consumo lançado) entra no mês da data do serviço; operação prevista entra no mês do último dia da operação (a conclusão prevista).', False),
    ('Risco: é a receita esperada, como nos Indicadores. Operação prevista = valor × (1 − risco da linha) × (1 − risco da operação); realizada = valor × (1 − risco da operação). Operação com risco de 100%% entra com zero (%d operações). Operações canceladas não entram.' % sum(1 for o in ops if o['f'] == 0), False),
    ('Ajuste para o valor da planilha: itens AJ+ e AJ− (US$ 1 cada) que já estão nas operações para a receita bater com a planilha do contrato. Não são cobrança em R$ nem em US$ de um serviço; por isso ficam numa linha própria (só nos contratos que têm).', False),
    ('Câmbio: o dos arquivos (R$ por US$), de %s a %s. Mês sem câmbio usa o do último mês anterior com câmbio (antes do primeiro, o do primeiro), a mesma regra do app. Na aba Câmbio dá para trocar o câmbio: a linha "Cobrança em R$" e os totais mudam junto (o app continua com o câmbio dele).' % (CB_INI, CB_FIM), False),
    ('', False),
    ('Abas', True),
    ('Receita por mês: cada contrato com uma linha para a cobrança em US$, uma para a cobrança em R$ (em US$), o ajuste (quando há) e o total; totais por grupo, total geral e a parte cobrada em R$.', False),
    ('Resumo mensal: todos os contratos somados por mês e por ano, com o valor em R$ original e o câmbio, e o gráfico US$ × R$.', False),
    ('Operações: uma linha por operação (sonda, poço, data, situação, risco), com o valor em R$ original. Tem filtro: dá para ver só realizadas, só um contrato etc.', False),
    ('Câmbio: o câmbio de cada mês.', False),
    ('', False),
    ('Cores: números em azul vêm do app (ou podem ser trocados, no caso do câmbio); números em preto são fórmulas.', False),
]
wn.column_dimensions['A'].width = 140
for i, (t, b) in enumerate(notas, 1):
    c = wn.cell(i, 1, t); c.font = F(bold=b, size=11 if b else 10); c.alignment = Alignment(wrap_text=True, vertical='top')

wb.save(out)
json.dump({'linhas': {'%s|%s' % k: v for k, v in linhas_ct.items()}, 'tg': tg, 'gtot': gtot_rows, 'M0': M0, 'meses': [m.isoformat() for m in meses],
           'chk': {'%s|%s' % (k[0], k[1].isoformat()): v for k, v in chk.items()}, 'colTot': colTot, 'O1': O1},
          open(sys.argv[3], 'w'), ensure_ascii=False)
print('ok', out, 'linhas', r, 'ops', len(ops))
