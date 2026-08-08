import { supabase } from './supabase-client'

export const getUserFromSession = async (sessionToken: string) => {
  const { data, error } = await supabase.auth.getUser(sessionToken)
  if (error) return null
  return data.user
}

export const createMerchant = async (
  email: string,
  password: string,
  name: string
) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        role: 'merchant',
      },
    },
  })
  if (error) throw error
  return data
}

export const loginMerchant = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  if (error) throw error
  return data
}

export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  })
  if (error) throw error
  return data
}
