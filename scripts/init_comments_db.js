require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const createCommentsTable = async () => {
  if (!process.env.DATABASE_URL) {
    console.log("❌ DATABASE_URL is missing in .env! Cannot execute SQL migrations automatically.");
    console.log(`
      Please run this exact SQL manually in your Supabase Dashboard -> SQL Editor:

      CREATE TABLE public.comments (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
          user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
          message TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );
      
      CREATE INDEX comments_task_idx ON public.comments (task_id);
      CREATE INDEX comments_user_idx ON public.comments (user_id);
      
      ALTER TABLE public.comments DISABLE ROW LEVEL SECURITY;
    `);
    process.exit(1);
  }

  try {
    const client = await pool.connect();
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.comments (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
          user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
          message TEXT NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
      );
    `);

    // Indexes for fast querying (<500ms goals)
    await client.query(`CREATE INDEX IF NOT EXISTS comments_task_idx ON public.comments (task_id);`);
    await client.query(`CREATE INDEX IF NOT EXISTS comments_user_idx ON public.comments (user_id);`);

    await client.query(`ALTER TABLE public.comments DISABLE ROW LEVEL SECURITY;`);

    console.log("✅ Comments table and indexes created successfully!");
    client.release();
  } catch (err) {
    console.error("❌ Migration failed:", err);
  } finally {
    await pool.end();
  }
};

createCommentsTable();
