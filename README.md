# LUI - Limpeza Urbana Inteligente (Angular 20)

Migração do front-end React/Next.js para Angular 20, usando standalone components,
Signals para estado de UI, Reactive Forms e Zone.js.

## Requisitos

- Node.js 20+ (testado com Node 22/25)
- npm 10+

## Instalação

```bash
npm install
```

## Rodando em desenvolvimento

```bash
npm start
```

Acesse `http://localhost:4200`. A rota inicial redireciona para `/login`.

## Estrutura do projeto

```
src/app/
├── core/            # guards, models e services singleton (AuthService, authGuard...)
├── components/       # componentes reutilizáveis entre páginas (ex: terms-modal)
├── pages/            # uma pasta por tela do fluxo operacional
│   ├── login/
│   ├── home/
│   ├── check-in/
│   ├── bafometro/
│   ├── checklist-entrada/
│   ├── coleta/
│   ├── checklist-retorno/
│   └── manutencao/
├── app.routes.ts     # rotas com lazy loading + guards
└── app.config.ts     # providers globais (Router, Zone.js)
```

## Estado atual da migração

- ✅ **Login** — completo, com Reactive Forms, validação e mock de autenticação local
  (sem backend ainda — troca fácil por chamada HTTP real depois em `AuthService`)
- ✅ **Terms Modal** — completo, conteúdo real migrado do React
- ⏳ **Home, Check-in, Bafômetro, Checklist de Entrada, Coleta, Checklist de Retorno,
  Manutenção** — placeholders aguardando os componentes React correspondentes

## Autenticação

Como ainda não existe backend, o `AuthService` simula uma autenticação local (aceita
qualquer matrícula/senha preenchidas, com um delay de 1.2s simulando rede). O token
mockado é salvo em `localStorage` (se "Lembrar de mim" estiver marcado) ou
`sessionStorage`. Basta trocar o corpo do método `login()` em
`src/app/core/services/auth.service.ts` por uma chamada HTTP real quando o backend
estiver pronto — a interface pública do service não muda, então nenhuma página
precisa ser alterada.

## Rotas e proteção

- `authGuard`: bloqueia acesso às páginas internas se não autenticado, redireciona para `/login`
- `guestGuard`: bloqueia acesso ao `/login` se já autenticado, redireciona para `/home`

Todas as páginas usam lazy loading (`loadComponent`), então cada tela só é baixada
pelo navegador quando o usuário navega até ela.
