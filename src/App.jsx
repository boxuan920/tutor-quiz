import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import Home from './pages/Home'

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = 讀取中

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <div className="page">載入中…</div>

  if (!session) {
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Home session={session} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
