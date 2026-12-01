import { getDatabase } from './connection';
import type { NewTransaction, Transaction } from './types';

export async function createTransaction(input: NewTransaction): Promise<Transaction> {
  const database = await getDatabase();
  const createdAt = new Date().toISOString();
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

export async function deleteTransaction(id: number): Promise<void> {
  const database = await getDatabase();
  const result = await database.runAsync('DELETE FROM transactions WHERE id = ?', id);

  if (result.changes === 0) {
    throw new Error('Este lançamento não foi encontrado no dispositivo.');
  }
}
