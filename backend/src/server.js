import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { createDatabase } from './database.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
const databasePath = process.env.DATABASE_PATH ?? path.join(directory, '..', 'data', 'finance.sqlite');
const port = Number(process.env.PORT ?? 3001);
const db = createDatabase(databasePath);

createApp(db).listen(port, '0.0.0.0', () => {
  console.log(`Finance API listening on http://0.0.0.0:${port}`);
});
