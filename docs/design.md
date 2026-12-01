# Direção visual — proposta inicial

Status: rascunho para validação e revisão com Impeccable. Nenhuma tela foi criada ou auditada ainda.

## Intenção

FinControl deve transmitir clareza, organização e confiança, sem parecer uma planilha complexa ou um template de dashboard genérico. Priorizar tarefas financeiras reais: registrar gasto, acompanhar limite e ler totais rapidamente. Idioma pt-BR, valores em BRL, datas no padrão brasileiro.

## Sistema visual proposto

| Elemento | Direção |
|---|---|
| Fundo | Cinza esverdeado muito claro #F5F7F4 |
| Superfícies | Branco #FFFFFF, bordas discretas |
| Texto | Verde quase preto #172B26 |
| Texto secundário | #465B54 |
| Ação primária | Verde profundo #146B53, texto branco |
| Erro | Vermelho escuro #A12626, com mensagem textual |
| Atenção | Âmbar escuro #85520A, com mensagem textual |
| Tipografia | Sans-serif do sistema, números tabulares para valores |
| Espaçamento | Escala consistente, respiro entre seções, bordas suaves |

Validar contraste real de todas as combinações na implementação (meta WCAG AA). Não comunicar status exclusivamente pela cor. Utilizar foco visível, labels associados aos campos, navegação por teclado, mensagens de erro próximas ao campo e títulos hierárquicos. Botões confortáveis para toque. Não depender de hover.

## Composição

Desktop: navegação lateral ou cabeçalho compacto, conteúdo com largura legível, totais em destaque e listas organizadas. Celular: navegação compacta, formulários em uma coluna, listas legíveis sem rolagem horizontal na página. Painel pessoal com destaque aos valores e orçamento por categoria; painel admin com três indicadores simples. Evitar gráficos decorativos, animações gratuitas e excesso de cartões.

## Impeccable

Antes de criar a primeira tela, no terminal do VS Code, instalar a skill conforme orientação da disciplina: `npx skills add https://github.com/pbakaus/impeccable --skill impeccable`. Localizar e ler o SKILL.md instalado, executar o setup que estiver documentado e registrar versão/comandos realmente disponíveis. Usar a skill na criação e revisão de cada tela e na auditoria final. Não presumir comandos ou afirmar que a revisão aconteceu antes de executá-la.

Checklist visual: celular e desktop, contraste, foco, labels, estados de dados, confirmação de exclusão, consistência de espaçamento e ausência de elementos genéricos desnecessários.

## Etapa 3 — direção das telas de autenticação

Login, cadastro e sessão de teste adotam modo Operate (tarefas diretas). Desktop: painel de identidade verde, formulário claro com largura legível, ação primária abaixo dos campos. Celular: marca em faixa compacta, formulário de uma coluna sem o texto promocional lateral. Controles nativos, feedback próximo ao formulário, sem imagens decorativas ou efeitos gratuitos. Reutilizar AuthLayout, Campo e FormularioAuth; identidade preservada nas próximas telas.

Revisão estática manual: labels e autocomplete, senha mascarada por padrão com opção de exibição, estado de envio que desabilita o formulário, mensagens com role alert/status, foco, contraste da paleta e quebra de e-mail longo. Setup do Impeccable não executado (instalação expirou); consultadas instruções públicas da versão 4.12.1. Revisão em navegador e comandos da skill instalada ainda precisam ser realizados. Veja docs/etapa3-auth.md.

## Etapa 4 — navegação e estados de acesso

Layout mínimo compartilhado, navegação em links com quebra de linha no celular, estado ativo indicado por sublinhado e cor, atalho de teclado para o conteúdo, logout e nome/perfil visíveis. Páginas provisórias com títulos diretos, sem valores fictícios; 404 utiliza o AuthLayout. Guard reutiliza o feedback de carregamento e erro do acesso. A etapa 5 refinará o layout definitivo. Revisão estática manual; a skill instalada não está acessível neste ambiente (tentativa offline sem cache). Revisão em navegador com a skill continua a validar localmente.

