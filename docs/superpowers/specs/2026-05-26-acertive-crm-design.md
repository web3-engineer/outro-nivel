# Acertive CRM — Design Spec

**Date:** 2026-05-26  
**Status:** Approved  
**Version:** 1.0

---

## 1. Overview

Acertive CRM is a B2B debt-collection management system for a legal advisory firm that operates on a success-fee model. It covers the full lifecycle of a debt: creditor onboarding → wallet import → collection process → agreement → payment → fee reconciliation.

**Users:** Gestor (executive view), Operador de Cobrança (daily ops), Advogado (judicial track), Financeiro (payments and fees).

---

## 2. Core Architecture

### Tech Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| Framework | Next.js | 16.2.2 — App Router, RSC, Server Actions |
| Language | TypeScript | Strict mode (`"strict": true`) |
| Styling | TailwindCSS + shadcn/ui | TailwindCSS 4, custom Acertive theme |
| Server state | TanStack Query | v5 — client components only |
| Client state | Zustand | Sidebar collapse, filters, form drafts |
| Forms | React Hook Form + Zod | Schema shared between forms and API routes |
| Charts | Recharts | Dashboard KPIs and reports |
| ORM | Prisma | v6 + PostgreSQL 16 via Docker Compose |
| Auth | Auth.js | v5 (NextAuth) — credentials provider + RBAC |
| Auth protection | `proxy.ts` | Next.js 16 rename of `middleware.ts` — same API |
| PDF generation | `@react-pdf/renderer` | Document templates (cartas, termos) |
| Dates | date-fns | Aging calc, installment schedules, timelines |
| Validation | Zod | Both client forms and API route validation |

### Next.js 16 Adaptations

- **`proxy.ts`** (not `middleware.ts`) — protects all `/dashboard/*` and `/api/*` routes except `/api/auth/*`
- **Turbopack** is the default bundler — no custom Webpack config needed
- **`next lint` removed** — ESLint CLI used directly (`eslint .`)
- **Server Actions** replace form POSTs for mutations where appropriate

### Brand Colors (CSS variables in `globals.css`)

```css
--color-primary:      #1A5C5A   /* verde escuro */
--color-primary-dark: #0D3B39   /* sidebar/nav */
--color-accent:       #C9A044   /* dourado — CTAs, badges */
--color-background:   #FAF7F2   /* cream — light backgrounds */
```

### Project Root

New Next.js 16 project initialized at `./acertive-crm` (own git repository).

---

## 3. Folder Structure

```
acertive-crm/
├── app/
│   ├── (auth)/               # Login, password recovery
│   ├── (dashboard)/          # Authenticated layout
│   │   ├── dashboard/
│   │   ├── credores/
│   │   ├── devedores/
│   │   ├── carteiras/
│   │   ├── processos/
│   │   ├── acordos/
│   │   ├── pagamentos/
│   │   ├── documentos/
│   │   ├── relatorios/
│   │   └── configuracoes/
│   └── api/
│       ├── auth/             # Auth.js route handler
│       ├── credores/
│       ├── devedores/
│       ├── carteiras/
│       ├── processos/
│       ├── acordos/
│       ├── pagamentos/
│       ├── documentos/
│       └── relatorios/
├── components/
│   ├── ui/                   # shadcn/ui components
│   ├── layout/               # Sidebar, Header, Breadcrumb
│   ├── dashboard/            # KPI cards, charts
│   ├── devedores/
│   ├── processos/            # Kanban, Timeline
│   └── shared/               # Tables, filters, modals
├── lib/
│   ├── prisma.ts             # Singleton Prisma client
│   ├── auth.ts               # Auth.js config + RBAC helpers
│   ├── business/             # calcularValorAtualizado, calcularScore, etc.
│   └── validations/          # Zod schemas (shared form ↔ API)
├── proxy.ts                  # Auth protection (Next.js 16)
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
└── types/
    └── index.ts              # Entity types derived from Prisma client
```

---

## 4. Data Model

The full `schema.prisma` is defined in the project brief and adopted verbatim. Key design decisions:

### 4.1 Computed vs Stored Values

**`valorAtualizado` is computed, not stored.**  
Debt interest accrues continuously (1%/month + 2% penalty). Storing a stale figure would require constant background jobs. Instead, `calcularValorAtualizado(valorOriginal, dataVencimento)` is called at read time and cached via TanStack Query on the client.

**`Devedor.score` is stored and event-driven.**  
Risk score (0–1000) depends on historical patterns that don't change per-request. Computed on creation; recalculated via `/api/devedores/[id]/recalcular-score` triggered after: agreement broken, payment confirmed, new judicial action.

### 4.2 Atividade is Append-Only

No updates or deletes on `Atividade`. Every interaction is an immutable audit trail. LGPD compliance: every access to `cpfCnpj` fields logs a `NOTA_INTERNA` Atividade recording `usuarioId` + timestamp.

