# Requisitos do Produto: Ritmo

## Resumo

O Ritmo é um web app pessoal para acompanhar treinos, água, humor e energia. O produto celebra movimento e autocuidado com leveza: descanso e ritmos diferentes fazem parte da rotina, e os indicadores não servem para pressionar.

## Público e necessidade

Para quem precisa organizar atividades que gosta, lembrar de se hidratar e registrar como se sentiu. A experiência deve ser acolhedora, fácil de entender e funcionar bem em dispositivos móveis.

## Objetivos

- Abrir na data atual de São Paulo e navegar por datas anteriores ou futuras.
- Criar, editar, excluir e concluir atividades com categoria e turno.
- Mostrar progresso do dia, semana atual (segunda a domingo), sequência e histórico real.
- Conceder 10 XP por atividade concluída, calcular níveis e mostrar medalhas por conquistas.
- Registrar até oito copos de água por dia, humor e uma nota opcional.
- Permitir personalizar o avatar com foto ou desenho e cor.
- Persistir dados no dispositivo e permitir Firestore opcional.
- Permitir instalar o Ritmo como PWA em Android/Chrome e iOS/Safari e abrir o app shell quando estiver sem conexão.
- Usar linguagem leve, celebrações sutis e respeito a movimento reduzido.

## Regras de experiência

- Conclusões, água, humor e nota pertencem à data selecionada e aparecem no histórico.
- Cada copo registrado conta para uma referência visual de oito; a meta é um convite, nunca um requisito de sucesso.
- O humor pode ser “Cheia de energia”, “Bem”, “Cansada” ou “Orgulhosa”; a nota é opcional.
- Cada conclusão vale 10 XP. O total é derivado do histórico para evitar recompensas duplicadas; retirar uma conclusão também retira seus pontos.
- Os níveis sobem a cada 100 XP e têm nomes positivos. Medalhas são permanentes quando a condição é encontrada no histórico: primeira atividade, três dias consecutivos, cinco dias ativos em uma semana ou meta de água em algum dia.
- A sequência não deve ser apresentada como falha quando é zero; o texto enfatiza movimento sem pressa.
- O avatar aceita foto de imagem até 10 MB, reduzida no navegador a no máximo 360 px e JPEG antes de ser salva. Há opções ilustradas e cores, e a foto pode ser removida.
- Uma imagem de perfil é dado pessoal: o app não compartilha a foto com outros usuários. Com Firestore configurado, o perfil e a imagem também podem ir para o documento pessoal; isso requer regras seguras.
- A celebração ao concluir atividade ou alcançar a meta de água é breve e desaparece sozinha. A preferência `prefers-reduced-motion` reduz animação.
- No Chrome/Android, mostrar “Instalar app” quando `beforeinstallprompt` estiver disponível. No Safari do iOS, orientar “Compartilhar > Adicionar à Tela de Início” fora do modo standalone.
- O Service Worker tem escopo da pasta do projeto: no Pages, `/ritmo-habit-tracker/`; em desenvolvimento, `/`. Navegações usam rede primeiro e shell em cache como fallback offline; ativos estáticos usam cache primeiro.

## Fora de escopo

Não há autenticação, rede social, competição, prescrição de exercícios, diagnóstico de saúde ou integração com dispositivos. O painel oferece organização pessoal, não aconselhamento médico.

## Critérios de aceite

- O painel seleciona a data de São Paulo no primeiro carregamento e todos os registros são separados por data.
- Atividades suportam CRUD e estados concluídos independentes por data.
- O resumo semanal e a sequência refletem os registros; XP, nível e medalhas são derivados sem valores ilustrativos.
- Água, humor, nota e avatar permanecem após recarregar a página.
- Dados da versão anterior em `ritmo:lidia-gomes:v1` mantêm atividades e conclusões; campos novos recebem valores padrão.
- Sem configuração Firebase, o app usa localStorage. Com a configuração presente, tenta Firestore e mantém cache local.
- UI responsiva, acessível por teclado, em português e com suporte a movimento reduzido.
- Manifest, ícones instaláveis e Service Worker usam caminhos compatíveis com export estático e subcaminho do GitHub Pages.
- Após abrir uma vez, o app shell e os ativos essenciais estão disponíveis sem rede; os dados locais continuam gravando no localStorage.
