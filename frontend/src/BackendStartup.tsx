import { useEffect, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'
import { getStartupRequestPending, subscribeStartupRequest } from './client'

export default function BackendStartup() {
  const { pathname } = useLocation()
  const isManagementRoute = pathname === '/masuk' || pathname === '/kelola'
  const isLocalEnvironment = import.meta.env.DEV || ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)
  const pending = useSyncExternalStore(subscribeStartupRequest, getStartupRequestPending, () => false)
  const [visible, setVisible] = useState(false)
  const [longWait, setLongWait] = useState(false)

  useEffect(() => {
    if (!pending) {
      setVisible(false)
      setLongWait(false)
      return
    }

    const showTimer = window.setTimeout(() => setVisible(true), 850)
    const messageTimer = window.setTimeout(() => setLongWait(true), 6000)
    return () => {
      window.clearTimeout(showTimer)
      window.clearTimeout(messageTimer)
    }
  }, [pending])

  if (isManagementRoute || isLocalEnvironment || !visible) return null

  return <div className="backend-startup" role="status" aria-live="polite" aria-atomic="true">
    <div className="backend-startup__glow" aria-hidden="true"/>
    <section className="backend-startup__card">
      <img className="backend-startup__logo" src="/logo-mim-gonilan-vertical-transparent.png" alt="MI Muhammadiyah Gonilan"/>
      <span className="backend-startup__eyebrow"><i aria-hidden="true"/> WEBSITE MIM GONILAN</span>
      <div className="backend-startup__spinner" aria-hidden="true"/>
      <h1>Menyiapkan website…</h1>
      <p>{longWait
        ? 'Server madrasah sedang aktif kembali. Proses awal ini bisa memerlukan sedikit waktu.'
        : 'Menghubungkan ke server informasi madrasah.'}</p>
      <small>Gonilan · Kartasura · Jawa Tengah</small>
    </section>
  </div>
}
