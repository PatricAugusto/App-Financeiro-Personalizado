import { getDatabase } from './connection';
import { localDayStartIso, nextLocalDayStartIso, toStoredDate } from '../financeDate';
import type { LastCategories, NewTransaction, Transaction, TransactionFilters } from './types';

export async function createTransaction(input: NewTransaction): Promise<Transaction> {
  const database = await getDatabase();
  const createdAt = toStoredDate(input.date);
  const result = await database.runAsync(
    `INSERT INTO transactions (title, amount_cents, kind, category, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    input.title,
    input.amountCents,
    input.kind,
    input.category,
    createdAt,
  );
  const transaction = await database.getFirstAsync<Transaction>(
    `SELECT id, title, amount_cents AS amountCents, kind, category, created_at AS createdAt
     FROM transactions
     WHERE id = ?`,
    result.lastInsertRowId,
  );

  if (!transaction) {
    throw new Error('O lançamento foi salvo, mas não pôde ser carregado.');
  }

  return transaction;
}

export async function loadLastCategories(): Promise<LastCategories> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<{ kind: Transaction['kind']; category: string }>(
    `SELECT kind, category FROM transactions
     WHERE id IN (SELECT MAX(id) FROM transactions GROUP BY kind)`,
  );
  return Object.fromEntries(rows.map((row) => [row.kind, row.category]));
}

export async function updateTransaction(
  id: number,
  input: NewTransaction,
): Promise<void> {
  const database = await getDatabase();
  const result = await database.runAsync(
    `UPDATE transactions
     SET title = ?, amount_cents = ?, kind = ?, category = ?, created_at = ?
     WHERE id = ?`,
    input.title,
    input.amountCents,
    input.kind,
    input.category,
    toStoredDate(input.date),
    id,
  );
  if (result.changes === 0) {
    throw new Error('Este lançamento não foi encontrado.');
  }
}

export async function deleteTransaction(id: number): Promise<void> {
  const database = await getDatabase();
  const result = await database.runAsync('DELETE FROM transactions WHERE id = ?', id);

  if (result.changes === 0) {
    throw new Error('Este lançamento não foi encontrado no dispositivo.');
  }
}

export async function searchTransactions(
  filters: TransactionFilters,
): Promise<Transaction[]> {
  const database = await getDatabase();
  const conditions: string[] = [];
  const values: (string | number)[] = [];

  if (filters.search?.trim()) {
    conditions.push('title LIKE ? COLLATE NOCASE');
    values.push(`%${filters.search.trim()}%`);
  }
  if (filters.category) {
    conditions.push('category = ?');
    values.push(filters.category);
  }
  if (filters.kind && filters.kind !== 'all') {
    conditions.push('kind = ?');
    values.push(filters.kind);
  }
  if (filters.fromDate) {
    conditions.push('created_at >= ?');
    values.push(localDayStartIso(filters.fromDate));
  }
  if (filters.toDate) {
    conditions.push('created_at < ?');
    values.push(nextLocalDayStartIso(filters.toDate));
  }
  if (filters.minAmountCents !== null && filters.minAmountCents !== undefined) {
    conditions.push('amount_cents >= ?');
    values.push(filters.minAmountCents);
  }
  if (filters.maxAmountCents !== null && filters.maxAmountCents !== undefined) {
    conditions.push('amount_cents <= ?');
    values.push(filters.maxAmountCents);
  }
  if (
    filters.fromDate &&
    filters.toDate &&
    filters.fromDate > filters.toDate
  ) {
    throw new Error('A data inicial deve ser anterior à data final.');
  }
  if (
    filters.minAmountCents !== null &&
    filters.minAmountCents !== undefined &&
    filters.maxAmountCents !== null &&
    filters.maxAmountCents !== undefined &&
    filters.minAmountCents > filters.maxAmountCents
  ) {
    throw new Error('O valor mínimo deve ser menor que o valor máximo.');
  }

  const whereClause = conditions.length > 0
    ? `WHERE ${conditions.join(' AND ')}`
    : '';
  return database.getAllAsync<Transaction>(
    `SELECT id, title, amount_cents AS amountCents, kind, category, created_at AS createdAt
     FROM transactions
     ${whereClause}
     ORDER BY created_at DESC, id DESC`,
    ...values,
  );
}
