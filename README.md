# Ritmo â€” Habit Tracker

Um aplicativo leve para acompanhar hábitos diários, manter sequências e celebrar progresso constante.

## Tecnologias

- Next.js 15 com App Router
- TypeScript
- Tailwind CSS 4
- React 19

## Começar

Requer Node.js 20.9 ou superior e npm.

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Para gerar a versão de produção, use `npm run build` e `npm start`.

## Estrutura

```text
src/
  app/
    globals.css   # estilos globais e tema
    layout.tsx    # layout raiz e metadados
    page.tsx      # painel e interação de hábitos
  components/     # componentes reutilizáveis
  lib/            # utilitários e lógica compartilhada
```

Os hábitos de exemplo ficam em memória nesta primeira versão e voltam ao estado inicial ao recarregar a página.
