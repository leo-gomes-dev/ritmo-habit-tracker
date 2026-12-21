# Diretrizes do Repositório

## Estrutura do Projeto

Este repositório é uma aplicação Next.js 15 com App Router. Os pontos de entrada de rotas e metadados do documento pertencem a `src/app/`; `page.tsx` renderiza o painel de hábitos, `layout.tsx` define o HTML raiz e `globals.css` mantém os estilos globais. Coloque componentes de interface (UI) reutilizáveis em `src/components/`, funções auxiliares puras e tipos de domínio compartilhados em `src/lib/` e ativos estáticos em `public/`. O escopo do produto, a arquitetura e os tokens visuais estão documentados em `docs/`.

## Comandos de Desenvolvimento

Execute a partir da raiz do repositório:

- `npm install` instala as dependências.
- `npm run dev` inicia a aplicação localmente em `http://localhost:3000`.
- `npm run lint` executa o ESLint.
- `npm run build` valida e gera a compilação de produção.
- `npm start` serve a compilação de produção.

## Convenções de Código

Utilize TypeScript estrito e componentes React funcionais. Mantenha os componentes pequenos e focados; extraia interfaces e lógicas compartilhadas em vez de sobrecarregar o arquivo da rota. Utilize PascalCase para componentes e tipos, camelCase para valores e funções e nomes descritivos. Dê preferência a HTML semântico, rótulos acessíveis e comportamento nativo de formulários. Utilize utilitários do Tailwind para estilização em nível de componente; mantenha o CSS global para resets, tokens de tema e regras verdadeiramente globais. Siga a configuração do ESLint do projeto e execute `npm run lint` após as alterações.

## Validação e Testes

Ainda não há um framework de testes automatizados configurado. Para alterações de comportamento, verifique manualmente o fluxo afetado no navegador. Execute `npm run lint` e `npm run build` antes de propor uma alteração. Caso adicione testes, introduza um executor de testes e um script npm, documente-os aqui e utilize nomes descritivos como `*.test.ts` ou `*.test.tsx`.

## Commits e Pull Requests

Utilize títulos de commit curtos e no imperativo em inglês, acompanhando o histórico existente (por exemplo, `Add responsive habit tracker styling`). Mantenha os commits bem delimitados. Um pull request deve resumir o impacto para o usuário, listar os comandos de validação e seus resultados, vincular uma issue relevante quando disponível e incluir capturas de tela para alterações visuais.

## Configuração e Segurança

Nunca faça commit de segredos, arquivos de ambiente locais, dependências ou saídas de build. Armazene as configurações necessárias em variáveis de ambiente e forneça apenas valores fictícios seguros em `.env.example`. Consulte `RULES.md` para ver as restrições de implementação.

- Salve todos os arquivos estritamente em UTF-8 sem BOM e utilize ícones SVG (como Lucide React) em vez de emojis crus no código-fonte.
