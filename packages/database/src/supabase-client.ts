import { createClient, SupabaseClient } from '@supabase/supabase-js'

/**
 * Shared Supabase client for the TegartkON platform.
 *
 * Uses the anon key for client-side operations (browser) and the
 * service-role key for server-side privileged operations (NestJS API).
 *
 * The clients are created lazily so that importing this module does not
 * throw during static prerendering (Next.js build) when the environment
 * variables are not yet available. The error is only raised when a client
 * is actually used at runtime.
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

let _supabase: SupabaseClient | null = null

/**
 * Public (anon) Supabase client — safe for browser usage.
 */
export function getSupabase(): SupabaseClient {
  if (!_supabase) {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error(
        'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.',
      )
    }
    _supabase = createClient(supabaseUrl, supabaseAnonKey)
  }
  return _supabase
}

/**
 * Public (anon) Supabase client — safe for browser usage.
 * Convenience accessor for callers that expect a direct export.
 */
export const supabase: SupabaseClient = new Proxy(
  {} as SupabaseClient,
  {
    get(_target, prop: string | symbol) {
      const client = getSupabase()
      const value = (client as unknown as Record<string | symbol, unknown>)[prop]
      return typeof value === 'function' ? value.bind(client) : value
    },
  },
)

/**
 * Admin (service-role) Supabase client — server-side only.
 * Bypasses RLS. Never expose this to the browser.
 * Returns null when the service-role key is not configured.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!supabaseServiceRoleKey) return null
  if (!supabaseUrl) {
    throw new Error(
      'Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL.',
    )
  }
  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

/**
 * Admin (service-role) Supabase client — server-side only.
 * Bypasses RLS. Never expose this to the browser.
 */
export const supabaseAdmin: SupabaseClient | null = supabaseServiceRoleKey
  ? new Proxy(
      {} as SupabaseClient,
      {
        get(_target, prop: string | symbol) {
          const client = getSupabaseAdmin()
          if (!client) return undefined
          const value = (client as unknown as Record<string | symbol, unknown>)[prop]
          return typeof value === 'function' ? value.bind(client) : value
        },
      },
    )
  : null
