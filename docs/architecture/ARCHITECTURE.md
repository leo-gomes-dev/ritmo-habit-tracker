# Arquitetura

## Stack e apresentação

O Ritmo usa Next.js 15 com App Router, React 19, TypeScript estrito, Tailwind CSS 4, `lucide-react`, `Plus Jakarta Sans` e `Nunito`. As fontes são carregadas com `next/font/google`. `RoutineDashboard` concentra os controles interativos; o modelo, as datas e os cálculos ficam em `src/lib/routine.ts`.

## Modelo de dados

- `Activity`: id, nome, categoria e turno da rotina atual.
- `Completion`: snapshot do id, nome e categoria registrados como feitos.
- `DayWellness`: copos de água, humor opcional e nota curta opcional por data.
- `ProfileSettings`: miniatura Base64 opcional, desenho do avatar e cor.
- `RoutineData`: atividades, mapa de conclusões, mapa de bem-estar e perfil.

As conclusões guardam snapshots para que o histórico continue legível se uma atividade for editada ou excluída. Água e humor usam a mesma chave de data `YYYY-MM-DD`.

## Datas e regras derivadas

A data atual é calculada em `America/Sao_Paulo`. Chaves ISO e aritmética UTC mantêm a navegação estável. A semana atual começa na segunda-feira. A sequência atual conta dias consecutivos com pelo menos uma conclusão. O total de XP é o número de conclusões históricas multiplicado por 10; o nível avança a cada 100 XP. Medalhas são derivadas dos dados históricos e não são contadores gravados separadamente.

## Persistência e migração

`RoutineRepository` define `load()` e `save()`. O adaptador local usa `ritmo:lidia-gomes:v1`. A normalização valida atividades, conclusões, humor, água e perfil. Registros antigos que ainda não tenham `wellness` ou `profile` são carregados com valores padrão, preservando rotina e histórico existentes.

O adaptador Firestore é criado quando as quatro variáveis `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID` e `NEXT_PUBLIC_FIREBASE_APP_ID` existem durante o build. Usa `routines/lidia-gomes` e conserva cache local. Configuração Firebase não é segredo de servidor; nunca inserir service account em `NEXT_PUBLIC_*`. Regras Firestore precisam autorizar acesso com segurança. Sem autenticação, não se deve abrir leitura e escrita publicamente para um perfil pessoal.

A foto escolhida é decodificada no navegador, reduzida proporcionalmente para até 360 px e codificada como JPEG com qualidade controlada antes de entrar no modelo. A seleção também aceita desenho e cor para não depender de foto.

## Fluxo de interface

O dashboard seleciona a data e carrega o repositório no cliente. Interações atualizam a tela e salvam o modelo completo. A celebração é uma mensagem breve com elementos CSS, sem conteúdo essencial transmitido só por animação; `prefers-reduced-motion` remove transições e confetes animados.

## PWA e modo offline

`public/manifest.webmanifest` declara nome, idioma, modo standalone, cores e ícones relativos ao próprio manifest. `layout.tsx` adiciona o link do manifest, `themeColor`, metadados Apple Web App e o Apple touch icon. Os caminhos de metadados e registro do Service Worker incluem `/ritmo-habit-tracker` apenas no build de produção; em desenvolvimento usam a raiz.

`PwaRegistrar` registra `public/sw.js` com escopo explícito do app. O Service Worker pré-armazena a navegação inicial, manifest e ícones. Navegações seguem network-first e usam a última página do app shell em caso de falha; scripts, estilos, fontes e imagens usam cache-first e são armazenados após resposta válida. A ativação remove versões antigas do cache Ritmo.

Chrome apresenta o botão de instalação quando emite `beforeinstallprompt`. O Safari em iOS não emite esse evento; nesse caso o app mostra a instrução de compartilhamento e adição à Tela de Início. A instalação e o cache offline não substituem Firestore: os registros locais continuam no localStorage, e sincronização remota depende de rede e regras Firebase.

## Build e publicação

O Next.js exporta `out/` estaticamente. O workflow do GitHub Pages fornece as variáveis Firebase opcionais de Actions Variables ou Secrets e executa instalação, lint, build e publicação. Sem as quatro variáveis essenciais, a saída usa armazenamento local.
