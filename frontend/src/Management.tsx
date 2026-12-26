import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api } from './client'
import './management.css'

const tokenKey = 'mim-staff-token'

type LoginResponse = { token: string }
type Message = {
  id: number
  nama: string
  email: string
  subjek: string
  pesan: string
  waktu_kirim: string
  sudah_dibaca: boolean
}
type RequestError = Error & { status?: number }

function authorizedApi<T>(path: string, token: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers)
  headers.set('Authorization', `Token ${token}`)
  return api(path, { ...options, headers }) as Promise<T>
}

function MasukPengurus() {
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const notice = (location.state as { notice?: string } | null)?.notice

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const result = await api('auth/token/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      }) as LoginResponse
      if (!result?.token) throw new Error('Respons login tidak memuat token.')
      sessionStorage.setItem(tokenKey, result.token)
      navigate('/kelola', { replace: true })
    } catch (cause) {
      const requestError = cause as RequestError
      setError(requestError.status === 403
        ? 'Akun ini belum memiliki akses pengurus.'
        : requestError.status === 400
          ? 'Nama pengguna atau kata sandi tidak sesuai.'
          : 'Login gagal. Periksa koneksi dan coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return <section className="management-login">
    <span className="eyebrow"><i/>Area pengurus</span>
    <h1>Masuk pengurus</h1>
    <p>Gunakan akun pengurus untuk melihat pesan masuk.</p>
    {notice && <p className="management-notice" role="status">{notice}</p>}
    <form onSubmit={signIn}>
      <label>Nama pengguna
        <input autoComplete="username" required value={username} onChange={event => setUsername(event.target.value)}/>
      </label>
      <label>Kata sandi
        <input type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)}/>
      </label>
      {error && <p className="management-error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Memeriksa…' : 'Masuk'}</button>
    </form>
  </section>
}

function formatSentAt(value: string) {
  return new Date(value).toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  })
}

function PesanMasuk() {
  const navigate = useNavigate()
  const [token, setToken] = useState(() => sessionStorage.getItem(tokenKey) || '')
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [retry, setRetry] = useState(0)
  const unreadCount = messages.filter(message => !message.sudah_dibaca).length

  useEffect(() => {
    if (!token) return
    let active = true
    setLoading(true)
    setLoadError('')
    authorizedApi<Message[]>('kelola/pesan/', token)
      .then(result => {
        if (!Array.isArray(result)) throw new Error('Format daftar pesan tidak sesuai.')
        if (active) setMessages(result)
      })
      .catch(cause => {
        const requestError = cause as RequestError
        if (requestError.status === 401) {
          sessionStorage.removeItem(tokenKey)
          if (active) setToken('')
        } else if (active) {
          setLoadError('Pesan gagal dimuat. Periksa koneksi lalu coba lagi.')
        }
      })
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [token, retry])

  if (!token) return <Navigate to="/masuk" replace/>

  async function markAsRead(message: Message) {
    setPendingId(message.id)
    setActionError('')
    try {
      await authorizedApi(`kelola/pesan/${message.id}/`, token, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sudah_dibaca: true }),
      })
      setMessages(current => current.map(item => item.id === message.id ? { ...item, sudah_dibaca: true } : item))
    } catch (cause) {
      const requestError = cause as RequestError
      if (requestError.status === 401) {
        sessionStorage.removeItem(tokenKey)
        setToken('')
      } else {
        setActionError('Status pesan gagal diperbarui. Coba lagi.')
      }
    } finally {
      setPendingId(null)
    }
  }

  async function signOut() {
    let notice = ''
    try {
      await authorizedApi('auth/logout/', token, { method: 'POST' })
    } catch {
      notice = 'Sesi di perangkat ini sudah ditutup, tetapi server tidak dapat mengonfirmasi pencabutan token.'
    } finally {
      sessionStorage.removeItem(tokenKey)
      setToken('')
      navigate('/masuk', { replace: true, state: notice ? { notice } : null })
    }
  }

  return <section className="management-page">
    <div className="management-heading">
      <div>
        <span className="eyebrow"><i/>Area pengurus</span>
        <h1>Pesan masuk</h1>
        <p>Periksa pesan yang dikirim melalui halaman kontak madrasah.</p>
      </div>
      <button className="management-logout" onClick={signOut}>Keluar</button>
    </div>

    <div className="management-summary" aria-live="polite">
      <strong>{unreadCount}</strong>
      <span>pesan belum dibaca</span>
    </div>

    {actionError && <p className="management-error" role="alert">{actionError}</p>}
    {loading && <p role="status">Memuat pesan masuk…</p>}
    {!loading && loadError && <div className="management-error-box" role="alert">
      <p>{loadError}</p>
      <button onClick={() => setRetry(value => value + 1)}>Coba lagi</button>
    </div>}
    {!loading && !loadError && messages.length === 0 && <p className="empty">Belum ada pesan masuk.</p>}

    {!loading && !loadError && messages.length > 0 && <div className="management-messages">
      {messages.map(message => <article
        className={`management-message${message.sudah_dibaca ? '' : ' management-message--unread'}`}
        key={message.id}
      >
        <div className="management-message-heading">
          <div>
            <h2>{message.subjek}</h2>
            <p className="management-sender">{message.nama} · <a href={`mailto:${message.email}`}>{message.email}</a></p>
          </div>
          <span className={`management-badge${message.sudah_dibaca ? ' management-badge--read' : ''}`}>
            {message.sudah_dibaca ? 'Sudah dibaca' : 'Belum dibaca'}
          </span>
        </div>
        <p className="management-message-date">{formatSentAt(message.waktu_kirim)}</p>
        <p className="management-message-body">{message.pesan}</p>
        {!message.sudah_dibaca && <button
          className="management-read-button"
          disabled={pendingId === message.id}
          onClick={() => markAsRead(message)}
        >
          {pendingId === message.id ? 'Menyimpan…' : 'Tandai sudah dibaca'}
        </button>}
      </article>)}
    </div>}
  </section>
}

export { MasukPengurus, PesanMasuk }
