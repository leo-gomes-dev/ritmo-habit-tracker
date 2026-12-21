# Requisitos do Produto: Ritmo

## Resumo

O Ritmo é um web app de rotina pessoal para acompanhar treinos, hidratação, humor e energia. A experiência celebra o movimento com leveza: descanso e ritmos diferentes fazem parte da rotina, sem cobranças pesadas.

## Público e objetivos

Qualquer pessoa pode criar um perfil local com nome e avatar próprios. O produto deve funcionar no celular, guardar registros por data e sincronizar entre sessões no mesmo dispositivo, com opção de nuvem vinculada a uma identidade Firebase anônima.

- Criar, editar, excluir e concluir atividades.
- Mostrar progresso diário, semanal, sequência e histórico real.
- Registrar água, humor e nota opcional por data.
- Calcular XP, níveis e conquistas a partir das conclusões.
- Permitir personalizar nome, foto ou avatar.
- Instalar como PWA e manter o app utilizável offline.
- Sincronizar dados com Firestore quando a rede e a configuração permitirem.

## Regras de experiência

- Conclusões, água, humor e nota pertencem à data selecionada.
- Cada copo registrado conta para uma referência visual; a meta é um convite.
- Cada conclusão vale 10 XP; os níveis avançam a cada 100 XP.
- Sequência zero não é apresentada como falha.
- A foto é reduzida no navegador antes de ser salva no perfil.
- O nome inicial é neutro e editável. Nenhum nome pessoal vem fixado no produto.
- Dados locais são atualizados imediatamente. A sincronização na nuvem usa autenticação anônima e grava somente em `users/{uid}`.
- O estado da sincronização é apresentado como local, conectando, sincronizado ou offline.
- Em falha de rede, os registros permanecem no localStorage e mudanças pendentes são reenviadas quando a conexão voltar.
- Cada navegador recebe um UID anônimo. Sem vinculação de conta, esse UID não recupera automaticamente os dados em outro dispositivo.
- O Service Worker oferece app shell offline. `prefers-reduced-motion` reduz as animações.

## Segurança e critérios de aceite

- As regras Firestore permitem acesso apenas quando `request.auth.uid` corresponde ao UID do documento.
- Authentication com provedor anônimo precisa estar habilitado no projeto Firebase.
- Sem acesso ao Firebase, o app continua salvando e carregando dados locais.
- Perfil, atividades, conclusões, hidratação e humor são serializados no documento do usuário.
- Build estático não inicializa Analytics durante prerenderização; no navegador, `isSupported()` protege a inicialização.
- Manifest, ícones e Service Worker funcionam na raiz local e no subcaminho do GitHub Pages.
