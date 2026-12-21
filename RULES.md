# Regras de Engenharia

Estas regras se aplicam a todas as alterações no código da aplicação e na documentação.

## Next.js App Router

- Mantenha os arquivos de rota em `src/app/`; utilize `page.tsx`, `layout.tsx` e as convenções de rotas suportadas pelo App Router.
- Dê preferência a *Server Components*. Adicione `"use client"` apenas no menor limite necessário que precise de estado, efeitos, manipuladores de eventos ou APIs do navegador.
- Mantenha o acesso a dados e as regras de negócio fora da marcação de apresentação. Coloque a lógica de domínio compartilhada em `src/lib/` e as partes reutilizáveis da interface em `src/components/`.
- Utilize as APIs de navegação e metadados do framework sempre que aplicável. Não acesse variáveis globais exclusivas do navegador durante a renderização no servidor.

## TypeScript

- Preserve `strict: true`. Não utilize `any`, asserções de tipo não verificadas ou comentários de supressão para contornar erros; modele os dados corretamente em vez disso.
- Defina tipos explícitos para objetos de domínio compartilhados e propriedades públicas de componentes. Prefira `unknown` em vez de `any` em fronteiras não confiáveis e faça a devida validação.
- Trate estados vazios, de carregamento e de erro (*empty*, *loading* e *error*) ao introduzir dados assíncronos.

## Tailwind CSS e Interface (UI)

- Utilize utilitários do Tailwind para os estilos dos componentes e a paleta documentada em `docs/design/DESIGN_TOKENS.md`.
- Mantenha os seletores globais em `src/app/globals.css` limitados a reset, tipografia base, variáveis CSS e primitivas compartilhadas. Evite acumular seletores específicos de página nesse arquivo.
- Construa layouts responsivos priorizando dispositivos móveis (*mobile-first*). Inclua estados de foco visíveis, acesso pelo teclado, controles semânticos e nomes acessíveis.
- Evite cores e valores de espaçamento pontuais quando um token documentado ou a escala padrão do Tailwind atenderem à necessidade.

## Qualidade e Escopo

- Mantenha as dependências no mínimo necessário e explique novos pacotes de execução na descrição da alteração.
- Execute `npm run lint` e `npm run build` quando as dependências estiverem instaladas. Atualmente não há um executor de testes automatizados configurado; não afirme cobertura de testes sem adicionar e documentar um.
- Nunca coloque segredos no controle de versão. Não faça commit de arquivos `.env*` além de exemplos explicitamente seguros, nem das pastas `node_modules/` ou `.next/`.
- Atualize a página relevante em `docs/` sempre que o escopo do produto, o fluxo de dados ou os tokens visuais mudarem.