## Etapa 5 — layout compartilhado (modo Operate)

Direção: manter a paleta e tipografia da etapa anterior, com menu lateral verde-escuro no desktop e navegação visível em duas colunas no celular (quatro quando houver espaço). O cabeçalho claro mostra nome, perfil e saída. A página ativa possui texto, sublinhado e contraste; o conteúdo usa largura fluida, respiro e títulos claros. Evitar menu escondido, animações, gráficos ou números simulados. Painéis têm estrutura real de navegação e espaços explicitamente marcados como não disponíveis até a etapa 9. As páginas de negócio permanecem provisórias até os respectivos CRUDs.

Componentes: Icone (SVG local decorativo), CabecalhoPagina, EstadoDados, MensagemSucesso e Layout. Estados de consulta separados de mensagens de mutação; resultado vazio não equivale a erro e zero é um indicador válido. Foco visível, link de salto, aria-current do NavLink, alvos de toque de 44px ou mais e quebra de nomes longos. A skill não pôde ser instalada devido à falha DNS do npm; referências públicas consultadas, revisão estática manual e verificação em navegador/skill pendente. Sem mudanças em autenticação, RLS ou regras de negócio.

## Etapa 6 — categorias (modo Operate)

Manter a identidade existente. A tela apresenta um formulário de criação sempre visível, à esquerda em telas largas e acima da lista em celulares. A lista ocupa a maior área, com linhas separadas, nomes legíveis e status textual; sem edição, exclusão ou controles de desativação. Formulário curto com labels, descrição opcional, feedback de erro e confirmação junto à ação. Estados da lista reutilizam EstadoDados; não simular registros. Preservar texto digitado quando a gravação falha. Revisão estática manual: foco, contraste da paleta, ordem de leitura, quebra de nomes, controles de toque, estados de consulta e feedback. O launcher Impeccable não foi executado (pacote ausente do cache npm); consultadas instruções públicas da skill. Revisão visual renderizada e auditoria com a skill ainda pendentes.

## Etapa 7 — despesas (modo Operate)

Formulário de cadastro e edição compartilhado, com descrição, valor em reais, data e categoria ativa. Formulário e listagem lado a lado em telas largas; em telas menores, uma coluna. O total filtrado recebe destaque numérico, com indicação do número de lançamentos. Filtros por mês/ano e categoria são explícitos, com opção de limpar; mensagens de vazio orientam o próximo passo. Lista mostra descrição, categoria, data brasileira, valor e ações textuais. Exclusão tem confirmação nativa do navegador; não depende de cor para comunicar risco. Controles possuem labels, foco visível e tamanho confortável. Feedback de gravação somente após confirmação do banco. A edição recebe foco na área do formulário.

Revisão manual estática: contraste da paleta, quebra de texto, controles nativos, estados de consulta e mutação, preservação do formulário em erro de gravação. Tentativa offline de instalar Impeccable retornou ENOTCACHED; não existe SKILL.md instalado no projeto neste ambiente. Consultadas referências públicas do projeto; não foi possível executar setup, comandos de agente, auditoria automatizada nem validar a renderização no navegador. Conferir localmente a versão instalada e usar somente comandos disponíveis; auditoria final na etapa 10.

## Etapa 8 — orçamentos (modo Operate)

Formulário compartilhado para categoria ativa, mês, ano e limite mensal. Filtro mensal independente do formulário; ao gravar, navegar para o período do registro confirmado, facilitando localizar a alteração. Lista em ordem alfabética de categoria, com gasto e limite lado a lado quando houver espaço, saldo textual e barra horizontal. Percentual textual pode ultrapassar 100%; a barra fica limitada a 100%. Diferenciar disponível, atingido e ultrapassado também por texto, não só por cor. Sem dados de despesas confirmados, exibir estado de erro ou carregamento, nunca um saldo zero inventado. Layout de duas colunas em telas largas, uma coluna em telas menores. Confirmar exclusão explicitando que despesas não serão apagadas. Reusar Campo, CabecalhoPagina, EstadoDados, MensagemSucesso e ProgressoOrcamento (disponível para o painel da etapa 9).

