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
