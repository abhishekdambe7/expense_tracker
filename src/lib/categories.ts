import type { TransactionType } from "@/types/database";

export const CATEGORIES: Record<TransactionType, string[]> = {
  expense: [
    "Food & dining",
    "Transport",
    "Shopping",
    "Bills & utilities",
    "Housing",
    "Health",
    "Entertainment",
    "Education",
    "Travel",
    "Other",
  ],
  income: [
    "Salary",
    "Freelance",
    "Investments",
    "Gifts",
    "Other",
  ],
};

export const CHART_COLORS = [
  "#236b4c",
  "#84b89a",
  "#d9a441",
  "#5894a5",
  "#cf8068",
  "#8c78b4",
  "#c6a9a0",
  "#73817a",
  "#a4bf55",
  "#e1c66c",
];
