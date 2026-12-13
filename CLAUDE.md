# LUI — Limpeza Urbana Inteligente

App Angular 22 único com três perfis: **motorista** (app mobile da jornada), **agente de tráfego** (painel) e **administrador** (painel de administração operacional). Hoje é só front-end: a "API" é simulada no navegador.

## Comandos
- `npm install` e depois `npm start` (abre em http://localhost:4200)
- `npm run build` para compilar (saída em `dist/`)
- Qualquer matrícula e senha entram; o primeiro acesso cria o usuário. A tela de login tem "Entrar como" (Motorista, Agente de tráfego ou Administrador), que vale só para matrícula nova.

## Stack e convenções
- Angular 22 zoneless, componentes standalone, signals, Tailwind CSS 4.
- Painel do tráfego: Tailwind e classes utilitárias em `src/styles.css` (`cartao`, `btn`, `chip`, `campo`...).
- App do motorista (`src/app/motorista`): HTML, SCSS e imagens ORIGINAIS do app operação, com tema em `src/app/styles/_theme.scss` e estilos globais em `src/motorista.scss`.
  **Não reescrever essas telas em Tailwind nem mudar o visual**: o usuário exigiu fidelidade total ao app original. Só a ligação com dados pode mudar.
- Administração (`src/app/administracao`, rota `/administracao`): tradução do projeto React `LUI-Administracao-isolada`. O CSS original está em `src/administracao.css` (classes `admin-*`, global, sem mudanças; ao final há um bloco "Acréscimos da integração"). Os componentes shadcn viraram as diretivas `luiButton/luiBadge/luiInput/luiTextarea/luiLabel` (`ui/ui.ts`, mesmas classes + `tailwind-merge`). Gráficos: Chart.js (`grafico/`), no lugar do Recharts. **Não reescrever o visual**: manter fidelidade ao original.
- O login (`src/app/motorista/pages/login`) é o do app operação e serve aos três perfis.
- Não existem advertências nem suspensões no sistema (removidas de propósito dos dois perfis).

## Arquitetura
- Perfil do usuário: `Usuario.perfil` (`motorista` | `agente-trafego` | `administrador`). Rotas protegidas por `autenticadoGuard` + `perfilGuard(...)` em `src/app/app.routes.ts`. `rotaInicial(perfil)` define a tela inicial.
- Rotas: `/motorista/**` (casca `motorista/shell-motorista.ts`, sem visual próprio) e o painel sob `layout/shell.ts`.
- API local: `src/app/core/api/api-local.interceptor.ts` (HttpInterceptor sobre localStorage, relê o banco a cada requisição, então as duas áreas trocam dados em abas do mesmo navegador). Dados de exemplo em `core/api/dados-iniciais.ts` (subir `VERSAO_BANCO` ao mudar o formato). Cada perfil só acessa seus recursos (403 nos demais). Desligar com `usarApiLocal = false` em `src/environments`.
- Serviços do motorista: `core/data/jornada.service.ts` (jornada, alertas, histórico; `MISSAO` é constante de exemplo) e `core/data/chat-motorista.service.ts`.

## Como motorista e tráfego interagem
| Motorista | Tráfego |
| --- | --- |
| Check-in | Operação nova (status checkin) + notificação |
| Marca ponto de coleta | `progresso` sobe, status emrota |
| Alerta Atraso/Acidente | Alerta na operação, notificação e mensagem de sistema no chat |
| Chat | Conversa com mensagens não lidas (`/minha-conversa`) |
| Finaliza jornada | Operação concluída, `Viagem` no histórico (checklists e fotos) e, se houver defeito, `VeiculoManutencao` |

## Administração (estado atual)
- Seis telas: visão geral, usuários, alertas de acidente, avarias e custos, horas extras, tarefas (kanbans). Rotas filhas de `/administracao`.
- Dados de exemplo em `administracao/dados-admin.ts`; estado em `administracao.service.ts` (signals, só em memória: some ao recarregar).
- Ainda **não conversa** com os outros perfis: usuário cadastrado não cria conta, alertas de acidente não vêm do motorista, tarefas não chegam ao painel do tráfego.
- Acréscimos em relação ao original: botão "Sair" na barra superior; prazo da tarefa criada sai como dd/mm/aaaa; o estado persiste ao trocar de tela.

## Pendências conhecidas
- Administração: ligar a API local aos outros perfis (cadastro de usuários cria contas; acidentes do motorista viram alertas; tarefas do admin aparecem no tráfego e vice-versa).
- A missão do dia (veículo, rota, 4 pontos) deveria vir da escala publicada, não da constante `MISSAO`.
- Ranking e conquistas do perfil do motorista são dados de exemplo (como no app original).
- Distância e peso da viagem não são informados pelo motorista (ficam 0).
- Itens do checklist da jornada (10 itens) diferem do modelo de exemplo das viagens do tráfego (CRLV, extintor, triângulo...). Falta unir os dois num modelo oficial.
- Back-end real: o perfil virá do cadastro; trocar polling (motorista 8 s, chat 4 a 5 s) por push/WebSocket.

## Como testar o fluxo completo
Abra duas abas do mesmo navegador: uma como Motorista (faz check-in, coleta, alerta, chat, finaliza) e outra como Agente de tráfego (vê Operações, Notificações, Chat, Histórico e Frota). Não use "Lembrar de mim" nas duas ao mesmo tempo.
