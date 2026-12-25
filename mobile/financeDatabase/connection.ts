import * as SQLite from 'expo-sqlite';
import { DEFAULT_CATEGORIES } from './defaultCategories';

const DATABASE_NAME = 'grana-na-rua.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

export async function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync(DATABASE_NAME)
      .then(async (database) => {
        await database.execAsync(`
          PRAGMA journal_mode = WAL;
          PRAGMA foreign_keys = ON;
          CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 80),
            amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
            kind TEXT NOT NULL CHECK (kind IN ('income', 'expense')),
            category TEXT NOT NULL CHECK (length(category) BETWEEN 1 AND 40),
            created_at TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL COLLATE NOCASE UNIQUE,
            icon TEXT NOT NULL,
            color TEXT NOT NULL,
            archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1)),
            default_budget_cents INTEGER CHECK (
              default_budget_cents IS NULL OR default_budget_cents > 0
            )
          );
          CREATE TABLE IF NOT EXISTS category_budgets (
            category_id INTEGER NOT NULL REFERENCES categories(id),
            month TEXT NOT NULL,
            amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
            PRIMARY KEY (category_id, month)
          );
          CREATE TABLE IF NOT EXISTS budget_alerts (
            category_id INTEGER NOT NULL REFERENCES categories(id),
            month TEXT NOT NULL,
            threshold INTEGER NOT NULL CHECK (threshold IN (80, 100)),
            PRIMARY KEY (category_id, month, threshold)
          );
        `);

        // Só num banco sem categorias: assim uma padrão renomeada não volta.
        await database.withTransactionAsync(async () => {
          const stored = await database.getFirstAsync<{ count: number }>(
            'SELECT COUNT(*) AS count FROM categories',
          );
          if (stored?.count) {
            return;
          }
          for (const category of DEFAULT_CATEGORIES) {
            await database.runAsync(
              'INSERT INTO categories (name, icon, color) VALUES (?, ?, ?)',
              category.name,
              category.icon,
              category.color,
            );
          }
        });

        const existingCategories = await database.getAllAsync<{ name: string }>(
          'SELECT DISTINCT category AS name FROM transactions',
        );
        for (const category of existingCategories) {
          await database.runAsync(
            `INSERT OR IGNORE INTO categories (name, icon, color) VALUES (?, ?, ?)`,
            category.name,
            'other',
            '#8E9386',
          );
        }

        return database;
      })
      .catch((error: unknown) => {
        databasePromise = undefined;
        throw error;
      });
  }

  return databasePromise;
}
