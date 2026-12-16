# Contratos reais: um EARL Forecast (antes "EARL Engenharia") pré-carregado por planilha

Pedido do Hugo (09/11/2026): "recrie um HTML para cada arquivo em anexo, como já fiz o teste da BP … os arquivos HTML
venham carregados com as informações para que eu compartilhe com outros usuários".

Cada planilha (PA, DC, CE, BW, BDII, Shell e, desde 19/11/2026, BP) vira um `EARL_Engenharia_<NOME>.html`: o mesmo `EARL_Engenharia.html`, com
o banco já montado a partir das abas **Forecast** e **Banco de dados contratos**. As planilhas e os HTML gerados têm
dados reais de contrato e **não ficam no repositório**: só os scripts.

## Como gerar

```bash
cd engenharia
node contratos_reais/gerar_html.js <pasta>/PA.xlsx PA EARL_Engenharia.html <saída>/EARL_Engenharia_PA.html <saída>/rel_PA.json
```

O nome (PA, DC…) vira o prefixo do armazenamento do navegador (`earlengpa:`), a etiqueta no canto e o sufixo da
versão (`EARL Engenharia e9 (base v115) · PA`). O relatório `.json` traz os contratos, as sondas criadas, os ajustes e
a conferência de receita/COGS de cada operação.

**Versão nova do app para quem já usa o arquivo (V02, 23/11/2026):**

- A identidade dos dados (`PLID`) é a impressão digital da **planilha**. Gerar de novo da mesma planilha mantém o que
  cada pessoa já lançou no navegador; uma planilha nova traz dados novos.
- Ao entregar uma versão nova, passe o arquivo anterior com `--compat`. O novo aceita os dados que o anterior guardou
  (e os que ele já aceitava): `PLID_COMPAT`, conferido no bootstrap e no `loadDB`.
- Exemplo: `node contratos_reais/gerar_html.js <pasta>/PA.xlsx PA EARL_Engenharia.html <saída>/EARL_Engenharia_PA.html <saída>/rel_PA.json --compat <V01>/EARL_Engenharia_PA_V01.html`.
- `--novo-id` força dados novos (o comportamento antigo).
- Antes da V02, a identidade vinha do banco gerado, que inclui a data de geração. Por isso, gerar de novo a mesma
  planilha apagava o que a pessoa tinha lançado. O `contratos_reais/e2e_atualizacao.js <pasta anteriores> <pasta novos>` confere que:
  - o lançado na versão anterior continua na nova;
  - "Reiniciar" volta à planilha;
  - um navegador novo recebe os dados da planilha.

**V04 (25/11/2026, e16):** o app passou a se chamar **EARL Forecast** (título `EARL — Forecast (PA)`).
O script continua gerando `EARL_Engenharia_<NOME>.html`; na entrega, os arquivos são renomeados para
`EARL_Forecast_<NOME>_V04.html`. Renomear não perde dados: a identidade dos dados vem da planilha (PLID) e o
prefixo do armazenamento vem do NOME (`earlengpa:`), não do nome do arquivo. Gerado com `--compat <V03>/EARL_Engenharia_<NOME>_V03.html`.
Os testes `e2e_atualizacao.js` e `e2e_importar.js` acham os arquivos pelos dois nomes (`EARL_Engenharia_…` ou
`EARL_Forecast_…`). Na página inicial, o `e2e_contratos_reais.js` abre a aba 📊 Indicadores para conferir a
receita ano a ano e a aba 📁 Contratos para percorrer os contratos.

**V06 (26/11/2026, e18):** gerados com `--compat <V05>/EARL_Forecast_<NOME>_V05.html`. O COGS do Cimento Classe G (100003685) vira US$ 7,77/sk ao abrir (o `gerar_html.js` apaga a flag `cogsCimentoGV1` depois de pôr os químicos da planilha); a conferência do gerador e o `e2e_contratos_reais.js` esperam a planilha com o cimento a 7,77.

