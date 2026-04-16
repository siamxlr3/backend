const { Client } = require('pg');
require('dotenv').config();

const createTables = async () => {
  if (!process.env.DATABASE_URL) {
    console.error("❌ DATABASE_URL is missing in .env! Cannot execute SQL migrations automatically.");
    console.log("Please paste your Supabase Postgres Connection URL inside .env as DATABASE_URL=...");
    process.exit(1);
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log("✅ Connected to Postgres database.");

    const sql = `
      CREATE TABLE IF NOT EXISTS public.users (
        id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        status BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );

      CREATE INDEX IF NOT EXISTS idx_users_name ON public.users (name);
      CREATE INDEX IF NOT EXISTS idx_users_email ON public.users (email);
      CREATE INDEX IF NOT EXISTS idx_users_status ON public.users (status);
    `;

    await client.query(sql);
    console.log("✅ Tables and indexes created successfully!");
  } catch (err) {
    console.error("❌ Error executing SQL:", err.message);
  } finally {
    await client.end();
  }
};

createTables();