### 4.3 Prisma Indexes

Beyond what the spec defines, add:

```prisma
model Atividade {
  @@index([devedorId, dataHora])  // timeline queries
}
model Divida {
  @@index([carteiraId])
}
model Processo {
  @@index([status, responsavelId])  // kanban filters
}
model Parcela {
  @@index([acordoId])
}
```

---

## 5. Shared Contracts (Phase 0, never modified by subagents)

| File | Purpose |
|---|---|
| `types/index.ts` | All entity types exported from Prisma client |
| `lib/validations/*.ts` | Zod schemas for each entity (shared form ↔ API) |
| `lib/prisma.ts` | Singleton Prisma client |
| `lib/auth.ts` | Auth.js config, `requireRole()` RBAC helper |
| `lib/business/*.ts` | Pure business logic functions |

Subagents in Phases 2–3 **import** from these files but **never modify** them.

---

## 6. RBAC Matrix

| Route group | ADMIN | GESTOR | ADVOGADO | OPERADOR | FINANCEIRO |
|---|---|---|---|---|---|
| Dashboard | ✓ | ✓ | ✓ | ✓ | ✓ |
| Devedores | ✓ | ✓ | ✓ | ✓ | read |
| Processos | ✓ | ✓ | ✓ | ✓ | read |
| Acordos | ✓ | ✓ | ✓ | ✓ | ✓ |
| Pagamentos | ✓ | ✓ | read | ✗ | ✓ |
| Documentos | ✓ | ✓ | ✓ | ✓ | read |
| Relatórios | ✓ | ✓ | read | read* | ✓ |
| Configurações | ✓ | ✓ | ✗ | ✗ | ✗ |

> *OPERADOR can see performance reports (own activity, process funnel) but not the Honorários report tab.

Enforced in `proxy.ts` (route-level) and `lib/auth.ts` `requireRole()` (server action / API route level).

---

## 7. Business Logic Functions

```typescript
// lib/business/divida.ts
export function calcularValorAtualizado(
  valorOriginal: number,
  dataVencimento: Date,
  jurosMensais = 1,   // 1% ao mês
  multa = 2           // 2% de multa
): number

// lib/business/devedor.ts
export function calcularScore(devedor: DevedorComHistorico): number

// lib/business/processo.ts
export function calcularPrioridade(valorAtualizado: number): Prioridade

// lib/business/honorario.ts
export function calcularHonorario(valorRecuperado: number, percentualCredor: number): number
```

All functions are pure (no side effects, no DB calls) and unit-tested.

---

## 8. Execution Plan

### Phase 0 — Foundation (orchestrator, ~1h)
Sequential dependencies — single agent:

1. `npx create-next-app@latest acertive-crm` (Next.js 16, TypeScript, Tailwind, App Router)
2. Configure shadcn/ui + Acertive theme CSS variables
3. `docker-compose.yml` for PostgreSQL 16
4. `schema.prisma` (full schema from brief) + `prisma migrate dev --name init`
5. `seed.ts` (2 credores, 50 devedores, 100 dívidas, 40 processos, 3 acordos, 5 usuários)
6. Auth.js v5 setup (credentials provider, RBAC callbacks, `proxy.ts`)
7. Sidebar + Header + Breadcrumb layout with full nav links
8. ESLint + Prettier + path aliases (`@/` → `src/`)

**Gate:** `localhost:3000` running, all 5 test users can log in, seed data visible → report to user.

### Phase 1 — Dashboard (orchestrator, ~2h)
Single agent, builds on Phase 0 DB and layout:

- 4 KPI cards (Total em Carteira, Recuperado no Mês, Taxa de Êxito, Honorários a Receber)
- 5 Recharts charts: funil de processos, recuperação mensal, dist. por credor, processos por status, aging report
- 3 tables: top 10 devedores, parcelas vencendo em 7 dias, feed de atividades
- Global filters: período + credor

**Gate:** Dashboard renders correctly with seed data → report to user.

### Phase 2 — Core Modules (3 parallel subagents)

Each subagent works in its own git worktree. They share Phase 0 contracts but write only to their own files.

**Subagent A — Devedores**
- `/devedores` list: paginated table, filters, CSV export
- `/devedores/[id]` profile: tabs (Visão Geral, Dívidas, Processos, Histórico, Documentos)
- Timeline of Atividades
- "Registrar Contato" modal
- API routes: `GET/POST /api/devedores`, `GET/PUT /api/devedores/[id]`, `GET/POST /api/devedores/[id]/atividades`
- CPF/CNPJ validation (Luhn), CEP autocomplete (ViaCEP)

**Subagent B — Carteiras + Credores**
- `/credores` card grid + credor detail (carteiras + recovery history)
- `/carteiras` list + wallet detail (all debts)
- CSV import flow (upload → preview → column mapping → validation → batch insert with progress)
- API routes: `GET/POST /api/credores`, `GET /api/credores/[id]`, `GET/POST /api/carteiras`, `GET /api/carteiras/[id]`, `POST /api/carteiras/[id]/importar`

