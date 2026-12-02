# Node + React Styleguide (CQRS, Lean Components)

Dec 2, 2026 · @Matko

## Principles

Every change is either a command (it changes state) or a query (it reads state), and the code is organised so you can see which at a glance. Components only render; they never fetch, cache or decide business rules.

1. **Feature first.** Code lives with the feature it serves (`orders`, `invoices`), not in global `controllers/`, `services/` or `components/` folders.
2. **Commands and queries are separate.** A command returns nothing or an id. A query never changes state. They never share a handler.
3. **One use case per file.** `createOrder` is one handler, one schema, one test. No 800-line services.
4. **Thin components.** A component takes props or calls one hook, then returns JSX. Logic lives in hooks, data access lives in the feature's `api/` folder.
5. **Dependencies flow one way.** `shared` → `features` → `app`. Features never import from each other.
6. **Contracts are shared, not duplicated.** Request and response shapes are Zod schemas in one package, used by both API and web.
7. **Start simple.** Commands and queries use the same database. Separate read models, event sourcing or a message broker are added only when a measured need appears.

Based on [Bulletproof React](https://github.com/alan2207/bulletproof-react), [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices) and the [NestJS CQRS recipe](https://docs.nestjs.com/recipes/cqrs).

## Tooling baseline

One language, one validator, one formatter, end to end.

| Concern | Choice | Rule |
| --- | --- | --- |
| Language | TypeScript | `strict: true`, `noUncheckedIndexedAccess: true`; no `any` without a comment saying why |
| Monorepo | pnpm workspaces | `apps/api`, `apps/web`, `packages/contracts` |
| API framework | Fastify | Routes are thin adapters; all logic sits in handlers |
| Validation | Zod | Every command, query and response has a schema |
| Database access | Drizzle or Prisma | Only inside handlers or repositories, never in routes |
| Web build | Vite + React | Function components and hooks only |
| Server state (web) | TanStack Query | `useQuery` for queries, `useMutation` for commands |
| Client state (web) | `useState` first, Zustand if shared | No global store for server data |
| Forms | React Hook Form + Zod resolver | Form schema = the command schema |
| Styling | Your design-system components | No inline styles in feature components |
| Lint / format | ESLint (flat config) + Prettier | Runs in a pre-commit hook and CI |
| Tests | Vitest, Testing Library, Playwright | Unit for handlers and hooks, e2e for key flows |

## Repository structure

The same feature name appears in all three packages, so `orders` in the API, the web app and the contracts is easy to find.

```
.
├── apps/
│   ├── api/
│   │   └── src/
│   │       ├── app/                 # server bootstrap, plugins, bus wiring
│   │       ├── features/
│   │       │   └── orders/
│   │       │       ├── commands/
│   │       │       │   └── create-order/
│   │       │       │       ├── create-order.handler.ts
│   │       │       │       └── create-order.handler.test.ts
│   │       │       ├── queries/
│   │       │       │   └── get-order-by-id/
│   │       │       ├── domain/          # entities, rules, domain errors
│   │       │       ├── orders.repository.ts
│   │       │       └── orders.routes.ts # HTTP adapter only
│   │       └── shared/              # db, logger, errors, bus
│   └── web/
│       └── src/
│           ├── app/                 # router, providers, layouts
│           ├── features/
│           │   └── orders/
│           │       ├── api/             # query + command hooks
│           │       ├── components/      # presentational only
│           │       ├── hooks/           # UI logic hooks
│           │       ├── routes/          # page-level containers
│           │       └── index.ts         # the feature's public API
│           └── shared/              # ui kit, api client, utils
└── packages/
    └── contracts/
        └── src/orders/              # Zod schemas + inferred types
```

- A feature exports only through its `index.ts`. Deep imports into another feature's folders are banned.
- `shared/` holds code used by two or more features. Code used by one feature stays in that feature.
- No `utils.ts` dumping ground: name files after what they do (`format-money.ts`).

## Backend: commands and queries

A route parses the request, calls exactly one handler and maps the result to HTTP. Every decision happens in the handler.

**Handler types** (`shared/cqrs.ts`). Handlers are plain functions that receive their dependencies, so they can be tested without a server or a framework.

```ts
export type CommandHandler<C, R = void> = (command: C) => Promise<R>;
export type QueryHandler<Q, R> = (query: Q) => Promise<R>;
```

**A command** changes state and returns at most an id.

```ts
// features/orders/commands/create-order/create-order.handler.ts
import type { CreateOrderCommand } from '@acme/contracts/orders';
import type { CommandHandler } from '@/shared/cqrs';
import type { OrdersRepository } from '../../orders.repository';
import { Order } from '../../domain/order';

export const makeCreateOrder =
  (deps: { orders: OrdersRepository; clock: () => Date }): CommandHandler<CreateOrderCommand, { id: string }> =>
  async (cmd) => {
    const order = Order.create({ ...cmd, createdAt: deps.clock() }); // throws a domain error if invalid
    await deps.orders.insert(order);
    return { id: order.id };
  };
```

**A query** reads state, never writes, and may skip the domain model to select exactly the shape the screen needs.

```ts
// features/orders/queries/get-order-by-id/get-order-by-id.handler.ts
export const makeGetOrderById =
  (deps: { db: Db }): QueryHandler<GetOrderByIdQuery, OrderDetails | null> =>
  async ({ id }) =>
    (await deps.db.query.orders.findFirst({
      where: (o, { eq }) => eq(o.id, id),
      columns: { id: true, status: true, total: true, createdAt: true },
    })) ?? null;
```

**The route** is an adapter and nothing more.

```ts
// features/orders/orders.routes.ts
app.post('/orders', async (req, reply) => {
  const cmd = CreateOrderCommand.parse(req.body);
  const result = await handlers.createOrder(cmd);
  return reply.code(201).send(result);
});

app.get('/orders/:id', async (req) => {
  const order = await handlers.getOrderById(GetOrderByIdQuery.parse(req.params));
  if (!order) throw new NotFoundError('Order');
  return order;
});
```

Rules:

- Commands use `POST`, `PUT`, `PATCH` or `DELETE`; queries use `GET`. A `GET` never writes.
- A command handler never calls a query handler, and vice versa. Shared reads go in the repository.
- Business rules live in `domain/`, not in handlers and never in routes.
- Handlers are wired once in `app/` (a composition root). No service locators, no `new Repository()` inside a handler.
- A command that has side effects elsewhere (emails, webhooks) emits a domain event; a separate event handler reacts. Start with an in-process event emitter.
- Transactions open in the command handler, not the route.
- On NestJS, the same layout maps 1:1 onto `@nestjs/cqrs`: `CommandHandler`, `QueryHandler` and the buses replace the hand-wired functions.

## Frontend: lean components

The frontend mirrors the backend: each query gets a `useXxx` hook built on `useQuery`, each command gets a `useXxx` hook built on `useMutation`. Components call those hooks and render; they never see URLs, cache keys or fetch calls.

**Query keys** live in one factory per feature, so invalidation is never a guess.

```ts
// features/orders/api/order-keys.ts
export const orderKeys = {
  all: ['orders'] as const,
  list: (filters: OrderFilters) => [...orderKeys.all, 'list', filters] as const,
  detail: (id: string) => [...orderKeys.all, 'detail', id] as const,
};
```

**A query hook** (`features/orders/api/use-order.ts`):

```ts
export const useOrder = (id: string) =>
  useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => api.get(`/orders/${id}`, OrderDetails),
  });
```

**A command hook** (`features/orders/api/use-create-order.ts`). It owns the cache invalidation, so no component ever has to know about it.

```ts
export const useCreateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cmd: CreateOrderCommand) => api.post('/orders', cmd, CreatedId),
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all }),
  });
};
```

**A route container** connects hooks to presentational components.

```tsx
// features/orders/routes/order-page.tsx
export function OrderPage() {
  const { id } = useParams();
  const order = useOrder(id!);
  if (order.isPending) return <PageSkeleton />;
  if (order.isError) return <ErrorState error={order.error} />;
  return <OrderSummary order={order.data} />;
}
```

**A presentational component** takes props and returns JSX. Nothing else.

```tsx
// features/orders/components/order-summary.tsx
type Props = { order: OrderDetails };

export function OrderSummary({ order }: Props) {
  return (
    <Card title={`Order ${order.id}`}>
      <StatusBadge status={order.status} />
      <Money value={order.total} />
    </Card>
  );
}
```

Component rules:

- One component per file, named export, file name in kebab-case (`order-summary.tsx`).
- Aim for under 100 lines. Past 150, split it or extract a hook.
- Presentational components never call data hooks. Only `routes/` containers and a feature's top-level composites do.
- No `useEffect` for fetching or for deriving state. Compute derived values during render; reach for `useMemo` only when profiling shows a cost.
- Logic that is more than a few lines (filtering, form wiring, toggles) goes into a hook in `hooks/`, tested on its own.
- Props are typed with a local `Props` type. No prop drilling past two levels; lift to a container or use composition (`children`).
- No business rules in JSX. `order.canBeCancelled` comes from the API or a pure helper, not an inline condition.
- Loading, error and empty states are handled in the container, so presentational components only ever get real data.

## Shared contracts

`packages/contracts` is the single source of truth for every shape that crosses the wire. The API validates input with it, the web app validates responses with it, and forms reuse the command schema.

```ts
// packages/contracts/src/orders/create-order.ts
import { z } from 'zod';

export const CreateOrderCommand = z.object({
  customerId: z.string().uuid(),
  lines: z.array(z.object({ sku: z.string().min(1), quantity: z.number().int().positive() })).min(1),
});
export type CreateOrderCommand = z.infer<typeof CreateOrderCommand>;
```

- Name schemas after the use case: `CreateOrderCommand`, `GetOrderByIdQuery`, `OrderDetails`. The type has the same name as the schema.
- Contracts hold shapes only: no database types, no React, no Fastify.
- A breaking change to a contract is one PR that updates the API and the web app together.

## Naming conventions

Files are kebab-case everywhere. Names say what a thing does, with commands as imperative verbs and queries as `get` or `list`.

| Thing | Pattern | Example |
| --- | --- | --- |
| Command (contract) | `VerbNounCommand` | `CancelOrderCommand` |
| Query (contract) | `GetNounQuery`, `ListNounsQuery` | `ListOrdersQuery` |
| Response (contract) | Noun + view | `OrderDetails`, `OrderListItem` |
| Handler file | `verb-noun.handler.ts` | `cancel-order.handler.ts` |
| Handler factory | `makeVerbNoun` | `makeCancelOrder` |
| Domain event | `NounVerbedEvent` (past tense) | `OrderCancelledEvent` |
| Query hook | `useNoun`, `useNouns` | `useOrders` |
| Command hook | `useVerbNoun` | `useCancelOrder` |
| Component | PascalCase export, kebab file | `OrderSummary` in `order-summary.tsx` |
| Route container | `NounPage` | `OrderPage` |
| Boolean | `is`, `has`, `can` prefix | `canBeCancelled` |
| Test | next to the file, `.test.ts(x)` | `use-cancel-order.test.ts` |

## Errors and tests

Handlers throw typed errors and one central handler turns them into HTTP responses. Tests target handlers and hooks, because that is where the logic lives.

**Errors**

- Domain code throws errors that extend one `AppError` class (`ValidationError`, `NotFoundError`, `ConflictError`, `ForbiddenError`). Each one carries a stable `code` string.
- A single Fastify error handler maps `AppError` to a status code and `{ code, message }`. Anything else is logged and returned as a generic 500.
- Routes and components never use try/catch to build responses or messages. On the web, command hooks surface `error.code` and the UI maps codes to text.
- Never throw strings. Never swallow an error without logging it.

**Tests**

| Layer | What to test | How |
| --- | --- | --- |
| Domain | Rules and invariants | Plain Vitest, no I/O |
| Command handlers | State change + events emitted | Fake repository or a test database |
| Query handlers | Returned shape | Test database with seeded rows |
| Routes | Status codes and validation | `app.inject()`, a few per feature |
| Hooks | Cache invalidation, UI logic | Testing Library `renderHook` + MSW |
| Components | Renders the props it gets | Testing Library; no mocking of data hooks |
| Flows | Login, create, cancel | Playwright, the critical paths only |

A presentational component that is hard to test is usually doing too much. Fix that by moving logic out, not by adding mocks.

## Enforcement

Lint rules carry the structure and reviewers check the rest. A guide nobody enforces drifts within a few months.

**ESLint (flat config, web app)**: boundaries between layers, no data access in presentational components, and a size limit.

```js
// eslint.config.js (excerpt)
import importPlugin from 'eslint-plugin-import';
import reactHooks from 'eslint-plugin-react-hooks';

const web = './apps/web/src';

export default [
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    plugins: { import: importPlugin, 'react-hooks': reactHooks },
    rules: {
      'import/no-restricted-paths': ['error', { zones: [
        // one zone per feature: features never import each other
        { target: `${web}/features/orders`, from: `${web}/features`, except: ['./orders'] },
        // dependencies flow shared -> features -> app
        { target: `${web}/features`, from: `${web}/app` },
        { target: `${web}/shared`, from: [`${web}/features`, `${web}/app`] },
      ] }],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'max-lines': ['warn', { max: 150, skipBlankLines: true, skipComments: true }],
      // add typescript-eslint's recommended config for no-explicit-any
    },
  },
  {
    // presentational components: props in, JSX out
    files: ['apps/web/src/features/*/components/**/*.tsx'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [
        { group: ['@tanstack/react-query', '**/api/*'], message: 'Data access belongs in routes/ containers.' },
      ] }],
      'no-restricted-globals': ['error', { name: 'fetch', message: 'Use a hook from the feature api/ folder.' }],
    },
  },
];
```

The API gets the same `no-restricted-paths` zones, plus one more: `orders.routes.ts` may not import the database client.

**PR checklist**

- Each new behaviour is a command or a query, not a method added to a service.
- Routes contain parsing, one handler call and the response; nothing else.
- New request or response shapes are in `packages/contracts`.
- Components under `components/` take props only; data hooks are called in `routes/`.
- Command hooks invalidate the right query keys.
- Loading, error and empty states are handled.
- Handlers and hooks with logic have tests; nothing reaches across feature boundaries.
- Lint, type check and tests pass in CI.
