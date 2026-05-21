import { useState, useEffect } from 'react'
import { supabase } from './supabase'

function Login({ onLogin }: { onLogin: (user: any) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async () => {
    if (!email || !password) { setError('Ingresa email y contraseña'); return }
    setLoading(true); setError('')
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) { setError('Email o contraseña incorrectos'); setLoading(false); return }
    const { data: userData } = await supabase.from('usuarios').select('*').eq('id', data.user.id).single()
    if (!userData) { setError('Usuario no encontrado'); setLoading(false); return }
    if (!userData.activo) { setError('Usuario inactivo'); setLoading(false); return }
    if (userData.rol !== 'repartidor') { setError('Solo repartidores pueden entrar aquí'); setLoading(false); return }
    onLogin(userData)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Segoe UI', system-ui, sans-serif", padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 380, background: '#0d1526', borderRadius: 20, padding: 32, border: '1px solid #1a2744' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg,#f59e0b,#f97316)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 28 }}>🚚</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#f1f5f9' }}>ERP Distribuidora</div>
          <div style={{ fontSize: 13, color: '#475569', marginTop: 6 }}>App Repartidor</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 11, color: '#475569', fontWeight: 700, display: 'block', marginBottom: 6 }}>EMAIL</label>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="repartidor@erp.com"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              style={{ width: '100%', background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, outline: 'none', boxSizing: 'border-box' as const }} />
          </div>
          <div>
            <label style={{ fontSize: 11, color: '#475569', fontWeight: 700, display: 'block', marginBottom: 6 }}>CONTRASEÑA</label>
            <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="••••••••"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              style={{ width: '100%', background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '12px 14px', color: '#f1f5f9', fontSize: 14, outline: 'none', boxSizing: 'border-box' as const }} />
          </div>
          {error && <div style={{ background: '#ef444418', border: '1px solid #ef444444', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#ef4444' }}>{error}</div>}
          <button onClick={handleLogin} disabled={loading} style={{
            background: loading ? '#1a2744' : 'linear-gradient(135deg,#f59e0b,#f97316)',
            border: 'none', borderRadius: 12, padding: '14px 0', color: 'white',
            fontWeight: 700, fontSize: 15, cursor: 'pointer', marginTop: 4
          }}>
            {loading ? 'Verificando…' : 'Entrar →'}
          </button>
        </div>
        <div style={{ textAlign: 'center', marginTop: 24, fontSize: 12, color: '#334155' }}>
          ¿Problemas para entrar? Contacta al administrador
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        const { data: userData } = await supabase.from('usuarios').select('*').eq('id', session.user.id).single()
        if (userData?.rol === 'repartidor' && userData?.activo) setUser(userData)
      }
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_OUT') setUser(null)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#020617', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 36, height: 36, border: '3px solid #1e293b', borderTop: '3px solid #f59e0b', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  if (!user) return <Login onLogin={setUser} />

  return (
    <div style={{ minHeight: '100vh', background: '#080e1a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: '#f1f5f9', fontSize: 20, fontWeight: 900 }}>🚚 Bienvenido {user.nombre}</div>
    </div>
  )
}