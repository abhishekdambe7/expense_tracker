import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/format";

type SummaryCardsProps = {
  income: number;
  expenses: number;
};

export function SummaryCards({ income, expenses }: SummaryCardsProps) {
  const cards = [
    {
      label: "Total income",
      amount: income,
      icon: ArrowDownLeft,
      iconClass: "bg-emerald-50 text-forest",
      amountClass: "text-ink",
    },
    {
      label: "Total expenses",
      amount: expenses,
      icon: ArrowUpRight,
      iconClass: "bg-rose-50 text-rose-600",
      amountClass: "text-ink",
    },
    {
      label: "Net balance",
      amount: income - expenses,
      icon: Wallet,
      iconClass: "bg-amber-50 text-amber-700",
      amountClass: income - expenses < 0 ? "text-rose-600" : "text-forest",
    },
  ];

  return (
    <section
      aria-label="Financial summary"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      {cards.map(({ label, amount, icon: Icon, iconClass, amountClass }) => (
        <article className="panel flex items-center justify-between p-5" key={label}>
          <div>
            <p className="text-sm font-medium text-muted">{label}</p>
            <p className={`mt-2 text-2xl font-semibold tracking-tight ${amountClass}`}>
              {formatCurrency(amount)}
            </p>
          </div>
          <span className={`rounded-2xl p-3 ${iconClass}`}>
            <Icon size={21} aria-hidden="true" />
          </span>
        </article>
      ))}
    </section>
  );
}