**Subagent C — Processos (Kanban)**
- `/processos` Kanban + List toggle
- Drag-and-drop between columns (updates status via PATCH)
- `/processos/[id]` 3-column detail (timeline, debt info, next actions)
- Contextual action buttons per phase
- API routes: `GET/POST /api/processos`, `GET/PATCH /api/processos/[id]`, `POST /api/processos/[id]/atividades`, `GET /api/processos/kanban`

**Orchestrator merges all three worktrees after subagents complete.**

### Phase 3 — Support Modules (2 parallel subagents)

**Subagent D — Acordos + Pagamentos**
- `/acordos`: list with filters, create-agreement modal (valor acordado → auto discount % → parcela preview)
- Acordo detail: installment table + comprovante upload
- Honorário calculation and status tracking
- `/pagamentos`: one-off payments, parcela confirmation
- Alert badge for parcelas vencendo em 3 dias
- API routes: full CRUD for acordos, parcelas, pagamentos

**Subagent E — Documentos + Templates**
- Template engine: variable substitution (`{{devedor.nome}}`, `{{divida.valorOriginal}}`, etc.)
- 5 required templates: Carta de Cobrança, Notificação Extrajudicial, Proposta de Acordo, Termo de Acordo, Aviso de Protesto
- Rich-text template editor with insertable variable buttons
- Real-time preview of generated document
- "Gerar PDF" via `@react-pdf/renderer`
- Document history per process/debtor
- API routes: template CRUD, document generation endpoint

**Orchestrator merges.**

### Phase 4 — Reports + Settings (orchestrator, ~2h)

**Reports (`/relatorios`):**
- Performance de Recuperação (period × credor × operador)
- Aging Report (debt distribution by age bucket)
- Performance por Operador (activities, conversion rate, recovered value)
- Honorários (generated, paid, projected)
- All reports: date range picker, credor filter, Export Excel (xlsx), Export PDF

**Settings (`/configuracoes`):**
- Aba Usuários: list + invite by email + role/active toggle
- Aba Régua de Cobrança: step-based sequence editor (day N → channel → template)
- Aba Templates: manage document templates (links to Subagent E's work)
- Aba Integrações: UI-only cards (ViaCEP active, WhatsApp API pending, Receita Federal pending)

---

## 9. Non-Functional Requirements

### Security
- `proxy.ts` blocks all `/dashboard/*` and `/api/*` (except `/api/auth/*`) for unauthenticated requests
- `requireRole()` in API routes enforces RBAC matrix (Section 6)
- Passwords hashed with bcrypt (salt rounds: 12)
- Rate limiting: 100 req/min per IP on API routes
- All rich-text inputs sanitized with DOMPurify

### Performance
- Server-side pagination (default 20 items/page) on all lists
- React Suspense + `loading.tsx` on all heavy pages
- TanStack Query caches dashboard data (5min stale time)
- Prisma indexes as defined in Section 4.3

### UX
- Toast notifications (shadcn/ui Sonner) on all mutations
- Loading spinner on all submit buttons
- Delete/close confirmation dialogs
- Form autosave to `localStorage` (key: `draft-${formName}`)
- Sidebar collapse state persisted to `localStorage`

### Mobile
- Sidebar → hamburger menu at < 768px
- Tables with horizontal scroll on mobile
- KPI cards stack vertically on mobile

---

## 10. Seed Data

| Entity | Count | Notes |
|---|---|---|
| Usuários | 5 | One per role. `*@acertive.com`, password: `Acertive@2024` |
| Credores | 2 | Rede Hospitalar São Lucas, Construtora Nortelar SA |
| Carteiras | 3 | Mixed across 2 credores |
| Devedores | 50 | Mix PF/PJ, valid CPF/CNPJ |
| Dívidas | 100 | Ages: 30d, 60d, 90d, 180d, 365d, 720d |
| Processos | 40 | Spread across all Kanban phases |
| Atividades | 200+ | Last 60 days |
| Acordos | 3 | One quitado, one em pagamento, one quebrado |

---

## 11. Acceptance Criteria

- [ ] All 5 user roles can log in and see correct RBAC restrictions
- [ ] Full flow: create devedor → add dívida → open processo → log 3 contacts
- [ ] Create and formalize an acordo with 3 parcelas
- [ ] Confirm a parcela payment with comprovante upload
- [ ] Generate and preview Carta de Cobrança and Notificação Extrajudicial
- [ ] Import CSV of 10 fictional dívidas
- [ ] Dashboard shows correct data after all above operations
- [ ] Export monthly recovery report to Excel
- [ ] Mobile (375px): sidebar, kanban, forms all functional
- [ ] `npm run build` passes with zero TypeScript errors
- [ ] Fresh seed on clean DB, all pages load with data
