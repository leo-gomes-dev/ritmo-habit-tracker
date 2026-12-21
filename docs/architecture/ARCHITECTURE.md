# Arquitetura

## Stack e implantação

O Ritmo usa Next.js 15 com App Router, React 19, TypeScript estrito, Tailwind CSS 4 e `lucide-react`. O Next.js exporta arquivos estáticos para `out/`; o GitHub Actions instala dependências, executa lint e build e publica esse artefato no GitHub Pages.

## Organização

```text
src/
  app/          rota, layout, metadados e estilos globais
  components/   painel interativo e componentes de interface
  lib/
    routine.ts  modelo de domínio e funções puras de calendário/progresso
    storage/    contrato e implementações de persistência
docs/
  product/      objetivos, fluxos e regras de produto
  architecture/ arquitetura e decisões técnicas
  design/       tokens e padrões visuais
```

`page.tsx` encaminha para o `RoutineDashboard`, o limite interativo que controla formulário, seleção de data e estados visuais. O domínio de rotina e os cálculos permanecem em `src/lib/routine.ts`.

## Modelo de dados

- `Activity`: identificador, nome, categoria e turno definidos na rotina atual.
- `Completion`: snapshot do identificador, nome e categoria da atividade concluída.
- `RoutineData`: definições atuais e mapa `completions` de chave de data ISO para snapshots concluídos.

O snapshot mantém o histórico legível quando uma atividade atual é renomeada ou removida. A conclusão é identificada pela combinação de atividade e data.

## Datas e cálculos

A data atual é obtida com `Intl.DateTimeFormat` no fuso `America/Sao_Paulo`. As datas selecionadas são chaves `YYYY-MM-DD`; deslocamentos e comparações semanais usam UTC para evitar alterações por fuso ou horário de verão. O resumo semanal sempre calcula segunda a domingo da semana atual. A sequência parte de hoje quando há conclusão hoje; caso contrário verifica a partir de ontem e conta dias consecutivos com ao menos um registro.

## Repositório de persistência

`RoutineRepository` expõe `load()` e `save()` assíncronos e informa o modo ativo. `LocalStorageRoutineRepository` é o padrão e usa a chave versionada `ritmo:lidia-gomes:v1`. A leitura valida o formato básico e devolve uma rotina inicial quando não há valor ou o JSON está inválido.

Quando `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID` e `NEXT_PUBLIC_FIREBASE_APP_ID` estão presentes no build, `FirebaseRoutineRepository` usa Firestore no documento `routines/lidia-gomes`. Ele também mantém o cache local; falhas remotas voltam ao cache para preservar o uso local. O SDK é inicializado somente no navegador.

O Firebase Web config é público e incorporado ao JavaScript estático. Não colocar credenciais administrativas ou service account em variáveis `NEXT_PUBLIC_*`. O projeto Firebase precisa definir regras de leitura e gravação adequadas. Como o produto não tem autenticação, a ativação de Firestore deve vir acompanhada de uma estratégia de acesso segura; o app não tenta abrir regras automaticamente.

O workflow aceita os valores em GitHub Actions Variables ou Secrets com o mesmo nome. Variáveis ausentes deixam o build no modo local. O arquivo `.env.example` lista a configuração suportada sem valores reais.

## Estados e limitações

O painel aguarda hidratação para escolher a data correta e carregar dados no navegador. Sem Firebase, os dados existem apenas no navegador e dispositivo em que foram criados. Em configuração Firebase sem regras compatíveis, a cópia local continua funcionando; os dados não são sincronizados até o Firestore autorizar as operações.
