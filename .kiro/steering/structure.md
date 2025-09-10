# Project Structure

## Root Directory
- **Configuration files**: `next.config.ts`, `tsconfig.json`, `components.json`, `eslint.config.mjs`
- **Package management**: `package.json`, `bun.lock`, `package-lock.json`
- **Environment**: `.env.example`, `.env.local`
- **Documentation**: `README.md`, `AUTHENTICATION_SYSTEM.md`, `UPDATED_PLANS_SUMMARY.md`

## Source Structure (`src/`)

### Application Routes (`src/app/`)
- **App Router structure** - Next.js 13+ file-based routing
- **Page components**: Each route has a `page.tsx` file
- **API routes**: Server-side endpoints in `api/` directory
- **Layout**: Root layout in `layout.tsx` with global providers

#### Key Routes:
- `/` - Landing page with pricing and features
- `/login` - Authentication page
- `/account` - User dashboard
- `/admin` - Admin panel with user management
- `/shop` - Subscription plans
- `/servers` - Server list
- `/help` - Setup instructions

#### API Endpoints:
- `/api/auth/subscription` - Subscription URL authentication
- `/api/tribute/*` - Payment processing webhooks
- `/api/findUserByTelegramId` - User lookup
- `/api/linkTelegramId` - Account linking

### Components (`src/components/`)
Organized by feature and type:

#### Feature-based Components:
- `admin/` - Admin panel components (user management, data tables)
- `auth/` - Authentication components
- `shop/` - Subscription and payment components
- `servers/` - Server listing components
- `help/` - Setup instruction components
- `gamification/` - User engagement features
- `subscription/` - QR code and subscription management

#### Common Components:
- `common/` - Shared UI components (header, navigation, cards, buttons)
- `ui/` - shadcn/ui components (low-level primitives)

### Library Code (`src/lib/`)
- `api.ts` - Marzban API client and types
- `auth.ts` - Authentication service and payment handling
- `context.tsx` - React Context providers for global state
- `telegram.ts` - Telegram WebApp integration
- `utils.ts` - Utility functions

### Types (`src/types/`)
- `index.d.ts` - TypeScript type definitions

## Naming Conventions
- **Files**: kebab-case for components, camelCase for utilities
- **Components**: PascalCase React components
- **API routes**: RESTful naming in route.ts files
- **Directories**: lowercase with hyphens for routes, camelCase for components

## Import Patterns
- Use `@/` alias for src/ imports
- Relative imports for same-directory files
- External libraries imported by name
- Types imported with `import type` when possible

## Component Organization
- One component per file
- Co-locate related components in feature directories
- Separate UI primitives from business logic components
- Use barrel exports (index.ts) for clean imports