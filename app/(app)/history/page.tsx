'use client'
import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { subscribeLogs, deleteLog } from '@/lib/firestore'
import { DailyLog, MOODS } from '@/types'

function fmtDuration(min: number) {
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60), m = min % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

export default function HistoryPage() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<DailyLog[]>([])

  useEffect(() => {
    if (!user) return
    return subscribeLogs(user.uid, setLogs)
  }, [user])

  const moodEmoji = (m: string) => MOODS.find(x => x.val === m)?.emoji ?? '😐'

  const handleDelete = async (id: string) => {
    if (!confirm('このログを削除しますか？')) return
    await deleteLog(id)
  }

  if (logs.length === 0) return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 900, margin: '0 0 8px', letterSpacing: '-0.03em' }}>履歴</h1>
      <div style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 16, padding: 40, textAlign: 'center', marginTop: 32 }}>
        <p style={{ fontSize: 40, margin: '0 0 12px' }}>📝</p>
        <p style={{ color: '#555', fontSize: 14 }}>まだログがありません。「ログを書く」から記録を始めよう。</p>
      </div>
    </div>
  )

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 900, margin: 0, letterSpacing: '-0.03em' }}>履歴</h1>
        <span style={{ fontSize: 13, color: '#555' }}>{logs.length}件</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {logs.map(log => (
          <div key={log.id} style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 14, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#f97316' }}>{log.projectName}</span>
                <span style={{ fontSize: 12, color: '#555', marginLeft: 10 }}>{log.date}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 20 }}>{moodEmoji(log.mood)}</span>
                <span style={{ fontSize: 12, color: '#4ade80', background: 'rgba(74,222,128,0.1)', padding: '3px 9px', borderRadius: 6 }}>
                  {fmtDuration(log.duration)}
                </span>
                <button onClick={() => handleDelete(log.id)}
                  style={{ fontSize: 11, color: '#444', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>✕</button>
              </div>
            </div>
            <p style={{ fontSize: 14, color: '#ccc', margin: '0 0 8px', lineHeight: 1.6 }}>{log.description}</p>
            {log.learnings && (
              <p style={{ fontSize: 12, color: '#666', margin: 0, borderLeft: '2px solid #2a2a2a', paddingLeft: 10 }}>
                💡 {log.learnings}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
