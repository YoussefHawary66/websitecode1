import { createClient } from "@supabase/supabase-js"

// Toddler wholesale store data lives in the active toddler Supabase project
// (the old yarab project is paused). Publishable/anon key ships in client.
const supabaseUrl = "https://xuggpqrgjwjgmslyjjqg.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh1Z2dwcXJnandqZ21zbHlqanFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0NTg1MjUsImV4cCI6MjExMzAzNDUyNX0.6EzLpjEii-q96lJ_V4_3-0PDIYezXLcnRUQAWKUL1hs"

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false
  }
})
