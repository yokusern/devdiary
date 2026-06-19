'use client'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { addLog } from '@/lib/firestore'
import { MOODS, Mood } from '@/types'

const PRESETS = [30, 60, 90, 120, 180]

export default function LogPage() {
  const { user } = useAuth()
  const today = new Date().toISOString().split('T')[0]

  const [form, setForm] = useState({
    projectName: '',
    date: today,
    description: '',
    duration: 60,
    mood: 'happy' as Mood,
    learnings: '',
  })
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !form.projectName || !form.description) return
    setSaving(true)
    try {
      await addLog(user.uid, form)
      setDone(true)
      setForm({ projectName: '', date: today, description: '', duration: 60, mood: 'happy', learnings: '' })
      setTimeout(() => setDone(false), 3000)
    } finally { setSaving(false) }
  }

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: 24, fontWeight: 900, margin: '0 0 8px', letterSpacing: '-0.03em' }}>今日のログ</h1>
      <p style={{ fontSize: 14, color: '#666', margin: '0 0 32px' }}>1〜2分で記録。週末にAIが投稿文を生成します。</p>

      {done && (
        <div style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)', borderRadius: 10, padding: '12px 16px', marginBottom: 24, fontSize: 14, color: '#4ade80' }}>
          ✅ ログを保存しました！週末に「AI生成」から振り返りを作ろう。
        </div>
      )}

      <form onSubmit={submit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <div>
            <label style={lbl}>プロジェクト名 *</label>
            <input value={form.projectName} onChange={e => setForm(f => ({ ...f, projectName: e.target.value }))}
              placeholder="例: DevDiary" required
              style={inp} />
          </div>
          <div>
            <label style={lbl}>日付</label>
            <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              style={inp} />
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={lbl}>今日やったこと *</label>
          <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="実装したこと、解決した問題、気づいたこと…" required rows={4}
            style={{ ...inp, resize: 'vertical' }} />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={lbl}>作業時間（分）</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            {PRESETS.map(p => (
              <button key={p} type="button" onClick={() => setForm(f => ({ ...f, duration: p }))}
                style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid', borderColor: form.duration === p ? '#f97316' : '#2a2a2a', background: form.duration === p ? 'rgba(249,115,22,0.1)' : 'transparent', color: form.duration === p ? '#f97316' : '#888', fontSize: 13, cursor: 'pointer', fontWeight: form.duration === p ? 700 : 400 }}>
                {p >= 60 ? `${p / 60}h` : `${p}m`}
              </button>
            ))}
            <input type="number" value={form.duration} min={1} max={720}
              onChange={e => setForm(f => ({ ...f, duration: Number(e.target.value) }))}
              style={{ ...inp, width: 80, display: 'inline-block' }} />
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={lbl}>今日の気分</label>
          <div style={{ display: 'flex', gap: 10 }}>
            {MOODS.map(m => (
              <button key={m.val} type="button" onClick={() => setForm(f => ({ ...f, mood: m.val }))}
                style={{ flex: 1, padding: '10px 8px', borderRadius: 10, border: '1px solid', borderColor: form.mood === m.val ? '#f97316' : '#2a2a2a', background: form.mood === m.val ? 'rgba(249,115,22,0.08)' : '#1a1a1a', cursor: 'pointer', textAlign: 'center' }}>
                <div style={{ fontSize: 22 }}>{m.emoji}</div>
                <div style={{ fontSize: 11, color: form.mood === m.val ? '#f97316' : '#666', marginTop: 4 }}>{m.label}</div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 28 }}>
          <label style={lbl}>今日の学び（任意）</label>
          <textarea value={form.learnings} onChange={e => setForm(f => ({ ...f, learnings: e.target.value }))}
            placeholder="気づき・技術メモ・次回に活かしたいこと…" rows={3}
            style={{ ...inp, resize: 'vertical' }} />
        </div>

        <button type="submit" disabled={saving || !form.projectName || !form.description}
          style={{ padding: '13px 36px', background: '#f97316', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 800, fontSize: 15, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1 }}>
          {saving ? '保存中…' : '💾 ログを保存'}
        </button>
      </form>
    </div>
  )
}

const lbl: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 700, color: '#888', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }
const inp: React.CSSProperties = { width: '100%', background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8, padding: '10px 12px', color: '#f0f0f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }
