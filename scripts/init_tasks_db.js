require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const createTasksTable = async () => {
  if (!process.env.DATABASE_URL) {
    console.log("❌ DATABASE_URL is missing in .env! Cannot execute SQL migrations automatically.");
    console.log(`
      Please run this exact SQL manually in your Supabase Dashboard -> SQL Editor:
      
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

      CREATE TABLE public.tasks (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          description TEXT,
          status TEXT DEFAULT 'pending',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );
      
      CREATE INDEX tasks_title_idx ON public.tasks (title);
      CREATE INDEX tasks_status_idx ON public.tasks (status);
      CREATE INDEX tasks_user_idx ON public.tasks (user_id);
      
      ALTER TABLE public.tasks DISABLE ROW LEVEL SECURITY;
    `);
    process.exit(1);
  }

  try {
    const client = await pool.connect();
    
    await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.tasks (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          description TEXT,
          status TEXT DEFAULT 'pending',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );
    `);

    // Indexes for fast querying (<500ms goals)
    await client.query(`CREATE INDEX IF NOT EXISTS tasks_title_idx ON public.tasks (title);`);
    await client.query(`CREATE INDEX IF NOT EXISTS tasks_status_idx ON public.tasks (status);`);
    await client.query(`CREATE INDEX IF NOT EXISTS tasks_user_idx ON public.tasks (user_id);`);

    await client.query(`ALTER TABLE public.tasks DISABLE ROW LEVEL SECURITY;`);

    console.log("✅ Tasks table and indexes created successfully!");
    client.release();
  } catch (err) {
    console.error("❌ Migration failed:", err);
  } finally {
    await pool.end();
  }
};

createTasksTable();
