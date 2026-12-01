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

export type NewTransaction = Omit<Transaction, 'id' | 'createdAt'>;

export type CategoryExpense = {
  category: string;
  expenseCents: number;
};

export type Analytics = {
  categoryExpenses: CategoryExpense[];
  previousMonthExpenseCents: number;
};

export type Dashboard = {
  transactions: Transaction[];
  summary: Summary;
  analytics: Analytics;
};
