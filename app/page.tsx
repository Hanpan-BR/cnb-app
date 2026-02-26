'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useUser } from '@/lib/useUser'

export default function Home() {
  const { user, role, loading: userLoading, logout } = useUser()
  const [clientes, setClientes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // Form state
  const [formOpen, setFormOpen] = useState(false)
  const [editingCliente, setEditingCliente] = useState<any | null>(null)
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    email: '',
    canal_origem: '',
    redes_sociais: '{}',
    observacoes: ''
  })

  // Estilo padrão para todos inputs e textareas
  const inputStyle = {
    display: 'block',
    marginBottom: 10,
    width: '100%',
    backgroundColor: 'white',
    color: 'black',
    padding: '8px',
    border: '1px solid #ccc',
    borderRadius: '4px',
  }

  // Carrega clientes
  useEffect(() => {
    if (!user) return

    const loadClientes = async () => {
      setLoading(true)
      const { data, error } = await supabase.from('clientes').select('*')
      if (error) console.error('Erro:', error)
      else setClientes(data ?? [])
      setLoading(false)
    }

    loadClientes()
  }, [user])

  // Popula form se for editar
  useEffect(() => {
    if (editingCliente) {
      setFormData({
        nome: editingCliente.nome || '',
        telefone: editingCliente.telefone || '',
        email: editingCliente.email || '',
        canal_origem: editingCliente.canal_origem || '',
        redes_sociais: JSON.stringify(editingCliente.redes_sociais || {}),
        observacoes: editingCliente.observacoes || ''
      })
      setFormOpen(true)
    }
  }, [editingCliente])

  if (userLoading) return <p>Carregando usuário...</p>
  if (!user) return (
    <div style={{ padding: 40 }}>
      <p>Você precisa fazer login.</p>
      <a href="/login">Ir para login</a>
    </div>
  )

  const handleSubmit = async () => {
    try {
      const payload = { ...formData, redes_sociais: JSON.parse(formData.redes_sociais) }

      if (editingCliente) {
        // Update
        const { data, error } = await supabase
          .from('clientes')
          .update(payload)
          .eq('id', editingCliente.id)
        if (error) throw error
        setClientes(clientes.map(c => c.id === editingCliente.id ? data[0] : c))
      } else {
        // Insert
        const { data, error } = await supabase
          .from('clientes')
          .insert(payload)
        if (error) throw error
        setClientes([...clientes, data[0]])
      }

      setFormOpen(false)
      setEditingCliente(null)
      setFormData({ nome: '', telefone: '', email: '', canal_origem: '', redes_sociais: '{}', observacoes: '' })
    } catch (err: any) {
      alert('Erro: ' + err.message)
    }
  }

  return (
    <div style={{ padding: 40 }}>
      <h1>Clientes</h1>
      <p>Logado como <strong>{user.email}</strong> (role: {role})</p>
      <button onClick={logout}>Sair</button>

      {loading && <p>Carregando clientes...</p>}

      {!loading && clientes.length === 0 && <p>Nenhum cliente encontrado.</p>}

      {!loading && clientes.length > 0 && (
        <ul>
          {clientes.map((c) => (
            <li key={c.id}>
              <strong>{c.nome}</strong> - {c.telefone || '-'} - {c.email || '-'}
              {role === 'admin' && (
                <button
                  style={{ marginLeft: 10 }}
                  onClick={async () => {
                    await supabase.from('clientes').delete().eq('id', c.id)
                    setClientes(clientes.filter(cl => cl.id !== c.id))
                  }}
                >
                  Deletar
                </button>
              )}
              {(role === 'admin' || role === 'manager') && (
                <button
                  style={{ marginLeft: 10 }}
                  onClick={() => setEditingCliente(c)}
                >
                  Editar
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {(role === 'admin' || role === 'manager' || role === 'worker') && (
        <div style={{ marginTop: 20 }}>
          <button onClick={() => { setFormOpen(true); setEditingCliente(null) }}>
            {editingCliente ? 'Editar Cliente' : 'Adicionar Cliente'}
          </button>
        </div>
      )}

      {formOpen && (
        <div style={{ marginTop: 20, border: '1px solid #ccc', padding: 20, maxWidth: 500 }}>
          <h3>{editingCliente ? 'Editar Cliente' : 'Novo Cliente'}</h3>

          <input
            type="text"
            placeholder="Nome"
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="Telefone"
            value={formData.telefone}
            onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
            style={inputStyle}
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="Canal de Origem"
            value={formData.canal_origem}
            onChange={(e) => setFormData({ ...formData, canal_origem: e.target.value })}
            style={inputStyle}
          />
          <textarea
            placeholder='Redes Sociais (JSON)'
            value={formData.redes_sociais}
            onChange={(e) => setFormData({ ...formData, redes_sociais: e.target.value })}
            style={inputStyle}
          />
          <textarea
            placeholder="Observações"
            value={formData.observacoes}
            onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
            style={inputStyle}
          />

          <button onClick={handleSubmit} style={{ marginRight: 10 }}>
            Salvar
          </button>
          <button onClick={() => { setFormOpen(false); setEditingCliente(null) }}>Cancelar</button>
        </div>
      )}
    </div>
  )
}