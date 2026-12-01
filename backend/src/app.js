import express from 'express';
import cors from 'cors';
import { z } from 'zod';

const transactionInput = z.object({
  title: z.string().trim().min(1).max(80),
  amountCents: z.number().int().positive(),
  kind: z.enum(['income', 'expense']),
  category: z.string().trim().min(1).max(40),
});

export function createApp(db) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.get('/api/transactions', (_request, response) => {
    const transactions = db.prepare(`
      SELECT id, title, amount_cents AS amountCents, kind, category, created_at AS createdAt
      FROM transactions
      ORDER BY created_at DESC, id DESC
      LIMIT 50
    `).all();

    response.json({ transactions });
  });

  app.post('/api/transactions', (request, response) => {
    const parsed = transactionInput.safeParse(request.body);
    if (!parsed.success) {
      return response.status(400).json({
        error: 'Dados do lançamento inválidos.',
        details: parsed.error.issues.map(({ path, message }) => ({
          field: path.join('.'),
          message,
        })),
      });
    }

    const input = parsed.data;
    const createdAt = new Date().toISOString();
    const result = db.prepare(`
      INSERT INTO transactions (title, amount_cents, kind, category, created_at)
      VALUES (@title, @amountCents, @kind, @category, @createdAt)
    `).run({ ...input, createdAt });

    const transaction = db.prepare(`
      SELECT id, title, amount_cents AS amountCents, kind, category, created_at AS createdAt
      FROM transactions
      WHERE id = ?
    `).get(result.lastInsertRowid);

    return response.status(201).json({ transaction });
  });

  app.get('/api/summary', (_request, response) => {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const totals = db.prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN kind = 'income' THEN amount_cents ELSE 0 END), 0) AS incomeCents,
        COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount_cents ELSE 0 END), 0) AS expenseCents,
        COUNT(*) AS transactionCount
      FROM transactions
    `).get();
    const monthTotals = db.prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN kind = 'income' THEN amount_cents ELSE 0 END), 0) AS incomeCents,
        COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount_cents ELSE 0 END), 0) AS expenseCents
      FROM transactions
      WHERE created_at >= ?
    `).get(monthStart.toISOString());
    const xp = totals.transactionCount * 10;

    response.json({
      balanceCents: totals.incomeCents - totals.expenseCents,
      incomeCents: monthTotals.incomeCents,
      expenseCents: monthTotals.expenseCents,
      xp,
      level: Math.floor(xp / 100) + 1,
      xpIntoLevel: xp % 100,
      xpToNextLevel: 100,
      transactionCount: totals.transactionCount,
    });
  });

  app.use((error, _request, response, _next) => {
    console.error(error);
    response.status(500).json({ error: 'Erro interno ao processar a solicitação.' });
  });

  return app;
}
