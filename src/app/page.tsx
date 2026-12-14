"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Plus, WalletCards } from "lucide-react";
import { DateRangeFilter } from "@/components/DateRangeFilter";
import { SpendingCharts } from "@/components/SpendingCharts";
import { SummaryCards } from "@/components/SummaryCards";
import { TransactionDialog } from "@/components/TransactionDialog";
import { TransactionsTable } from "@/components/TransactionsTable";
import { useTransactions } from "@/hooks/useTransactions";
import { downloadTransactionsCsv } from "@/lib/csv";
import { formatCurrency, getErrorMessage } from "@/lib/format";
import type { Transaction, TransactionInput } from "@/types/database";

function currentMonthRange() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const lastDay = new Date(year, today.getMonth() + 1, 0).getDate();
  return {
    startDate: `${year}-${month}-01`,
    endDate: `${year}-${month}-${String(lastDay).padStart(2, "0")}`,
  };
}

export default function HomePage() {
  const [initialRange] = useState(currentMonthRange);
  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const {
    transactions,
    loading,
    error,
    dismissError,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactions({ startDate, endDate });

  const totals = useMemo(
    () =>
      transactions.reduce(
        (result, transaction) => {
          result[transaction.type] += transaction.amount;
          return result;
        },
        { income: 0, expense: 0 },
      ),
    [transactions],
  );

  async function saveTransaction(input: TransactionInput) {
    if (editingTransaction) {
      await updateTransaction(editingTransaction.id, input);
    } else {
      await addTransaction(input);
    }
    setEditingTransaction(null);
  }

  function openCreateDialog() {
    setEditingTransaction(null);
    setDialogOpen(true);
  }

  function openEditDialog(transaction: Transaction) {
    setEditingTransaction(transaction);
    setDialogOpen(true);
  }

  async function handleDelete(transaction: Transaction) {
    const label = transaction.description || transaction.category;
    if (!window.confirm(`Delete "${label}"? This cannot be undone.`)) return;
    setActionError(null);
    try {
      await deleteTransaction(transaction.id);
    } catch (deleteError) {
      setActionError(getErrorMessage(deleteError));
    }
  }

  const visibleError = actionError ?? error;
  const balance = totals.income - totals.expense;
  const dateRangeLabel =
    startDate === initialRange.startDate && endDate === initialRange.endDate
      ? "This month"
      : `${startDate} – ${endDate}`;

  return (
    <main className="min-h-screen pb-12">
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link className="flex items-center gap-3" href="/" aria-label="Pennywise home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-white">
              <WalletCards aria-hidden="true" size={22} />
            </span>
            <span>
              <span className="block text-base font-bold tracking-tight text-ink">
                pennywise
              </span>
              <span className="block text-xs text-muted">Your money, in balance.</span>
            </span>
          </Link>
          <button className="button-primary" onClick={openCreateDialog} type="button">
            <Plus aria-hidden="true" size={17} />
            <span className="hidden sm:inline">Add transaction</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-8 sm:px-6 lg:px-8">
        <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-medium text-forest">Your overview</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink">
              Good money habits start here.
            </h1>
            <p className="mt-2 text-sm text-muted">
              A clear view of what comes in and what goes out.
            </p>
          </div>
          <DateRangeFilter
            endDate={endDate}
            onEndDateChange={setEndDate}
            onStartDateChange={setStartDate}
            startDate={startDate}
          />
        </section>

        {visibleError && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            role="alert"
          >
            <span>{visibleError}</span>
            {error && !actionError && error.includes("Supabase is not configured") && (
              <span className="font-medium">
                Copy .env.example to .env.local and add your project credentials.
              </span>
            )}
            <button
              className="font-medium underline underline-offset-2"
              onClick={() => {
                setActionError(null);
                dismissError();
              }}
              type="button"
            >
              Dismiss
            </button>
          </div>
        )}

        <SummaryCards income={totals.income} expenses={totals.expense} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">Your activity</h2>
            <p className="mt-1 text-sm text-muted">
              {dateRangeLabel} · Balance{" "}
              <span className={balance < 0 ? "font-medium text-rose-600" : "font-medium text-forest"}>
                {formatCurrency(balance)}
              </span>
            </p>
          </div>
          <button
            className="button-secondary"
            disabled={!transactions.length || loading}
            onClick={() => downloadTransactionsCsv(transactions)}
            type="button"
          >
            <Download aria-hidden="true" size={16} />
            Export CSV
          </button>
        </div>

        {loading ? (
          <div className="panel flex min-h-64 items-center justify-center text-sm text-muted" role="status">
            Loading your transactions...
          </div>
        ) : (
          <>
            <SpendingCharts transactions={transactions} />
            <TransactionsTable
              onDelete={(transaction) => void handleDelete(transaction)}
              onEdit={openEditDialog}
              transactions={transactions}
            />
          </>
        )}
      </div>

      {dialogOpen && (
        <TransactionDialog
          onClose={() => {
            setDialogOpen(false);
            setEditingTransaction(null);
          }}
          onSave={saveTransaction}
          transaction={editingTransaction}
        />
      )}
    </main>
  );
}
