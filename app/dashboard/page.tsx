'use client'

import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function Dashboard() {
  const router = useRouter()

  useEffect(() => {
    async function checkUser() {
      const { data } = await supabase.auth.getSession()

      if (!data.session) {
        router.push('/login')
      }
    }

    checkUser()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      
      {/* MENU */}
      <aside style={{
        width: 200,
        background: '#723300',
        padding: 20
      }}>
        <h3>Menu</h3>
        <ul>
          <li>Clientes</li>
          <li>Agendamentos</li>
          <li>Configurações</li>
        </ul>

        <button onClick={handleLogout} style={{ marginTop: 20 }}>
          Sair
        </button>
      </aside>

      {/* CONTEÚDO */}
      <main style={{ flex: 1, padding: 40 }}>
        <h1>Dashboard</h1>
        <p>Você está logado 🎉</p>
      </main>

    </div>
  )
}