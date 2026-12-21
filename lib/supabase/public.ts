import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { env } from '@/lib/env'

export function createPublicClient() {
  return createSupabaseClient(env.supabase.url, env.supabase.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
}
