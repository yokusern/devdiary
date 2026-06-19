'use client'
import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { subscribeLogs } from '@/lib/firestore'
import { DailyLog, MOODS } from '@/types'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts'

const COLORS = ['#f97316', '#fb923c', '#fdba74', '#fed7aa', '#fff7ed']

function fmtH(min: number) { return `${(min / 60).toFixed(1)}h` }

export default function AnalyticsPage() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<DailyLog[]>([])

  useEffect(() => {
    if (!user) return
    return subscribeLogs(user.uid, setLogs)
  }, [user])

  // Last 14 days bar chart
  const today = new Date()
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today)
    d.setDate(d.getDate() - (13 - i))
    const key = d.toISOString().split('T')[0]
    const dayLogs = logs.filter(l => l.date === key)
    return {
      date: `${d.getMonth() + 1}/${d.getDate()}`,
      minutes: dayLogs.reduce((s, l) => s + l.duration, 0),
    }
  })

  // Project breakdown
  const projectMap: Record<string, number> = {}
  logs.forEach(l => { projectMap[l.projectName] = (projectMap[l.projectName] ?? 0) + l.duration })
  const projectData = Object.entries(projectMap)
    .map(([name, minutes]) => ({ name, value: Math.round(minutes / 60 * 10) / 10 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  // Mood distribution
  const moodMap: Record<string, number> = {}
  logs.forEach(l => { moodMap[l.mood] = (moodMap[l.mood] ?? 0) + 1 })

  const totalMinutes = logs.reduce((s, l) => s + l.duration, 0)
  const avgMinutes = logs.length > 0 ? Math.round(totalMinutes / logs.length) : 0

  if (logs.length === 0) return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 900, margin: '0 0 8px', letterSpacing: '-0.03em' }}>分析</h1>
      <div style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 16, padding: 40, textAlign: 'center', marginTop: 32 }}>
        <p style={{ fontSize: 40, margin: '0 0 12px' }}>📊</p>
        <p style={{ color: '#555', fontSize: 14 }}>ログを記録すると分析が表示されます。</p>
      </div>
    </div>
  )

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 900, margin: '0 0 24px', letterSpacing: '-0.03em' }}>分析</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 28 }}>
        {[
          { label: '総作業時間', value: fmtH(totalMinutes) },
          { label: '記録日数', value: `${logs.length}日` },
          { label: '1日平均', value: fmtH(avgMinutes) },
        ].map(s => (
          <div key={s.label} style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 12, padding: '16px 20px' }}>
            <p style={{ fontSize: 12, color: '#555', margin: '0 0 6px' }}>{s.label}</p>
            <p style={{ fontSize: 28, fontWeight: 900, margin: 0, color: '#f97316' }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 14, padding: '24px 20px', marginBottom: 20 }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: '#888', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>過去14日間の作業時間</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={last14} barSize={16}>
            <XAxis dataKey="date" tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} interval={1} />
            <YAxis tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}m`} />
            <Tooltip formatter={(v) => [`${v}m`, '作業時間']} contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8 }} labelStyle={{ color: '#888', fontSize: 12 }} />
            <Bar dataKey="minutes" radius={[4, 4, 0, 0]}>
              {last14.map((_, i) => <Cell key={i} fill={_.minutes > 0 ? '#f97316' : '#2a2a2a'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 14, padding: '24px 20px' }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#888', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>プロジェクト内訳</p>
          {projectData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={projectData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} label={({ name, value }) => `${name} ${value}h`} labelLine={false} fontSize={11}>
                  {projectData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => [`${v}h`, '作業時間']} contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={{ color: '#444', fontSize: 13 }}>データなし</p>}
        </div>

        <div style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 14, padding: '24px 20px' }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#888', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>気分の分布</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {MOODS.map(m => {
              const count = moodMap[m.val] ?? 0
              const pct = logs.length > 0 ? Math.round(count / logs.length * 100) : 0
              return (
                <div key={m.val}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13 }}>{m.emoji} {m.label}</span>
                    <span style={{ fontSize: 12, color: '#555' }}>{count}日 ({pct}%)</span>
                  </div>
                  <div style={{ height: 6, background: '#2a2a2a', borderRadius: 3 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: '#f97316', borderRadius: 3, transition: 'width 0.5s' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
