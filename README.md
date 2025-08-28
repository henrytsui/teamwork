# Team Scheduler

A comprehensive leave management system for teams built with Next.js, TypeScript, and Prisma.

## Features

- User authentication with credentials
- Leave request management
- Calendar view for team availability
- Approval workflows
- Role-based access control (Employee, Supervisor, Admin)
- Leave balance tracking

## Prerequisites

- Node.js 18+
- PostgreSQL
- npm or yarn
- Docker (optional, for containerized deployment)

## Getting Started

### Without Docker

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Update the .env file with your configuration
   ```

3. Run database migrations:
   ```bash
   npm run db:push
   ```

4. Seed the database (optional):
   ```bash
   npm run db:seed
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

### With Docker

1. Set up environment variables:
   ```bash
   cp .env.example .env
   # Update the .env file with your configuration
   ```

2. Start the services:
   ```bash
   docker compose up
   ```

3. Run database migrations (first time setup):
   ```bash
   docker compose exec app npm run db:push
   ```

4. Seed the database (optional):
   ```bash
   docker compose exec app npm run db:seed
   ```

The application will be available at http://localhost:3000

## Environment Variables

The application requires the following environment variables:

- `DATABASE_URL` - PostgreSQL connection string
- `POSTGRES_USER` - PostgreSQL user (for db container)
- `POSTGRES_PASSWORD` - PostgreSQL password (for db container)
- `POSTGRES_DB` - PostgreSQL database name (for db container)
- `NEXTAUTH_SECRET` - Secret key for NextAuth.js
- `NEXTAUTH_URL` - The URL of your application

See `.env.example` for more details.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push database schema changes
- `npm run db:seed` - Seed the database
- `npm run db:studio` - Open Prisma Studio
- `npm run db:generate` - Generate Prisma client
- `npm run test` - Run tests
- `npm run test:watch` - Run tests in watch mode

## Project Structure

```
├── prisma/              # Prisma schema and migrations
├── src/
│   ├── app/             # Next.js App Router pages
│   ├── components/      # React components
│   ├── hooks/           # Custom hooks
│   ├── lib/             # Utility functions and configurations
│   ├── stores/          # Zustand stores
│   └── types/           # TypeScript types
├── public/              # Static assets
└── ...
```

## Technologies Used

- [Next.js 14](https://nextjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Prisma](https://www.prisma.io/)
- [PostgreSQL](https://www.postgresql.org/)
- [NextAuth.js](https://next-auth.js.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [React Hook Form](https://react-hook-form.com/)
- [Zod](https://zod.dev/)
- [Zustand](https://github.com/pmndrs/zustand)
- [TanStack Query](https://tanstack.com/query)
- [React Big Calendar](https://github.com/jquense/react-big-calendar)