import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Home({ session }) {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newName, setNewName] = useState('')
  const [newNote, setNewNote] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editNote, setEditNote] = useState('')

  async function load() {
    const { data, error } = await supabase
      .from('students')
      .select('id, name, note, created_at')
      .order('created_at', { ascending: true })
    if (error) setError('讀取失敗：' + error.message)
    else setStudents(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function addStudent(e) {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    const { error } = await supabase.from('students').insert({ name, note: newNote.trim() || null })
    if (error) return setError('新增失敗：' + error.message)
    setNewName('')
    setNewNote('')
    load()
  }

  function startEdit(s) {
    setEditingId(s.id)
    setEditName(s.name)
    setEditNote(s.note ?? '')
  }

  async function saveEdit(id) {
    const name = editName.trim()
    if (!name) return
    const { error } = await supabase.from('students').update({ name, note: editNote.trim() || null }).eq('id', id)
    if (error) return setError('修改失敗：' + error.message)
    setEditingId(null)
    load()
  }

  async function removeStudent(s) {
    if (!window.confirm(`確定要刪除「${s.name}」？這個動作無法復原。`)) return
    const { error } = await supabase.from('students').delete().eq('id', s.id)
    if (error) return setError('刪除失敗：' + error.message)
    load()
  }

  return (
    <div className="page">
      <header className="topbar">
        <h1>學生</h1>
        <div className="row">
          <span className="muted">{session.user.email}</span>
          <button className="ghost" onClick={() => supabase.auth.signOut()}>登出</button>
        </div>
      </header>

      {error && <p className="error" onClick={() => setError('')}>{error}（點擊關閉）</p>}

      <form onSubmit={addStudent} className="card row wrap">
        <input placeholder="學生姓名" value={newName} onChange={(e) => setNewName(e.target.value)} required />
        <input placeholder="備註（年級、科目…）" value={newNote} onChange={(e) => setNewNote(e.target.value)} />
        <button type="submit">新增學生</button>
      </form>

      {loading ? (
        <p className="muted">載入中…</p>
      ) : students.length === 0 ? (
        <p className="muted">還沒有學生，先新增一位吧。</p>
      ) : (
        <ul className="list">
          {students.map((s) => (
            <li key={s.id} className="card">
              {editingId === s.id ? (
                <div className="row wrap">
                  <input value={editName} onChange={(e) => setEditName(e.target.value)} />
                  <input value={editNote} onChange={(e) => setEditNote(e.target.value)} placeholder="備註" />
                  <button onClick={() => saveEdit(s.id)}>儲存</button>
                  <button className="ghost" onClick={() => setEditingId(null)}>取消</button>
                </div>
              ) : (
                <div className="row between">
                  <div>
                    <strong>{s.name}</strong>
                    {s.note && <span className="muted"> · {s.note}</span>}
                  </div>
                  <div className="row">
                    <button className="ghost" onClick={() => startEdit(s)}>修改</button>
                    <button className="ghost danger" onClick={() => removeStudent(s)}>刪除</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
