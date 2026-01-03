import { db } from '@vercel/postgres';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function main() {
  const client = await db.connect();

  try {
    const schemaPath = path.join(process.cwd(), 'scripts', 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Running schema setup...');
    await client.sql.query(schemaSql);
    console.log('Schema setup completed successfully.');
  } catch (error) {
    console.error('Error setting up schema:', error);
  } finally {
    await client.end();
  }
}

main();
