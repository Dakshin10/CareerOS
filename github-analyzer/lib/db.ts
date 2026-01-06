import { Pool } from 'pg';

// Use POSTGRES_URL from .env
const pool = new Pool({
    connectionString: process.env.POSTGRES_URL,
});

export default pool;
