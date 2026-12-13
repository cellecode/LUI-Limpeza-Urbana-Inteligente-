# LUI — Limpeza Urbana Inteligente

Aplicação web do LUI com **três perfis**: o **motorista** (app mobile da jornada), o **agente de tráfego** (painel) e o **administrador** (administração operacional), em **Angular 22**: componentes standalone,
signals, detecção de mudanças sem zone.js, Angular Router com lazy loading e Tailwind CSS 4.
O projeto usa TypeScript e templates em modo estrito.

## Como rodar

```bash
npm install
npm start            # http://localhost:4200
npm run build        # produção em dist/lui-angular/browser
```

Requisito: Node.js 22.22+ ou 24.15+.

### Perfis

O perfil do usuário (`Usuario.perfil`: `motorista`, `agente-trafego` ou `administrador`) define o layout e as rotas:

| Perfil | Área | Layout |
| --- | --- | --- |
| Agente de tráfego | `/dashboard`, `/operacoes`, `/frota`, `/historico`, `/escalas`, `/chat`, `/notificacoes`, `/perfil` | `Shell` (menu lateral) |
| Motorista | `/motorista` (início, `journey-flow`, `chat`, `mission-complete`, `perfil`) | Telas originais do app operação, em `src/app/motorista` |
| Administrador | `/administracao` (visão geral, `usuarios`, `alertas`, `custos`, `horas-extras`, `tarefas`) | Tradução do projeto React de administração, em `src/app/administracao` (gráficos com Chart.js) |

`perfilGuard` manda quem entra na área do outro perfil de volta para a própria tela inicial.

### Como motorista e tráfego interagem

| Motorista faz | Agente de tráfego vê |
| --- | --- |
| Check-in da jornada | Nova operação em **Check-in** + notificação |
| Marca pontos de coleta | Progresso da rota e status **Em rota** |
| Botão **Atraso / Acidente** | Alerta na operação, notificação e mensagem de sistema no chat |
| Mensagem no chat | Conversa com mensagem não lida |
| Finaliza a jornada | Operação **Concluída**, viagem no histórico (checklists e fotos) e, se houver defeito, veículo em **Status da frota** |
| — | Escala publicada aparece em **Escalas** do motorista (linha do próprio nome em destaque) |

Sem back-end, a API local (`core/api`) relê o `localStorage` a cada requisição, então as duas áreas
trocam dados em abas diferentes **do mesmo navegador**. O motorista consulta o tráfego a cada 8 s e o
chat do tráfego atualiza a cada 5 s.

### Acesso

O app não define nenhum usuário ou senha: as credenciais serão cadastradas e validadas pelo back-end.
Enquanto a API local estiver ligada (`environment.usarApiLocal`), **qualquer matrícula e senha não vazias**
entram, e o primeiro acesso de cada matrícula cria o perfil dela no navegador. A tela de login traz
uma opção **Entrar como** (motorista ou agente de tráfego) que só vale para matrículas novas; com back-end
real, o perfil virá do cadastro.

## Funcionalidades

- **Login** com validação, opção “Manter conectado” (localStorage) ou sessão da aba (sessionStorage),
  aceite de termos e retorno automático à página solicitada (`?retorno=`).
- **Início**: atalhos, quadro de tarefas (arrastar e soltar, inclusive no toque, ou trocar a etapa pelo seletor),
  criação, edição e exclusão de tarefas, e prioridades do gestor com **responsável editável** pelo setor.
- **Operações**: rotas em check-in, em andamento e concluídas. Status e progresso vêm do app do motorista e são
  **somente leitura** no painel, que se atualiza a cada 30 s. O tráfego pode registrar ou resolver alertas
  e abrir conversa com o motorista.
