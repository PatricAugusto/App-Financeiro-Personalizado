import { getDatabase } from './connection';
import type { BackupData } from '../backup/types';

export async function readBackupData(): Promise<BackupData> {
  const database = await getDatabase();
  const [categories, transactions, budgets] = await Promise.all([
    database.getAllAsync<BackupData['categories'][number]>(
      `SELECT id, name, icon, color, archived, default_budget_cents AS defaultBudgetCents
       FROM categories`,
    ),
    database.getAllAsync<BackupData['transactions'][number]>(
      `SELECT id, title, amount_cents AS amountCents, kind, category, created_at AS createdAt
       FROM transactions`,
    ),
    database.getAllAsync<BackupData['budgets'][number]>(
      `SELECT category_id AS categoryId, month, amount_cents AS amountCents
       FROM category_budgets`,
    ),
  ]);

  return {
    app: 'loot',
    version: 1,
    exportedAt: new Date().toISOString(),
    categories,
    transactions,
    budgets,
  };
}

// Substitui tudo dentro de uma transação: se algo falhar, os dados atuais ficam.
export async function replaceAllData(data: BackupData): Promise<void> {
  const database = await getDatabase();
  await database.withTransactionAsync(async () => {
    await database.execAsync(`
      DELETE FROM budget_alerts;
      DELETE FROM category_budgets;
      DELETE FROM transactions;
      DELETE FROM categories;
    `);
    for (const category of data.categories) {
      await database.runAsync(
        `INSERT INTO categories (id, name, icon, color, archived, default_budget_cents)
         VALUES (?, ?, ?, ?, ?, ?)`,
        category.id,
        category.name,
        category.icon,
        category.color,
        category.archived,
        category.defaultBudgetCents,
      );
    }
    for (const transaction of data.transactions) {
      await database.runAsync(
        `INSERT INTO transactions (id, title, amount_cents, kind, category, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        transaction.id,
        transaction.title,
        transaction.amountCents,
        transaction.kind,
        transaction.category,
        new Date(transaction.createdAt).toISOString(),
      );
    }
    for (const budget of data.budgets) {
      await database.runAsync(
        'INSERT INTO category_budgets (category_id, month, amount_cents) VALUES (?, ?, ?)',
        budget.categoryId,
        budget.month,
        budget.amountCents,
      );
    }
  });
}
