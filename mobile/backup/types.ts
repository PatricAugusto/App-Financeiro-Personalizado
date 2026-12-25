export type BackupData = {
  app: 'loot';
  version: 1;
  exportedAt: string;
  categories: {
    id: number;
    name: string;
    icon: string;
    color: string;
    archived: number;
    defaultBudgetCents: number | null;
  }[];
  transactions: {
    id: number;
    title: string;
    amountCents: number;
    kind: 'income' | 'expense';
    category: string;
    createdAt: string;
  }[];
  budgets: {
    categoryId: number;
    month: string;
    amountCents: number;
  }[];
};