**V07 (27/11/2026, e19):** gerados com `--compat <V06>/EARL_Forecast_<NOME>_V06.html`. Cada arquivo tem um contrato, então "⬇ Exportar dados" exporta direto (sem a janela de escolher), com o nome `EARL_FORECAST_<CONTRATO>_AAAA.MM.DD_HHhMM.json`; o `e2e_importar.js` confirma a janela se ela abrir.

**Desde a V08 (27/11/2026, pedido do Hugo), estes arquivos não são mais entregues:** a entrega é só o arquivo padrão (`EARL_Forecast_Vnn.html`) e o prompt de continuidade. Os HTML dos contratos continuam sendo gerados para os testes (`e2e_contratos_reais`, `e2e_atualizacao`, `e2e_importar`).

**V09 (27/11/2026, e22):** saiu o botão "Reiniciar" da faixa azul do arquivo (pedido do Hugo); `window.earlPlReiniciar()` continua só para os testes (`e2e_contratos_reais`, `e2e_atualizacao`). Gerados com `--compat` dos V08.

**V05 (26/11/2026, e17):** gerados com `--compat <V04>/EARL_Forecast_<NOME>_V04.html` e entregues como `EARL_Forecast_<NOME>_V05.html`.

Importar o contrato de um arquivo em outro (e15): `node contratos_reais/e2e_importar.js <pasta dos HTML> PA BDII`.
O teste exporta do arquivo A e importa no B. Confere que:
- o B fica com os contratos dele e os do A;
- a receita dos contratos do B não muda, e o câmbio diferente aparece na tela;
- com "usar o câmbio do arquivo", o contrato importado fica igual ao do A;
- importar no próprio A não duplica;
- apagar os contratos deixa o B em branco.

Teste de ponta a ponta (abre cada HTML como o usuário abre):

```bash
node contratos_reais/e2e_contratos_reais.js <pasta das planilhas> <pasta dos HTML> [PA DC …] [--telas <pasta>]
```

## Remontar um contrato a partir do .json exportado (`remontar_do_json.js`, 08/12/2026)

Pedido do Hugo (08/12/2026): "revise o arquivo, monte as operações no app e retorne o arquivo .json para que eu
substitua o contrato do P&A". Ele mandou a planilha nova (`Forecast_PA_2026-2027.xlsx`, só a aba **Forecast**,
sem o "Banco de dados contratos") e o .json do contrato exportado do app ("⬇ Exportar dados").

```bash
cd engenharia
node contratos_reais/remontar_do_json.js EARL_Engenharia.html <planilha.xlsx> <exportado.json> <saída> [--cambio-planilha] [--hoje AAAA-MM-DD]
```

- **Preços, reajustes e câmbio vêm do .json** (o contrato como está no app), não da planilha. O .json precisa ter
  um contrato só. A planilha precisa da aba Forecast por colunas (rótulos na coluna F; o layout do P&A).
- **Casamento:** cada coluna da planilha é casada com a operação do app de mesma sonda e poço (data, descrição e
  itens PPU desempatam). A casada mantém o id, o título, a VIDA, os equipamentos, o histórico (com uma linha
  "Operação atualizada pela planilha …") e o "concluída por"/consumo lançado de quem concluiu. As novas ganham id
  novo (`pl_pa_106`…). As do app que não estão mais na planilha saem. Operação cancelada no app que a planilha traz
  como concluída fica concluída (o histórico guarda o cancelamento) e vai para o relatório.
- **Câmbio (padrão: não muda o do app):** as concluídas ficam exatamente com a RECEITA FINAL (o ajuste `AJ+`/`AJ−`
  é calculado com o câmbio do app); as previstas seguem o preço do contrato e o câmbio do app (o relatório mostra,
  mês a mês, a diferença para a planilha, que é só de câmbio). Com `--cambio-planilha`, o .json leva o câmbio que a
  planilha usou em cada mês e tudo bate com a planilha, mas ao importar a pessoa marca "Usar o câmbio do arquivo"
  (muda também os outros contratos que têm preço em R$).
