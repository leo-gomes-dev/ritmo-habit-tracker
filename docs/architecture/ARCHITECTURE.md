# Arquitetura

## Stack e apresentação

O Ritmo usa Next.js 15 com App Router, React 19, TypeScript estrito, Tailwind CSS 4, `lucide-react`, Plus Jakarta Sans e Nunito. `RoutineDashboard` controla a experiência interativa; o modelo e os cálculos ficam em `src/lib/routine.ts`.

## Modelo de dados

- `Activity`: id, nome, categoria e turno.
- `Completion`: snapshot da atividade concluída.
- `DayWellness`: água, humor e nota por data.
- `ProfileSettings`: nome editável, miniatura Base64 opcional, avatar e cor.
- `RoutineData`: atividades, mapa de conclusões, mapa de bem-estar e perfil.

## Persistência e sincronização

`RoutineRepository` abstrai leitura e gravação. O adaptador local usa `ritmo:user:v1` e serve como cache imediato e fallback offline. A validação de dados externos ocorre como `unknown` antes da normalização.

`src/lib/firebase/client.ts` inicializa o SDK somente no navegador. As variáveis `NEXT_PUBLIC_FIREBASE_*` podem substituir a configuração web padrão do projeto `ritmo-8dddf`. O Firebase usa Authentication anônima e salva o objeto `RoutineData` em `users/{uid}` no Firestore. A chave do documento vem exclusivamente do UID obtido pelo SDK.

Ao abrir, o repositório entrega primeiro o cache local e em paralelo tenta autenticar e sincronizar. Se não houver alterações locais pendentes, dados remotos válidos atualizam o cache. Caso contrário, a versão local é enviada. Uma fila serializa gravações e um marcador local preserva alterações pendentes entre recargas. O evento de retorno da rede inicia nova sincronização. O cabeçalho informa os estados local, conectando, sincronizado e offline.

As regras em `firestore.rules` restringem cada documento ao usuário autenticado correspondente. O provedor Anonymous deve ser habilitado no Firebase Console e as regras precisam ser publicadas no Firestore. A identidade anônima é específica ao navegador; não há recuperação entre dispositivos sem vinculação de conta.

Analytics é opcional e inicializado apenas no cliente após `isSupported()`, com falhas absorvidas para não interromper o app. O build estático usa a configuração web pública como fallback caso Actions Variables não estejam definidas. Chaves web são públicas por natureza; credenciais administrativas nunca devem ser colocadas em `NEXT_PUBLIC_*`.

## Datas e regras derivadas

A data atual é calculada em `America/Sao_Paulo`. A semana começa na segunda-feira. Sequência, XP, níveis e conquistas são derivados dos registros reais.

## PWA e publicação

`public/manifest.webmanifest` declara nome, idioma, modo standalone, cores e ícones relativos. `PwaRegistrar` registra o Service Worker no escopo do projeto, incluindo `/ritmo-habit-tracker` em produção. Navegações usam rede primeiro com fallback offline; ativos usam cache primeiro. O workflow exporta `out/` e publica pelo GitHub Pages.
