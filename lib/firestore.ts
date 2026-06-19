import {
  doc, getDoc, setDoc,
  addDoc, updateDoc, deleteDoc,
  collection, query, where, orderBy, onSnapshot,
  serverTimestamp, Timestamp, DocumentData,
} from 'firebase/firestore'
import { db } from './firebase'
import { DailyLog, DailyLogInput, UserProfile, WeeklySummary } from '@/types'

function toLog(id: string, d: DocumentData): DailyLog {
  return {
    id, userId: d.userId ?? '', projectName: d.projectName ?? '',
    date: d.date ?? '', description: d.description ?? '',
    duration: d.duration ?? 0, mood: d.mood ?? 'neutral',
    learnings: d.learnings ?? '',
    createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate().toISOString() : '',
  }
}

function toSummary(id: string, d: DocumentData): WeeklySummary {
  return {
    id, userId: d.userId ?? '', weekStart: d.weekStart ?? '',
    totalDuration: d.totalDuration ?? 0,
    projectBreakdown: d.projectBreakdown ?? {},
    aiXPost: d.aiXPost ?? '', aiInsights: d.aiInsights ?? [],
    createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate().toISOString() : '',
  }
}

export async function ensureProfile(uid: string, email: string, displayName: string) {
  const ref = doc(db, 'dd_users', uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(ref, { uid, email, displayName, plan: 'free', createdAt: serverTimestamp() })
  }
}

export function subscribeProfile(uid: string, cb: (p: UserProfile | null) => void, onError?: () => void) {
  return onSnapshot(
    doc(db, 'dd_users', uid),
    snap => {
      if (!snap.exists()) { cb(null); return }
      const d = snap.data()
      cb({ uid: d.uid, email: d.email, displayName: d.displayName, plan: d.plan ?? 'free', createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate().toISOString() : '' })
    },
    () => { cb(null); onError?.() },
  )
}

export function subscribeLogs(uid: string, cb: (logs: DailyLog[]) => void) {
  return onSnapshot(
    query(collection(db, 'dd_logs'), where('userId', '==', uid), orderBy('date', 'desc')),
    snap => cb(snap.docs.map(d => toLog(d.id, d.data()))),
    () => cb([]),
  )
}

export async function addLog(uid: string, data: DailyLogInput) {
  return addDoc(collection(db, 'dd_logs'), {
    userId: uid, ...data, learnings: data.learnings ?? '',
    createdAt: serverTimestamp(),
  })
}

export async function deleteLog(logId: string) {
  return deleteDoc(doc(db, 'dd_logs', logId))
}

export function subscribeSummaries(uid: string, cb: (s: WeeklySummary[]) => void) {
  return onSnapshot(
    query(collection(db, 'dd_summaries'), where('userId', '==', uid), orderBy('weekStart', 'desc')),
    snap => cb(snap.docs.map(d => toSummary(d.id, d.data()))),
    () => cb([]),
  )
}

export async function saveSummary(uid: string, data: Omit<WeeklySummary, 'id' | 'userId' | 'createdAt'>) {
  return addDoc(collection(db, 'dd_summaries'), {
    userId: uid, ...data, createdAt: serverTimestamp(),
  })
}
