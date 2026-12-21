# Ritmo — no seu ritmo, do seu jeito

O Ritmo ajuda qualquer pessoa a acompanhar treinos, água e bem-estar com leveza. Personalize seu nome e avatar, registre sua rotina e veja sua evolução com XP e medalhas.

## Recursos

- Data atual de São Paulo, navegação pelo calendário e histórico.
- Atividades de força, cardio, mobilidade e bem-estar com criação, edição e exclusão.
- Progresso diário e semanal, sequência, níveis e conquistas calculados pelo histórico.
- Registro diário de água, humor e nota opcional.
- Perfil editável com nome, foto redimensionada ou avatar ilustrado.
- Cache local imediato e sincronização opcional com Firebase Authentication anônimo e Cloud Firestore.
- Instalação como PWA e acesso ao app shell offline.

## Desenvolvimento

Requer Node.js 20.9 ou superior e npm.

```bash
npm ci
npm run dev
```

Valide as alterações com `npm run lint` e `npm run build`.

## Firebase e dados

Os dados são armazenados inicialmente no navegador sob a chave `ritmo:user:v1`. Com Firebase disponível, o app autentica anonimamente cada navegador e sincroniza o documento `users/{uid}` no Cloud Firestore. O cache local continua funcionando sem conexão e as alterações pendentes são enviadas quando a rede retorna. O indicador no perfil informa o estado atual.

As variáveis `NEXT_PUBLIC_FIREBASE_*` estão listadas em `.env.example`. Crie `.env.local` para substituir os valores padrão do projeto `ritmo-8dddf`; esse arquivo é ignorado pelo Git. Valores `NEXT_PUBLIC_*` ficam visíveis no bundle público e não devem conter credenciais administrativas.

No Firebase Console, habilite o provedor **Anonymous** em Authentication e publique as regras de [firestore.rules](firestore.rules). As regras limitam leitura e gravação ao UID autenticado. A autenticação anônima cria uma identidade por navegador; os dados só acompanham outro dispositivo se houver uma forma adicional de vincular ou recuperar a conta.

## PWA e publicação

Em Android/Chrome, use **Instalar app** quando o botão aparecer. No Safari do iPhone ou iPad, escolha **Compartilhar > Adicionar à Tela de Início**. O app shell e os ativos em cache podem abrir offline; os dados são sempre gravados localmente e sincronizados com a nuvem quando houver conexão.

O build estático é publicado no GitHub Pages em <https://leo-gomes-dev.github.io/ritmo-habit-tracker/>. O workflow `.github/workflows/deploy.yml` executa instalação, lint, build e deploy da pasta `out`.
