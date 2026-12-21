# Requisitos do Produto: Ritmo

## Resumo

O Ritmo é um web app pessoal para Lidia Gomes acompanhar uma rotina de treinos e bem-estar. O produto oferece um plano diário flexível, registros por data e sinais simples de consistência, sem comparação social ou pressão por desempenho.

## Público e necessidade

Lidia precisa organizar atividades físicas e cuidados pessoais, marcar o que realizou e consultar sua evolução. O painel deve tornar a rotina fácil de ajustar e permitir que o histórico continue disponível depois de fechar ou recarregar a página.

## Objetivos

- Abrir automaticamente na data atual de São Paulo e oferecer navegação por dias e calendário.
- Incluir exemplos de treino de força, cardio/caminhada, alongamento e hidratação.
- Permitir adicionar, editar e excluir atividades, definindo nome, categoria e turno.
- Marcar e desmarcar a conclusão de cada atividade na data selecionada.
- Calcular o progresso diário, os dias ativos da semana atual (segunda a domingo) e a sequência com base nos registros reais.
- Exibir histórico por data e permitir abrir qualquer dia registrado.
- Salvar imediatamente no dispositivo e permitir ativar Firestore com configuração explícita.

## Fora de escopo

O produto não inclui autenticação, compartilhamento, lembretes, prescrição de exercícios, integração com dispositivos ou aconselhamento médico. A configuração Firestore é opcional e exige regras seguras preparadas no projeto Firebase; não é criado um sistema de identidade.

## Fluxos principais

1. Ao abrir o painel, a data corrente é calculada no fuso `America/Sao_Paulo`, e a rotina é carregada do repositório configurado.
2. Lidia navega entre datas pelo calendário, pelos botões anterior/próximo ou pelos dias da semana.
3. Ela conclui uma atividade; o registro daquela data é atualizado e os indicadores são recalculados.
4. Ela cria, edita ou exclui uma atividade da rotina. Registros históricos guardam uma cópia do nome e da categoria concluídos.
5. Ao selecionar uma data do histórico, a rotina abre naquele dia.

## Regras de produto

- As datas são chaves `AAAA-MM-DD`; operações de calendário usam dias UTC para evitar deslocamentos de horário de verão, e a data corrente usa São Paulo.
- O indicador semanal cobre a semana corrente de segunda a domingo, mesmo ao consultar outra data.
- A sequência conta dias consecutivos com ao menos uma atividade concluída; se hoje ainda não houver conclusão, começa a verificar pelo dia anterior.
- Apagar uma atividade remove sua definição atual, mas preserva o snapshot de nome e categoria no histórico.
- A rotina sem atividades é válida; nesse caso o progresso diário é zero.
- Uma falha do Firestore conserva a cópia local. A interface identifica se está no modo local ou se há configuração Firebase ativa.

## Critérios de aceite

- Data atual, calendário, navegação anterior/próximo e datas de histórico funcionam sem recarregar a página.
- Atividades podem ser adicionadas, editadas e excluídas com nome obrigatório, categoria e turno.
- Conclusões são independentes por data e permanecem após recarregar o navegador.
- Semana e sequência refletem os registros persistidos, sem valores de demonstração.
- A interface possui rótulos acessíveis, estados de foco visíveis e layout responsivo.
- Sem variáveis Firebase, o app funciona somente com localStorage.
