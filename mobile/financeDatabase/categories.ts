import { getDatabase } from './connection';
import type { Category, CategoryDraft } from './types';

type CategoryRow = Omit<Category, 'archived'> & {
  archived: number;
};

function mapCategory(category: CategoryRow): Category {
  return {
    ...category,
    archived: category.archived === 1,
  };
}

function validateCategory(input: CategoryDraft) {
  const name = input.name.trim();
  if (!name || name.length > 40) {
    throw new Error('O nome da categoria deve ter entre 1 e 40 caracteres.');
  }
  if (!input.icon.trim()) {
    throw new Error('Escolha um ícone para a categoria.');
  }
  if (!/^#[0-9A-Fa-f]{6}$/.test(input.color)) {
    throw new Error('Escolha uma cor válida para a categoria.');
  }
  return { ...input, name };
}

export async function loadCategories(includeArchived = false): Promise<Category[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<CategoryRow>(
    `SELECT
       id,
       name,
       icon,
       color,
       archived,
       default_budget_cents AS defaultBudgetCents
     FROM categories
     ${includeArchived ? '' : 'WHERE archived = 0'}
     ORDER BY archived ASC, name COLLATE NOCASE ASC`,
  );
  return rows.map(mapCategory);
}

export async function saveCategory(
  input: CategoryDraft,
  id?: number,
): Promise<Category> {
  const database = await getDatabase();
  const category = validateCategory(input);

  if (id === undefined) {
    const result = await database.runAsync(
      'INSERT INTO categories (name, icon, color) VALUES (?, ?, ?)',
      category.name,
      category.icon,
      category.color,
    );
    const created = await database.getFirstAsync<CategoryRow>(
      `SELECT id, name, icon, color, archived, default_budget_cents AS defaultBudgetCents
       FROM categories
       WHERE id = ?`,
      result.lastInsertRowId,
    );
    if (!created) {
      throw new Error('A categoria foi salva, mas não pôde ser carregada.');
    }
    return mapCategory(created);
  }

  let updated: Category | null = null;
  await database.withTransactionAsync(async () => {
    const current = await database.getFirstAsync<{ name: string }>(
      'SELECT name FROM categories WHERE id = ?',
      id,
    );
    if (!current) {
      throw new Error('Esta categoria não foi encontrada.');
    }

    await database.runAsync(
      'UPDATE categories SET name = ?, icon = ?, color = ? WHERE id = ?',
      category.name,
      category.icon,
      category.color,
      id,
    );
    if (current.name !== category.name) {
      // Lançamentos sem descrição usam o nome da categoria como título.
      await database.runAsync(
        'UPDATE transactions SET title = ? WHERE category = ? AND title = ?',
        category.name,
        current.name,
        current.name,
      );
      await database.runAsync(
        'UPDATE transactions SET category = ? WHERE category = ?',
        category.name,
        current.name,
      );
    }
    const row = await database.getFirstAsync<CategoryRow>(
      `SELECT id, name, icon, color, archived, default_budget_cents AS defaultBudgetCents
       FROM categories
       WHERE id = ?`,
      id,
    );
    if (row) {
      updated = mapCategory(row);
    }
  });

  if (!updated) {
    throw new Error('A categoria atualizada não pôde ser carregada.');
  }
  return updated;
}

export async function setCategoryArchived(id: number, archived: boolean): Promise<void> {
  const database = await getDatabase();
  if (archived) {
    const activeCount = await database.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM categories WHERE archived = 0',
    );
    if (activeCount?.count === 1) {
      throw new Error('Mantenha pelo menos uma categoria ativa.');
    }
  }

  const result = await database.runAsync(
    'UPDATE categories SET archived = ? WHERE id = ?',
    archived ? 1 : 0,
    id,
  );
  if (result.changes === 0) {
    throw new Error('Esta categoria não foi encontrada.');
  }
}
