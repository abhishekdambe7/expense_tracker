import type { Transaction } from "@/types/database";

function escapeCsv(value: string | number): string {
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function downloadTransactionsCsv(transactions: Transaction[]): void {
  const header = [
    "Date",
    "Type",
    "Category",
    "Description",
    "Amount",
  ].map(escapeCsv);
  const rows = transactions.map((transaction) =>
    [
      transaction.transaction_date,
      transaction.type,
      transaction.category,
      transaction.description,
      transaction.amount.toFixed(2),
    ]
      .map(escapeCsv)
      .join(","),
  );
  const csv = [header.join(","), ...rows].join("\r\n");
  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}
