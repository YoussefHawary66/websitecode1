import { createClient } from "@supabase/supabase-js"

// Configuration with fallback values
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xhmkehdmblzdtldnexqge.supabase.co"
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhobWtlaGRtbnB6dGxkbmV4cWdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA3MjM3NTcsImV4cCI6MjA2NjI5OTc1N30.Qr8bJW926US02ZeS2eXzEqtWRUn3AgJrr8VvpgwkQHY"

// Create Supabase client with enhanced options
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false
  }
}) 