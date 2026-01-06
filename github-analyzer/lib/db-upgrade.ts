import 'dotenv/config';
import pool from "@/lib/db";

export async function upgradeDatabase() {
  const client = await pool.connect();
  try {
    console.log("Upgrading database schema...");

    // 0. Users Table (Moved from auth.ts)
    await client.query(`
          CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            email VARCHAR(255) UNIQUE,
            name VARCHAR(255),
            image TEXT,
            github_id VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );
        `);
    console.log("Checked/Created users");

    // 1. Audit Logs Table
    await client.query(`
          CREATE TABLE IF NOT EXISTS audit_logs (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id VARCHAR(255) NOT NULL,
            action_type VARCHAR(50) NOT NULL,
            agent_name VARCHAR(50), 
            details JSONB,
            status VARCHAR(20) DEFAULT 'SUCCESS',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );
        `);
    console.log("Checked/Created audit_logs");

    // 2. Chat Sessions Table
    await client.query(`
          CREATE TABLE IF NOT EXISTS chat_sessions (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id VARCHAR(255) NOT NULL,
            title VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );
        `);
    console.log("Checked/Created chat_sessions");

    // 3. Chat Messages Table
    await client.query(`
          CREATE TABLE IF NOT EXISTS chat_messages (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
            role VARCHAR(20) NOT NULL, -- 'user', 'assistant'
            content TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          );
        `);
    console.log("Checked/Created chat_messages");

    // 4. Skill Analyses Table (Moved from skill-analyzer.ts implicitly, making sure it exists here)
    await client.query(`
             CREATE TABLE IF NOT EXISTS skill_analyses (
               user_id VARCHAR(255) PRIMARY KEY,
               data JSONB,
               updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);
    console.log("Checked/Created skill_analyses");

  } catch (error) {
    console.error("Database upgrade failed:", error);
  } finally {
    client.release();
  }
}

// Allow running directly: npx tsx lib/db-upgrade.ts
if (require.main === module) {
  upgradeDatabase().then(() => {
    console.log("Done");
    process.exit(0);
  });
}
