# Pennywise — Expense Tracker

A responsive personal finance dashboard built with Next.js, TypeScript, Tailwind CSS, Recharts, and Supabase. Track income and expenses, review a date-range summary, visualize spending, and export transactions to CSV.

## Features

- Add, edit, and delete income and expense transactions.
- Categorize transactions and optionally add a description.
- Review income, expenses, and net balance for a selected date range. The default range is the current month.
- Explore spending by category and monthly income/expense totals.
- Filter the dashboard and export the filtered transactions as CSV.
- Persist transactions in Supabase with per-user row-level security.
- Create an isolated anonymous Supabase account automatically for each browser session; no application login screen is required.
- Validate transaction values in the form and enforce corresponding constraints in the database.

## Requirements

- Node.js 20.9 or newer.
- npm.
- A Supabase project with Anonymous Sign-Ins enabled.

## Run locally

1. Install packages:

   ```bash
   npm install
   ```

2. In your Supabase project, open **Authentication → Providers → Anonymous Sign-Ins** and enable anonymous sign-in.

3. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).

4. Copy `.env.example` to `.env.local` and fill in the project URL and anon/public key from **Project Settings → API**:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key
   ```

   The publishable key is intended for browser use. Do not put a Supabase secret or `service_role` key in a `NEXT_PUBLIC_` variable or commit credentials.

5. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Database schema

The SQL script creates `public.transactions` with:

| Column | Type | Details |
| --- | --- | --- |
| `id` | `uuid` | Primary key, generated automatically |
| `user_id` | `uuid` | References `auth.users`; defaults to the current Supabase user |
| `type` | `text` | `income` or `expense` |
| `amount` | `numeric(12,2)` | Must be greater than zero and at most 1,000,000,000 |
| `category` | `text` | Required, 1–80 characters |
| `description` | `text` | Optional, at most 200 characters |
| `transaction_date` | `date` | Transaction date |
| `created_at` | `timestamptz` | Insertion timestamp |

Row-level security restricts select, insert, update, and delete operations to the authenticated user who owns each row. The app uses Supabase anonymous auth to provide a per-browser user identity. Clearing browser storage or switching browsers creates a different anonymous identity; anonymous accounts are not recoverable unless your application adds an account-linking or sign-in flow.

## Project structure

```text
.
├── src/
│   ├── app/
│   │   ├── globals.css              # Tailwind layers and shared component styles
│   │   ├── layout.tsx               # Root layout and metadata
│   │   └── page.tsx                 # Dashboard, filters, summaries, and actions
│   ├── components/
│   │   ├── DateRangeFilter.tsx      # Start/end date controls
│   │   ├── SpendingCharts.tsx       # Recharts category and monthly charts
│   │   ├── SummaryCards.tsx         # Income, expense, and balance cards
│   │   ├── TransactionDialog.tsx    # Validated create/edit form
│   │   └── TransactionsTable.tsx    # Transaction list and row actions
│   ├── hooks/
│   │   └── useTransactions.ts       # Supabase session and transaction CRUD
│   ├── lib/
│   │   ├── categories.ts            # Category and chart color definitions
│   │   ├── csv.ts                   # CSV generation and browser download
│   │   ├── format.ts                # Currency, date, and error formatting
│   │   └── supabase.ts              # Typed Supabase client
│   └── types/
│       └── database.ts              # Transaction and Supabase database types
├── supabase/
│   └── schema.sql                   # Table, index, constraints, grants, and RLS
├── .env.example
├── eslint.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm run lint` | Run the Next.js ESLint checks |
