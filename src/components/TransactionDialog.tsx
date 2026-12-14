"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { getErrorMessage } from "@/lib/format";
import type {
  Transaction,
  TransactionInput,
  TransactionType,
} from "@/types/database";

type TransactionDialogProps = {
  transaction: Transaction | null;
  onClose: () => void;
  onSave: (input: TransactionInput) => Promise<void>;
};

function today(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

export function TransactionDialog({
  transaction,
  onClose,
  onSave,
}: TransactionDialogProps) {
  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? "expense",
  );
  const [amount, setAmount] = useState(
    transaction ? String(transaction.amount) : "",
  );
  const [category, setCategory] = useState(
    transaction?.category ?? CATEGORIES.expense[0],
  );
  const [description, setDescription] = useState(
    transaction?.description ?? "",
  );
  const [date, setDate] = useState(
    transaction?.transaction_date ?? today(),
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setValidationError("Enter an amount greater than zero.");
      return;
    }
    if (parsedAmount > 1_000_000_000) {
      setValidationError("Amount must be $1,000,000,000 or less.");
      return;
    }
    if (!category.trim()) {
      setValidationError("Choose a category.");
      return;
    }
    if (!date || Number.isNaN(Date.parse(`${date}T00:00:00`))) {
      setValidationError("Choose a valid transaction date.");
      return;
    }
    if (description.length > 200) {
      setValidationError("Description must be 200 characters or fewer.");
      return;
    }

    setSaving(true);
    try {
      await onSave({
        type,
        amount: Math.round(parsedAmount * 100) / 100,
        category: category.trim(),
        description: description.trim(),
        transaction_date: date,
      });
      onClose();
    } catch (saveError) {
      setValidationError(getErrorMessage(saveError));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        aria-labelledby="transaction-dialog-title"
        aria-modal="true"
        className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
        role="dialog"
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-ink" id="transaction-dialog-title">
              {transaction ? "Edit transaction" : "Add transaction"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Keep your money picture up to date.
            </p>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-lg p-2 text-muted transition hover:bg-canvas hover:text-ink"
            onClick={onClose}
            type="button"
          >
            <X size={19} />
          </button>
        </div>

        <form className="grid gap-4" onSubmit={handleSubmit}>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-ink">Type</legend>
            <div className="grid grid-cols-2 rounded-xl bg-canvas p-1">
              {(["expense", "income"] as const).map((value) => (
                <button
                  aria-pressed={type === value}
                  className={`rounded-lg px-4 py-2.5 text-sm font-medium capitalize transition ${
                    type === value
                      ? "bg-white text-ink shadow-sm"
                      : "text-muted hover:text-ink"
                  }`}
                  key={value}
                  onClick={() => {
                    if (value !== type) {
                      setType(value);
                      setCategory(CATEGORIES[value][0]);
                    }
                  }}
                  type="button"
                >
                  {value}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium text-ink">
              Amount
              <span className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
                  $
                </span>
                <input
                  className="input-control w-full pl-7"
                  inputMode="decimal"
                  max="1000000000"
                  min="0.01"
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="0.00"
                  required
                  step="0.01"
                  type="number"
                  value={amount}
                />
              </span>
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-ink">
              Date
              <input
                className="input-control"
                onChange={(event) => setDate(event.target.value)}
                required
                type="date"
                value={date}
              />
            </label>
          </div>

          <label className="grid gap-1.5 text-sm font-medium text-ink">
            Category
            <select
              className="input-control"
              onChange={(event) => setCategory(event.target.value)}
              value={category}
            >
              {CATEGORIES[type].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5 text-sm font-medium text-ink">
            Description <span className="font-normal text-muted">Optional</span>
            <input
              className="input-control"
              maxLength={200}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What was this for?"
              type="text"
              value={description}
            />
          </label>

          {validationError && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
              {validationError}
            </p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <button
              className="button-secondary"
              disabled={saving}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button className="button-primary" disabled={saving} type="submit">
              {saving ? "Saving..." : transaction ? "Save changes" : "Add transaction"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
