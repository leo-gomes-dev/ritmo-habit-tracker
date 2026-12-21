# Tokens de Design

## Direção visual

O Ritmo deve parecer alegre, atual e acolhedor para uma adolescente. A interface convida ao movimento e comemora pequenas vitórias, sem linguagem de cobrança, metas punitivas ou comparações. Use cartões leves, cantos arredondados, sombras discretas coloridas e ilustrações em SVG do `lucide-react`.

## Paleta

| Token CSS | Valor | Uso |
| --- | --- | --- |
| `--canvas` | `#FAF8FF` | Fundo lilás muito claro |
| `--surface` | `#FFFFFF` | Cartões, diálogos e campos |
| `--ink` | `#231F36` | Texto principal |
| `--muted` | `#6E6A86` | Texto de apoio e metadados |
| `--primary` | `#7C5DFA` | Marca, ações, foco e progresso de XP |
| `--primary-soft` | `#EFEBFF` | Destaques e fundos suaves de roxo |
| `--mint` | `#10B981` | Atividades concluídas e estado positivo |
| `--mint-soft` | `#D1FAE5` | Fundos de conclusão |
| `--coral` | `#FF7A6B` | Sequência, carinho e pequenos destaques |
| `--sun` | `#FBBF24` | Estrelas, pontos e medalhas |
| `--line` | `#EAE6F8` | Bordas e divisórias delicadas |

As cores são definidas em `src/app/globals.css`. Preserve os valores dos tokens e prefira suas variáveis a cores avulsas.

## Tipografia

`Plus Jakarta Sans` é carregada por `next/font/google` para títulos e números de destaque. `Nunito` é a fonte do corpo, dos controles e da interface, com desenho arredondado e legível. Use pesos fortes com moderação para títulos curtos e chamadas. Não use Georgia ou estilo editorial serifado.

## Forma, espaço e componentes

- Use cartões claros, bordas finas, sombras coloridas muito suaves e raios entre 12 e 20 px.
- Mantenha botões grandes o bastante para toque, foco visível e rótulo acessível.
- Em telas estreitas, empilhe cartões de água e humor e mantenha atividades fáceis de tocar.
- Use ícones SVG do `lucide-react`; não introduza emojis crus na interface ou no código.
- As medalhas bloqueadas permanecem legíveis e discretas, sem aparência de punição.

## Movimento e tom

Use transições rápidas, celebrações pequenas e confetes sutis ao concluir uma atividade. Respeite `prefers-reduced-motion`, removendo animações quando a pessoa solicitar movimento reduzido. Escreva em português brasileiro, com frases positivas e leves como “Bora se movimentar!”, “Minha rotina de hoje” e “Sua evolução”. Evite cobrança por metas ou sequências.
