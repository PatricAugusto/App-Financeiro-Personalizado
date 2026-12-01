import { getDatabase } from './connection';
import type { CategoryBudget } from './types';

type BudgetRow = Omit<CategoryBudget, 'amountCents' | 'hasMonthlyOverride'> & {
  amountCents: number | null;
  hasMonthlyOverride: number;
};

export async function loadCategoryBudgets(month: string): Promise<CategoryBudget[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<BudgetRow>(
    `SELECT
       c.id AS categoryId,
       c.name AS category,
       c.icon,
       c.color,
       COALESCE(b.amount_cents, c.default_budget_cents) AS amountCents,
       COALESCE(spent.amountCents, 0) AS spentCents,
       CASE WHEN b.amount_cents IS NULL THEN 0 ELSE 1 END AS hasMonthlyOverride
     FROM categories c
     LEFT JOIN category_budgets b
       ON b.category_id = c.id AND b.month = ?
     LEFT JOIN (
       SELECT category, SUM(amount_cents) AS amountCents
       FROM transactions
       WHERE kind = 'expense' AND created_at >= ? AND created_at < ?
       GROUP BY category
     ) spent ON spent.category = c.name
     WHERE c.archived = 0 OR COALESCE(spent.amountCents, 0) > 0
     ORDER BY c.archived ASC, c.name COLLATE NOCASE ASC`,
    month,
    monthStartIso(month),
    nextMonthStartIso(month),
  );
  return rows.map((row) => ({
    ...row,
    hasMonthlyOverride: row.hasMonthlyOverride === 1,
  }));
}

export async function saveCategoryBudget(
  categoryId: number,
  month: string,
  amountCents: number | null,
  repeatMonthly: boolean,
): Promise<void> {
  if (amountCents !== null && (!Number.isInteger(amountCents) || amountCents <= 0)) {
    throw new Error('Informe um limite maior que zero ou deixe o campo vazio.');
  }
  if (!/^\d{4}-\d{2}$/.test(month)) {
    throw new Error('Selecione um mês válido para o orçamento.');
  }

  const database = await getDatabase();
  if (repeatMonthly) {
    await database.withTransactionAsync(async () => {
      const result = await database.runAsync(
        'UPDATE categories SET default_budget_cents = ? WHERE id = ?',
        amountCents,
        categoryId,
      );
      if (result.changes === 0) {
        throw new Error('Esta categoria não foi encontrada.');
      }

      await database.runAsync(
        'DELETE FROM category_budgets WHERE category_id = ? AND month = ?',
        categoryId,
        month,
      );
    });
    return;
  }

  if (amountCents === null) {
    await database.runAsync(
      'DELETE FROM category_budgets WHERE category_id = ? AND month = ?',
      categoryId,
      month,
    );
    return;
  }

  await database.runAsync(
    `INSERT INTO category_budgets (category_id, month, amount_cents)
     VALUES (?, ?, ?)
     ON CONFLICT(category_id, month)
     DO UPDATE SET amount_cents = excluded.amount_cents`,
    categoryId,
    month,
    amountCents,
  );
}

export async function claimBudgetAlert(
  categoryId: number,
  month: string,
  threshold: 80 | 100,
): Promise<boolean> {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT OR IGNORE INTO budget_alerts (category_id, month, threshold) VALUES (?, ?, ?)',
    categoryId,
    month,
    threshold,
  );
  return result.changes === 1;
}

export async function releaseBudgetAlert(
  categoryId: number,
  month: string,
  threshold: 80 | 100,
): Promise<void> {
  const database = await getDatabase();
  await database.runAsync(
    'DELETE FROM budget_alerts WHERE category_id = ? AND month = ? AND threshold = ?',
    categoryId,
    month,
    threshold,
  );
}

function monthStartIso(month: string) {
  return new Date(`${month}-01T00:00:00`).toISOString();
}

function nextMonthStartIso(month: string) {
  const start = new Date(`${month}-01T00:00:00`);
  start.setMonth(start.getMonth() + 1);
  return start.toISOString();
}