- **Conferência:** abre o app com os dados do .json da pessoa, importa o montado pelo "⬆ Importar dados", confere
  a receita e o COGS de cada operação pelo pacote dos Indicadores e exporta pelo "⬇ Exportar dados" (o `&` sai do
  nome do arquivo). Saída: o .json, `relatorio.json` (mudanças por operação, ajustes, previstas por mês). Sai com
  erro se alguma operação não bater ou se o app der erro.
- **Resultado com a planilha do P&A (08/12/2026):** 162 operações (88 concluídas; 103 casadas, 59 novas, 2 saíram),
  concluídas US$ 6.883.311,45 e COGS US$ 572.458,89 iguais à planilha; previstas US$ 8.846.302,17 no app × US$ 9.156.644,10
  na planilha (câmbio do app × 5,1496 da planilha); com `--cambio-planilha`, US$ 16.039.955,55 = planilha.

## Receita por contrato e mês, separada em cobrança em US$ e em R$ (`receita_por_moeda/`, 08/12/2026)

**Desde a V22 (e35) o app tem o botão "💲 Receita em US$ e R$"**, que gera a mesma planilha direto do arquivo
(`eng_e35.js`). Estes scripts continuam para quando o Hugo mandar os .json e para conferir o botão (as duas
planilhas devem dar os mesmos números).

Pedido do Hugo (08/12/2026): "monte uma planilha de Excel com as receitas por contratos por mês separadas em
cobranças em Reais e cobranças em dólares. Pode retornar todo o valor na moeda americana, mas separe em linhas
diferentes". Ele manda os .json exportados do app ("⬇ Exportar dados", um por grupo ou o "📦 Arquivo completo").

```bash
cd engenharia
node contratos_reais/receita_por_moeda/extrair.js EARL_Engenharia.html <pasta> <arquivo1.json> [arquivo2.json …]
python3 -I contratos_reais/receita_por_moeda/montar_xlsx.py <pasta>/dados.json <saída.xlsx> <pasta>/mapa.json
python3 <skill xlsx>/scripts/recalc.py <saída.xlsx> 90
```

- **extrair.js:** importa os .json no app pelo "⬆ Importar dados", **com o câmbio do arquivo**, e tira do pacote dos
  Indicadores (`engGerDados().pacote`) cada operação dos contratos dos arquivos. Para cada item PPU: parte com preço
  em US$ = qtd × preço US$; parte com preço em R$ = valor em US$ do item − a parte em US$ (= R$ ÷ câmbio do mês);
  itens `AJ+`/`AJ−` à parte. A receita é a **esperada**, igual à dos Indicadores: prevista × (1 − risco da linha) ×
  (1 − risco da operação); realizada × (1 − risco da operação); mês = data do serviço (realizada) ou último dia da
  operação (prevista; desde a e36, o `fim` do pacote; os .json de antes usam a data planejada); canceladas não entram. Confere que as partes somam a receita de cada operação.
- **montar_xlsx.py:** abas "Receita por mês" (cada contrato: "Cobrança em US$", "Cobrança em R$ (em US$)", "Ajuste
  para o valor da planilha" quando o contrato tem AJ, e o total; totais por grupo, total geral, "% cobrado em R$";
  todas as células são SUMIFS da aba Operações), "Resumo mensal" (por mês e por ano, com o gráfico US$ × R$),
  "Operações" (uma linha por operação; R$ original em azul, a conversão é fórmula pelo câmbio), "Câmbio" (editável)
  e "Notas". Ajuste de centavos (contrato sem AJ de verdade) vai para a linha em US$ (o item AJ é em US$).
- **Conferir:** depois do `recalc.py` (0 erros), compare cada célula contrato × mês com o `dados.json` (o `mapa.json`
  diz a linha de cada contrato) e o total geral com a soma da receita das operações.
- **Resultado (08/12/2026, os 4 grupos do Hugo: Direct Sales, Contratos SPOT, Serviços, Drilling Contractors):**
  30 contratos, 880 operações, jan/25 a fev/28. Total US$ 99.507.283 = cobrança em US$ 75.330.045 + cobrança em R$
  25.192.229 (25,3%) + ajustes −1.014.992. Diferença máxima célula × app: US$ 0,03. Os .json e a planilha não vão
  para o repositório (dados reais).

