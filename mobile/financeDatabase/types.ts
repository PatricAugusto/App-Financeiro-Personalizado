export type Transaction = {
  id: number;
  title: string;
  amountCents: number;
  kind: 'income' | 'expense';
  category: string;
  createdAt: string;
};

export type TransactionKind = Transaction['kind'];

export type Summary = {
  balanceCents: number;
  incomeCents: number;
  expenseCents: number;
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpToNextLevel: number;
  transactionCount: number;
};

export type LastCategories = Partial<Record<TransactionKind, string>>;

export type NewTransaction = Omit<Transaction, 'id' | 'createdAt'> & {
  date: string;
};

export type Category = {
  id: number;
  name: string;
  icon: string;
  color: string;
  archived: boolean;
  defaultBudgetCents: number | null;
};

export type CategoryDraft = Pick<Category, 'name' | 'icon' | 'color'>;

export type CategoryBudget = {
  categoryId: number;
  category: string;
  icon: string;
  color: string;
  amountCents: number | null;
  spentCents: number;
  hasMonthlyOverride: boolean;
};

export type TransactionFilters = {
  search?: string;
  category?: string;
  kind?: TransactionKind | 'all';
  fromDate?: string;
  toDate?: string;
  minAmountCents?: number | null;
  maxAmountCents?: number | null;
};

export type CategoryExpense = {
  category: string;
  icon: string;
  color: string;
  expenseCents: number;
};

export type MonthTotals = {
  month: string;
  incomeCents: number;
  expenseCents: number;
};

export type Analytics = {
  history: MonthTotals[];
  categoryExpenses: CategoryExpense[];
  previousMonthExpenseCents: number;
};

export type Dashboard = {
  transactions: Transaction[];
  summary: Summary;
  analytics: Analytics;
};
