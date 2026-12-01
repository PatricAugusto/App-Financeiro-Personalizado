import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from './app.js';
import { createDatabase } from './database.js';

const db = createDatabase(':memory:');
const server = createApp(db).listen(0);
let baseUrl;

before(async () => {
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  db.close();
});

test('creates transactions and includes them in the financial summary', async () => {
  const created = await fetch(`${baseUrl}/api/transactions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      title: 'Freela',
      amountCents: 125000,
      kind: 'income',
      category: 'Trabalho',
    }),
  });

  assert.equal(created.status, 201);
  const { transaction } = await created.json();
  assert.equal(transaction.amountCents, 125000);
  assert.equal(transaction.kind, 'income');

  const expense = await fetch(`${baseUrl}/api/transactions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      title: 'Almoço',
      amountCents: 6000,
      kind: 'expense',
      category: 'Comida',
    }),
  });
  assert.equal(expense.status, 201);

  const summaryResponse = await fetch(`${baseUrl}/api/summary`);
  const summary = await summaryResponse.json();
  assert.equal(summary.balanceCents, 119000);
  assert.equal(summary.incomeCents, 125000);
  assert.equal(summary.expenseCents, 6000);
  assert.equal(summary.xp, 20);
  assert.equal(summary.level, 1);
});

test('rejects invalid transaction data without storing it', async () => {
  const response = await fetch(`${baseUrl}/api/transactions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      title: '',
      amountCents: -10,
      kind: 'expense',
      category: 'Comida',
    }),
  });

  assert.equal(response.status, 400);
  const { error } = await response.json();
  assert.equal(error, 'Dados do lançamento inválidos.');
});
