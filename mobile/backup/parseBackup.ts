import type { BackupData } from './types';

type Row = Record<string, unknown>;

const INVALID = 'Este arquivo não é um backup válido do Loot.';

function isRow(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value: unknown, maxLength: number) {
  return typeof value === 'string' && value.length >= 1 && value.length <= maxLength;
}

function isPositive(value: unknown) {
  return Number.isSafeInteger(value) && (value as number) > 0;
}

function rows(value: unknown, isValid: (row: Row) => boolean) {
  if (!Array.isArray(value) || !value.every((row) => isRow(row) && isValid(row))) {
    throw new Error(INVALID);
  }
  return value as Row[];
}

function assertUnique(values: unknown[]) {
  if (new Set(values).size !== values.length) {
    throw new Error(INVALID);
  }
}

// Confere o arquivo inteiro antes de apagar qualquer dado do aparelho.
export function parseBackup(content: string): BackupData {
  let data: unknown;
  try {
    data = JSON.parse(content);
  } catch {
    throw new Error(INVALID);
  }
  if (!isRow(data) || data.app !== 'loot') {
    throw new Error(INVALID);
  }
  if (data.version !== 1) {
    throw new Error('Este backup é de uma versão mais nova do app. Atualize o Loot.');
  }

  const categories = rows(data.categories, (row) =>
    isPositive(row.id) &&
    isText(row.name, 40) &&
    isText(row.icon, 16) &&
    typeof row.color === 'string' && /^#[0-9A-Fa-f]{6}$/.test(row.color) &&
    (row.archived === 0 || row.archived === 1) &&
    (row.defaultBudgetCents === null || isPositive(row.defaultBudgetCents)));
  const transactions = rows(data.transactions, (row) =>
    isPositive(row.id) &&
    isText(row.title, 80) &&
    isPositive(row.amountCents) &&
    (row.kind === 'income' || row.kind === 'expense') &&
    isText(row.category, 40) &&
    typeof row.createdAt === 'string' && !Number.isNaN(Date.parse(row.createdAt)));
  const categoryIds = new Set(categories.map((row) => row.id));
  const budgets = rows(data.budgets, (row) =>
    categoryIds.has(row.categoryId) &&
    typeof row.month === 'string' && /^\d{4}-\d{2}$/.test(row.month) &&
    isPositive(row.amountCents));

  if (categories.length === 0) {
    throw new Error(INVALID);
  }
  assertUnique(categories.map((row) => row.id));
  assertUnique(categories.map((row) => (row.name as string).toLowerCase()));
  assertUnique(transactions.map((row) => row.id));
  assertUnique(budgets.map((row) => `${row.categoryId}/${row.month}`));

  return data as BackupData;
}
