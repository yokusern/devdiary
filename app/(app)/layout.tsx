'use client'
import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import Link from 'next/link'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase'

const NAV = [
  { href: '/log',      label: 'ログを書く',   icon: '📝' },
  { href: '/history',  label: '履歴',         icon: '📅' },
  { href: '/summary',  label: 'AI生成',       icon: '🤖' },
  { href: '/analytics',label: '分析',         icon: '📊' },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const path = usePathname()

  useEffect(() => { if (!loading && !user) router.push('/auth') }, [user, loading, router])

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f0f0f' }}>
      <div style={{ width: 24, height: 24, border: '2px solid #2a2a2a', borderTop: '2px solid #f97316', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
  if (!user) return null

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0f0f0f' }}>
      <aside style={{ width: 200, background: '#111', borderRight: '1px solid #1e1e1e', display: 'flex', flexDirection: 'column', padding: '24px 0' }}>
        <div style={{ padding: '0 16px 24px', borderBottom: '1px solid #1e1e1e' }}>
          <span style={{ fontWeight: 900, fontSize: 16, letterSpacing: '-0.03em' }}>
            <span style={{ color: '#f97316' }}>Dev</span>Diary
          </span>
        </div>
        <nav style={{ flex: 1, padding: '14px 10px' }}>
          {NAV.map(item => (
            <Link key={item.href} href={item.href} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 10px', borderRadius: 8, marginBottom: 3, background: path.startsWith(item.href) ? 'rgba(249,115,22,0.1)' : 'transparent', color: path.startsWith(item.href) ? '#f97316' : '#888', textDecoration: 'none', fontSize: 13, fontWeight: path.startsWith(item.href) ? 700 : 400 }}>
              <span>{item.icon}</span>{item.label}
            </Link>
          ))}
        </nav>
        <div style={{ padding: '14px 16px', borderTop: '1px solid #1e1e1e' }}>
          <p style={{ fontSize: 12, color: '#555', margin: '0 0 6px' }}>{user.displayName}</p>
          <button onClick={() => signOut(auth)} style={{ fontSize: 12, color: '#444', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>ログアウト</button>
        </div>
      </aside>
      <main style={{ flex: 1, overflow: 'auto', padding: '32px 40px' }}>
        {children}
      </main>
    </div>
  )
}