- **Status da frota**: manutenção por etapa, busca, filtro por gravidade, cadastro, edição e remoção.
- **Histórico de viagens**: busca por motorista, placa ou local e por data (os filtros ficam na URL),
  tabela no desktop e cartões no celular, detalhe da viagem, relatório CSV, exportação da lista e compartilhamento
  (compartilhamento nativo do aparelho ou cópia do link). Abaixo do resumo e das observações, o detalhe traz o
  **documento do checklist**, com todas as perguntas, a resposta marcada, as observações do motorista e todas as
  fotos anexadas (ampliáveis), e pode ser impresso ou salvo em PDF.
- **Escalas**: lista com busca e filtro, criação e edição (tabela no desktop, cartões no celular),
  rascunho ou publicação com validação, aviso de alterações não salvas, detalhe, exportação CSV e exclusão.
- **Chat**: lista de conversas e mensagens (duas colunas no desktop, telas separadas no celular),
  envio com Enter, não lidas e alertas do sistema.
- **Notificações**: contador no menu, marcar uma ou todas como lidas, atalho para a tela relacionada.
- **Meu perfil** (os dois perfis): foto (redimensionada no navegador), desempenho e conquistas. Nome e senha ficam num
  único bloco “Alterar dados pessoais”, recolhido até o usuário clicar na seta.
- **404** para rotas inexistentes.

- **Motorista**: início (XP, missão do dia, escalas), jornada em 6 etapas (check-in, bafômetro, checklist de
  entrada, coleta com foto, checklist de retorno e manutenção), chat com o tráfego, alertas de acidente e
  atraso e tela de missão concluída.

> **Fidelidade visual do app do motorista:** `src/app/motorista` mantém o HTML, o SCSS e as imagens do app
> operação original (tema em `src/app/styles/_theme.scss`, estilos globais em `src/motorista.scss`). Só a
> ligação com os dados mudou (serviços `JornadaService` e `ChatMotoristaService`). O login é o do app
> operação, usado pelos dois perfis.

## Arquitetura

```
src/app/
  app.config.ts          providers: router (view transitions, input binding, preload), HTTP, locale pt-BR
  app.routes.ts          rotas públicas/privadas, guards e lazy loading
  core/
    models.ts            tipos de domínio (contrato com a API)
    auth/                AuthService (sessão), guards (autenticado, visitante, alterações pendentes), interceptor
    data/                stores por recurso (signals + estado de carga + atualização otimista)
    api/                 API local (interceptor) e dados iniciais
    ui/                  toasts e diálogo de confirmação
  layout/shell.*         menu lateral (desktop), barra superior, gaveta e navegação inferior (mobile)
  shared/ui/             ícone, diálogo, estados (vazio/erro/esqueleto), cabeçalho, avatar, toasts
  shared/util/           datas, CSV/download e compartilhamento
  features/              uma pasta por tela (login, dashboard, operacoes, frota, historico, escalas, chat,
                         notificacoes, perfil, nao-encontrada)
```

### Autenticação e proteção de rotas

- Todas as rotas, exceto `/login` e a 404, ficam sob o `Shell`, com `canActivate` e `canActivateChild`
  usando o `autenticadoGuard`. Sem sessão, o usuário vai para `/login?retorno=<url>`.
- Na primeira navegação depois de recarregar a página, o guard confirma o token no servidor (`GET /auth/me`).
  Um token adulterado, expirado ou revogado encerra a sessão.
- O `authInterceptor` envia `Authorization: Bearer <token>`. Qualquer resposta 401 encerra a sessão
  e leva ao login. A sessão também expira sozinha no horário de `expiraEm` (8 h).
- O logout revoga o token na API, limpa o armazenamento e zera o cache de todos os stores.

### Camada de dados

As telas falam só com os stores de `core/data`, que usam `HttpClient` em `environment.apiUrl` (`/api`).
Enquanto não existe um backend publicado, `environment.usarApiLocal = true` liga o
`apiLocalInterceptor`. Ele atende as mesmas rotas no navegador, com persistência em localStorage, latência
de rede e erros HTTP reais (400, 401 e 404). Para usar um servidor de verdade, defina
`usarApiLocal: false` e aponte `apiUrl` para ele. Nenhuma tela muda.