## Os dois formatos de planilha (`leitor_planilhas.js`)

| | por colunas (PA, BW, BDII, Shell, BP) | por linhas (CE, DC) |
|---|---|---|
| Forecast | rótulos na coluna F, uma operação por coluna (G em diante); seções de itens PPU, químicos, casing e time de embarque | uma linha por item cobrado: cliente, contrato, status, risco, item, quantidade, preço, sonda, poço, operação, data, receita/COGS e valores manuais |
| Contratos no arquivo | um | vários (coluna "Contrato") |
| Banco de dados contratos | linha "Data:" com a data de cada bloco de 6 colunas (Ano 1, Ano 2, RENECOM…); preço do bloco = Receita CMT (US$) ou US$ × Rev. Share | preço inicial (US$, Receita CMT ou R$ ÷ câmbio) e "Data reajuste / Índice / Valor reajustado" (índice acumulado) |
| Operação no EARL | cada coluna | as linhas do mesmo contrato, sonda, poço, data, situação, risco e SO |

Ao abrir, o arquivo grava os dados embutidos no navegador **comprimidos** (e13: `Z(SEED)`, ~7× menor), porque todos os
arquivos abertos do disco dividem o mesmo espaço. Os arquivos entregues ao Hugo levam a versão no nome
(`EARL_Engenharia_PA_V01.html`…).

Regras:
- **Contratos:** só os que têm operação no Forecast. Os que só estão no Banco ficam de fora e aparecem nos avisos
  (Tenaris DS no CE, Baker DS no DC — os dois têm operações no outro arquivo). Contrato que já existe no EARL é
  reaproveitado pelo número ou pelo nome (P&A, Carolina, Deepwater Aquila, DS-04, ODN-I, Takatsugu J, Tidal Action),
  mantendo o número do EARL (o app recria a semente pelo número). Os demais contratos do EARL ficam **arquivados**.
- **Preços e reajustes:** o preço inicial e cada ano/reajuste do Banco viram os reajustes do contrato no EARL, com a
  data. Item que só está no Forecast entra com o preço do Forecast (aviso no relatório). Tipo do contrato: por colunas
  = serviço; por linhas = venda direta (DS), spot (SPOT), drilling contractor ou serviço, pelo tipo de receita.
- **Receita e COGS iguais aos da planilha:** o app calcula quantidade × preço do contrato na data. Quando a RECEITA
  FINAL / COGS FINAL da planilha (antes do risco) é diferente — câmbio do mês já faturado (PA e BDII de jan a set/2026),
  item não cobrado, crédito de NPT, valor manual, reajuste previsto (BDII mai/2027), venda com COGS informado (CE) —, a
  diferença entra na operação como **ajuste**:
  - receita: itens PPU `AJ+` (US$ 1) e `AJ−` (US$ −1) do contrato, com a quantidade = valor da diferença;
  - COGS: `AJ-QUIM+`/`AJ-QUIM−` (químicos) e `AJ-CE+`/`AJ-CE−` (casing equipment) em Custos (COGS), US$ ±1.
  - Concluída: o ajuste vai no consumo lançado; prevista: no planejado. O Painel de Compras ignora os `AJ-` (SAP não
    numérico).
- **Câmbio (e10):** o item guarda a parte em **R$** e a parte em **US$** (rev. share aplicado). A receita CMT da planilha é share × (R$ ÷ câmbio + US$); a receita em US$ do app usa a tabela **💱 Câmbio** do arquivo, que vem preenchida com a cotação que a planilha usou em cada mês (a mais frequente entre as operações/linhas do mês; ex.: PA e BD II jan–ago/2026 com a cotação do mês, depois a do contrato; DC 5,01807). Assim, mudar a cotação de um mês no app muda a receita, como na planilha. Os anos do Banco por colunas valem desde o **1º dia do mês** do aniversário (a planilha usa assim: P&A Ano 4 em 10/10/2026 já vale em 01/10).
- **Datas vinculadas (e10):** todas as operações com "Vincular data à operação anterior".
- **Situação e risco:** "Concluído" = consumo lançado igual ao previsto (+ ajuste), com a data da operação; "Previsto" =
  só planejado. Risco 0–1 → "Risco da receita / COGS" 0–100%. Contingência "Sim" → contingência.
