import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export function useUser() {
  const [user, setUser] = useState<any>(null)
  const [role, setRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession()
      const u = data.session?.user ?? null
      setUser(u)

      if (u) {
        const { data: roleData } = await supabase
          .rpc('get_user_role') // chama a função no Supabase
        setRole(roleData ?? null)
      }

      setLoading(false)
    }

    getSession()

    // listener de mudança de sessão
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setRole(null)
  }

  return { user, role, loading, logout }
}