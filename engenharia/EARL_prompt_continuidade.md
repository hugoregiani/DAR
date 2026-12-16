# EARL: prompt de continuidade

> Cole este arquivo no início de uma nova conversa com o Claude e anexe a versão mais recente do `index.html` do EARL. Para continuar a unificação, anexe também o `hub_completo (N).html` do Hugo.

> **Regra de entrega (pedido do usuário, 05/11/2026):** sempre que houver alteração em qualquer arquivo (EARL, EARL Engenharia, EARL Gerencial, testes), **enviar junto este prompt de continuidade atualizado** — com o que foi feito, o que está pendente e como continuar — e commitá-lo junto com a alteração. Antes de entregar, rodar os testes (os novos e todos os anteriores) e dizer o resultado.
>
> **O que entregar (pedido do Hugo, 27/11/2026, desde a V08):** só o arquivo padrão limpo `EARL_Forecast_Vnn.html` e este prompt (`EARL_prompt_continuidade_Vnn.md`). Não mandar um arquivo por contrato nem o PDF do passo a passo, a não ser que ele peça. Os arquivos dos contratos continuam sendo gerados para os testes.
>
> **Última atualização:** 16/12/2026 — **entrega _V23: EARL Forecast e36 + Gerencial g30** (pedido do Hugo de 16/12/2026, com vários pontos):
> - **Janelas:** toda janela abre na largura que cabe tudo (tabelas com rolagem para o lado), até a largura da tela − 24 px; o duplo clique no título volta a essa largura (`eng_redim.js` e a cópia no Gerencial).
> - **Calendário ("o forecast fica duplicando as operações quando muda a data… se eu excluo uma, ele exclui as duas… é só no calendário"):** não era cópia: a operação de vários dias aparecia inteira em cada dia. Agora é um cartão só no 1º dia (com "N d → dd/mm") e, nos outros dias, uma faixa fina "↳ sonda · poço k/n" que abre a mesma operação.
> - **Operação:** "Sales Order - Faturamento" (o campo de antes) e **"Sales Order - Consignação"** (nova; é a do handover e a da baixa de materiais). VIDA obrigatória na PWC; nos tipos "Outros", habilitada e opcional. **Diárias de pessoal:** embarque = 1º dia + dias antes; desembarque = **último dia** + dias depois; cada pessoa conta do embarque ao desembarque (10 dias, D−2 e F+2 = 14). A operação prevista conta receita e COGS no **mês do último dia** (a conclusão), também nos Indicadores, na planilha "💲 Receita em US$ e R$" e no `extrair.js`; ao concluir, a data vem com o último dia.
> - **Handover:** "💾 Salvar rascunho" em qualquer etapa ("Rascunhos salvos" na janela, "↻ Continuar"); **data do barco** (grifada em amarelo no e-mail); o embarque novo **desconta o consumo das operações da sonda com handover enviado e ainda não concluídas** (as que terminam depois da última contagem física do inventário; aparece "inventário X − Y reservado" e o aviso); **"＋ Complementar"** em cada handover enviado: materiais a mais por operação, operação nova (os materiais dela entram sozinhos), justificativa obrigatória, data do barco, e-mail "COMPLEMENTO n DE HANDOVER - …"; os materiais a mais somam na previsão da operação (caixinha, marcada).
> - **Concluir:** o botão virou **"📤 Encaminhar Baixa para OTC"** e leva a uma etapa nova (sem concluir ainda): SO de faturamento e VIDA (corrigíveis), seções **Itens PPU, Químicos, Químicos Baroid, Casing equipment** (marcar "Baroid" na química leva para a seção Baroid na hora), WBS e SO de consignação por seção, conversão e saldo SAP (livres) por item, status **OK** (verde) / **SALDO PENDENTE** (vermelho), destinatários salvos. "✓ Concluir e gerar o e-mail para OTC (.eml)" conclui e baixa o e-mail no formato pedido (assunto "Reconhecimento de Receita / Reporte de Consumo- SONDA | POÇO | TÍTULO", "Prezados,", tópicos e as 4 tabelas com as 15 colunas). Na concluída, "⬇ E-mail da baixa (OTC)" baixa de novo.
> - **Inventário:** ao concluir, o consumo sai sozinho do inventário da sonda (registro novo com a movimentação; "Ver" no histórico do cartão mostra consumido, antes e depois); reabrir estorna. Não baixa se a sonda não tem inventário ou se a última contagem física é de depois da conclusão.
> - **Como foi feito:** módulo novo `engenharia/eng_e36.js` e `patch_e36.py` (chamado pelos dois montadores); mudanças em `eng_contratos.js`, `eng_e17.js`, `eng_e28.js`, `eng_e30.js`, `eng_e33.js`, `eng_e35.js`, `eng_app.js`, `eng_inventario.js`, `eng_redim.js`, `eng.css`, `gerencial/gerencial.html` (g30) e `contratos_reais/receita_por_moeda/extrair.js`. Ver "e36" em 4-E.
> - Entrega: `EARL_Forecast_V23.html`, `EARL_Forecast_V23_em_branco.html` e `EARL_prompt_continuidade_V23.md`. Montagem: `python3 engenharia/build_incremental.py 703a8dd <saída>`.
> - Testes (todos passaram): Forecast — engenharia 63, contratos 85, quimicos 36, espaco 12, inventario 54, painel 23, e10 38, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 58, e22 37, e23 51, e25 23, e26 31, e27 29, e28 42, e29 45, e30 83, e32 45, e33 70, e34 25, e35 45, **e36 69 (novo)**, seguranca 45 (V23, em branco, Gerencial e as cópias do e23); Gerencial — gerencial 69, matriz 59, registros 65, tabelas 59, compartilhar 27. ClamAV: OK na V23, no em branco e no Gerencial. Não rodados (precisam das planilhas do Hugo): contratos reais, BP e o e23 com o arquivo de um contrato.
> - **A confirmar com o Hugo:** (1) as diárias usam o embarque/desembarque de cada pessoa; o padrão do app é **5 dias antes e 5 depois**, então uma operação de 2 dias com o padrão conta 12 dias por pessoa (antes contava 2): se o padrão tiver de ser outro, é só dizer; (2) operações que já existem não têm a SO de consignação: no próximo handover ela é pedida (a de faturamento não vai mais para o handover); (3) na etapa OTC, saldo SAP com ponto segue a regra do app ("1.000" = 1; para mil, "1000" ou "1.000,000").
> - **Pendente (continua):** as perguntas da planilha (ajuste AJ; receita com ou sem o risco), as do P&A e a da e34; a planilha do banco de químicos/casing; o título da operação nas planilhas exportadas e nos Indicadores; narração do vídeo tutorial; walkthrough (PDF e vídeos) desatualizado (agora também sem a etapa da OTC).
>
> Antes, em 08/12/2026 — **entrega _V22: EARL Forecast e35, botão "💲 Receita em US$ e R$"** (o Gerencial continua g29):
> - **Pedido do Hugo:** "Ficou muito bom, faça um botão no app para eu exportar essa planilha" (a planilha da receita por contrato e mês separada em cobrança em US$ e em R$, feita antes pelo `contratos_reais/receita_por_moeda/`, ver abaixo).
> - **Botão novo na barra de ferramentas:** "💲 Receita em US$ e R$" (depois de "⬇ Exportar planilhas"). Abre a janela com os contratos ativos (grupo dos cards, cliente, operações, receita esperada; vêm marcados os que têm operações) e "⬇ Baixar a planilha (Excel)" → `EARL_FORECAST_RECEITA_USD_BRL_AAAA.MM.DD_HHhMM.xlsx`. A planilha é a mesma que o Hugo aprovou: abas "Receita por mês" (por grupo dos cards, cada contrato com cobrança em US$, cobrança em R$ em US$, ajuste AJ+/AJ− quando tem, e o total; totais por grupo e geral; % cobrado em R$), "Operações" (base com filtro; R$ ÷ câmbio é fórmula), "Resumo mensal" (com o gráfico), "Câmbio" (o do app; editável) e "Notas". Receita esperada, igual à dos Indicadores.
> - **Como foi feito:** `engenharia/eng_e35.js` monta o .xlsx no próprio app (XML do Office + zip; compressão do navegador, `CompressionStream`, e sem ela vai sem compressão): o SheetJS do app não grava cores, negrito nem gráfico. As fórmulas vão com o valor já calculado (`fullCalcOnLoad`). `patch_e35.py` (versão e35 e a janela na lista de janelas); botão no `eng_app.js`; CSS `.eng-rx*`. Ver "e35" em 4-E.
> - **Conferido com os 4 arquivos do Hugo:** a planilha do botão é igual à entregue antes (diferença máxima de US$ 0,01, só arredondamento; total US$ 99.507.283); o LibreOffice recalcula as 8.141 fórmulas sem erro e com os mesmos valores; sai em menos de 1 segundo (163 KB).
> - Entrega: `EARL_Forecast_V22.html`, `EARL_Forecast_V22_em_branco.html` e `EARL_prompt_continuidade_V22.md`. Montagem: `python3 engenharia/build_incremental.py 703a8dd <saída>`.
> - Testes (todos passaram no fim): Forecast — engenharia 63, contratos 85, quimicos 36, espaco 12, inventario 54, painel 23, e10 38, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 58, e22 37, e23 51, e25 23, e26 31, e27 29, e28 42, e29 45, e30 83, e32 45, e33 70, e34 25, **e35 45 (novo)**, seguranca 45 (V22, em branco, Gerencial e as cópias do e23); Gerencial — gerencial 69, matriz 59, registros 65, tabelas 59, compartilhar 27. O `e2e_e33` falhou 1 vez (69/70) na rodada com 4 testes em paralelo, no "duplo clique no título: volta ao lugar" (a janela ficou 10 px abaixo; é tempo de tela com a máquina carregada), e passou 70/70 nas 3 vezes em que rodou sozinho. ClamAV: OK na V22, no em branco e na planilha. Não rodados (precisam das planilhas do Hugo): contratos reais, BP e o e23 com o arquivo de um contrato.
> - **Pendente (continua):** as perguntas da planilha (ajuste AJ numa linha à parte ou junto da linha em US$; receita com ou sem o risco), as do P&A e a da e34 (abaixo); a planilha do banco de químicos/casing; o título da operação nas planilhas exportadas e nos Indicadores; narração do vídeo tutorial; walkthrough (PDF e vídeos) desatualizado.
>
> Antes, em 08/12/2026 — **planilha Excel da receita por contrato e mês, separada em cobrança em US$ e em R$** (o app não mudou: continua a V21, e34; Gerencial g29):
> - **Pedido do Hugo:** "monte uma planilha de Excel com as receitas por contratos por mês separadas em cobranças em Reais e cobranças em dólares. Pode retornar todo o valor na moeda americana, mas separe em linhas diferentes o que é referente a dólares e o que se refere a reais. Preciso dessas informações mês a mês." Ele mandou os 4 .json exportados em 08/12/2026 10h36 (grupos Direct Sales, Contratos SPOT, Serviços e Drilling Contractors: 30 contratos, 880 operações).
> - **Ferramenta nova:** `engenharia/contratos_reais/receita_por_moeda/` — `extrair.js` (importa os .json no app com o câmbio do arquivo e separa, item PPU por item PPU, a parte com preço em US$, a parte com preço em R$ convertida pelo câmbio do mês e os ajustes AJ+/AJ−; receita **esperada**, igual à dos Indicadores) e `montar_xlsx.py` (a planilha). Comandos e regras no README da pasta `contratos_reais` e no `CLAUDE.md`.
> - **Entregue:** `EARL_Forecast_Receita_por_contrato_e_mes_USD_BRL_2026.12.08.xlsx`, com as abas "Receita por mês" (por contrato: cobrança em US$, cobrança em R$ em US$, ajuste quando há, total; totais por grupo e geral; % em R$), "Resumo mensal" (com o gráfico), "Operações" (base com filtro), "Câmbio" (editável) e "Notas". Total US$ 99.507.283 = US$ 75.330.045 em US$ + US$ 25.192.229 em R$ (25,3%) − US$ 1.014.992 de ajustes; jan/25 a fev/28. Conferida célula a célula com o app (diferença máxima US$ 0,03); `recalc.py` com 0 erros; ClamAV OK.
> - **A confirmar com o Hugo:** se quer os ajustes AJ+/AJ− (diferença para o valor da planilha do contrato; 11 contratos) numa linha à parte, como ficou, ou junto da linha em US$; se quer a receita sem o risco (hoje é a esperada, como nos Indicadores).
> - Testes: o app não mudou (os testes da V21 valem). Pendências anteriores continuam (abaixo).
>
> Antes, em 08/12/2026 — **contrato P&A remontado da planilha nova** (o app não mudou: continua a V21, e34; Gerencial g29):
> - **Pedido do Hugo:** "Preciso que revise o arquivo, monte as operações no app e retorne o arquivo .json para que eu substitua o contrato do P&A". Ele mandou a planilha `Forecast_PA_2026-2027.xlsx` (só a aba Forecast, **sem** o "Banco de dados contratos") e o .json do P&A exportado do app dele (`EARL_FORECAST_PETROBRAS_PA-MACAE-OFFSHORE_2026.12.08_09h25.json`, 105 operações).
> - **Script novo:** `engenharia/contratos_reais/remontar_do_json.js` (`node contratos_reais/remontar_do_json.js EARL_Engenharia.html <planilha.xlsx> <exportado.json> <saída> [--cambio-planilha] [--hoje AAAA-MM-DD]`). Lê a aba Forecast, casa cada coluna com a operação do app (mesma sonda e poço; a casada fica com o id, o título, a VIDA, o histórico e o "concluída por"), monta as operações numa página do app (como o `gerar_html.js`, mas com os preços, reajustes e câmbio do próprio .json), importa pelo "⬆ Importar dados" no arquivo da pessoa, confere cada operação pelos Indicadores e exporta pelo "⬇ Exportar dados". Ver o README da pasta.
> - **Câmbio:** por padrão **não muda** (no arquivo do Hugo, nov/26 = 5,4155 e dez/26 = 5,8152 foram lançados à mão por Pedro Romero; outros meses vieram das planilhas do CE e do BDII). Concluídas ficam exatamente com a RECEITA FINAL da planilha (ajuste AJ+/AJ− calculado com o câmbio do app); previstas seguem o câmbio do app. A planilha usa 5,1496 em todos os meses futuros. Com `--cambio-planilha` tudo bate com a planilha, mas ao importar é preciso marcar "Usar o câmbio do arquivo" (muda os outros contratos com preço em R$).
> - **Resultado (entregue `EARL_FORECAST_PETROBRAS_PA-MACAE-OFFSHORE_2026.12.08_12h00.json`):** 162 operações (88 concluídas, 74 previstas; 103 casadas com as do app, 59 novas; saíram 2 que não estão mais na planilha: NS-32 7-AB-80H-RJS jun/27 e NS-32 7-VD-12-RJS out/27). Concluídas: US$ 6.883.311,45 (= planilha). Previstas: US$ 8.846.302,17 no app × US$ 9.156.644,10 na planilha (−US$ 310.341,93, só câmbio). COGS US$ 572.458,89 (= planilha). 55 concluídas com ajuste (12 delas "Frente" de jan–ago/26, faturadas abaixo de quantidade × preço; V, W e AS com RECEITA FINAL 0). Mantidos: as 4 concluídas pelo Hugo no app e os 2 títulos.
> - **A confirmar com o Hugo:** (1) coluna BK (SS-81, 7-MRL-71D-RJS): ele tinha **cancelado** no app ("Contingencia não realizada.") e a planilha traz **Concluído** (28/11/2026, US$ 7.176,31) — seguimos a planilha; (2) coluna DN (SS-81, 3-MLS-126D-RJS) prevista em **01/02/2026** (provável 01/02/2027; a planilha calculou com o preço e o câmbio de fev/26); (3) BD (SS-75, 7-BFR-3HP-ESS, 10/12/2026) sem nenhum item; (4) coluna J com SO e WBS trocadas (já estava assim); (5) se quer o câmbio da planilha (gerar com `--cambio-planilha`); (6) o caso da e34 (contingência antes de uma firme = 180), ainda sem resposta.
> - Testes: o app não mudou (os testes da V21, abaixo, valem). O script foi conferido com os arquivos do Hugo: 162/162 operações com a receita e o COGS esperados, nos dois modos de câmbio, sem erro no app; o .json final importado de novo no arquivo dele dá o mesmo resultado; Gantt, Lista e Indicadores abrem sem erro.
>
> Antes, em 07/12/2026 — **entrega _V21: EARL Forecast e34** (o Gerencial continua g29):
> - **Correção pedida pelo Hugo:** "para uma química que contém uma quantidade firme e uma quantidade para contingência o app soma o valor do cenário firme + BU e ainda soma o cenário de contingência sem BU, quando deveria prever apenas para cobrir pior cenário, o que atende as operações simultaneamente com a menor quantidade de produto possível". Depois ele explicou: na mesma operação, firme 50 (BU 100%) + contingência 80 = embarcar 100 (o pior cenário); com firme e contingência na mesma operação, o consumo é o do cenário firme; "numa sequência de operações, todo o backup de uma operação anterior deve ser considerado como estoque para a próxima operação".
> - **Regra nova** (por produto, operações do handover em ordem de data): pior cenário da operação = max(firme × (1 + backup), contingência sem backup); consumo da operação = o firme (sem firme, a contingência); **consumo total = o maior valor de (consumo das operações anteriores + pior cenário da operação)**. Exemplos (BU 100%): mesma operação 50 + cont. 80 → 100; 50 firme e depois 80 numa operação em contingência → 130 (antes 180); duas operações com 50 firme → 150 (antes 200); operação em contingência (80) antes de uma firme (50) → 180.
> - Prévia do embarque, itens, Excel e e-mail com **"Consumo previsto"**, "Consumo total (pior cenário)" e **"Como foi calculado"** (ex.: "50 consumido nas operações anteriores + contingência 80 (sem backup) na operação 20/12/2026 X2 → 130"). Nos itens, "Necessidade da operação" virou "Consumo previsto". "Copiar previsto → solicitado" = a mesma conta sem backup.
> - Entrega: `EARL_Forecast_V21.html`, `EARL_Forecast_V21_em_branco.html` e `EARL_prompt_continuidade_V21.md`. Ver "e34" em 4-E.
> - Montagem: `python3 engenharia/build_incremental.py 703a8dd <saída>` (patch novo `patch_e34.py`).
> - **A confirmar com o Hugo:** operação em contingência ANTES de uma firme (a contingência consome tudo no pior cenário: 80 + 100 = 180) — é a consequência da regra; se ele quiser outra coisa, a conta está só no `engNecSeq` (`eng_e32.js`).
> - **Pendente (continua):** a planilha do banco de químicos/casing não chegou; o título da operação ainda não vai para as planilhas exportadas nem para os Indicadores; narração do vídeo tutorial parada; o walkthrough (PDF e vídeos) ainda mostra o handover antigo e o inventário só de químicos (refazer junto com a narração).
> - Testes (todos passaram, 0 falha): Forecast — engenharia 63, contratos 85, quimicos 36, espaco 12, inventario 54, painel 23, e10 38, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 58, e22 37, e23 51, e25 23, e26 31, e27 29, e28 42, e29 45, e30 83, e32 45, e33 70, **e34 25 (novo)**, seguranca 45 (V21, em branco, Gerencial e as cópias do e23); Gerencial — gerencial 69, matriz 59, registros 65, tabelas 59, compartilhar 27. ClamAV: OK em todos. Não rodados (precisam das planilhas do Hugo): contratos reais, BP e o e23 com o arquivo de um contrato.
>
> Antes, em 04/12/2026 — **entrega _V20: EARL Forecast e33 + Gerencial g29**:
> - **Inventário de casing nas sondas (pedido do Hugo):** na contagem, escolher primeiro o **"Tipo de material"** (🧪 Químicos | 🔩 Casing); a busca do SAP procura só no catálogo daquele tipo (casing: o Banco de casing equipment). A tela mostra o **COGS completo da sonda e separado por tipo**: KPIs "Valor a bordo", "Químicos a bordo" e "Casing a bordo" (US$), o valor de cada tipo no cartão da sonda, a coluna "Tipo" (com filtro) e o rodapé por tipo no "Inventário atual". A planilha "Inventário das sondas" ganhou "Tipo de material" (última coluna); os Indicadores recebem o tipo e o valor por tipo.
> - **Cores das sondas no importar:** o "⬇ Exportar dados" leva as cores das sondas e o "⬆ Importar dados" mantém. Mesma sonda com cores diferentes: vale a do **contrato de serviço**.
> - **Janelas (todas, no Forecast e nos Indicadores):** além de mudar de tamanho, **movem-se** arrastando pelo título (duplo clique no título volta ao lugar) e **só fecham pelos botões** (clique fora não fecha; Esc continua). Os painéis pequenos dentro da janela (filtro ▾ das tabelas) fecham com o clique fora deles.
> - **COGS da operação:** química e casing marcados como **contingência individual não entram no COGS** da operação (janela da operação "COGS … (sem a contingência)", resumo, Indicadores). A contingência continua valendo para o embarque.
> - **Handover:** "Consumo total" = **pior cenário** (por operação, o maior entre firme + backup e contingência sem backup), agora **também com as operações inteiras em contingência** (antes ficavam de fora); coluna **"COGS a embarcar (US$)"** por química e casing e o total; depois de SO/WBS/VIDA, a **prévia do embarque** igual à do "Fechar embarque por operação" (uma coluna por operação, firme, backup, contingência, consumo total, a bordo, a embarcar, COGS), também no **e-mail**; "Copiar previsto → solicitado" continua; botão **"← Voltar"** nos itens (e "← Voltar às operações" em SO/WBS/VIDA; "← Voltar aos itens" no e-mail).
> - Entrega: `EARL_Forecast_V20.html`, `EARL_Forecast_V20_em_branco.html` e `EARL_prompt_continuidade_V20.md`. Ver "e33" em 4-E.
> - Montagem: `python3 engenharia/build_incremental.py 703a8dd <saída>` (módulo novo `eng_e33.js`, patch novo `patch_e33.py`); Gerencial `python3 gerencial/build_gerencial.py …` (g29).
> - **Painel de Compras:** nada mudou lá. A planilha "Inventário das sondas" agora pode ter linhas de casing (coluna "Tipo de material" no fim); o Painel atual não lê essa planilha; a versão antiga (12/11) lê as colunas pelo nome e trataria o casing como químico.
> - **Pendente (continua):** a planilha do banco de químicos/casing não chegou; o título da operação ainda não vai para as planilhas exportadas nem para os Indicadores; narração do vídeo tutorial parada; o walkthrough (PDF e vídeos) ainda mostra o handover antigo e o inventário só de químicos (refazer junto com a narração).
> - Testes: todos passando no fim (Engenharia, Gerencial g29, `e2e_e33` novo 69/69, segurança 45/45, ClamAV 0 vírus). Ajustados por causa das mudanças pedidas: `e2e_engenharia`, `e2e_inventario`, `e2e_e10`, `e2e_e19`, `e2e_e27`, `e2e_e30`, `e2e_e32` e, no Gerencial, `e2e_matriz`, `e2e_registros`, `e2e_tabelas` (versão g29; clicar fora não fecha). Não rodados (faltam as planilhas do Hugo): contratos reais, BP e o `e2e_e23` com arquivo de contrato.
>
> Antes, em 04/12/2026 — **entrega _V19: EARL Forecast e32** (o Gerencial continua g28):
> - **Pedido do Hugo:** química e casing marcados como **contingência não têm mais risco de linha**. São um **cenário alternativo** da operação: entram no consumo **sem backup**, e a conta olha a operação inteira. Exemplo dele: D-Air 50 gal firme + 80 gal em contingência → firme 50 + 50 (backup) = 100; contingência 80 + 0 = 80; **necessário = 100** (atende os dois cenários).
> - **Regra** (por operação e produto): necessidade do handover = **max(firme × (1 + backup), contingência)**, somada operação a operação; **consumo previsto e COGS = o maior cenário, max(firme, contingência), sem backup** (escolha do Hugo nesta entrega; no exemplo, 80 gal). Vale nos Indicadores, na janela da operação, nas planilhas exportadas e no "previsto" do inventário.
> - **Itens PPU** (e pessoal/equipamentos) continuam com a contingência e o risco de cada linha.
> - **Operação inteira em contingência:** não muda o cálculo, mas as linhas dela **não podem** ter contingência individual (caixinhas bloqueadas; marcar a operação desmarca as linhas, com aviso; operação antiga com linhas marcadas mostra um aviso e salvar limpa).
> - Janela da operação: em Químicas e Casing a coluna é só "Contingência" (sem o %), a linha mostra "sem backup", o total é "COGS … (maior cenário)" e o resumo do produto diz "firme 50 · contingência 80 (sem backup) → consumo previsto 80". Handover: uma linha por produto, com "contingência X (sem backup)" embaixo do consumo; prévia da sonda "50 · cont. 80"; e-mail com a coluna "Contingência (sem backup)". Concluir: a contingência usada fica no lugar do firme do mesmo produto. Planilhas de químicos/casing: "Qtd. firme" e "Qtd. contingência" no lugar de "Contingência (linha)" e "Risco da linha (%)".
> - **Painel de Compras:** o Hugo pediu para ajustar, mas o Painel atual (branch `claude/retomada-painel-compras-u66pk7`, 01/12) **não lê** as planilhas do Forecast (lê o "Projeto Forecast" .xlsm). A leitura só existe na versão antiga (branch `claude/new-session-kfzj93` de lá, 12/11), que continua certa com a planilha nova (a "Qtd. prevista" já é o maior cenário e ela não acha mais a coluna do risco da linha). Nada mudou no Painel.
> - **Correção do que está abaixo:** o "pedido em aberto (parado)" do redesenho do Painel de Compras (Raio-X e Indicadores) **já foi feito** em outra sessão, em 01/12/2026, na branch `claude/retomada-painel-compras-u66pk7` do repositório do Painel.
> - Entrega: `EARL_Forecast_V19.html`, `EARL_Forecast_V19_em_branco.html` e `EARL_prompt_continuidade_V19.md`. Ver "e32" em 4-E.
> - Montagem: `python3 engenharia/build_incremental.py 703a8dd <saída>` (módulo novo `eng_e32.js`, patch novo `patch_e32.py`).
> - **Pendente (continua):** a planilha do banco de químicos/casing não chegou; o título da operação ainda não vai para as planilhas exportadas nem para os Indicadores; narração do vídeo tutorial parada; o walkthrough (PDF e vídeos) ainda mostra o handover pela janela da operação e a química em contingência com o % (refazer junto com a narração).
> - Testes: todos passando no fim (Engenharia, Gerencial, `e2e_e32` novo 45/45, segurança 45/45, ClamAV 0 vírus). Ajustados por causa da regra nova: `e2e_e10`, `e2e_e17`, `e2e_e27` e `e2e_inventario`. Não rodados (faltam as planilhas do Hugo): contratos reais, BP e o `e2e_e23` com arquivo de contrato.
>
> Antes, em 04/12/2026 — **entrega _V18: EARL Forecast e31** (correção da e30; o Gerencial continua g28):
> - **Correção pedida pelo Hugo:** "as informações de SO, WBS e VIDA são individuais por operação". Na V17 a SO e a WBS eram uma só para o handover inteiro. Agora o passo **"Enviar Handover"** tem **uma linha por operação** marcada, cada uma com a sua **Sales Order** (obrigatória, 9 números), a sua **WBS** (opcional) e o seu **Nº VIDA** (quando a operação exige). Cada linha vem com o que a própria operação já tem; uma operação não herda a SO da outra.
> - Nos itens do handover, cada operação mostra "SO … · WBS …" e o botão "alterar SO, WBS e VIDA". O e-mail traz a SO, a WBS e a VIDA de cada operação (tabela "Operações incluídas" e texto simples); o assunto junta as SOs diferentes ("SO 460100104 / 460100555"). Ao gerar o e-mail, cada operação grava a sua SO, WBS e VIDA. A revisão de um handover enviado mostra a de cada operação.
> - Entrega: `EARL_Forecast_V18.html`, `EARL_Forecast_V18_em_branco.html` e `EARL_prompt_continuidade_V18.md`. Ver "e31" em 4-E.
> - Montagem: `python3 engenharia/build_incremental.py 703a8dd <saída>` (patch novo `patch_e31.py`).
> - Testes: todos passando (Engenharia, Gerencial, segurança 45/45, ClamAV 0 vírus). Não rodados (faltam as planilhas do Hugo): contratos reais, BP e o `e2e_e23` com arquivo de contrato.
> - O resto continua como na V17 (abaixo): pedido em aberto do Painel de Compras (parado, confirmar com o Hugo antes) e as pendências.
>
> Antes, em 04/12/2026 — **entrega _V17: EARL Forecast e30** (o Gerencial continua g28):
> - **Handover pela barra (pedido do Hugo):** o botão de handover saiu da janela da operação e foi para a barra, **"✉ Handover"** ao lado de "⧉ Criar template". Ao abrir, escolhe-se a **sonda** e as operações dela aparecem logo abaixo, com **caixinha** (dá para marcar várias, de um mês ou de vários; filtro por mês), como no Painel de Compras (Previsão de Embarque › Fechar embarque por operação): **prévia do embarque** (químicas e casing, uma coluna por operação, consumo total, backup, necessidade, a bordo, **a embarcar**), "⬇ Excel da prévia" e a tabela **"Handovers enviados desta sonda"** (✎ Revisar / reenviar e ⬇ .eml).
> - Depois, como antes, **SO, WBS e VIDA** (agora o Nº VIDA de **cada** operação marcada), os itens (backup, solicitado, lotes) e o e-mail: pré-visualização, destinatários, assinatura e o botão **"✓ Fechar embarque e gerar o e-mail (.eml)"**. Os destinatários (Para/Cc) **ficam salvos** e já vêm marcados no próximo handover.
> - O "Handover →" da Lista abre a mesma janela já com a sonda e a operação marcadas. A janela da operação mostra só o aviso "Handover enviado · versão N" com a dica do botão da barra.
> - **Inventário das sondas:** na tabela "Inventário atual", uma **caixinha à esquerda de cada química** (e uma no cabeçalho para todas). A desmarcada sai **só da conta financeira** (valor a bordo em US$: cartão da sonda, KPI, rodapé, Excel e Indicadores). As **quantidades** de todas, marcadas ou não, continuam valendo para tudo (handover, a bordo, Painel de Compras, planilhas). A escolha fica no arquivo e o "↶ Desfazer" vale.
> - Entrega: `EARL_Forecast_V17.html` (padrão), `EARL_Forecast_V17_em_branco.html` (sem contratos) e `EARL_prompt_continuidade_V17.md`. Ver "e30" em 4-E.
> - Montagem como na V16: `python3 engenharia/build_incremental.py 703a8dd <saída>` (módulo novo `eng_e30.js`, patch novo `patch_e30.py`).
> - **Não rodados nesta sessão** (faltam as planilhas do Hugo, que não ficam no repositório): contratos reais (`e2e_contratos_reais`, `e2e_atualizacao`, `e2e_importar`), BP (`teste_bp/e2e_bp.js`) e o `e2e_e23` com um arquivo de contrato.
> - **Pedido em aberto (parado):** o redesenho do Painel de Compras (Raio-X das sondas, aba Indicadores, DIO etc.; ver abaixo, 01/12/2026). Ainda não começado — confirmar com o Hugo antes.
> - **Pendente:** a planilha do banco de químicos/casing não chegou; o título da operação ainda não vai para as planilhas exportadas nem para os Indicadores; narração do vídeo tutorial parada; o walkthrough (PDF e vídeos) ainda mostra o handover pela janela da operação (refazer junto com a narração).
>
> Antes, em 03/12/2026 — **entrega _V16: EARL Forecast e29 + Gerencial g28**:
> - **Número com ponto e 3 casas (erro relatado):** digitar "4.215" no COGS (ou em qualquer quantidade/valor) era lido como 4215, multiplicando o resultado por 1000. Agora o que se digita com um ponto só é decimal (4,215); vírgula continua decimal; "1.234,56" e "1,234.56" continuam certos; texto vindo de planilha do Excel continua com "1.000" = mil. Revisados os outros cálculos (quantidades, COGS, valores PPU, câmbio, reajustes, saldo, inventário): todos passam pela mesma leitura.
> - **⬇ Exportar dados → "📦 Arquivo completo (todos os grupos e contratos)":** um .json só (`EARL_FORECAST_COMPLETO_<data>.json`); o "⬆ Importar dados" traz tudo e recria os grupos.
> - **Filtros de lista com busca e caixinhas** (escrever para achar; caixinha à esquerda de cada opção; vários ao mesmo tempo): no Forecast, Sonda, Tipo e Status (Gantt/calendário/lista); nos Indicadores, Cliente, Contrato, Região e Tipo de contrato. O Ano continua de uma escolha só (quartos e meses já eram de vários).
> - **Quadro de cores da sonda** menor e sempre inteiro na tela, sem rolar.
> - **Contratos → "🗑 Excluir contratos":** aparece uma caixinha à esquerda de cada contrato; marcar e "Apagar selecionados" (pede confirmação).
> - **Inventário das sondas com COGS:** COGS unitário e total em US$ de cada produto, o valor a bordo de cada sonda no cartão e o total no KPI "Valor a bordo (US$)".
> - **Concluir operação:** o **COGS final (US$)** de cada linha de química e de casing pode ser digitado por cima do calculado ("↺" volta ao calculado); a soma da seção acompanha.
> - **Operação concluída travada:** só para ver; para mudar, "↺ Reabrir" (o consumo lançado fica guardado como rascunho e "✓ Continuar a conclusão" abre com ele). Lembrete: concluir com risco > 0% zera o risco (regra da e17).
> - **Indicadores (g28):** chave **Receita | COGS** no "Receita por contrato e mês"; na aba Gráficos, **"Sondas com maior inventário a bordo (US$)"** e **"Valor do inventário das sondas por mês (US$)"**; em Comparar registros, **"Inventário das sondas em cada registro (US$)"** (barras por sonda com curvas de tendência).
> - Entrega: `EARL_Forecast_V16.html` (padrão), `EARL_Forecast_V16_em_branco.html` (sem contratos) e `EARL_prompt_continuidade_V16.md`. Ver "e29" em 4-E.
> - **Montagem sem o arquivo-base do EARL:** o `EARL_HAL_CMT_115_SIMULACAO.html` não estava nesta sessão; o app foi montado com o `engenharia/build_incremental.py` (parte da V15 montada no git, revisão `703a8dd`). Mudança nova no código do EARL vai num `patch_eNN.py` (o primeiro é o `patch_e29.py`), que os dois montadores usam.
> - **Não rodados nesta sessão** (faltam as planilhas do Hugo, que não ficam no repositório): contratos reais (`e2e_contratos_reais`, `e2e_atualizacao`, `e2e_importar`), BP (`teste_bp/e2e_bp.js`) e o `e2e_e23` com um arquivo de contrato.
> - **Pedido em aberto (parado):** o redesenho do Painel de Compras (Raio-X das sondas, aba Indicadores, DIO etc.; ver abaixo, 01/12/2026). Ainda não começado — confirmar com o Hugo antes.
> - **Pendente:** a planilha do banco de químicos/casing não chegou; o título da operação ainda não vai para as planilhas exportadas nem para os Indicadores; narração do vídeo tutorial parada.
>
> Antes, em 02/12/2026 — **V15 "em branco"** (pedido do Hugo: "Me mande a última versão do app sem nenhum contrato carregado"):
> - `EARL_Forecast_V15_em_branco.html`: o mesmo app da V15 (e28/g27, sem mudança de código), mas abre **sem nenhum contrato** (o padrão traz os 16 contratos da semente do EARL). Gerado por `engenharia/gerar_em_branco.py` a partir do `EARL_Engenharia.html`: na primeira abertura os contratos da semente vão para `ctApagados` (como quando se apaga um contrato; a migração não os recria) e o armazenamento tem prefixo próprio (`earlengbranco:`), então abre em branco mesmo num navegador que já tem dados de outro arquivo do Forecast, sem mexer neles. Os bancos de químicas, casing e sondas continuam.
> - Conferido: abre com 0 contratos e 0 operações; continua assim ao reabrir; criar um contrato novo (Contratos → ＋ Novo) e importar o .json de um contrato funcionam e ficam ao reabrir; `e2e_seguranca` (estático) 35/35; ClamAV 0 vírus.
> - Para gerar de novo numa versão nova: `python3 engenharia/gerar_em_branco.py engenharia/EARL_Engenharia.html EARL_Forecast_Vnn_em_branco.html` (os dados lançados num arquivo em branco ficam no prefixo `earlengbranco:`; para levar para outro arquivo, use ⬇ Exportar dados / ⬆ Importar dados).
> - **Pedido em aberto (mensagem interrompida pelo Hugo, 01/12/2026):** no **Painel de Compras** (repositório `hugoregiani/painel-compras-quimicos`, não está nesta sessão): refazer o "Raio-X das Sondas" no estilo dos cards do Forecast (cards Operações Previstas, Consumo Previsto, Divergência SAP x DAR, Total de Estoque nas Sondas pelo ZMS5, Estoque Ocioso em Sonda; filtros de período, sonda, produto; cards das sondas no mesmo padrão), e uma aba nova "Indicadores" com o gráfico do nível de estoque em US$ (como o da Estratégia, com todos os pedidos e entradas, a partir da data do snapshot, com filtros de data/produto/planta), o DIO (fórmula do WM-GL-HAL-CMT-0030, PDF anexado por ele), top produtos com maior inventário em US$, top sondas com maior inventário e top sondas com mais operações previstas nos próximos 6 meses (barras horizontais); filtros de data no estilo do Forecast. Ainda não começado — confirmar com o Hugo antes.
>
> Antes, em 30/11/2026 — **entrega _V15: EARL Forecast e28 + Gerencial g27**:
> - **Janela da operação:** campo **"Título da operação"** (1ª linha da seção 1), que vira o nome da operação no Gantt, no calendário e na lista; botão **"⊘ Marcar como cancelada"** (trava a janela; a operação aparece apagada, como uma sombra, no Gantt, no calendário e na lista; sai da receita; "↺ Reativar operação" desfaz); botão **"⚖ Divergências"** na operação concluída (previsto × consumido, com as diferenças em quantidade, % e US$ e os comentários).
> - **Concluir operação:** cabeçalho com os dados da operação (tipo, revestimento, poço, sonda, data, contrato…); química e casing acrescentados **buscando pelo SAP ou pelo nome**, só entre os do **Banco de Dados do app**; **total do COGS** de cada seção; campo de **comentários**; **"💾 Salvar e concluir depois"** (o botão vira "✓ Continuar a conclusão").
> - As químicas para escolher na janela da operação também passaram a ser as do Banco de Dados do app.
> - **Indicadores, aba "Gráficos":** barras **horizontais**, em **duas colunas** (2 gráficos em cima, 2 embaixo) e "PPU perto de acabar" embaixo, na largura toda.
> - Entrega só do arquivo padrão `EARL_Forecast_V15.html` e de `EARL_prompt_continuidade_V15.md`. Ver "e28" em 4-E.
> - **Em andamento (parado):** narração do vídeo tutorial (o `gravar_tutorial.js` ainda usa a pílula "Consumo e receita", que saiu na e18; e o `capturar.js` busca "Classe G", que no banco de químicas é "CLASS G").
> - **Pendente:** a planilha do banco de químicos/casing não chegou. O título da operação ainda não vai para as planilhas exportadas nem para os Indicadores.
>
> Antes, em 28/11/2026 — **entrega _V14: EARL Forecast e27 + Gerencial g26**:
> - **Janela da operação ("Previsão de recursos"):** cada item PPU mostra o **valor unitário em US$** (o final: preço do contrato na data da operação, a parte em R$ pelo câmbio do mês) e o **total** (quantidade × unitário); Químicas e Casing mostram o **COGS unitário e o total em US$**. Embaixo de cada seção, a soma (valor cheio, sem os riscos).
> - **Indicadores, abas Químicas e Casing:** tabela **consumo por mês** (produto × mês, em COGS US$ ou em quantidade) e gráfico dos **itens mais usados por mês** (os maiores + "Outros", com "⬇ Excel").
> - **Aba "Receita e COGS":** o gráfico por mês saiu de cima da tabela e virou **"Receita por contrato e mês"** embaixo dela, como o gráfico de RES que o Hugo mandou: barras empilhadas por contrato (só receita), curvas ou tendência linear de cada contrato no eixo da direita, legenda para escolher os contratos ("Todos"/"Nenhum"), "⬇ Excel", só com as cores do Brand Style Guide da Halliburton.
> - Entrega **só do arquivo padrão** `EARL_Forecast_V14.html` e de `EARL_prompt_continuidade_V14.md` (o Hugo pediu de novo: "pode me enviar somente um arquivo em branco"). Os 7 arquivos de contrato foram gerados só para os testes. Ver "e27" em 4-E.
> - **Em andamento (parado):** narração do vídeo tutorial (o `gravar_tutorial.js` ainda usa a pílula "Consumo e receita", que saiu na e18).
> - **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 28/11/2026 — **entrega _V13: EARL Forecast e26 + Gerencial g25**:
> - **Sem margem** em nenhum indicador nem no contrato (pedido do Hugo: "não precisamos dessa informação e ela está errada tecnicamente"). A aba "Receita e margem" virou "Receita e COGS".
> - **Aba "Gráficos"** nos Indicadores: barras verticais, cada gráfico com "Mostrar" (os N maiores) e "Itens ▾" (escolher os itens só daquele gráfico, fica guardado): itens PPU de maior receita, contratos (receita e COGS), receita esperada × em risco, itens PPU perto de acabar o saldo e sondas.
> - O gráfico "perto de acabar" precisa do saldo contratado dos itens PPU (Contratos → itens PPU, coluna "Saldo"); nos 7 contratos reais ele está em branco.
> - Arquivos `EARL_Forecast_V13.html`, os 7 `EARL_Forecast_<NOME>_V13.html` (`--compat` dos V12) e `EARL_prompt_continuidade_V13.md`. Ver "e26" em 4-E.
> - **Em andamento (parado):** narração do vídeo tutorial (o `gravar_tutorial.js` ainda usa a pílula "Consumo e receita", que saiu na e18).
> - **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 28/11/2026 — **entrega _V12: EARL Forecast e25 + Gerencial g24**:
> - **"Reorganizar a fila da sonda?" corrigido** (relato do Hugo: ao duplicar uma operação "Não vincular", o app propunha mover operações de datas anteriores). Agora: operação **sem vínculo** não move nenhuma; **com vínculo**, só as **posteriores**, em cascata, enquanto vinculadas e encostando; nunca uma anterior.
> - **"✎ abrir" nos Indicadores:** na linha de cada operação da tabela Receita/COGS e da aba Operações, abre a janela da operação para ver ou alterar, sem sair dos Indicadores.
> - **Largura da 1ª coluna do Gantt:** arrastar a alça no cabeçalho da coluna das sondas/operações (como na tabela dos Indicadores); fica guardada; duplo clique volta ao padrão.
> - Arquivos `EARL_Forecast_V12.html`, os 7 `EARL_Forecast_<NOME>_V12.html` (gerados com `--compat` dos V11) e `EARL_prompt_continuidade_V12.md`. Ver "e25" em 4-E.
> - **Em andamento (parado):** narração do vídeo tutorial (o `gravar_tutorial.js` ainda usa a pílula "Consumo e receita", que saiu na e18).
> - **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 28/11/2026 — **entrega _V11: EARL Forecast e24** (Gerencial continua g23):
> - Relato do Hugo: "quando baixo o HTML para compartilhar com outro usuário o arquivo está indo em branco".
> - **Causa 1:** aberta numa pré-visualização (Outlook, Teams, SharePoint, OneDrive), que não roda o programa, a página ficava toda em branco. Agora aparece um aviso: na cópia, o nome do arquivo, a data, os contratos e as operações que ela leva, e como abrir (salvar e abrir com dois cliques no Chrome ou no Edge). O arquivo padrão e os de contrato também têm o aviso.
> - **Causa 2 (provável):** a cópia sai do arquivo aberto. Os dados ficam no arquivo (e no navegador) em que foram lançados, e os arquivos de contrato guardam os dados à parte; o padrão novo vem só com os contratos de exemplo, sem operações. A janela de compartilhar agora mostra "Cópia de: <arquivo>" e avisa quando o arquivo não tem operações. Por isso esta entrega leva também os **7 arquivos de contrato V11** (gerados com `--compat` dos V09: quem já lançou neles não perde nada) — a V10 só tinha o compartilhar novo no arquivo padrão.
> - Conferido: a cópia leva os dados com 41 contratos e 544 operações, num navegador limpo e num com o armazenamento cheio.
> - Arquivos `EARL_Forecast_V11.html`, os 7 `EARL_Forecast_<NOME>_V11.html` e `EARL_prompt_continuidade_V11.md`. Ver "e24" em 4-E.
> - **Em andamento (parado):** narração do vídeo tutorial (o `gravar_tutorial.js` ainda usa a pílula "Consumo e receita", que saiu na e18).
> - **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 27/11/2026 — **entrega _V10: EARL Forecast e23 + Gerencial g23**:
> - **"📤 Compartilhar (HTML)" agora compartilha o próprio arquivo do Forecast** em que a pessoa está trabalhando (não existe mais o arquivo do Gerencial): sai uma cópia deste .html com todos os dados de agora (contratos, operações, consumos, handovers, inventário, câmbio, químicos, casing, grupos, filtros e os registros dos Indicadores). O botão fica na barra de ferramentas (ao lado de Exportar/Importar dados) e na aba Indicadores.
> - **Dá para escolher o nome do arquivo** antes de baixar (.html ou .zip) ou de criar o e-mail (.eml, rascunho do Outlook com o arquivo anexo). O nome sai sem acento (o navegador troca por "download" nome de arquivo com acento) e sem os caracteres que o Windows não aceita.
> - Quem recebe abre com dois cliques, sem internet, e usa como o arquivo original; o que lançar fica só no computador dela, separado dos outros arquivos do EARL.
> - Os registros dos Indicadores (📌 Registrar) passaram a ser de cada arquivo (antes eram os mesmos para todos os arquivos do navegador).
> - Arquivos `EARL_Forecast_V10.html` e `EARL_prompt_continuidade_V10.md`. Ver "e23" em 4-E.
> - **Em andamento (parado):** narração do vídeo tutorial (o `gravar_tutorial.js` ainda usa a pílula "Consumo e receita", que saiu na e18).
> - **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 27/11/2026 — **entrega _V09: EARL Forecast e22 + Gerencial g22** (com a e21):
> - **Importar vários arquivos:** "＋ Adicionar arquivos" na janela de importar, "×" para tirar um arquivo, arrastar os .json para a tela (e a dica: segure Ctrl para escolher vários).
> - **Desfazer / refazer** como no Excel (botões e Ctrl+Z / Ctrl+Y).
> - **Cards dos contratos:** arrastar para mudar a ordem (fica salva); **grupos** (um card com vários contratos, abre como pasta) e **exportar o grupo** num .json (`EARL_FORECAST_<NOME DO CARD>_…`; o importar recria o grupo).
> - **Filtros que ficam** (Forecast e Indicadores) até a pessoa mudar, também ao reabrir.
> - **Operações de contratos diferentes independentes** (a fila da sonda e o vínculo de data só no mesmo contrato); **operação sem sonda**; o Gantt mostra a operação salva (bug do "Deepwater Aquila").
> - **30 cores** para a sonda; tipos **"Disponibilidade de Pessoal"** e **"Disponibilidade de Equipamentos"**; alça visível para mudar o tamanho das janelas; **sem o "Reiniciar"** nos arquivos de contrato.
> - Arquivos `EARL_Forecast_V09.html`, os 7 `EARL_Forecast_<NOME>_V09.html` e `EARL_prompt_continuidade_V09.md`. Ver "e21 + e22" em 4-E.
> - **Em andamento (parado):** narração do vídeo tutorial (o `gravar_tutorial.js` ainda usa a pílula "Consumo e receita", que saiu na e18).
> - **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 27/11/2026 — **entrega _V08: EARL Forecast e20**:
> - **⬇ Exportar dados gera um .json para cada contrato** (os ativos marcados; os arquivados não vão), com o nome `EARL_FORECAST_<CLIENTE>_<CONTRATO>_AAAA.MM.DD_HHhMM.json` (o "h" no lugar de ":" porque o Windows não aceita ":" em nome de arquivo).
> - **⬆ Importar dados aceita vários arquivos de uma vez:** os contratos de todos aparecem na mesma janela; no mesmo contrato em dois arquivos, fica o exportado por último.
> - A entrega passou a ser só o arquivo padrão e o prompt (ver acima).
> - Arquivos `EARL_Forecast_V08.html` e `EARL_prompt_continuidade_V08.md`. Ver "e20" em 4-E.
> - **Em andamento (parado):** narração do vídeo tutorial (o `gravar_tutorial.js` ainda usa a pílula "Consumo e receita", que saiu na e18).
> - **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 27/11/2026 — **entrega _V07: EARL Forecast e19 + Gerencial g21**:
> - **⬇ Exportar dados** com mais de um contrato pergunta quais (todos marcados); nome `EARL_FORECAST_<CONTRATOS>_AAAA.MM.DD_HHhMM.json` (o "h" no lugar de ":" porque o Windows não aceita ":" em nome de arquivo). Importar já perguntava.
> - **Todas as janelas mudam de tamanho** puxando qualquer borda ou canto (duplo clique na borda volta ao normal).
> - **Cartão vermelho da Receita** nos Indicadores igual ao card "Visão geral" (sem brilho).
> - **Duplicar o poço** marcando as operações (todas marcadas no começo).
> - Tipo **"Entrega de Cimento/Blend"** (e "Perfuração", que já existia).
> - **Calendário:** o tipo no dia; "abrir" mostra só as operações do dia (clique = editar).
> - **Cor da sonda** na barra, com a faixa de baixo na cor da legenda (Gantt e calendário); "Outra cor" livre.
> - Arquivos `EARL_Forecast_…_V07`. Teste novo: `tests/e2e_e19.js`. Ver "e19" em 4-E.
> - **Em andamento (parado):** narração do vídeo tutorial. O `walkthrough/tutorial/gravar_tutorial.js` ainda usa a pílula "Consumo e receita" (saiu na e18) e precisa ser ajustado ao regravar; a janela de exportar já está tratada nele.
> - **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 26/11/2026 — **entrega _V06: EARL Forecast e18**:
> - Operação nova com data anterior a hoje (só um aviso).
> - A janela da operação, e as que abrem a partir dela, só fecham pelos botões.
> - **COGS do Cimento Classe G (SAP 100003685) = US$ 7,77/sk em todos os arquivos** (correção única ao abrir, no histórico do banco de químicos).
> - Saiu a pílula "Consumo e receita".
> - Arquivos `EARL_Forecast_…_V06`. Teste novo: `tests/e2e_e18.js`. Ver "e18" em 4-E.
> - **Em andamento (parado):** narração do vídeo tutorial. O `walkthrough/tutorial/gravar_tutorial.js` ainda usa a pílula "Consumo e receita" e precisa ser ajustado ao regravar.
>
> Antes, em 26/11/2026 — **entrega _V05: EARL Forecast e17**:
> - **✓ Concluir operação:** pergunta se cada contingência foi usada; não fecha com item ainda em contingência. Depois confirma o consumo, já preenchido com o previsto. A operação fica preta no Gantt, e "↺ Reabrir" desfaz.
> - **Pílulas de filtro:** Previstas/Concluídas/Atrasadas · Contingência/Com risco/Risco 100% · Handover enviado/Sem handover.
> - **Receita e COGS (US$) de cada operação** no Gantt, no Calendário e na Lista.
> - **Janela da operação:** receita, COGS e margem ao vivo, com a contingência e o risco aplicados (× (1 − risco)).
> - **Duplicar:** só a operação ou o poço inteiro.
> - **Filtro de sonda:** só as sondas com operação.
> - **Cor das linhas de cada sonda no Gantt.**
> - **Tipo "Perfuração".**
> - Arquivos `EARL_Forecast_…_V05`. Teste novo: `tests/e2e_e17.js`. Ver "e17" em 4-E.
> - **Em andamento (parado):** narração e versão mais rápida do vídeo tutorial; ao regravar, usar as telas novas (os vídeos ainda mostram "Engenharia").
> - **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 25/11/2026 — **entrega _V04: EARL Forecast e16 + Gerencial g20**. O "EARL Engenharia" passou a se chamar **EARL Forecast**. A página inicial tem duas abas: **📊 Indicadores** (o Gerencial embutido, com todos os contratos do arquivo, agora com as abas do Gerencial, ⬇ Excel consolidado, 📌 Registrar e 📤 Compartilhar) e **📁 Contratos** (os cards, onde se alteram as operações). **Saiu o botão "Arquivo do gerencial"**: cada pessoa usa "⬇ Exportar dados" e o Hugo usa "⬆ Importar dados" no arquivo dele e vê todos os contratos nos indicadores. O `EARL_Gerencial.html` separado não é mais entregue. Arquivos entregues com o nome novo: `EARL_Forecast_V04.html`, `EARL_Forecast_<NOME>_V04.html`, `EARL_Forecast_passo_a_passo_V04.pdf`. Teste novo: `tests/e2e_e16.js`. Ver "e16" em 4-E. **Em andamento (parado):** narração e versão mais rápida do vídeo tutorial; ao regravar, usar o nome novo e as abas Indicadores/Contratos (os vídeos atuais ainda mostram "Engenharia"). **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 24/11/2026 — **entrega _V03: EARL Engenharia e15**. Exportar leva tudo; importar é **contrato por contrato** (o de mesmo nome é substituído, com as operações; o novo entra; os outros não mudam; o câmbio daqui não muda sem "usar o câmbio do arquivo"); **🗑 Apagar contrato** no topo do contrato, e no último contrato o arquivo fica em branco. Saiu o "Juntar". Testes novos: `tests/e2e_e15.js` e `contratos_reais/e2e_importar.js`. O PDF do passo a passo foi refeito (V03); o Gerencial não mudou (continua V02). Ver "e15" em 4-E. Antes, em 23/11: **segurança, V02** (e14/g19). **Em andamento (parado):** narração e versão mais rápida do vídeo tutorial; ao regravar, o topo do contrato já terá o botão "Apagar contrato". **Pendente:** a planilha do banco de químicos/casing não chegou.
>
> Antes, em 09/11/2026 — **Contratos reais pré-carregados** (pasta `engenharia/contratos_reais/`): um `EARL_Engenharia_<NOME>.html` por planilha de contrato.
>
> E antes — EARL Engenharia e9 + EARL Gerencial g15: na seção "Receita e margem" da Engenharia, a linha dos quartos ficou só com Q1 a Q4. Saiu o card "Total do ano", que repetia o cartão vermelho "Receita em US$". No Gerencial ele continua.
>
> E antes — EARL Engenharia e8 + EARL Gerencial g14:
> - **Engenharia:** a página inicial ganhou a seção "Receita e margem" do Gerencial, embutida, com os cartões dos quartos, o gráfico, a matriz e os filtros do Gerencial. O card do contrato ganhou o botão "⋯", com Arquivar e Apagar.
> - **Gerencial:** quarto de início e fim (vários quartos), prévia da seleção ao passar o cursor nos meses e quartos, e Shift+clique nos cards dos quartos.
>
> Antes, em 08/11/2026: e7, inventário das sondas e planilhas separadas para o Painel de Compras. Ver a seção 4-E.

---

## 1. O que é o projeto

**EARL** (Execution · Alignment · Reporting · Lifecycle) é o sistema da **Halliburton Cementing Brasil** para a operação de cimentação. Cobre:
- o planejamento das operações pela engenharia;
- a mobilização e execução no campo (supervisor assume a operação, equipe, equipamentos e químicas);
- encerramento (HI, job-log, FARPACK), sondas e DAR, escalas, químicas, inventário, granéis e HCl;
- análises e um banco de dados central de contratos e PPU, clientes, pessoas, equipamentos, sondas e poços.

Duas regiões usam **o mesmo processo e o mesmo menu de apps**, cada uma com seu recorte de dados ("fotos" diferentes do mesmo app):
- **Nordeste** (`hubLocation` = `'nordeste'`/`'nne'`, `loc:'nne'`): Catu, Mossoró e Urucu.
- **Sudeste** (`hubLocation` = `'macae'`, `loc:'macae'`): Macaé offshore. Usa o mesmo menu do Nordeste. O antigo app **"Painéis offshore"** (`renderMacaeApp`, `mainTab 'mac'`, cartões do BD II do Hugo) **foi apagado na v90** a pedido do usuário, por redundância: sondas, DAR, logística e embarques já estão em Sondas, Logística e Pessoal. O código de `renderMacaeApp` ficou no arquivo, mas sem tile e sem rota (`safeTab 'mac'` volta ao menu).
- Há ainda o hub **Brasil (consolidado)**, só de consulta.

Está em andamento uma **unificação**: trazer as funcionalidades do app do Hugo (`hub_completo (N).html`) para dentro do EARL e chegar a um único aplicativo.

Dono e interlocutor: Camillo Guerrera (coordenador, Halliburton). Linguagem do app e da conversa: **português (BR)**. O usuário não é programador. Instruções de terminal devem ser passo a passo e prontas para colar.

---

## 2. Arquitetura (arquivo único)

- **Um único `index.html`** (~2,7 MB). Tem CSS no `<style>` e todo o app React num único `<script type="text/babel">`, compilado **no navegador** pelo Babel standalone.
- Bibliotecas por CDN (cdnjs): React 18.2 UMD, ReactDOM, `@babel/standalone` 7.23.2, xlsx 0.18.5, jsPDF 2.5.1, JSZip 3.10.1 e pdf-lib 1.17.1. Desde a v91, o pdf.js 3.11.174 (`pdf.min.js` + `pdf.worker.min.js`) é carregado sob demanda (`ensurePdfJs`) só quando alguém importa um SITOP em PDF; o worker roda na própria página, porque o CSP não aceita worker de outro domínio. O MSAL 3.7.1 vem de `alcdn.msauth.net`.
- **Persistência:** `localStorage`. O banco fica em `hal_cmt_db_v1` (`DB_KEY`) e as mobilizações num `MOB_KEY`. Há log de alterações e snapshots. A sincronização opcional é via Microsoft Graph (SharePoint/OneDrive), configurada em "Configurar sync".
- **Migração de dados:** a função `migrateDB(d)` roda em toda carga. Cria coleções novas, aplica sementes e faz importações únicas protegidas por flags (`casingSeedV1`, `hugoImportV1`), para que o que o usuário apagar não volte.
- **Tradução PT/EN/ES:** dicionários `I18N_EN` e `I18N_ES` (texto PT exato → tradução), aplicados por um tradutor de DOM com MutationObserver. Para um texto novo ficar traduzível, ele precisa ser um nó de texto inteiro igual à chave. Strings concatenadas não traduzem.
- **Navegação:** `mainTab` (`home`, `plan`, `ops`, `rig`, `sl`, `chem`, `equip`, `db`…) e `PAGE_META` define os rótulos. O Banco de Dados é o tile **"Ajustes"** (`mainTab==='db'`, com abas em `dbTab`). Desde a v89, **Ajustes existe só no hub Brasil** (um só para o EARL inteiro, com o recorte Brasil / Nordeste / Sudeste no topo); atalhos das frentes usam `irParaAjustes(tab)`, que troca para o hub Brasil.
- **Contratos:** `db.contratos[] = {id, clientName, name, numero, kind, bases[], items:[{ref,desc,unit,saldoIni,base}], aditivos[]}`. A semente está em `CONTRATOS_SEED`. `ctrItensNaData(ct, data)` devolve as linhas PPU vigentes, já com os aditivos.
- **Login:** Microsoft (Entra ID) via MSAL popup, ou login local de equipe, ou senha de admin (veja `ADMIN_PASSWORD` no código).
- **Versão:** constante `EARL_VERSION` (atual: `EARL v115`).
- **HTML de simulação com o app compilado:** desde a v112 o `EARL_HAL_CMT_NNN_SIMULACAO.html` vem com o JSX já compilado. Se só ele for enviado, a mudança vai por patch no código compilado (como na v113, v114 e v115, um `vNNN/patch_vNNN.py` por versão, cada um partindo do HTML da anterior) e precisa ser refeita depois no `index.html`.

### App do Hugo (`hub_completo (N).html`)
É um hub HTML que embute **dois apps em base64**:
- `FORECAST_B64`: contratos, receita, operações, químicos/casing/pessoal e price list.
- `DAR_B64`: logística, sondas, equipamentos e um banco de dados com `IMPORTED_BANCO_SEED`: casing (108), spare (75), cimento, commander (86), equipMovel (11), pessoal (180), sondas (41), localizações e tipos de contentor.

Para ler esses apps, decodifique o base64 com Python. O app de forecast traz o seletor `cxDropdown` ("☑ Selecionar itens"), que serviu de modelo para o seletor de recursos do EARL.

---

## 3. Deploy (Azure Static Web Apps)

- Site: `https://mango-ground-06534ae10.3.azurestaticapps.net`
- Pasta no laptop: `C:\deploy-root\earl-deploy\`, com **apenas** `index.html` e `staticwebapp.config.json`.
- O pacote vai como `earl-deploy-NN.zip`, contendo a pasta `earl-deploy/`.
- Comando, a partir de `C:\deploy-root` (o `swa` **não aceita** rodar de dentro da própria pasta publicada):

```powershell
$token = "<DEPLOYMENT TOKEN>"   # Portal Azure → Static Web App → Manage deployment token
$env:NODE_TLS_REJECT_UNAUTHORIZED = "0"   # proxy corporativo com inspeção TLS
Expand-Archive -Path "$env:USERPROFILE\Downloads\earl-deploy-NN.zip" -DestinationPath "C:\deploy-root" -Force
cd C:\deploy-root
Get-Content .\earl-deploy\staticwebapp.config.json -Raw | ConvertFrom-Json | Out-Null; "config OK"
swa deploy ./earl-deploy --deployment-token $token --env production
```

Armadilhas já resolvidas:
- O `staticwebapp.config.json` não aceita chaves extras (comentários `_xxx` quebram o schema).
- Não pode ter BOM (UTF-8 sem BOM). O Bloco de Notas e o `Set-Content -Encoding utf8` do PowerShell 5 colocam BOM. Use `[System.IO.File]::WriteAllText(..., [System.Text.UTF8Encoding]::new($false))`.
- O npm precisou de `strict-ssl false` na instalação, por causa do proxy corporativo.
- O laptop é corporativo e o Notepad não abre via linha de comando. Edite pelo Explorador de Arquivos.
- Nunca deixe outros arquivos (ex.: `erro.txt`) na pasta publicada: eles vão a público.

O CSP está em `globalHeaders`. Ele precisa de `'unsafe-inline'` e `'unsafe-eval'` em `script-src` (JSX compilado no navegador) e de `data:`, `blob:`, Graph, login.microsoftonline, cdnjs e `https://*.logic.azure.com` em `connect-src`. Se surgir webhook de outro domínio (ex.: n8n), acrescente o domínio ao `connect-src`.

**Fase B pendente:** App Registration no Entra ID, plataforma **SPA**. O redirect URI é a URL do site. Permissões delegadas: `User.Read`, `Files.ReadWrite.All`, `Sites.ReadWrite.All` e `Mail.Send`, com admin consent. Os Tenant ID, Client ID e URL do site SharePoint ainda podem ser embutidos em `DEFAULT_CFG`, para ninguém precisar digitar.

---

## 4-E. Desmembramento: EARL Engenharia (avulso) e1 a e9, EARL Gerencial g2–g15 e teste BP — pasta `engenharia/` do repositório `hugoregiani/DAR`

Pedido do Hugo (01/11/2026): como o EARL ainda não pode ser usado online, separar a **Engenharia** num HTML próprio, **sem login**, e trocar o envio do handover (que ia para a Coordenação/Logística) por um **e-mail .eml** gerado no app. Parte do `EARL_HAL_CMT_115_SIMULACAO.html` (compilado) pelo `engenharia/patch_engenharia.py`, que insere `engenharia/eng_app.js` (código novo, dentro do `App`, antes de `renderHandover`) e `engenharia/eng.css`. Saída: `engenharia/EARL_Engenharia.html` (~8,4 MB). Versão: `EARL_VERSION = 'EARL Engenharia e1 (base v115)'`.

- **Casca:** sai a simulação (dados, selo, "Reiniciar"); entra um armazenamento com prefixo `earleng:` (localStorage, sessionStorage e IndexedDB). O banco começa da semente do EARL (16 contratos, 41 sondas offshore, 116 químicas, 101 casing, 183 pessoas, 264 equipamentos; **nenhuma sonda no Nordeste**). React 18.2, ReactDOM, xlsx 0.18.5 e jsPDF 2.5.1 vão **embutidos** (abre do disco sem internet; os `/<!--` das regex do xlsx viram `/<\!--`).
- **Sem login:** `needLogin = false`; sem "Verificando acesso"; sem sino de pendências, "Configurar sync", Admin e o aviso "Sem conexão com o servidor" a cada alteração.
- **Só Engenharia:** `mainTab` é a constante `'plan'`; sem região, a escolha da região (só Nordeste e Sudeste; `'brasil'` salvo é ignorado). Trocar de região zera `planCt`/`planDraft`. Voltar: contrato → página inicial da Engenharia → escolha da região. `irParaAjustes` não faz nada. A cobertura de materiais do Gantt (`cobPj`) fica vazia e a legenda "Material" escondida. O anel da Visão geral passou a "% com handover enviado".
- **Barra:** no lugar do Admin, `renderEngTools()` = **Sondas** (janela com o `renderDBRigs()` do Ajustes; `renderRigForm` por cima), **⬇ Backup** (`EARL_Engenharia_backup_AAAA-MM-DD.json` com o `db`) e **⬆ Restaurar** (confere `people`/`rigs`, pede confirmação, grava com `saveDB` e recarrega).
- **Handover → e-mail:** status novo `HO_ST.email` ("Enviado por e-mail"). O rodapé dos itens virou "Continuar para o e-mail →" (`step:'mail'` → `renderHoMail`). `hoMontarRec` monta o registro (mesmo formato do EARL, com `operacoes[]` trazendo tipo, revestimento, data, duração, VIDA, notas, PPU e equipe, para o e-mail poder ser refeito igual); `hoEmailMontar(rec)` devolve `{assunto, arquivo, html, text}`; `gerarEmailHandover` baixa o .eml (`buildEmlBlob`, com `X-Unsent: 1`) e grava `db.handovers` (`versao` +1 a cada envio, `email {em, versao, para, cc, assunto, arquivo, por}`, `envios[]`), `plannedJobs[].handoverId/hoEmailEm/hoEmailVersao` (a operação **continua PLANEJADA e editável**) e `db.hoMail {emails, to, cc, nome}`. Log na operação: "Handover enviado por e-mail" / "reenviado por e-mail (versão N)".
  - Assunto: `HANDOVER - SONDA - TIPO REVEST. (POÇO) [+ N operações] - SO … - VIDA … [- REV N]`, em maiúsculas; sem VIDA → `VIDA N/A`. Arquivo: o assunto sem acentos (`asciiName(fnSafe(…))` + `.eml`). Com acento no nome, o Chromium do teste salvava como "download".
  - Corpo (`mailTable`/`mailH2`/`mailP`): identificação, operações incluídas, químicas, casing, equipamentos, pessoal (embarques offshore / funções onshore), itens PPU, observações e comentários, assinatura (`hoMail.nome`).
  - Janela do e-mail: assunto e arquivo, contagens, destinatários com Para/Cc e × (a lista salva na hora), "outro e-mail" + "＋ Para"/"＋ Cc", "Seu nome", pré-visualização (iframe `sandbox`). Sem "Para" não gera.
  - Handover já enviado abre editável (`readOnly` falso para `'email'`), com a faixa `hoEmailBanner` (versão, data, destinatários, "⬇ Baixar o e-mail de novo"). Disponibilidade também sai por handover (sem exigir pessoal; o HI é do campo).
  - Aba **Handovers** = `renderHoEmails` (cartões com assunto, Para/Cc, versão, "⬇ Baixar o e-mail" e "Revisar / nova versão →"). Lista: selo `hoEmailTag` "✉ handover vN" e botão "✉ Handover vN →".
- **Testes:** `engenharia/tests/e2e_engenharia.js` (58 verificações; abre por `file://` com a internet bloqueada): sem login, só Nordeste/Sudeste, operação offshore com PPU/químicas/casing/pessoal/equipamentos, handover → e-mail (assunto, nome do arquivo, `X-Unsent`, Para/Cc, corpo HTML e texto, 300 + 100% = 600), aba Handovers e baixar de novo, versão 2 (REV 2, destinatários salvos, tirar da lista), persistência e prefixo, backup e restaurar, sonda nova no Nordeste + handover onshore de bombeio (VIDA N/A), Voltar, celular e console sem erro.
- **Pendências:** os textos novos ainda não estão em `I18N_EN`/`I18N_ES`; a lista de destinatários começa vazia (sem DL padrão); contratos e linhas PPU só vêm da semente, porque o Ajustes não veio junto (para incluir um contrato, use o EARL completo e restaure o backup); a ida de volta ao EARL completo é pelo backup `.json` (mesmo formato de `hal_cmt_db_v1`).

### e2 (02/11/2026): Engenharia direto, sem região, e Contratos com valores, reajustes, consumo e receita

Pedido do Hugo, feito sobre a e1. O código novo fica em `engenharia/eng_contratos.js`, inserido junto com o `eng_app.js`. Versão: `EARL Engenharia e2 (base v115)`.

- **Sem a escolha de região:** `hubLocation` é sempre `'brasil'` (a inicialização devolve `'brasil'` e `setLocation` grava `'brasil'`), então a Engenharia mostra todos os contratos e operações. A trilha fica só com Engenharia / contrato. `newPlanDraft` nasce com `loc:''`; `savePlanned` grava `loc` pela base da sonda (`regiaoDaBase`), senão pelo contrato (`ctrRegioes`). O offshore do template vem do contrato. A janela Sondas abre na aba onshore se houver sonda onshore; senão, na offshore. A aba Handovers lista todas.
- **Modelo (compatível com o EARL):**
  - `db.contratos[].items[]` ganham `brl` e `usd` (valor unitário inicial);
  - o contrato ganha `inicio` e `reajustes[] = {id, desde, obs, em, por, precos: {ref: {brl?, usd?}}}`;
  - `plannedJobs[].ppuCons = {data, linhas: [{ref, desc, unit, qty}], em, por}`.
  - O preço numa data é `ctPreco(ct, ref, data)`: o valor inicial e, por cima, os reajustes com `desde ≤ data`, em ordem, item a item e moeda a moeda.
  - O saldo usa `ctrItensNaData` (com os aditivos do EARL) menos o consumo lançado em todas as operações não canceladas do contrato (`engConsDoCt`).
  - A receita de cada linha é a quantidade × o preço na data do serviço.
  - `savePlanned` preserva o `ppuCons` gravado: só a janela de consumo mexe nele.
- **Janela Contratos** (`renderEngContratos`; botão "Contratos" na barra e na aba de receita):
  - **Lista:** busca e arquivados.
  - **Editor:** cliente (datalist; cria o cliente com `ensureClientIn`), nome, número, tipo, início da vigência e bases; tabela de itens editável, com Consumido e Disponível e, havendo reajuste, "Vigente hoje"; "＋ Linha"; salvar, arquivar, e excluir só quando não há operação.
  - **Proteção:** o código do item usado em operação (`engRefsUsados`: `ppuNeeds` ou `ppuCons`) fica só leitura e o item não pode ser tirado.
  - **Planilha** (`engLerPlanilha` + `engPlanLinhas`): xlsx, xls ou CSV.
    - O cabeçalho é reconhecido pelo nome da coluna (Item/Ref/Código, Descrição, Unidade, Saldo/Quantidade, Valor R$/Preço/BRL, US$/USD/Dólar); sem cabeçalho, vale a ordem A a F.
    - O CSV é lido como texto: UTF-8 e, se falhar, Windows-1252, com `raw:true`, porque o SheetJS leria "1.500,00" como 1,5 e "1.10" como 1,1.
    - Os números passam por `engNum`, que aceita "1.234,56", "1,234.56" e "1.000" (milhar).
    - Os códigos usam o texto formatado da célula.
    - Modos: atualizar e acrescentar, ou substituir a lista (os itens usados em operações ficam).
    - "⬇ Baixar planilha / Modelo" gera o xlsx com o mesmo cabeçalho.
  - **Reajuste** (`renderEngReaj`): data "a partir de" (sem repetir a data de outro reajuste), observação, "% R$" e "% US$" aplicados sobre o valor vigente na data, valores linha a linha ou carregados da planilha (só os itens do contrato), coluna de variação e aviso de quantas operações com consumo a partir da data mudam de receita. O reajuste é salvo na hora junto com o contrato, e o × apaga com confirmação.
- **Consumo de PPU** (`abrirEngCons` / `renderEngCons`):
  - **Onde abre:** botão "Σ Consumo PPU" no rodapé da operação, "Σ Consumo" na Lista e botões na aba de receita.
  - **Data do serviço:** o padrão é a data da operação, e os preços valem nessa data.
  - **Linhas:** começam com os itens PPU previstos; "⇩ Copiar previsto"; "＋ Acrescentar item do contrato…".
  - **Colunas:** previsto, consumido, disponível (contratado menos o consumo das outras operações), valor R$/US$ e total.
  - **Avisos:** acima do saldo (salva mesmo assim) e item sem valor (fica fora da receita).
  - **Gravação:** salvar ou "Apagar consumo", com log na operação ("Consumo de PPU lançado/alterado/apagado").
  - **Onde aparece:** selo "Σ R$ …" na Lista (`engConsTag`) e faixa na janela da operação (`engConsBanner`).
- **Aba "Consumo e receita"** (`planView 'rec'`, `renderEngReceita`; respeita os filtros da barra):
  - **Barra:** período do serviço (de/até) e "⬇ Excel" (abas Operações, Itens e Lançamentos).
  - **Indicadores:** receita em R$, em US$, operações com consumo (e quantas já passaram sem consumo) e lançamentos sem valor.
  - **Num contrato:** receita por operação, saldo por item PPU (contratado, consumido, saldo, barra de % usado, valor vigente e receita no período) e receita por mês.
  - **Na Visão geral:** receita por contrato (abre o contrato), por operação e por mês.
  - A página inicial sem contrato abre a janela Contratos.
- **Celular:** a barra de abas da Engenharia rola dentro dela (`.toolbar>.db-tabs{max-width:100%}`) e a trilha não mostra o separador sozinho.
- **Testes:**
  - O `tests/harness.js` aceita `hoje` (relógio do navegador fixo).
  - O relógio fixo do Playwright tenta rodar um script na pré-visualização do e-mail (iframe com `sandbox`); esse aviso é ignorado.
  - Com o relógio fixo, as transições de CSS não andam: um botão que acabou de ser habilitado aparece cinza na foto, mas funciona.
  - `tests/e2e_engenharia.js` (61) e `tests/e2e_contratos.js` (45): lista, contrato novo por xlsx (com "1.10", "1.000" e "250,50") e por CSV Windows-1252 com ";", linha sem código, 10% em R$, reajuste em US$ pela planilha, valor vigente antes e depois do reajuste, consumo com previsto copiado e item acrescentado (R$ 8.705,00 / US$ 1.615,00), aviso acima do saldo, receita do contrato (R$ 17.395,00 / US$ 3.095,00), saldo por item, por mês, período, Excel, aviso de reajuste retroativo, trava do código, planilha baixada, consumo preservado ao salvar a operação, Visão geral, apagar consumo e persistência.
- **Pendências:** os textos novos não estão em EN/ES; não há câmbio (R$ e US$ são valores independentes do contrato, sem conversão); o consumo é lançado à mão (o HI de campo não existe nesta versão); medição/boletim por período e por contrato ficam para depois, se pedirem.

### e3 (02/11/2026): itens PPU visíveis em tela menor, e exportar/importar dados para outro computador

Retorno do Hugo sobre a e2, com 3 fotos:
- **Itens PPU sumindo:** num contrato existente e no contrato novo, as linhas não apareciam. Causa: o `.modal` é flex em coluna com `max-height`, e a `.ec-itens-wrap` (`overflow:auto`) encolhia até sumir quando faltava altura (22 px em 1366×768; zero no Windows dele).
  - Correção: `.ec-modal>*, .hm-modal>*, .eng-sondas-modal>*, .ec-imp-dados>*{flex-shrink:0}`, com a tabela em `min-height:180px` e `max-height:60vh`; quem rola é a janela.
  - O rodapé do contrato, do reajuste e do consumo (`.ec-modal>.ec-foot`) ficou fixo no fim da janela.
  - "＋ Linha" (`addLinha2`) rola até a linha nova e põe o foco no código.
- **Exportar dados / Importar dados** (no lugar de Backup / Restaurar):
  - **Exportar:** `EARL_Engenharia_dados_AAAA-MM-DD_HHhMM.json` = `{app, versao, geradoEm, por, resumo, db}`.
  - **Importar** (`engImportarArquivo` → janela `renderEngImpDados`, renderizada na árvore principal porque a barra de vidro prende `position:fixed`): mostra a tabela "neste computador × no arquivo × depois de juntar" (contratos, itens com valor, reajustes, operações, consumos, handovers, sondas e templates) e oferece **Juntar** ou **Substituir** (com confirmação). As duas opções gravam com `saveDB` e recarregam.
  - **Juntar** (`engMesclarDb`): listas cujos itens têm `id` são unidas; no mesmo `id` fica o de maior `engMarca` (o maior entre `updatedAt`, `atualizadoEm`, `criadoEm`, `createdAt`, `ppuCons.em`, `email.em` e os `log[].em`). `hoMail.emails` também é unido. Chaves que só existem no arquivo entram; as demais ficam como estão. Apagados voltam (está dito na tela).
  - Para isso, o contrato salvo ganhou `atualizadoEm` e a sonda salva (`saveRig`), `updatedAt`.
- **Testes:**
  - `e2e_engenharia` (62): exportar → apagar → importar → Substituir.
  - `e2e_contratos` (55) ganhou:
    - outro computador: exporta, cria uma operação noutro navegador e junta (3 operações, consumo, contrato com valores e reajustes, mesma receita);
    - tela 1366×768: tabela de 132 itens visível, rodapé visível, "＋ Linha" com foco e campos visíveis, contrato novo com 3 linhas.
- Versão: `EARL Engenharia e3 (base v115)`.

### e4 + EARL Gerencial g1 (02/11/2026): consumo completo da operação, arquivo do gerencial e app gerencial

Pedido do Hugo: cada engenheiro cuida de um tipo de contrato, extrai as informações para uma pasta no SharePoint, e um app gerencial carrega os arquivos de todos e mostra o consolidado (receita, consumo de PPU, químicas, casing equipment e pessoal).

- **Consumo completo** (`abrirEngCons` / `renderEngCons` reescritos; `ppuCons` mantém o nome e ganha `quim[{sap,name,unit,qty}]`, `cas[...]` e `pes[{funcao,pessoas,dias,hd}]`):
  - **Janela:** 4 seções. Itens PPU (receita, como antes), Químicas (catálogo `matCatalogo('quimico')`), Casing equipment (`matCatalogo('casing')`) e Pessoal (funções de `FUNCOES_EQUIPE` + as previstas; homem-dia = pessoas × dias).
  - **Previsto:** cada seção começa com o previsto da operação (`chems`, `casingNeeds`, `peopleNeeds`). "⇩ Copiar previsto" preenche as 4 seções, e os dias do pessoal vêm da duração da operação.
  - **Gravação:** salva se qualquer seção tiver quantidade.
  - **Onde aparece:** a faixa da operação resume as 4 partes; o log diz "Consumo da operação lançado/alterado/apagado". Uma operação com consumo só de materiais não conta como "sem consumo".
- **Arquivo do gerencial** (`engPacoteGerencial`, `abrirEngGer`, `renderEngGer`, `engGerar`; botão "⬇ Arquivo do gerencial" na barra e na aba de receita):
  - **Janela:** marca os contratos (o padrão é a última escolha, guardada em `db.gerCfg`, ou os contratos que têm operações) e o nome do engenheiro (`hoMail.nome`).
  - **Arquivo:** `EARL_Gerencial_<contrato ou engenheiro>_AAAA-MM-DD_HHhMM.json` = `{tipo:'EARL-Gerencial', formato:1, app, geradoEm, por, contratos[], operacoes[]}`.
  - **Conteúdo:** itens com o valor vigente hoje e o inicial; operações (as do contrato pelo `ctDoJob`, sem as canceladas) com previsto, realizado (PPU com valor na data do serviço) e receita.
- **EARL Gerencial g1** (pasta `gerencial/`):
  - **Arquivos:** `gerencial.html` (JavaScript puro) + `build_gerencial.py`, que gera o `EARL_Gerencial.html` (~1 MB) com xlsx, jszip e os logos do EARL embutidos.
  - **Carga:**
    - várias `.json`, `.zip` do SharePoint, pasta (`webkitdirectory`) ou arrastar;
    - ignora o que não é `EARL-Gerencial`, e não duplica (assinatura `geradoEm|por|contratos`);
    - para cada contrato vale o arquivo mais novo (`consolidar`).
  - **Filtros:** período do serviço, cliente, contrato, região e tipo.
  - **Indicadores:** receita R$/US$, operações com consumo, homem-dia e lançamentos sem valor.
  - **Abas:** Contratos (receita e uso do contrato em valor), Receita (mês, cliente, região), Itens PPU (saldo e % usado), Químicas, Casing, Pessoal (previsto × lançado), Operações (busca) e Arquivos (em uso / substituído, ×).
  - **Saída e dados:** Excel com 8 abas; os dados ficam em `localStorage` com prefixo `earlger:`.
- **Testes:** `gerencial/tests/e2e_gerencial.js` (30): engenheiro A (contrato por planilha, operação com PPU, química, casing e pessoal, 2 arquivos), engenheiro B (PBR Land com valor), Gerencial com 3 arquivos (receita R$ 8.200,00 / US$ 1.540,00, o arquivo mais novo vale), PPU, químicas, casing, pessoal, mês e cliente, operações e busca, filtros, Excel, persistência, zip, pasta e celular. A regressão `e2e_engenharia` (62) e `e2e_contratos` (55) passa.
- **Pendências:** não há gravação direta no SharePoint (o app é offline, sem login; o engenheiro salva o arquivo na pasta sincronizada ou faz o upload). Os valores são calculados no momento em que o arquivo é gerado, então reajustes posteriores pedem um arquivo novo. Não há conversão R$↔US$.

### e5 + EARL Gerencial g2 + teste BP (02/11/2026): risco, COGS e margem, previsto no gerencial, painel na página inicial

Pedidos do Hugo:
- popular a Engenharia com a planilha `Contrato_BP_Teste_EARL.xlsx` (abas "Banco de dados Contratos" e "Forecast") para testar no Gerencial;
- operações com risco 100% ficam mapeadas, mas fora da receita e do COGS; com risco 0% contam inteiras;
- COGS e margem; o Gerencial mostra realizado + previsto;
- receita e COGS na página inicial da Engenharia, com filtros por ano, mês, contrato etc.

Decisões confirmadas com o Hugo:
- risco igual à "RECEITA FINAL" da planilha, num campo "Risco (%)" por operação, valor × (1 − risco);
- pessoal = time de embarque × duração;
- arquivo de teste separado.

- **Risco da receita / COGS** (`riscoRec`, 0–100, na operação):
  - **Na tela:** `engRiscoCampo(d, set)` na seção 2 do formulário (depois da contingência) e `engRiscoTag(j)` na Lista.
  - **No cálculo:** `engFator(j)` = 1 − riscoRec/100. Não confundir com `risco`, o "Risco de acontecer" da contingência do EARL.
- **COGS:**
  - **Cadastro:** `db.cogsItens[{id, sap, nome, unid, usd, brl, atualizadoEm}]`, editado em Contratos → "Custos (COGS)" (`engCogsAbrir`, `renderEngCogs`, planilha `SAP/Produto/Unidade/COGS US$/COGS R$`).
  - **Cálculo:** `engCogsIdx`/`engCogsDe`/`engCogsSoma` (pelo SAP, ou pelo nome); COGS = quantidade × custo unitário.
  - **Onde aparece:** o consumo da operação mostra a coluna de COGS e o resumo `.ec-resumo` (receita, COGS, margem, risco); a aba "Consumo e receita" mostra os KPIs de COGS e margem.
- **Painel "Receita e COGS"** na página inicial (`renderEngPainel`, `engValorOp`, `engSomaV`; inserido depois de `engAlerta(planJobs)` no `renderEngHub`):
  - **Regra:** a mesma do Gerencial. Operação com `ppuCons` = realizada (valor na data do serviço); sem consumo = prevista (`ppuNeeds` × `ctPreco` na data; COGS de `chems` + `casingNeeds`); tudo × `engFator`. Canceladas ficam fora.
  - **Filtros** (`engPn`): ano (padrão: o ano atual), mês, contrato, cliente e situação. O botão "Limpar" volta ao padrão.
  - **Conteúdo:** KPIs, tabela por mês com barra e tabela por contrato com total; clicar no contrato faz `setPlanCt` + aba `rec`.
- **Arquivo do gerencial formato 2** (`engPacoteGerencial`):
  - **Previsto:** `previsto` ganha `ppu` com valor, `receita`, `cogs`, e `quimicas`/`casing` com `cogsUsd`/`cogsBrl`; vai em toda operação.
  - **Realizado:** `realizado.cogs`.
  - **Risco:** `risco` = riscoRec. **Bug corrigido:** o objeto da operação tinha a chave `risco` duas vezes, e a segunda (a chance da contingência) apagava o risco da receita. Agora a contingência vai em `chanceConting`. Há teste de regressão em `e2e_contratos`.
- **EARL Gerencial g2** (`gerencial/gerencial.html`, núcleo reescrito):
  - **Regra:** realizado + previsto × (1 − risco), com COGS e margem; lê também o formato 1.
  - **Indicadores:** receita US$/R$ (realizado · previsto), COGS, margem, operações (realizadas, previstas, fora) e homem-dia.
  - **Abas:** "Receita e margem"; Operações com risco e receita bruta/com risco; Excel com as colunas novas. Os valores dos KPIs não quebram linha (`container-type` + `min(22px,10.5cqi)`).
- **Teste BP** (`engenharia/teste_bp/`; a planilha, o HTML gerado e o .json do gerencial não vão para o repositório):
  - **`gerar_seed_bp.js`** lê a planilha com o XLSX do próprio app e grava o banco com `loadDB`/`saveDB`:
    - **Contrato:** ct_bp com o US$ do Ano 1, os itens 8-1 e 8-2 e `inicio` 2026-06-22.
    - **Cadastros:** sonda `rig_bp_ns39` (NS-39, Macaé, offshore) e `cogsItens` (60 químicos + 102 casing).
    - **27 operações** `bp_op_01..27`, uma por coluna do Forecast, com `anchor:'fixed'`:
      - tipo: revestimento → Cimentação primária + tamanho; P&A → Abandono; LCP → Tampão; o resto → Outros + `tipoOutro`;
      - PPU, químicas (unidade da planilha) e pessoal (Tamponeiro e "Op. Cabeça" → Operador de Cabeça de Cimentação; `pePessoas`);
      - `riscoRec` = risco × 100; "Sim" na contingência vira `contingencia`;
      - "Concluído" vira `ppuCons` igual ao previsto, com a data da operação, `dias` = duração e `por` = Renata Alberton.
    - **Também:** `hoMail.nome` = Renata Alberton e `gerCfg` = [ct_bp].
  - **`montar_bp.py`:** prefixo `earlengbp:`, banco embutido gravado na primeira abertura, etiqueta "TESTE BP" com "Reiniciar" e `EARL_VERSION` "… · teste BP".
  - **`e2e_bp.js`** (31 verificações): por operação, receita, receita final, COGS, COGS final, risco, situação e homem-dia contra as linhas de total da própria planilha. Também o painel (anos, realizado/previsto), a aba do contrato, o consumo, "Reiniciar", o arquivo do gerencial e o Gerencial, incluindo o Excel.
  - **Resultado:** RECEITA FINAL US$ 4.436.331,22 e COGS FINAL US$ 983.836,59 (margem US$ 3.452.494,63); realizado US$ 1.795.916,91 e previsto US$ 2.640.414,31; 2026 US$ 3.114.498,59 e 2027 US$ 1.321.832,63. Batem na planilha, no painel, no arquivo e no Gerencial.
  - **Observações:**
    - 6 itens têm preço diferente entre as duas abas (1-42, 1-43, 6-28, 6-29, 6-35, 6-36), mas nenhum tem quantidade;
    - o SAP 1128066 (microesferas) está em kg na planilha e em lb no catálogo do EARL, e ficou em kg;
    - a LCP (contingência, risco 100%, sem consumo) aparece em "até hoje sem consumo lançado";
    - a Lista do EARL só mostra as operações futuras (horizonte de 15 a 180 dias), então as realizadas ficam no Gantt e na aba "Consumo e receita".
- **Testes:** `e2e_engenharia` 62, `e2e_contratos` 75 (COGS, risco, contingência no arquivo e painel com filtros), `e2e_gerencial` 30 e `e2e_bp` 31.

### e6 (02/11/2026): banco de produtos químicos

Pedido do Hugo: montar um banco de dados de produtos químicos com SAP, descrição, unidade e valor em US$, a partir da aba Forecast. Quando precisar atualizar, ele manda uma planilha para a engenharia e eles atualizam o banco.

- **Dados:**
  - `db.quimicos[{id:'q_<SAP>', sap, nome, unid, usd, atualizadoEm}]`;
  - `db.quimHist[{id, em, por, origem:'base'|'planilha'|'manual', arquivo, novos, alterados, removidos, total}]`, com as 60 últimas.
- **Base:**
  - `engenharia/quimicos_base.json` traz os 60 produtos da tabela "Químicos" (SAP, Químicos, UOM, COGS) da aba Forecast de `Contrato_BP_Teste_EARL.xlsx`; é gerado pelo `gerar_quimicos_base.py`;
  - o patch embute a base como `ENG_QUIM_BASE`, no nível do script, e cria `engQuimMig(d)`, chamada no `loadDB` em volta do `migrateDB`;
  - a base só entra se `!d.quimBaseV1` e o banco estiver vazio. Depois a flag fica gravada e a base não volta, nem se o usuário esvaziar o banco.
- **Tela** (`eng_quimicos.js`; botão "Químicos" na barra, `.eng-quimicos` → `abrirEngQuim` / `renderEngQuim`):
  - **Tabela:** SAP (só leitura depois de salvo), descrição, unidade, valor US$ (mostra até 4 casas, grava com a precisão toda), data e avisos (`engQuimAvisos`).
  - **Avisos:** fora do catálogo (`chemCatalog`, por `sapN`), unidade diferente da do EARL (`engUnNorm`: gl/gll→gal, lbr→lb, sack→sk, bg→bag…), SAP não numérico, sem valor, valor zero.
  - **Ferramentas:** busca, "só com aviso", "＋ Produto", "⬆ Atualizar pela planilha", "⬇ Baixar planilha" (`Banco_Quimicos_EARL_AAAA-MM-DD.xlsx`, aba Químicos, SAP numérico como número) e histórico (`details`).
  - **Gravação:** "Salvar" grava pelo `engQuimGravar`, que compara com o banco e registra novos, alterados e removidos.
- **Planilha:**
  - **Leitura:** `engLerWb` (extraído do `engLerPlanilha`; xlsx, ou CSV em UTF-8/1252). `engQuimLerWb` procura em todas as abas a linha de cabeçalho com SAP + valor (`cogs|valor|custo|us|usd|preço`) e prefere a que tem "Químicos" ou a aba de químicos. Lê até o próximo cabeçalho "SAP" (a tabela de Casing no Forecast) ou 3 linhas vazias. No SAP repetido vale a última linha; linha sem SAP é ignorada e listada.
  - **Prévia:** `renderEngQuimPlan` / `engQuimPlanCalc` mostra:
    - contagens: novos, valor alterado (antes, depois, %), descrição/unidade, sem mudança, só no banco;
    - a escolha "Atualizar e acrescentar" / "Substituir o banco pela planilha" e "Seu nome" (vai para `hoMail.nome`);
    - "Aplicar e salvar" (`engQuimAplicar`), desligado quando nada muda.
- **COGS:** `engCogsIdx` junta `cogsItens` e `quimicos`; no mesmo SAP vale o de `quimicos`. "Custos (COGS)" passou a ser para casing e outros materiais. O BP: 60 químicos em `quimicos` (iguais à base) e 102 casing em `cogsItens`.
- **Exportar e importar:** `quimicos` e `quimHist` vão no export e se juntam por id (no mesmo SAP, fica o alterado por último). A janela de importação mostra "Produtos químicos".
- **Avisos da base atual (8):**
  - unidade diferente do catálogo do EARL: BARITA (TON × bag), CLORETO DE SÓDIO (KG × bag), GOMA XANTANA (LB × bag), MICROESFERAS (KG × lb);
  - valor zero: CFR-6, CFR-6L, LIQUILITE 8000 e FLUORESCEINA (que também tem o SAP provisório "XXX").
- **Limite:** o valor não tem vigência por data. Ao mudar o valor, muda o COGS de todas as operações, inclusive das já lançadas.
- **Testes:** `engenharia/tests/e2e_quimicos.js` (36; 37 com a planilha do BP). A regressão `e2e_engenharia` 62, `e2e_contratos` 75, `e2e_gerencial` 30 e `e2e_bp` 31 passa.

### e6 (cont., 02/11/2026): teste BP vazio, espaço do navegador e cartões do painel

- **Relato:** o `EARL_Engenharia_BP_teste.html` abriu vazio (0 operações) e com os 16 contratos do EARL.
- **Causa** (reproduzida): no Chrome e no Edge, todos os HTML abertos do disco dividem o mesmo localStorage (~5.242.880 caracteres). A simulação v115 sozinha usa ~2,1 milhões ao abrir, e mais com o uso. Sem espaço, o `S.call(...SEED)` falhou calado e o `loadDB` caiu no `SEED_DB` vazio. Se o arquivo for aberto numa pré-visualização, o storage é bloqueado e o app nem abria: o EARL lê o localStorage fora de try em vários pontos.
- **Teste BP** (`montar_bp.py`):
  - **Marca da versão:** o seed ganha `testeBP` (hash do seed); `EARL_BP_SEED`/`EARL_BP_ID` ficam na página e `earlengbp:earl_bp_id` no navegador. Se o guardado não for desta versão, apaga as chaves `earlengbp:` e grava.
  - **Sem espaço:** se não couber, `EARL_BP_SEM_ESPACO` e a etiqueta avisa "este navegador não está salvando".
  - **loadDB:** usa o banco guardado só se `d.testeBP === EARL_BP_ID`; senão, `JSON.parse(EARL_BP_SEED)`, o que funciona sem storage.
  - **Contratos:** `gerar_seed_bp.js` arquiva (`archived`) os outros contratos. Apagar não adianta: a migração recria 6 contratos da semente.
- **Armazenamento bloqueado** (casca do `patch_engenharia.py`): se `localStorage` ou `sessionStorage` lançar erro, entra um storage em memória (`Object.defineProperty(window, …)`) e `EARL_ARMAZ_BLOQUEADO`. `window.EARL_ARMAZ = {P, G, S, R}` expõe as funções originais.
- **Espaço do navegador** (`eng_app.js`):
  - **Medição:** `engEspacoMedir` soma as chaves por prefixo, com cota de 5.242.880.
  - **Aviso:** `renderEngEspacoAviso` aparece na página inicial (antes do painel) quando o uso passa de 85%, quando uma gravação é recusada (`engEspacoFalhou`, chamado no `updateDB`, cuja mensagem de "Granéis & HCl" foi trocada) ou quando o storage está bloqueado.
  - **Tela:** `renderEngEspaco` traz uma tabela por arquivo. "Apagar" só aparece para `earlsimNNN:` e `earlengbp:` (quando não é o próprio arquivo); Engenharia, Gerencial e o EARL sem prefixo nunca.
- **Painel da página inicial:** pedido do Hugo, os cartões ficam na ordem Receita (US$), COGS, Operações, **Receita / operação (US$)** (`ec-pn-rec-op`, receita ÷ operações que contam, sem as de risco 100%; realizado e previsto em separado; `engSomaV` ganhou `nFR`/`nFP`) e Margem. O cartão "Receita em R$" saiu; as tabelas continuam com R$. O Gerencial ainda tem o layout antigo dos cartões.
- **Testes:** `e2e_espaco` 12 (novo), `e2e_bp` 38 (+ só BP ativo, receita/operação, alteração salva, sem espaço, versão anterior, bloqueado), `e2e_contratos` 76, `e2e_quimicos` 36, `e2e_engenharia` 62 e `e2e_gerencial` 30.

### EARL Gerencial g3 (03/11/2026): tabela única com drill-down e filtro por mês

Pedido do Hugo: no Gerencial, em vez de três tabelas (por mês, cliente e região), uma tabela só, com os filtros e drill-down (mês › cliente › sonda › operação…). O filtro de data vai só até o mês.

- **Aba "Receita e margem"** (agora a primeira e a padrão, `S.tab = 'receita'`):
  - `telas.receita` monta uma tabela `t-dd` em árvore a partir de `A.linhas` (o mesmo `valorOp`: realizado + previsto × fator de risco).
  - **Dimensões:** `DIMS` (`mes`, `ano`, `cliente`, `contrato`, `regiao`, `tipoct`, `sonda`, `poco`, `tipoop`, `situacao`), cada uma com `k` (chave), `r` (rótulo) e `cron` (ordem cronológica; as outras vão pela receita).
  - **Níveis:** `S.drill.niveis` (padrão `['mes', 'cliente', 'sonda']`, guardado em `earlger:drill`). As operações vêm sempre depois do último nível.
  - **Estado aberto:** `S.drill.abertos` guarda caminhos `/k1/k2` (`encodeURIComponent`). "Mostrar até" põe `S.drill.mostrar = profundidade`, aplicado no próximo `render`.
  - **Barra "Abrir por":** selects `.dd-sel[data-nivel]`, × `[data-ddrm]` e "＋ nível" `[data-a=ddAdd]`, que pega o próximo de cliente › contrato › sonda › poço…; trocar níveis zera os abertos.
  - **Linhas:** grupo `tr.dd-g.dd-n{d}[data-dd]` e operação `tr.dd-op` (`.fora` no risco 100%). A coluna R$ só aparece se houver valor em R$.
  - Saem `porCli`/`porReg`; `porMes` continua para a aba "Por mês" do Excel.
- **Filtro de período:** `input type="month"` ("Mês de" / "até o mês"); `noPer` compara `AAAA-MM`.
- **Testes:** `e2e_gerencial` 41; `e2e_bp` 41: cada mês do drill-down = Σ RECEITA FINAL / COGS FINAL da planilha; out/2026 › BP › NS-39 com as 4 operações (2 fora); filtro set–out/2026 = US$ 1.586.949,26 em 9 operações.

### EARL Gerencial g4 (03/11/2026): só US$ e gráfico de barras por mês

Pedido do Hugo: tirar a coluna de receita em R$ e deixar só os valores em dólares; permitir ver em gráfico de barras, mês a mês.

- **Indicadores:** sai "Receita em R$". A ordem passa a ser a da Engenharia: Receita US$ · COGS US$ · Operações · Receita / operação (US$) (`k-rec-op`; ÷ operações sem as de risco 100%, realizado e previsto em separado; `soma` ganhou `nFR`/`nFP`) · Margem US$ · Pessoal (homem-dia). Os textos menores não mostram mais R$.
- **Drill-down:** sem a coluna R$; só US$.
- **Gráfico** (`S.vis`, guardado em `earlger:vis`; chave `.vis-tg [data-vis]` no cabeçalho do cartão):
  - `desenharGrafico(A)` desenha um SVG com a largura real de `#graf` (é chamado depois do `innerHTML` e de novo no `resize`).
  - **Meses:** contínuos do primeiro ao último com operação (mês vazio fica com o espaço).
  - **Colunas:** receita realizada (`#2a78d6`) e prevista (`#1baf7a`) empilhadas, com 2px de vão; COGS (`#eb6834`) ao lado. São as 3 primeiras cores do palette de referência do skill dataviz, validadas com `--pairs all`; o verde-água fica abaixo de 3:1, por isso a tabela é a vista acessível.
  - **Marcas:** colunas de no máximo 24px, ponta arredondada de 4px, base reta; grade em linha fina; eixo compacto ("250 mil", "1,5 mi").
  - **Interação:** tooltip por mês (`g-tip`, montado com `textContent`, valor antes do rótulo); foco pelo teclado; clique ou Enter abre o mês na tabela (`S.drill.abertos`, quando o 1º nível é Mês).
- **Mantidos:** os valores em R$ continuam nas abas Contratos, Itens PPU e Operações e no Excel.
- **Testes:** `e2e_gerencial` 46 (cartões, só US$, gráfico, tooltip, guardar a escolha, clique abre a tabela); `e2e_bp` 43 (10 meses no gráfico, fev/2027 vazio, receita e COGS de cada mês = planilha; receita/operação = planilha).

### EARL Gerencial g5 (03/11/2026): drill-down até o item PPU e gráfico sempre visível com tendência

Pedido do Hugo: o drill-down deve ir até o item PPU; e ele não viu o gráfico de barras (estava atrás da chave "Tabela | Gráfico"); quer o gráfico com curva de tendência.

- **Item PPU:**
  - **Linha da operação:** `linhaOp(x, d, cam)` cria a linha com `data-dd` = caminho + `/op:<id>` (abre e fecha como os grupos).
  - **Itens:** `itensOp(x)` usa o PPU do realizado (ou do previsto): `valorUsd`, ou quantidade × `usd`, ou o valor do contrato. Multiplica pelo fator de risco, então a soma dá a receita da operação. Ordem: valor decrescente.
  - **Linha do item:** `tr.dd-it` com item, descrição, quantidade × valor unitário, receita (com "bruto" se houver risco) e % da operação.
  - **Mostrar até:** ganhou "Itens PPU" (`data-ddmostrar = niveis.length + 1`). O cabeçalho termina em "› Operação › Item PPU".
- **Gráfico:**
  - **Cartão próprio:** saiu a chave Tabela/Gráfico (`S.vis`). `cartaoGrafico()` fica sempre em cima da tabela; `S.graf` (`earlger:graf`) liga "Ocultar gráfico" / "Mostrar gráfico por mês". Clique no mês abre o mês na tabela e rola até ele.
  - **Tendência** (`S.tend`, `earlger:tend`): `linear` (mínimos quadrados sobre a receita total de cada mês, com mês vazio = 0) ou `mm3` (média móvel de 3 meses, do 3º mês em diante, com pontos) ou `nenhuma`.
  - **Desenho:** linha de 2px na cor do texto (tracejada na linear) com `clipPath` na área do gráfico; `data-v` guarda os valores para os testes. A legenda tem a chave de linha e some, com aviso, quando há menos de 2 (ou 3) meses. O tooltip mostra o valor da tendência.
- **Testes:**
  - `e2e_gerencial` 50: itens PPU somam a operação; ocultar e mostrar o gráfico e guardar a escolha; legenda sem tendência com 1 mês.
  - `e2e_bp` 48: 13 5/8" Intermed = 18 itens = US$ 827.061,86; DISPUTA SPACER = 7 itens a US$ 0,00 com o bruto; a linear = regressão calculada da planilha; a média móvel = médias da planilha.

### EARL Gerencial g6 (03/11/2026): gráfico por mês, por mês e cliente, e por cliente (barras horizontais)

Pedido do Hugo (ele achou o gráfico): poder ver o gráfico como está e também por cliente no mês, e um gráfico de barras por cliente com os clientes no eixo vertical.

- **Formas de ver** (`S.gmodo`, guardado em `earlger:gmodo`; botões `.g-modos [data-gmodo]` no cartão):
  - **`mes`:** o de antes.
  - **`mescli`:** uma coluna por mês, empilhada por cliente; segmentos `path[data-c][data-v]` com 2px de vão; a tendência vale para as duas formas por mês.
  - **`cli`** (`desenharClientes`): barras horizontais (`barraH`, ponta arredondada à direita). Clientes no eixo vertical, ordenados pela receita; em cada linha, a receita (realizada + prevista) e o COGS; valor compacto na ponta (`.g-vl`); tooltip com receita, COGS, margem, receita/operação e operações. Clique alterna `S.f.cliente` (filtra a página). A seleção "Tendência" some nesta forma.
- **Cores dos clientes** (`coresClientes(C)`): usa as 8 cores do palette de referência (validadas como pares vizinhos), pela ordem da receita total **sem filtro**, para o filtro não trocar as cores. Acima de 8 clientes, do 8º em diante vira "Outros clientes" (cinza).
- **Código comum:** `legenda(itens)` e `dica(box)` montam a legenda e o tooltip por DOM (`textContent`) para as três formas. A legenda saiu do HTML fixo e vai para `#g-leg`.
- **Testes:**
  - `e2e_gerencial` 60: arquivo com 3 clientes montado no teste, que confere as cores fixas, a soma por mês, a ordem e os valores por cliente, os tooltips, o clique que filtra, a cor que se mantém com o filtro e a forma guardada.
  - `e2e_bp` 50: por mês e cliente = 9 meses só BP, somando a RECEITA FINAL; por cliente = BP US$ 4,4 mi.

### EARL Gerencial g7 (05/11/2026): Receita por mês em matriz, como o "Relatório Receita" do Excel

Pedido do Hugo (foto da planilha "Relatório Receita": clientes nas linhas, trimestre › mês › Receita/COGS nas colunas, segmentadores de Ano, Contrato, Cliente, Mês, Quarter e Tipo Receita). Ele escolheu "visão igual no Gerencial", mantendo a tabela de drill-down.

- **Aba nova `matriz`** ("Receita por mês (matriz)", logo depois de "Receita e margem"; `telas.matriz`):
  - linhas `NIV_MX` = Cliente › Contrato › Sonda › Poço, e embaixo as operações. `arvoreMx(A, abrir)` percorre a árvore; `abrir(d, caminho)` vem da tela (`S.mx.abertos`/`S.mx.mostrar`, padrão: abre os clientes até o contrato) ou do Excel (tudo aberto);
  - colunas `colunasMx(A)`: só os meses com operação, agrupados em trimestres (`T1/2026`), cada mês com Receita | COGS, o total do trimestre (`.mx-q`, verde) e o Total (Receita, COGS, Margem). `somaMx`/`triMx` somam `x.rU`/`x.cU` (já com o risco) por mês;
  - célula vazia = sem operação no mês; risco 100% = linha cinza com 0,00. Cabeçalho (`thead` sticky) e 1ª coluna (`.mx-rot` sticky) fixos; o quadro `.mx-wrap` rola (máx. 72vh);
  - cliques: `[data-mx]` abre/fecha, `[data-mxmostrar]` = mostrar até (0 Cliente … 4 Operação).
- **Filtros novos no topo:** `Ano` e `Trimestre` (`S.f.ano`, `S.f.tri`, em `filtrar().noPer`, com `triDe(m)`). Valem para todas as abas e os indicadores. "Tipo Receita" não existe nos arquivos: o mais perto é "Tipo de contrato".
- **Excel:** `abaMatriz(A, abrir)` monta a planilha (cabeçalho em 3 linhas mescladas, colunas Nível + Cliente…Operação, números `#,##0.00`). "⬇ Excel desta tabela" (`excelMatriz`) baixa como está na tela; o Excel consolidado ganhou a aba "Receita por mês" (2ª aba, tudo aberto). `baixarXlsx(wb, nome)` é o download comum.
- **Testes:**
  - `gerencial/tests/e2e_matriz.js` 35: dados sintéticos, conferência célula a célula contra conta própria, abrir/fechar, filtros, Excel, celular;
  - `e2e_gerencial` 60 (lista de abas do Excel atualizada);
  - `e2e_bp` 50;
  - com o arquivo real do BP + 3 clientes, o Total geral da matriz = indicadores (US$ 6.796.331,22 de receita; US$ 1.455.836,59 de COGS).

### EARL Gerencial g8 (05/11/2026): a matriz no lugar da tabela, visão por ano, cards dos quartos, período numa caixa só

Pedido do Hugo: não criar aba nova, e sim pôr a matriz no lugar da tabela "Receita, COGS e margem"; tirar o cartão Pessoal (homem-dia) e redistribuir os outros; visão por ano, com cards dos quartos e do total do ano; "quarto" no lugar de "trimestre" (Q1… no lugar de T1…); o filtro de mês numa caixa só (mês inicial e final), com o quarto sobressaindo ao mês.

- **Aba "Receita e margem"** (`telas.receita`): `cartoesQuartos(C)` + gráfico + `cartaoMatriz(F, A)`. Saíram a aba `matriz` (quem tinha `earlger:tab = matriz` cai em `receita`) e todo o drill-down antigo (`DIMS`, `S.drill`, `earlger:drill`, `.t-dd`).
- **Matriz:** mesma da g7, com quartos `Q1/2026` (`colunasMx`, `quartoMx`) e um nível a mais, o **Item PPU** (`itensOpMx`; a operação com itens abre/fecha por `data-mx` = caminho + `op:<id>`; "Mostrar até" vai de 0 Cliente a 5 Item PPU). Linha de item: só receita, COGS e margem em branco (`celulasMx(t, qs, semCogs)`). Células de mês têm `data-mes`; clique no mês do gráfico (`S.mxVer` → `verMesNaTabela`) destaca a coluna (`.mx-hl`) e rola até ela. Total = "Total <ano>".
- **Cards dos quartos** (`.qc`, `data-q` 1–4 e '' para o ano): somam o ano com os filtros de cliente/contrato/região/tipo, sem quarto/mês (`filtrar(C, true)`). Clique escolhe o quarto (de novo, ou no total, volta ao ano todo) e limpa os meses.
- **Filtros** (`S.f = {ano, tri, mIni, mFim, cliente, contrato, regiao, tipo, busca}`; `filtrar().noPer`): ano obrigatório (`anosDe`, `anoPadrao` = ano de hoje ou o mais recente; sem "Todos"); quarto (`tri`) vale no lugar dos meses e limpa `mIni/mFim`; mês numa caixa só (`.mes-box` → `popMes()`, `data-mesb`: 1º clique = início, 2º = fim, inverte se vier antes; clique fora ou Esc fecha; com quarto, a caixa fica `disabled`). "Limpar filtros" mantém o ano.
- **Cartões:** 5 (sem `k-hd`), `grid-template-columns:repeat(5,1fr)`; no celular a Margem ocupa a linha toda.
- **Excel:** "Excel desta tabela" = `EARL_Gerencial_receita_<ano>[_período]_<data>.xlsx`, aba "Receita <ano>", coluna "Item PPU"; o consolidado tem a aba "Receita <ano>" (tudo aberto) e vale para o ano/filtros escolhidos.
- **Testes:** `e2e_matriz` 46 (reescrito para a visão por ano), `e2e_gerencial` 62, `e2e_bp` 56 (agora ano a ano: 2026 e 2027 somam a planilha; cards dos quartos; meses da matriz; itens PPU; período e quarto; gráfico de ago–dez/2026).

### EARL Gerencial g9 (05/11/2026): cards dos quartos mais baixos e com cara de filtro

Pedido do Hugo: nos cards dos quartos e do ano, tirar margem e operações, deixar o card mais baixo e deixar claro que são filtros.

- `cartoesQuartos`: cada card só com rótulo (`.qc-l`), receita e COGS; ~79 px de altura (antes ~180), `padding:8px 12px`, valor em 19px.
- Filtro: o clique já filtrava (g8). Agora o card mostra "clique para filtrar" ao passar o mouse (`.qc-dica`, opacidade 0 → 1), "filtrando ✕" no quarto escolhido (`.qc-f`) e "ver o ano todo" no card do ano quando há quarto ou meses escolhidos; `aria-pressed` e `title` dizem o mesmo.
- Testes: `e2e_matriz` 48 (altura ≤ 90 px, só receita/COGS, avisos de filtro), `e2e_gerencial` 62, `e2e_bp` 56.

### EARL Gerencial g10 (05/11/2026): registros por data, aba "Comparar registros" e Receita/COGS/Margem nos gráficos

Pedido do Hugo: botão para registrar as informações e uma aba para comparar as alterações entre registros (% de receita e COGS em gráficos e numa tabela como a matriz); registros por data, sobrescrevendo na mesma data e removendo quando preciso; nos gráficos, escolher só receita, só COGS, receita e COGS ou margem.

- **Registros** (`S.regs`, `earlger:registros_v1`, `lerRegs`/`gravarRegs`): `montarFoto(C)` guarda todas as operações (sem filtros) em formato compacto — `cts: [[id, nome, cliente, região, tipo]]`, `ops: [[ctIdx, opId, sonda, poço, operação, data, realizada, risco, receita, COGS, SO]]` (US$ com risco, `valorOp` com período livre, 2 casas). Registro = `{v:1, data, em, obs, cts, ops}`, um por data. Janela `#dlg` (`abrirRegistrar`/`atualizarDlg`/`salvarRegistro`): data (padrão hoje), observação, aviso e botão "Sobrescrever" quando a data já existe; Esc/clique fora fecham; armazenamento cheio = aviso e nada muda. `removerRegistro` (confirm), `exportarRegs`/`importarRegs` (`#inReg`; mesma data fica o `em` mais novo).
- **Aba `cmp`** (`telas.cmp`): `linhasReg(reg)` expande a foto (cache por objeto), `filtraLinhas` aplica os filtros do topo (`periodoOk` agora é a função única de período, usada também por `filtrar`). Base/Comparar (`S.cmp.a/b`, `cmpPadrao`: penúltimo × último, ou o único × Agora; "agora" = `montarFoto` dos arquivos carregados). Cards (`vMed`, `pctVar`, `fPct`, `fDelta`, `clsVar`: COGS que sobe = desfavorável). Gráficos `desenharEvolucao` (uma coluna por registro + Agora, % sobre o anterior) e `desenharVarMes` (Δ% por mês; "novo" quando a base é 0; traço no zero quando não mudou); clicar num mês da variação destaca a coluna na tabela. Tabela `arvoreCx`/`celulasCx` (meses: comparado + Δ%; total: base, comparado, Δ US$, Δ%; operações ligadas por contrato+id com `statusOpCx`; "só o que mudou"); `excelComparacao`.
- **Mostrar nos gráficos** (`S.gmet` = rec/cogs/ambos/mg, `earlger:gmet`; `seletorMet`): `desenharGrafico` e `desenharClientes` reescritos com `escala()` (aceita negativos), `colunaZ`/`colunaBaixo`/`barraHEsq`; tendência sobre a medida escolhida (`tendRot`). "Receita e COGS" é o gráfico de antes.
- **Testes:** `e2e_registros` 54 (novo), `e2e_matriz` 48, `e2e_gerencial` 62, `e2e_bp` 56.

### EARL Gerencial g11 (05/11/2026): ordem e seleção de itens nas tabelas

Pedido do Hugo: em todas as tabelas das abas Contratos, Itens PPU, Químicas etc., ordenar crescente/decrescente e selecionar itens isolados.

- **Componente único** `tabelaF(id, cols, rows, {cls, tr, rod})` (substitui `tabela()` nessas abas; `tabela()` ficou só na lista de registros): `cols = [{t, h, v, f, n, cls, st}]` — `h` = HTML da célula, `v` = valor da ordem (vazio sempre no fim; números e texto `localeCompare` pt numérico), `f` = rótulo(s) da seleção (pode ser lista: Contratos de uma química; Data = mês). Estado `S.tf[id] = {s, d, f: {coluna: [rótulos]}}`, em memória. `rod(vis)` recebe só as linhas visíveis (totais novos em Itens PPU e Operações; `somaT` soma os `t` dos contratos).
- **Cabeçalho:** `[data-tfsort]` (clique alterna ▲/▼), `[data-tff]` abre o painel, `[data-tfclr]` limpa. Painel `#tfPop` (`abrirFiltroTab`, DOM próprio, posição absoluta pela página): ↑/↓, busca, (Selecionar tudo) com estado intermediário, itens com contagem e "só este", Mostrar todos / Cancelar / Aplicar (desligado sem nada marcado); a lista usa as linhas filtradas pelas outras colunas (`filtrarTf(..., menos)`). Fecha com Esc, clique fora e a cada `render()`.
- IDs: `cts`, `ppu`, `quim`, `cas`, `pes`, `ops`, `fontes`.
- **Testes:** `e2e_tabelas` 42 (novo), `e2e_registros` 54, `e2e_matriz` 48, `e2e_gerencial` 62, `e2e_bp` 56.

### EARL Gerencial g12 (05/11/2026): comparar vários registros, isolar Receita/COGS/Margem e compartilhar em HTML

Pedido do Hugo: comparar mais de dois meses (registros) ao mesmo tempo; no comparativo, isolar só receita, só COGS ou só margem; exportar um HTML com a mesma interatividade para mandar por e-mail.

- **Vários registros:** `S.cmp = {base, sel: [registros comparados], abertos, mostrar, soMud}` (antes `a`/`b`). `cmpPadrao` (penúltimo × último, ou o único × Agora); `[data-cmp="base"]`, chips `[data-cmpsel]`, `cmpTodos`. Lados: 0 = base, 1..n = comparados (`somaCx(ls, nL)` → `t.s[lado]`); `celulasCx` (meses/quartos: valor + Δ% de cada comparado; total: base + valor/Δ US$/Δ% de cada), `arvoreCx` (operações por contrato+id; `statusOpCx(a, b)` por comparado, "—" quando não existe nos dois), `excelComparacao` (mês: base + valor/Δ% de cada; total: base + valor/Δ US$/Δ%). Gráficos: `desenharEvolucao` (só os registros escolhidos, % sobre a base) e `desenharVarMes(box, d, k)` — um gráfico por medida (`.g-var-box[data-k]`), barra por registro (`PAL_REG`; com um só comparado, a cor da medida).
- **Isolar:** cards só das medidas de `MEDIDAS[S.gmet]` (ambos → r, c, m) + Operações; o seletor "Mostrar" está no topo da aba, em cada gráfico e na tabela.
- **Compartilhar:** `montarCompartilhado(levarRegs, soFiltro)` clona o documento, limpa `#app`/avisos/janelas e põe `<script type="application/json" id="earlger-dados">` com `{tipo: 'EARL-Gerencial-Compartilhado', versao, geradoEm, soFiltro, pacotes, registros, estado: {tab, f, gmet, gmodo, tend, graf, cmp}}`. Na abertura, `DADOS_EMB`/`COMPARTILHADO`: dados de dentro do arquivo, `gravar`/`gravarRegs`/`processar`/drop desligados, estado aplicado antes do 1º render, faixa `.sh-faixa`, sem botões de carregar/registrar/remover. Janela `abrirCompartilhar` (levar registros; só os contratos do filtro — também filtra e remapeia os `cts` dos registros; Para/Assunto/Mensagem) e `compartilhar('html'|'zip'|'eml')` (.eml multipart com `X-Unsent: 1`, assunto em `=?UTF-8?B?…?=`, anexo base64 em linhas de 76).
- **Testes:** `e2e_compartilhar` 27 (novo), `e2e_registros` 66 (3 registros), `e2e_tabelas` 42, `e2e_matriz` 48, `e2e_gerencial` 62, `e2e_bp` 56.

### EARL Gerencial g13 (05/11/2026): 15 linhas com rolagem e Itens PPU em US$

Pedido do Hugo: nas tabelas das abas Receita, Comparar registros, Contratos, Itens PPU etc., só 15 linhas visíveis, com rolagem vertical e horizontal; em Itens PPU, "Valor vigente" vira "Preço unitário" ao lado de "% usado"; consumido = só operações concluídas, lançado no período = o da seleção, a realizar = previsto não concluído, cada um com o valor total em US$ (realizado, seleção, a realizar e projetado = realizado + a realizar); sem coluna em R$; o preço unitário mostra US$ e R$.

- **15 linhas:** todo quadro de tabela tem a classe `.tw15` (`tabelaF`, `tabela`, matriz e comparação). `ajustarTw15()` (no fim de `render()` e ao redimensionar) mede cabeçalho + 15 primeiras linhas + total + barra horizontal e põe o `max-height`; com até 15 linhas, sem limite. `thead` sticky em cima, `tfoot` sticky embaixo, barras de rolagem visíveis (`::-webkit-scrollbar`, `scrollbar-color`).
- **Itens PPU** (`agregar` → `A.ppu`): por contrato e item, `cons/consU` (realizado de todas as operações concluídas do contrato), `per/perU` (concluídas com data do serviço no período), `aR/aRU` (previsto das não concluídas, todo o contrato, × `fatorOp`), `proj/projU` = cons + aR. US$ pela linha do arquivo (`valorUsd`, preço da data da operação) ou qtd × preço do item (`valUsd`). Colunas: Contrato, Item, Descrição, Unid., Contratado, Consumido, Saldo, % usado, Preço unitário (US$ e R$), Realizado US$, Lançado no período, Seleção US$, A realizar, A realizar US$, Projetado, Projetado US$; total das 4 colunas em US$ das linhas visíveis. Aba "Itens PPU" do Excel consolidado com as mesmas colunas (preço em US$ e R$ separados).
- **Câmbio:** o Engenharia guarda, por item do contrato, o preço em US$ e em R$ (com os reajustes); não há taxa de câmbio por data. Se o R$ tiver de sair do US$ pela taxa da data da operação, isso é uma mudança no Engenharia (tabela de câmbio por data) — **pendente**, a combinar com o usuário.
- **Testes:** `e2e_tabelas` 53, `e2e_registros` 66, `e2e_matriz` 48, `e2e_compartilhar` 27, `e2e_gerencial` 62, `e2e_bp` 56; Engenharia: `e2e_engenharia` 62, `e2e_contratos` 76, `e2e_quimicos` 36, `e2e_espaco` 12.

### e7 (08/11/2026): inventário das sondas e planilhas separadas para o Painel de Compras

Pedido do Hugo: "eu uso esse app [Painel de Compras] para a análise de compra de aditivos. eu normalmente importo uma planilha com a aba compilado geral e DAR... como agora estamos utilizando uma versão HTML offline para a engenharia... Crie no app da engenharia uma aba para que seja possível inserir o inventário real de produto químico de cada sonda daquele contrato e... uma exportação dessas informações e das informações de consumo de produtos químicos, casing equipment e pessoal, separadamente. Depois... revise o painel de compras para que eu passe a utilizar as informações extraídas ao invés da importação da planilha no modelo antigo."

O código novo está em `engenharia/eng_inventario.js`, inserido pelo patch depois do `eng_quimicos.js`. A versão é `EARL Engenharia e7 (base v115)`.

- **Dados:** `db.invSondas = [{id, rigId, sonda, ctId, data, por, obs, itens:[{sap, nome, unid, qtd}], criadoEm, atualizadoEm}]`. Cada registro é uma contagem física de uma sonda numa data.
  - A mais recente de cada sonda é o inventário atual. Vale entre contratos, porque o inventário é da sonda.
  - Mesma sonda e mesma data: a contagem nova substitui a antiga, depois de confirmação.
  - O exportar/importar dados leva as contagens (`engResumoDb.inventarios`, linha "Contagens de inventário das sondas"). No "juntar", vale a contagem com o `atualizadoEm` mais novo.
- **Aba "Inventário das sondas"** (`planView 'inv'`, `renderEngInventario`), no contrato e na Visão geral:
  - **Sondas do contrato** (`engInvRigsDoCt`): as das operações do contrato (`engGerOps`), as que já têm contagem lançada nele e as cadastradas com o contrato (campo `contract` da sonda, por nome ou número).
  - A Visão geral junta as sondas de todos os contratos. O filtro "Sonda" da barra vale aqui.
  - **Tela:** cartões com os KPIs (sondas, com contagem, contagem com mais de 30 dias, produtos a bordo). Um cartão por sonda (última contagem, há N dias, responsável, ＋ Nova contagem, ✎ Editar e Histórico), "＋ Contagem de outra sonda…" e a matriz "Inventário atual" (produtos × sondas, com total, busca e Excel).
- **Contagem** (`engInvAbrir`/`renderEngInvEd`/`engInvSalvar`):
  - **Campos:** data, responsável (padrão `hoMail.nome`), contrato e observação. Uma linha por produto: SAP, produto, unidade, contagem anterior, quantidade a bordo e diferença.
  - **Catálogo** (`engInvCat`): o `chemCatalog` do EARL (o mesmo das operações) mais o banco de Químicos.
  - **Começo:** a primeira contagem começa com os produtos das operações futuras da sonda (`engInvPrevistos`), sem quantidade. As seguintes começam com a última contagem.
  - **Ferramentas:** "＋ Produto" (datalist SAP — nome), "⇩ Produtos previstos nas operações", "⬆ Carregar planilha" e "⬇ Planilha / modelo".
  - **Planilha** (`engInvLerPlanilha`): acha as colunas SAP e de quantidade pelo nome. Aceita a aba DAR antiga (usa a coluna da sonda) e o arquivo de inventário do app (filtra pela coluna Sonda).
  - **Validação:** data, SAP repetido e quantidade negativa ou inválida. Produto sem quantidade fica fora.
  - **Registro:** a gravação e a exclusão ficam no log.
- **⬇ Exportar planilhas** (`abrirEngExp`/`renderEngExp`/`engExpMontar`): botão na barra e na aba.
  - **Contratos:** o padrão é o contrato aberto, ou a última escolha (`db.expCfg`). "Engenheiro responsável" grava em `hoMail.nome`.
  - **Arquivos:** 4 botões, um por planilha, mais "⬇ Baixar as 4 planilhas". Cada .xlsx tem a aba de dados e a aba **"Sobre"**, com o Tipo `EARL-Eng-Inventario`/`EARL-Eng-Quimicos`/`EARL-Eng-Casing`/`EARL-Eng-Pessoal`, gerado em, engenheiro, app e contratos.
  - **Formato:** datas como número de série do Excel com formato dd/mm/aaaa (não dependem do fuso); autofiltro.
  - **Colunas comuns de operação** (`ENG_EXP_CAB_OP`): Contrato, Cliente, Sonda (`nomePetrobras` ou nome), Nome da sonda, Poço, Operação (`engExpOpTxt`: tipo + revestimento), Data da operação, Duração (dias), Situação (Concluído = com `ppuCons`; senão Previsto), Contingência, Risco (%) (`riscoRec`, 0–100), SO, WBS e ID da operação. As canceladas não entram.
  - **Inventário:** aba Inventário com a última contagem de cada sonda dos contratos; sonda sem contagem sai com "(sem contagem)". Aba Histórico com todas as contagens.
  - **Consumo de químicos e Casing:** SAP, Produto/Descrição, Unidade, Qtd. prevista (`chems`/`casingNeeds`), Qtd. realizada (`ppuCons.quim`/`cas`, só nas concluídas) e Data do serviço. Um produto só lançado entra com previsto 0. Operação sem item sai numa linha "(sem produtos químicos)".
  - **Pessoal:** função, pessoas, dias e homem-dia previstos (pessoas × duração) e lançados (`ppuCons.pes`).
- **Painel de Compras (repositório `hugoregiani/painel-compras-quimicos`):**
  - **Quadro "Engenharia"** em Carregar Dados: vários arquivos de uma vez. O Consumo de químicos vira `raw.operacoes` e o Inventário vira `raw.darPorSonda`, nos mesmos formatos do Compilado Geral e do DAR, então o resto do painel não mudou.
  - **Regras da leitura:**
    - para cada contrato vale o arquivo mais novo;
    - para cada sonda, a contagem mais recente;
    - cada operação ganha um `col` fixo, calculado de Contrato + ID;
    - as unidades são convertidas pelo Cadastro do painel (por exemplo, cloreto de potássio em "bag" vira KG ×25).
  - O Forecast antigo continua aceito. A ferramenta local também lê as planilhas.
  - Os detalhes estão no `CLAUDE.md` e no `PROMPT_CONTINUIDADE.md` daquele repositório. **Se mudar as colunas das planilhas aqui, mude a leitura lá** (`COLUNAS_ENGENHARIA`).
- **Testes:**
  - **Engenharia:** `tests/e2e_inventario.js`, 54 verificações:
    - sondas do contrato;
    - primeira contagem com os previstos e a segunda com a anterior e a diferença;
    - validação e mesma data substituindo;
    - planilha DAR antiga e do app;
    - outra sonda, histórico, excluir e matriz;
    - as 4 planilhas conferidas célula a célula;
    - exportar/importar dados, recarga e celular.
  - **Regressão:** `e2e_engenharia` 62, `e2e_contratos` 76, `e2e_quimicos` 36, `e2e_espaco` 12, `e2e_bp` 56; Gerencial: `e2e_gerencial` 62, `e2e_matriz` 48, `e2e_registros` 66, `e2e_tabelas` 53, `e2e_compartilhar` 27.
  - **Painel de Compras:**
    - `engenharia.js` 36: o mesmo cenário pelo Forecast e pelas planilhas dá números idênticos;
    - `engenharia_bp.js` com o BP: o consumo exportado do teste BP bate com a aba Forecast da planilha original, nas 27 operações e 201 quantidades (com a conversão de unidade);
    - os anteriores passam.
- **Pendências:**
  - o inventário é lançado à mão ou por planilha; quando o EARL completo estiver online, ele pode vir do DAR da página da sonda (`rigBordo`);
  - os textos novos não estão em EN/ES;
  - a conversão de unidade no Painel é feita ao processar. Ao cadastrar um ⇄ novo lá, é preciso reprocessar.

### EARL Gerencial g14 + EARL Engenharia e8 (09/11/2026): Receita e margem na Engenharia, vários quartos, prévia da seleção e arquivar/apagar contrato

Pedido do Hugo: "Inclua no app da engenharia a opção de apagar e/ou arquivar o card de um contrato. Substitua a seção de receita e cogs do app da engenharia pela seção receita e margem do app gerencial, transporte tudo, os cards dos quartos, o gráfico e a tabela. Puxe também os filtros iguais ao do gerencial e permita que eu selecione mais de um quarto, como está a seleção de meses do gerencial, apenas faça uma correção, ao selecionar o primeiro mês ou quarto, ao caminhar com o cursor sobre os demais meses sobreie a prévia da seleção final. Faça essa alteração no app gerencial também."

- **Gerencial g14** (`gerencial/gerencial.html`):
  - **Quarto (início e fim):** `S.f.qIni`/`S.f.qFim` no lugar de `S.f.tri`. A caixa `.q-box` abre `popQuarto()`, com os botões `[data-qb]`: um clique no quarto inicial e outro no final (`S.qPop`/`S.qPasso`, como os meses). `periodoOk` aceita o intervalo de quartos, e o quarto continua valendo no lugar dos meses.
  - **Cards dos quartos:** clique escolhe um quarto (clique de novo tira); Shift+clique soma do já escolhido até o clicado.
  - **Arquivo compartilhado antigo:** com `tri`, vira `qIni`/`qFim`.
  - **Prévia:** depois do primeiro clique, a grade (`.mes-grid`/`.q-grid`) ganha `data-ini`. O `mouseover` chama `previa()`, que marca `.pv`/`.pv-ponta` do inicial até o mês ou quarto sob o cursor, e o `mouseout` limpa.
  - **Modo embutido (`EMB`):** liga quando há `<script id="earlger-embutido">`.
    - O xlsx vem de `window.parent`; os dados vêm de `window.parent.engGerDados()`, e `window.earlGerAtualizar()` recarrega.
    - Sem cabeçalho, título, barra de arquivos, abas, registros e arrastar arquivos.
    - As preferências usam o prefixo do arquivo da Engenharia + `ger:` (`CHV`/`PREF_EMB`).
    - `ajustarAltura()` ajusta o iframe à altura do conteúdo (ResizeObserver). O resize só redesenha quando muda a largura.
  - **Celular:** a dica "clique…" dos cards some.
  - `VERSAO` g14.
- **Engenharia e8:**
  - **Seção Receita e margem** (`renderEngPainel` novo em `eng_contratos.js`): `<iframe srcDoc={ENG_GER_HTML}>`.
    - O `patch_engenharia.py` embute o `gerencial.html` sem as bibliotecas, com logos `data:,` e o marcador `earlger-embutido`, escapando `</` e `<!--`.
    - `window.engGerDados()` devolve `engPacoteGerencial` de todos os `engContratos` (não arquivados).
    - Um `useEffect([db, engContratos])` chama `earlGerAtualizar`.
    - "Recolher"/"Mostrar" fica guardado em `eng_painel_ger_v1`.
    - O painel antigo (`engPn`, `engValorOp`, `engSomaV`, filtro "situação" e as tabelas por mês e por contrato) saiu.
  - **Card do contrato** (`engCtMenu`/`engCtArquivar`/`engCtApagar`, injetado no card pelo patch): botão "⋯", com fecha-ao-clicar-fora.
    - **Arquivar:** `archived:true`, depois de confirmação.
    - **Apagar:** tira o contrato, as operações dele (`pjDoContrato`) e os handovers só delas (`opIds`), e limpa `gerCfg`/`expCfg`. Com operações, exige digitar APAGAR (`askConfirm` com `input`).
    - **Não voltar ao reabrir:** o id vai para `db.ctApagados`, e `engQuimMig` (depois do `migrateDB`) tira esses ids. Sem isso, a semente recriaria o contrato pelo número.
  - **Versão:** `EARL Engenharia e8 (base v115)`.
- **Testes:**
  - **Gerencial:** `e2e_matriz` 59 (vários quartos, prévia nos quartos e meses, Shift+clique), `e2e_gerencial` 62, `e2e_registros` 66, `e2e_tabelas` 53, `e2e_compartilhar` 27.
  - **Engenharia:** `e2e_painel` 23 (novo), `e2e_contratos` 75 (a seção nova com os números de antes), `e2e_engenharia` 62, `e2e_quimicos` 36, `e2e_espaco` 12, `e2e_inventario` 54.
  - **BP:** `e2e_bp` 57. A seção Receita e margem dá 2026 + 2027 = Σ RECEITA FINAL e COGS FINAL, com realizado/previsto e meses; os cenários sem espaço e com armazenamento bloqueado também passam.
- **Diferenças para o painel antigo:**
  - um ano por vez, como no Gerencial; o total de todos os anos é a soma;
  - sem o filtro "situação": realizado e previsto aparecem nos cartões;
  - clicar no contrato não abre mais a aba "Consumo e receita" (o card do contrato faz isso).
- **Pendências:** desarquivar ainda é pelo Contratos ("Mostrar arquivados" → abrir → Desarquivar → Salvar).

### EARL Engenharia e9 + EARL Gerencial g15 (09/11/2026): sem o card "Total do ano" na Engenharia

Pedido do Hugo: "Eu vi que tem 2 valores de total receita na engenharia em vermelho, se for informação duplicada pode excluir a da linha de baixo mantendo somente os cards dos quartos".

- **Gerencial g15:** no modo embutido (`EMB`), `cartoesQuartos` não desenha o card do total do ano (`data-q=""`). `html.emb .qcards` tem 4 colunas (2 no celular). Fora do modo embutido, nada muda: o Gerencial mantém o card.
- **Engenharia e9:** só a versão e a seção embutida nova.
- **Como voltar ao ano todo na Engenharia:** clique de novo no quarto escolhido, use "Todos (ano todo)" na caixa do quarto ou "Limpar filtros". Com o ano todo, o cartão vermelho "Receita em US$" é o total do ano.
- **Testes:**
  - Engenharia: `e2e_painel` 23, `e2e_contratos` 75 (4 cartões, sem o do ano), `e2e_engenharia` 62, `e2e_quimicos` 36, `e2e_espaco` 12, `e2e_inventario` 54;
  - BP: `e2e_bp` 58;
  - Gerencial: `e2e_gerencial` 62, `e2e_matriz` 59, `e2e_registros` 66, `e2e_tabelas` 53, `e2e_compartilhar` 27.

---

### Contratos reais pré-carregados (09/11/2026): um EARL Engenharia por planilha — pasta `engenharia/contratos_reais/`

Pedido do Hugo: "Preciso que recrie um HTML para cada arquivo em anexo, como já fiz o teste da BP. Preciso que os arquivos HTML venham carregados com as informações para que eu compartilhe com outros usuários. … na aba forecast vc encontrará todas as informações das operações, consumos etc e na aba banco de dados contrato as informações do contrato. Cada arquivo contempla um contrato apenas, com exceção dos arquivos CE e DC … crie os contratos separadamente mas mantenha um arquivo HTML somente para cada um desses arquivos."

- **Arquivos (só scripts no repositório; as planilhas e os HTML têm dados reais e ficam fora):**
  - `leitor_planilhas.js`: lê as abas "Forecast" e "Banco de dados contratos" (no Node com o pacote xlsx ou dentro do app com o XLSX dele) e devolve o modelo: contratos (itens, preço inicial e reajustes), operações, químicos, casing e avisos;
  - `gerar_html.js <planilha> <NOME> <EARL_Engenharia.html> <saída.html> [relatório.json]`: abre o app no Chromium, monta o banco, grava, reabre, confere cada operação pelo pacote do Gerencial (`window.engGerDados`) e embute o banco no HTML (prefixo `earleng<nome>:`, etiqueta azul "<NOME> · dados da planilha … · Reiniciar", marca `earlPlanilhaId`, `EARL_VERSION` + " · <NOME>"; mesma ideia do `montar_bp.py`);
  - `e2e_contratos_reais.js <pasta das planilhas> <pasta dos HTML> [NOMES] [--telas pasta]`: 16 verificações por arquivo (96 nos 6);
  - `README.md` com as regras.
- **Dois formatos de planilha:**
  - **por colunas** (PA, BW, BDII, Shell — como o BP): rótulos na coluna F, uma operação por coluna; Banco com a linha "Data:" e blocos de 6 colunas por ano (Ano 1, Ano 2, RENECOM…); preço do bloco = Receita CMT (US$), ou US$ × Rev. Share (BW não tem CMT);
  - **por linhas** (CE, DC): uma linha por item cobrado, vários contratos (coluna "Contrato"); Banco com preço inicial (US$, Receita CMT ou R$ ÷ câmbio 5,0181 inferido das linhas) e "Data reajuste / Índice / Valor reajustado" (índice acumulado sobre o preço inicial). A RECEITA FINAL da linha = (Receita Manual, se houver, senão quantidade × preço) × (1 − risco); o COGS = COGS Manual × (1 − risco). As linhas viram operações agrupando contrato + sonda + poço + data + situação + risco + SO (DC: 436 linhas → 218 operações; CE: 32 → 15).
- **Contratos:** só os que têm operação no Forecast (Tenaris DS só no Banco do CE e Baker DS só no Banco da DC ficam de fora, com aviso). Contrato que já existe no EARL é reaproveitado pelo número ou pelo nome (P&A; Carolina, Deepwater Aquila, DS-04, ODN-I, Takatsugu J, Tidal Action) e **mantém o número do EARL**: o `migrateDB` recria os contratos de `CONTRATOS_SEED` pelo número, e com o número da planilha (5900.0127108.24.2) o P&A aparecia duplicado. Os outros contratos do EARL ficam arquivados. Tipo: por colunas = serviço; por linhas = venda direta (" DS"), spot ("SPOT"), drilling contractor ou serviço, pelo tipo de receita. Sem cliente (Mero 4) = "Sem cliente".
- **Preços:** o preço inicial e cada ano/reajuste do Banco viram os reajustes do contrato no EARL (com a data e "Ano N (planilha X)"). Item só no Forecast entra com o preço do Forecast (aviso). Sem arredondar os preços (arredondar para 4 casas dava diferença de US$ 0,08 em operações grandes do BDII).
- **Receita e COGS iguais aos da planilha — ajustes:** o app calcula quantidade × preço do contrato na data. Quando a planilha difere (câmbio do mês já faturado no PA e no BDII de jan a set/2026; itens não cobrados; créditos de NPT; valores manuais; reajuste previsto no BDII a partir de mai/2027; COGS informado das vendas do CE; COGS realizado diferente no BDII), a diferença entra na operação: receita pelos itens PPU `AJ+` (US$ 1) e `AJ−` (US$ −1) com a quantidade = valor; COGS por `AJ-QUIM±` (químicos) e `AJ-CE±` (casing) em Custos (COGS), US$ ±1. Concluída: só no consumo lançado; prevista: no planejado. O Painel de Compras ignora os `AJ-` (SAP não numérico). Com risco 100% a planilha zera tudo; aí fica o calculado, sem ajuste.
- **Sondas:** pelo nome/código, sem zero à esquerda (DS-04 = DS-4/NS-54), por "contém" (KG2 = Dhirubhai Deepwater KG2) ou pelo nome do contrato (West Carina_24 → West Carina, que ganha o NS-48). Criadas: NS-51 e NS-57 (PA), V247 (BW). Sem sonda: vendas do CE, Câmbio/COPQ, Mero 4, Perenco, Tenaris DS e a "Frente" do PA (12). "Commander NS-40" (Drill Quip) → NS-40.
- **Tipo de operação** (`tipoOperacao`): LWO, HWO, PWC, Abandono, Squeeze, Top-job, Disponibilidade (inclusive "Disponbilidade" e "PARCIAL_…"), Cimentação primária + revestimento (primeiro tamanho da lista do EARL na descrição: "Rev 11 7/8 x 10 3/4" → 10 3/4"); o resto → Outros com a descrição (20 letras). Vendas do CE: "Venda direta"/"Serviços".
- **Resultado** (receita e COGS = planilha em todas as operações):
  - PA: 1 contrato (P&A), 105 operações (83 concluídas), US$ 7.646.930,14 / COGS 328.640,15, 71 com ajuste de receita;
  - DC: 23 contratos, 218 operações, US$ 28.248.137,63 / COGS 0;
  - CE: 5 contratos, 15 operações (2025 e 2026), US$ 959.688,51 / COGS 434.571,41;
  - BW: 1 contrato (Maromba), 18 operações (2026–2028), US$ 1.578.360,62 / COGS 437.335,88;
  - BDII: 1 contrato (BD II), 148 operações (68 concluídas), US$ 14.951.595,10 / COGS 2.975.329,80;
  - Shell: 1 contrato (BJSA), 12 operações (2027), US$ 79.401.083,86 / COGS 159.392,61.
- **Testes:** `e2e_contratos_reais` 96 de 96 (por arquivo: título, etiqueta, marca, contratos ativos, preços, operações, sondas, prefixo, Receita e margem ano a ano = planilha, arquivo do gerencial = planilha, todos os contratos em todas as abas + consumo lançado, as 4 exportações, alteração salva e "Reiniciar", nenhum erro). Testes anteriores, todos passando: Engenharia `e2e_engenharia` 62, `e2e_contratos` 75, `e2e_quimicos` 36, `e2e_espaco` 12, `e2e_inventario` 54, `e2e_painel` 23; BP `e2e_bp` 58; Gerencial `e2e_gerencial` 62, `e2e_matriz` 59, `e2e_registros` 66, `e2e_tabelas` 53, `e2e_compartilhar` 27.
- **Como continuar:** planilha nova ou atualizada → `node contratos_reais/gerar_html.js <planilha> <NOME> EARL_Engenharia.html EARL_Engenharia_<NOME>.html rel.json` (o relatório lista avisos, sondas criadas e a conferência de cada operação; o script sai com erro se alguma operação não bater) e `node contratos_reais/e2e_contratos_reais.js <pasta planilhas> <pasta HTML> <NOME>`. Mudou o `EARL_Engenharia.html` (nova versão e/g)? Gere de novo os 6 arquivos para o usuário.
- **Pendências:** o "Previsão de Embarque/Desembarque" do time de embarque não é lido (a duração vem do tipo da operação, como no BP); os ajustes `AJ` aparecem como itens do contrato/COGS (é o jeito de bater com a planilha sem mudar o app); se a planilha mudar de layout, ajustar o `leitor_planilhas.js`.

### EARL Engenharia e10 + EARL Gerencial g16 + Painel de Compras (12/11/2026)

Pedidos do Hugo (12/11/2026): "No envio do email do Handover preciso que inclua a coluna com o saldo da sonda também. No horizonte inclua uma opção de visualizar todas as operações. Os cards de receita estão sem profundidade (modelo: indicadores de Pessoal). Para a contingência da operação preciso que seja o risco de não acontecer, para 0% a operação deve entrar na soma de receita, cogs, etc e para 100% fica mapeada mas fora da contagem; para a seleção de contingência/risco de itens individuais deve seguir a mesma dinâmica; todas essas informações devem estar disponíveis na exportação dos dados. Na identificação das sondas use o formato NOME PETROBRAS - NOME DA SONDA (sem nome Petrobras, só o nome), em todos os locais. Crie uma tabela para o usuário inserir o valor do dólar do mês (ano, mês, valor), usada para converter os contratos com valores em reais nos indicadores de receita. Faça isso para todos os contratos." E depois: "vincula as datas das operações sempre com a operação anterior".

- **Contingência = risco de não acontecer** (`eng_contratos.js` `engContRisco`, `engRiscoItem`; patch no formulário):
  - operação: o bloco de contingência mostra **"Risco de não acontecer"** ligado ao `riscoRec` (o mesmo "Risco da receita / COGS", que some quando a operação está em contingência; `engRiscoCampo` devolve null). Ao salvar, `risco` (chance de acontecer, do EARL) = 100 − riscoRec. Marcar a caixa não muda o risco (antes punha chance 50%). `TPL_FIELDS` ganhou `riscoRec`. Migração no `engQuimMig`: operação em contingência → `risco = 100 − riscoRec` (o riscoRec manda; a chance antiga digitada se perde); modelos em contingência sem riscoRec ficam com 0%.
  - linhas (ResPicker, todas as listas): coluna **"Contingência · risco"**; a linha continua guardando `chance` (chance de acontecer) e a tela mostra/edita 100 − chance; marcar = chance 100 (risco 0%).
  - receita/COGS: no pacote do Gerencial cada linha prevista em contingência leva `risco` (0–100) e o `previsto.receita`/`previsto.cogs` já vêm × (1 − risco da linha). O Gerencial g16 (`fLin`) aplica o risco da linha em "a realizar" (Itens PPU), Químicas/Casing e nos itens da matriz.
  - Gantt, Lista, escolha de operação e e-mail mostram "risco N%" (de não acontecer). E-mail: `riscoNao` no registro novo (registros antigos continuam "chance N%").
- **Câmbio do dólar por mês** (`eng_cambio.js`, botão **💱 Câmbio**): `db.cambio = [{ano, mes, valor, em, por}]` (R$ por US$ 1,00). `engCambioDe(data)`: o do mês; senão o último antes; senão o primeiro depois. `engUsdLinha(q, p, data)` = q × usd + q × brl ÷ câmbio. Usado em `engOpValor`, `engCalcCt` (Consumo e receita: "R$ pelo câmbio do mês") e no pacote (`valorUsd` da linha, `cambio` = cotação usada; `pacote.cambio` = a tabela). Sem tabela, o R$ não entra no US$ (como antes).
- **Saldo da sonda no handover:** `saldoABordo` (patch) usa primeiro a última contagem do Inventário das sondas (`db.invSondas`), depois o DAR do EARL. E-mail: coluna **"Saldo na sonda"** sempre nas químicas (casing só se houver), com a fonte ("Inventário das sondas, contagem de dd/mm/aaaa") na nota. O saldo também desconta da sugestão do "Solicitado" (regra do EARL).
- **Lista:** botão **"Todas"** (`planListDays = 'todas'`): todas as operações do filtro, passadas e futuras, por data.
- **Sondas "NOME PETROBRAS - NOME":** `rigFmt(r)` (global, no patch). `rigById` já entrega o nome formatado (Gantt, calendário, lista, logs); seletores, handover (assunto/título/corpo), consumo, Consumo e receita, inventário (`engRigTxt`) e o pacote (`sonda`) usam `rigFmt`. As exportações continuam com "Sonda" (código) e "Nome da sonda".
- **Exportações:** químicos, casing e pessoal com **"Contingência (linha)"** e **"Risco da linha (%)"** (a mesma química firme e em contingência sai em linhas separadas); "Qtd. prevista" continua a planejada. Gerencial (Excel): "Contingência" na aba Operações e "Risco da linha %" em Lançamentos.
- **Cards com profundidade** (Gerencial g16 + `eng.css`): degradê claro, borda clara, sombras em camadas, cantos de 22px, número grande em cima com "US$" pequeno (`bUSD`), destaque vermelho com brilho; quartos sobem ao passar o cursor.
- **Painel de Compras** (`hugoregiani/painel-compras-quimicos`): `COLUNAS_ENGENHARIA` ganhou `contLinha`/`riscoLinha`; em `lerConsumoEngenharia` a linha prevista entra × (1 − risco da linha) na `matrizBruta` (a concluída conta inteira). Teste `testes/compras-simulacao/engenharia.js` 37/37 (seção 8).
- **Contratos reais** (gerados de novo): leitor com as partes **R$ e US$** (rev. share aplicado) e a tabela **câmbio** da planilha (`montarCambio`: por mês, a cotação mais frequente que a planilha usou); anos do Banco por colunas valem do **1º dia do mês** do aniversário. Resultado: PA 15 operações com ajuste (eram 71: só "Frente" e itens não cobrados), BD II 1 (eram 55), DC 37 (Câmbio/COPQ, NPT e manuais), CE 4. Todas as operações com **"Vincular data à operação anterior"** (`anchor: 'chain'`; também no teste BP). Receita e COGS de cada operação = planilha nos 6 arquivos.
- **Testes (todos passando):**
  - Engenharia: `e2e_engenharia` 62, `e2e_contratos` 75, `e2e_quimicos` 36, `e2e_espaco` 12, `e2e_inventario` 54, `e2e_painel` 23, **`e2e_e10` 35 (novo)**; BP `e2e_bp` 58; contratos reais `e2e_contratos_reais` 116;
  - Gerencial: `e2e_gerencial` 62, `e2e_matriz` 59, `e2e_registros` 66, `e2e_tabelas` 53, `e2e_compartilhar` 27;
  - Painel de Compras: `engenharia` 37, `invariantes` 64, `pedidos_enviados` 15, `regressao` 6, `reproduzir` ok.
  - Ajustes de expectativa nos testes antigos (mudanças pedidas): sonda "NS-32 - Norbe VIII" nos seletores, no assunto do e-mail e na matriz do Gerencial; coluna "Saldo na sonda" no e-mail; colunas novas nas exportações; versão g16.
- **Pendências:** os textos novos ainda sem EN/ES; a tabela de câmbio não tem importação por planilha (é digitada); a "Frente" do PA ainda precisa de ajuste (a planilha fatura com outra regra).

### e36 + Gerencial g30 — janelas na largura do conteúdo, calendário, SO de consignação, diárias, rascunho/complemento/reserva no handover, Baixa para OTC e baixa no inventário — entrega _V23 (16/12/2026)

- **Pedido do Hugo (16/12/2026):** "Em todos os box que forem abertos, sempre abra o box de maneira que abranja, horizontalmente, todas a informações disponíveis…"; no Handover: salvar o draft em qualquer etapa, complementar o handover (materiais a mais, outro e-mail, justificativa obrigatória, operação nova), considerar o consumo das operações com handover já enviado e ainda não concluídas, data do barco grifada em amarelo; na operação: "SALES ORDER - FATURAMENTO" e "SALES ORDER - CONSIGNAÇÃO" (a de consignação no handover e na baixa), Nº Vida na PWC, "Outros" opcional, diárias de pessoal pela duração (10 dias + 2 antes + 2 depois = 14) e receita/COGS no mês da conclusão; concluir: "Encaminhar Baixa para OTC" com etapa nova (SO faturamento, VIDA, seções PPU/Químicos/Químicos Baroid/Casing com WBS e SO consignação, saldo SAP, status OK/SALDO PENDENTE, e-mail no formato dado, destinatários salvos) e baixa automática no inventário com histórico; e o bug "o forecast fica duplicando as operações quando muda a data… é só no calendário".
- **Janelas (`eng_redim.js`; cópia no `gerencial.html` g30):** `ajustar(m)` mede o que sobra para o lado (a própria janela e `.tbl-scroll, .tw, .tw15, .ctblwrap, .mx-wrap, .ec-itens-wrap, .ei-mat-wrap, .ec-qp-wrap, .eng-mb, .sd-dec`) e põe a largura que cabe (até `innerWidth − 24`), repetindo até 4 vezes (as tabelas se rearrumam); sobra ≤ 6 px não conta, e se crescer não diminuiu a sobra (algo que passa da borda e anda junto, como o `.rp-cen` da janela da operação, 4 px) volta como estava e marca `data-engaw-t` (senão a janela ia crescendo sozinha até a tela toda); `data-engaw`; só cresce; janela redimensionada à mão (`data-engrz`) não muda; `soltar` (duplo clique) volta e ajusta; o laço chama `ajustarTodas` a cada 6 quadros (contagem de quadros: os testes congelam o `Date.now()`). `window.engRedimAjustar`.
- **Calendário (`renderPlanCal`, patch):** `engCalSeg(j, d)` dá o k/n do dia; k > 1 = `engCalCont` (faixa `.eng-cal-cont[data-cal-cont]`, título "…é a mesma operação, não uma cópia…", clique abre a operação); o cartão do 1º dia tem `.eng-cal-dur` ("N d → dd/mm").
- **Operação:** campos `.eng-so-fat` (`salesOrder`) e `.eng-so-consig` (`soConsig`, 9 números, opcional ao salvar); grade `g3 eng-g4`. VIDA: PWC `required`; tipos "Outros" com o `VidaInput` habilitado e opcional. Pessoal: `pePessoas(n, date, fim)` (desembarque = fim + offDesemb; o padrão do app continua `PE_OFF_EMB = −5`, `PE_OFF_DESEMB = 5`); `engPesPrev(j, n)` = Σ dias a bordo de cada pessoa (offshore) ou pessoas × duração (onshore); usado no pacote (`previsto.pessoal`), na planilha de pessoal, na janela da operação (e28) e no "Copiar previsto". Cabeçalho do embarque explica D/F; `.eng-emb-dias`.
- **Mês da prevista:** pacote com `fim` (= `pjEnd`) e `soConsig`; preço/câmbio da prevista pela data do fim; Gerencial `dataPrev(o) = o.fim || o.data`; `engRC` (e17) e e35 pela data do fim; `extrair.js` idem. Conclusão: a data vem com o último dia (`engFimOp`).
- **Handover:**
  - Rascunho: `db.hoRascunhos` `[{id, rigId, salvoEm, por, passo, opIds, editId, draft}]`; `engHoRascBotao` (".eng-ho-rasc") nas etapas sel/id/itens/e-mail; `engHoRascSec` (tabela "Rascunhos salvos", ↻ Continuar / ×); gerar o e-mail apaga o rascunho.
  - Data do barco: `engHoBarcoBox` (`.eng-ho-barco-in`) nos itens e no e-mail; `engBarcoHtml` (fundo `#FFFF00`) no corpo; linha ">>> DATA DO BARCO (CARREGAMENTO) <<<" no texto; `rec.dataBarco`.
  - Reserva: `engHoReserva(rigId, ops, ab)` = consumo (firme; sem firme, a contingência) das operações da sonda com handover enviado, não concluídas/canceladas, fora deste handover e com fim ≥ a data da última contagem física (registro sem `mov`); descontado do a bordo em `hoCalc` (`aBordoInv`, `reservado`, `reservOps`); `engHoRsvTag` ("inventário X − Y reservado"), `engHoRsvAviso`, `engHoRsvNota` no e-mail; colunas novas no Excel da prévia; `rec.reservaOps`.
  - SO: o handover usa `soConsig` (passo "Sales Order - Consignação *"); gravar o handover põe a SO em `soConsig` (não mais em `salesOrder`).
  - Complemento: `.eng-hosel-comp-ab` "＋ Complementar" em cada handover enviado; `renderEngHoComp` (z 275): operações do handover + candidatas novas (`.eng-hocomp-nova`), SO/WBS/VIDA da nova, materiais (busca no banco, `.eng-hocomp-addmat`, operação, quantidade, COGS), "Somar à previsão" (`.eng-hocomp-somar`), data do barco, justificativa obrigatória, destinatários (`engDest`). Registro em `db.handovers` com `complemento: true, paiId, n, opsNovas, itens, justificativa, dataBarco, somarPrev`; a operação nova fica com o `handoverId` do pai. Na lista de enviados, o complemento aparece embaixo do handover (`.eng-hosel-comp`, com ⬇ .eml). `handoverDoJob` ignora complementos.
- **Concluir → OTC:** `.ec-cons-ok` em modo concluir = "📤 Encaminhar Baixa para OTC →" (`passo: 'otc'`, `engOtcIni`); `renderEngOtc(ctx)` (classes `.eng-otc-*`); `engOtcItens` (chaves `p:ref`, `q:<mat>`, `c:<mat>`); `engOtcStatus` (saldo ≥ qtd = ok); `engOtcEmail` (HTML e texto); `ctx.concluirOtc` → `gravar(reg, otcRec)`: conclui, grava `pj.otc` (`soFat, vida, secs, baroid, saldo, conv, email`), `salesOrder` = SO de faturamento corrigida, `db.otcMail` (destinatários), `db.otcCfg.baroid` (químicas marcadas Baroid lembradas). "💾 Salvar e concluir depois" guarda também o que foi preenchido na OTC (`concRasc.otc`). `engConcBotoes`: `.eng-otc-eml` na concluída.
- **Inventário:** `engInvBaixaDb(d, pj, reg, por)` (registro novo com `mov: {tipo: 'consumo', pjId, op, data, baseId, itens[{sap, nome, unid, tipo, qtd, antes, depois, fora?}]}`; data = a maior entre a conclusão e a do último registro; `engInvAgora` garante que fique depois do último mesmo no mesmo milissegundo); `engInvEstornoDb` (reabrir: registro `mov.tipo = 'estorno'`, `estornadoEm` no da baixa); histórico do cartão com `.ei-mov-t` e "Ver" (`.ei-mov-ver`, `engInvMovDet`).
- **Testes:** `e2e_e36` novo (69 conferências: calendário, SO/VIDA/diárias/mês, handover com reserva/rascunho/data do barco, complemento, OTC e inventário). Atualizados: `harness.js` (`passarOtc(p)`: concluir passa pela etapa da OTC), `e2e_contratos`, `e2e_e17`, `e2e_e28`, `e2e_e29` (concluir pela OTC; inventário depois da baixa), `e2e_e27` (mês da prevista = último dia), `e2e_inventario` (diárias D−5 → F+5), `e2e_engenharia`, `e2e_e10`, `e2e_e30`, `e2e_e32`, `e2e_e33`, `e2e_e34`, `e2e_seguranca` (SO de consignação no handover), `e2e_e35` (mês da prevista), Gerencial `e2e_matriz`/`e2e_registros`/`e2e_tabelas` (versão g30).
- **Entrega V23:** `EARL_Forecast_V23.html`, `EARL_Forecast_V23_em_branco.html` e este prompt.

### e35 — botão "💲 Receita em US$ e R$": planilha Excel da receita por contrato e mês, separada pela moeda da cobrança — entrega _V22 (08/12/2026)

- **Pedido do Hugo (08/12/2026):** primeiro "Preciso que monte uma planilha de Excel uma tabela com as receitas por contratos por mes separadas em cobranças em Reais e cobranças em dólares. Pode retornar todo o valor na moeda americana, mas separe em linhas diferentes o que é referente a dolares e o que se refere a reais. Preciso dessas informações mes a mes." (feita pelos scripts `contratos_reais/receita_por_moeda/`); depois "Ficou muito bom, faça um botão no app para eu exportar essa planilha".
- **Módulo `eng_e35.js`:**
  - `engRxDados(ids)`: do pacote dos Indicadores (`engPacoteGerencial`), por operação: mês = data do serviço (realizada) ou planejada (prevista); fator da operação f = 0 com risco ≥ 100, senão 1 − risco; em cada item PPU (fator da linha só nas previstas), parte em US$ = qtd × preço US$; parte em R$ = valor em US$ do item − parte em US$ (= R$ ÷ câmbio do mês); itens `AJ+`/`AJ−` à parte; ajuste de centavos (contrato sem AJ de verdade, máx. < US$ 0,50) vai para a linha em US$. Grupos = os grupos dos cards (`engCardsLista`); contrato fora de grupo em "Sem grupo" (no fim; sem nenhum grupo, a seção se chama "Contratos"). Nome repetido de contrato ganha o cliente (o SUMIFS soma pelo nome).
  - `engRxPlanilha(D, info)`: o modelo das 5 abas (células com valor, fórmula e estilo), igual ao `montar_xlsx.py`: SUMIFS da aba Operações por contrato e mês; SUM nos totais do contrato, do ano e geral; SUMIFS pela coluna "Cobrança" nos totais do grupo e geral; `IFERROR` no % em R$; Operações: M = câmbio do mês (`INDEX/MATCH` na aba Câmbio), O = `IF(N(M)=0,0,L/M)`, Q = N+O+P; Resumo mensal por mês e por ano (com o gráfico de barras empilhadas US$ × R$); Câmbio = `engCambioDe` de cada mês (origem: "Câmbio do app" ou "vale o de mm/aa"); Notas. Os valores de cada fórmula são calculados aqui (para a pré-visualização e o LibreOffice).
  - `engXlsxMontar(folhas)` + `engXlsxZip(arqs)`: escreve o .xlsx (planilhas com estilos — Arial, cabeçalho escuro, faixas cinza/rosa, números `#,##0;(#,##0);"-"`, meses `mmm/yy` —, painéis congelados, filtro, larguras, gráfico com cache dos valores, `calcPr fullCalcOnLoad`) e o zip (CRC32, `CompressionStream('deflate-raw')`; sem ela, ou com `window.EARL_XLSX_SEM_COMPRESSAO`, sem compressão).
  - `window.engRxGerar(ids)` (para os testes: bytes, nome, total); `engRxAbrir`/`renderEngRx`/`engRxBaixar`: a janela (`.eng-rx`; só fecha pelos botões) com a tabela dos contratos (`.eng-rx-cb`, `.eng-rx-todos`), o nome do arquivo, o aviso sem câmbio (`.eng-rx-semcb`), "✓ Baixado" (`.eng-rx-feito`) e "⬇ Baixar a planilha (Excel)" (`.eng-rx-ok`).
- **`patch_e35.py`:** versão `EARL Forecast e35 (base v115)` e `renderEngRx()` na lista de janelas (depois do `renderEngExpSel()`). Botão `.eng-rx-btn` no `renderEngTools` (`eng_app.js`). CSS `.eng-rx*` no `eng.css`. Gerencial sem mudança (g29).
- **Conferência com os dados reais (4 arquivos do Hugo, 30 contratos, 880 operações):** a planilha do botão = a do script (diferença ≤ US$ 0,01); `recalc.py` (LibreOffice): 8.141 fórmulas, 0 erro, mesmos valores.
- **Testes:** `e2e_e35` novo (45 conferências: botão e janela, contratos/grupos/marcar, só fecha pelos botões, o arquivo (abas, gráfico, estilos), cada contrato × mês × cobrança = app, total = Indicadores, fórmulas, linha do ajuste, item com as duas moedas, seções por grupo, aba Operações (canceladas fora, risco 100% = 0, risco 30%, mês sem câmbio = o anterior), aba Câmbio, Notas, Resumo, sem compressão, sem câmbio).
- **Entrega V22:** `EARL_Forecast_V22.html`, `EARL_Forecast_V22_em_branco.html` e este prompt.

### e34 — necessidade do embarque pelo pior cenário: o backup de uma operação é o estoque da próxima — entrega _V21 (07/12/2026)

- **Pedido do Hugo (07/12/2026):** "Preciso que revise as contas para embarques de material. Fiz uma revisão e percebi que para uma química que contém uma quantidade firme e uma quantidade para contingência o app soma o valor do cenário firme + BU e ainda soma o cenário de contingência sem BU, quando deveria prever apenas para cobrir pior cenário, o que atende as operações simultaneamente com a menor quantidade de produto possível."
- **Pergunta e respostas:** exemplo (BU 100%) "Operação 1 firme 50 gal; Operação 2 inteira em contingência 80 gal; hoje 180" → Hugo: **130 gal**. Depois ele explicou: "em uma mesma operação, uma química que tem um cenário firme e uma contingência… deve considerar o pior cenário. Se esse caso de 50 mais 50 ou 80 fosse na mesma operação, essa química teria que ser embarcada 100 galões… Considerando sempre o consumo do cenário firme, quando houver mais de um cenário na mesma operação, na mesma química… E numa sequência de operações, todo o backup de uma operação anterior deve ser considerado como estoque para a próxima operação."
- **Conta (`eng_e32.js`):** `engNecSeq(it, bu, ordem)` — por produto, operações em ordem de data (`engHoOrdOps`, a mesma ordem da lista: data, depois poço), com `it.porOp[opId] = {f, c}`:
  - pior cenário da operação R = max(f × (1 + bu), c) (contingência sem backup);
  - consumo da operação C = f; sem firme (operação inteira ou linha só em contingência) = c;
  - necessidade = max sobre as operações de (Σ C das anteriores + R); devolve também o consumo previsto (Σ C), os passos e o passo do pico (para o texto "como foi calculado", `engCalcTxt`).
  - sem `porOp` (handover antigo): previsto × (1 + bu), como antes. `engNecCen` = `engNecSeq(...).nec`; `engConsCen` ("Copiar previsto → solicitado") = a mesma conta sem backup (`necSemBu` da linha).
  - Exemplos (BU 100%): mesma operação 50 + cont. 80 → 100; 50 firme e depois 80 numa operação em contingência → 130; duas operações com 50 firme → 150; contingência 80 antes de uma firme 50 → 180 (a confirmar com o Hugo, ver acima).
- **`patch_e34.py` (no `hoCalc`):** `ordIds` (a ordem das operações), a conta nova e os campos da linha `consumo`, `necSemBu` e `calc` (o texto só quando a linha tem mais de uma operação ou contingência); a coluna "Necessidade da operação" dos itens virou "Consumo previsto" (com `q.consumo`); versão `EARL Forecast e34 (base v115)`.
- **Telas e e-mail:** `eng_e33.js` (`engHoPrevia`: colunas operações…, "Consumo previsto", "Backup %", "Consumo total (pior cenário)" com o "como foi calculado" embaixo, `.eng-hosel-calc`; o Excel com "Firme", "Contingência (sem backup)", "Consumo previsto", "Backup %", "Consumo total (pior cenário)", "Como foi calculado"; o resumo explica a regra); `eng_e32.js` (`engCenTag`: o selo "firme 50 · contingência 80" nos itens, a conta no título); `eng_app.js` (registro com `consumo` e `calc`; e-mail com "Consumo previsto", "Backup", "Consumo total (pior cenário)", "Como foi calculado", a nota e o texto simples "como foi calculado: …"; handover enviado antes da e34 continua com as colunas de quando foi enviado). CSS em `eng.css` (`.eng-hosel-calc`, `.eng-cen-tag`).
- **Dados de antes:** handovers já enviados guardam a necessidade calculada na época; a revisão ("✎ Revisar / reenviar") recalcula pela regra nova. Gerencial sem mudança (g29).
- **Testes:** `e2e_e34` novo (25 conferências: os 4 exemplos da regra, o casing, "como foi calculado" na prévia, nos itens (título do selo), no e-mail e no texto simples, backup 0% e 200%, "Copiar previsto", o registro gravado). Ajustados: `e2e_e33` (consumo total 100 no lugar de 150; copiar previsto 80; COGS a embarcar US$ 320), `e2e_e32` (100 no lugar de 140; copiar previsto 85), `e2e_e30` (900 no lugar de 1.200), `e2e_e10` e `e2e_engenharia` (as colunas novas). Bateria completa: tudo passou (ver o cabeçalho).
- **Entrega V21:** `EARL_Forecast_V21.html`, `EARL_Forecast_V21_em_branco.html` e este prompt.

### e33 + g29 — inventário de casing, cores das sondas no importar, janelas que movem, COGS sem a contingência, handover pelo pior cenário — entrega _V20 (04/12/2026)

- **Pedido do Hugo (04/12/2026):** "Incluir inventário de Casing nas sondas. Criar opção primaria do tipo de material no momente de inserir o inventário, para que a seleção do SAP busque o item de cada tipo corretamente. No display deixe visual o COGS completo da sonda e extratificado por tipo (Químicos/Casing). Manter as configurações de cores das sondas ao importer o arquivo. Caso haja conflito (mesma sonda em dois arquivos, priorize o contrato de serviço). Para todos os BOX do app permita que além de ampliar/reduzir o tamanho do box em todas as direções, permita também mover o box de posição e somente feche o box com o clique em algum dos botões, não feche o box se o clique acontecer fora da zona do box. No box das operações: Para quimicos e casing assinalados como contingencia individualmente, o valor do COGS desses itens não deve ser contabilizado para o COGS final da Operação. No Handover: Preciso que também seja mostrado o valor do COGS na coluna A Embarcar, por quimico e o total. Fazer o mesmo para Casing. O cálculo da necessidade precisa de correção. Atualmente o somatório no consumo total não considera as operações de contingência. O Consumo total deve considerer o pior cenário para embarque de material, ou seja, ou cenário firme + BU ou Contingencia sem BU, o que for maior. Ao clicar em Continuar, depois de inserir as informações de SO, WBS e VIDA, preciso consinuar visualizando a previa de embarque exatamente igual como na seção de Fechar embarque por operação na seção Handover e também no email, similar ao que é feito no app painel de compras. [...] Ainda nesta seção continue com a permissão de "copiar previsto - Solicitado". Crie também um botão de voltar, para que seja possível eu retornar à alguma seção anterior e corrigir ou incluir quaisquer itens."
- **Módulo `eng_e33.js`** (três blocos):
  - **Cores das sondas:** `engCorOk`, `engCtServico` (contrato do tipo serviço), `engCoresDoDb(out)` (as cores das sondas que aparecem nas operações e contagens do arquivo exportado), `engCtsDaSondaEm(dados, cts, rigId)`, `engCoresImportar(arqs, sel)` (candidatas: a cor daqui e a de cada arquivo importado, só dos contratos marcados; vale a de contrato de serviço; entre iguais, a do último arquivo; grava em `localStorage 'eng_cores_sonda_v1'`), `window.engCoresImportar`.
  - **COGS sem a contingência:** `engMatCogs(lista)` = `engMatCen` só com os produtos com firme > 0 e `qty = qFirme` (a contingência da linha vai junto em `qCont`, para consulta).
  - **Handover:** `engR2`, `engUsdTxt`, `engHoCogsU(q)` (COGS unitário pelo `engInvCogsU`, o mesmo do inventário), `engHoCogsEmb`, `engHoCogsTot` (`{usd, sem}`), `engHoCogsCel`, `engHoFirmeBu`, `engHoOpCab`, **`engHoPrevia(c, tit, linhas, cls)`** (a tabela da prévia: uma coluna por operação — a em contingência com "(contingência)" —, Firme, Backup %, Firme + backup, Contingência (sem backup), Consumo total (pior cenário), A bordo, A embarcar, COGS a embarcar (US$), rodapé com o total), `engHoPreviaRes`, `engHoPreviaXls`, `engHoPreviaSec(hd, c, sec)` (a seção "Prévia do embarque" no passo dos itens, com "⬇ Excel da prévia"), `engHoCogsTd`, `engHoCogsFoot`.
- **Patch `patch_e33.py`:** versão `EARL Forecast e33 (base v115)`; `ResPicker` (Químicas/Casing): soma só do firme, linha em contingência "sem backup · fora do COGS", resumo "firme X · contingência Y (sem backup, fora do COGS) → no COGS X; no embarque, o pior cenário", totais "COGS das químicas (sem a contingência)" / "COGS do casing (sem a contingência)"; `hoCalc`: a linha de química/casing de uma **operação inteira em contingência** entra como contingência do produto (`alt = n.cont || j.contingencia`; antes ficava numa linha à parte, fora do consumo total); passo dos itens: `engHoPreviaSec` antes de "Químicas para o campo", cabeçalho "Consumo total (pior cenário)", coluna "COGS a embarcar (US$)" (`engHoCogsTd`) e rodapé (`engHoCogsFoot`), botão **"← Voltar"** (`.eng-ho-volta`, volta ao passo `'id'`).
- **Módulos alterados:**
  - `eng_inventario.js`: **casing no inventário** — `engInvTipo` ('quim' | 'cas'; sem tipo = químico), `ENG_INV_TIPO_TXT`, `engInvCatCas` (catálogo do Banco de casing equipment), `engInvCatDe(tipo)`, `engInvPrevistos(rigId, tipo)`; editor da contagem com o seletor **"Tipo de material"** (`.ei-tipo`, botões `.ei-tipo-b[data-tipo]` com quantos de cada tipo), lista filtrada pelo tipo, busca no catálogo do tipo (SAP do outro tipo: aviso para trocar), rodapé `.ei-ed-quim`/`.ei-ed-cas`/`.ei-ed-total`; planilha da contagem com "Tipo"; o item de casing grava `tipo: 'cas'`; `engInvValor` com `uq`/`uc`; pacote com `tipo` em cada item e `valorQuimUsd`/`valorCasUsd`; tela: KPIs `.ei-kpi-quim`/`.ei-kpi-cas`, cartão `.ei-card-tipos`, matriz com a coluna "Tipo" (4ª), filtro `.ei-tipo-f` e rodapé `.ei-mat-quim`/`.ei-mat-cas`; Excel com o tipo; planilha exportada "Inventário das sondas" com "Tipo de material" no fim.
  - `eng_app.js`: exportar com `coresSonda`, importar com `engCoresImportar` (aviso "cor da sonda do arquivo"); linhas do handover com `porOp`, `cogsU`, `cogsEmbarcar`; **e-mail** (`hoEmailMontar`) com a prévia (uma coluna por operação, firme, backup, firme + backup, contingência, consumo total, a bordo, a embarcar, COGS a embarcar, linha do total), "COGS a embarcar" na identificação, nota do pior cenário, texto simples com as quantidades por operação e o COGS; janela do e-mail com o chip `.hm-cogs`.
  - `eng_e30.js`: `engHoQtdOp` soma a operação em contingência como `c`; a prévia de "Fechar embarque" passou a ser o `engHoPrevia`/`engHoPreviaRes`/`engHoPreviaXls`.
  - `eng_contratos.js` (pacote dos Indicadores) e `eng_e17.js` (`engRC`, `engResumoOp`, receita/COGS da janela): `engMatCogs`.
  - `eng_redim.js` (cópia igual no `gerencial.html`, g29): **mover** pelo título (`.modal-title`, `h3` etc.; duplo clique no título volta ao lugar), clique no fundo escuro fora da janela engolido (`fundoDeJanela`: camada fixa do tamanho da tela com uma janela dentro; campos, botões, links e o input de arquivo escondido não contam), painéis pequenos fecham pelo `window.engFundoPops` (o `eng_tabelas.js` inscreve o filtro ▾; o Gerencial, o `#tfPop`).
  - `eng.css`: estilos da e33 (seletor do tipo, cartão por tipo, prévia `.eng-hosel-prev` com `data-tf="0"`, `.eng-ho-cogs`, `.hm-cogs`, pílula da contingência legível no `.ho-op`).
- **Versões:** `EARL Forecast e33 (base v115)`; `EARL Gerencial g29`.
- **Dados de antes:** contagens antigas = químicos (sem `tipo`). Handover antigo (sem `porOp`/COGS) continua abrindo e o e-mail sai com as colunas de antes; a revisão de um handover antigo com linhas `:cont` (operação em contingência separada) perde o estado dessas linhas (as quantidades são recalculadas).
- **Testes:** todos sem falha no fim (04/12/2026).
  - Engenharia: engenharia 63, contratos 85, quimicos 36, espaco 12, inventario 54, painel 23, e10 38, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 58, e22 37, e23 51 (sem o arquivo de contrato), e25 23, e26 31, e27 29, e28 42, e29 45, e30 83, e32 45, **e33 69 (novo)**; `e2e_seguranca` 45 (padrão, Gerencial, em branco e as 2 cópias do e2e_e23).
  - Gerencial (g29): gerencial 69, matriz 59, registros 65, tabelas 59, compartilhar 27.
  - **Testes `e2e_e33.js` (novo):** COGS da operação só com as linhas firmes (50 firme + 80 cont. → 50; BARITA só em contingência fora; casing 2 + 3 → 2; COGS US$ 400; operação inteira em contingência: linhas firmes, US$ 140); janela da operação ("COGS das químicas (sem a contingência)" US$ 200, "sem backup · fora do COGS", resumo "→ no COGS 50"); janelas (mover 200 × 80 px pelo título, clique fora não fecha, duplo clique volta, fecha pelo botão; a da contagem também); inventário de casing (seletor "Tipo de material", previstos de cada tipo, busca do SAP por tipo, SAP do outro tipo avisa, rodapé químicos US$ 40 · casing US$ 700 · total US$ 740, `tipo: 'cas'`, cartão, KPIs, coluna "Tipo", filtro "Só casing", pacote dos Indicadores); handover (prévia com Firme/Backup/Firme + backup/Contingência/Consumo total/A bordo/A embarcar/COGS, a operação em contingência na mesma linha com "cont. 10", consumo total 150 pelo pior cenário, a bordo da contagem, COGS a embarcar e total; a mesma prévia no passo dos itens, que acompanha o solicitado; "Copiar previsto → solicitado" = 110; "← Voltar" e "← Voltar às operações" sem perder nada; e-mail com a prévia por operação, consumo total 150, COGS US$ 440,00, linha do total, texto simples; handover gravado com necessidade 150 e contingência 90); cores das sondas (contrato de serviço vence em qualquer ordem; contrato não marcado não muda a cor; o exportar leva as cores; importar noutro computador aplica e avisa).
  - **Ajustados por causa das mudanças pedidas:** `e2e_engenharia` (e-mail com as colunas da prévia; o aviso "E-mail do handover gerado" conferido logo depois do download), `e2e_inventario` (coluna "Tipo" e "Tipo de material" na planilha), `e2e_e10` (química só em contingência fora do COGS), `e2e_e19` (clicar fora não fecha; o × fecha), `e2e_e27` ("(sem a contingência)"), `e2e_e30` (prévia: Firme 600 → consumo total 1.200), `e2e_e32` (COGS sem a contingência; prévia pelo pior cenário); Gerencial `e2e_matriz`, `e2e_registros` (clicar fora não fecha; Esc fecha), `e2e_tabelas` (versão g29).
  - **Corrigido durante os testes:** o clique "no fundo" engolia o clique do input de arquivo escondido (as janelas de carregar planilha não abriam o seletor de arquivo) e o filtro ▾ das tabelas dentro de uma janela não fechava com clique fora — os dois resolvidos no `eng_redim.js` (campos/botões não são fundo; `window.engFundoPops`).
  - **Não rodados** (faltam as planilhas do Hugo): `e2e_contratos_reais`, `e2e_atualizacao`, `e2e_importar`, `teste_bp/e2e_bp.js`, `e2e_e23` com arquivo de contrato.
  - ClamAV: 0 vírus em 5 arquivos (padrão, em branco, Gerencial e as 2 cópias compartilhadas).
- **Entrega V20:** `EARL_Forecast_V20.html`, `EARL_Forecast_V20_em_branco.html` e este prompt.

### e32 — química e casing em contingência pelo maior cenário (sem risco, sem backup); operação em contingência sem contingência nas linhas — entrega _V19 (04/12/2026)

- **Pedido do Hugo (04/12/2026):** "A partir de agora os produtos assinalados como contingência não devem ter um percentual de risco individual, devem ser contabilizados para o consumo sem back up, porém deve ser levado em consideração toda a operação para o cálculo da química necessária para a operação. Exemplo: ... 50 gal de D-Air firme ... e outra linha com 80 gal de D-Air com o flag de contingência ... Cenário Firme: 50 gal + 50 gal (BU) = 100 Gal ... Cenário de contingência: 80 gal + 0 gal (BU) = 80 gal ... Total necessário ... 100 gal. Para as PPUS siga fazendo as marcações por contingência com risco individual. Também não faça mudanças sobre uma operação inteira de contingência, apenas não permita que haja seleção de PPU, químicos, casing, etc com contingência individual para não haver duplicidade."
- **Perguntas desta entrega:** COGS/consumo previsto = "Maior cenário" (max(firme, contingência), sem backup); Painel = "Sim, ajuste o Painel" (não havia o que ajustar no Painel atual; ver o cabeçalho).
- **Módulo `eng_e32.js`:** `engCenK` (chave SAP/nome), `engCenMat`/`engMatCen(lista)` (uma linha por produto: `qty` = max(firme, cont), `qFirme`, `qCont`), `engNecCen(it, bu)` (Σ por operação de max(f × (1 + bu), c), lendo `it.porOp`), `engConsCen(it)` (Σ max(f, c)), `engCenTag(q)` (selo "contingência X (sem backup)"), `engContBloq`, `engNContLin`, `engSemContLinhas`, `engContLimpo`, `engMarcarOpCont`, `engContBloqAviso`.
- **Patch `patch_e32.py`:** versão e32; `ResPicker` com as props `contCen` (Químicas/Casing: cabeçalho "Contingência", sem `.rp-chance`, `.rp-cen` "sem backup", `rpSoma` pelo maior cenário, resumo `.rp-sum-cen`) e `contBloq` (caixinha bloqueada com o motivo no título; a já marcada pode ser desmarcada); janela da operação (as props nas 5 listas, `engContBloqAviso`, `engMarcarOpCont` na caixa da operação, `engContLimpo` no `savePlanned`); `hoCalc` (linha em contingência da química/casing vai para a linha do produto: `contQ`, `porOp[id] = {f, c}`; `nec` = `engNecCen`); tabela dos itens com `engCenTag`; "Copiar previsto → solicitado" = `engConsCen`; pílula "Risco" só com PPU/pessoal/equipamentos.
- **Módulos alterados:** `eng_contratos.js` (pacote dos Indicadores: `engMatCen` nas químicas e casing; a linha leva `qtdFirme`/`qtdContingencia`), `eng_e17.js` (concluir: química/casing em contingência como "cenário", sem %; a usada substitui as firmes do mesmo produto, registro "contingência no lugar do firme"; `engRC`/`engResumoOp` pelo maior cenário), `eng_e28.js` (divergências pelo maior cenário), `eng_inventario.js` (previsto do inventário pelo maior cenário; planilhas de químicos/casing com "Qtd. firme"/"Qtd. contingência"; Pessoal igual), `eng_e30.js` (prévia: `engHoQtdOp` → `{f, c}`, "50 · cont. 80", Excel com "Contingência (sem backup)"), `eng_app.js` (registro do handover com `contQ`; e-mail com a coluna "Contingência (sem backup)" e nota do maior cenário; texto simples), `eng.css` (`.rp-cen`, `.rp-sum-cen`, `.eng-cen-tag`, `.eng-cont-bloq`).
- **Versão:** `EARL Forecast e32 (base v115)`; Gerencial continua `g28`.
- **Dados de antes:** linhas de química/casing em contingência com `chance` continuam no arquivo; o `chance` é ignorado (não há migração). Operação em contingência com linhas marcadas: aviso na janela; ao salvar, as linhas deixam de ser contingência.
- **Testes:** todos sem falha no fim (04/12/2026).
  - Engenharia: engenharia 63, contratos 85, quimicos 36, espaco 12, inventario 54, painel 23, e10 38, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 57, e22 37, e23 51 (sem o arquivo de contrato), e25 23, e26 31, e27 29, e28 42, e29 45, e30 83, **e32 45 (novo)**; `e2e_seguranca` 45 (padrão, Gerencial, em branco e as 2 cópias do e2e_e23).
  - Gerencial (g28, sem mudança; o pacote agora leva `qtdFirme`/`qtdContingencia` nas químicas/casing): gerencial 69, matriz 59, registros 64, tabelas 59, compartilhar 27.
  - **Testes `e2e_e32.js` (novo):** COGS e consumo pelo maior cenário (50 firme + 80 cont. → 80; só contingência → 30 sem risco; casing 2 + 3 → 3; COGS US$ 920); PPU continua com o risco (60%); janela da operação (coluna "Contingência" sem %, "sem backup", total US$ 620, resumo "firme 50 · contingência 80 → consumo previsto 80", PPU com o %); marcar a operação em contingência desmarca as linhas e bloqueia as caixinhas (cancelar não muda nada); operação antiga em contingência com linhas marcadas: aviso e salvar limpa; marcar química em contingência pela janela sem o %; handover com duas operações (necessidade 140 = 100 + 40, contingência 115, "50 · cont. 80", "Copiar previsto" = 115, e-mail com "Contingência (sem backup)", registro com `contQ`); planilha com "Qtd. firme"/"Qtd. contingência"; concluir (a contingência usada fica no lugar do firme; não usada sai).
  - **Ajustados por causa da regra nova (pedido do Hugo):** `e2e_e10` (a química só em contingência entra 10 × 4 = US$ 40, sem o risco de 50%; planilha com "Qtd. firme" 0 e "Qtd. contingência" 10; no e-mail a química vai para "Contingência (sem backup)" e o item PPU continua com "risco 20%"); `e2e_e17` (a operação de teste dm14, em contingência na demonstração, passa a firme para ter as 2 linhas em contingência, que a regra nova não deixa numa operação em contingência); `e2e_e27` (cabeçalho "Contingência" sem "· risco" e "COGS … (maior cenário)" nas químicas e no casing); `e2e_inventario` (colunas novas da planilha de químicos).
  - **Não rodados** (faltam as planilhas do Hugo): `e2e_contratos_reais`, `e2e_atualizacao`, `e2e_importar`, `teste_bp/e2e_bp.js`, `e2e_e23` com arquivo de contrato.
  - ClamAV: 0 vírus em 5 arquivos (padrão, em branco, Gerencial e as 2 cópias compartilhadas).
- **Entrega V19:** `EARL_Forecast_V19.html`, `EARL_Forecast_V19_em_branco.html` e este prompt.

### e31 — SO, WBS e VIDA de cada operação no handover — entrega _V18 (04/12/2026)

- **Pedido do Hugo (04/12/2026, depois da V17):** "Precisa fazer uma correção, as informações de SO, WBS e Vida são individuais por operação."
- **Rascunho** (`eng_e30.js`): `hoSoDe(hd, j)` / `hoWbsDe(hd, j)` (como o `hoVidaDe`: a da operação principal em `hd.so`/`hd.wbs`, as das outras em `hd.sos`/`hd.wbss`; sem valor, a da operação); `engHoCampos(x, ops, p0)` monta so/sos, wbs/wbss, vida/vidas no "Continuar" sem perder o digitado; o `engHoNovo` não define mais a operação principal (`pjId: null`) — ela é a 1ª marcada, no "Continuar".
- **Passo "Enviar Handover"** (`renderEngHoId`): tabela `.eng-hoid-tab` (`data-tf="0"`), linha `tr.eng-hoid-op` com `.eng-hoid-so`, `.eng-hoid-wbs` e o `VidaInput`; avisos `.eng-hoid-err-so` (com "7/9") e `.eng-hoid-err-vida`; "Continuar →" só com a SO de todas e as VIDAs exigidas.
- **Patch** (`patch_e31.py`): versão e31; `hoPendencias` pede a SO de cada operação; nos itens, `engHoSoWbsTag(hd, j)` (`.ho-sowbs`) em cada operação e o botão `.eng-ho-alterar` ("alterar SO, WBS e VIDA"); no `abrirHandover` de um handover enviado, `so: engHoSoIni(ex, pj)`, `wbs: engHoWbsIni(ex, pj)`.
- **eng_app.js:** `hoMontarRec` grava `operacoes[].salesOrder` e `.wbs`; `salesOrder`/`wbs` do handover = as diferentes juntas com " / "; `hoEmailMontar` com `soOp`/`wbsOp` (identificação = 1ª operação; colunas Sales Order e WBS em "Operações incluídas"; texto simples também); `gerarEmailHandover` grava em cada operação `o.salesOrder` e `o.wbs`.
- **CSS:** `.eng-hoid-tab`, `.ho-sowbs` (tiradas as regras antigas `.eng-hoid-ops/.eng-hoid-op/.eng-hoid-opt`, que deixavam a linha da tabela em `display:flex`).
- **Versão:** `EARL Forecast e31 (base v115)`; Gerencial continua `g28`.
- **Testes (04/12/2026):** todos sem falha no fim.
  - Engenharia: engenharia 63, contratos 85, quimicos 36, espaco 12, inventario 54, painel 23, e10 38, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 57, e22 37, e23 51 (sem o arquivo de contrato), e25 23, e26 31, e27 29, e28 42, e29 45, **e30 83** (seção 4 reescrita: duas operações com SO e WBS diferentes, assunto "SO 460100104 / 460100555", SO/WBS de cada operação no e-mail, no registro e em cada operação; a revisão mostra a SO de cada uma); `e2e_seguranca` 45 (padrão, Gerencial, em branco e as 2 cópias do e2e_e23).
  - Gerencial (g28, sem mudança): gerencial 69, matriz 59, registros 64, tabelas 59, compartilhar 27.
  - Na 1ª rodada falhou 1 verificação do `e2e_engenharia` ("aviso de e-mail gerado": o aviso dura 8 s e, com 4 testes ao mesmo tempo, sumiu antes da conferência); sozinho, 63 ok.
  - **Não rodados** (faltam as planilhas do Hugo): `e2e_contratos_reais`, `e2e_atualizacao`, `e2e_importar`, `teste_bp/e2e_bp.js`, `e2e_e23` com arquivo de contrato.
  - ClamAV: 0 vírus em 5 arquivos (padrão, em branco, Gerencial e as 2 cópias compartilhadas).
- **Entrega V18:** `EARL_Forecast_V18.html`, `EARL_Forecast_V18_em_branco.html` e este prompt.

### e30 — handover pela barra (sonda → várias operações → fechar embarque → e-mail); inventário: caixinha do valor financeiro — entrega _V17 (04/12/2026)

- **Pedido do Hugo (04/12/2026):** "Remova o botão de handover de dentro dos boxes das operações e o coloque ao lado do botão Criar Template. Ao abrir o handover o usuário deve escolher a sonda e as opções de operação devem surgir logo abaixo, podendo o usuário selecionar mais de uma operação" — a mesma dinâmica do Painel de Compras (Previsão de Embarque › Fechar embarque por operação, arquivo `painel_compras_quimicos_2.html` que ele mandou); "Depois de fechado o embarque siga com a opção de gerar e-mail (.eml), assim como as funcionalidades que já temos hoje como pré-visualizar o e-mail, escolher o destinatário, etc. ... uma vez gerado o e-mail os destinatários fiquem salvos"; "Mantenha a solicitação da SO, WBS e VIDA antes de enviar o Handover". No Inventário das sondas: "check box ao lado esquerdo de cada químico ... essa seleção apenas exclui da conta financeira do inventário da sonda, nada mais".
- **Código novo** (`eng_e30.js`): `engHoOk` (operação que pode ir: com sonda, não é disponibilidade, nem cancelada, nem concluída, contrato ativo e do contrato aberto), `engHoLivre` (prevista e sem handover), `engHoOps`, `engHoNovo`, `engHoAbrirSel(pj, rigId)` (abre o passo `'sel'`; false = a operação não serve e segue o fluxo antigo), `window.engHoAbrir`, `engHoBotao` (`.eng-ho-ab`), `engHoQtdOp` (quantidade por operação com a mesma chave do `hoCalc`), `renderEngHoSel` (`.eng-hosel`: `.eng-hosel-rig`, `.eng-hosel-ml`, `.eng-hosel-todas`, `.eng-hosel-op`, `.eng-hosel-quim`/`.eng-hosel-cas`, `.eng-hosel-emb`, `.eng-hosel-xls`, `.eng-hosel-env` com `.eng-hosel-rev`/`.eng-hosel-eml`, `.eng-hosel-ok`) e `renderEngHoId` (`.eng-hoid`: `.eng-hoid-so`, `.eng-hoid-wbs`, `.eng-hoid-op` com o `VidaInput` de cada operação, `.eng-hoid-volta`, `.eng-hoid-ok`).
- **Patch** (`patch_e30.py`): versão e30; `engHoBotao()` antes do "⧉ Criar template" (que perde o `marginLeft: 'auto'`); tira da janela da operação os botões de handover; `hoEmailBanner(hoAtual, true)`; no `abrirHandover`, operação sem handover → `engHoAbrirSel`; no `renderHandover`, os passos `'sel'` e `'id'`.
- **eng_app.js:** `hoEmailBanner(h, naOperacao)` (na operação, `.hm-banner-dica` no lugar do "⬇ Baixar o e-mail de novo"); botão `.hm-gerar` = "✓ Fechar embarque e gerar o e-mail (.eml)"; texto da aba Handovers vazia. Os destinatários já eram salvos (`db.hoMail = {emails, to, cc, nome}`) e pré-marcados pelo `renderHoMail`.
- **Inventário** (`eng_inventario.js`): `engInvFinChave` ('sap:<SAP>' ou 'nome:<nome normalizado>'), `engInvForaS`, `engInvNoValor`, `engInvFinMarcar(itens, noValor)` (`updateDB`, então o "↶ Desfazer" vale); `engInvValor` pula as desmarcadas (`{u, sem, fora}`); matriz com a 1ª coluna de caixinhas (`.ei-fin-ck`, `.ei-fin-todas`), linha `tr.ei-fora` com "fora do valor" (`.ei-fora-txt`), rodapé com colSpan 5 e "(sem as N química(s) desmarcada(s))", aviso `.ei-fin-nota`; cartão "N fora do valor" (`.ei-card-fora`); KPI com o subtítulo "só as químicas marcadas…"; contagem (editor) com "fora do valor" na linha; Excel com a coluna "No valor (US$)"; `engInvPacote` → `itens[].foraDoValor` (o `valorUsd` já sai sem elas; o Gerencial não mudou). Dado: `db.engInvFinFora`.
- **Versão:** `EARL Forecast e30 (base v115)`; Gerencial continua `g28`.
- **Testes (04/12/2026):** todos sem falha no fim.
  - Engenharia: engenharia 63, contratos 85, quimicos 36, espaco 12, inventario 54, painel 23, e10 38, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 57, e22 37, e23 51 (sem o arquivo de contrato), e25 23, e26 31, e27 29, e28 42, e29 45, **e30 76** (novo); `e2e_seguranca` 45 (padrão, Gerencial, em branco e as 2 cópias do e2e_e23).
  - Gerencial (g28, sem mudança): gerencial 69, matriz 59, registros 64, tabelas 59, compartilhar 27.
  - Na 1ª rodada falharam: `e2e_inventario` (2: a tabela ganhou a 1ª coluna das caixinhas; expectativa ajustada), `e2e_e29` (1: conferia a versão "e29"; agora aceita e29 ou mais nova) e `e2e_e16` (parou no "reabrindo, lembra a aba Contratos" com 4 testes ao mesmo tempo; sozinho, 30 ok).
  - Testes antigos ajustados porque o handover saiu da janela da operação: `e2e_engenharia` (ajudante `handoverPelaBarra`), `e2e_e10` (pelo "Handover →" da lista) e `e2e_seguranca` (um "Continuar →" a mais).
  - **Não rodados** (faltam as planilhas do Hugo): `e2e_contratos_reais`, `e2e_atualizacao`, `e2e_importar`, `teste_bp/e2e_bp.js`, `e2e_e23` com arquivo de contrato.
  - ClamAV: 0 vírus em 5 arquivos (padrão, em branco, Gerencial e as 2 cópias compartilhadas).
- **Entrega V17:** `EARL_Forecast_V17.html`, `EARL_Forecast_V17_em_branco.html` e este prompt.

### e29 + Gerencial g28 — número com ponto, arquivo completo, filtros com caixinhas, excluir vários contratos, inventário em US$, COGS final, concluída travada — entrega _V16 (03/12/2026)

- **Pedidos do Hugo (03/12/2026):** "em exportar dados ... a opção de exportar o arquivo completo com todos os grupos e contratos"; "todos os filtros em drop list do app devem permitir a escrita e a seleção múltipla através de checkbox à esquerda da opção"; "o quadro de seleção de cores das sondas está com um zoom muito grande ... todo o quadro sempre visível ... sem scroll"; "ao adicionar uma terceira casa decimal em números não inteiros no COGS, o app está entendendo que se trata de um número inteiro, multiplicando o resultado final por 1000 ... revise todos os outros cálculos"; em Contratos, "um botão de excluir contrato ... check box ao lado esquerdo de cada contrato"; em Gráficos, "um gráfico das sondas com maior inventário em dólares e outro que o usuário possa visualizar o valor de inventário"; no "Receita por contrato e mês", "uma chave para ... receita ou COGS"; em Comparar registros, "um gráfico de barras com curvas de tendência com os inventários das sondas"; no Inventário das sondas, "os COGS dos materiais a bordo e no card ... o valor final do inventário em dólares"; ao concluir, "sobrescreva o valor final em dólares dos COGS, tanto das químicas quanto de casing" e "a operação concluída deve ser bloqueada para edição a menos que seja reaberta".
- **Leitura de números** (`eng_contratos.js`): `engNumLer(v, br)`; `engNum` (o que se digita: um ponto só = decimal) e `engNumBR` (texto de planilha: "1.000" = mil). `engNumBR` nas planilhas de contrato/COGS e no banco de químicas (`eng_quimicos.js`); `engNumTxt` grava como texto com vírgula.
- **Arquivo completo** (`eng_e19.js`: `engExpSel.modo` 'ct' | 'completo'; `eng_app.js`: `engExportar(ids, gids, completo)` → `EARL_FORECAST_COMPLETO_<data>.json` com `{completo: true, grupos: [{nome, contratos: [nomes]}]}`; o importar recria cada grupo pelos nomes dos contratos importados).
- **Filtros** (`patch_e29.py`): `planF` com listas (`engFLista`; os guardados de antes viram lista); Sonda (`String(r.id)`), Tipo (`TIPOS_OP`) e Status (`PJ_STATUS_META`) com o `MultiSel` do EARL (`.msel`), e "Limpar" (`.eng-pf-limpar`); `eng_e17.js` e `eng_inventario.js` usam `planF.rig` como lista. Gerencial: ver g28.
- **Cores da sonda** (`eng_e17.js` + `eng.css`): `.eng-cor-grid` com 10 colunas de 22 px; o quadro se reposiciona (ref) para caber na tela.
- **Excluir contratos** (`eng_e29.js`: `engExcl`, `engCtApagarVarios`, `engExclCard`, `engExclBarra`; `eng_e22.js`: `engCardCt`, grupos abertos, `engCardsBarra`, botão `.eng2-excl-ab`): confirmação (digitar APAGAR quando há operações); apaga contratos, operações, handovers, contagens e modelos; ids em `ctApagados`; limpa `gerCfg`/`expCfg`.
- **Inventário** (`eng_inventario.js`): `engInvCogsU`, `engInvValor`, `engInvPacote` (→ `engPacoteGerencial().inventario`: `[{id, rigId, sonda, contratos, data, por, itens:[{sap, nome, unid, qtd, cogsUsd}], valorUsd, semCogs}]`), `window.engInvValorAtual`; KPI `.ei-kpi-valor`; cartão `.ei-card-v`; tabela com "COGS unit. US$", "Total US$" (`.ei-tot-usd`) e a linha `tr.ei-mat-valor` (`td.ei-tot-geral`); contagem com `.ei-cogs-u`/`.ei-cogs-t` e `tr.ei-ed-valor`; Excel com as colunas novas.
- **COGS final na conclusão** (`eng_contratos.js`): campo `.ec-cogs-tot-<quim|cas>` (vazio = quantidade × COGS unitário, que aparece em cinza; digitado = `usdTot`, `td.manual`, "↺" `.ec-cogs-reset`); `ppuCons.quim/cas[].usdTot`; o pacote marca `cogsManual`; `eng_e28.js` (Divergências) usa o valor digitado (✎ `.eng-div-man`).
- **Concluída travada** (`patch_e29.py`): `travado` e o `<fieldset disabled>` também na concluída; sem "Σ Consumo" na janela e na lista; o botão de baixo é "Fechar"; `engConsBanner` com `.ec-banner-trava` e o botão `.ec-banner-div`; `engReabrir` (`eng_e17.js`) leva o `ppuCons` para `concRasc` (`engConsParaRasc`).
- **Gerencial g28:** ver o README do Gerencial (filtros `[data-mf]` + `#tfPop`; `S.recMet`; `consolidar().inv`; `GF.inv`; `cartaoInvMes`; `cmpinv`; `reg.inv`/`invDoReg`; `cartaoEmp` com `rotX`/`rotXL`).
- **Montagem:** `build_incremental.py` (novo) + `patch_e29.py` (o `patch_engenharia.py` também chama o `patch_e29.aplicar`). Uso: `python3 engenharia/build_incremental.py 703a8dd <saída>`; depois `python3 gerencial/build_gerencial.py ...` como sempre (o Gerencial embutido é montado do `gerencial.html` atual).
- **Versões:** `EARL Forecast e29 (base v115)`, `EARL Gerencial g28`.
- **Testes (03/12/2026):** todos sem falha no fim.
  - Engenharia: engenharia 63, contratos 85, quimicos 36, espaco 12, inventario 54, painel 23, e10 37, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 57, e22 37, e23 51 (sem o arquivo de contrato), e25 23, e26 31, e27 29, e28 42, **e29 45** (novo); `e2e_seguranca` 45 (padrão, Gerencial, em branco e as 2 cópias do e2e_e23).
  - Gerencial (g28): gerencial 69, matriz 59, registros 64, tabelas 59, compartilhar 27.
  - Na 1ª rodada falharam: `e2e_contratos` (o teste mudava o consumo e o risco de uma operação concluída, que agora fica travada; passou a reabrir e concluir de novo; como concluir zera o risco, a conta do risco numa concluída é conferida gravando o risco no banco), `e2e_inventario` (tempo esgotado com 4 testes ao mesmo tempo; sozinho, 54 ok) e `e2e_e23` (sem o arquivo de contrato o teste quebrava — também na V15 —, porque o arquivo novo só grava o banco na 1ª alteração; corrigido).
  - Testes antigos ajustados às mudanças pedidas: concluída travada (`e2e_contratos`, `e2e_e19`, `e2e_e26`), filtros com caixinhas (`e2e_e16`, `e2e_e17`, `e2e_e22`, `e2e_contratos` e os do Gerencial; ajudantes novos no `tests/harness.js`), colunas do inventário (`e2e_inventario`), 6 gráficos (`e2e_e26`, `e2e_e28`), COGS pelo pacote (`e2e_quimicos`), versão g28.
  - **Não rodados** (faltam as planilhas do Hugo): `e2e_contratos_reais`, `e2e_atualizacao`, `e2e_importar`, `teste_bp/e2e_bp.js`, `e2e_e23` com arquivo de contrato.
  - ClamAV: 0 vírus em 5 arquivos (padrão, em branco, Gerencial e as 2 cópias compartilhadas).
- **Entrega V16:** `EARL_Forecast_V16.html`, `EARL_Forecast_V16_em_branco.html` e este prompt.

### e28 + Gerencial g27 — título da operação, cancelar, concluir depois, divergências, gráficos horizontais — entrega _V15 (30/11/2026)

- **Pedidos do Hugo (30/11/2026):** no box de concluir operação: "campo para comentários"; "na seleção dos materiais seja possível escrever ou o número SAP ou o nome do produto"; "pré-visualização do COGS total assim como está na receita nos itens PPUs"; "as químicas e casing equipments disponíveis para seleção devem ser os disponíveis no banco de dados dos produtos no app"; "no cabeçalho as informações do cabeçalho do box da operação como tipo de operação, revestimento, etc."; "permita que o usuário salve a edição para concluir em um outro momento". No box da operação: "Título da Operação no campo 1 Identificação, de escrita livre, no início dessa seção, numa linha inteira"; "use esse campo como nome no display das operações no gantt, calendário, etc."; "botão para visualizar as divergências de consumo"; "botão para operação cancelada … travando o box para edição e … com uma transparência … como se fosse uma sombra". Nos gráficos de barras: "troque por gráficos de barras na horizontal os 4 gráficos posicionando-os em duas colunas".
- **Código:** `eng_e28.js` (App): `engTitOp`/`engNomeOp`, `engCancelada`, `engCatQuim`/`engCatCas`, `engBuscaCat`, `engCancelar`/`engReativar` (askConfirm com `input` do motivo), `engE28Banner` (faixa cancelada / rascunho), `engE28Botoes` (no lugar do `engConcBotoes` no rodapé: Divergências ou Cancelar; na cancelada, Reativar), `engDivergencias`/`renderEngDiv` (estado `engDiv`).
- **Patch, bloco e28:** campo `titulo` (salvo com trim em `savePlanned`); topo da janela; `travado` também na cancelada; `<fieldset class="eng-mb-fs" disabled>` em volta do corpo da janela; sem "Σ Consumo PPU" e sem o resumo de receita na cancelada; `pjTravadaEng` inclui a cancelada (não se arrasta, data travada na lista); Gantt (`renderPlanGantt` sem tirar as canceladas; `.gp.eng-canc`; título nos rótulos e nas barras), calendário (`.eng-cal-op`, `.eng-canc`), lista (`tr.eng-canc`, `.eng-tit-l`); legenda "Cancelada"; `chemItems` e `matCatalogo('quimico')` = `engCatQuim()`; `duplicatePlanned` sem `ppuCons`/`concluida`/`concRasc`/`cancelada`; pílula `canc` em `engPilOk`/`engPilFiltra` (prev/conc/atras não contam a cancelada).
- **eng_contratos.js (janela de consumo/concluir):** `engConsCab` (cabeçalho), busca `.ec-busca-<quim|cas>` (lista `.ec-busca-it`, Enter = primeiro, Esc limpa), `tfoot` com `.ec-tot-cogs-<campo>`, comentários `.ec-cons-obs` → `ppuCons.obs`, `salvarRasc` → `concRasc {data, linhas, quim, cas, pes, obs, em, por}` (strings como digitadas); `abrirEngCons` com `concluir` e `concRasc` abre do rascunho; `engSemRasc` tira o rascunho quando conclui.
- **eng_e17.js:** botão "✓ Continuar a conclusão" (`.eng-concluir-rasc`); `ENG_PILULAS` com "Canceladas"; `engPilEscopo` com as canceladas; `duplicarPoco` sem `concRasc`/`cancelada`; `engRC` = null na cancelada.
- **Gerencial g27:** `GF_ORDEM = ['ppu', 'ct', 'risco', 'sonda', 'acab']`; `cardsGf` dentro de `.gf-grade` (2 colunas; `.gf-largo` no acab); `desenharBarrasH` no lugar de `desenharBarrasV` (com `barraH`).
- **Versões:** `EARL Forecast e28 (base v115)`, `EARL Gerencial g27`.
- **Testes (30/11/2026):** todos sem falha (32 rodadas).
  - Engenharia: engenharia 63, contratos 80, quimicos 36, espaco 12, inventario 54, painel 23, e10 37, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 57, e22 37, e23 54, e25 23, e26 31, e27 29, **e28 42** (novo).
  - Gerencial (g27): gerencial 69, matriz 59, registros 64, tabelas 59, compartilhar 27. BP: 58.
  - Na 1ª rodada falharam: `e2e_gerencial` (3: o HALAD-344 escolhido agora é o do banco de químicas, com COGS US$ 5,24/LB — antes vinha de outra lista, sem COGS) e a versão (g26 → g27) em `e2e_matriz`, `e2e_registros` e `e2e_tabelas`; ajustados, passaram.
  - Testes antigos ajustados: `e2e_contratos` (química pela busca, só do banco de químicas; HALAD-344 a US$ 10 para manter as contas), `e2e_quimicos` e `e2e_engenharia` (busca pelo SAP), `e2e_e26` (barras horizontais, ordem dos gráficos), `e2e_gerencial` (COGS do HALAD-344). O botão ficou "⊘ Marcar como cancelada" (com "Cancelar operação", os testes — e as pessoas — confundiam com o "Cancelar" que fecha a janela).
  - Contratos reais (`$S/ctr/out22`, `--compat` dos V14 de `$S/ctr/out21`): 142; `e2e_atualizacao` V14→V15 42; `e2e_importar` PA→BDII 9, BP→DC 9. `e2e_seguranca`: 85.
  - ClamAV: 0 vírus no arquivo entregue, no Gerencial, nos 7 de contrato e nas 3 cópias compartilhadas (12 arquivos).
- **Entrega V15:** só `EARL_Forecast_V15.html` e este prompt.

### e27 + Gerencial g26 — valores em US$ na janela da operação; consumo por mês; receita por contrato embaixo da matriz — entrega _V14 (28/11/2026)

- **Pedidos do Hugo (28/11/2026, com 2 imagens e o BrandStyleGuide.pdf):** "não precisa me enviar todos os arquivos, pode me enviar somente um arquivo em branco"; "preciso ver no box da operação o valor unitário (somente o final em US$) do item PPU e o total considerando a quantidade inserida pelo usuário"; "o mesmo exercício para o COGS dos químicos e Casing"; "ver o consumo de química e casing por mês por produto: uma forma de tabela e também gráfico com os itens mais utilizados"; "passe o gráfico Receita e COGS por mês para debaixo da tabela [Receita e COGS] e faça similar ao gráfico de RES anexo, mantendo os padrões de cores do brand style, pode remover a parte de COGS, fazendo o gráfico somente com as receitas por contrato em cada mês com as curvas de tendência ... permitindo a seleção dos contratos pelas legendas".
- **Janela da operação** (`eng_e27.js`; patch, bloco e27; CSS no fim do `eng.css`):
  - `ResPicker` (componente do app base) ganhou as props `valor` (linha → `{u: US$ unitário ou null, tit}`), `valorLabel`, `totalLabel`, `somaLabel`; com `valor`, a classe `rp-wval` e duas colunas depois da quantidade (`.rp-val`, `.rp-val-t`) e a soma `.rp-tot` ("N linha(s) sem valor" quando falta preço/COGS).
  - Itens PPU: `engVal27Ppu(ctObj, x, d.date)` = `engUsdLinha(1, ctPreco(ct, ref, data), data)` (o mesmo cálculo da receita da operação, `engRC`); sem data, hoje. Dica da célula: de onde veio (reajuste, US$, R$ ÷ câmbio).
  - Químicas e Casing: `engVal27Cogs(x)` = `engCogsDe(engCogsIdx(), …).usd` (o mesmo índice do rodapé, em `engRcCache.idx`).
  - Tela ≤ 760 px: as colunas de valor somem; a soma fica.
- **Gerencial g26** (`gerencial.html`):
  - Saíram `cartaoGrafico`, `desenharGrafico`, `desenharClientes`, `tendencia`, `tendRot`, `GMODOS`, `coresClientes`, `valMet` e os estados `S.gmodo`/`S.tend` (o seletor `GMET`/`seletorMet` continua na comparação de registros).
  - Componente novo de **barras empilhadas por mês** (`cartaoEmp(D)` gera o HTML; `desenharEmp(card)` desenha; `empDesenharTodos()` no fim do `render()` e no redimensionar): `D = {id, tit, nota, meses, todas:[{k, rot, sub, v:[por mês], tot, cor?}], topN, linPadrao, un, extra, excel(), aoClicarMes}`. Estado por gráfico em `CHV('emp_<id>')`: `ocultos`, `lin` (`curvas`|`linear`|`nenhuma`), `n` (5/8/12). Legenda = botões `.emp-chip` (clique mostra/esconde; `.off`), "Todos"/"Nenhum"; passar o mouse destaca a série (os outros ficam `#D4DADD`, sem transparência); clique numa parte da barra (`.emp-seg`) = só aquela série; linhas `.emp-lin` no eixo da direita (curva monotônica `curvaMon` ou reta `regLin`); totais `.emp-tot` por cima. Paleta `EMP_PAL` (HAL RED, cinzas e vermelhos funcionais do Brand Style Guide, preto); "Outros" `#A8AFB5`.
  - **Receita por contrato e mês** (`cartaoRecCt`, id `recct`): embaixo da matriz (`cartoesQuartos + cartaoMatriz + cartaoRecCt`), receita `x.rU` das `A.linhas` por `o.contratoId`, cor fixa por contrato (`coresCts`: ordem da receita de todos os arquivos); clique no mês fora das barras = `verMesNaTabela`; Excel com 3 abas (receita, realizada, prevista). "Ocultar gráfico" continua (`S.graf`).
  - **Químicas e Casing** (`telaMatMes`, depois da tabela de sempre): `mats()` passou a guardar `mq`/`mu` por mês (`l.data`; quantidade e COGS × `l.f` × `fLin`); tabela `tabelaF(id + 'Mes')` com um mês por coluna e o Total (COGS: rodapé com a soma de cada mês); "Quantidade | COGS (US$)" (`S.matMed`, `CHV('matmed')`); gráfico `quimG`/`casG` (COGS US$, top N + Outros, abre "Sem linhas"); Excel com "Quantidade por mês" e "COGS US$ por mês".
  - Cuidado: já existia uma `baixarXlsx(wb, nomeCompleto)` mais abaixo no arquivo; o componente usa essa (com `_AAAA-MM-DD.xlsx` no nome).
- **Versões:** `EARL Forecast e27 (base v115)`, `EARL Gerencial g26`.
- **Testes (28/11/2026):** todos sem falha (31 rodadas).
  - Engenharia: engenharia 63, contratos 79, quimicos 36, espaco 12, inventario 54, painel 23, e10 37, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 57, e22 37, e23 54, e25 23, e26 31, **e27 29** (novo).
  - Gerencial (g26): gerencial 69, matriz 59, registros 64, tabelas 59, compartilhar 27. BP: 58.
  - Testes antigos ajustados porque conferiam o gráfico por mês que saiu: `e2e_gerencial` (o bloco "por cliente" virou "receita por contrato", com 3 contratos: empilhamento, cores, curvas, tendência linear, legenda, Todos/Nenhum, clique, Excel, guardar), `e2e_matriz`, `e2e_registros`, `e2e_tabelas` (versão), `e2e_compartilhar`, `e2e_contratos`, `e2e_painel`, `e2e_e26`, `teste_bp/e2e_bp.js` (a curva e a reta da tendência conferidas com a planilha do BP).
  - Na 1ª rodada, `e2e_painel` e `e2e_e26` falharam (1 cada) porque ainda procuravam o gráfico antigo; ajustados, passaram (23 e 31).
  - Contratos reais (`$S/ctr/out21`, `--compat` dos V13 de `$S/ctr/out20`): 142; `e2e_atualizacao` V13→V14 42; `e2e_importar` PA→BDII 9, BP→DC 9. `e2e_seguranca`: 85.
  - ClamAV: 0 vírus no arquivo entregue, no Gerencial, nos 7 de contrato e nas 3 cópias compartilhadas (12 arquivos).
- **Entrega V14:** só `EARL_Forecast_V14.html` (o arquivo padrão, sem operações) e este prompt.

### e26 + Gerencial g25 — sem margem; aba "Gráficos" nos Indicadores — entrega _V13 (28/11/2026)

- **Pedidos do Hugo (28/11/2026):** "Retire tudo o que se refere a margem de todos os indicadores ou no contrato também, não precisamos dessa informação e ela está errada tecnicamente"; "crie novos indicadores como as PPUs de maior retorno em dólares permitindo que seja feito o filtro individualmente no gráfico, pode ser um gráfico de barras na vertical"; "outro gráfico de barras na vertical para os contratos contabilizando receita e COGS, também podendo fazer os filtros"; "pense em outros gráficos que seriam importantes como PPUs próximos de acabar".
- **Margem (tudo fora):**
  - Forecast: `eng_e17.js` (janela da operação), `eng_contratos.js` (resumo do consumo `.ec-res-margem`, cartão `.ec-kpi-margem` da tela de receita, coluna do Excel do contrato, textos), `eng_cambio.js` (texto).
  - Gerencial g25: cartão `k-margem` (os cartões ficaram 4, grade de 4); `GMET` sem `mg` (gmet guardado ou de versão compartilhada antiga volta para `ambos`); dicas dos gráficos; colunas de "Por contrato" (`linhaValores`), "Operações", "Registros"; comparação (`MEDIDAS`/`NOME_MED` sem `m`; cartões Receita, COGS, Operações); Excel consolidado; matriz: Total com Receita e COGS (`celulasMx`, cabeçalhos, `abaMatriz`). Aba "Receita e margem" → "Receita e COGS". Ficou código morto dos ramos `mg` (inalcançável).
- **Aba "Gráficos"** (`telas.graficos`, `cardsGf`, `gfLista(key, A)`, `desenharBarrasV`, `desenharGf`; estado `S.gf = {ppu|ct|risco|acab|sonda: {n, fora}}` guardado em `CHV('gf')`; `S.gfPop`/`S.gfQ` para a lista de itens):
  - `ppu`: soma `itensOpMx(x).v` por contrato|item (realizada/prevista);
  - `ct`: `A.porCt` (receita realizada + prevista, COGS ao lado); clique alterna `S.f.contrato`;
  - `risco`: por contrato, `gU` (cheia) − `rU` (com risco) das linhas;
  - `acab`: `A.ppu` com `contratado > 0`, (cons + aR) ÷ contratado; linha de 100%; `gf-al` com ≥ 90%;
  - `sonda`: `A.linhas` por `o.sonda`.
  - Rótulos inclinados (−40°), rolagem horizontal quando há muitas barras; a margem esquerda cresce para o nome da 1ª barra não cortar.
- **Achado:** nenhum dos 7 contratos reais tem `saldoIni` (saldo contratado) nos itens PPU, então o gráfico "perto de acabar" mostra como preencher.
- **Versões:** `EARL Forecast e26 (base v115)`, `EARL Gerencial g25`.
- **Testes (28/11/2026):** todos sem falha (29 rodadas).
  - Engenharia: engenharia 63, contratos 79, quimicos 36, espaco 12, inventario 54, painel 23, e10 37, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 57, e22 37, e23 54, e25 23, **e26 31** (novo).
  - Gerencial (g25): 62, 59, 68, 59, 27. BP: 59.
  - Testes antigos ajustados porque conferiam a margem ou a ordem das abas: `e2e_gerencial`, `e2e_matriz`, `e2e_registros`, `e2e_compartilhar`, `e2e_contratos`, `e2e_e16`, `teste_bp/e2e_bp.js`.
  - Contratos reais (`$S/ctr/out20`, `--compat` dos V12 de `$S/ctr/out19`): 142; `e2e_atualizacao` V12→V13 42; `e2e_importar` PA→BDII 9, BP→DC 9. `e2e_seguranca`: 85.
  - ClamAV: 0 vírus nos 8 arquivos entregues e nas 3 cópias compartilhadas.
- **Entrega V13:** `EARL_Forecast_V13.html`, os 7 `EARL_Forecast_<NOME>_V13.html` (`--compat` dos V12) e este prompt.

### e25 + Gerencial g24 — fila da sonda só com as posteriores vinculadas; "✎ abrir" a operação pelos Indicadores — entrega _V12 (28/11/2026)

- **Pedidos do Hugo (28/11/2026):**
  1. "estou duplicando uma operação não vinculada e o app segue me perguntando se quero que mova operações de datas anteriores. Lembrando que a sistemática de movimentação é de mover as operações vinculadas em cascata da operação que está sendo movida, ou seja, sempre serão operações posteriores, nunca anteriores, e uma operação sem vínculo não deveria mover nenhuma operação" (telas: NS-41 - ODN I, Foresea, "Disponibilidade de Equipamentos" em 12/01/2027 "Não vincular"; a janela propunha mover operações de 2026).
  2. "Permita também que eu possa clicar na operação na tabela [Receita, COGS e margem dos Indicadores] para abrir o box da operação para fazer modificações… crie um ícone ou algum lugar que o usuário possa clicar".
  3. "também permita que o usuário expanda e reduza a largura da primeira coluna [do Gantt] com o cursor, igual como foi feito na tabela dos indicadores".
- **Causa do 1:** o `planCascade` (depois de salvar ou mover no Gantt) percorria a fila inteira da sonda desde a primeira operação, empurrando toda operação que começasse antes do fim da anterior; operações antigas já sobrepostas (várias em 01/01, 01/03…) entravam na proposta, sem olhar o vínculo da operação salva.
- **Correção (patch, bloco e25, troca a função inteira):** sem vínculo (`anchor === 'fixed'`) → `[]`; senão só as do mesmo contrato e sonda com data **depois** da dela, em ordem, empurrando para o dia seguinte ao fim da anterior enquanto encostam; para na primeira sem vínculo ou que não encosta. O `planChain` (vínculo de datas ao mover/mudar a duração) não mudou.
- **2 (g24 + `eng_e25.js`):** `btAbrirOp(o)` no gerencial (matriz: linha `mx-op`; aba Operações: coluna Operação), só com `EMB` e `window.parent.engAbrirOperacao`; o clique é tratado antes do abrir/fechar da linha. No Forecast, `window.engAbrirOperacao(id)` faz `setPlanDraft({...j})` (a janela é desenhada em qualquer tela); salvar atualiza os Indicadores (`earlGerAtualizar`).
- **3 (`eng_e25.js` + patch):** `engGanttLblW` (estado, `eng_gantt_lblw_v1`, 120–700 px, padrão 190) no lugar de `LBLW0` (no `fill` e no `LBLW` do `renderPlanGantt`); `engGanttAlca()` (alça `.eng-glbl-rsz`, ponteiro + `requestAnimationFrame`, duplo clique = padrão) nas duas células do cabeçalho da 1ª coluna, que ficaram `sticky` à esquerda.
- **Versões:** `EARL Forecast e25 (base v115)`, `EARL Gerencial g24`.
- **Testes (28/11/2026):** todos sem falha.
  - Engenharia: engenharia 63, contratos 79, quimicos 36, espaco 12, inventario 54, painel 23, e10 37, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 57, e22 37, e23 54, **e25 23** (novo).
  - Gerencial: 62, 59, 71, 59, 27 (versão g24). BP: 59.
  - Contratos reais (`$S/ctr/out19`, `--compat` dos V11 de `$S/ctr/out18`): 142; `e2e_atualizacao` V11→V12 42; `e2e_importar` PA→BDII 9, BP→DC 9. `e2e_seguranca`: 85.
  - ClamAV: 0 vírus nos 8 arquivos entregues e nas cópias compartilhadas.
- **Entrega V12:** `EARL_Forecast_V12.html`, os 7 `EARL_Forecast_<NOME>_V12.html` (o Hugo trabalha nos arquivos de contrato; gerados com `--compat` dos V11) e este prompt.

### e24 — a cópia compartilhada não abre "em branco" — entrega _V11 (28/11/2026)

- **Relato do Hugo (28/11/2026):** "quando baixo o HTML para compartilhar com outro usuário o arquivo está indo em branco, preciso que vá com todas as informações do arquivo original".
- **Investigação:**
  - Juntei os bancos dos 7 contratos reais num arquivo padrão (41 contratos, 544 operações, banco de 1,4 MB). A cópia saiu com 9,7 MB e abriu com tudo num navegador limpo e num com o armazenamento do `file://` cheio (5,2 M caracteres; caminho `EARL_SH_SEM_ESPACO`).
  - **Sem JavaScript**, a cópia mostrava a página **toda em branco** (o `#app` era vazio). É o que se vê na pré-visualização do Outlook, do Teams, do SharePoint e do OneDrive.
  - O arquivo padrão novo vem com os 16 contratos de exemplo e **nenhuma operação**. Quem trabalha num arquivo de contrato (V09), ao abrir o padrão V10, vê outro armazenamento (outro prefixo); a cópia sai dele sem operações.
- **Mudanças (e24):**
  - `patch_engenharia.py`: `<div id="app">` com um aviso `.earl-semjs` (como abrir).
  - `eng_e23.js`: `engShAviso(doc, info)` monta o aviso da cópia (nome, data, contratos e operações ativos, nomes dos contratos — até 12 —, como abrir; tudo com `textContent`). `engShLimparClone(cl, info)` põe esse aviso no `#app` da cópia.
  - `eng.css`: o aviso fica escondido nos primeiros 2,5 s (`animation … backwards`), e o React troca o `#app` pela tela (o `createRoot` limpa o conteúdo). Sem animação no navegador, aparece direto.
  - Janela: "Cópia de: <arquivo aberto>" (`.eng-sh-origem`, `location.pathname`). Sem nenhuma operação, aviso vermelho (`.eng-sh-vazio`): abrir o arquivo do contrato e compartilhar de lá, ou importar.
  - Mensagem do e-mail: "a pré-visualização do Outlook ou do Teams não abre o EARL".
- **Versão:** `EARL Forecast e24 (base v115)`.
- **Testes (28/11/2026):** todos sem falha.
  - Engenharia: engenharia 63, contratos 79, quimicos 36, espaco 12, inventario 54, painel 23, e10 37, e12 50, e13 18, e15 27, e16 30, e17 42, e18 15, e19 57, e22 37, **e23 54** (com a abertura sem JavaScript, o aviso escondido com o programa rodando, "Cópia de:" e o aviso de arquivo sem operações).
  - Gerencial: 62, 59, 71, 59, 27. BP: 59 (montado de novo com `montar_bp.py`).
  - Contratos reais (gerados de novo em `$S/ctr/out18`, `--compat` dos V09 de `$S/ctr/out16`, os últimos de contrato entregues): 142; `e2e_atualizacao` V09→V11 42; `e2e_importar` PA→BDII 9, BP→DC 9. `e2e_seguranca`: 85 (com as cópias do e2e_e23, em `$S/e24/copias`).
  - ClamAV: 0 vírus nos 8 arquivos entregues e nas 3 cópias compartilhadas.
- **Como abrir (explicado ao Hugo):** no Outlook, "Salvar como" no anexo e dois cliques no arquivo salvo; no Teams, "…" → "Baixar" e dois cliques; se o e-mail bloquear .html, mandar o .zip ("Extrair tudo" antes de abrir).
- **Entrega V11:** `EARL_Forecast_V11.html`, os 7 `EARL_Forecast_<NOME>_V11.html` (o compartilhar novo também nos arquivos de contrato, onde estão os dados de quem trabalha neles) e este prompt.

### e23 + Gerencial g23 — "📤 Compartilhar (HTML)" é o próprio arquivo do Forecast, com o nome escolhido — entrega _V10 (27/11/2026)

- **Pedido do Hugo (27/11/2026):** "Não existe mais o arquivo gerencial. Eu preciso que você mude a parte de exportar, de compartilhar o HTML. O compartilhar o HTML agora vai ser compartilhar exatamente o arquivo que eu estou trabalhando… e bota uma opção para eu poder nomear o arquivo da maneira que eu quiser, antes de vir por e-mail."
- **Código novo:** `eng_e23.js` (entra depois do `eng_e22.js` no `patch_engenharia.py`; `renderEngSh()` na lista de janelas). Botão `.eng-compartilhar` na barra (`eng_app.js`). No Gerencial (g23), o `abrirCompartilhar` em modo embutido chama `window.parent.engCompartilharAbrir()` e volta; o compartilhar antigo (só os indicadores) fica no `EARL_Gerencial.html` separado (teste `e2e_compartilhar.js`).
- **Janela** (`.eng-sh`): "Nome do arquivo" (`.eng-sh-nome`, padrão `EARL_FORECAST_<CLIENTE>_<CONTRATO>_AAAA.MM.DD_HHhMM` com um contrato ativo, senão `EARL_FORECAST_AAAA.MM.DD_HHhMM`; "↺ nome padrão"), "Vai sair: …", avisos; "⬇ Baixar HTML", "⬇ Baixar .zip"; quadro "✉ Mandar por e-mail" (Para, Assunto — com o nome como foi escrito, com acento —, Mensagem, "Anexar compactado (.zip)") e "✉ Criar e-mail (.eml)". Só fecha pelos botões.
- **Nome do arquivo:** `engShNomeLimpo` tira `\ / : * ? " < > |` (viram "-"), caracteres de controle e **acentos** (`engShSemAcento`: ã → a, — → -). Achado: no Chromium, `a.download` com acento ou travessão faz o navegador salvar como "download" (o mesmo já tinha acontecido no Painel de Compras). O .eml sai com o mesmo nome (`<nome>.eml`).
- **Como a cópia é feita (`engShMontar`):**
  1. Dados: todas as chaves do `localStorage` com o prefixo deste arquivo (`EARL_ARMAZ.P`), descomprimidas (lembra quais estavam comprimidas, `lz`), menos `hal_cmt_dbsnap_v1`, `earl_sh_id`, `earl_fotos_sig_v1`; o banco é o da tela (`JSON.stringify(db)`); se ainda não houver `ger:registros_v1`, leva os registros da chave antiga `earlger:registros_v1`. Vão num `<script type="application/json" id="earl-sh-dados">` (com `<` como `\u003c`) logo antes do script do armazenamento.
  2. HTML: `document.documentElement.cloneNode(true)` e `engShLimparClone` (`#app` vazio; saem `[data-earl-rt]` — o `eng_redim.js` marca assim o estilo e a alça que cria —, `.earl-pl-tag`, `.eng-rz-alca`; no `<body>` só ficam `#btn-install` (escondido), `#app` e os scripts; sem `href` no `#pwa-manifest`; sem `data-engrz-*`/classes de arraste no `<html>`/`<body>`).
  3. No script do armazenamento (achado por `"  window.EARL_ENG_AVULSO=true;\n"` + `window.EARL_ARMAZ={P:P`): `var P='earlengsh<id>:';` e o bloco `/*EARL_SH_INI*/ … /*EARL_SH_FIM*/` logo depois de `window.EARL_ENG_AVULSO=true;` (antes do bloco da planilha dos arquivos de contrato). Na primeira vez que a cópia abre num navegador, grava as chaves (com `Z()` nas que estavam comprimidas) e marca `earl_sh_id`; ao reabrir, não grava de novo. Sem espaço: apaga o que entrou pela metade e o `getItem` devolve os dados embutidos (`EARL_SH_SEM_ESPACO`); armazenamento bloqueado: grava na memória. Cópia de uma cópia: o bloco antigo sai, o prefixo muda. Cópia de arquivo de contrato: o `earl_pl_id` vai junto, então o bloco da planilha não grava os dados da planilha por cima.
  4. `.zip` sem biblioteca (`engShZip`: `CompressionStream('deflate-raw')`, CRC32, nome UTF-8); .eml multipart com o anexo em base64 (`engShB64`), assunto com `=?UTF-8?B?…?=` quando tem acento.
- **Registros dos Indicadores por arquivo (g23):** `CHAVE_REG = EMB ? CHV('registros_v1') : 'earlger:registros_v1'`; na primeira vez (chave do arquivo vazia), copia os da chave antiga, menos numa cópia compartilhada (`parent.EARL_COMPARTILHADO`), que grava `[]` se vier sem registros.
- **Versões:** `EARL Forecast e23 (base v115)`, `EARL Gerencial g23`.
- **Testes (27/11/2026):** todos sem falha.
  - Engenharia: engenharia 63, contratos 79, quimicos 36, espaco 12, inventario 54, painel 23, e10 37, e12 50, e13 18, e15 27, **e16 30** (o compartilhar dos Indicadores agora abre a janela do Forecast e a cópia abre noutro navegador com os mesmos números, o registro e o Excel), e17 42, e18 15, e19 57, e22 37, **e23 47** (novo: `node tests/e2e_e23.js EARL_Engenharia.html <arquivo de contrato>`; com `EARL_E23_SAIDA=<pasta>` guarda as cópias).
  - Achados durante a rodada:
    - no Chromium, nome de arquivo baixado com acento ou travessão vira "download" → o nome sai sem acento;
    - os registros dos Indicadores ficavam numa chave só para todos os arquivos (não iam na cópia) → por arquivo (g23).
  - Gerencial: 62, 59, 71, 59, 27 (versão g23). **BP: 59** (arquivo de teste montado de novo com `montar_bp.py`).
  - Contratos reais (gerados de novo em `$S/ctr/out17`, `--compat` dos V09 de `$S/ctr/out16`): 142; `e2e_atualizacao` V09→V10 42; `e2e_importar` PA→BDII 9, BP→DC 9. `e2e_seguranca`: 85 (com as 3 cópias geradas pelo e2e_e23: do arquivo padrão, de uma cópia e de um arquivo de contrato).
  - ClamAV: 0 vírus no `EARL_Forecast_V10.html` e nas cópias compartilhadas.
- **Entrega V10:** só `EARL_Forecast_V10.html` e este prompt (regra da V08).

### e21 + e22 + Gerencial g22 — importar com "＋ Adicionar arquivos", desfazer/refazer, grupos de contratos, filtros que ficam, operações independentes — entrega _V09 (27/11/2026)

- **Pedidos do Hugo (27/11/2026), além dos da e19/e20 que ele achou que faltavam (todos conferidos no arquivo V09, com telas):**
  - "Ainda não consigo importar múltiplos arquivos json": a janela de escolher arquivos aceitava vários (Ctrl+clique), mas isso não era evidente;
  - agrupar contratos em cards com nome próprio; mover os cards com o cursor (a posição fica salva); exportar o grupo num .json (`EARL_FORECAST_<NOME DO CARD>_…`);
  - os filtros (Indicadores e contratos) ficam até a pessoa desfazer;
  - criar operação sem sonda; tirar o "Reiniciar" (faixa azul dos arquivos de contrato); desfazer/refazer como no Excel;
  - operações de contratos diferentes independentes (não pode haver vínculo entre operações da mesma sonda em contratos diferentes);
  - paleta de cores maior; tipos "Disponibilidade de Pessoal" e "Disponibilidade de Equipamentos";
  - bug: operação criada no contrato "Deepwater Aquila" (arquivo DC) não aparecia no Gantt.
- **e21 (importar):** `<input multiple>` já existia (e20). Agora a janela tem "＋ Adicionar arquivos" (`engImpSomarRef` → `engImportarArquivo(files, somar)`, soma à janela aberta; o mesmo arquivo não entra 2×), "×" para tirar um arquivo (`tirarArquivo`), a dica "segure Ctrl" e arrastar os .json para a tela (`dragover`/`drop` na janela; `renderEngImpDados` desenha "Solte aqui os arquivos .json"). Chave estável por arquivo `a.k` ("a1", "a2"…; seleção `"<a.k>|<id>"`).
- **e22 — causa do bug da Aquila:** o Gantt abre perto de hoje (nov/26) e mostra só o que está na janela; o contrato tem operações de jan a jun/26, então o Gantt abria vazio e a operação nova de março ficava fora. Correção: sem operação perto de hoje, abre com tudo (patch na `janelaPadrao`); salvar leva a janela até a operação (`engMostrarOpNoGantt`). Junto apareceu o outro problema: salvar no "Deepwater Aquila" propunha mover uma operação do "Deepwater Aquila_2026" (mesma sonda). `planCascade`/`planChain` agora só olham o mesmo contrato (`engCtChave` = contratoId ou cliente|rótulo) e não fazem fila sem sonda.
- **Desfazer/refazer:** refs `engUndoRef`/`engRedoRef` no começo do `App` (patch); o `updateDB` empilha o banco anterior (com a descrição do log) e limpa o refazer; `engDesfazer`/`engRefazer` trocam o estado e gravam (`saveDB`). Ctrl+Z/Ctrl+Y/Ctrl+Shift+Z fora de campos de texto e sem janela aberta. Botões na barra (`engHistBotoes`).
- **Cards e grupos** (`eng_e22.js`): `db.engCards = {ordem: ['ct:<id>'|'gr:<id>'], grupos: [{id, nome, ctIds}]}`; `engCardsLista` monta os itens (contratos novos entram no fim); o mapa dos cards na página inicial virou `(rCt => engCardsLista(...).map(...))((ct, i) => {card original})` (patch) e `engCardCt` põe o arrastar (HTML5 drag, tipo `text/x-earl-card`). Soltar à esquerda/direita = antes/depois; no meio do card do grupo = entra no grupo. Grupo fechado = card empilhado; aberto = pasta (`.eng2-grupo-aberto`) com "⬇ Exportar grupo", "✎ Renomear", "Desagrupar". Menu ⋯ do contrato: "🗂 Pôr num grupo…" e "↩ Tirar do grupo". Exportar: `engArqGrupo` (campo `grupo`), também na janela "Exportar dados" (seção Grupos, desmarcados no começo). Importar: `engImportarVarios` recria o grupo pelo nome (`a.grupo`).
- **Filtros que ficam:** Forecast — `planView`, `planF`, `planMF`, `planOrd`, `planSoJan`, `planListDays` começam de `engFiltroIni` (localStorage `eng_filtros_v1`) e são gravados num `useEffect`; Gerencial g22 — `S.f` e `S.tf` em `CHV('filtros')`/`CHV('tf')`, restaurados ao abrir (não na versão compartilhada); um cliente/contrato/região/tipo que não existe mais volta para "Todos".
- **Sem sonda:** `ok` não exige sonda; rótulo "Sonda (opcional)". **Tipos:** "Disponibilidade de Pessoal", "Disponibilidade de Equipamentos" (EN/ES). **Paleta:** 30 cores (`ENG_CORES_SONDA`, grade de 6). **Janelas:** alça visível no canto (`.eng-rz-alca`, para dentro da curva do canto). **Reiniciar:** saiu dos `gerar_html.js` e `teste_bp/montar_bp.py` (as funções ficam para os testes).
- **Versões:** `EARL Forecast e22 (base v115)`, `EARL Gerencial g22`.
- **Testes (27/11/2026):** todos sem falha.
  - Engenharia: engenharia 63, contratos 79, quimicos 36, espaco 12, inventario 54, **painel 23**, e10 37, e12 50, e13 18, e15 27, e16 29, e17 42, e18 15, **e19 57**, **e22 37**.
  - Correções nos testes durante a rodada:
    - `e2e_painel` esperava o menu ⋯ só com Arquivar/Apagar; agora tem também "🗂 Pôr num grupo…".
    - O `e2e_e19` parou porque a janelinha de cores (agora com 30 cores) abria fora da tela embaixo. Corrigido no app: `engAbrirCor` deixa a janelinha caber na tela, com `max-height` e rolagem.
  - Gerencial: 62, 59, 71, 59, 27. **BP: 59**. Atenção: o arquivo de teste BP (`$S/bp/EARL_Engenharia_BP_teste.html`) ainda era da e18, então as rodadas da V07 e da V08 testaram o BP com o app antigo. Agora ele é montado com `python3 teste_bp/montar_bp.py EARL_Engenharia.html $S/bp/seed_db.json $S/bp/EARL_Engenharia_BP_teste.html` **a cada versão**, antes do `e2e_bp`.
  - Contratos reais (gerados de novo com o código final em `$S/ctr/out16`, `--compat` dos V08 de `$S/ctr/out13`): 142 (com a conferência de que o "Reiniciar" saiu); `e2e_atualizacao` V08→V09 42; `e2e_importar` PA→BDII 9, BP→DC 9. `e2e_seguranca`: 70.
  - ClamAV: 0 vírus nos arquivos entregues.
- **Entrega V09:** o Hugo está usando os arquivos de contrato (a foto dele era do Shell, com o "Reiniciar"); por isso esta entrega leva, além do `EARL_Forecast_V09.html` e deste prompt, os 7 `EARL_Forecast_<NOME>_V09.html`. Na próxima, voltar à regra (só o padrão e o prompt), a não ser que ele peça.

### e20 — um .json por contrato, importar vários arquivos, entrega só do arquivo padrão — entrega _V08 (27/11/2026)

- **Pedidos do Hugo (27/11/2026):**
  - "Não precisa me enviar um arquivo para cada contrato mais, apenas um arquivo limpo padrão e o prompt de continuidade";
  - "para a nomenclatura considere apenas contratos ativos, não considere contratos arquivados";
  - "para os nomes dos arquivos exportados usar: EARL_FORECAST_"NOME DO CLIENTE"_"NOME DO CONTRATO"_AAAA.MM.DD_HH:MM; para arquivos com múltiplos contratos exportar um arquivo .json para cada contrato";
  - "permita também que ao importar eu consiga selecionar múltiplos arquivos json".
- **Exportar** (`eng_app.js`): `engExportar(ids)` gera um `File` por contrato ativo marcado (`engDbDoContrato(c)`: o contrato, as operações via `pjDoContrato`, os handovers com todas as operações dentro, o `invSondas` do `ctId`, os templates sem contrato ou dele; o resto do banco — sondas, câmbio, químicos, casing, logos, pessoas — vai inteiro) e baixa um a um (`setTimeout` de 400 ms). Nome `engNomeArqCt(c, quando)` = `EARL_FORECAST_` + cliente + `_` + contrato + `_` + `engCarimboArq()` (`AAAA.MM.DD_HHhMM`; "h" no lugar de ":"). Sem contrato ativo: um arquivo com tudo (`EARL_FORECAST_SEM-CONTRATOS_…`). A janela (`eng_e19.js`, `.eng-expsel`) lista os arquivos (`.eng-expsel-arqnome`), avisa os arquivados (`.eng-expsel-arq`) e as operações sem contrato ativo (`.eng-expsel-semct`); botão "⬇ Exportar N arquivos".
- **Importar vários** (`eng_app.js`): `<input type="file" multiple>`; `engImportarArquivo(files)` lê todos (os que não são exportação do EARL viram aviso), ordena por `geradoEm` e guarda `engImpDados = {arqs:[{nome, dados, geradoEm, por}], sel:["<nº>|<id>"…]}`. `engImportarVarios(im, sel, cambioArq)` aplica `engImportarContratos` arquivo por arquivo (o último ganha no mesmo contrato) e, com vários arquivos, refaz o "substituído / saem N" em relação ao que havia aqui antes (`srcId` no `rel`). A janela mostra "Arquivos (N)" no topo, a coluna "Arquivo" (nº, nome no `title`), "repetido: fica o do arquivo N (mais recente)" e, em "Nos arquivos", a soma (sondas, químicos e casing: o maior). "Substituir tudo" com vários: o 1º arquivo e, por cima, os contratos dos outros; o texto avisa que ficam só os contratos dos arquivos.
- **Entrega:** só `EARL_Forecast_V08.html` (o `EARL_Engenharia.html`, sem operações, com os 16 contratos do cadastro do EARL ativos) e `EARL_prompt_continuidade_V08.md`. Os contratos reais continuam gerados para os testes (`$S/ctr/gerar_todos13.sh` → `$S/ctr/out13`, `--compat` dos V07), mas não vão. O PDF não foi refeito nesta entrega (o texto do passo 21 no `gerar_deck.py` já fala de um .json por contrato e de importar vários).
- **Versão:** `EARL Forecast e20 (base v115)`; o Gerencial não mudou (g21).
- **Testes (27/11/2026):** todos sem falha.
  - Engenharia: engenharia 63, contratos 79, quimicos 36, espaco 12, inventario 54, painel 23, e10 37, **e12 50**, **e13 18**, e15 27, e16 29, e17 42, e18 15, **e19 50**.
  - Na suíte, `e2e_e12` e `e2e_e13` falharam só na conferência da versão: o padrão `/e1[2-9]/` não aceitava "e20". O padrão foi corrigido para `/e(1[2-9]|[2-9][0-9])\b/` e os dois rodaram de novo: 50 e 18.
  - Gerencial: 62, 59, 71, 59, 27. BP: 58.
  - Contratos reais: 135; `e2e_atualizacao` V07→V08 42; `e2e_importar` PA→BDII 9, BP→DC 9. `e2e_seguranca`: 70.
  - ClamAV: 0 vírus no `EARL_Forecast_V08.html`.

### e19 — exportar escolhendo os contratos, janelas de qualquer tamanho, calendário, cor da sonda nas barras — entrega _V07 (27/11/2026)

- **Pedidos do Hugo:**
  - ao exportar e importar dados, com mais de um contrato no arquivo, perguntar quais contratos exportar/importar;
  - todas as janelas ("box") do app mudam de tamanho em qualquer direção;
  - o total da receita nos Indicadores tinha um sombreado luminoso: usar o padrão do card "Visão geral" dos Contratos;
  - nome do arquivo exportado: EARL_FORECAST_"NOME DOS CONTRATOS"_AAAA.MM.DD_HH:MM;
  - duplicar o poço com uma caixa de marcar ao lado de cada operação (todas marcadas no começo);
  - tipos de operação "Entrega de Cimento/Blend" e "Perfuração";
  - calendário: mostrar o tipo da operação; o "abrir" do dia mostra só as operações daquele dia, para escolher qual editar (no lugar da janela antiga com Frentes e atividades e Na base);
  - cor para cada sonda: a barra na cor da sonda e a faixa de baixo na cor da legenda, como no EARL principal.
- **Exportar** (`eng_app.js` + `eng_e19.js`): o botão chama `engExportarPedir()`; com 2+ contratos ativos abre `renderEngExpSel` (`.eng-expsel`, todos marcados, `.eng-expsel-cb`, `.eng-expsel-todos`, `.eng-expsel-ok`); `engExportar(ids)` monta o `db` só com esses contratos (operações via `pjDoContrato`, handovers com todas as operações dentro, `invSondas` por `ctId`, templates sem contrato ou desses contratos); sondas, câmbio, químicos e casing vão sempre. Nome: `EARL_FORECAST_` + `engNomeArqCts` (maiúsculas, sem acento, "-" no lugar de espaço/pontuação, "&" fica; mais de 3 → 3 primeiros + `_E-MAIS-N`) + `_` + `engCarimboArq` (`AAAA.MM.DD_HHhMM`: **"h" no lugar de ":"**, que o Windows não aceita em nome de arquivo). Com um contrato só, exporta direto. **Importar** já perguntava (janela "⬆ Importar dados", contrato por contrato, todos marcados) — não mudou.
- **Janelas de qualquer tamanho** (`eng_redim.js`, script avulso no fim do `<body>`, fora do React; nada é posto dentro das janelas): olha o ponteiro perto da borda de `.modal`/`.dlg` (8 px fora, 4 px dentro, cantos 14 px) e marca o cursor (`html[data-engrz-cur]`); ao arrastar, fixa `position/left/top/width/height` com `!important` e `data-engrz` (mín. 280 × 160, dentro da tela); duplo clique na borda volta ao normal; o clique que termina o arraste é engolido (não fecha a janela). Cópia igual no `gerencial.html` (entre `EARL_REDIM_INICIO`/`EARL_REDIM_FIM`), conferida pelo `patch_engenharia.py`.
- **Cartão vermelho (Gerencial g21):** `.kpi.dest` = gradiente `#D71F34 → #CC0000 → #961B24` (150deg), borda `#CC0000`, sombra `0 1px 2px rgba(42,47,48,.2), 0 34px 60px -34px rgba(42,47,48,.7)` — igual ao `.eng2-hero`. `VERSAO = 'EARL Gerencial g21'`.
- **Duplicar o poço** (`eng_e17.js`): `engDup.marc` (ids marcados; todos no começo); coluna de caixas + "marcar todas" no cabeçalho; a linha desmarcada fica riscada "(não vai)"; o deslocamento das datas sai da 1ª marcada ("Data da 1ª operação marcada"); botão "Duplicar o poço (N operações)" conta as marcadas e trava sem nenhuma. Tabela com `data-tf="0"` (sem filtro/ordem).
- **Tipos** (patch, bloco e19): "Entrega de Cimento/Blend" (`casing:false, vida:'optional'`, duração padrão 1 dia) depois de "Perfuração"; EN "Cement/Blend delivery", ES "Entrega de Cemento/Blend" (o EARL base já tinha "Perfuração" nas traduções).
- **Calendário** (patch + `eng_e19.js`): o chip do dia ganhou `engCalTipo(j)` (o tipo, embaixo de sonda · poço); o "abrir" chama `setEngDia(d)` → `renderEngDia` (`.eng-dia-modal`): só as operações daquele dia (de `planFiltered`, sem as canceladas, `pjDays`), com sonda · poço, tipo, período, situação, receita/COGS e "Editar ›"; clicar abre `setPlanDraft`; "+ Nova operação neste dia" (`newPlanDraft({date})`). A janela antiga do EARL (`setDiaPanel`) continua só no selo "⛭ frentes" (não usado no Forecast).
- **Cor da sonda nas barras** (patch + `eng_e19.js`): `engBarraCor(j, cor, faixa)` → `{background: cor da sonda, color, boxShadow: 'inset 0 -Npx 0 ' + cor da legenda}` (N = 5 no Gantt por sonda/por data, 4 no "Sonda contínua", 3 no calendário); `engBarraTxt` (texto escuro em cor clara, luz > 165). Sem cor, nada muda. A janelinha (`renderEngCorPop`) virou "Cor da sonda", com "Outra cor" (`<input type="color">`, `engMudarCor(rid, cor, true)` não fecha). A linha da sonda no Gantt ficou com 10% (era 16%). Legenda: `engLgdSonda()`.
- **Testes:** `tests/e2e_e19.js` (41). `tests/harness.js`: `exportarDados(p, sel)` (clica e confirma a janela, se abrir) — usado por `e2e_engenharia`, `e2e_inventario`, `e2e_quimicos`, `e2e_e15`, `e2e_e16`, `e2e_seguranca`; os nomes esperados passaram a `EARL_FORECAST_…`. `e2e_e10` confere o cartão sem brilho; `e2e_e17` lê a cor da situação na faixa de baixo quando a barra tem a cor da sonda; os do Gerencial esperam `g21`. `contratos_reais/e2e_importar.js`, `walkthrough/capturar.js` (tela nova `22a_exportar.jpg`) e o `tutorial/gravar_tutorial.js` (parado) confirmam a janela.
- **PDF V07:** passo 6 (cor da sonda na barra), 7 (calendário e duplicar marcando), 8 (janela muda de tamanho) e 21 (exportar e importar, duas telas).
- **Contratos reais V07:** `$S/ctr/gerar_todos12.sh` → `$S/ctr/out12`, `--compat` dos V06. Cada arquivo tem um contrato: "Exportar dados" exporta direto.
- **Testes (27/11/2026):** todos sem falha.
  - Engenharia: engenharia 62, **contratos 78**, quimicos 36, espaco 12, inventario 54, painel 23, e10 37, e12 50, e13 18, **e15 26**, e16 29, e17 42, e18 15, **e19 41**.
  - Na suíte, dois testes antigos pararam na exportação nova; os dois foram corrigidos no teste e rodados de novo. O `e2e_contratos` clicava em "Exportar dados" e esperava o download direto: passou a usar `exportarDados`, 78. O `e2e_e15` procurava o texto antigo do aviso ("tudo: 4 contrato(s)"): 26.
  - Gerencial: 62, 59, 71, 59, 27. BP: 58.
  - Contratos reais: 135; `e2e_atualizacao` V06→V07 42; `e2e_importar` PA→BDII 9, BP→DC 9.
  - `e2e_seguranca`: 70 (com os 7 contratos V07 e o BP).
  - ClamAV: 0 vírus nos 9 arquivos entregues.

### e18 — data passada, janela só fecha pelos botões, Cimento G a US$ 7,77/sk, sem "Consumo e receita" — entrega _V06 (26/11/2026)

- **Pedidos:**
  - permitir criar a operação com data anterior à atual;
  - a janela da operação não fecha ao clicar fora, só pelos botões;
  - corrigir o COGS do Cimento G (100003685) para US$ 7,77/sk em todos os arquivos;
  - remover a pílula "Consumo e receita" de dentro dos contratos.
- **Data passada** (patch, bloco e18): saíram o `min` do campo e a condição `!(!d.id && d.date < todayStr())` do botão Salvar. O aviso `.eng-retro` sugere concluir depois.
- **Janela:** o `onClick` do fundo da janela da operação não fecha mais. As janelas de consumo (`eng_contratos.js`), concluir e duplicar (`eng_e17.js`) também não.
- **Cimento G:**
  - `quimicos_base.json` passou a 7,77;
  - em `engQuimMig`, uma correção única com a flag `cogsCimentoGV1 {em, de, para}`: põe 7,77, ou inclui o cimento se ele faltar, e grava `quimHist` "qh_e18_cimento_g";
  - no `gerar_html.js`, `delete d.cogsCimentoGV1` depois de pôr os químicos da planilha (a correção acontece ao abrir), e a conferência espera a planilha com o cimento a 7,77 (campo `cimentoG` no relatório);
  - `demo.js` não sorteia o cimento;
  - testes `e2e_bp`/`e2e_contratos_reais`: o esperado é COGS planilha − qtd × (custo da planilha − 7,77) × (1 − risco).
- **"Consumo e receita":** saiu de `[['gantt'…]]` (abas do plano); a tela fica para os testes (`window.engPlanView('rec')`). Os testes que clicavam na pílula usam essa função.
- **PDF V06:** passo 13 "Receita e COGS da operação" (tela `12_resumo_op.jpg`). O filtro e o consumo são capturados a partir da Lista.
- **Contratos reais V06:** `$S/ctr/gerar_todos11.sh` → `$S/ctr/out11`, `--compat` dos V05. Cimento no banco de químicos de cada arquivo antes da correção: PA, BW, BD II, Shell e BP a 13,15 (das planilhas); CE com a base (já 7,77); DC sem o cimento (entra a 7,77).
- **Testes (26/11/2026):** todos sem falha.
  - Engenharia: 62, 78, **quimicos 36** (base do cimento 7,77), 12, 54, 23, 37, 50, 18, 26, 29, 42, **e18 15**.
  - Gerencial: 62, 59, 71, 59, 27. BP: 58 (COGS = planilha com o cimento a 7,77).
  - Contratos reais: 135; `e2e_atualizacao` V05→V06 42; `e2e_importar` PA→BDII 9, BP→DC 9.
  - `e2e_seguranca`: 70. Na suíte ele não rodou na 1ª vez: o comentário "// e18" fechava a linha do laço. Corrigido para `/* */` e rodado de novo: 70.
  - ClamAV: 0 vírus nos 9 arquivos entregues.

### e17 — concluir a operação, pílulas, receita/COGS nas telas, duplicar o poço, cor das sondas, Perfuração — entrega _V05 (26/11/2026)

- **Pedidos (25–26/11):**
  - filtro de sonda só com as sondas que têm operação;
  - um lugar para marcar a operação como concluída, perguntando se as contingências foram usadas (não pode fechar com item em contingência);
  - colorir as linhas de uma sonda no Gantt;
  - receita e COGS de cada operação nos modos de visualização;
  - pílulas de filtro (previstas, concluídas, contingência, risco…);
  - receita e COGS na janela da operação, com a contingência e o risco (× (1 − risco); 100% não acontece);
  - duplicar o poço inteiro;
  - tipo "Perfuração".
- **Código:** `engenharia/eng_e17.js` (incluído pelo patch depois do `eng_logo.js`), com os ajustes no `eng_contratos.js` (consumo em modo "concluir") e o bloco "e17" do `patch_engenharia.py`.
- **Concluir** (`engConcBotoes`, `abrirEngConcluir`, `renderEngConc`):
  - salva a operação (`savePlanned`);
  - lista as contingências (a da operação e as das linhas de PPU, químicas, casing, pessoal e equipamentos) com "✓ Usou" e "✕ Não usou" (e "todas/nenhuma"); "Continuar" fica travado até responder tudo;
  - grava: as usadas viram linhas normais (`cont: false`, sem `chance`); as não usadas saem; `contingencia: false`, `riscoRec: 0`, `risco: null`; Log "Contingências resolvidas para concluir";
  - abre o consumo (`abrirEngCons(pj, {concluir: true})`, já com o previsto); salvar grava `ppuCons` + `concluida {em, por}` (`engComConclusao`, Log "Operação concluída").
  - Concluída = `engConcluida(j)` = `concluida || ppuCons`. `pjCor` → 'concluida' (preto). "↺ Reabrir" (`engReabrir`) apaga `ppuCons` e `concluida`. Apagar o consumo também tira a conclusão.
- **Pílulas** (`engRenderPilulas`):
  - o estado `engPil` (localStorage `eng_pilulas_v1`) e `engPilOk`/`engPilFiltra` ficam no começo do App (patch, depois do `planF`), porque o `planBase` (useMemo, com `engPil` nas dependências) roda antes do código novo;
  - grupos: situação (prev, conc, atras), marcas (cont, risco, fora), handover (hoS, hoN); dentro do grupo "ou", entre grupos "e";
  - aparecem no Gantt, no Calendário e na Lista, com a contagem do escopo (contrato aberto ou os contratos do filtro).
- **Receita/COGS por operação** (`engRC`, cache por `db` numa WeakMap):
  - valor cheio, sem risco; realizado (ppuCons) ou previsto;
  - Gantt: `engRcLinha` (3ª linha; a célula do Gantt passou a `minHeight: 38` + `alignSelf: 'stretch'`) e `engRcTit` (texto da barra);
  - Calendário: `engRcCal`; Lista: `engRcTd` (colunas Receita e COGS) e o selo `engConcTag`.
- **Janela da operação** (`engResumoOp`, entre o formulário e o rodapé): Receita, COGS e Margem ao vivo = Σ × (1 − risco da linha) × (1 − risco da operação); mostra o valor cheio e, se concluída, o realizado.
- **Duplicar** (`engDuplicar`, `renderEngDup`):
  - poço com mais de uma operação (mesmo poço e contrato, sem as canceladas) → "Só esta operação" (`duplicatePlanned`, como antes) ou "O poço inteiro";
  - o poço inteiro pede o novo poço, a data da 1ª operação e a sonda (ou "a mesma de cada operação"); copia tudo com ids novos, deslocando as datas, sem consumo, handover, conclusão ou mobilização; Log "cópia do poço …".
- **Filtro de sonda** (`engRigsFiltro`): as sondas das operações do contrato aberto ou dos contratos do filtro "Contrato" (sem os arquivados) e a sonda escolhida.
- **Cor das sondas** (`engCoresSonda`, localStorage `eng_cores_sonda_v1`; `renderEngCorPop`, `renderEngCoresCss`):
  - o nome da sonda no Gantt (que abria a página da sonda, inexistente no app avulso) abre a paleta;
  - CSS por `.eng-gl[data-rig]` e `.eng-gj[data-rigrow]` (as linhas da operação ganharam `className: "eng-gj"` e `data-rigrow`).
- **Perfuração:** em `TIPOS_OP` (VIDA opcional), `DUR_BY_TIPO` 3, `HORIZON_DAYS` 180, traduções EN/ES. O leitor das planilhas continua mapeando perfuração para "Outros" com a descrição.
- **PDF V05:**
  - passo 6 (cor da sonda, receita/COGS, pílulas), passo 7 (duplicar o poço), passo 8 (receita/COGS na janela);
  - passo 12 "Concluir a operação" (telas `24_concluir.jpg` e `25_concluir_consumo.jpg`; `capturar.js` passo `concluir`).
- **Contratos reais V05:** `$S/ctr/gerar_todos10.sh` → `$S/ctr/out10`, com `--compat` dos arquivos V04 (`EARL_Forecast_<NOME>_V04.html`).
- **Testes (26/11/2026):** todos sem falha.
  - Engenharia: 62, 78, 36, 12, 54, 23, 37, **e12 50**, 18, 26, **e16 29**, **e17 42**.
  - e12 e e16 falharam na 1ª rodada por causa dos testes, não do app: com as colunas Receita/COGS o meio do título "Poço" caiu no ▾ (o teste agora clica no nome); e o e16 procurava a versão "e16". Ajustados e rodados de novo: 50 e 29.
  - Gerencial: 62, 59, 71, 59, 27. BP: 58.
  - Contratos reais: 135; `e2e_atualizacao` V04→V05 42; `e2e_importar` PA→BDII 9, BP→DC 9.
  - `e2e_seguranca`: 70. ClamAV: 0 vírus nos 9 arquivos entregues.

### e16 + Gerencial g20 — "Forecast", abas Indicadores e Contratos — entrega _V04 (25/11/2026)

- **Pedido:** "Vamos trocar o nome de engenharia para forecast de receita. Crie uma aba para indicadores e uma aba para os contratos: vejo os indicadores de um lado e os contratos do outro. Quando eu quiser alterar as operações, vou nos contratos. Assim a gente pode acabar com esse botão de exportar para o arquivo do gerencial. Vou usar esse arquivo como padrão: várias pessoas trabalham em contratos diferentes e exportam os dados; eu importo todos os contratos no meu aplicativo e vejo todos os indicadores de uma vez."
- **Segundo pedido (mesmo dia):** "Ao invés de escrever forecast de receita, deixa o título somente como forecast, porque a partir daí eu também quero tirar consumo de produto químico, consumo de casing equipment, o scheduling do pessoal… além da receita. Isso daí vai para um outro arquivo." → o nome ficou só **EARL Forecast** (título, cabeçalho, versão, arquivos entregues `EARL_Forecast_…_V04`). Entendido como: do Forecast saem a receita (Indicadores) e, pelas planilhas exportadas, o consumo de químicos, de casing e o pessoal para outros arquivos; **nenhuma função foi retirada**. Se o Hugo quis dizer tirar essas partes do arquivo, é uma mudança futura.
- **Nome** (`patch_engenharia.py`): `<title>EARL — Forecast</title>`, faixa vermelha, trilha (`plan.label`), título e subtítulo da página inicial ("Indicadores e contratos."), `EARL_VERSION = 'EARL Forecast e16 (base v115)'`, aviso sem internet. Contratos reais: `EARL — Forecast (PA)` (`gerar_html.js`); teste BP: `EARL — Forecast (TESTE BP)` (`montar_bp.py`). **Não mudaram** (de propósito): os nomes dos arquivos no repositório, o prefixo do armazenamento (`earleng…`, mudar perderia os dados das pessoas), os tipos das planilhas `EARL-Eng-…` (o Painel de Compras lê) e o PLID dos contratos reais. Exportação: `EARL_Forecast_dados_<data>.json`, `app: 'EARL Forecast'`.
- **Abas da página inicial** (`eng_contratos.js`: `engHomeTab`, `renderEngHomeTabs`, `renderEngIndicadores`; CSS `.fr-tabs`, `.fr-tab`, `.fr-tab-ind`, `.fr-tab-cts`, `.fr-ind-ajuda`):
  - **📊 Indicadores:** o iframe `.ec-ger-frame` com o `ENG_GER_HTML`, uma linha de ajuda (como juntar contratos) e todos os contratos ativos (`window.engGerDados` → `engPacoteGerencial`).
  - **📁 Contratos:** Visão geral + um card por contrato (como antes), com "N contrato(s) · M operação(ões)" no botão da aba.
  - A aba fica em `localStorage eng_home_tab_v1` (padrão: Indicadores). Testes: `window.EARL_ABA_INICIAL` ('cts' ou 'ind'), que o `tests/harness.js` põe como 'cts' (opção `aba`; `''` = a do app).
  - O iframe só existe na aba Indicadores (trocar de aba recria com os dados atuais).
- **Gerencial g20** (`gerencial/gerencial.html`, modo embutido):
  - Mostra as abas (sem "Arquivos"; "Contratos" vira "Por contrato") e a barra `barraEmb(C)`: "N contrato(s) · M operação(ões)", ⬇ Excel consolidado, 📌 Registrar (`.b-reg`), 📤 Compartilhar (`.b-sh`).
  - Os registros ficam guardados no modo embutido (prefixo do arquivo), e "Comparar registros" funciona.
  - `naTela(el)` + MutationObserver: o `#dlg`/`#msg` aparece na parte visível do iframe (o iframe tem a altura do conteúdo); `window.earlGerNaTela`.
  - Compartilhar no modo embutido: o clone tira `#earlger-embutido` e a classe `emb`, coloca o script do xlsx do arquivo principal (o que começa com `/* xlsx/0.18.5`) e os logos (`pai.LOGO`, `pai.LOGO_CT`). O HTML compartilhado abre sozinho, com a política de segurança.
  - Texto do vazio no modo embutido fala do "⬆ Importar dados". O Gerencial separado: a tela inicial explica o jeito novo (os indicadores ficam no Forecast) e continua abrindo os "Arquivo do gerencial" antigos. `VERSAO = 'EARL Gerencial g20'`.
- **Saiu o "⬇ Arquivo do gerencial"** da barra do topo (`eng_app.js`) e da aba Consumo e receita. A janela ainda abre por código, `window.engArquivoGerencial()` (usada nos testes).
- **Importar com id igual e nome diferente:** a correspondência do e15 (nome ativo → id → nome arquivado) trata o mesmo id como o mesmo contrato renomeado. Os contratos reais têm id `ct_pl_<nome>`, então contratos diferentes não colidem. No `e2e_e16` cada pessoa cria o contrato com id próprio.
- **Testes novos/ajustados:**
  - `tests/e2e_e16.js` (29): Ana e Bruno (navegadores separados) criam um contrato cada e exportam; o Hugo abre (Indicadores por padrão, nome novo, sem "Engenharia" na tela), importa os dois e vê os 5 contratos (receita de cada ano = soma do pacote, filtro Contrato, aba Por contrato, contagem na aba Contratos); muda o risco de uma operação da Ana e os indicadores acompanham; a aba é lembrada ao reabrir; Registrar (janela visível, persiste); Compartilhar (HTML independente com xlsx, logos e CSP, abre sozinho com os mesmos números e baixa o Excel).
  - Ajustados para as abas: `e2e_contratos` (+2: sem o botão; abas do Gerencial), `e2e_painel`, `e2e_e10`, `e2e_seguranca`, `e2e_engenharia` (nome e arquivo de exportação), `teste_bp/e2e_bp.js` (título), `contratos_reais/e2e_contratos_reais.js` (título; Indicadores para a receita, Contratos para percorrer). `e2e_atualizacao`/`e2e_importar` acham os arquivos pelos dois nomes. Gerencial: versão g20.
- **Contratos reais V04:** gerados com `--compat` dos arquivos V03 (`$S/ctr/gerar_todos9.sh` → `$S/ctr/out9`) e entregues renomeados (`EARL_Forecast_<NOME>_V04.html`). Renomear não perde dados (identidade = planilha; prefixo = NOME).
- **PDF do passo a passo V04** (`walkthrough/`): capa e textos com o nome novo; passo 1 "A aba Contratos", passo 3 "A aba Indicadores", passo 19 "Juntar os contratos de várias pessoas" (`img/20_por_contrato.jpg`); `capturar.js` troca de aba (`aba('ind'|'cts')`).
- **Testes (25/11/2026), com o nome "Forecast":** todos sem falha.
  - Engenharia: 62, 78, 36, 12, 54, 23, 37, 50, 18, 26; **e16 29**.
  - Gerencial: 62 (o `e2e_gerencial` gera o arquivo do gerencial por `window.engArquivoGerencial()`), 59, 71, 59, 27.
  - BP: 58. Contratos reais: 135; `e2e_atualizacao` V03→V04 42 (e PA/BP direto nos arquivos renomeados `EARL_Forecast_<NOME>_V04.html`: 12); `e2e_importar` PA→BDII 9, BP→DC 9.
  - `e2e_seguranca`: 70. ClamAV: 0 vírus nos 9 arquivos entregues.
- **Painel de Compras:** não mudou. Ele ainda chama o quadro de "Engenharia" e tem um "Forecast (modelo antigo)", que é a planilha Excel antiga; se o Hugo quiser, renomear lá o quadro para "EARL Forecast".

### e15 — exportar, importar contrato por contrato e apagar — entrega _V03 (24/11/2026)

- **Pedido:** "Quando eu exportar, tem que exportar não só cada operação, mas o contrato, tudo. Quando importar em outro arquivo, se já tenho o contrato (mesmo nome), ele deve substituir esse contrato e as operações. Tenho que poder deletar um contrato; ao deletar, deve deletar junto todas as operações, deixando o aplicativo todo em branco."
- **Exportar** (`engExportar`, eng_app.js): já levava o banco inteiro. Ganhou a lista `contratos` no .json (nome, cliente, número, nº de operações), e o aviso diz o que foi exportado.
- **Importar** (`engImportarContratos`, `engCtAqui`, `engCambioDif`, `renderEngImpDados`):
  - A tela lista os contratos do arquivo, menos os arquivados sem operações (cadastro do EARL). Os ativos vêm marcados, com "o que acontece aqui" por linha.
  - **Correspondência**, nesta ordem: ativo de mesmo nome (normalizado), depois mesmo id, depois arquivado de mesmo nome. A ordem importa: o cadastro do EARL tem cópias arquivadas com os mesmos nomes, e o teste e15 pegou a importação substituindo a cópia arquivada.
  - **Substituir:** saem as operações daqui do contrato, com os handovers delas, e as contagens de inventário e os templates do contrato. Entram os do arquivo. O id daqui é mantido, e ids repetidos ganham novos. O contrato sai de `ctApagados`.
  - **Contrato novo:** entra com as operações.
  - **Os outros contratos não mudam.** Os bancos globais (químicos, casing, clientes, pessoas, logos, e-mails) entram pelo `engMesclarDb`, com o mais recente vencendo. Entram também as sondas usadas e as contagens sem contrato.
  - **Câmbio:** fica o daqui; só entram os meses que faltam. Se as cotações diferem, a tela mostra os meses, com a opção "Usar o câmbio do arquivo nesses meses".
    - Achado nos arquivos reais: o PA e o BD II diferem em out–dez/26.
    - Na primeira versão, importar o P&A no arquivo do BD II mudava a receita do BD II em US$ 96 mil.
  - Pede confirmação quando substitui, e o aviso aparece depois de recarregar (`sessionStorage eng_aviso`).
  - Saiu o "Juntar". Ficou o "Substituir tudo".
- **Apagar** (`engCtApagar`, eng_contratos.js; botão `.eng2-ctbar-apagar` no topo do contrato, pelo `patch_engenharia.py`):
  - Apaga o contrato, as operações, os handovers, as contagens de inventário e os templates.
  - No último contrato ativo, apaga também os arquivados sem operações, e o arquivo fica em branco. Todos vão para `ctApagados`, para a semente não recriar.
- **Contratos reais V03:** os 7 gerados de novo com o e15, com receita e COGS iguais.
  - A identidade é a mesma da V02 (a impressão digital da planilha), e a V03 aceita os dados da V01 por `--compat`.
  - `e2e_atualizacao` V02→V03: 42 ok; V01→V03 (PA, BP): 12 ok. A conferência "dona dos dados" agora aceita a mesma identidade.
- **PDF do passo a passo V03:** telas novas (`capturar.js` completo) e o passo 21, "Exportar, importar e apagar". Fica na pasta `walkthrough/`, e o `img/` não vai para o repositório.
- **Vídeos:** o tutorial e o de apresentação mostram o topo do contrato sem o botão novo. O tutorial será regravado no pedido da narração (parado).
- **Testes (24/11/2026):** todos sem falha.
  - Engenharia: 62, 76, 36, 12, 54, 23, 37, 50, 18; **e15 26**.
  - Gerencial: 62, 59, 71, 59, 27.
  - BP: 58.
  - Contratos reais: 135; `e2e_atualizacao` 42; **`e2e_importar` PA→BDII 9 e BP→DC 9**.
  - `e2e_seguranca`: 70.
  - ClamAV: 0 vírus.
  - Testes antigos ajustados por causa do fim do "Juntar": `e2e_contratos`, `e2e_inventario` e `e2e_engenharia` (a tabela de números fica num "Ver os números").

### Segurança (e14/g19) — entrega _V02 (23/11/2026)

- **Pedido:** "Tenho recebido notificações de vírus nesses arquivos… faça uma varredura… e quais proteções você pode colocar para que ele fique livre de qualquer vírus ou falhas que possam comprometer a segurança dos dados." O print era do SharePoint/OneDrive ("Microsoft Teams Chat Files/EARL_Engenharia_BDII_V01 1.html"): "Virus Found … contains the following: Malicious Payload".
- **Varredura:**
  - ClamAV 1.5.4, com 3,6 milhões de assinaturas e as heurísticas ligadas: **0 vírus** nos 13 arquivos entregues (HTML, PDF, MP4 e textos).
  - Os modelos embutidos, extraídos e examinados à parte: sem macro (vbaProject), sem vínculo externo, sem JavaScript no PDF. A JSZip embutida é a original 3.10.1.
  - Os dados dos contratos estão em JSON simples, e as logos são imagens comuns.
- **Causa do falso positivo:** três trechos do EARL v115 (relatórios de campo e sincronização SharePoint) têm o mesmo desenho de "HTML smuggling" e de phishing.
  - `CSS_XLSX_B64`, `CSS_BLANK_PDF_B64`, `JOBLOG_DOCX_B64` e `KPI_XLSX_B64`: Word/Excel/PDF em base64.
  - `JSZIP_B64` executado com `atob` → `<script>`.
  - MSAL de alcdn.msauth.net, login.microsoftonline.com, Graph com `Mail.Send`, e pdf-lib/pdf.js/jszip do cdnjs (`loadScriptOnce`).
- **Proteções no `patch_engenharia.py` (e14):**
  - Os 5 base64 viram `""`; `ensureJSZip` e `loadScriptOnce` devolvem erro; somem os endereços de login/Graph/MSAL/Logic Apps/cdnjs.
  - O script confere que não sobrou `UEsDB` (zip/Office), `JVBER` (PDF), nem esses endereços.
  - **Content-Security-Policy** no início do `<head>`: `default-src 'none'`; scripts e estilos só do próprio arquivo (inline, sem eval); imagens, fontes, conexões e frames só `data:`/`blob:`; `form-action 'none'`, `base-uri 'none'`, `object-src 'none'`. Mais `referrer no-referrer`.
  - Os downloads (Excel, .eml, backup) continuam funcionando. O Gerencial embutido (srcdoc) herda a política.
- **Gerencial g19:** a mesma política no `gerencial.html`. O HTML compartilhado copia a página, então leva a política junto.
- **Teste `engenharia/tests/e2e_seguranca.js`** (30 conferências; passe também os HTML dos contratos):
  - estático: política presente e antes dos scripts; nada em base64 de Office/PDF/zip/exe/rar/7z; sem login/Graph/MSAL; nada carregado da internet;
  - uso normal (telas, e-mail do handover, exportações) sem nenhuma violação;
  - tentativas de fetch, XHR, beacon, imagem, script, formulário e eval: todas barradas, e **nenhum pedido chega à rede** (um "servidor" falso no Playwright conta os pedidos; uma página sem a política, como controle, passa);
  - texto malicioso (`"><img onerror=…><svg onload=…>`) nos nomes de cliente, contrato, sonda, poço, produto, casing e função, e no arquivo do Gerencial de outra pessoa: aparece como texto e não executa (telas, filtro, consumo, handover, .eml, químicos, Gerencial embutido e avulso).
- **Contratos:** os 7 (PA, DC, CE, BW, BDII, Shell, BP) gerados de novo com o e14, com receita e COGS iguais aos de antes. O BP de teste também foi gerado de novo.
- **Perda de dados ao atualizar (achado e corrigido nesta entrega):** a identidade dos dados (`PLID`) era o sha1 do banco gerado, que muda a cada geração (datas). Por isso, quem abrisse a V02 perderia o que lançou na V01 (o bootstrap apaga e grava a planilha; o `loadDB` ignorava o banco de outra identidade).
  - Agora o `PLID` é o sha1 de `NOME|bytes da planilha`: estável enquanto a planilha for a mesma. Planilha nova = dados novos; `--novo-id` força dados novos.
  - `--compat <HTML anterior>` grava `PLID_COMPAT`: o bootstrap e o `loadDB` aceitam esses dados, e a versão nova assume a identidade.
  - A etiqueta do canto passou a ser montada com `textContent`, e não mais com `innerHTML`.
  - Teste `contratos_reais/e2e_atualizacao.js <pasta anteriores> <pasta novos>`: lança na V01, abre a V02 no mesmo navegador (o lançado continua, também ao reabrir), "Reiniciar" volta à planilha, e um navegador novo recebe a planilha. Resultado: 42 ok nos 7. Com os arquivos sem a correção, o teste falha, o que confirma o problema.
  - **Para a próxima versão (V03):** gerar com `--compat <V02>`. A V02 já aceita a V01, e a lista passa adiante.
- **Entrega _V02:** `EARL_Engenharia_V02.html`, `EARL_Gerencial_V02.html`, os 7 `EARL_Engenharia_<NOME>_V02.html`, `EARL_SHA256_V02.txt` (impressões digitais e como conferir no PowerShell) e `EARL_relatorio_seguranca_V02.md` (para a TI).
  - O PDF, o vídeo e o tutorial não mudaram (continuam V01).
  - Os arquivos V01 devem ser apagados do SharePoint/Teams.
- **Testes (23/11/2026):** todos sem falha.
  - Engenharia: 62, 75, 36, 12, 54, 23, 37, 50, 18; BP 58.
  - Gerencial: 62, 59, 71, 59, 27.
  - Contratos reais: 135.
  - `e2e_seguranca`: 30 conferências + 5 por arquivo de contrato (65 com os 7).
  - `e2e_atualizacao`: 42.
  - ClamAV nos arquivos V02: 0 vírus.
- **Se o SharePoint ainda acusar:** é a heurística da Microsoft, que não dá para reproduzir aqui.
  - Enviar o arquivo à Microsoft como falso positivo (Microsoft Security Intelligence → "Submit a file", como "Incorrectly detected").
  - Ou pedir à TI que libere pelo SHA-256 (indicador "Allow" no Defender).
  - Compartilhar o arquivo dentro de um .zip não resolve: o antivírus abre o zip.

### Contrato BP pré-carregado (19/11/2026)

- **Pedido:** "Faltou criar o arquivo da engenharia para a BP. Crie, por favor." O Hugo mandou a planilha `BP.xlsx`, no formato **por colunas**, como PA, BW, BDII e Shell: abas Forecast e Banco de dados contratos.
- **Resultado:** `EARL_Engenharia_BP_V01.html`. Leva `_V01` porque o app é o mesmo dos outros _V01; ele completa o conjunto.
  - Contrato: o BP do EARL ("BP — Macaé (offshore)") é reaproveitado, e os demais ficam arquivados.
  - Sonda: NS-39, criada.
  - Operações: 27 (8 concluídas), nos poços Tupinamba1 e Bumerangue.
  - Bancos: 60 químicos e 132 itens no contrato.
  - **Receita US$ 4.180.956,63 e COGS US$ 882.779,22, iguais à planilha**, sem nenhum ajuste.
  - Aviso do gerador: 6 itens têm, no Forecast, um preço diferente de todos os anos do Banco (ex.: 1-42 11,64). Os totais batem assim mesmo.
- **Leitor (`leitor_planilhas.js`, `tipoOperacao`):** descrição em inglês que começa pelo revestimento ('36" Conductor', '22" Surface', '13 5/8" Intermed', '9 7/8" Liner', '13 5/8" Casing') → **Cimentação primária** com o revestimento, como já fazia o teste BP (`teste_bp/gerar_seed_bp.js`). Antes, essas operações iam para "Outros".
  - Nenhuma descrição das outras 6 planilhas casa com a regra.
  - Os 6 arquivos foram gerados de novo e deram receita, COGS e tipos iguais aos de 13/11. Por isso não precisam ser reenviados.
- `e2e_contratos_reais.js` passou a incluir o BP na lista padrão (`PA DC CE BW BDII Shell BP`). As planilhas ficam em `<pasta>/<NOME>/<NOME>.xlsx`, e a do BP é `BP/BP.xlsx`.
- **Testes (19/11/2026):** todos sem falha.
  - Engenharia: 62, 75, 36, 12, 54, 23, 37, 50, 18; BP `e2e_bp` 58.
  - Gerencial: 62, 59, 71, 59, 27.
  - Contratos reais, os 7 com o BP: 135.
  - Tela do BP no Chromium sem erro de JavaScript.
- **Pedido em andamento (parado):** o Hugo pediu, em 19/11, **narração em português** no vídeo tutorial ("alguém narrando o que você está fazendo") e **mais rapidez** ("ficou um pouco lento").
  - Feito até agora: o ambiente "DAR" ganhou acesso a `huggingface.co`, `cdn-lfs.huggingface.co`, `cdn-lfs-us-1.huggingface.co`, `cas-bridge.xethub.hf.co` e `us.aws.cdn.hf.co`, para baixar vozes neurais.
  - O Piper (`pip install piper-tts`) foi instalado num venv na pasta de rascunho.
  - Falta baixar as vozes pt_BR do Piper (`rhasspy/piper-voices`: faber, cadu e jeff medium; edresson low) e escolher uma.
  - Depois: escrever a narração de cada passo (a partir das legendas de `sessao.json`), deixar as esperas do roteiro proporcionais à fala e acelerar os movimentos. O plano é gravar a fala antes, para cada passo durar o tempo da fala.

### Vídeo tutorial "como usar" (16/11/2026)

- **Pedido:** depois do vídeo de apresentação, o Hugo disse: "o que eu preciso é um vídeo com passo a passo, com walkthrough… que explique como utilizar o aplicativo, não que seja um vídeo para apresentar o que o aplicativo é, mas sim um vídeo didático que mostra como usa."
- **Resultado:** `EARL_Engenharia_tutorial_V01.mp4` (9 min 10 s, 1920×1080, 30 qps, H.264 + AAC, 33,6 MB). É a tela do próprio `EARL_Engenharia.html` com os dados de demonstração (`walkthrough/demo.js`), gravada em uso:
  - o mouse anda e clica, e o texto é digitado letra a letra;
  - o que vai ser clicado fica destacado em vermelho, e uma janela "Abrir" simulada aparece quando um arquivo é escolhido;
  - uma **faixa embaixo da tela** (1920×120) explica cada passo, com o número da parte, o nome dela e o que fazer;
  - cada parte abre com um cartão "Parte N de 12";
  - trilha suave e baixa (média −28 dB), sem narração;
  - **capítulos** no MP4, um por parte; a lista fica em `capitulos.txt`.
- **As 12 partes:**
  1. abrir o arquivo;
  2. ver o plano (Gantt, Calendário, Lista);
  3. planejar uma operação (dados, vínculo, contingência, PPU, químicas, casing, pessoal, risco da linha);
  4. enviar o handover (saldo a bordo, comentários, Para/Cc, pré-visualização, .eml, REV 2);
  5. lançar o consumo;
  6. câmbio do mês;
  7. banco de químicos pela planilha (o de casing é igual);
  8. inventário da sonda;
  9. filtrar e ordenar tabelas;
  10. logo do cliente;
  11. arquivo do gerencial e planilhas para Compras;
  12. cópia de segurança (exportar/importar; não abrir pela pré-visualização do Outlook/Teams).
- **Como funciona** (`walkthrough/tutorial/`, README com o passo a passo):
  - `gravar_tutorial.js` grava pelo *screencast* do Chromium, com o roteiro em `PARTES[1..12]`. Os passos são feitos por ajudantes: `clicar`, `digitar`, `escolher`, `preencher`, `rolar`, `destacar` e `arquivo`.
    - O alvo fora da tela, ou coberto por uma barra fixa, vem com rolagem suave antes do clique.
    - Os quadros saem em 1920×960 porque o Chromium é aberto com `--force-device-scale-factor=1.3333333` e com `deviceScaleFactor` 4/3. Sem a opção, o screencast sai em 1440×720 e fica borrado ao ampliar.
    - Nessa resolução o screencast entrega só ~15 quadros/s nos movimentos. Por isso o cursor da página fica escondido: o caminho dele é gravado e o `montar_tutorial.js` o desenha a 30 qps (`sendcmd` + `overlay@c`).
    - O clique mede o alvo de novo logo antes de clicar, porque um aviso no topo pode sumir e deslocar a tela.
    - O script grava `sessao.json`, com os quadros, as legendas com o horário, os capítulos e o caminho do cursor.
    - `RAPIDO=1` confere o roteiro em ~3 min, sem gravar.
  - `overlay.js` desenha a onda do clique, o destaque, os cartões e a janela "Abrir". O cursor dele fica escondido na gravação.
  - `montar_tutorial.js` desenha as faixas, junta tela e faixa (`vstack`) e acrescenta a trilha e os capítulos.
  - A trilha vem de `video/trilha.py`, que ganhou os parâmetros `trocas` e `TRILHA_SUAVE=1` e convolução em blocos, para não estourar a memória em vídeos longos.
- **Testes (16/11/2026; o app não mudou, só os scripts do walkthrough):** todos sem falha.
  - Engenharia: `e2e_engenharia` 62, `e2e_contratos` 75, `e2e_quimicos` 36, `e2e_espaco` 12, `e2e_inventario` 54, `e2e_painel` 23, `e2e_e10` 37, `e2e_e12` 50, `e2e_e13` 18; BP `e2e_bp` 58; contratos reais `e2e_contratos_reais` 116 (os 6 _V01).
  - Gerencial: `e2e_gerencial` 62, `e2e_matriz` 59, `e2e_registros` 71, `e2e_tabelas` 59, `e2e_compartilhar` 27.
  - Roteiro do tutorial: `RAPIDO=1` sem "ERRO" nas 12 partes; gravação final sem erro de JavaScript no app.
- **Pendências:** a planilha do banco de químicos/casing que o Hugo mencionou não chegou (pedir de novo). O tutorial não tem narração (só a faixa de texto). Se pedirem narração, dá para gravar a voz por cima usando os textos das faixas (`sessao.json` → `eventos`) com os tempos.

### Vídeo do passo a passo + e-mail para o time (13–16/11/2026)

- **E-mail para o time de engenharia** (pedido: "prepare um e-mail para o time de engenharia enviando os arquivos pré-populados para irem se familiarizando, para agendarmos um walkthrough virtual na próxima semana"): rascunho `.eml` (abre no Outlook, `X-Unsent: 1`) com o texto, a tabela arquivo × contratos, como abrir, o que explorar, "Reiniciar", só os _V01 e o convite para a reunião (~1 h, Teams), com o PDF do passo a passo anexo. Os 6 HTML (~9 MB cada; 23 MB num zip) não cabem no e-mail: vão por link da pasta no SharePoint/Teams (`[LINK DA PASTA…]` no texto). O Hugo também pediu um **EARL Gerencial em branco**: é o próprio `EARL_Gerencial.html` (os dados ficam no navegador; "Limpar" esvazia).
- **Vídeo** (pedido: "faça um vídeo do passo a passo nos padrões do vídeo em anexo" — o vídeo de apresentação do EARL, 1280×720, 87 s, narrado em inglês): `engenharia/walkthrough/video/` (README com o passo a passo). `video.html` é a animação (Inter, fundo cinza claro, migalha e "HALLIBURTON CEMENTING · ENGENHARIA" no topo, passos 1–5 no topo nas cenas de passo, linha de progresso vermelha embaixo, telas em janela/tablet/celular entrando com desfoque, cursor clicando, cartões, barras e contadores); `gravar.js` gera os quadros no Chromium (1920×1080, 30 qps) e manda para o ffmpeg; `trilha.py` sintetiza a trilha de fundo (sem direitos de terceiros; pico −3 dBFS, média −18 dB). Logos EARL e HALLIBURTON Cementing recortados do quadro final do vídeo de referência. Telas: as do walkthrough (dados de demonstração) + 3 de celular (`capturar_celular.js`). Sem narração (não há voz em português de qualidade aqui): `EARL_Engenharia_video_V01_roteiro_narracao.txt` traz o texto com os tempos. Entregue: `EARL_Engenharia_video_V01.mp4` (1 min 44 s, ~8,8 MB).

### EARL Engenharia e13 + walkthrough + arquivos _V01 (13/11/2026, 2ª entrega)

Pedidos do Hugo: (1) "prepara um walkthrough no padrão do arquivo em anexo (EARL_Demo_walkthrough.pdf) para os usuários do arquivo da engenharia. Precisa ser simples, claro e direto"; (2) "insira uma opção de inserir a logo do cliente ao abrir o contrato; a logo deve ficar no lugar de onde em alguns contratos já tem a logo"; (3) "retorne com todos os arquivos com as modificações e com as mesmas nomeações inserindo o número da versão _V01". A imagem que ele mandou mostrava o DC com "⚠ este navegador não está salvando".

- **Walkthrough** (`engenharia/walkthrough/`, README com o passo a passo para gerar de novo): PDF de 960 × 540 pt como o PowerPoint de referência — capa com a foto, "O que você está vendo" (LEIA PRIMEIRO), "Antes de começar", "Como uma operação anda no arquivo" (fluxo), 6 seções (Começando, Planejar, Handover, Consumo e receita, Bancos de dados, Compartilhar e guardar) com 21 passos (tela à direita e texto curto, ou duas telas), "O que este passo a passo não mostrou" e "Obrigado". Telas capturadas do `EARL_Engenharia.html` com `demo.js` (3 contratos fictícios: P&A em R$, BP e Takatsugu J em US$; 14 operações; consumo, inventário, câmbio, handover enviado). Foto e logos tirados do PDF de referência (`preparar_imagens.py`, não vão para o repositório). Entregue: `EARL_Engenharia_passo_a_passo_V01.pdf` (33 páginas, ~5 MB).
- **Logo do cliente (e13, `eng_logo.js`):** no topo do contrato a logo/iniciais virou botão (`engLogoBotao`, lápis no canto) → janela "Logo do cliente" (`renderEngLogo`): inserir/trocar (imagem reduzida para 240 px em PNG; SVG como está), tirar, aviso para arquivo que não é imagem. Grava em `db.clientLogos[normNome(cliente)]` (o mesmo do EARL, lido por `clientLogoOf`): vale para todos os contratos do cliente (card, topo, operações). `engMesclarDb` junta `clientLogos` (fica a mais recente).
- **Espaço do navegador (e13):** na camada de armazenamento (`ARMAZ` do `patch_engenharia.py`) os valores ≥ 20 mil caracteres são gravados comprimidos com LZ-String (marcador `☃lz1:`; `EARL_ARMAZ.Z`/`U`; cache da última leitura). O app lê/grava igual; valor antigo sem compressão é lido como está. Os HTML pré-carregados gravam o embutido com `Z(SEED)` (`contratos_reais/gerar_html.js`, `teste_bp/montar_bp.py`). Medido: banco base 343 mil → 57 mil caracteres; os 6 contratos reais abertos no mesmo navegador: 6,41 → 0,99 milhão. Atenção: um arquivo de versão antiga com o mesmo prefixo (ex.: o PA de antes) não lê o dado comprimido — usar só os _V01.
- **Arquivos _V01:** os 6 contratos (planilhas de 13/11; PA a de 09/11) gerados de novo com o e13 — receita e COGS = planilha nos 6 —, mais `EARL_Engenharia_V01.html`, `EARL_Gerencial_V01.html` (g18), o walkthrough e este prompt. Próxima entrega: _V02.
- **Testes:** `engenharia/tests/e2e_e13.js` (novo: logo — inserir, 240 px, card e topo, SVG, arquivo inválido, recarregar, logo padrão, tirar, celular — e dados comprimidos); `e2e_espaco` ajustado (com a compressão os dados da Engenharia cabiam no espaço que o teste deixava livre: o teste enche um pouco mais). Resultado da rodada completa (todos passando no fim):
  - Engenharia: `e2e_engenharia` 62, `e2e_contratos` 75, `e2e_quimicos` 36, `e2e_espaco` 12, `e2e_inventario` 54, `e2e_painel` 23, `e2e_e10` 37, `e2e_e12` 50, **`e2e_e13` 18 (novo)**; BP `e2e_bp` 58; contratos reais `e2e_contratos_reais` 116 (os 6 _V01);
  - Gerencial: `e2e_gerencial` 62, `e2e_matriz` 59, `e2e_registros` 71, `e2e_tabelas` 59, `e2e_compartilhar` 27;
  - na 1ª rodada falharam 3 verificações, corrigidas nos testes: `e2e_e12` conferia o nome da versão "e12" (agora aceita e12 ou mais nova); `e2e_bp` "sem espaço" (com a compressão o BP passou a caber no espaço que o teste deixava; o teste enche mais); `e2e_inventario` salvava a contagem antes de o app registrar a observação com a máquina ocupada (o teste espera o campo).
- **Pendências:** a planilha do banco de químicos/casing ainda não chegou; textos novos sem EN/ES; a planilha do PA não veio na última rodada.

### EARL Engenharia e12 + EARL Gerencial g18 (13/11/2026): banco de casing, filtro em todas as tabelas, câmbio decrescente, largura da coluna

Pedidos do Hugo (13/11/2026): "Na tabela Receita, COGS e margem — 2026 (US$), permita que eu ajuste a linha da primeira coluna para aumentar ou diminuir a largura com o cursor do mouse. Na janela do câmbio, deixe sempre a data mais recente primeiro, mantendo a lista em ordem decrescente. Da mesma forma que foi criado um banco de dados para os produtos químicos preciso que crie um para Casing Equipment (banco de dados em anexo). Também preciso que atualize o banco de dados dos químicos conforme arquivo em anexo (uma aba para químicos e outra para Casing Equipment). Nas tabelas de bancos de dados permita que o usuário faça filtros, assim como organizar em ordem crescente ou decrescente. Revisar todas as tabelas do app, todas devem permitir o filtro." Depois mandou as planilhas novas de Shell, BD II, BW, CE e DC: "atualize também todos os arquivos e retorne com os arquivos já populados para que eu possa compartilhar com os demais usuários; retorne também a última versão do arquivo gerencial e o prompt de continuidade."

- **Largura da 1ª coluna (Gerencial g18):** alça `.mx-rsz` na borda direita do `th.mx-rot` da matriz (`alcaMx('mx')`) e da comparação (`alcaMx('cx')`); arrastar (pointer events, 120–1.200 px) põe `mx-fix` + `--mxw` na tabela (`estMx`); guardado em `S.mxw` / `CHV('mxw')` (não grava na versão compartilhada); duplo clique volta ao padrão. Lista dos registros (aba Comparar) agora usa `tabelaF('regs', …)` (ordem e seleção como as outras tabelas). `VERSAO` g18.
- **Câmbio (e12):** `renderEngCambio` mostra as linhas em ordem decrescente de ano/mês (linha incompleta no topo); "＋ Mês" (mês seguinte ao último) entra em cima; mudar ano/mês reordena.
- **Banco de casing equipment (e12):** `eng_quimicos.js` virou a fábrica `engBancoMat(cfg)` (estado, leitura da planilha, conferência, histórico e tela); químicos = `engBQ` (classes `ec-quim-*`, igual a antes), casing = `engBC` (classes `ec-casdb-*`; CSS comum `ec-bm-*`). O banco de casing é o catálogo de casing do EARL, `db.casingEquip` (`{id: 'ce_<SAP>', sap, name, unit, origem, usd, atualizadoEm}`) + `db.casHist` — item novo do banco já aparece para escolher nas operações. Botão **Casing** na barra (`abrirEngCasDb`, `renderEngCasDb`). Leitura da planilha: prefere a aba/título com "casing" (químicos: "quimic") e evita a do outro banco, então **a mesma planilha com as duas abas** atualiza os dois. COGS (`engCogsIdx`): Custos (`db.cogsItens`) < casing com valor < químicos. Migração (`engQuimMig`, uma vez, `casDbV1`): ids `ce_<SAP>`; o casing que estava em Custos (com SAP, só US$, que não é `AJ-` nem químico) passa para o banco. Geradores (`contratos_reais/gerar_html.js`, `teste_bp/gerar_seed_bp.js`): a tabela "SAP | Casing" vai direto para o banco de casing (`casingParaBanco`). Exportar/Importar dados: contagem "Casing equipment (banco)".
- **Filtro e ordem em todas as tabelas (e12):** `eng_tabelas.js` (script avulso no fim do `<body>`, fora do React): para toda tabela com uma linha de títulos e linhas do mesmo formato — clique no título ordena (▲/▼, vazios no fim; números pt-BR, R$/US$/% e datas dd/mm/aaaa reconhecidos), **▾** abre o painel (valores com contagem, busca, "(Selecionar tudo)", "só este", ↑/↓, Mostrar todos, Cancelar, Aplicar), legenda "Mostrando X de Y linha(s)… · Limpar filtro e ordem". Esconde linhas (`tr[data-etfh]`) e muda a ordem no `tbody`; um MutationObserver reaplica quando o React redesenha. Tabelas de edição: lê o valor dos campos; linha nova (＋, até 3) fica visível com o filtro ligado; a tabela toda redesenhada (ex.: depois de salvar) continua filtrada. Tabela com linhas mescladas no meio (grupos) fica sem filtro; `data-tf="0"` desliga. O clique que fecha o painel não fecha a janela atrás. Os ícones são CSS (o texto dos títulos não muda).
- **Contratos reais:** gerados de novo com as planilhas de 13/11 (Shell, BD II, BW, CE, DC) e a do PA de 09/11: receita e COGS = planilha nos 6 (0 diferenças). DC 218 operações (175 concluídas), US$ 28.693.532,99; CE 16 operações, COGS US$ 452.798,42; BW US$ 1.642.699,16 (sem ajuste); BD II 148 (70 concluídas), US$ 14.745.524,05 / COGS US$ 2.952.539,98; PA e Shell iguais. O casing de cada planilha está no banco de casing (Custos só com os ajustes).
- **Testes:** `engenharia/tests/e2e_e12.js` (novo, 50 verificações: migração e COGS do casing, tela do banco de casing, planilha com as duas abas nos dois bancos, catálogo, câmbio decrescente, filtro/ordem em Sondas, Químicos (edição, ＋, salvar, ×), Contratos, Lista e celular). Gerencial: `e2e_tabelas` (+6: largura da coluna) e `e2e_registros` (+5: ordem e seleção na lista dos registros). BP: casing no banco (102 com valor, nada em Custos). Resultado da rodada completa (todos passando):
  - Engenharia: `e2e_engenharia` 62, `e2e_contratos` 75, `e2e_quimicos` 36, `e2e_espaco` 12, `e2e_inventario` 54, `e2e_painel` 23, `e2e_e10` 37, **`e2e_e12` 50 (novo)**; BP `e2e_bp` 58; contratos reais `e2e_contratos_reais` 116 (planilhas novas);
  - Gerencial: `e2e_gerencial` 62, `e2e_matriz` 59, `e2e_registros` 71, `e2e_tabelas` 59, `e2e_compartilhar` 27;
  - ajuste de expectativa (mudança pedida): `e2e_e10` preenchia o câmbio contando com a ordem crescente; agora usa a decrescente (mesmos valores e mesmas contas).
- **Pendências:** (1) a planilha do banco de químicos/casing que o Hugo anexou **não chegou** (só chegaram as planilhas de contrato) — quando chegar, atualizar `quimicos_base.json` (e criar a base de casing) e gerar de novo os HTML; até lá o próprio Hugo pode atualizar pelos botões "Químicos" e "Casing" → "⬆ Atualizar pela planilha"; (2) os textos novos sem EN/ES; (3) a planilha do PA não veio nesta rodada (usada a de 09/11).

### EARL Engenharia e11 + EARL Gerencial g17 (12/11/2026): sombra dos cards

Pedido do Hugo (12/11/2026, com a imagem dos indicadores de Pessoal do EARL): "o sombreado dos cards não está bom, a parte superior do card parece se misturar com o fundo. Ou precisa alterar o fundo ou o sombreado do card. Veja a imagem em anexo e replique."

- **Causa:** no g16 o card tinha borda quase branca e sombras com espalhamento negativo grande; em cima não sobrava sombra nenhuma e o branco do card encostava no fundo claro.
- **Gerencial g17** (`gerencial.html`, bloco "g16/g17" no fim do `<style>`): `.kpi` com borda `1px solid #E1E5E8` (em volta toda, também em cima), degradê branco → #F0F2F3 e sombras `0 1px 2px` + `0 6px 14px` + `0 18px 34px -12px` (macias, sem apagar a borda de cima); `.kpi.dest` com borda #B8121E. No modo embutido, `.kpis`/`.qcards` com 2px de folga para a sombra não ser cortada.
- **Engenharia e11** (`eng.css`): `.ec-kpi` com o mesmo estilo; `.ec-ger-painel` (seção "Receita e margem" da página inicial) com fundo cinza claro (#F3F5F6 → #ECEFF0), como o do Gerencial.
- `EARL_Gerencial.html`, `EARL_Engenharia.html`, o teste BP e os 6 contratos reais gerados de novo. Testes de versão (`e2e_matriz`, `e2e_registros`, `e2e_tabelas`) agora esperam g17.
- **Testes (todos passando):**
  - Engenharia: `e2e_engenharia` 62, `e2e_contratos` 75, `e2e_quimicos` 36, `e2e_espaco` 12, `e2e_inventario` 54, `e2e_painel` 23, `e2e_e10` 37 (+2: borda de cima do card no Gerencial embutido e em "Consumo e receita"); BP `e2e_bp` 58; contratos reais `e2e_contratos_reais` 116 (os 6 arquivos);
  - Gerencial: `e2e_gerencial` 62, `e2e_matriz` 59, `e2e_registros` 66, `e2e_tabelas` 53, `e2e_compartilhar` 27.
- **Pendências:** as mesmas do e10 (textos novos sem EN/ES; câmbio só digitado; ajuste da "Frente" do PA).

## 4. Última mudança: v115 (Inventário a bordo: "Movimentar material" em cada contentor e na sacaria, em todas as categorias; Logística: desfazer a divisão da tesoura)

Pedido do Hugo (18/10), feito sobre a v114. Como na v113 e na v114, o app do HTML de simulação vem compilado: as mudanças estão no `v115/patch_v115.py` (que parte do `EARL_HAL_CMT_114_SIMULACAO.html`) e **precisam ser refeitas no `index.html` (JSX)**. Os pontos estão abaixo, pelo nome das funções.

- **Sonda › Inventário a bordo** (página da sonda, aba `inv`):
  - **cada contentor** (`tabCont(l, cat)`, agora recebe a categoria) tem, na linha do grupo, **"⇄ Movimentar material"** (vermelho) ao lado de **"⇄ Movimentar contentor"** (o antigo "⇄ Mover contentor", mesma janela `setLocBox`). Os dois ficam no `span.inv-grp-acts`. "Movimentar material" chama `abrirMov(cat, 'c:' + c.k)`, que abre a janela de movimentação que já existia (`setMovBox`) com a **origem já escolhida** = aquele contentor; fica desabilitado quando o contentor não tem material com saldo (cimento/sílica de silo não conta);
  - **sacaria / fora de contentor** (`tabSolto(l, cat)`, reescrita): os itens soltos são agrupados **por local** (`loc`), com uma linha de grupo "Sacaria · Localização: Convés" (ou "Avulso (fora de contentor)" fora de químicas, via `semCont(cat)`) e o botão **"⇄ Movimentar material"** → `abrirMov(cat, 's:' + local)` (origem = aquele local);
  - vale para **químicas, casing equipment, consumíveis e spare parts**. Consumíveis e spare parts passaram a ter três seções: **"Saldo e estoque mínimo"** (`tabCrit`, o que já existia), **"Em contentores"** e **"Fora de contentor"**;
  - **saiu o botão geral "Movimentar material"** do topo dos cards (Químicas, Casing, Consumíveis/Spare). A função `movBtn` ficou no código, sem uso.
- **Logística › Envios para sondas › montagem** (tesoura ✂):
  - **"↺" em cada porção** (`juntarPorcao(it, i)`): desfaz aquela divisão — a porção soma com a anterior (na primeira, com a seguinte), o lote da que fica é mantido; com duas porções volta a ser uma carga só (`setPorcoes(origem, null)`);
  - o rodapé das porções troca o link "↺ juntar" pelo botão **"↺ Desfazer divisão"** (`btn-o lg-desf`), que junta todas de volta;
  - ✂ e ↺ ficam juntos num `span.lg-cuts`, e a linha da montagem ganhou a classe `lg-mt` com uma coluna própria para eles (`grid-template-columns: auto minmax(0,1fr) 84px 34px 64px 150px auto`; no celular, a mesma de antes). Assim o "→ contentor" não cai para a linha de baixo e as linhas ficam alinhadas (inclusive a de equipamento, que não tem ✂). A linha do desembarque (que também usa `lg-it`) não muda;
  - o texto de ajuda da montagem explica o ↺.
- **Tradução:** textos novos em `I18N_EN`/`I18N_ES` ("⇄ Movimentar contentor", "Saldo e estoque mínimo", "↺ Desfazer divisão", títulos dos botões e o novo texto de ajuda da montagem); "Em contentores", "Fora de contentor" e "⇄ Movimentar material" já estavam nos dicionários.
- **CSS:** bloco "v115" no fim do `<style>` (`.inv-grp-acts`, `.lg-it.lg-mt`, `.lg-cuts`, `.lg-uncut`, `.lg-desf`).
- **Testes:** `tests/v115/e2e_v115.js` (23 verificações: sem botão geral nas Químicas, os dois botões em cada contentor, origem pré-escolhida no contentor e na sacaria, material indo do contentor para a sacaria e da sacaria para o contentor, Casing, Consumíveis e Spare parts com as seções novas e a origem por local, ✂ em 2 e 3 porções, ↺ por porção, "↺ Desfazer divisão", inglês). Regressão: `tests/v113/e2e_v113.js`, `tests/v113/smoke_v113.js` e `tests/v114/e2e_v114.js` passam na v115.
- **HTML de simulação v115** (`EARL_HAL_CMT_115_SIMULACAO.html`, prefixo `earlsim115:`): o mesmo banco da v112.

## 4-29. Mudança anterior: v114 (HI: consumo de materiais com "＋ Material não previsto" do inventário da sonda, sem itens críticos, e destinatários do e-mail escolhidos e salvos)

Pedido do Hugo (18/10), feito sobre a v113. Como na v113, o app do HTML de simulação vem compilado: as mudanças estão no `v114/patch_v114.py` (que parte do `EARL_HAL_CMT_113_SIMULACAO.html`) e **precisam ser refeitas no `index.html` (JSX)**. Os pontos estão abaixo, pelo nome das funções.

- **HI › Consumo de materiais** (`renderHI7`, passo 9):
  - o nome da química ficou em destaque (`.hi-q-nome`: nome 15 px em negrito, "SAP …" ao lado e o selo "não previsto" quando foi acrescentada no HI);
  - **"＋ Material não previsto"** (no lugar de "＋ Química não prevista") abre a janela `renderHIMatBox` (estado `hiMatBox {cat, q, cad, sel}`), no visual do seletor da engenharia (`rp-*`): abas Química · Casing equipment · Consumível · Spare parts · Cimento, com a contagem do que está a bordo; a lista é o inventário a bordo da sonda da operação (`darItemsOf`, agrupado por SAP + lote, com o saldo); "incluir o cadastro (não está a bordo)" acrescenta os itens de `matCatalogo(cat)`; busca por SAP, descrição ou lote; o que já está no HI aparece marcado e travado;
  - química e cimento entram em `hi.quimicas` com o lote escolhido (lote novo sem "mobilizado"; se a química já está no HI, entra como mais um lote; `naoPrevista:true`);
  - casing, consumível e spare parts entram em **"Outros materiais"** (`hi.criticos`, agora com `cat`, `lot`, `darId`, `daBordo`, `bordo`), com a quantidade consumida;
  - **saiu a parte de "Itens críticos"**: o HI não vem mais com o casing previsto pela engenharia (`criticos: []` no `openHI`); HIs antigos com `criticos` sem `cat` aparecem em "Outros materiais" como casing.
- **Baixa no inventário a bordo** (`postMobToDar`): o lote acrescentado no HI (sem "mobilizado") baixa pelo consumo informado nele; os "Outros materiais" que vieram de bordo (`daBordo`) baixam do DAR da sonda (`darId`, depois SAP + lote) com `darMoves` kind `consumo` (com `mobId`), também em operação com retirada da planta (a sonda sai de `mob.job.sonda`).
- **Excel do HI:** a aba "Itens críticos" virou **"Outros materiais"** (item, SAP, categoria, lote, quantidade, unidade). O PDF já listava esses itens junto das químicas.
- **Sonda › Consumo:** ganhou "Consumo de casing equipment"; em casing, consumíveis e spare parts, o que foi lançado em "Outros materiais" no HI aparece nos registros com a marca **"do HI"** (clicar abre a operação).
- **HI › Finalizar** (`renderHI10`): card **"E-mail da operação finalizada"** com a lista de destinatários (checkbox, no padrão das Escalas), "outro e-mail" + "＋ Adicionar" e × para tirar um e-mail da lista salva. Vem marcada a última escolha (`db.hiCfg.emailTo`) ou, na primeira vez, o `finEmailTo` da configuração. Sem destinatário o "✓ Finalizar HI" fica desabilitado. Ao finalizar, `saveAndDownloadHI` grava `db.hiCfg = {emailTo, emails}` e passa a lista para `sendFinEmail(…, toSel)` → `emitOpEml(…, toSel)` (o Cc continua o da configuração). Estado: `hiMailSel` (null = usar o salvo) e `hiMailNovo`, zerados a cada HI aberto.
- **Tradução:** textos novos em `I18N_EN`/`I18N_ES` e regras para "Material não previsto · sonda" e "N destinatário(s)".
- **CSS:** bloco "v114" no fim do `<style>` (`.hi-q-*`, `.hi-om-*`, `.hi-mat-*`, `.hi-mail-*`).
- **Testes:** `tests/v114/e2e_v114.js` (30 verificações: nome em destaque, janela por categoria, química com lote, consumível de bordo e casing do cadastro, e-mail escolhido no `.eml`, lista salva no próximo HI, × da lista, sem destinatário não finaliza, baixa no DAR por lote e do consumível, registro "do HI" na aba Consumo, aba do Excel, inglês). Regressão: `tests/v113/e2e_v113.js` e `tests/v113/smoke_v113.js` passam na v114 (os testes leem o prefixo da simulação do próprio arquivo).
- **HTML de simulação v114** (`EARL_HAL_CMT_114_SIMULACAO.html`, prefixo `earlsim114:`): o mesmo banco da v112.

## 4-28. Mudança anterior: v113 (página da sonda: desembarque com "⇠ Tirar" e equipamentos soltos, plano de embarque, consumo só com registros, janela da operação sem pílulas)

Pedido do Hugo (18/10), feito sobre o `EARL_HAL_CMT_112_SIMULACAO.html`. **O app desse arquivo vem compilado (sem o bloco `text/babel`)**, então as mudanças foram aplicadas no código compilado pelo `v113/patch_v113.py` (cada troca confere que o trecho original da v112 existe uma única vez). **Para levar ao `index.html` (JSX) é preciso refazer as mesmas mudanças no fonte**: os pontos estão abaixo, pelo nome das funções.

- **Desembarque** (`renderSdDesemb`, `novoDesemb`, `desComp`, `registrarDesembMat`):
  - **"⇠ Tirar"** em cada item "Já dentro do contentor" (cimento e sílica — `ehCimSil` — continuam com 🔒, porque se movimentam pelos silos). Abre a movimentação (`setMovBox`) já preenchida: origem = o contentor, produto, lote e quantidade do item, destino = sacaria/avulso (`dest:'s:'`) na localização do contentor. Confirmando (`moverMaterial`), o material sai do contentor de verdade (DAR + `darMoves` kind `movimentacao`) e volta para a lista "Inventário a bordo", de onde vai para qualquer contentor.
  - **Campo de quantidade** da coluna esquerda: não volta mais ao saldo quando fica vazio (`value = qtys[id] != null ? qtys[id] : disp`). Vazio + colocar → "Informe a quantidade que desce." (antes o vazio virava "tudo"). Depois de colocar, o campo volta a mostrar o saldo restante (`qtys[id] = undefined`).
  - **Equipamento não vai em contentor**: sem seletor e sem arraste; botão **"↓ Desce solto"** → `dd.soltos[] = {id, darId, nome}`, com `soltosRt`, `soltosFotos` e `soltosNfs` obrigatórios, no cartão "Equipamentos — descem soltos" ao lado dos contentores. `desComp` acrescenta o grupo `{c:{solto:true,…}, lines}`; no registro ele vira um item de `desembarques[].contentores` com `solto:true`, `tipo:'Equipamentos (soltos)'` e `bordo:false` (Logística → Retornos recebe esse grupo como recebe os contentores). A pendência passou a ser "ao menos um contentor ou equipamento".
- **Logística → montagem do envio**: o mesmo defeito do campo de quantidade, com a mesma correção (`value`, `colocar` e o reset de `e.qtys`).
- **Sonda › Pessoas**: "Próximos a subir" e "Plano à frente" viraram um card só, **"Plano de embarque (n)"**: tabela por data com Data, Movimento (↑ Embarque / ↓ Desembarque), Pessoa, Função, Situação (a bordo / aguardando embarque / programado) e Quando (hoje / em N dia(s) / atrasado N dia(s)), a partir dos embarques de Pessoal → A bordo. No mesmo dia, os desembarques vêm antes. Clicar abre as operações da pessoa na sonda.
- **Sonda › Consumo** (`renderConsSonda`): só registros.
  - "Consumo de químicas nas operações": filtros e a tabela "Registros que compõem o consumo" (do HI; clicar abre a operação). Saíram os indicadores, "Químicas de maior consumo", "Evolução no tempo", "Consumo por química", "Consumo por operação" e o atalho para Químicas.
  - "Consumo de consumíveis" e "Consumo de spare parts": "＋ Registrar consumo" e a lista dos consumos registrados. Saíram a tabela de saldo a bordo e a coluna Crítico (o saldo continua no Inventário a bordo).
- **Janela da operação** (`renderSummaryModal`) aberta na página da sonda (`mainTab==='rig'`): a seção Mobilização fica só com a identificação, sem "Etapas do processo" e sem os atalhos (Página da sonda, Pedido da engenharia, Processo completo, Ver na análise, DAR de origem, Log da operação). No app Operações continuam.
- **Tradução:** textos novos em `I18N_EN`/`I18N_ES` e regras para "Plano de embarque (n)", "em N dia(s)" e "atrasado N dia(s)".
- **CSS:** `.des-tirar`, `.lg-solto`, `.des-soltos`, `.pl-mov` (`.sobe`/`.desce`) e `td.pl-atras`, no bloco "v113" no fim do `<style>`.
- **Testes** (repositório `hugoregiani/projeto_earl`, pasta `earl/`):
  - `tests/v113/e2e_v113.js` (43 verificações): campo de quantidade, ⇠ Tirar → sacaria, equipamento solto, registro do desembarque (inventário e Retornos), plano de embarque, consumo, janela da operação na sonda × no app Operações, montagem do envio e inglês;
  - `tests/v113/smoke_v113.js`: abre como o usuário (login, selo, prefixo, versão) e percorre Desembarque, Pessoas, Consumo, Operações e Visão geral das 15 sondas da simulação, sem erro e sem texto quebrado;
  - `tests/harness.js` abre HTML com o app já compilado (`comGanchoCompilado`) e grava as chaves com o prefixo da simulação (`prefix`, `auth`).
- **HTML de simulação v113** (`EARL_HAL_CMT_113_SIMULACAO.html`, prefixo `earlsim113:`): o mesmo banco da v112 (50 operações).

## 4-27. v112

Não está descrita no prompt recebido junto com o `EARL_HAL_CMT_112_SIMULACAO.html` (a última seção era a v111). A v113 partiu desse arquivo.

## 4-26. Mudança anterior: v111 (Escalas: planejamento × execução — quadro de distribuição, versões imutáveis, PDF, e-mail, planejado × realizado pelo HI, histórico individual)

Patches `wk103/patch_eng66.py` (funcional; lê `v111_top.js`, `v111_app1.js`, `v111_app2.js`, `v111_render.js`, `v111_render2.js` e `v111.css` da mesma pasta) e `patch_eng67.py` (tradução; dados em `i18n111_dados.py`). Build: `./build_all.sh patch_eng39 … patch_eng67` (39–67 em ordem; saída idêntica à entregue). Tudo dentro de **Pessoal › Escalas**; a única outra área tocada é o perfil da pessoa (histórico), que agora também aparece em **Pessoal › Pessoas** nas frentes.

**Diagnóstico (antes):**
- três cartões redundantes (Operações do dia, Calendário, Distribuição) e um quadro “Quem está onde” em tabela;
- `db.slDays[dia] = {teams, presence, confirmed}`. “Confirmar” era um liga/desliga: reabrir apagava a confirmação;
- “Atualizar com o realizado” sobrescrevia a equipe planejada;
- nada impedia a mesma pessoa em duas frentes;
- o envio por Graph (`/me/sendMail`) existia no conector, mas não era usado.

**Modelo de dados (`db.slDays[AAAA-MM-DD]`, compatível com o anterior):**
- `teams[]`: o quadro em edição. Frente vinculada a uma operação (`pjId`) não tem nome editável, o rótulo vem da operação; frente avulsa (sem `pjId`) tem nome e atividade. `slots{pid:{ini,fim}}` guarda os períodos.
- `presence{pid:{status,base,sit,ini,fim}}`: destinos que não são operação. `status` pode ser `base` (com `base`), `folga`, `ferias`, `treino`, `atestado`, `embarcado` ou `outro` (com `sit`, ligado às situações configuráveis em `db.slCfg.situacoes`). Quem não tem alocação é **disponível** (antes o padrão era “na base”).
- `estado`: `rascunho` → `confirmada` → `encerrada`. “Em apuração” é derivado (confirmada e data ≤ hoje). `confirmed` continua gravado para a sugestão de equipe na mobilização (`escalaForPlanned`).
- `versions[]`: fotografias **imutáveis** (frentes com rótulo congelado, pessoas com nome/função/SAP/período, destinos com atividades, não alocados, `raw` para restaurar, `retroativa` se confirmada depois da data, `legada` para escala anterior à v111). **v1 = planejado original.**
- `revisao{at,by}`: escala confirmada reaberta. As alterações viram a próxima versão, com motivo obrigatório e diff (`events[].mudancas`). “Descartar alterações” volta à última versão.
- `events[]`: trilha do dia (alterações, rascunho, confirmação, revisão, descarte, PDF, e-mail, validação, encerramento, reversão).
- `envios[]`: e-mails com versão, modo (`graph` | `eml`), destinatários, assunto e resultado (`enviado` | `falhou` | `preparado`).
- `valid{pid:{st,nota,by,at,hist}}`: validação manual, camada separada. Não altera plano nem HI.
- O **Reverter** do log de alterações nunca apaga `versions`/`envios`/`valid`; em escala confirmada a reversão é ignorada e fica registrada.

**Tela (Pessoal › Escalas):**
- calendário no topo (faixa de 2 semanas ou mês) com operações por dia e o estado da escala;
- barra do dia com estado, contadores e ações conforme o estado;
- abas Distribuição · Planejado × realizado · Atividades da base · Versões e histórico.
- Distribuição:
  - coluna **Disponíveis** com busca, função, marcação múltipla + “Alocar N em…” e o atalho “Restantes → base do cadastro”;
  - cartões de **operações do dia** (previsto × alocado por função, sugestões da mobilização/handover, observação), **frentes avulsas**, **bases** (derivadas de `BASE_REGIAO` da região, com atividades por pessoa) e **situações**;
  - `EscPick` (seleção múltipla com confirmação explícita; “já alocadas” movem);
  - arrastar com realce dos destinos e retirar pelo × ou arrastando para Disponíveis;
  - ⏱ períodos sequenciais (sem sobreposição) e conflito bloqueia a confirmação;
  - avisos para operação cancelada/remarcada e para quem está a bordo segundo Embarques.
- Toda mudança passa por `escMut` (lê o estado mais recente, ignora duplicata, recusa se travado e registra evento).
- Permissão: papéis `pessoal` ou `lideranca` (quando “Exigir papéis” estiver ligado).

**PDF e e-mail:**
- `escPdfBlob(snapshot)`: A4 com frentes, bases (com atividades), situações e sem alocação. Identifica versão, quem confirmou, retroativa e data de geração; tem paginação e rodapé “versão N · página x de y”. Sai só da versão escolhida.
- E-mail:
  - com Microsoft 365 conectado (`sbRef.current.mail` + login m365), “Enviar agora” usa o Graph e registra `enviado` ou `falhou`;
  - sem isso, o botão fica desabilitado com a limitação explícita, e “Baixar .eml” gera a mensagem (assunto padronizado, corpo com o resumo, PDF anexo), registrada como **preparado — envio não confirmado**;
  - os destinatários vêm das listas cadastradas e a última escolha fica em `db.slCfg.emailTo`.

**Planejado × realizado (`escApurar`):**
- **Fontes:** HI = equipe + chegada (onshore), início e conclusão; em troca de turma, a entrada e a saída de cada pessoa (`escHi`/`escEvid`). Jornada do Job-log = saída e volta à base. Sem registro = pendente, nunca estimado.
- **Operações:** realizada (HI cobre o dia), adicionada, cancelada, HI em outra data, sem HI, sem registro.
- **Pessoas:** a situação é calculada contra a **última versão**; a aderência ao **plano original (v1)** aparece à parte. Situações possíveis:
  - comprovado;
  - escalado e não consta no HI;
  - retirado na revisão;
  - realocado;
  - extra;
  - plano fora do campo mas no HI;
  - pendente;
  - sem fonte (base, folga e férias não têm registro de execução, só validação).
- Filtros (situação, operação, pessoa), validação com nota e “Encerrar apuração”.

**Histórico individual (`escHistPessoa`, perfil da pessoa e janela a partir da escala):**
- **Horários, cada um com a sua fonte:** saída da base, chegada à locação, início e término do serviço, retorno, duração total e tempo em locação.
- **Escala × execução (v1/última versão):** situação e validação.
- **Indicadores:** operações comprovadas, dias, horas em locação, deslocamento (só com jornada e HI consistentes), divergências e pendentes.
- **Filtros:** período, operação, base e situação.
- **Excel:** aba “Histórico operacional” no Excel do perfil.
- Ajustes › Pessoas ganhou o atalho 📋.

**Dependências e limites (não simulados):**
- O envio direto exige o Microsoft 365 (Entra ID) conectado com Mail.Send. Sem ele, só o .eml.
- Presença na base, folga e férias não têm fonte de execução no app; ficam para validação manual.
- O HI offshore não registra chegada à locação.
- Saída e retorno à base dependem da jornada lançada no Job-log (onshore).

**Testes:**
- `sim/e2e23.js` (66 verificações): todos os critérios de aceite, do calendário ao encerramento, com PDF e .eml baixados e HI injetado para a apuração. Os arrastes usam o mouse em passos (o `dragTo` do Playwright falha com cabeçalhos fixos);
- `e2e8.js` ajustado ao quadro novo (Sudeste);
- regressão e2e7–e2e23 (`rodar_v111.sh`) ok.
- **HTML de simulação v111** (`EARL_HAL_CMT_111_SIMULACAO.html`, prefixo `earlsim111:`).

## 4-25. Mudança anterior: v110 (Gantt: janela do recorte transparente, ordenação, só o que está na janela, filtros múltiplos de contrato/base/cliente na visão geral)

Patches `wk103/patch_eng64.py` (funcional) e `patch_eng65.py` (tradução; dados em `i18n110_dados.py`). Build: `./build_all.sh patch_eng39 … patch_eng65` (39–65 em ordem; saída idêntica à entregue).

- **Barra de período (`GanttBrush`, usada nos dois Gantts):** a janela entre as alças era opaca (`#F2F4F5`) e escondia as marcas das operações. Agora é translúcida (`rgba(204,0,0,.05)`), com a borda vermelha, e as operações dentro do recorte continuam visíveis.
- **Gantt da Engenharia (`renderPlanGantt`):**
  - **Ordenar** (`planOrd`): Sonda (A–Z), Próxima operação, Mais operações na janela, Cliente, Contrato, Base. Vale para "Por sonda" e "Sonda contínua". "Por data" já é cronológico;
  - **só o que está na janela** (`planSoJan`, ligado por padrão): somem as sondas sem operação no recorte e, em "Por sonda", as linhas de operação fora dele. É dinâmico: muda ao arrastar a janela, dar zoom ou usar os atalhos. Um contador mostra quantas sondas ficaram fora. Desligar mostra todas;
  - as linhas levam `className="eng-gl" data-rig={rigId}`, o que ajuda nos testes.
- **Engenharia › Visão geral** (`planCt==='geral'`): filtros de múltipla escolha (`MultiSel`) por **Contrato** (`ctDoJob`), **Base** (`rig.base`) e **Cliente** (`clienteName`), guardados em `planMF {ct,base,cli}` e aplicados em `planFiltered`. As opções saem das operações que existem, e há o botão "Limpar filtros". Não aparecem com um contrato em foco. A toolbar sobe de camada (`.toolbar:has(.eng-mf-flt)`) para a lista não ficar atrás do Gantt.
- **Gantt das Operações:** já mostrava só as operações da janela. Ganhou **Ordenar** (`ganttOrd`): Início, Término (mais recente), SO, Sonda, Duração (maior), Status (em andamento primeiro).
- **Testes:**
  - `sim/e2e22.js` (24 verificações): janela translúcida nos dois Gantts, sondas que somem e voltam com a janela (24h / 15 dias / 90 dias / desligar), ordenações, filtros contrato/base/cliente combinados e limpeza, filtros ausentes no contrato em foco, ordenação das Operações;
  - regressão e2e7–e2e22 (`rodar_v110.sh`) ok; HTML de simulação verificado (63 operações, sem erros).
- **HTML de simulação v110** (`EARL_HAL_CMT_110_SIMULACAO.html`, prefixo `earlsim110:`).

## 4-24. Mudança anterior: v109 (Equipamentos: inventário por região e tipo, overview com operação/local/pendências, checklists HSE com vencimento, alerta na sonda)

Patches `wk103/patch_eng62.py` (funcional) e `patch_eng63.py` (tradução; dados em `i18n109_dados.py`). Build: `./build_all.sh patch_eng39 … patch_eng63` (39–63 em ordem; saída idêntica à entregue).

- **Inventário** (`renderEquipmentList`, Equipamentos → Inventário):
  - separado por **região**: abas Nordeste / Sudeste no hub Brasil (e "Sem base" se houver); fixo nas frentes. A região vem da base (`eqBase`, `eqRegiao`);
  - depois por **tipo**: chips com contagem e pendências por tipo, e os cards agrupados por tipo;
  - KPIs (total, em operação agora, embarcados, com pendências, com pendência vencida) e filtros (busca, base da região, status, HSE, responsável, "só com pendências");
  - o card mostra o status exibido (`eqStatusVis`: "Disponível" vira "Em operação" ou "A bordo"), a base, a operação em andamento, a sonda e as pendências.
- **Página do equipamento — Overview:**
  - **Operação**: a em andamento (mobilização sem HI) ou a última, que abre o resumo (`eqOperacao`);
  - **Onde está**: embarcado na sonda (DAR → `darAlloc`, abre a sonda) ou na base;
  - **Pendências** (`eqPendencias`): manutenção e **ações** em aberto (`maintenance[].kind = 'manutencao' | 'acao'`), atividades da base (`slTasks`) e **checklists HSE** vencidos ou dentro da antecedência do alerta; as vencidas vêm primeiro; atalhos "+ manutenção / + ação / + atividade da base";
  - **Checklists HSE** com vencimento e status;
  - **Dados do equipamento** (status, base, dimensões, asset, marca, modelo, placa, chassi, CRLV, tacógrafo, ano, responsáveis, notas) e os **componentes**, quando houver.
- **Saíram**: functional location, localização fixa e a aba **Hierarquia**. A **base** só aceita Catu, Mossoró, Urucu e Macaé (grava em `equipment.base` e `equipmentMeta.fixedLocationBase`).
- **Checklists HSE** (aba renomeada):
  - `hseDocs[]` ganhou `dueDate` (vencimento informado, que manda) e `alertDays` (antecedência do alerta, padrão 30);
  - `hseDocStatus` usa o vencimento informado ou a última data + periodicidade;
  - não salva sem vencimento calculável.
- **Sonda › Visão geral:** cada equipamento a bordo com pendência vira um alerta (`.sd-aviso.eq-aviso`, vermelho se houver vencida) com as 3 primeiras pendências e o link "Ver equipamento →" (`abrirEquip`). É um link, para funcionar também no hub Brasil, onde a sonda é só consulta.
- **Testes:**
  - `sim/e2e21.js` (26 verificações): região e tipo, bases por região, overview, pendências, checklist com vencimento/alerta e alerta na sonda;
  - `e2e11` ajustado: componentes no overview, sem a aba Hierarquia;
  - `sim/vis109.js` tira as telas;
  - `e2e7` espera o aviso "salva ✓" sumir antes de arrastar no Gantt (o aviso empurrava a página no meio do arraste);
  - regressão e2e7–e2e21 ok.
- **HTML de simulação v109** (`EARL_HAL_CMT_109_SIMULACAO.html`, prefixo `earlsim109:`).

## 4-23. Mudança anterior: v108 (Disponibilidade simplificada, PPU previsto no HI, PPU por contrato nas Análises, painel do contrato, embalagens por material, aba Químicas)

Patches `wk103/patch_eng58.py` (Disponibilidade + PPU no HI), `patch_eng59.py` (PPU por contrato, Análises, painel do contrato, cards de clientes), `patch_eng60.py` (embalagens por material, Químicas, catálogos sem Origem) e `patch_eng61.py` (tradução; dados em `i18n108_dados.py`). Build: `./build_all.sh patch_eng39 … patch_eng61` (39–61 em ordem; saída idêntica à entregue).

- **Disponibilidade:**
  - sonda e poço são opcionais na engenharia (rótulos "(opcional)");
  - o HI tem 4 passos: Período, PPU, Cronológico (opcional) e Finalizar (`HI_STEPS=[8,10,11,12]`);
  - no Período só aparecem **Serviço iniciado** e **Serviço concluído**, mais o **tempo total em locação** calculado entre os dois (`.hi-tloc`); a chegada é igualada ao início e o cronológico não sobrescreve a conclusão;
  - no PDF/Excel do HI conta como início → conclusão (`mobEhDisp` entra no ramo offshore);
  - **sem FARPACK**: `supDocDefsDe` devolve lista vazia e a operação vira CONCLUÍDO só com o **HI assinado** (sem job-log); pendência "Disponibilidade: enviar o HI assinado".
- **HI › PPU** (`renderHI8`):
  - em cima, **"Previsto pela engenharia"**: as linhas que a engenharia previu, com a quantidade, **desmarcadas**; o check copia a quantidade (editável ali mesmo) e "⇩ Copiar todos" copia tudo;
  - embaixo, **"Outras linhas do contrato"**: linhas adicionadas uma a uma pelo seletor "+ adicionar linha PPU…", com × para tirar;
  - o previsto vem de `ppuInicialDoMob` (`prevEng`/`prevQty`, `checked:false`); a mobilização da disponibilidade leva `planRequest.ppuNeeds`.
- **PPU por contrato** (`ctrAnalise`, componente `CtrPpuPainel`):
  - por linha: contratado, consumido, saldo, % usado, média mensal dos últimos 6 meses e **término estimado** (saldo ÷ média; "esgotado", "sem consumo recente" ou "acima de 10 anos");
  - gráfico da **evolução do % usado** mês a mês, com a projeção tracejada até 100% e escala ampliada ou 0–100%; clique nas linhas da tabela para pôr ou tirar do gráfico;
  - Excel com as abas PPU e Evolução % (`ppuCtrExcel`).
- **Análises:**
  - saiu o bloco fixo dos contratos 23.2/25.2 da Petrobras;
  - entrou o card **"PPU por contrato — uso e término estimado"**, que segue o filtro "Contrato" do topo ou um seletor próprio (`anaPpuCt`; contratos vigentes da região).
- **Ajustes → Contratos:**
  - cada contrato abre no **📊 Painel do contrato** (`renderCtrPainel`): KPIs, operações por mês, por tipo, por sonda, PPU (o mesmo painel) e operações recentes que abrem o resumo;
  - a price list e os aditivos ficam na aba "Price list e aditivos" (`ctVista`).
- **Ajustes → Clientes:**
  - o logo fica numa placa própria (`.cl-plate`), sem empurrar o selo;
  - o selo **"N contrato(s) vigente(s) →"** abre o painel do contrato (com mais de um, a lista de contratos filtrada pelo cliente);
  - saiu o botão de embalagens.
- **Embalagens por material:**
  - `db.embalagens[] = {id, sap, material, tipo, cap, uom, padrao}`, sem cliente;
  - a migração `embMatV1` junta as antigas por material e marca a 1ª como padrão;
  - `embDoItem` usa a padrão do SAP.
- **Ajustes → Químicas:**
  - o cabeçalho não acompanha mais a rolagem;
  - sem o amarelo/"IMP";
  - nome e unidade editáveis em qualquer química (inclusive as da semente, via `chemMeta`);
  - excluir qualquer uma (as da semente ficam `oculto`);
  - coluna **Embalagem (padrão)** com o botão 📦 para cadastrar as embalagens do material;
  - um SAP (MN) por linha (`sapN`, migração `chemSapV1`); "+ Nova química" recusa SAP repetido; aviso de "mesmo nome com SAP diferente" para conferir.
- **Catálogos** (casing, spare parts, consumíveis e cimento): sem a coluna Origem.
- **Testes:**
  - `sim/e2e20.js` ampliado (Disponibilidade sem sonda, iniciado/concluído e tempo total, PPU previsto copiado e ajustado + linha manual, sem FARPACK) — 83 verificações;
  - `sim/e2e19.js` com as embalagens pela aba Químicas;
  - `sim/vis108.js` tira as telas novas;
  - regressão e2e7–e2e20 ok (e2e11 ajustado: o nome da química agora fica num campo editável).
- **HTML de simulação v108** (`EARL_HAL_CMT_108_SIMULACAO.html`, prefixo `earlsim108:`).

## 4-22. Mudança anterior: v107 (datas, linhas repetidas, tipos novos e Disponibilidade → HI, SO no handover, montagem do envio em partes, fotos e NF, ciência da divergência, Pessoas só consulta, silos consolidados, perfil da pessoa)

Patches `wk103/patch_eng53.py` (engenharia, tipos, Disponibilidade, SO, Gantt), `patch_eng54.py` (montagem do envio), `patch_eng55.py` (anexos, evidências e ciência), `patch_eng56.py` (pessoal, sonda › Pessoas, silos, perfis) e `patch_eng57.py` (perfil no Reporting do hub Brasil, breadcrumb e tradução; dados em `i18n107_dados.py`). Build: `./build_all.sh patch_eng39 … patch_eng57` (39–57 em ordem; saída idêntica à entregue).

- **Engenharia:**
  - operação nova não aceita data retroativa (`dataRetro`, `min` = hoje no calendário; aviso e "Salvar" travado). Editar operação existente continua livre.
  - **PPU, química e casing repetidos:** botão ⊕ em cada linha do `ResPicker` (`onDup`) cria outra linha do mesmo item (`_r` na chave, `baseK`); o rodapé `.rp-sum` mostra "N linhas · total X". O HI e o handover somam as linhas (`somaLinhas`).
  - **Gantt:** o drop lê o banco atual (`dbAtual.current`) e o arraste é desligado/cancelado de forma limpa (`planDragOff`), então dois arrastes seguidos e as pontas (início/duração) funcionam.
- **Tipos novos** (`TIPOS_OP`):
  - **HWO, LWO, PWC** (sem VIDA);
  - **Disponibilidade** (`disp:true`, sem VIDA): sem químicas, casing, pessoal ou equipamentos; no lugar do handover vem **"Gerar HI da disponibilidade →"** (`gerarHIDisp`, exige SO de 9 dígitos), que cria a mobilização (`disponibilidade:true`) e abre o HI em 3 passos — Período (início/fim cobrados), PPU e Finalizar (`HI_STEPS`, `hiProx`/`hiAnt`);
  - **Outros** (`outros:true`, VIDA facultativo): campo `tipoOutro` de até 20 caracteres, mostrado no lugar do tipo (`tipoTxt`).
- **Handover:** só avança com Sales Order válida (a WBS virou opcional).
- **Logística — montagem do envio:**
  - **lote editável** no item a embarcar (`e.loteOv`, mostra "pedido: …") e em cada item dentro do contentor (`setLoteItem`);
  - **porções da tesoura com lotes próprios** (`e.splitLote`) e **arrastáveis** para o contentor (`por::origem::i`);
  - **RT fora do modal**, no cabeçalho do contentor ao lado de "editar" (`.lg-rt-in`, rótulo "RT"); sem RT o envio não sai;
  - **envio em partes:** checkbox por contentor + "Selecionar todos"; só os marcados saem e os demais viram um rascunho (`status:'rascunho'`, `parteDe`) que continua na logística — dois recebimentos para o mesmo pedido;
  - pílulas dos cards ("ver rastro", "excluir", "continuar montagem", "novo envio complementar") sem texto vazando.
- **Fotos e notas fiscais** (`AnexoCampo`, IndexedDB `earl_anexos_v1`; no banco só a ficha):
  - cada contentor do envio exige **foto** e **nota fiscal** (`contentores[].fotos/nfs`);
  - o desembarque exige **RT, fotos e NF** (e aceita o nº do contentor);
  - tudo sobe ao SharePoint em `Logistica/<TIPO>/<SONDA>/` com o nome **"DD.MM.AAAA - EMBARQUE|DESEMBARQUE|DIVERGENCIA - SONDA - CONTENTOR X - RT Y - NOME"** (`nomeAnexoSP`, `subirAnexos`); sem conexão fica `spSt:'pendente'` (⏳) e o arquivo segue no aparelho.
- **Divergência no recebimento:** exige **evidência** (foto ou PDF) por item divergente (`r.evid`, `divergencias[].evid`). Na logística o card do envio mostra "Aguardando a ciência da logística" e **"Dar ciência da divergência →"** (`renderCiencia`): Esclarecido / Não esclarecido + o que houve (obrigatório), com as evidências da sonda; marcando "Reenviar a quantidade pendente" a ciência já abre o **envio complementar** com o que faltou (`complementoDe`, `hist.tipo:'div'`). Grava `divCiencia` e loga na operação; pendência `envd:` até a ciência.
- **Pessoal:** "Programar embarques" só libera com **todas as pessoas e datas** (`pesFalta`, "Para programar, falta: …"). As ações (projetar próxima turma, + embarque, editar, confirmar embarque, desembarcar) ficam em **Pessoal → A bordo** (`safeTab 'pab'`, seletor "+ embarque em…").
- **Sonda › Pessoas — só consulta:** a bordo agora (com desembarque previsto), próximos a subir, plano à frente, histórico por período (`pesHist`) e quem já trabalhou na sonda; atalho para Pessoal → A bordo.
- **Silos de cimento:** além de cada silo, o bloco **"Consolidado por tipo de cimento"** (`silosCons`: soma por tipo, ≈ t, silos e BATs).
- **Perfil da pessoa** (tile **"Pessoas"**, Reporting do hub Brasil — liderança; `renderPerfis`): busca, período e sonda; perfil com onde está agora, embarques/desembarques por sonda, operações e equipamentos; **Excel** da pessoa ou de todos do filtro (`pflExcel`: abas Pessoas, Embarques, Operações, Equipamentos).
- **Testes:**
  - `sim/t107.js` (RT no cabeçalho, fotos/NF, evidência, anexos do desembarque);
  - `sim/e2e20.js` cobre a v107 inteira (74 verificações, inclusive a aba Pessoas em inglês);
  - `drv.js`, e2e7, e2e8, e2e11, e2e13, e2e15 e e2e19 ajustados às regras novas;
  - regressão e2e7–e2e20 ok.
- **HTML de simulação v107** (`EARL_HAL_CMT_107_SIMULACAO.html`, prefixo `earlsim107:`): mesmo banco da simulação v102 (63 operações) com o app v107.

## 4-21. Mudança anterior: v106 (embalagens por cliente, handover com lotes automáticos, tesoura e RT por contentor, ajustar envio, envio complementar)

Patches `wk103/patch_eng49.py` (funcional), `patch_eng50.py` (SAP junto da descrição nos demais pontos + porções em linhas próprias), `patch_eng51.py` (tradução; dados em `i18n106_dados.py`) e `patch_eng52.py` (hub: nome da região sem espaçamento de letras, em "Nordeste / Sudeste / Brasil", centralizado). Build: `./build_all.sh patch_eng39 … patch_eng52` (39–52 em ordem).

- **Embalagens por cliente** (`db.embalagens[] = {id, clientId, clientName, sap, material, tipo, cap, uom}`): Banco de dados → Clientes → botão **📦 Embalagens** em cada cliente (`renderEmbModal`). Tipos sugeridos em `EMB_TIPOS` (capa/big bag, tote tank, bombona, tambor, saco…), unidade livre (`EMB_UOMS`). `embDoItem(db, cliente, sap, nome, uom)` acha a embalagem pelo SAP (ou nome) e converte lb↔kg e gal↔L (`uomConv`); `capM` = capacidade na unidade da química.
- **Handover:** a sugestão arredonda para cima em embalagens inteiras (`multAcima`); fora do múltiplo (`ehMultiplo`) o envio trava com a pendência "quantidade em embalagens inteiras". A linha mostra "📦 Tote tank 250 gal · 2 emb.". Gravado em `quimicos[].embalagem {tipo, cap, uom, capM, n}`.
- **Lotes automáticos** (`lotesAuto`, `LotesEditor`): o último lote é calculado (volume − soma dos anteriores); com um lote só, ele é o volume todo; "+ lote" abre o anterior para edição e o novo vira o último. `lotesFora` agora só acusa quando os lotes anteriores passam do volume (`lotesExcedem`). **Lote deixou de ser obrigatório** no handover.
- **Justificativa:** se "Solicitado p/ envio" < "Diferença a mobilizar", aparece a linha `.ho-just-row` com justificativa obrigatória (`quimicos[]/casing[].justificativa`); vai para o log e para os cards (`hoResumo`).
- **Comentários:** última seção do handover (`hd.comentarios` → `h.comentarios`), mostrada nos cards da coordenação e da logística.
- **Envio para a sonda — tesoura ✂:** cada item a embarcar pode ser porcionado (`e.splits[origem]`): a última porção leva a diferença (mesma lógica dos lotes); cada porção vai para o contentor que quiser e fica em linha própria (`porcao:true`). "↺ juntar" desfaz.
- **RT / romaneio por contentor** (`contentores[].rt`, obrigatório no modal do contentor); o RT do envio (`e.rt`) é a junção dos RTs. O cabeçalho da montagem só mostra os RTs.
- **Pedido programado (Logística):** saiu "✓ Marcar como atendido". Antes do 1º envio: "Ajustar volumes e lotes" e "Montar envio". Depois de enviado: **"✎ Ajustar envio"** (só enquanto a sonda não conferiu nenhum contentor — `envEditavel`), que reabre a montagem com contentores e itens (`e.ajuste`); salvar devolve ao estoque da base o que ia e tira o novo, grava `ajustes[]` e loga. "Montar envio complementar" só quando ainda falta item. O pedido passa a **Atendido sozinho** quando tudo foi recebido a bordo (`fecharPartesRecebidas`) e daí a logística não edita mais.
- **Recusa da sonda:** o card do envio mostra "⚠ Pendência: material recusado pela sonda" e o botão **"Novo envio complementar →"** (`novoComplementar`): cria o rascunho com os contentores recusados já carregados (RT em branco), com o histórico (RT original, data e motivos) no topo; `complementoDe` liga os dois envios e aparece no rastro. A pendência do aviso (`envr:`) some quando o complemento é enviado.
- **Recebimento na sonda:** saiu "Localização padrão a bordo"; cada contentor tem o seu local. O cabeçalho do contentor mostra o RT dele.
- **SAP junto da descrição** (`matNm(sap, nome)` → "100003670 · HALAD-344") no handover, revisão da logística, itens a embarcar, contentores, conferência, rastro, divergências, chips, desembarques, amostras e listas de pedido.
- **Diâmetros** (`TAMANHOS_REV`, em ordem decrescente): 36", 32", 30", 22", 20", 18 5/8", 18", 16", 14", 13 5/8", 13 3/8", 10 3/4", 9 7/8", 9 5/8", 7 7/8", 7", 5 1/2", 4 1/2", 3 1/2". Padrão `TAMANHO_PADRAO = '20"'`.
- **Testes:** `sim/e2e19.js` (fluxo completo: embalagens → handover → coordenação → tesoura/RT → ajustar envio → recusa → complemento → atendido). `drv.js` preenche o RT no modal do contentor e os lotes no novo modelo. Regressão e2e7–e2e19 ok (e2e7, e2e8, e2e13 e e2e15 atualizados para as regras novas: RT no contentor, lote opcional, último lote automático, "SAP · descrição" na tela).
- **HTML de simulação v106** (`EARL_HAL_CMT_106_SIMULACAO.html`, prefixo `earlsim106:`).

## 4-20. Mudança anterior: v105 (cards de região no hub e Engenharia branca no menu)

Patch `wk103/patch_eng48.py` (só visual, sem textos novos). Build: `./build_all.sh patch_eng39 … patch_eng48` (39–48 em ordem).

- **Hub de locação (Nordeste · Sudeste · Brasil):** os blocos chapados viraram cards de vidro no mesmo padrão do menu de apps (`.hub-card`: vidro `--glass-2`, borda `--glass-brd`, sombra `--sh-glass`, raio 26 px). O mapa fica num painel com o gradiente da região (`--reg`: vermelho, grafite e vinho), brilho suave no canto e sombra própria. Embaixo: nome, locais e a seta redonda (`.app-tile-go`). O selo LIDERANÇA virou pílula de vidro sobre o painel. No hover o card sobe, a sombra aumenta, o mapa cresce 5% e a seta fica preta. No celular cada card vira uma linha (painel 92 px à esquerda). Respeita `prefers-reduced-motion`.
- **Menu (Lifecycle):** o tile Engenharia deixou de ser o destaque vermelho (`primary`) e usa o mesmo card branco dos demais apps, com o chip vermelho e o ícone branco.
- **HTML de simulação v105** (`EARL_HAL_CMT_105_SIMULACAO.html`, prefixo `earlsim105:`): mesmo banco da simulação v102 (63 operações) com o app v105.
- **Testes:** regressão e2e7–e2e18 ok.

## 4-19. Mudança anterior: v104 (Análises por região, Operações com pílula única e filtros múltiplos, comentários de conversão e consumo por lote no HI)

Patches `wk103/patch_eng46.py` (funcional) e `patch_eng47.py` (tradução; dados em `i18n104_dados.py`). Build: `./build_all.sh patch_eng39 … patch_eng47` (39–47 em ordem).

- **Análises por região:** `renderAnalytics(mobs)` agora recebe só as operações do recorte (`mobs.filter(mobNoRecorte)`): Nordeste = só Nordeste, Sudeste = só Macaé/offshore, Brasil = tudo. O dashboard mostra o selo da região (`.ana-reg`). Todos os gráficos, listas, Excel e filtros da aba usam esse recorte.
- **Operações — pílula única:** `opsSwitch` agora tem `Todas as operações · Lista · Gantt` (Lista e Gantt = o que era "Execução em campo", `opsModo='campo'` + `opsView`); o seletor Lista/Gantt separado foi removido.
- **Fila "Liberadas para o campo"** (topo da Lista): compacta, uma linha por operação (`.rq`), com "Detalhes" e "Assumir →"; recolhível pelo cabeçalho. A versão em cards grandes continua só na tela do supervisor (`renderRelQueue(false)`).
- **Filtros múltiplos em "Todas as operações"** (`MultiSel`, componente de topo): Cliente, Contrato, Poço, Sonda, Supervisor/equipe e Equipamento (SAP#, junta equipamentos da mobilização e do handover). Dentro de cada caixa vale "qualquer um dos marcados"; entre caixas, todas valem. Chips das seleções e "Limpar filtros (n)". Estado em `opsMF[app]`.
- **Comentários do HI:** só conversão de unidade — libra → quilo e galão → litro (`unitConvTxt`), além das conversões que já existiam (HCl, cimento). Saiu o comentário "Item crítico" e os lotes do PDF.
- **Consumo POR LOTE no HI:** cada química mostra uma tabela de lotes (mobilizado · consumo · retorno automático). O total consumido (`q.qty`) e o retorno (`q.retorno`) saem da soma dos lotes (`lots[].cons` / `lots[].ret = vol − cons`), então a baixa do DAR/estoque (`vol − ret` por lote) segue funcionando. Avançar exige o consumo de todos os lotes mobilizados (0 vale). Química não prevista: um lote editável e "+ lote". HI antigo é convertido ao reabrir (`hiConsDeLotes`).
- **HTML de simulação v104** (`EARL_HAL_CMT_104_SIMULACAO.html`, prefixo `earlsim104:`): mesmo banco da simulação v102 (63 operações) com o app v104.
- **Testes:** `sim/e2e18.js` (análises por região, pílula, filtros múltiplos, consumo por lote, conversões). `drv.js` preenche `input.hi-cons`. e2e14 usa a aba "Lista". Regressão e2e7–e2e18 ok.

## 4-18. Mudança anterior: v103 (consumo de materiais no HI, base certa nos arquivos, HI sem documentos, offshore sem chegada, botões dos cards)

Pedido do Camillo (patches `wk103/patch_eng44.py` + `patch_eng45.py` = tradução; build: `./build_all.sh patch_eng39 patch_eng40 patch_eng41 patch_eng42 patch_eng43 patch_eng44 patch_eng45`):

- **Consumo de materiais (HI, passo 4/7):** o passo "Químicas" passou a se chamar "Consumo de materiais". Além das químicas (mobilizado / utilizado / retorno), traz os **itens críticos** da operação (casing equipment previsto na engenharia — `pj.casingNeeds`), com "＋ Item crítico não previsto" (catálogo `db.casingEquip`). Gravados em `hiData.criticos` (`{key,sap,name,unit,previsto,qty}`); não entram em Forecast/DAR/estoque (só químicas). No **PDF** o bloco virou "CONSUMO DE MATERIAIS" (químicas + críticos com a marca "Item crítico") e **sem lotes**; no Excel há a aba "Itens críticos". O retorno é só pelo **total** (por lote ficou opcional, `Retorno por lote (opcional)`), a trava de avanço exige só o retorno total.
- **Base nos nomes de arquivo (bug):** `baseOfMob` usava só a UF do poço; poço offshore (`…-RJS`) caía em "Catu". Agora `baseDoJob/baseNomeMob/baseOfMob` usam, nesta ordem: Urucu (texto), base da sonda (`rig.base`), sonda offshore → Macaé, região da operação planejada (`pj.loc`), UF do poço. Vale para nome dos arquivos, pasta do SharePoint, assunto dos e-mails, Teams e a coluna de base. `EARL_DB_REF` (variável de topo, atualizada a cada render do App) dá acesso ao banco aos helpers de topo; `mobEhOffshore(mob)` usa o mesmo caminho.
- **HI sem JSQA / 401 / JSA:** o HI é gerado sem esses documentos (o upload no passo final continua, opcional). Eles são do **FARPACK**, com **prazo de 48 h** (`hiData.farpackPrazo`, `FARPACK_PRAZO_H`): aparecem na lista do FARPACK (`supDocDefsDe` agora inclui `jsqa` para não bombeio/acidificação; `supDocsDe` considera o CP#3 enviado no HI antigo), no resumo ("Prazo de 48 h: até …"/"Prazo vencido em …"), no sino (`fp:<id>` "FARPACK: documentos pendentes", urgente depois do prazo) e no alerta de operação parada (que já existia, a 48 h).
- **Offshore sem "chegada na locação":** o formulário só pede "Serviço iniciado" (conclusão = última linha do cronológico). Ao gerar o HI offshore, `chegada = início` e `hiData.offshore=true` (assim janela do Gantt, jornada e marcos continuam funcionando). **PDF offshore: 3 cards** — serviço iniciado, serviço concluído e **tempo total de serviço** (início → conclusão); onshore continua com 4 cards (chegada, iniciado, concluído, tempo total em locação). Excel, resumo, texto do HI, e-mail e marcos (indicadores: some "Chegada → início") seguem a mesma regra.
- **Botões dos cards (Logística, Coordenação, Pessoal, Equipamentos, Laboratório):** `.lc-acts` virou grade (`repeat(auto-fit,minmax(128px,1fr))`), botões com a mesma largura e no rodapé do card; o selo de status fica sempre numa linha própria sob o título.
- **HTML de simulação v103** (`EARL_HAL_CMT_103_SIMULACAO.html`, prefixo `earlsim103:`): mesmo banco da simulação v102 (63 operações) com o app v103; as operações offshore antigas não têm `hiData.offshore`, mas o app reconhece pela sonda.
- **Teste:** `sim/e2e17.js` (consumo, base, HI sem docs, offshore, FARPACK/JSQA, sino, cards). Regressão e2e7–e2e15 e e2e16 ok. O driver `drv.js` agora entende "Consumo de materiais", `cfg.critico` e `cfg.docsNoHI`.
- **Interpretação a confirmar:** "itens críticos" = casing equipment da engenharia; "não precisa colocar … os lotes consumidos" = lotes fora do PDF do HI e retorno por lote opcional.

## 4-17. Mudança anterior: v102 (jornada da equipe e horas extras; plano × bordo, cobertura no Gantt, compras, medição, papéis/pendências e metas)

Pedido do Camillo: fazer as 6 propostas do relatório da v101 e, nas operações **onshore**, o supervisor lançar no job-log (só no app, não no .docx) a jornada de cada pessoa da equipe para estimar horas extras. Pipeline: `patch_eng39.py` (jornada + Indicadores › Jornada e horas extras + Excel), `patch_eng40.py` (compras e medição no Forecast; metas nos Indicadores), `patch_eng41.py` (Logística › Plano × bordo e cobertura no Gantt), `patch_eng42.py` (papéis e acessos, sino de pendências) e `patch_eng43.py` (EN/ES: `i18n102_dados.py` → `i18n_novos102.json`/`i18n_regras102.json`), depois do `patch_eng38.py`. Build: `./build_all.sh patch_eng39 patch_eng40 patch_eng41 patch_eng42 patch_eng43` (pasta `wk103/`; o `build_all.sh` já aplica 12–38).

- **Jornada da equipe** (job-log onshore; `mobOnshore`): `jl.jornadas` (gravado em `mob.jobLog.jornadas`, que o `sanitizeJL` preserva; o .docx não lê) = uma linha por pessoa (`jnEquipe`: `mob.people` + quem só está no HI) e por dia ("+ dia"): `{id, personId, nome, pos, sap, origem:'base'|'hotel', passouBase, iniD/iniT, viaD/viaT, volD/volT, refMin}`. Ids iniciais **estáveis** (`jnDefaults`, 'jn'+i+'-'+personId) — com `uid()` a 1ª edição se perdia. `jnCalc(r, hi)`: início = início da jornada (base ou hotel que passou na base) ou da viagem; fim = chegada na base; jornada = fim − início − refeições; extra = jornada − 8 h (`JN_LIM_H`); ida = chegada (HI) − viagem; volta = chegada na base − fim (HI); alertas > 16 h, sem refeição, descanso < 11 h (em `calcJornadas`) e "datas não batem com o HI". `genJobLogKPI` não gera sem a jornada completa (`jnPend`). Horas digitadas "0500" viram 05:00 (`jnHHMM`).
- **Indicadores › Jornada e horas extras** (`calcJornadas(db,mobs,{loc,de,ate})`, `renderJornadas`, `jnExcel`): período (este mês/mês passado/90 dias/datas), busca; KPIs; barras de extras por pessoa; consolidado por pessoa com **saldo de extras por mês** (clique abre as jornadas); por serviço; operações onshore sem jornada. Excel: Por pessoa, Saldo por mês, Por operação, Viagens, Sem jornada.
- **Compras** (Forecast): `db.compras[] = {id,sap,name,unit,qty,base,dataLimite,prevChegada,obs,status:'solicitada'|'pedido'|'recebida'|'cancelada',po,criadoEm,criadoPor,hist[]}`. "Solicitar compra" no detalhe da química; aba Compras (pedido feito com PO; recebido → `db.inventory` com lote/validade + `invMoves` kind 'compra'); e-mail .eml para `purchaseEmailTo`. `calcForecast` soma as abertas como chegada no mês de `prevChegada` (`x.entra`) e desconta da sugestão (`x.compra`).
- **Medição** (Forecast): `calcMedicao(db,mobs,ct,mes)` (PPU marcado dos HIs do mês; casa pelo nº do contrato no `contratoLabel`); preço unitário em `ct.precos[ref]`; boletim Excel; `db.medicoes[] = {ctId,mes,linhas,total,ops,assin,fechadaEm,fechadaPor}` (avisa se um HI mudou depois: `medAssin`).
- **Metas** (Indicadores › Tempos): `db.metas` (padrão `METAS_PADRAO` hoDias 7, aprovH 24, libDias 2, hiH 24, fpH 72), % dentro e operações fora (clique abre).
- **Plano × bordo** (Logística): `calcPlanoBordo(db,{hoje,dias,rigs})` por sonda offshore (plano pesado pela chance, bordo = DAR, a caminho = envios); estoque mínimo `db.rigMinimos[rigId][chave]={sap,name,unit,qty}`; "Montar envio com o que falta" abre `envDraft` com `manuais` (ref 'plano').
- **Cobertura no Gantt** (Engenharia): `calcCobertura(db,hoje)` → `{pjId:{st:'ok'|'caminho'|'falta',faltas}}`, consumo em ordem de data por sonda (offshore: DAR + envios) ou por base (onshore: estoque + compras com chegada até a data); faixa `.gp-cob` nas pílulas, tooltip e legenda.
- **Papéis e acessos** (Ajustes, hub Brasil): `db.acessos={exigir,teamsAuto,usuarios:[{id,email,nome,papeis[],regiao}]}`; `papelPermite`/`papelOk(papeis,acao)` nas ações (enviar handover, aprovar/devolver, programar logística/pessoal/equipamentos, montar envio, receber, assumir, salvar job-log, compras, medição, metas, mínimos). Desligado por padrão; admin sempre pode.
- **Pendências** (sino no topo): `calcPendencias(db,mobs,{hoje,loc,cob})` por área; filtra pelos papéis de quem está logado (sem cadastro vê tudo); clique leva à tela; resumo .eml (para o `notifyDL`) e Teams (`teamsPostMessage`); com `teamsAuto`, posta as novas (dedupe em `localStorage earl_av_teams_v1`).
- **HTML de simulação v102** (`EARL_HAL_CMT_102_SIMULACAO.html`, prefixo `earlsim102:`): banco final da simulação v102 (63 operações, 45 jornadas lançadas em 14 operações onshore, compras, medição de setembro fechada, mínimos em 2 sondas e 7 pessoas com papéis — "exigir" desligado). Relatório: `Relatorio_EARL_v102.html` (`sim/gera_relatorio102.js`).
- **Testes**: simulação refeita na v102 (`drv.jornada` lança a jornada no job-log; `extras_v102.js` cria compras, medição fechada, mínimos e papéis pela interface); `e2e16.js` (jornada, horas extras/Excel, compras, medição, metas, Gantt, plano × bordo, pendências e papéis); regressão e2e7–e2e15.

## 4-16. Mudança anterior: v101 (fluxo revisado pela simulação: inventário libera o offshore, HI com km e documentos, Forecast e Indicadores)

Origem: a transcrição "EARL – Flow review" (o fluxo que o Camillo espera) e uma **simulação de ~63 operações** (Nordeste e Sudeste) conduzida **pela interface** com Playwright, com o relógio do navegador andando de março a outubro/2026 (pasta `sim/`). Pipeline: `patch_eng34.py` (fluxo), `patch_eng35.py` (Forecast, Indicadores e estoque da base × logística), `patch_eng36.py` (EN/ES dos textos novos, `i18n101_dados.py` → `i18n_novos101.json`/`i18n_regras101.json`) e `patch_eng37.py` (sonda no hub Brasil só consulta) e `patch_eng38.py` (cancelar em campo), depois do `patch_eng33.py`. Build completo: `./build.sh patch_eng12 patch_eng12b patch_eng13 … patch_eng38` (pasta `wk103/`).

- **Bug corrigido (achado pela simulação)**: `mobOfPlanned` ligava uma operação nova à execução de outra fase do mesmo poço (mesma sonda, poço e tipo) e a mostrava como "HI gerado", travada. Agora só operações antigas já assumidas (`ASSUMIDA` sem `mobId`) usam esse vínculo, e nunca um mob que já pertence a outra operação planejada.
- **PPU do HI** (`ppuInicialDoMob(mob,db)`): as linhas vêm do contrato cadastrado (`db.contratos`, `ctrItensNaData` na data do serviço; contrato achado pelo `contratoId` da operação planejada ou pelo nº no `contratoLabel`), com as flags de HCl/pressão da lista fixa (`CONTRACT_PPU`) quando houver; o que a engenharia previu (`ppuNeeds`) já vem marcado com a quantidade (`prevEng`). Antes o rótulo "nº — base" não batia e o passo PPU vinha vazio em todas as operações da Engenharia (e em todo contrato que não fosse Petrobras), e o saldo dos contratos nunca baixava.
- **Sudeste — liberação pelo inventário** (`fecharSeProntas`): logística e equipamentos só contam quando **atendidos** (tudo recebido a bordo; `fecharPartesRecebidas` chama `fecharSeProntas`); pessoal basta programado. Recebimento parcial ou recusa mantêm "Em mobilização".
- **Assumir offshore**: `assumePlanned` preenche equipe = embarques a bordo hoje (`embAbordo`) e equipamentos = DAR `cat:'equipamento'` da sonda; `mobOff` faz o passo 1 ir direto às Químicas (rótulos "Equipe a bordo"/"Equip. a bordo"); sem ninguém a bordo não avança. LND-0501 só no onshore.
- **Handover**: VIDA com o "H" fixo (`VidaInput`, aceita colar "H123456") na engenharia, handover, operações incluídas e liberação; **pessoal obrigatório** (também em `faltaParaLiberar`) e **lote obrigatório** em cada química pedida (exceto ácido a granel, `quimSemLote`); equipamentos com coluna "A bordo" (offshore) e solicitado = previsto − a bordo.
- **HI**: fiscal opcional e no passo "Local e tempos" (offshore começa nele: `hiOff`); município da lista `db.municipios` (`MUNICIPIOS_SEED`, estimado, editável em Ajustes → Municípios e importável de planilha Município/UF/Base/Km) com km (só ida) desde a base; `kmDoHI` grava `hiData.kmEquip` = ida e volta para cada equipamento sobre rodas (`subtipoRodas`: flag `rodas` dos subtipos, Ajustes → Subtipos; padrão por `RODAS_RX`); chegada e início obrigatórios para todos; químicas com **Liberado (coord.)** × mobilizado × utilizado × retorno (catálogo só em "＋ Química não prevista"); cimentação só finaliza com **CP#3 JSQA, 401 e JSA** (`HI_DOC_FIN`; JSA e 401 já entram nos checklists do FARPACK); **avaliação gerada com o HI** (Petrobras → Avaliação; demais → CSS Excel) e o checklist exige a assinada certa (Petrobras: `avalPetro`; demais: `cssSigned`); SAP e lote no PDF do HI; tela final enxuta (sem a caixa de WhatsApp — botão "Copiar texto do HI").
- **Inventário vivo**: `postMobToDar` tira primeiro do lote declarado (mobilizado − retorno de cada lote); `postMobToBase` (retirada da planta) baixa `db.inventory` da base (lote, depois vencimento) e grava `db.invMoves`; `salvarEnvio` baixa a base ao enviar e `receberEnvio` devolve o contentor recusado (`movEstoqueBase`). Barco só leva granel seco (`granelSeco`).
- **Equipamentos**: no app Equipamentos a unidade a bordo de qualquer sonda aparece desabilitada ("já a bordo desta sonda" / "a bordo da X").
- **Marcos e tempos** (`marcosDaOp`, `fmtDur`): na janela da operação, criação → handover → aprovação → liberação → assumida → chegada → início → fim → HI → FARPACK, com a duração de cada etapa.
- **Forecast** (tile em Alignment e no Brasil; `calcForecast`, `renderForecast`, gráficos `FcProjChart`/`FcOpsChart`): horizonte 6/12 meses; base "plano + tendência" (maior entre plano do mês e média 6M) ou "só o plano"; contingência pesa pela chance; estoque = base + bordo (DAR + silos de classe G) + a caminho; por química: projeção mês a mês, ruptura, comprar até (lead-time da classificação), sugestão (demanda + mínimo − estoque); abas Por sonda (próx. 90 dias × bordo/base), Contratos (contratado, consumido, saldo, média 6M, previsto, fim pela tendência e pelo plano), Casing, Pessoal e equipamentos (pico simultâneo por mês × cadastrados); Excel.
- **Indicadores** (Reporting; `calcIndicadores`, `renderIndicadores`): tempos médios por etapa e por operação, logística por sonda (envios, recusas, divergências, a caminho > 7 dias, tempo até receber) e quilometragem por equipamento/SAP e por mês.
- **Brasil**: a página da sonda aberta pelo hub Brasil fica só consulta (`fieldset.sd-ro`); Exportar foto continua.
- **Cancelar em campo** (`patch_eng38.py`, achado pela simulação): `cancelMob(id,motivo)` grava `cancelMotivo`/`canceladaAt`/`canceladaBy` na mobilização e marca a operação planejada como `PJ_STATUS.CANC` com o motivo no `log` ("Cancelada em campo"). Antes a planejada ficava "Assumida" para sempre (Gantt, fila da sonda, escala, Forecast). A caixa `askConfirm` aceita `input:{label,placeholder,required}` e passa o texto ao `onOk`.
- **Espaço do navegador** (`patch_eng38.py`, achado pela simulação): depois de 63 operações os snapshots de "reverter" (`hal_cmt_dbsnap_v1`) ocupavam 3,4 de ~5 milhões de caracteres do localStorage. `gravaComEspaco` faz `saveDB`/`saveMobs` terem prioridade (se não couber, apaga os snapshots mais antigos — metade, depois todos — e tenta de novo) e `putSnap` limita os snapshots a `SNAP_MAX_CHARS` (1,5 milhão).
- **Indicadores › Logística**: além dos envios por contentor (offshore), mostra o **estoque das bases** a partir de `db.invMoves` — consumos do HI (retirada da planta), envios, devoluções e "sem saldo na base" (baixa maior que o estoque), com os últimos 40 movimentos.
- **HTML de simulação** (`EARL_HAL_CMT_101_SIMULACAO.html`): app v101 + banco final da simulação (63 operações; os snapshots de reverter ficam fora para caber no navegador). Pede o login normal do EARL; depois de entrar, escolher Nordeste, Sudeste ou Brasil. As chaves ficam com prefixo `earlsim101:` (não mistura com o EARL real no mesmo navegador) e as datas andam para o dia em que o arquivo é aberto. O selo "SIMULAÇÃO" (canto inferior esquerdo) tem o botão Reiniciar.
- **Simulação** (`sim/`): `harness.js` (servidor com CSP, CDN local, `page.clock.setFixedTime`), `base.js` (sondas do Nordeste fictícias, estoque das bases, DAR/silos/equipamentos de bordo e equipe embarcada), `cenario.js` (63 operações e ~290 eventos), `drv.js` (cada passo do fluxo pela interface), `roda.js <app> <pasta>` (executa com checkpoint `ckpt.json` — o container reinicia; rodar de novo retoma), `gera_sim.js` (HTML de simulação com armazenamento isolado `earlsim101:` e datas deslocadas para o dia em que é aberto, botão "Reiniciar") e `gera_relatorio.js`. Para testar rápido, `precompila_rapido.js` gera uma cópia com o JSX já compilado (carga em 2 s em vez de 3 min).
- Visual (revisado com as fotos da simulação): gráficos do Forecast ocupam a largura do card (`viewBox`), tempo médio por etapa em barras horizontais (`FcHBars`, rótulo inteiro), fim de PPU além de 5 anos aparece como "> 5 anos", UF mais largo em Ajustes → Municípios.
- Regressão (e2e7–e2e15) toda verde na v101. Testes atualizados para as regras novas: `e2e7` (lote em todas as químicas; RT obrigatória no envio de equipamento), `e2e8` (offshore assume com quem está a bordo — a sugestão da escala é testada numa sonda onshore) e `e2e11` (nome normalizado "Tanque 5000 L"; Barco é fixo desde a v100). Pendente: varredura de tradução EN/ES das telas antigas.

## 4-15. Mudança anterior: v100 (conferência de recebimento: contentor a contentor, lingada travada e certificada a bordo, Barco → silos)

Pipeline: `patch_eng31.py`, depois do `patch_eng30.py`. Atalho completo: `./build.sh patch_eng12 patch_eng12b patch_eng13 patch_eng14 patch_eng15 patch_eng16 patch_eng17 patch_eng18 patch_eng19 patch_eng20 patch_eng21 patch_eng22 patch_eng23 patch_eng24 patch_eng25 patch_eng26 patch_eng27 patch_eng28 patch_eng29 patch_eng30 patch_eng31` (parte do `EARL_HAL_CMT_88.html`; precisa de `seed97.json`, `i18n_*.json`, `hugo/` e `hugo35/` ao lado; use uma pasta própria — `wk100/` — para construir sem mexer no arquivo que um teste está lendo). Teste novo: `e2e15.js` (porta 8161). Regressão completa: `e2e7`, `e2e8`, `e2e13`, `e2e9`, `e2e10`, `e2e11`, `e2e12`, `e2e14`, `e2e15`, sempre em sequência. Traduções EN/ES dos textos novos (v97–v100) ainda não feitas.

- **Modelo**: cada contentor de `envio.contentores[]` ganha `rec={st:'recebido'|'recusado',em,por,loc|motivo}` quando a sonda decide; sem `rec` = ainda em trânsito. O envio guarda `contentoresRecebidos[]` (com as quantidades conferidas), `contentoresRecusados[]`, `recebimentos[]` (histórico de cada conferência: recebidos, recusados, adiados, local, motivos), `divergencias[]` e `alteracoes[]` acumulados. `status`: continua `enviado` enquanto sobrar contentor sem decisão; vira `recebido` (mesmo com recusa parcial) quando tudo foi decidido e algo foi recebido, ou `recusado` se tudo foi recusado.
- **Conferência** (`renderRecBox`, `receberEnvio`, `recusarEnvio`, `envPend`): um bloco por contentor com **Receber / Recusar / Receber depois**. Recusar exige o motivo do contentor; os itens dele voltam para “A embarcar” (`envPoolCalc` ignora contentor recusado; `aCaminho` de `fecharPartesRecebidas` ignora contentor já decidido). “Receber depois” deixa o contentor em trânsito; ao reabrir só ele aparece (os decididos viram etiquetas `.sd-feito`). “✕ Recusar tudo” (com motivo) vale só para o que falta decidir.
- **Localização a bordo**: passou a ser **por contentor** (`recDraft.locC`; “Localização padrão” só preenche os que não foram escolhidos). Todo material recebido fica dentro de um contentor: `cont` = `contRotulo(e,c)` (nº do contentor ou, sem número, `tipo · RT` + `#n` se houver irmãos), `loc` = local do contentor. O nº da lingada (`ling`), que antes não ia para o DAR, agora vai junto com os vencimentos.
- **Lingada e vencimentos travados**: na conferência são só leitura (campos 🔒 desabilitados; some a gravação de `alteracoes` por troca de data). No DAR, na tabela de contentores (✎), nos equipamentos móveis e no formulário do item, nº da lingada e vencimentos só se editam com **administrador**; a correção do administrador no contentor fica no log (`tipo:'correcao'`). Os demais usam a janela da lingada.
- **Janela da lingada** (`renderLingBox`, estado `lingBox`; aberta pelo alerta de vencimento de contentor/lingada na Visão geral, pelo nº da lingada na tabela “Contentores & tanques” e pelo botão 🔖 nos equipamentos móveis): **Certificar a bordo** (data da certificação, novo vencimento da lingada, opcionalmente o do contentor, nº do certificado; `lingCertificar`), **Embarcar outra lingada** (novo nº e vencimento, motivo; `lingTrocar`) e **Desembarcar** (`lingDesembarcar`: marca os itens do contentor no manifesto e abre a aba Desembarque). Tudo grava em `db.contLog[]` ({rigId,alvo,kind,tipo:'certificacao'|'troca_lingada'|'correcao',em,por,dataCert,certNo,obs,antes,depois}) + log de atividade; a aba Equipamentos mostra o card “Certificações e trocas de lingada”.
- **Barco**: novo tipo em `CONT_TIPOS` (`contEhBarco`). Na montagem do envio não pede nº/certificação/lingada (“Embarcação / nº da viagem”) e só aceita cimento e químicos. Na conferência o contentor Barco não tem local: cada item é distribuído em **silos** (`siloAloc`, soma precisa fechar com o recebido; dá para dividir em vários silos); `receberEnvio` soma no volume do silo (`rigBordo[rig].silos[].vol`, conversão para ft³ por `siloFator`: ft³/sk = 1, lb ÷ 94, kg ÷ 42,64, t), preenche `tipo`/`bat` do silo se vazio e **não** cria item de DAR.
- **Logística / Sonda**: cartão do envio mostra ✓/✕ por contentor, “Recebimento parcial” e a recusa com motivo; “Com divergência” inclui recusa parcial; rastro (`renderEnvView`) lista cada conferência (`recebimentos`) e o status de cada contentor; “Corrigir e reenviar” limpa o `rec` dos contentores copiados. Na sonda › Recebimento: “Recebimento parcial: n recebido(s) · m recusado(s) — faltam k”.
- **Robustez (patch_eng32.py)**: o arraste das pills do Gantt liga os ouvintes `pointermove/up` no próprio clique (`planDragLigar`), não mais num efeito após a renderização (com o app maior, o primeiro movimento chegava antes e o arraste se perdia).
- **Tradução (patch_eng33.py + `i18n100_dados.py` → `i18n_novos100.json` / `i18n_regras100.json`)**: ~460 textos das v90–v100 em EN/ES, 131 regras para frases com números/nomes e uma regra genérica final (`i18nJunta`) que traduz frases compostas parte por parte (" · " e " — "), deixando dados (nomes, SO, datas) intactos. Auditoria dos dicionários: EN e ES com as mesmas chaves. **Pendente**: terminar a varredura `i18n100_crawl.js <arquivo> en|es` (lista o que ficou em PT por tela) e traduzir o restante; nomes de pessoas, descrições SAP e modelos de e-mail ficam em PT de propósito. Atalho de build completo: `./build.sh patch_eng12 patch_eng12b patch_eng13 … patch_eng33` (pasta `wk102/`).
- Ambiente: depois de um reinício o container compila o app no navegador em ~3 min; os testes e a varredura usam `ready` com 420 s.
- Limitação conhecida: o desembarque da lingada reaproveita o manifesto de desembarque existente (não há “solicitar nova lingada à logística”; “Embarcar outra lingada” registra a troca já feita a bordo).

## 4-14. Mudança anterior: v99 (pílulas de Operações clicáveis, aba Operações dentro da sonda, janela de resumo da operação no padrão do planejamento)

Pipeline: `patch_eng30.py`, depois do `patch_eng29.py`. Atalho completo (parte do `EARL_HAL_CMT_88.html`; precisa de `seed97.json`, `i18n_*.json`, `hugo/` e `hugo35/` ao lado): `./build.sh patch_eng12 patch_eng12b patch_eng13 patch_eng14 patch_eng15 patch_eng16 patch_eng17 patch_eng18 patch_eng19 patch_eng20 patch_eng21 patch_eng22 patch_eng23 patch_eng24 patch_eng25 patch_eng26 patch_eng27 patch_eng28 patch_eng29 patch_eng30`. Teste: `e2e14.js` (porta 8159); regressão completa da v97–v99: `e2e11`, `e2e12`, `e2e10`, `e2e8`, `e2e7`, `e2e9`, `e2e13`, `e2e14`, sempre em sequência (nunca em paralelo com rebuild do arquivo testado). Traduções (EN/ES) dos textos novos das v97–v99 ainda não feitas. Observação de testes: a mobilização esconde pessoas com `inativo` (vindas das planilhas), então contagens de pessoas nos testes devem excluí-las; a lista geral de Operações só traz operações já aprovadas (MOB/REL/TAKEN), as só planejadas ficam em "Em planejamento na engenharia" na aba da sonda.

- **`renderOpsLista(rg)`** (substitui o corpo de `renderOpsTodas`, que agora só chama `renderOpsLista(null)`): a mesma lista (filtros `fBarra`/`fAplica`, pílulas de etapa, linhas `.ops-lc-r`) serve para "Todas as operações" e, com `rg` (a sonda), para a aba **Operações** da página da sonda (chave de filtro `sdops`, estado `sdOpsEtapa`; padrão `ord:'asc'`). Com `rg` a base é `plannedJobs` da sonda nos status MOB/REL/TAKEN (igual à lista geral, sem recorte por região) e o filtro por sonda some. Helpers novos: `opEt(j)` (etapa), `opEtapas(j,ho,mob,et)` (passos do processo, só os que existem), `irOpDaSonda(j)`.
- **Linha clicável**: na lista geral a linha (`.ops-lc-clk`, `role=button`, Enter/Espaço) chama `irOpDaSonda(j)` → `abrirSonda(j.rigId,'serv')` + `setMainTab('rig')`, zera os filtros `sdops` e destaca a operação (`sdOpFoco`, classe `lg-foco`, rola até `#op-r-<id>` por ~5 s). Os botões da linha (☰ Log, Abrir, Assumir, Handover) usam `stopPropagation` e continuam como antes. Dentro da sonda a linha abre a própria operação (`openSummary(mob)`, ou o processo completo `setProcView(ho.id)`, ou o log, conforme a etapa).
- **Aba da sonda**: a chave continua `serv` (alias `ops:'serv'`, `abrirSonda(...,'serv')`), o rótulo virou **Operações**. Abaixo da lista ficam dois cards só quando há conteúdo: "Em planejamento na engenharia" (planejadas ainda sem handover aprovado) e "Outros serviços realizados nesta sonda" (mobilizações sem pedido da engenharia). O atalho da Visão geral agora diz "todas as operações →".
- **Janela de resumo** (`renderSummaryModal`, aberta por "Abrir"/linha em Execução em campo, pelo processo completo e pela aba da sonda): refeita no padrão das janelas de planejamento (`.modal.eng-modal.ho-modal.proc-modal.sm-modal`, 1080 px, cabeçalho `.eng-mh`, corpo rolável `.eng-mb`, seções numeradas `.eng-sec`, linhas `.rev-row`, `.ho-chips`, `.db-table`, rodapé fixo `.eng-mf`). Seções: Mobilização (identificação, etapas do processo, atalhos: página da sonda, pedido da engenharia, **processo completo**, ver na análise, DAR de origem, log) · Químicas (pedido da engenharia × mobilizado × lotes, e consumido/retorno do HI) · Recursos no trabalho (pessoas e equipamentos, mobilização e HI) · HI (+ HI assinado) · Job-log / KPI · Checklists e documentos da operação · Documentos e envio (.json compilado, SharePoint, e-mail do FARPACK) · Conclusão (validação manual do admin) · Histórico (log do pedido + ações da operação numa linha do tempo só) · Gestão (edição compartilhada, editar mobilização, devolver, cancelar, excluir). Rodapé: Gerar HI · Baixar documentos · Job-log / KPI · Subir HI assinado · Editar HI · Fechar. Nenhuma função foi removida; só mudou de lugar.
- CSS novo no fim do `<style>` (`.ops-lc-clk`, `.ops-rig`, `.sm-*`).

## 4-13. Mudança anterior: v98 (Recebimento → Logística, demanda adicional com seleção múltipla, programar → montagem do envio, RT obrigatória, envios parciais)

Pipeline: `patch_eng29.py`, depois do `patch_eng28.py` (a `build.sh` precisa também de `seed97.json`, `i18n_*.json`, `hugo/` e `hugo35/` na mesma pasta — use a pasta `wk98/` para construir sem mexer no `earl_work.html` enquanto há teste rodando). Teste: `e2e13.js` (porta 8157). Traduções da v98 ainda não feitas.

- **Sonda › Recebimento → Logística**: `irLogistica(go)` leva ao card certo — pedido (aba Pedidos, Programados/A programar, `#lg-ho-<id>`), envio (aba Envios, `#lg-env-<id>`, desarquivando o filtro se preciso) ou Equipamentos. Cada movimentação de `matMovsDe` carrega `go`. Botões: "Ir para a Logística →" em "Aguardando envio", "Ver na Logística →" em "Em trânsito", na janela dos itens (`renderMatBox`) e na conferência do recebimento. O card de destino pisca por ~5 s (`lgFoco`, classe `lg-foco`).
- **Demanda adicional**: químicas, casing, equipamentos e pessoal usam o mesmo `ResPicker` da criação da operação (lista suspensa com busca e marcação de vários de uma vez; novo prop `qtyLabel`). Pessoal ganhou, abaixo do seletor, as datas de embarque/desembarque por função. O estado (`adicDraft.quim/cas/eqp/pes`) e `criarAdic` não mudaram de formato.
- **Logística › "Revisar e programar →"**: programa o pedido como veio (`programarHo` → `marcarParte(...'programado')`) e abre direto a montagem do envio (`abrirMontagem`: "A embarcar" à esquerda × contentores à direita, com o pedido em foco — banner e itens destacados primeiro). Só abre a janela de revisão quando os lotes não somam o volume (`lotesFora`); depois de programar nessa janela também vai à montagem. No cartão "Programados" há **Ajustar volumes e lotes** (reabre a revisão, sem redirecionar) e **Montar envio →**.
- **RT obrigatória**: a montagem só envia com RT (`falta`, campo com asterisco, guarda em `salvarEnvio(true)`); o rascunho continua sem RT. O envio de **equipamentos** programado pelo app Equipamentos (sai direto "em trânsito") também exige RT (`parteRev.rt`).
- **Envios parciais**: já era possível (itens fora do contentor ficam em "A embarcar" para outro envio, com data e RT próprias). Agora `hoAtend(h)` deriva o atendimento do pedido: `aguardando` · `parcial` (saiu algo e falta) · `transito` (tudo saiu, falta a sonda receber) · `completo`. Na Logística o cartão em "Programados" mostra "Atendida parcialmente · n envio(s) feito(s) · faltam k itens", com os envios (RT/situação) clicáveis. Na sonda: o envio em trânsito avisa "Atendimento parcial: faltam k item(ns) — aguardando outro envio" (`envParcial`), o card de materiais vira "Aguardando outro envio" e a Visão geral ganha o aviso "Pedido atendido parcialmente". A parte de logística só fecha como `atendido` quando tudo foi enviado **e** recebido (`fecharPartesRecebidas`).

## 4-12. Mudança anterior: v97 (planilhas no banco, filtro por tipo de contrato, etapas numa linha, pílulas e cards de Sondas)

Pipeline: `build97_seed.js` lê as planilhas (pasta `xl97/`, descompactada do zip enviado) e grava `seed97.json`; `patch_eng27.py` embute esse JSON como `PLAN97` e `patch_eng28.py` faz as telas de Sondas. Atalho: `./build.sh patch_eng12 patch_eng12b patch_eng13 patch_eng14 patch_eng15 patch_eng16 patch_eng17 patch_eng18 patch_eng19 patch_eng20 patch_eng21 patch_eng22 patch_eng23 patch_eng24 patch_eng25 patch_eng26 patch_eng27 patch_eng28`. Testes: `e2e11.js` (planilhas, operações, equipamentos, Ajustes), `e2e12.js` (pílulas e cards de Sondas) e `rodar_tudo.sh` (roda tudo em sequência; **não rode dois testes ao mesmo tempo**: cada página compila o Babel e estoura o tempo). Traduções da v97 ainda não feitas.

### Atualização do banco pelas planilhas (`plan97Aplicar(d)`, uma vez, flag `d.plan97V1`)
Mescla por chave e **nunca apaga** o que não consta nas planilhas. Roda dentro de `migrateDB` (depois das outras migrações) e grava o resumo em `d.plan97V1.resumo`, mostrado como cartão "Banco atualizado pelas planilhas" em Ajustes (botão "Entendi" grava `visto`).
- **Pessoas** (`Pessoal CMTG.xlsm` — abas Sheet2/HC; as outras duas cópias são iguais): chave = nº pessoal (SAP) ou nome sem acento. Atualiza HAL ID, nome (só se diferir de verdade), `cargo` (job do RH) e campos novos `statusRh`, `inativo`, `unidade`, `cargoRh`, `atividade`, `supervisorId/Nome`. `base`/`regiao` e `subtypeId` só são preenchidos se estavam vazios ou "Outros" (a função operacional que o usuário definiu não é sobrescrita; as divergências viram contagem no resumo). **Inativos** (`inativo:true`, 5 no RH) saem das escolhas de equipe, embarque, escala, responsável etc. (`pessoaAtiva(p)`), mas ficam no cadastro (etiqueta "inativo") e no histórico. Não foram importados datas de admissão nem centro de custo.
- **Equipamentos do Nordeste** (`Equipment NNE 1.xlsx`, aba "Listagem de equipamentos"): linhas SUPERIOR casam por SAP (com desempate por modelo/capacidade; `ref97` evita duplicar em nova execução); as que faltam entram (silos e compressores das plantas Catu/Mossoró, skids, prancha — subtipo novo `et_pr`, cabeças "Importada"; as linhas "Importada" têm colunas deslocadas e são reconhecidas pelo conteúdo). Subtipo vem da coluna "Tipo:" (`Planta`→`et_pl`, etc.). Os campos extras vão para `db.equipmentMeta[id]`: `assetNum, marca, modelo, placa, chassi, yearMade, functionalLocation, crlv, tacografo, fixedLocationBase, fixedLocation, notes`. As linhas HIERARQUIA (motores, bombas, computadores…) **não viram equipamento**: ficam em `equipmentMeta[pai].componentes` e aparecem na aba Hierarquia (rótulo conta os componentes). Pendências da contagem de ativos viram nota + `pendAtivo` (aviso no Overview); a lista inteira fica em `db.pendAtivos`. Os campos novos aparecem no Overview do equipamento (inline, salvam ao sair do campo).
- **Químicas**: `chemMeta[sap]` ganha `familia, familiaUn, fator, cogs, descSap, unSap, convSap` (116 materiais SAP de `Químicos_COMPLETO` + `Tabela de Conversões`, aba BANCO DE DADOS) e, vindo de `Químicos_Cadastro`, `leadDays, estoqueMin, fornInterno, fabInterno, backup, famCad` (lead time e flags propagam para os SAP da mesma família; estoque mínimo só no SAP da família). Materiais que não estão em `CHEMICALS` entram como químicas "custom" (aparecem nos seletores). **Sugestão de compra**: `leadDays` e `estoqueMin` do cadastro, quando > 0, passam a valer no lugar do padrão por classificação/3 meses. Ajustes → Químicas ganhou colunas (família, lead time e estoque mínimo editáveis, flags) e o cartão **LBP** (`db.lbp` = conversões base→produto; `db.lbpDil` = tabelas de diluição aditivo líquido × água × aditivo seco).
- **Contratos** (price lists): 9 contratos **drilling contractor** novos (Carolina, DS-04, DS-17, Deepwater Aquila, ODN-I, Takatsugu J, Tidal Action, West Jupiter, West Tellus; `kind:'drilling'`, base Macaé, cliente criado/ligado por `ensureClientIn`). BP e P&A já estavam iguais às price lists (mescla por `ref`). **`Price List BDII.xlsx` e `Price List Drilling Contracts.xlsm` estão protegidos por senha e não puderam ser lidos** — pedir cópias sem senha.
- **Locais de bordo** (`db.locaisDar`, 28 com movimentação e tipo de material) e **tipos de contentor** (`db.contTipos`): `rigLocaisOf(db)` e `contTiposOf(db)` somam os da planilha aos fixos `RIG_LOCAIS`/`CONT_TIPOS` (datalists e seletores do DAR e dos envios).
- Já estavam no sistema e não mudaram: sondas (41, idênticas), casing equipment, spare parts, cimento, Commander e equipamentos móveis. Ignorados: abas Sheet3/Sheet4 do `Equipment NNE` (quadro de headcount), aba "Químicos - OLD", `Tabela de Conversões`/Sheet1 (relatório de estoque por SO), a linha FLUORESCEINA (sem SAP).

### Operações (Execution → "Todas as operações")
- **Tipo de contrato**: select novo na barra de filtros (`tct`, com contagem por tipo; `ctKindDe(contratoId, label)` resolve o `kind` do contrato); a lista "Execução em campo" ganhou o mesmo filtro no painel de filtros.
- **Etapas na linha da operação** (`.ops-lc-steps`): uma única linha (`nowrap`, setas `›` entre as etapas, rolagem horizontal abaixo de 1100 px). Etapas que não se aplicam (logística/pessoal/equipamentos sem fluxo — ex.: onshore do Nordeste) **não aparecem**; vai direto de Coordenação a Campo. "Campo" ainda não iniciado fica tracejado (`st-fut`), não riscado.
- Menu: **Operações antes de Sondas** em Execution.

### Sondas
- **Pílulas do topo são filtros** (`sdKpiF`): pessoas a bordo hoje, pendências, contentores, cimento, envios a receber e alertas de equipamentos mostram só as sondas que compõem o número (ativas ou inativas), com uma faixa "n sondas · total X" e, em cada cartão, a contribuição da sonda. Clicar de novo, "✕ Limpar filtro", trocar de aba Ativas/Inativas ou clicar em "Sondas ativas" limpa.
- **Visão geral da sonda**, nova ordem: dados da sonda · dados do poço · situação operacional · alertas de equipamentos · [equipe a bordo | próximas movimentações] · [silos de cimento | produtos químicos] · programação da engenharia (largura total).

## 4-11. Mudança anterior: v96 (Sondas em Execution, amostra para o laboratório, app Laboratório)

Pipeline: `patch_eng26.py`, depois do `patch_eng25.py`. Atalho: `./build.sh patch_eng12 patch_eng12b patch_eng13 patch_eng14 patch_eng15 patch_eng16 patch_eng17 patch_eng18 patch_eng19 patch_eng20 patch_eng21 patch_eng22 patch_eng23 patch_eng24 patch_eng25 patch_eng26`. Teste: `e2e10.js` (porta 8143, imagens em `shots96/`). Traduções da v96 ainda não feitas.

### Menu
- O app **Sondas** passou de Alignment para **Execution** (`GRUPO_EARL.rig='exe'`). O novo tile **Laboratório** está em **Lifecycle** (`lab`; não aparece no hub Brasil consolidado; selo = amostras em trânsito). O selo de Logística também soma as amostras a aceitar.

### Fluxo da amostra para o laboratório (substitui o fluxo da v95)
`db.solicDesemb[] = {id,rigId,sonda,lab:'Catu'|'Macaé',itens:[{darId,sap,name,lot,qty,unit,qtyDar,unitDar,fator,qtyConf}],obs,status,fotos:[{id,name,dataUrl}],rt,logObs,labItens:[{idx,qty,lot,ifacts}],labDiv[],hist:[{at,by,acao,det,st}]}` e estados `solicitada → na_logistica → em_transito → recebida` (ou `cancelada`). Cada etapa grava um evento em `hist` (linha do tempo) e uma entrada no log (`kind:'Amostra'`). A migração `amoV96` converte registros da v95 (`rt_emitido→solicitada`, `desembarcada→em_transito`).
1. **Engenheiro** (botão "Solicitar desembarque de amostra" no inventário, no card de químicas da visão geral e na aba Desembarque): escolhe o **laboratório (Catu/Macaé)**, as químicas, os lotes e a quantidade. **Líquido (gal, bbl, L, m³) é pedido em litros; sólido (lb, ton, kg, sk de cimento) em quilos.** Conversão em `amoUn(unit,name)` (módulo, perto de `KG_PER_SK`); para saco/unidade sem peso conhecido o formulário pede os **kg por unidade**. O limite é o que há a bordo, convertido. Nada baixa do inventário nesta etapa.
2. **Supervisor** (aba **Desembarque** da sonda; pílulas também na **Visão geral** como alerta `.amo-aviso`, selo na aba e aviso no Inventário): `renderAmoSup` — marca cada química que desceu, ajusta a quantidade se foi diferente, **anexa foto obrigatória** (reduzida por `imgReduzir`, máx. 1024 px JPEG, até 4) e confirma. Aí **baixa o DAR** (`darItems` + `darMoves kind:'desembarque'`, na unidade do DAR) e o pedido vai para a logística. Também pode cancelar o pedido (antes da baixa).
3. **Logística** (Retornos → bloco "Amostras para o laboratório"; selo no tile e na aba): `renderAmoLog` — vê a foto, **aceita e despacha** informando **RT ou, sem RT, ao menos uma observação** → `em_transito`.
4. **Laboratório** (novo app `renderLab`, `mainTab==='lab'`, abas **Laboratório Catu / Laboratório Macaé**, padrão pelo hub; sub-abas **A receber** e **Histórico**): cartões das amostras em trânsito do respectivo laboratório; clicar abre o **processo completo** (`renderAmoView`: tabela solicitado → desceu → recebido, RT/observação, fotos com ampliação, linha do tempo). **Receber amostra** (`renderAmoLab`): por química, marca "confere", confirma **quantidade** e **lote** e informa o **ID IFACTS** (obrigatório e único na amostra). Diferenças de quantidade/lote viram divergência (`labDiv`, destaque no processo e no histórico). O **Histórico** lista cada química com lote conferido, quantidade, ID IFACTS, RT e quem recebeu, com busca e **⬇ Excel**.
- O **Excel/PDF da foto da sonda** (aba "Amostras para o laboratório") traz laboratório, situação na data, quantidades pedida/confirmada/recebida, RT, observação e IFACTS; o estado na data vem do `hist`.
- O snapshot de reversão do log tira as fotos (`dataUrl` vazio) para não estourar o localStorage.
- Pontos de atenção: as fotos moram no banco (sincroniza como o resto); papéis ainda não existem (qualquer usuário no app executa cada etapa); o fluxo geral de "Desembarque" (manifesto para a base) não mudou.

## 4-10. Mudança anterior: v95 (foto da sonda, processo completo, demanda adicional, amostras) — o fluxo de amostra descrito aqui foi substituído pela v96

Pipeline: `patch_eng24.py` (A) e `patch_eng25.py` (B), depois do `patch_eng23.py`. Atalho: `./build.sh patch_eng12 patch_eng12b patch_eng13 patch_eng14 patch_eng15 patch_eng16 patch_eng17 patch_eng18 patch_eng19 patch_eng20 patch_eng21 patch_eng22 patch_eng23 patch_eng24 patch_eng25`. Teste: `e2e9.js` (demora ~15 min, cada recarga compila o Babel). Traduções da v95 ainda não feitas.

### Foto da sonda (Excel + PDF)
- Botão **⬇ Exportar foto** na página de cada sonda (qualquer hub). Gera um Excel com 18 abas (Resumo, dados da sonda, poço, situação operacional, silos, pendências, inventário a bordo, químicas por SAP e lote, equipamentos, contentores, pessoal, envios, itens dos envios, desembarques, solicitações de amostra, serviços, handovers e adicionais, log) e um PDF consolidado com as mesmas seções. Código: `fotoSonda`, `fotoXlsx`, `fotoPdf` (módulo, antes de `function App()`).
- **Data passada** (`podeRetro = hubLocation==='brasil' && adminUnlocked`): só no hub Brasil e para a liderança. Ordem de fontes: (1) a **foto automática** do dia (IndexedDB `earl_fotos_v1`, chave `rigId|dia`) — o app grava uma foto por sonda sempre que o conteúdo muda (debounce de 6 s, com hash em `localStorage earl_fotos_sig_v1`); (2) se não houver foto daquela época, **reconstitui** pelos registros datados (embarques, envios, recebimentos, desembarques, amostras, movimentações do inventário `darMoves`, imagem anterior do log para poço e situação). O arquivo informa a fonte e o que é aproximado.
- Limites a lembrar: o log guarda a imagem anterior só das últimas 60 alterações (`SNAP_MAX`), por isso a reconstituição de poço e situação é limitada; lotes só são reconstituídos nos itens sem movimento depois da data; o cadastro da sonda não tem histórico. As fotos automáticas ficam no navegador de quem usa o app (como o resto do banco local) e o histórico automático só começa na data em que a v95 for publicada. Cada exportação entra no log (kind "Exportação").

### Coordenação
- Todo cartão que não está pendente abre o **processo completo** (`renderProcView`, estado `procView`): pedido da engenharia (pedido × aprovado, lotes), coordenação (comentário, alterações, histórico), áreas, envios (clicam para o rastro), operação (**Abrir a operação** ou **Abrir na Engenharia**, log e a página da sonda), demandas adicionais e a linha do tempo. A visão também abre pelas Engenharia (chips das demandas adicionais).

### Demanda adicional
- Na janela da operação planejada, quando ela é **offshore** e está em coordenação, mobilização, liberada ou assumida (não finalizada): **＋ Demanda adicional** (`renderAdicForm` / `criarAdic`). Pede motivo e itens: químicas e casing do cadastro (`MatSelect`), equipamentos por subtipo, pessoal por função e datas.
- Cria um handover novo `{adicional:true, baseId, ordem, motivo, status:'pendente'}` com o mesmo fluxo do inicial (Coordenação → Logística/Pessoal/Equipamentos → envios → sonda). **A etapa da operação não muda**: `aprovar`, `fecharSeProntas` e `devolver` têm tratamento para `h.adicional`. Recusar encerra só a demanda (`encerrada:true`). `handoverDoJob` e `puxarDeVolta` ignoram os adicionais (puxar de volta cancela os pendentes). Tudo vai para o log da operação ("Demanda adicional #n …"). Cartões e revisões mostram a etiqueta e o motivo.

### Sondas: químicas por SAP e lote
- Visão geral (card Produtos químicos), Inventário a bordo (novo card "Químicas a bordo — por SAP e lote", com validade) e "Saldo e operações em andamento" mostram **SAP, total e cada lote com a quantidade** (`quimSap`).

### Solicitação de desembarque de amostra
- Botão **Solicitar desembarque de amostra** no inventário (e no card de químicas): janela para escolher química e lote e a quantidade da amostra (até o que há a bordo). Grava `db.solicDesemb[]` (`solicitada` → `rt_emitido` → `desembarcada` ou `cancelada`).
- **Logística → Retornos** (com selo na aba): bloco "Solicitações de desembarque de amostra"; **Tratar → informar RT** (RT obrigatório, destino, observação) ou cancelar.
- Na aba **Desembarque** da sonda aparece a solicitação com o RT: **Confirmar desembarque** baixa o lote do inventário (`darMoves` com `lot`), cria o retorno (`desembarques[]`, `amostra:true`) e a solicitação vira `desembarcada`. O retorno segue como os demais (recebido na base).

## 4-9. Mudança anterior: v94 (materiais do cadastro, vencimentos, rastro dos envios, filtros e escala)

Pipeline: `patch_eng21.py` (A), `patch_eng22.py` (B) e `patch_eng23.py` (C), depois do `patch_eng20.py`. Atalho: `./build.sh patch_eng12 patch_eng12b patch_eng13 patch_eng14 patch_eng15 patch_eng16 patch_eng17 patch_eng18 patch_eng19 patch_eng20 patch_eng21 patch_eng22 patch_eng23`. Testes: `e2e8.js` (tudo o que é da v94), `e2e7.js` (fluxo completo) e `e2e6.js` (SITOP). Traduções da v94 ainda não feitas.

### Materiais sempre ligados ao banco de dados
- Componente `MatSelect` (módulo): lista pesquisável (▾ ou digitar), mostra **SAP — descrição — unidade**, e só aceita o que está no cadastro. A unidade vem do cadastro e fica somente leitura.
- Catálogos por categoria (`matCatalogo(cat)`): químicas (`chemCatalog` = CHEMICALS + `db.chemMeta`), casing (`db.casingEquip`), **spare parts** (`db.spareParts`, 75 itens do Hugo), **cimento** (`db.cimentos`, 5 itens do Hugo) e **consumíveis** (`db.consumiveis`, vazio — o usuário cadastra). A migração `matCatV1` cria as coleções.
- Ajustes ganhou as abas **Spare parts**, **Consumíveis** e **Cimento** (`renderDBCatalogo`; SAP e descrição não podem repetir).
- Usam o `MatSelect`: "+ item avulso" da Logística (categoria padrão: Química), formulário do DAR (todas as categorias, exceto equipamento), operação planejada e inventário do app Químicas, e transferência entre bases. Os assistentes de mobilização e do HI passaram a listar `chemCatalog`.

### Logística: arrastar itens
- A causa do bug era a quantidade gravada como `''` após o primeiro arrastar, lida depois como zero (`colocar`). Corrigido.
- Agora dá para arrastar nos dois sentidos: da lista "A embarcar" para o contentor, do contentor de volta para a lista (ou para outro contentor), e o ✕ continua valendo.

### Vencimentos (regra única)
- `certStatus` (módulo): vencida ou menos de **30 dias** → vermelho; menos de **60 dias** → laranja. Mensagens: "Vence em N dias — menos de 60/30 dias" e "Vencido há N dias". Componentes `VencTag` e `VencAviso`.
- Aparecem na montagem do envio (cabeçalho do contentor e aviso ao digitar a data), no cartão do envio, no recebimento (bloco "Atenção aos vencimentos"), no rastro do envio, no DAR (formulário e tabela), na aba Equipamentos da sonda, nos alertas da visão geral e em "Equipamentos → Nas sondas".
- Atenção: a regra de 90 dias para lingada e contentor do Hugo foi substituída por esta regra única (60 / 30).

### Logística: rastro dos envios
- Todo cartão de envio é clicável e abre o **rastro** (`renderEnvView`): linha do tempo (criado, enviado, recebido ou recusado, com quem e quando), divergências (enviado × recebido, com o comentário), vencimentos e a tabela por contentor.
- Envio recebido com divergência: o cartão fica marcado, a aba "Envios para sondas" ganha selo e aparece uma faixa "N envio(s) recebido(s) com divergência". Ao abrir o rastro, a divergência vira "vista" (`divVisto`).

### Filtros, ordem, períodos e arquivo (`fBarra` / `fAplica`)
- Em **Logística** (Pedidos e Envios), **Coordenação**, **Pessoal**, **Equipamentos** e **Operações**: busca (SO, WBS, sonda, poço, cliente, RT, material), períodos **Tudo | 30 | 60 | 90 dias | Período** (de/até), ordem **mais recentes ou mais antigos primeiro**, filtro por sonda e **🗄 Arquivados**. Em Operações não há arquivo.
- Envios: pills de situação (Aguardando envio, Em trânsito, Recebidos, Com divergência, Recusados). Coordenação › Aprovadas: Todas, Em andamento, Atendidas.
- Arquivar: `envio.arquivado`, ou `handover.arq[app]` (um por app: coord, ped, pes, eqp). Itens arquivados saem das listas e dos contadores, mas continuam em "Arquivados", e dá para desarquivar.

### Escala e região
- Na Escala, o painel **Operações do dia** (acima do calendário) é um alvo direto: arraste pessoas do quadro "Quem está onde", escolha no seletor ou use as "Programadas em Pessoal" (equipe pedida no handover). Ele cria ou atualiza a frente vinculada à operação (`pjId`). Ao assumir a operação, o supervisor continua recebendo a sugestão "Equipe já escalada", que já existia.
- A escala mostra só as pessoas da região do hub, com o botão **+ Incluir outra região**.
- Na mobilização (pessoas e equipamentos), as listas vêm com a região do hub (Nordeste ou Sudeste) e as pills **Nordeste | Sudeste | Todas**, com contagem. Itens já selecionados nunca somem.

## 4-8. Mudança anterior: v93 (faixa vermelha de lado a lado)

`patch_eng20.py` (depois do `patch_eng19.py`): a barra superior vermelha (`.hdr`) voltou a ser uma **faixa de largura total**, sem margem e sem cantos arredondados, no desktop e no celular. A barra branca de navegação logo abaixo continua como cápsula.

## 4-7. Mudança anterior: v92 (Sondas, recebimento com conferência, revisão visual)

Pipeline: `patch_eng19.py` roda depois do `patch_eng18.py`. Atalho: `./build.sh patch_eng12 patch_eng12b patch_eng13 patch_eng14 patch_eng15 patch_eng16 patch_eng17 patch_eng18 patch_eng19`. Testes: `e2e7.js` (fluxo completo da v89 adaptado + checagens da v92), `e2e6.js` (SITOP / v91) e `audit92.js` (contraste, fontes e janelas translúcidas em 19 telas). Traduções da v92 ainda não feitas.

### Sondas
- Página inicial: abas **Ativas | Inativas** (substituem o "mostrar inativas"). No **Nordeste** (`sdEscopo==='nne'`) há também **Todos os tipos | Perfuração | Workover** (`sdTipo`, pelo `rig.type`). Os cartões mostram o tipo.
- Página da sonda: primeira linha com **três quadros simétricos** (`.sd-top3`): Dados da sonda, Dados do poço e Situação operacional. As alturas são iguais; o conteúdo longo rola dentro do quadro (`.sd-top-body`, até 430px). A situação operacional agora é editada numa **janela** (`renderSitForm`). As demais linhas também esticam para a mesma altura.

### Engenharia
- A contingência por linha e a contingência da operação viraram **checkbox** (`.rp-cont-ck`). Saíram o pill "Firme/Contingência" e o "Não / Sim — contingência".
- Arrastar ou redimensionar no Gantt não mostra mais o aviso verde no topo (o aviso de operação travada continua).

### Handover — lotes
- `lotesFora(lista)`: se houver lotes informados, a soma tem de ser **igual** ao volume solicitado.
- Isso trava o "✓ Concluído" do handover (entra em `hoPendencias`) e o "✓ Programar" da revisão da logística, com aviso em vermelho.

### Equipamentos (pós-aprovação) → sonda
- "Programar envio" (app Equipamentos): uma lista **SAP# — descrição** por unidade solicitada, vinda de `db.equipment` filtrado pelo subtipo (a região primeiro). É obrigatória. Ao programar, nasce um envio `tipoEnvio:'equipamentos'` já **em trânsito** (`status:'enviado'`); os itens levam `origem` `hoId|e|id`, então saem do pool da logística.
- Visão geral da sonda, em Próximas movimentações → Materiais:
  - **"Materiais aguardando envio"** e **"Equipamentos aguardando envio"** são clicáveis e abrem uma caixa com os itens (`matBox` / `renderMatBox`);
  - **"… em trânsito"** leva à aba **Recebimento**.
- Aba Recebimento: "Em trânsito — aguardando o recebimento" (cartões que abrem a **conferência**, `recBox` / `renderRecBox`), "Aguardando envio" e o histórico, com a coluna Conferência.
- Na conferência, cada item é marcado ✓ Conferido ou **Divergência**. Com divergência, é preciso informar a quantidade recebida de fato e um **comentário obrigatório**. O envio guarda `divergencias[]`, e o inventário recebe a quantidade real com o comentário nas observações. Materiais vão para o Inventário a bordo; equipamentos (com `fleetId`) aparecem na aba Equipamentos.
- `fecharPartesRecebidas` fecha cada parte separadamente: a logística quando chegam os materiais, e os equipamentos quando chegam os equipamentos.

### Revisão visual
- **Fontes:** `--fm` (era monoespaçada) passou a usar a fonte do app (Univers) com algarismos tabulares. Os `fontFamily:'monospace'` inline e o Calibri de um campo de texto saíram. Os e-mails gerados continuam em Segoe UI/Calibri.
- **Janelas:** os modais ficaram opacos (fundo branco, sem `backdrop-filter`). O fundo atrás das janelas escurece mais e desfoca menos.
- **Contraste:** `--ink-3` passou a `#4D545A` e `--ink-4` a `#5F676E`, além de verde, vermelho e rótulos pequenos mais escuros. A auditoria passou de 178 achados para casos no limite, medidos contra o pior caso do gradiente.

## 4-6. Mudança anterior: v91 (DAR do Hugo na página da sonda: SITOP, pessoal e equipamentos)

Pipeline: `patch_eng18.py` roda depois do `patch_eng17.py`. Atalho: `./build.sh patch_eng12 patch_eng12b patch_eng13 patch_eng14 patch_eng15 patch_eng16 patch_eng17 patch_eng18`. Teste: `e2e6.js` (gera `sitop_teste.html` e `sitop_teste.pdf`). Traduções da v91 ainda **não** foram feitas (pedido do usuário: "não foque em traduções").

Tudo veio do card SONDAS do app Operações do Hugo (`hub_completo (35).html`, app DAR). Foi copiada a funcionalidade, não o layout.

### Visão geral da sonda (ordem pedida)
1. Dados da sonda.
2. Dados do poço — botões **⬆ Importar SITOP** e **✎ Editar**. O Editar abre uma **janela** (`pocoDraft` / `renderPocoForm`) com os campos do Hugo, do Poço até a Próxima intervenção. Não vai mais para a Passagem de serviço.
3. Situação operacional — Resumo, Situação atual e Próximas operações × MP (operação principal) e MA (operação paralela). Fica em `rigBordo.relatorio.{resumoMP,resumoMA,atualMP,atualMA,proxMP,proxMA}` (mesmas chaves do Hugo). O Editar abre o formulário no próprio card.
4. Alertas de equipamentos (`eqAlertasDe`, igual ao `renderEquipAlertas` do Hugo). A preventiva avisa 60 dias antes; a lingada e a certificação de contentor, 90 dias antes. Também entram as manutenções pendentes da frota (equipamento ligado por `fleetId`).
5. Equipe a bordo — só os embarques confirmados.
6. Silos de cimento — em ft³, com a conversão em toneladas do Hugo (ft³ × 0,0283168 × 1,85).
7. Produtos químicos — químicos do DAR somados por SAP.
8. Próximas movimentações — **Pessoal** (regra do Hugo: quem está a bordo desce na data prevista, quem aguarda sobe na data marcada) e **Materiais** (envios a caminho ou em montagem, pedidos do handover aguardando a logística ou os equipamentos, retornos para a base).

Depois desses cards vem a Programação da engenharia. Os antigos cards "A bordo (DAR)" e "Certificações" saíram, porque os alertas cobrem as certificações.

### SITOP
- Funções no nível do módulo, antes de `function App()`: `sitopLer` (HTML via FileReader; PDF via pdf.js), `sitopBloco` (acha "Unidade: NOME"), `sitopPoco`, `sitopSituacao` e `sitopLista`. Os regex são os mesmos do Hugo.
- **Uma sonda:** botão no card Dados do poço (`importarSitopSonda`). Procura o `nomePetrobras` e, se não achar, o nome da sonda.
- **Todas as offshore:** botão "⬆ Importar SITOP" na página inicial das Sondas (`importarSitopTodas`, para as sondas ativas e offshore do recorte). Mostra quais foram atualizadas e quais não foram encontradas no arquivo.
- Só os campos não vazios do arquivo sobrescrevem os dados. Ficam gravados também `rigBordo.sitopEm` e `sitopArquivo`.
- A página inicial das Sondas ganhou os indicadores do hub do Hugo: pendências totais, contentores a bordo e cimento em estoque (ft³). Os cartões das sondas mostram poço e fase.

### Pessoal (regra do Hugo)
- `embStatus(e)`: o embarque novo nasce `confirmado:false` ("Aguardando embarque"). Na data de subida aparece **✓ Confirmar embarque**, e a pessoa passa a contar como a bordo. **↓ Desembarcar** grava `desReal` (com observação); o `down` continua sendo a descida prevista.
- Registros antigos, sem `confirmado`, seguem as datas.
- Valem para "+ embarque", "projetar próxima turma" e embarques vindos do handover.
- Aba Pessoas da sonda: Solicitações pendentes do handover, Embarque, Desembarque e Quem já trabalhou nesta sonda.
- Pessoal → A bordo ganhou a lista "Aguardando confirmação de embarque".
- As Escalas continuam pelas datas planejadas.

### Equipamentos (segmentos do Hugo)
- Aba Equipamentos da sonda: Contentores & tanques (agrupados pelo `cont` dos itens do DAR; editar certificação, nº e validade da lingada e local aplica a todos os itens do contentor), Cabeças de cimentação, Equipamentos móveis, Equipamentos fixos e Ferramentas.
- Cada segmento é editável na própria linha (＋ Adicionar, ✎). Fixos e ferramentas também podem ser excluídos.
- Esses equipamentos são itens do DAR (`cat:'equipamento'`), com `classe` (`cabeca` / `movel` / `fixo` / `ferramenta`) e os campos `ultimaPrev`, `vencPrev`, `proximaPrev`, `ling`, `vencLing`, `descSap`, `peso`, `dim` e `loc`. Sem `classe`, vale a classe da frota ou o nome.
- Novo **Equipamentos → Nas sondas** (`mainTab 'eqs'`, `renderEqSondas`): o consolidado de todas as sondas com status e filtro por categoria. No hub Brasil a barra de seções é `eqpBr` (Inventário | Nas sondas).

### Passagem de serviço
- Saíram o quadro do poço (agora na janela da visão geral) e os campos MP/MA, que estavam com o nome errado de "manutenção".
- A migração `sitOpV1` move o texto antigo `relatorio.mp`/`ma` para `atualMP`/`atualMA`.

## 4-5. Mudança anterior: v90 (menus mais limpos)

Pipeline: `patch_eng17.py` roda depois do `patch_eng16.py`.
- **"Painéis offshore" apagado** (tile e rota) — redundante.
- **Quadros de app só com o nome**, sem a descrição embaixo, nos menus do Nordeste, do Sudeste e do Brasil (classe `.app-tile-so-nome`; a descrição `desc` continua no código, mas não aparece). No celular os quadros ficam em duas colunas, com o ícone acima do nome.
- O subtítulo do grupo Alignment virou "Gestão da base — químicas e compras, sondas, equipamentos e ajustes".

## 4-4. Mudança anterior: v89 (Engenharia, handover, Gantt, navegação, Sondas e processos do Hugo)

Pipeline: depois do `patch_eng11.py` rodam `patch_eng12.py`, `patch_eng12b.py`, `patch_eng13.py`, `patch_eng14.py`, `patch_eng15.py`, `patch_eng16.py` (e, na v90, `patch_eng17.py`), nessa ordem. Atalho: `./build.sh patch_eng12 patch_eng12b patch_eng13 patch_eng14 patch_eng15 patch_eng16 patch_eng17` parte do `EARL_HAL_CMT_88.html` (que é a saída dos 11 primeiros). Traduções novas em `i18n_v89.py` → `i18n_novos89.json` / `i18n_regras89.json`.

### Engenharia
- **Contingência por linha** (`ResPicker` ganhou `onCont`): cada linha de PPU, química, casing, pessoal e equipamento pode ser marcada "Contingência" com a **chance (%)**. Campos `cont` e `chance` na própria linha (`chems[]`, `ppuNeeds[]`, …).
- **Vínculo da data:** os botões viraram **"Vincular data à operação anterior" / "Não vincular"** (`PJ_ANCORAS`, valores `chain`/`fixed` mantidos).
- **Bug do vínculo corrigido:** antes só havia sugestão quando as datas se sobrepunham (com folga, ou movendo para trás, a seguinte não andava). Agora `planChain(jobs, antes, depois, travada)` move as seguintes da mesma sonda **pela mesma diferença do fim** da anterior (a folga se mantém), para a frente e para trás, até a primeira "Não vincular" ou travada. Aplicado em `savePlanned` (janela e data da Lista) e no arraste do Gantt (`moverPlanejada`), com log "Data ajustada pelo vínculo…" em cada operação movida. A cascata antiga (`planCascade`) continua só como sugestão para as não vinculadas.
- **Gantt (todos os modos: por sonda, sonda contínua e por data):** arrastar a pill muda a data; puxar as pontas muda o início ou a duração (estado `planDrag`, eventos `pointer*`). Clique sem arrastar abre a operação; o rótulo da linha também abre. As pills têm `data-pj`. O Gantt de Operações (execução real, por horas) **não** é arrastável de propósito: são registros do campo.
- **Trava:** do envio do handover em diante (`coordenacao`, `mobilizacao`, `liberada`, `assumida`, `finalizada` → `pjTravadaEng`) a engenharia só consulta (janela, Gantt e data da Lista). Para mexer: **"↩ Puxar de volta"** (agora vale também depois da aprovação, enquanto nenhum supervisor assumiu; cancela o handover e as áreas param) ou a coordenação devolver.
- **Sales Order:** só números, exatamente 9 dígitos, em todo o app (`soLimpa` / `soValida`). **Nº VIDA:** `H` + 6 dígitos (`vidaLimpa` / `vidaValida`), **obrigatório para enviar o handover** de tudo que não é bombeio/acidificação (`faltaParaLiberar`, `hoPendencias`).

### Handover
- Linhas em contingência ficam separadas das firmes (chave `…:cont`). **Backup padrão por tipo de material** (`buQuim`, `buCas`; padrão `HO_BU_PADRAO = 100`): 100% no volume firme e **0% nas linhas em contingência**; tudo editável. **"✨ Aplicar sugestão"** e "Copiar previsto" separados por tipo (químicas, casing).
- **Lotes por aditivo** (`LotesEditor`, `lotesLimpos`, `lotesTxt`): várias linhas lote + quantidade por química; gravados em `quimicos[].lotes` (e `lote` com os códigos, para compatibilidade). A logística revê/edita os lotes; o coordenador vê.
- **Equipamentos na última página** (o bug): seção própria com tipo, previsto, frota e "Solicitado p/ envio" (`hd.eqp`); entra na confirmação e no `handovers[].equipamentos`.
- VIDA por operação incluída (a principal na identificação; as demais na lista de operações).
- Com a coordenação o handover abre só para consulta; só volta a editar se for devolvido.

### Coordenação
- Devolver sem comentário: o campo fica **contornado em vermelho Halliburton** (`.ipt-err-hal`) e recebe o foco. Com comentário: **janela de confirmação** antes de devolver (`askConfirm`, que agora fica por cima das janelas do lifecycle, `zIndex 400`).

### Supervisor (mobilização)
- `chemsFromPlan` desce **um lote por linha** (`req:true`); cada lote tem "conferir" e o passo de químicas só avança com todos conferidos (`lotesPendentes`). Mexer em volume ou lote desfaz a conferência.

### Navegação
- O histórico (`navHist`) passou a guardar **aba + sub-tela** (`navKey`: contrato da Engenharia, sonda aberta, cartão do painel do Sudeste, equipamento aberto) e o efeito que empilha fica no fim do `App`. "Voltar" restaura exatamente a página anterior (ex.: Engenharia › contrato → sonda → Voltar = o contrato). Corrigido também o `navSkipRef` que ficava preso e "pulava" o próximo empilhamento.
- Os tiles abrem sempre a página inicial do app: **Sondas** na lista de todas as sondas (zera `rigSel`) e **Engenharia** na escolha do contrato (zera `planCt`). O Voltar é que devolve a sub-tela anterior.
- Os campos de Sales Order não usam `maxLength`: o corte em 9 acontece depois de tirar as letras (colar "46a0067500123" vira 460067500).

### Sondas (app `rig`, `renderRigXray` → `renderSondasHome` / `renderSondaPage`)
- **Página inicial:** indicadores, busca, filtro de ambiente, inativas; cartões por **base** (Nordeste: Mossoró, Catu, Urucu; Sudeste: Macaé) com logo do cliente, serviços, gente a bordo, itens no DAR, envios a receber, certificações e o próximo serviço. Respeita a região do hub (no Brasil, todas).
- **Página da sonda** (modelo do DAR do Hugo): Visão geral (quadro do poço, dados da sonda, equipe a bordo, próximas movimentações, silos, resumo do DAR, programação da engenharia, certificações), Serviços (programados + realizados), Inventário a bordo (`renderDarFor`), **Recebimento**, **Desembarque**, Pessoas (a bordo, embarques, quem já trabalhou), Consumo, Equipamentos (com certificação e lingada), **Passagem de serviço** (quadro do poço, pendências, MP/MA/passagem, silos) e Histórico (inventário, envios, recebimentos, recusas, desembarques, embarques, serviços e log da engenharia).
- **Toda sonda tem DAR** (acabou o `darEnabled`): `darRigs`, `saldoABordo` e a origem padrão do material olham quem tem itens declarados. Categoria nova **Casing equipment** e campo **Contentor** no item do DAR.
- Dados novos: `db.rigBordo[rigId] = {silos, poco, relatorio, pendencias[]}`. Migração **`rigBordoV1`**: o que o Sudeste guardava por nome em `db.macaeDar` foi para a sonda (itens → `darItems`, silos/poço/passagem → `rigBordo`, gente → `embarques`); o painel do Sudeste agora aponta para a página da sonda.
- **Cadastro** (`renderRigForm`, janela global; abre de Ajustes ou de "✎ Editar cadastro"): bases só **Mossoró, Catu, Urucu (Nordeste) e Macaé (Sudeste)** (`RIG_BASES`; migração `rigBasesV1`: "Offshore" → Macaé); **cliente do cadastro** (select de `db.clients`, grava `clientId`); contrato entre os do cliente; **sem "Polo"** (a sugestão de envio de 6 meses agrupa pela base).

### Processos do app do Hugo trazidos para o EARL
- **Logística** ganhou seções: **Pedidos** (handovers), **Envios para sondas** e **Retornos**.
  - Envio (`db.envios[]`): sonda, data, RT, contentores (`CONT_TIPOS`; contentor/tanque/caixa/cesta/cementing box exigem número, certificação e lingada — `contExigeCert`) e itens. O que falta embarcar (`envPoolCalc`) vem dos handovers programados (químicas **por lote**, casing) e das **unidades de equipamento** programadas, menos o que já foi em outros envios; dá para mandar item avulso. Itens entram no contentor arrastando ou pela lista (quantidade menor divide o item). Rascunho, envio, "Corrigir e reenviar" quando a sonda recusa.
  - Na sonda, **Recebimento**: confere quantidades, certificação/lingada e local; "Receber a bordo" lança no DAR (`darItems` + `darMoves` kind `recebimento`) e, quando tudo de um handover chegou, marca Logística/Equipamentos como **atendido** (`fecharPartesRecebidas`). "Recusar" exige motivo e devolve à logística.
  - Na sonda, **Desembarque**: manifesto do que sai (DAR baixa na hora, `darMoves` kind `desembarque`), destino e RT → `db.desembarques[]`; a logística marca "Recebido na base" em Retornos.
- **Pessoal:** a programação de cada vaga vira **embarque na sonda** (`db.embarques`, `origem:'handover'`); seção nova **"A bordo"** (`mainTab 'pab'`): quem está a bordo de cada sonda hoje e as trocas dos próximos 14 dias.
- **Equipamentos:** classes novas no inventário — **Equipamentos fixos (sondas)** e **Ferramentas** (`EQ_CLASSES`). As unidades programadas seguem no envio da logística.

### Testes
- `smoke89.js` abre cada tela nova (Sondas, as 10 abas da sonda, Logística, Pessoal a bordo, cadastro no Brasil).
- `i18n89_crawl.js` (com o banco que o `e2e5.js` grava em `e2e5_db.json`) percorre as telas novas em EN/ES; sobraram só nomes próprios.
- `e2e5.js` cobre o fluxo do v89: vínculo (para a frente e para trás), arrastar e redimensionar no Gantt, contingência por linha, handover (SO, VIDA, backup 100/0, lotes, equipamentos), trava, devolução com confirmação, reenvio/aprovação, logística/pessoal/equipamentos, envio em contentor, recebimento e desembarque na sonda, e o Voltar.

## 4-3. Mudança anterior: v83 (Lifecycle, clientes ligados aos contratos, menu EARL, tradução)

O pipeline ganhou `patch_eng7.py` (clientes), `patch_eng8.py` (lifecycle), `patch_eng9.py` (visual), `patch_eng10.py` (textos e tradução) e `patch_eng11.py` (Pessoal e Equipamentos seccionados), nessa ordem, depois do `patch_eng6.py`. Insumos: `hugo/clients_seed.js` (gerado por `logobbox.js` mais o script em Python que recorta os SVGs) e `i18n_v83.py` (gera `i18n_novos.json` e `i18n_regras.json`).

### Clientes (cadastro único) ↔ contratos
- **Cadastro:** `db.clients[] = {id, name, aliases[], seedId, criadoEm}`.
  - A migração `clientsV2` semeia as **35 operadoras** (mais DOW, Braskem, SLB e Foresea, estas duas a pedido do usuário; `db.clientsSeedIds` guarda o que já foi semeado, então cliente novo no `CLIENT_SEED` entra também em bancos já abertos) do zip do usuário (`CLIENT_SEED`; ANP 2026) como potenciais clientes, mais os clientes padrão (`CLIENTES_CONTRATOS`).
  - Os apelidos casam nomes antigos: "Origem" → Origem Energia, "Brava" → Brava Energia, "Petrorecôncavo" → PetroReconcavo, "Seacrest" → Seacrest Petróleo.
- **Contratos:** todo `db.contratos[]` recebe `clientId`, e o `clientName` vira cópia do nome do cliente. A migração roda a cada carga para os contratos novos.
- **Helpers** (topo do script, depois de `normNome`):
  - `findClient(db, nome)`: busca por nome e apelidos.
  - `ensureClientIn(d, nome)`: cria o cliente se faltar.
  - `clientLogoOf`: símbolo quadrado. `clientWordmarkOf`: logo completo. `clientUpload`: logo enviado em Ajustes, que tem prioridade.
- **Logos reais** (gerados por `logoreal.js` a partir de `../logos_real/`; as reconstruções vetoriais do zip foram descartadas a pedido do usuário):
  - Petrobras, Shell e BP: zips do seeklogo enviados pelo usuário (símbolo), mais o logo completo do worldvectorlogo (repositório GitHub `detain/svg-logos`).
  - Brava Energia, BGM, Alvopetro, Origem Energia, PRIO, BW Energy (v85) e Capixaba, Petrosynergy, Petroborn, Mandacaru, Nova Petróleo, Petro-Victory, Imetame, Carmo Energy, Seacrest, Foresea, Perenco, Trident Energy e Karoon (v86) SLB (v87, cadastrada como cliente com o apelido Schlumberger), FS Bioenergia e Hidroingá (v88): imagens enviadas pelo usuário, com o fundo removido e recortadas (`cropMark`/`cropFull` em `logoreal.js`; o símbolo da BGM entra sozinho no quadrado).
  - Equinor, TotalEnergies, Chevron, ExxonMobil, Galp, Petronas, CNOOC, CNPC (emblema PetroChina), Petrom e DOW: SVGs do worldvectorlogo (`detain/svg-logos`).
  - Repsol: `MrChartist/global-stock-logos`. QatarEnergy: pacote npm `@thesvg/icons`. Braskem e o símbolo da Equinor: `nvstly/icons`. Eneva e PetroReconcavo: `thefintz/icones-b3`, com o fundo cinza removido.
  - Os SVGs são recortados no conteúdo. PNGs/JPGs têm o fundo liso removido e saem em WebP.
  - **Potiguar** usa o mesmo logo da PetroReconcavo (indicação do usuário; copiado no `logoreal.js`). **CERTA** e **Creative Energy** foram removidos do cadastro a pedido (v88): CERTA saiu de `CLIENTES_CONTRATOS`, Creative saiu do `CLIENT_SEED`, e a migração `clientsPurgeV1` apaga os dois de bancos já abertos, desde que não tenham contrato. Hoje **todos** os clientes têm logo.
  - Os sites das empresas, a Wikimedia e os CDNs de logos ficam bloqueados pela rede do ambiente; dá para liberá-los em Network access.
- **Ajustes → Clientes** (`renderDBClients` reescrito):
  - Cards com o logo completo, o status ("N contrato(s) vigente(s)" ou "Potencial cliente") e os contratos reais (`db.contratos`). Clicar abre o contrato na aba Contratos.
  - Nomes antigos da mobilização sem cadastro aparecem com "Cadastrar contrato", que traz as linhas PPU do `getContractPPU`.
  - Filtros Todos / Com contrato / Potenciais; busca; apelidos editáveis.
  - Renomear o cliente propaga o nome para os contratos.
- **Contratos:** o campo Cliente virou um select do cadastro, com a opção "+ Novo cliente…".
- **Mobilização:** `contractsForClient` e `clientOptions` leem o mesmo cadastro e os contratos dele.

### Lifecycle
- **Status da operação planejada:** PLANEJADA → **EM COORDENAÇÃO** (handover enviado) → [offshore: **EM MOBILIZAÇÃO**] → LIBERADA → ASSUMIDA.
  - Cores no Gantt: coordenação `#DDA32F`, mobilização `#CA5728`.
  - `pjFase` devolve `coordenacao` / `mobilizacao`.
- **Handover** (`HO_ST`):
  - `pendente` = aguardando coordenação;
  - `reprovado` = devolvido à engenharia;
  - `aprovado` = em mobilização (offshore);
  - `programado` = liberado para o campo;
  - depois `atendimento` / `atendido` / `cancelado`.
  - Campos novos: `versao`, `equipamentos[]` (tipo × quantidade, das `equipNeeds`), `equipe[]`, `partes{logistica, pessoal, equipamentos: {status: pendente|programado|atendido}}`, `historicoCoord[]`, `comentarioCoord`, `alteracoesCoord`, `solicitadoEng` (o pedido original de cada linha).
- **Coordenação** (`mainTab 'coord'`, `renderCoord` / `renderCoordRev`):
  - Abas: Aguardando / Devolvidas / Aprovadas.
  - A revisão permite editar o aprovado de químicas, casing, datas de embarque, equipe e equipamentos.
  - **Reprovar** exige comentário. As operações voltam a PLANEJADA com `devolvida{em, por, comentario}`; a Engenharia mostra o alerta (`engAlerta`) e a janela da operação mostra o comentário; o botão "✎ Revisar e reenviar" gera a versão +1.
  - **Aprovar:** onshore → LIBERADA (fila do supervisor). Offshore → EM MOBILIZAÇÃO e `partes` para Logística (químicas/casing), Pessoal (embarques) e Equipamentos.
  - As alterações vão para o log.
- **Logística** (`'logi'`, `renderHoInbox` + `renderHoReview`): programa (volumes e lotes) e marca como atendido.
- **Pessoal** (`'pes'`) e **Equipamentos** (`'eqp'`) (`renderParteApp` / `renderParteRev`): Pessoal escolhe a pessoa por vaga e as datas; Equipamentos escolhe as unidades por tipo.
- `marcarParte` muda o status da parte. `fecharSeProntas` libera as operações (LIBERADA) quando todas as partes estão programadas.
- **Log da operação:**
  - Fica em `plannedJobs[].log[] = {em, por (currentUser = e-mail do Entra ID quando ligado), acao, detalhe, comentario, alteracoes[]}`.
  - Registra criação, revisão, envio/reenvio, reprovação, aprovação (com alterações), distribuição, programação de cada área, liberação, assunção (no salvar da mobilização) e "puxar de volta".
  - Janela: `renderLogView` (`logView` = id da operação). Aparece em Operações, Coordenação, nas três áreas e na janela da operação.
- **Operações (Execution):** `opsModo` `'todas'` (padrão, `renderOpsTodas`) | `'campo'` (a lista antiga de mobilizações).
  - "Todas as operações" lista o que a coordenação aprovou (EM MOBILIZAÇÃO, LIBERADA, ASSUMIDA), com status, etapas (Engenharia, Coordenação, Logística, Pessoal, Equipamentos, Campo), log e as ações Abrir / Assumir / Handover. Há filtro por etapa.

### Menu EARL
- Seções (só o nome, sem a letra — v84, pedido do usuário): **Execution** (Operações), **Alignment** (Químicas, Sondas, Painéis offshore, Ajustes), **Reporting** (Análises, Brasil consolidado) e **Lifecycle** (Engenharia, Coordenação, Logística, Pessoal, Equipamentos).
- **Pessoal e Equipamentos são um app cada, seccionado** (`patch_eng11.py`, `APP_SECOES` + `secBar`). O usuário reorganizou apps que já existiam, sem criar novos:
  - Pessoal = **Liberações** (`'pes'`, embarques vindos da coordenação) | **Escalas** (`'sl'`).
  - Equipamentos = **Liberações** (`'eqp'`) | **Inventário** (`'equip'`).
  - Escalas e Inventário saíram do menu como tiles soltos; a trilha mostra "Pessoal" / "Equipamentos". No Brasil consolidado nada muda.
- O mapeamento fica em `GRUPO_EARL`. O tile "Logística offshore" saiu (a Logística nova substitui).
- Selos de pendência nos tiles (`SELO`): devolvidas na Engenharia; aguardando na Coordenação; partes pendentes em cada área; liberadas em Operações.

### Engenharia
- Título "Engenharia" + subtítulo "Planejamento de operações.".
- O angle bracket segue o guia (pg. 35): 0,75 X, no canto superior esquerdo, afastado 1 X da linha das maiúsculas (`.pg-head{font-size:40px}` e `::before` em em).
- O chip da região fica à direita.

### Tradução
- `i18n_crawl.js` percorre as telas em EN e em ES e lista o texto que ficou em PT (`i18n_faltando_<lang>.json`).
- As entradas novas estão em `i18n_v83.py`. As regras com número ou variável usam regex; com prefixo `JS:`, a função é escrita à mão.
- Rótulos de região nas telas do Brasil consolidado: NNE → Nordeste, Macaé → Sudeste. Nomes próprios (grupo "Mobilização CMT NNE", e-mails, arquivos) não mudaram.

### Testes
- `e2e4.js` cobre o fluxo completo: offshore com reprovação → reenvio → aprovação com alteração → Logística → Pessoal → Equipamentos → Operações/log/assumir, e o caso onshore (aprovação → campo).
- `e2e3.js` é a regressão da v80.

## 4-2. Mudança anterior: v82 (referência "AI dashboard", sem azul)

O usuário mandou como referência um dashboard de IA do Dribbble (azul/lavanda), pedindo o mesmo ar de modernidade **sem nada azul**. Pipeline: `patch_eng5.py` roda depois de `patch_eng4.py`.

**Visual** (camada CSS `EARL v82` no fim do `<style>`):
- **Casco flutuante:** a faixa vermelha do topo e a barra de navegação viraram cápsulas arredondadas, com margem. O logo continua sobre vermelho sólido.
- **Superfícies:** cartões com lavagem de luz neutra (token `--card-wash`), raios de 26 a 32 px, fundo com focos de luz cinza.
- **Botões em pílula:** vermelho para a ação principal, preto `#141718` para a secundária, branco para a terciária.
- **Abas** (Gantt/Calendário/Lista/Handovers e as de Ajustes): controle segmentado com a aba ativa em pílula preta.
- **Engenharia:**
  - O card **Visão geral** virou o destaque: gradiente entre vermelhos **sólidos** da marca (`--red-wash`: `#D71F34` → `#CC0000` → `#961B24`), número grande e fino com as operações dos próximos 30 dias, faixa de 30 dias em branco e pílulas `#961B24` (total, contratos, próxima, contingência).
  - Esse card tem um **anel** com o "% prontas para o campo": operações dos próximos 30 dias com status LIBERADA ou ASSUMIDA.
  - O card ocupa 2 colunas no desktop.
  - O kicker em caixa alta virou um chip com o mapa da região.
  - As setas dos cards viraram botões redondos.
- O tile Engenharia do menu usa o mesmo gradiente vermelho.

**Escala tipográfica** (`patch_eng6.py`, bloco `ESCALA TIPOGRÁFICA (v82)`). O usuário achou as fontes desproporcionais: a medição mostrou mais de 16 tamanhos, de 9 a 84 px. Ficaram 9 degraus, em tokens `--t-*`, e nada abaixo de 11 px:
- 11 rótulo
- 12 legenda
- 13 secundário e controles (botões, abas, trilha)
- 14 corpo e campos
- 16 título de card
- 20 título de janela
- 26 número ou título de seção
- 40 título de página
- 56 número de destaque

Display em peso 300, títulos em 700. Também entraram nessa escala estilos inline que fugiam dela: rótulos de grupo do menu, "Densidade", botões de logo dos clientes e os selos "PADRÃO". O botão antigo "📍 TROCAR LOCAÇÃO" virou pílula `btn-o`.

No celular, o card de destaque usa grid: número e anel lado a lado. Para re-medir os tamanhos, rode `typeaudit.js`, que gera `typeaudit_run.js` a partir de `shots81.js`.

**Sem azul e sem rosa:**
- O turquesa `#06868C` saiu de `CT_ICON_CORES`, do selo da região Sudeste (agora grafite `#43494E`) e do subtipo Skid Silo. O `migrateDB` também troca a cor que já estava salva.
- O status de handover "Programado" passou a âmbar (`#6B4E0E`/`#FBF4E4`).
- Bordas azul-claras (`#BAE6FD`, `#C7D2FE`, `#BFDBFE`, `#94A3B8`, `#CBD5E1`) viraram os neutros da marca.
- Os rosas `#FBEDEE`/`#F0D3D6` viraram neutros, inclusive o selo "Liberada".
- Ficam apenas o roxo da contingência (pedido na v79) e as bandeiras dos idiomas.

## 4-1. Mudança anterior: v81 (design "Vidro Halliburton")

### O que entrou na v81
Redesign visual do sistema inteiro, com foco na Engenharia, na barra de navegação e no menu. O pipeline de patches ganhou `patch_eng4.py` (roda depois de `patch_eng3.py`).

**Direção visual:**
- Uso de escritório, de dia: base clara `#ECEFF0` com luzes neutras e painéis de vidro fosco **branco** (`backdrop-filter`).
- Regras do brand guide Halliburton v1.2:
  - Vermelho `#CC0000` sempre sólido, só em ação primária, estado atual e no angle bracket dos títulos H1. Nunca com transparência, nunca em tom de rosa: os tokens `--acc-soft`, `--acc-brd` e `--dgr-soft` viraram neutros, e o botão vermelho desabilitado fica cinza chapado.
  - Transparência apenas em neutros. Sem azul.
  - Univers → Arial (o CSP não permite fontes externas). Títulos em peso Light 300, grandes; numerais tabulares.
- Camada CSS no fim do `<style>`, sob o comentário `EARL · VIDRO HALLIBURTON (v81)`. Tokens novos: `--glass`, `--glass-2`, `--glass-3`, `--glass-brd`, `--hair`, `--hair-2`, `--blur`, `--sh-glass`, `--ring`. Os raios passaram a 10/16/22/28.

**O que mudou na tela:**
- **Barra de navegação** (`renderMainTabs`, `buildCrumbs`):
  - Voltar virou um botão redondo (o texto "Voltar" fica só para leitor de tela).
  - O chip ▦ troca a locação (`.crumb-hub`). O chip da região, com mapa (`.crumb-loc`, "Nordeste"/"Sudeste"/"Brasil"), abre o menu.
  - Separadores "/" e o título atual em negrito.
  - O antigo botão "⌂ Hub" saiu.
  - Na Engenharia a trilha é Região / Engenharia / *contrato*; clicar em "Engenharia" volta à escolha do contrato.
  - No celular só aparecem região e página atual.
- **Menu de apps:** tiles de vidro (`.app-tile-v2`) com chip de cor sólida (variável `--tile`), nome, descrição em 2 linhas e seta. A Engenharia é o tile primário, em vermelho sólido. Os tiles do painel Macaé seguem o mesmo padrão; os tiles do hub de locação continuam chapados.
- **Engenharia** (`renderEngHub`, classes `eng2-*`):
  - Cabeçalho `pg-head`: kicker, H1 "Engenharia" grande com bracket e subtítulo.
  - Cards de contrato em vidro: logo do cliente (`ClientMark`), nome, cliente e número, faixa de carga dos próximos 30 dias (cada operação é um traço na cor da etapa do Gantt; contingência em roxo), números (operações, sondas, próxima, contingência), tags (tipo e bases) e entrada animada.
  - O card "Visão geral" é grafite sólido.
  - Com um contrato aberto, a barra `eng2-ctbar` mostra logo, título, cliente, número de operações e "⇄ Trocar contrato".
- **Logos dos clientes:**
  - `CLIENT_LOGO_SEED` guarda os padrões embutidos (chave = `normNome(cliente)`, valor = data URL). **Ainda está vazio**: aguarda os arquivos oficiais do usuário.
  - `db.clientLogos[normNome] = {src, nome, arquivo, updatedAt, updatedBy}` é a versão substituível.
  - `clientLogoOf(db, nome)` dá prioridade ao banco e, sem logo, cai no seed.
  - `ClientMark({nome, src, size, geral})` mostra o logo numa caixa branca; sem logo, mostra o monograma com `ctCor` e `ctIniciais`.
  - Em Ajustes → Clientes ficam os botões "Enviar logo", "Trocar logo" e "Remover logo". SVG é guardado como está; PNG, JPG e WEBP são reduzidos a no máximo 640 px. A lista inclui os clientes de `db.contratos`.
- **Componentes:** abas viraram controle segmentado; tabelas e cabeçalhos ficaram mais leves; os botões (`btn-r`, `btn-g`, `btn-o`) e campos são arredondados, com foco grafite; modais e overlay em vidro. `ana-head h2` ganhou o bracket no lugar da linha vermelha.
- As telas de menu e hub ficaram com fundo transparente, para o vidro funcionar.

**Testes:**
- `shots81.js` gera screenshots de desktop e de 390 px.
- `e2e3.js` foi atualizado: seletores `.eng2-card`, `.crumb-loc` e `.app-tile:has(.app-tile-name:text-is(...))`, porque as descrições dos tiles agora contêm palavras como "Operações".

## 4-0. Mudança anterior: v80 (Nordeste/Sudeste, offshore e Handover)

### O que entrou na v80
- **Hub:** NNE virou **Nordeste** e Macaé virou **Sudeste**.
  - O Sudeste deixou de abrir o app separado de Macaé e passou a usar o mesmo menu do Nordeste (Engenharia, Escalas, Químicas, Equipamentos, Sondas, Operações…). Os painéis do Hugo continuam disponíveis em "Acompanhamento offshore".
  - Os rótulos da região estão em `REGIAO_LABEL`, no `locLabel` e no chip de região da barra (v81).
  - A lista de Operações filtra por região via `mobRegiao` / `mobNoRecorte`: a região vem da operação planejada de origem (`plannedJobId` → `loc`) ou da sonda.
- **Sondas offshore do Hugo:** `HUGO_RIGS_SEED` (41) entra em `db.rigs` com `ambiente:'offshore'`, `base:'Macaé'` e cliente/contrato deduzidos do forecast. Flag `hugoRigsV1`.
- **Operação offshore** (sonda com `rigAmbiente(r)==='offshore'`): o painel "Embarque do pessoal (offshore)" aparece abaixo do Pessoal.
  - Funciona por pessoa, como no Hugo: com 🔗, embarque = D + `offEmb` (padrão −5) e desembarque = D + `offDesemb` (padrão +5); sem vínculo, datas fixas.
  - Grava `peopleNeeds[].pessoas=[{vinc,offEmb,offDesemb,emb,desemb}]`. Helper `pePessoas(n,date)`.
- **"Salvar e liberar" virou "Enviar Handover →"** (rodapé da operação e botão "Handover →" na lista). Em `renderHandover`, estado `hoDraft`:
  1. **Identificação:** box com Sales Order e WBS. Basta **uma das duas**; o Nº VIDA é opcional (o supervisor confirma). `faltaParaLiberar` agora cobra só "Sales Order ou WBS".
  2. **Itens**, no modelo do handover do Hugo:
     - "Operações incluídas" permite somar outras operações planejadas da mesma sonda.
     - Tabela de **químicas** e de **casing**: necessidade da operação, backup % (padrão do handover ou por linha), necessidade com backup, **a bordo**, diferença a mobilizar e **solicitado** (editável).
     - O "a bordo" vem do DAR da sonda (`db.darItems` no Nordeste, `db.macaeDar[sonda].itens` no Sudeste), via `saldoABordo`.
     - Botões "✨ Aplicar sugestão" e "📋 Copiar previsto → solicitado".
     - No offshore, há a tabela de **embarque de pessoal** (previsto × solicitado).
  3. **Confirmação**, que grava em `db.handovers[]`: `{id, status, loc, contratoId, contratoLabel, clienteName, rigId, sonda, offshore, salesOrder, wbs, buPadrao, opIds, operacoes, quimicos[], casing[], pessoal[], aBordoFonte, criadoEm/Por}`. As operações incluídas ficam **LIBERADAS**, com `handoverId`.
- **Ciclo do handover** (`HO_ST`):
  - `pendente`: a engenharia ainda edita ("✎ Editar handover") ou cancela com "Puxar de volta".
  - `programado`: a logística offshore revisou volumes e lotes e programou. Fica travado para a engenharia.
  - `atendimento` / `atendido`: o supervisor assumiu uma ou todas as operações.
  - `cancelado`.
- **Recebimento:**
  - A Engenharia ganhou a vista **Handovers**, que mostra o status de cada envio.
  - A **Logística offshore** mostra os handovers recebidos (`renderHoInbox`) e "Revisar pedido → ✓ Programar" (`renderHoReview`). A janela de embarque inclui o pessoal pedido nos handovers (tag HANDOVER).
  - Na fila "Liberadas para o campo" (Operações), cada card mostra o resumo do handover.
  - Ao assumir, as químicas pré-carregadas são o **solicitado** do handover (`chemsFromPlan`).
  - O passo 1 do supervisor aceita **SO ou WBS** (`canNextMob`); o campo `job.wbs` foi incluído.
- A lista de clientes do cadastro do serviço inclui os clientes dos contratos (ex.: BP).

## 4-A. Mudança anterior: v79 (Engenharia + dados do Hugo)

### 4.1 "Planejamento" virou **Engenharia**
- Mudou o rótulo do tile e da trilha (`PAGE_META.plan`) e as referências "módulo Planejamento" na interface. A sub-aba "🗺 Planejamento" de Químicas e os cartões do hub Macaé **não** mudaram.
- **Tela inicial = escolha do contrato.** São cards no estilo `contract-card` do Hugo: ícone com as iniciais do cliente, nome, cliente, número, tipo, bases, operações, sondas, próxima data e contingências. Há também um card **Geral**, que mostra todos os contratos juntos.
  - Os cards vêm de `db.contratos` (não arquivados, do recorte NNE/Macaé do hub).
  - Estado: `planCt` (`''` = tela de escolha, `'geral'`, ou o id do contrato). `ctSel` é o contrato em foco.
  - Com contrato em foco, `planFiltered` filtra por `pjDoContrato(j, ct)` (por `contratoId`, ou pelo número dentro do `contratoLabel` nas operações antigas). O conflito de frota continua olhando todos os contratos (`planBase`).

### 4.2 Janela de nova operação (redesenhada)
Função `renderPlanForm`, classes CSS `eng-*`.
- **Cliente e contrato não são mais pedidos:** vêm do card escolhido e aparecem num chip no cabeçalho. No modo **Geral** aparece um seletor de contrato.
- Seções: Template → 1 Identificação → 2 Programação → 3 Previsão de recursos → 4 Observações.
- "Ocupa (dias)" virou **"Duração (dias)"**.
- Campo **WBS** novo, depois da Sales Order (`wbs`).
- **Ancoragem** com só duas opções: "Ancorar na operação anterior" (`chain`) e "Não ancorar" (`fixed`).
- **Contingência** Sim/Não. Com Sim aparece o **risco de 0 a 100%** (slider e campo), gravado em `contingencia` e `risco`.
- Saíram da janela os atalhos "Raio-X da sonda", "Escala do dia" e "Forecast de químicas". O "▤ Operação completa" continua quando já foi assumida.
- **Previsão de recursos** usa o componente `ResPicker` (top-level, antes de `function App`). É um dropdown com checkboxes e busca por código ou descrição (até 400 itens), com "Concluir seleção" e a lista do que foi escolhido (código, descrição, unidade e quantidade prevista):
  - **Itens PPU** → `ppuNeeds:[{ref,desc,unit,qty}]`, a partir de `ctrItensNaData(contrato, data)`.
  - **Químicas** → `chems:[{sap,name,unit,qty,lot}]` (mesmo formato de antes, porque o forecast de químicas o consome). Vêm de `CHEMICALS` mais as químicas cadastradas em `db.chemMeta`.
  - **Casing equipment** → `casingNeeds:[{sap,name,unit,qty}]`, a partir de `db.casingEquip`.
  - **Pessoal** → `peopleNeeds:[{funcao,qty}]`, com as funções em `FUNCOES_EQUIPE` e um campo "Outra função…".
  - **Equipamentos** → `equipNeeds:[{subtypeId,qty}]`. **Só o tipo e a quantidade**, mostrando a frota disponível.

### 4.3 Templates de operação
- Coleção `db.opTemplates[] = {id, name, contratoId, clienteName, contratoLabel, fields, createdAt/By, updatedAt/By}`. Os campos guardados estão em `TPL_FIELDS`: tipo, revestimento, duração, ancoragem, contingência, risco, observações e recursos. Sonda, poço, data, SO, WBS e VIDA ficam de fora.
- **"⧉ Salvar como template"** fica ao lado de "Duplicar", no rodapé da janela. Pede um nome; se o nome já existe no mesmo contrato, o template é atualizado.
- **"⧉ Criar template"** fica ao lado de "+ Nova operação". Abre a mesma janela em modo template (`planDraft.__tpl`) e salva sem criar operação.
- **Seletor "Template"** no topo da janela: aplica o template e auto-preenche os campos. O botão "Excluir template" apaga o template selecionado.
- Funções: `saveTemplate`, `deleteTemplate`, `tplPick`. Estado do diálogo de nome: `tplAsk`.

### 4.4 Gantt
- `PJ_GANTT_COR.contingencia` (roxo `#6B3FA0`). `pjCor` devolve roxo enquanto a contingência ainda não foi assumida pelo campo; depois disso a barra segue a etapa real.
- **Legenda** acima do Gantt, com todas as cores, a data original e "agora". O calendário usa as mesmas cores. A lista mostra cliente/contrato e uma etiqueta "Contingência · N%".

### 4.5 Dados do Hugo incorporados (em `migrateDB`)
- **Casing equipment:** `CASING_EQ_SEED` traz 101 itens (banco de casing e forecast do Hugo, sem duplicar o SAP) para `db.casingEquip`. Há uma aba nova **Ajustes → "Casing equipment"** (buscar, incluir, editar e excluir).
- **Equipamentos:** `HUGO_EQUIP_SEED` traz 97 itens (11 skids/silos e 86 cabeças/peças Commander) para `db.equipment`, com `base:'Macaé'`, `regiao:'macae'`, `classe` móvel/cabeça, subtipo deduzido e `origem:'hugo'`.
- **Pessoas:** `HUGO_PEOPLE_SEED` (180) vai para `db.people`, sem duplicar SAP ou nome; 124 entraram. A base vem da área (Macaé/Catu/Mossoró), o nível é deduzido do cargo e o cargo original fica em `cargo`.
- **Correção de bug:** excluir uma química customizada em Ajustes → Químicas referenciava a variável inexistente `cc`; foi trocada por `cm`.

---

## 5. Como testar (o que foi usado)
1. **Sintaxe:** extrair o bloco `<script type="text/babel">` e compilar com `@babel/core` + `@babel/preset-react` (script `check_jsx.js`).
2. **Execução:** Playwright + Chromium com as bibliotecas servidas localmente via `npm` (mesmas versões), interceptando cdnjs e alcdn, com o mesmo CSP do deploy.
   - Liberar admin com `sessionStorage['hal_cmt_admin_unlock_v1']='1'` e a região com `localStorage['hal_earl_location_v1']='nne'`.
   - Para ter sondas, gravar um banco a partir de `SEED_DB` com `rigs` no `localStorage`.
3. Fluxo verificado na v79:
   - escolher contrato, criar operação e salvar como template;
   - nova operação a partir do template (auto-preenche, inclusive contingência e risco);
   - criar template avulso;
   - modo Geral (pede contrato);
   - barra roxa e legenda no Gantt, calendário, lista;
   - Ajustes → Casing, Equipamentos (Macaé) e Pessoas;
   - tela de celular (390 px) e inglês.
   - Nenhum erro de página.

---

## 6. Próximos passos sugeridos / pendências
- **Achados da simulação de 50 operações na v104 (conferidos no código da v112, ainda abertos):**
  - Logística → Retornos: "✓ Recebido na base" (`retRecebido`) só muda a situação; o material devolvido não entra no estoque da base (`db.inventory`/`invMoves`). Sugestão: dar entrada pelas químicas e cimento do retorno com `movEstoqueBase(+1)`, motivo "retorno RT …".
  - Handover → Pessoal: confirmar o embarque de todos não marca a parte `pessoal` como `atendido` (fica "programado"; a liberação aceita assim de propósito).
  - Reenvio depois de devolução: `abrirHandover` reabre com o `solicitado` antigo mesmo com o plano revisado.
  - Sugestão de envio: "a bordo" é o saldo de hoje, sem reservar o que as operações anteriores da mesma sonda ainda vão consumir (hoje só há a justificativa).
  - Montagem do envio: não confere o saldo da base; envio maior que o estoque só vira "falta" no movimento.
- **Municípios (v101):** a lista `MUNICIPIOS_SEED` (~43 municípios de Catu, Mossoró e Urucu) e os km são **estimados**. O Camillo vai mandar a lista real (Município, UF, Base, Km só ida) — importar em Ajustes → Municípios → Importar planilha. As linhas importadas perdem a etiqueta "estimado".
- **Brasil só consulta (v101):** a página da sonda no hub Brasil está travada (`fieldset.sd-ro`), mas janelas abertas a partir dela (divs clicáveis que abrem modais) ainda podem permitir ações. Revisar uma a uma.
- **Forecast (v101/v102):** lead-time e estoque mínimo vêm da classificação das químicas (planilha). Desde a v102 há a solicitação de compra (registro + .eml); o pedido em si continua no SAP.
- **Horas extras (v102):** estimativa pela regra de 8 h por jornada menos refeições. Não considera DSR, feriados, adicional noturno nem acordos — se o RH quiser usar para folha, definir as regras com eles.
- **Papéis (v102):** "Exigir papéis" e "Avisar no Teams" desligados por padrão; ligar quando o Entra ID estiver ativo e os e-mails dos usuários estiverem cadastrados em Ajustes › Papéis e acessos.
- **Tradução:** a varredura EN/ES das telas antigas está parada esperando o OK do Camillo (os textos novos da v101 a v104 já têm EN/ES).
- **Logos:** todos os clientes do cadastro têm logo. Clientes novos criados em Ajustes começam com monograma até alguém enviar o arquivo. Basta o usuário mandar o arquivo (incluir em `logoreal.js` e regenerar `hugo/clients_seed.js`) ou enviá-lo por Ajustes → Clientes.
- Avaliar se Químicas também deve virar seções do app Logística (Liberações | Inventário/compras), como Pessoal e Equipamentos. Hoje Químicas fica em Alignment.
- **Lifecycle:** papéis e permissões (quem pode aprovar na Coordenação ou programar em cada área) ainda não existem; hoje qualquer usuário age. Quando o Entra ID estiver ativo, ligar a grupos. Faltam também os e-mails e notificações a cada passo, e levar as alterações do coordenador nos equipamentos onshore de volta ao `equipNeeds` da operação.
- O vidro v81 cobre os componentes compartilhados. Telas antigas com estilo inline (ex.: callout com `borderLeft:'3px solid var(--acc)'` nas Análises) ainda podem ter detalhes do visual anterior.
- Recorte por região ainda **não** aplicado em: Escalas, Químicas e Equipamentos. Engenharia, fila de liberadas, Operações, Sondas, Logística e Pessoal → A bordo já respeitam Nordeste/Sudeste.
- Do DAR do Hugo ainda faltam: **fotos** dos contentores, troca de turma com anexos, relatório diário em .docx, KPI/satisfação por operação e a importação do SITOP. O envio em contentores, o recebimento/recusa, o desembarque, a passagem de serviço, pendências, silos e quadro do poço já estão no EARL.
- O backup padrão é por tipo de material dentro de cada handover (100% firme / 0% contingência). Se quiserem um padrão fixo por produto no Banco de Dados, falta o cadastro.
- Os cartões do **hub Macaé** ("Engenharia" e "Planejamento" no modelo do Hugo) ainda são a cópia do BD II. O próximo passo natural da unificação é levar Macaé para a mesma Engenharia por contrato (os contratos BP e P&A já existem em `db.contratos`).
- Os recursos previstos (PPU, casing, pessoal) ainda **não** alimentam outras telas. Só as químicas entram no forecast e só os equipamentos entram no conflito de frota. Possíveis próximos passos: saldo de contrato previsto × consumido, forecast de casing e pessoal, e pré-preenchimento da mobilização.
- O subtipo de equipamento "Outros PSL ou Macaé" não tem cor e aparece com texto branco sobre branco em Ajustes → Equipamentos. É anterior à v79.
- Ativar a Fase B (Entra ID e SharePoint) e embutir os IDs em `DEFAULT_CFG`.
- Não existe repositório git para o arquivo único. O versionamento é pelo nome do arquivo (`EARL_HAL_CMT_NN.html` / `earl-deploy-NN.zip`) e pela constante `EARL_VERSION`.

## 7. Como pedir mudanças ao próximo Claude
- Anexe o `index.html` atual e diga o que mudar.
- Peça para ele **mapear antes de editar**: grep pelas funções citadas acima (`renderPlanForm`, `renderEngHub`, `migrateDB`, `ResPicker`, `I18N_EN`…).
- Peça para ele **validar** (compilar com Babel e testar no Chromium) e para entregar um zip `earl-deploy-NN.zip` com `index.html` + `staticwebapp.config.json`, mais os comandos PowerShell de deploy.
- Peça para ele **atualizar este `.md`** a cada nova versão.
