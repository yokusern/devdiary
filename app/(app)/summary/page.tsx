'use client'
import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { subscribeLogs, subscribeSummaries, saveSummary } from '@/lib/firestore'
import { DailyLog, WeeklySummary } from '@/types'

function getWeekStart(date = new Date()) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().split('T')[0]
}

export default function SummaryPage() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<DailyLog[]>([])
  const [summaries, setSummaries] = useState<WeeklySummary[]>([])
  const [generating, setGenerating] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    const u1 = subscribeLogs(user.uid, setLogs)
    const u2 = subscribeSummaries(user.uid, setSummaries)
    return () => { u1(); u2() }
  }, [user])

  const weekStart = getWeekStart()
  const weekLogs = logs.filter(l => l.date >= weekStart)

  const generate = async () => {
    if (!user || weekLogs.length === 0) return
    setGenerating(true)
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logs: weekLogs }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      const totalDuration = weekLogs.reduce((s, l) => s + l.duration, 0)
      const projectBreakdown = weekLogs.reduce((acc, l) => {
        acc[l.projectName] = (acc[l.projectName] ?? 0) + l.duration
        return acc
      }, {} as Record<string, number>)

      await saveSummary(user.uid, {
        weekStart,
        totalDuration,
        projectBreakdown,
        aiXPost: data.xPost,
        aiInsights: data.insights,
      })
    } finally { setGenerating(false) }
  }

  const copy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div style={{ maxWidth: 740 }}>
      <h1 style={{ fontSize: 24, fontWeight: 900, margin: '0 0 8px', letterSpacing: '-0.03em' }}>AI生成</h1>
      <p style={{ fontSize: 14, color: '#666', margin: '0 0 28px' }}>今週のログをもとにXポスト・振り返りインサイトを生成します。</p>

      <div style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 14, padding: 20, marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ margin: 0, fontSize: 13, color: '#888' }}>今週のログ</p>
            <p style={{ margin: '4px 0 0', fontSize: 28, fontWeight: 900, color: weekLogs.length > 0 ? '#f97316' : '#555' }}>
              {weekLogs.length}件
            </p>
          </div>
          <button onClick={generate} disabled={generating || weekLogs.length === 0}
            style={{ padding: '12px 24px', background: weekLogs.length > 0 ? '#f97316' : '#2a2a2a', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 800, fontSize: 14, cursor: generating || weekLogs.length === 0 ? 'not-allowed' : 'pointer', opacity: generating ? 0.7 : 1 }}>
            {generating ? '生成中…' : '🤖 AI生成'}
          </button>
        </div>
        {weekLogs.length === 0 && (
          <p style={{ fontSize: 13, color: '#555', margin: '12px 0 0' }}>今週のログを入力してから生成できます。</p>
        )}
      </div>

      {summaries.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 0', color: '#444', fontSize: 14 }}>
          まだ生成されたサマリーがありません。
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {summaries.map(s => (
            <div key={s.id} style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 16, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#888' }}>📅 {s.weekStart}〜</span>
                <span style={{ fontSize: 12, color: '#4ade80' }}>
                  合計 {Math.floor(s.totalDuration / 60)}h{s.totalDuration % 60 > 0 ? `${s.totalDuration % 60}m` : ''}
                </span>
              </div>

              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: '#f97316', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>X投稿ドラフト</p>
                <div style={{ background: '#111', border: '1px solid #2a2a2a', borderRadius: 10, padding: 14, position: 'relative' }}>
                  <p style={{ fontSize: 14, color: '#ddd', margin: 0, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{s.aiXPost}</p>
                  <button onClick={() => copy(s.aiXPost, `x-${s.id}`)}
                    style={{ position: 'absolute', top: 10, right: 10, fontSize: 12, padding: '4px 10px', background: copied === `x-${s.id}` ? 'rgba(74,222,128,0.2)' : '#2a2a2a', color: copied === `x-${s.id}` ? '#4ade80' : '#888', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
                    {copied === `x-${s.id}` ? '✓ コピー済み' : 'コピー'}
                  </button>
                </div>
              </div>

              {s.aiInsights.length > 0 && (
                <div>
                  <p style={{ fontSize: 12, fontWeight: 700, color: '#888', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>インサイト</p>
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                    {s.aiInsights.map((ins, i) => (
                      <li key={i} style={{ fontSize: 13, color: '#aaa', padding: '6px 0', borderBottom: '1px solid #222', display: 'flex', gap: 8 }}>
                        <span style={{ color: '#f97316' }}>→</span>{ins}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
