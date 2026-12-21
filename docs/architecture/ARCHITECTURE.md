# Arquitetura

## Stack e Pontos de Entrada

A aplicação utiliza Next.js 15 (App Router), React 19, TypeScript e Tailwind CSS 4. O arquivo `src/app/layout.tsx` fornece o documento raiz e os metadados; `src/app/page.tsx` é a rota do painel principal (*dashboard*); `src/app/globals.css` importa o Tailwind e atualmente define o tema base e os estilos do painel.

## Responsabilidades das Pastas

```text
src/
  app/          rotas, layouts, metadados, estilos globais
  components/   componentes de interface (UI) reutilizáveis
  lib/          tipos de domínio, funções auxiliares puras, lógica compartilhada
public/         imagens estáticas, ícones e outros ativos
docs/
  product/      escopo e requisitos do produto
  architecture/ organização técnica e fluxo de dados
  design/       tokens visuais e padrões de interface
```

Mantenha a composição das rotas em `app/`; extraia um componente quando ele tiver uma responsabilidade distinta ou for reutilizado. Mantenha cálculos puros (como totais de conclusão) em `lib/` quando precisarem de reutilização ou testes focados. Não crie abstrações para marcações de uso único sem um benefício claro.

## Fluxo de Dados Atual

`page.tsx` é um *Client Component* porque o MVP utiliza estado do React e eventos de formulário. Ele inicializa uma lista de hábitos de exemplo, alterna o valor `done` de um hábito, calcula a contagem de concluídos e o progresso a partir dessa lista e adiciona um novo nome válido enviado. O estado fica apenas em memória; recarregar a página restaura os dados de exemplo. A sequência (*streak*) e a data na interface atual são apenas exemplos visuais, e não dados de domínio calculados.

## Caminho de Evolução

Quando a persistência for introduzida, defina primeiro os registros tipados de domínio e a semântica de datas em `src/lib/`. Adicione uma camada de armazenamento ou serviço nessa pasta, mantenha os componentes de interface focados na renderização e nas ações do usuário e torne explícitos os estados de carregamento e erro (*loading/error*). Utilize *Server Components* para futuras leituras vindas do servidor sempre que possível, isolando apenas os controles interativos como *Client Components*. Documente qualquer alteração nesse fluxo antes de introduzir autenticação ou armazenamento remoto.

## Fluxo de Estilização

O Tailwind é carregado em `src/app/globals.css` por meio de `@import "tailwindcss"`. Variáveis CSS globais atualmente fornecem a paleta da marca e as regras base. Consulte `docs/design/DESIGN_TOKENS.md` para obter os valores oficiais e orientações sobre como mapeá-los nos tokens de tema do Tailwind.
