# Ritmo — no seu ritmo, do seu jeito

O Ritmo é um cantinho pessoal para Lidia acompanhar movimento e bem-estar com alegria e sem cobranças. A rotina guarda treinos, água e como foi o dia, além de celebrar cada passo com XP e medalhas.

## O que tem por aqui

- Data atual de São Paulo, calendário e navegação pelo histórico.
- Atividades de força, cardio, mobilidade e bem-estar, com criação, edição e exclusão.
- Progresso diário e semanal e sequência calculados com registros reais.
- 10 XP por atividade concluída, níveis e quatro conquistas positivas.
- Contador diário de água, humor e nota opcional.
- Perfil personalizável com foto redimensionada ou avatar ilustrado e cores.
- Salvamento no navegador e adaptador opcional para Firebase Firestore.

## Desenvolvimento

Requer Node.js 20.9 ou superior e npm.

```bash
npm ci
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Valide com:

```bash
npm run lint
npm run build
```

## Dados e Firebase

Por padrão, tudo fica no armazenamento local deste navegador com a chave `ritmo:lidia-gomes:v1`. Uma foto é reduzida para até 360 px e salva como JPEG Base64. Os dados não são enviados a outros usuários.

Para tentar sincronizar com Firestore, configure as quatro variáveis essenciais de `.env.example` no ambiente de build. O GitHub Actions lê Actions Variables e, como alternativa, Secrets com os mesmos nomes. A configuração web `NEXT_PUBLIC_*` aparece no JavaScript público do site; não coloque credenciais de servidor nesse grupo. Firestore usa o documento `routines/lidia-gomes` e precisa de regras de acesso adequadas. O projeto ainda não tem autenticação, portanto não use regras abertas para dados pessoais. Se o serviço remoto não autorizar uma operação, o cache local continua disponível.

## Estrutura

```text
src/
  app/          layout, rota e tokens visuais
  components/   dashboard e controles da rotina
  lib/          modelo, cálculos e adaptadores de armazenamento
docs/
  product/      requisitos e experiência
  architecture/ decisões e fluxo de dados
  design/       paleta, tipografia e componentes visuais
```

O Next.js gera um site estático em `out/`, publicado no GitHub Pages pelo workflow `.github/workflows/deploy.yml`.
