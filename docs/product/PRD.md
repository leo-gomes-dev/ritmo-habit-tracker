# Requisitos do Produto: Ritmo Habit Tracker

## Resumo do Produto

O Ritmo ajuda as pessoas a construírem uma rotina diária constante por meio de uma lista de hábitos tranquila e sem atritos. O produto prioriza pequenas ações, progresso visível e consistência, sem a pressão de sequências ininterruptas (*streaks*).

## Problema e Público-Alvo

Pessoas que desejam manter uma rotina gerenciável costumam ter dificuldade para lembrar das ações diárias e visualizar seu progresso. O Ritmo é voltado para indivíduos que buscam um rastreador de hábitos pessoal simples, sem configurações complexas ou competição social.

## Objetivos do MVP

- Exibir um painel diário focado, com data, rotina, contagem de concluídos e indicador de progresso.
- Apresentar um conjunto inicial de hábitos com rótulos e sugestões de período do dia.
- Permitir que o usuário marque um hábito como concluído ou não concluído e atualize imediatamente o progresso diário.
- Permitir que o usuário adicione um hábito durante a sessão atual.
- Funcionar bem em telas estreitas de dispositivos móveis e em desktops, com controles acessíveis pelo teclado.

## Limites do MVP

O MVP atual é um protótipo executado no lado do cliente (*client-side*). Os exemplos de hábitos e as edições ficam armazenados apenas no estado do componente e são redefinidos ao recarregar a página. Contas de usuário, sincronização na nuvem, armazenamento local persistente, edição ou exclusão de hábitos, lembretes, histórico, análises, colaboração e integrações estão fora do escopo. A exibição de sequência (*streak*) e data é apenas ilustrativa e não deve ser tratada como dado calculado do usuário.

## Fluxo Principal

1. Abrir o painel e revisar os hábitos do dia.
2. Alternar o estado dos hábitos conforme forem concluídos e acompanhar a atualização da contagem e do progresso.
3. Digitar o nome de um hábito e enviar para adicioná-lo à lista de hoje.
4. Recarregar a página restaura o estado inicial neste protótipo.

## Critérios de Aceite

- O painel é renderizado em português e se adapta às larguras de dispositivos móveis e desktops.
- Alternar qualquer hábito atualiza seu estado visual e o resumo de conclusão sem navegação de página.
- Envios vazios ou contendo apenas espaços em branco não criam um hábito.
- Um nome válido enviado aparece na lista e o campo de entrada é limpo.
- Os controles possuem nomes acessíveis e podem ser utilizados pelo teclado.

## Considerações Futuras

Antes de adicionar persistência, defina um modelo estável de hábitos e conclusões, o comportamento de data e fuso horário e um caminho de migração. Mantenha a primeira implementação durável simples e informe claramente quando os dados forem armazenados local ou remotamente.