Rotas esperadas da API (JSON; erros no formato `{ "mensagem": "..." }`):

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/auth/login` | `{ matricula, senha }` → `Sessao` |
| GET / POST | `/auth/me` · `/auth/logout` | usuário da sessão / revoga o token |
| PATCH | `/usuarios/me` | `{ nome?, foto? }` → `Usuario` |
| POST | `/usuarios/me/senha` | `{ senhaAtual, novaSenha }` |
| GET | `/usuarios/me/estatisticas` | `EstatisticasUsuario` |
| GET POST PATCH DELETE | `/tarefas[/:id]` | tarefas do dia |
| GET PATCH | `/prioridades[/:id]` | prioridades do gestor; PATCH `{ responsavel }` |
| GET POST PATCH DELETE | `/frota[/:id]` | veículos em manutenção |
| GET | `/viagens[/:id]` | histórico, com `checklist` (seções → itens com `resposta`) e `fotos` |
| GET POST PUT DELETE | `/escalas[/:id]` | escalas (`status: rascunho \| publicada`) |
| GET POST | `/conversas` | lista / abrir conversa `{ motorista }` |
| GET POST | `/conversas/:id/mensagens` | mensagens / enviar `{ texto }` |
| POST | `/conversas/:id/lida` | zera não lidas |
| GET PATCH | `/operacoes[/:id]` | status/progresso vêm do app do motorista; PATCH só `{ alerta }` |
| GET POST | `/notificacoes` · `/notificacoes/:id/lida` · `/notificacoes/lidas` | central de avisos |

Para voltar aos dados iniciais da API local, apague a chave `lui.api.banco` do localStorage.
As fotos do checklist nos dados iniciais são imagens ilustrativas (`public/assets/checklist`). Em produção, as
URLs virão do back-end.

### Responsividade

- **Desktop (≥ 1024 px):** menu lateral fixo e barra superior com notificações e perfil.
  Os quadros aparecem em colunas e as listas em tabela.
- **Celular e tablet:** barra superior com menu hambúrguer (gaveta), navegação inferior com 5 atalhos,
  quadros com rolagem horizontal, tabelas convertidas em cartões e diálogos em formato “bottom sheet”.
  Áreas de toque têm no mínimo 44 px e os campos usam fonte de 15 px (evita o zoom automático do iOS).
- O layout foi conferido em 320, 390, 768, 1024 e 1440 px sem rolagem horizontal.

### UX

- Transição suave entre páginas (View Transitions API), barra de progresso durante a navegação
  e estado ativo nos menus (`aria-current`).
- Esqueletos de carregamento, estados vazios, estado de erro com “Tentar novamente” e toasts
  de confirmação ou erro.
- Atualizações otimistas: a tela muda na hora e volta ao estado anterior se a API recusar.
- Acessibilidade: link “Pular para o conteúdo”, rótulos em todos os campos, diálogos nativos (`<dialog>`)
  com foco preso e ESC, e respeito a `prefers-reduced-motion`.

## Publicação

O build é estático. No servidor, configure o fallback de rotas para `index.html`
(ex.: Nginx `try_files $uri /index.html;`, Netlify `/* /index.html 200`, Vercel `rewrites`).
O app inclui `manifest.webmanifest` e ícones, então pode ser adicionado à tela inicial do celular.


### Administração

A área `/administracao` usa dados de exemplo em memória (sem API ainda) e ainda não conversa com os outros perfis. O CSS original fica em `src/administracao.css`; as diretivas `luiButton`, `luiBadge`, `luiInput`, `luiTextarea` e `luiLabel` (`src/app/administracao/ui/ui.ts`) reproduzem os componentes shadcn do original.