- **Sondas:** pelo nome ou pelo código Petrobras (DS-04 = DS-4/NS-54; KG2 = Dhirubhai Deepwater KG2; West Carina_24 →
  West Carina, que ganha o NS-48). Sonda que não existe é criada (NS-51, NS-57 no PA; V247 no BW). Sem sonda: vendas do
  CE, Câmbio/COPQ, Mero 4, Perenco, Tenaris DS e a "Frente" do PA; "Commander NS-40" (Drill Quip) usa a NS-40.
- **Tipo de operação:** pela descrição (LWO, HWO, PWC, Abandono, Squeeze, Top-job, Disponibilidade, Cimentação
  primária + revestimento); o resto vai para "Outros" com a descrição (até 20 letras). Descrição em inglês com o
  revestimento no começo ('36" Conductor', '22" Surface', '13 5/8" Intermed', '9 7/8" Liner', '13 5/8" Casing', no BP)
  também vira Cimentação primária com o revestimento, como no teste BP.
- **Químicos e casing:** a tabela "SAP | Químicos" vira o banco de produtos químicos e "SAP | Casing" vira o banco de
  casing equipment (e12; antes ia para Custos (COGS)), como no teste BP. Em Custos ficam só os ajustes `AJ-`. Pessoal: linhas "Função:" do time de embarque.

## Resultado (13/11/2026, planilhas novas de Shell, BD II, BW, CE e DC; PA a de 09/11; BP em 19/11)

| Arquivo | Contratos | Operações | Receita (= planilha) | COGS (= planilha) |
|---|---|---|---|---|
| PA | 1 (P&A) | 105 (83 concluídas), 15 com ajuste | US$ 7.646.930,14 | US$ 328.640,15 |
| DC | 23 | 218 (175 concluídas) | US$ 28.693.532,99 | US$ 0,00 |
| CE | 5 | 16 (14 concluídas) | US$ 959.688,51 | US$ 452.798,42 |
| BW | 1 (Maromba) | 18, sem ajuste | US$ 1.642.699,16 | US$ 437.335,88 |
| BDII | 1 (BD II) | 148 (70 concluídas), 1 com ajuste de receita | US$ 14.745.524,05 | US$ 2.952.539,98 |
| Shell | 1 (BJSA) | 12 | US$ 79.401.083,86 | US$ 159.392,61 |
| BP (19/11/2026) | 1 (BP — Macaé, reaproveitado) | 27 (8 concluídas), sem ajuste; 15 viram Cimentação primária | US$ 4.180.956,63 | US$ 882.779,22 |

## Resultado anterior (12/11/2026, com o câmbio do mês)

| Arquivo | Contratos | Operações | Receita (= planilha) | COGS (= planilha) |
|---|---|---|---|---|
| PA | 1 (P&A) | 105 (83 concluídas), 15 com ajuste | US$ 7.646.930,14 | US$ 328.640,15 |
| DC | 23 | 218 (174 concluídas), de 437 linhas | US$ 28.248.137,63 | US$ 0,00 |
| CE | 5 | 15 (14 concluídas), de 32 linhas | US$ 959.688,51 | US$ 434.571,41 |
| BW | 1 (Maromba) | 18 | US$ 1.578.360,62 | US$ 437.335,88 |
| BDII | 1 (BD II) | 148 (68 concluídas), 1 com ajuste de receita | US$ 14.951.595,10 | US$ 2.975.329,80 |
| Shell | 1 (BJSA) | 12 | US$ 79.401.083,86 | US$ 159.392,61 |
| BP (19/11/2026) | 1 (BP — Macaé, reaproveitado) | 27 (8 concluídas), sem ajuste; 15 viram Cimentação primária | US$ 4.180.956,63 | US$ 882.779,22 |
