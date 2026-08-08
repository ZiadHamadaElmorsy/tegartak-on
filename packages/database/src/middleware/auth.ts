import { supabase } from '../supabase-client'

export const withAuth = async (req: Request) => {
  const authHeader = req.headers.get('authorization')

  if (!authHeader) {
    return { error: 'No authorization header' }
  }

  const token = authHeader.split(' ')[1]

  if (!token) {
    return { error: 'No token provided' }
  }

  const { data, error } = await supabase.auth.getUser(token)

  if (error || !data.user) {
    return { error: 'Invalid or expired token' }
  }

  return { user: data.user }
}
