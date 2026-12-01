import * as SQLite from 'expo-sqlite';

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

type Totals = {
  incomeCents: number;
  expenseCents: number;
  transactionCount: number;
};

type MonthlyTotals = Pick<Totals, 'incomeCents' | 'expenseCents'>;

type PreviousMonthTotals = {
  expenseCents: number;
};

const DATABASE_NAME = 'grana-na-rua.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

async function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME)
      .then(async (database) => {
        await database.execAsync(`
          PRAGMA journal_mode = WAL;
          CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 80),
            amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
            kind TEXT NOT NULL CHECK (kind IN ('income', 'expense')),
            category TEXT NOT NULL CHECK (length(category) BETWEEN 1 AND 40),
            created_at TEXT NOT NULL
          );
        `);
        return database;
      })
      .catch((error: unknown) => {
        databasePromise = undefined;
        throw error;
      });
  }

  return databasePromise;
}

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

export async function loadDashboard(): Promise<Dashboard> {
  const database = await getDatabase();
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const nextMonthStart = new Date(monthStart);
  nextMonthStart.setMonth(nextMonthStart.getMonth() + 1);
  const previousMonthStart = new Date(monthStart);
  previousMonthStart.setMonth(previousMonthStart.getMonth() - 1);

  const [transactions, totals, monthlyTotals, categoryExpenses, previousMonthTotals] =
    await Promise.all([
    database.getAllAsync<Transaction>(`
      SELECT id, title, amount_cents AS amountCents, kind, category, created_at AS createdAt
      FROM transactions
      ORDER BY created_at DESC, id DESC
      LIMIT 50
    `),
    database.getFirstAsync<Totals>(`
      SELECT
        COALESCE(SUM(CASE WHEN kind = 'income' THEN amount_cents ELSE 0 END), 0) AS incomeCents,
        COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount_cents ELSE 0 END), 0) AS expenseCents,
        COUNT(*) AS transactionCount
      FROM transactions
    `),
    database.getFirstAsync<MonthlyTotals>(
      `SELECT
        COALESCE(SUM(CASE WHEN kind = 'income' THEN amount_cents ELSE 0 END), 0) AS incomeCents,
        COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount_cents ELSE 0 END), 0) AS expenseCents
      FROM transactions
      WHERE created_at >= ? AND created_at < ?`,
      monthStart.toISOString(),
      nextMonthStart.toISOString(),
    ),
    database.getAllAsync<CategoryExpense>(
      `SELECT category, SUM(amount_cents) AS expenseCents
       FROM transactions
       WHERE kind = 'expense' AND created_at >= ? AND created_at < ?
       GROUP BY category
       ORDER BY expenseCents DESC, category ASC`,
      monthStart.toISOString(),
      nextMonthStart.toISOString(),
    ),
    database.getFirstAsync<PreviousMonthTotals>(
      `SELECT COALESCE(SUM(amount_cents), 0) AS expenseCents
       FROM transactions
       WHERE kind = 'expense' AND created_at >= ? AND created_at < ?`,
      previousMonthStart.toISOString(),
      monthStart.toISOString(),
    ),
  ]);

  if (!totals || !monthlyTotals || !previousMonthTotals) {
    throw new Error('Não foi possível calcular o resumo financeiro local.');
  }

  const xp = totals.transactionCount * 10;

  return {
    transactions,
    summary: {
      balanceCents: totals.incomeCents - totals.expenseCents,
      incomeCents: monthlyTotals.incomeCents,
      expenseCents: monthlyTotals.expenseCents,
      xp,
      level: Math.floor(xp / 100) + 1,
      xpIntoLevel: xp % 100,
      xpToNextLevel: 100,
      transactionCount: totals.transactionCount,
    },
    analytics: {
      categoryExpenses,
      previousMonthExpenseCents: previousMonthTotals.expenseCents,
    },
  };
}
