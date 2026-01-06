import { db } from '@vercel/postgres';
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
    try {
        const client = await db.connect();
        // Read schema from scripts/schema.sql
        // Note: In production Vercel, reading files from process.cwd() can be tricky, 
        // but for local dev this works fine.
        const schemaPath = path.join(process.cwd(), 'scripts', 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        await client.sql.query(schemaSql);

        return NextResponse.json({ message: 'Database initialized successfully' });
    } catch (error) {
        console.error('DB Setup Error:', error);
        return NextResponse.json({ error: String(error) }, { status: 500 });
    }
}