Revisão estática manual: labels, foco, leitura de valores, quebra de texto, barras acessíveis com aria-valuetext, alvos de toque de pelo menos 44px, estados e preservação dos campos em erro de gravação. A tentativa offline de instalar Impeccable retornou ENOTCACHED; SKILL.md público consultado, mas setup, execução da skill e revisão renderizada permanecem pendentes. Não presumir comandos da versão instalada localmente.

## Etapa 9 — painéis com indicadores reais

Modo Operate: resumo mensal com quatro valores claros, filtro de mês/ano e ação principal de registrar despesa. Gráfico horizontal com valores e percentuais textuais; barras de progresso reaproveitam o componente existente. Saldo só considera gastos das categorias orçadas, e gastos sem limite são mostrados separadamente. Não apresentar saldo como dinheiro em conta. Alertas por categoria continuam visíveis mesmo quando o saldo agregado é positivo. Admin usa três contagens, sem informações individuais; zero é válido. Em celular, seções empilhadas; em telas largas, distribuição e limites lado a lado. Sem biblioteca gráfica nova.

Revisão estática manual: títulos semânticos, label do filtro, foco herdado, contraste da paleta, quebra de valores grandes, barras com equivalentes textuais, estados de erro/vazio e botões de tentativa. Consulta pública da skill Impeccable; instalação offline retornou ENOTCACHED, SKILL.md instalado e setup indisponíveis. Auditoria e inspeção em navegador continuam pendentes.

## Etapa 10 — revisão de qualidade e polimento manual

Mantida a direção Operate e a paleta. Ações primárias, secundárias e destrutivas têm classes compartilhadas no CSS Tailwind, com alvo mínimo de 44px e estado desabilitado legível. Foco segue a navegação do layout e os títulos das abas acompanham a página; controles nativos com largura limitada; indicadores têm duas colunas em larguras intermediárias e quatro apenas em telas maiores. A consulta pausada sem dados recebe mensagem específica; painéis com dados em cache indicam quando a atualização está pausada. Erros têm prioridade sobre carregamento e não viram zeros. Nenhum novo requisito de negócio ou dependência.

Revisão manual estática de login, cadastro, 404, estados de autenticação, painel, categorias, despesas, orçamentos, admin e layout. Contraste calculado dos pares principais: texto/fundo 13,83:1; secundário/branco 7,28:1; branco/primária 6,45:1; erro/branco 7,45:1; atenção/branco 6,54:1; borda de campo/branco 3,61:1. Isso não certifica conformidade WCAG da interface completa. Testar o resultado renderizado e foco real no Windows.

Impeccable: tentativa offline falhou com ENOTCACHED; npm ping falhou com EAI_AGAIN (DNS). Referências públicas do SKILL.md e audit consultadas, mas não há instalação local ou setup executado. Não declarar auditoria da skill concluída. Ver roteiro docs/etapa10-qualidade.md para finalizar com agente compatível e navegador. 184 testes unitários passaram; build, integração e auditoria renderizada pendentes nesta entrega.

## Etapa 11.1 — feedback de cadastro

Manter o layout de autenticação existente (modo Operate). Lista de cinco requisitos abaixo da senha: comprimento e quatro grupos de caracteres. O estado é indicado por símbolo e texto para leitor de tela, não apenas cor; `aria-describedby` associa a lista ao input. Exibir instrução sobre e-mail real; preservar campos em falha e desabilitar durante envio. Login não recebe regras novas de cadastro. Revisão manual estática baseada no SKILL.md público; tentativa offline de instalação da skill retornou ENOTCACHED. Sem execução do launcher, auditoria automatizada ou revisão em navegador neste ambiente.
