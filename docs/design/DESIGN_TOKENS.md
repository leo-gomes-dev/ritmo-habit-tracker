# Tokens de Design

O Ritmo utiliza uma base neutra, suave e acolhedora, com tons de verde botânico para indicar progresso e detalhes discretos em âmbar. Mantenha o contraste legível e evite introduzir cores arbitrárias quando um token já atender à necessidade.

## Paleta de Cores

| Token | Valor | Uso |
| --- | --- | --- |
| `paper` | `#F7F8F4` | Fundo da aplicação |
| `surface` | `#FFFFFF` | Cards e linhas de hábitos |
| `ink` | `#1C2B25` | Texto principal |
| `muted` | `#77847B` | Texto de apoio |
| `green` | `#256B50` | Marca e destaque principal |
| `green-soft` | `#E6F2E9` | Estados concluídos e preenchimentos suaves |
| `line` | `#E8EBE5` | Divisórias e bordas sutis |
| `amber` | `#DF9951` | Pequenos detalhes decorativos |

As variáveis CSS existentes `--paper`, `--ink`, `--muted` e `--green` estão definidas em `src/app/globals.css`. Ao utilizar utilitários do Tailwind para esses valores, exponha-os por meio dos tokens `@theme` do Tailwind CSS 4 na folha de estilos global (por exemplo, `--color-paper`) e dê preferência a classes como `bg-paper` e `text-ink`.

## Tipografia

Utilize uma pilha de fontes *sans-serif* legível do sistema para os textos da interface. Utilize Georgia ou uma fonte serifada compatível para títulos editoriais grandes e destaques numéricos selecionados. Mantenha os textos do corpo confortáveis e concisos; use rótulos pequenos em caixa alta com espaçamento entre letras com moderação apenas para metadados de seção, nunca para instruções essenciais.

## Formas, Espaçamento e Layout

- Utilize um ritmo de espaçamento consistente baseado na escala padrão do Tailwind; reserve espaçamentos maiores para a separação entre seções.
- Utilize cantos arredondados médios para linhas e controles, e cantos maiores para cards de destaque. Mantenha as bordas sutis e as sombras suaves.
- Centralize o conteúdo principal em uma coluna delimitada, preserve espaços em branco generosos e empilhe ou compacte painéis secundários em telas estreitas.
- Utilize preenchimento verde e um ícone de marcação (*check*) para comunicar a conclusão; não dependa apenas da cor.

## Estados de Interação

Forneça estados visíveis de *hover* e foco pelo teclado. Torne as linhas clicáveis e os botões de formulário grandes o suficiente para o toque. Mantenha as transições curtas e discretas. Respeite as preferências de movimento reduzido (*reduced-motion*) ao adicionar animações. Símbolos decorativos devem ficar ocultos para tecnologias assistivas quando não transmitirem um significado único.
