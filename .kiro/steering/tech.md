# Technology Stack

## Framework & Runtime
- **Next.js 15.5.2** - React framework with App Router
- **React 19** - UI library
- **TypeScript 5** - Type safety
- **Node.js** - Runtime environment

## Build System & Package Management
- **npm/bun** - Package management (supports both)
- **Turbopack** - Fast bundler for development
- **ESLint** - Code linting
- **Tailwind CSS 4** - Utility-first CSS framework

## UI Components & Styling
- **Radix UI** - Headless component primitives
- **shadcn/ui** - Pre-built component library
- **Framer Motion** - Animation library
- **Lucide React** - Icon library
- **next-themes** - Theme management

## State Management & Data Fetching
- **React Context** - Global state management
- **TanStack React Query** - Server state management
- **TanStack React Table** - Table component
- **React Hook Form** - Form handling
- **Zod** - Schema validation

## External Integrations
- **Telegram WebApp SDK** (@twa-dev/sdk) - Telegram Mini App integration
- **Marzban API** - VPN management backend
- **Tribute Payment Gateway** - Payment processing
- **Axios** - HTTP client
- **CryptoJS** - Cryptographic functions

## Development Tools
- **TypeScript paths** - @/* alias for src/
- **PostCSS** - CSS processing
- **Geist fonts** - Typography

## Common Commands
```bash
# Development
npm run dev          # Start dev server with Turbopack
bun dev             # Alternative with Bun

# Production
npm run build       # Build for production
npm run start       # Start production server

# Code Quality
npm run lint        # Run ESLint
```

## Environment Variables
- `NEXT_PUBLIC_API_BASE_URL` - Marzban API endpoint
- `NEXT_PUBLIC_BOT_TOKEN` - Telegram bot token
- `TRIBUTE_API_TOKEN` - Payment gateway token
- `TRIBUTE_WEBHOOK_SECRET` - Webhook verification