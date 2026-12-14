"use client";

import { ArrowDownLeft, ArrowUpRight, Trash2 } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Transaction } from "@/types/database";

type TransactionsTableProps = {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
};

export function TransactionsTable({
  transactions,
  onEdit,
  onDelete,
}: TransactionsTableProps) {
  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-5">
        <div>
          <h2 className="section-title">Transactions</h2>
          <p className="mt-1 text-sm text-muted">
            {transactions.length} {transactions.length === 1 ? "entry" : "entries"} in this date range
          </p>
        </div>
      </div>

      {transactions.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/70 text-xs font-medium uppercase tracking-wide text-muted">
                <th className="px-5 py-3">Transaction</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((transaction) => {
                const isIncome = transaction.type === "income";
                const Icon = isIncome ? ArrowDownLeft : ArrowUpRight;
                return (
                  <tr className="group transition hover:bg-slate-50/70" key={transaction.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-xl p-2.5 ${
                            isIncome
                              ? "bg-emerald-50 text-forest"
                              : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          <Icon aria-hidden="true" size={17} />
                        </span>
                        <div>
                          <p className="max-w-[240px] truncate text-sm font-medium text-ink">
                            {transaction.description || transaction.category}
                          </p>
                          <p className="mt-0.5 text-xs capitalize text-muted">
                            {transaction.type}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-medium text-muted">
                        {transaction.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-muted">
                      {formatDate(transaction.transaction_date)}
                    </td>
                    <td
                      className={`whitespace-nowrap px-5 py-4 text-right text-sm font-semibold ${
                        isIncome ? "text-forest" : "text-ink"
                      }`}
                    >
                      {isIncome ? "+" : "−"}
                      {formatCurrency(transaction.amount)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex justify-end gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                        <button
                          aria-label={`Edit ${transaction.description || transaction.category}`}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-white hover:text-forest"
                          onClick={() => onEdit(transaction)}
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          aria-label={`Delete ${transaction.description || transaction.category}`}
                          className="rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600"
                          onClick={() => onDelete(transaction)}
                          type="button"
                        >
                          <Trash2 aria-hidden="true" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border-t border-slate-100 px-5 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-mint text-forest">
            <ArrowDownLeft aria-hidden="true" size={22} />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-ink">No transactions found</h3>
          <p className="mt-1 text-sm text-muted">
            Try a different date range or add your first transaction.
          </p>
        </div>
      )}
    </section>
  );
}
