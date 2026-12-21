# Ritmo — rotina de treinos

O Ritmo é um painel pessoal de acompanhamento de treinos e bem-estar para Lidia Gomes. Acompanhe atividades por dia, veja o progresso semanal e revisite os registros concluídos.

## Funcionalidades

- Abertura automática na data atual de São Paulo, com calendário e navegação entre dias.
- Atividades iniciais de força, cardio, mobilidade e bem-estar.
- Criação, edição, exclusão e conclusão diária de atividades com categoria e turno.
- Progresso diário, resumo de segunda a domingo e sequência calculados pelos registros salvos.
- Histórico dos dias concluídos, com acesso rápido à rotina daquela data.
- Persistência local imediata e adaptador opcional para Firebase Firestore.

## Desenvolvimento

Requer Node.js 20.9 ou superior e npm.

```bash
npm ci
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Antes de publicar, execute:

```bash
npm run lint
npm run build
```

## Armazenamento

Sem configuração Firebase, os dados ficam no `localStorage` do navegador, sob a chave `ritmo:lidia-gomes:v1`. Eles permanecem nesse dispositivo e navegador.

Para habilitar Firestore, preencha as variáveis `NEXT_PUBLIC_FIREBASE_*` listadas em `.env.example`. O workflow do GitHub Pages lê primeiro as variáveis do repositório e, como alternativa, os secrets com os mesmos nomes. Como essas variáveis são incorporadas no site estático, use apenas a configuração web pública do Firebase, nunca credenciais de servidor.

O adaptador lê e grava o documento `routines/lidia-gomes`. As regras de segurança do Firestore precisam autorizar esse documento para que a nuvem funcione. A aplicação não inclui autenticação; não use regras abertas para dados pessoais. Se a leitura ou gravação remota falhar, o aplicativo mantém o cache local e continua utilizável.

## Estrutura

```text
src/
  app/          rota principal, layout e tema
  components/   painel interativo de rotina
  lib/          modelo de rotina, datas e repositórios de armazenamento
docs/
  product/      requisitos de produto
  architecture/ arquitetura e fluxo de dados
  design/       tokens visuais
```

O site é exportado estaticamente pelo Next.js e publicado no GitHub Pages pelo workflow em `.github/workflows/deploy.yml`.
