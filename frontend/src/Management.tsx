import { useEffect, useState } from 'react'
import type { ChangeEvent, Dispatch, FormEvent, SetStateAction } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api } from './client'
import './management.css'

const tokenKey = 'mim-staff-token'
const maxCoverSize = 4 * 1024 * 1024

type Access = {
  view_berita: boolean
  add_berita: boolean
  change_berita: boolean
  delete_berita: boolean
  view_pesan: boolean
  change_pesan: boolean
}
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
type News = {
  id: number
  judul: string
  slug: string
  ringkasan: string
  isi: string
  gambar_sampul: string | null
  tanggal_terbit: string
  status: 'draf' | 'terbit'
}
type RequestError = Error & { status?: number; fields?: Record<string, unknown> }
type NewsFields = Omit<News, 'id' | 'gambar_sampul'>

function authorizedApi<T>(path: string, token: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers)
  headers.set('Authorization', `Token ${token}`)
  return api(path, { ...options, headers }) as Promise<T>
}

function fieldError(cause: unknown, field: string) {
  const value = (cause as RequestError)?.fields?.[field]
  if (Array.isArray(value)) return value.join(' ')
  return typeof value === 'string' ? value : ''
}

function nonFieldError(cause: unknown) {
  const fields = (cause as RequestError)?.fields
  const value = fields?.detail ?? fields?.non_field_errors
  if (Array.isArray(value)) return value.join(' ')
  return typeof value === 'string' ? value : ''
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
    <p>Masuk untuk mengelola berita dan pesan dari pengunjung.</p>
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

function formatNewsDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  })
}

function todayForInput() {
  const today = new Date()
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset())
  return today.toISOString().slice(0, 10)
}

function newestFirst(items: News[]) {
  return [...items].sort((a, b) => b.tanggal_terbit.localeCompare(a.tanggal_terbit) || b.id - a.id)
}

function MessagesPanel({
  access,
  token,
  messages,
  setMessages,
  loading,
  loadError,
  retry,
  onUnauthorized,
}: {
  access: Access
  token: string
  messages: Message[]
  setMessages: Dispatch<SetStateAction<Message[]>>
  loading: boolean
  loadError: string
  retry: () => void
  onUnauthorized: () => void
}) {
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [actionError, setActionError] = useState('')
  const unreadCount = messages.filter(message => !message.sudah_dibaca).length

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
      if ((cause as RequestError).status === 401) onUnauthorized()
      else setActionError('Status pesan gagal diperbarui. Coba lagi.')
    } finally {
      setPendingId(null)
    }
  }

  return <section className="management-panel" id="panel-pesan" role="tabpanel" aria-labelledby="tab-pesan">
    <div className="management-panel-heading">
      <div>
        <h2>Pesan masuk</h2>
        <p>Pesan dari formulir kontak madrasah.</p>
      </div>
      <div className="management-count"><strong>{unreadCount}</strong><span>belum dibaca</span></div>
    </div>
    {actionError && <p className="management-error" role="alert">{actionError}</p>}
    {loading && <p className="management-loading" role="status">Memuat pesan masuk…</p>}
    {!loading && loadError && <div className="management-error-box" role="alert">
      <p>{loadError}</p>
      <button type="button" onClick={retry}>Coba lagi</button>
    </div>}
    {!loading && !loadError && messages.length === 0 && <p className="empty">Belum ada pesan masuk.</p>}
    {!loading && !loadError && messages.length > 0 && <div className="management-messages">
      {messages.map(message => <article
        className={`management-message${message.sudah_dibaca ? '' : ' management-message--unread'}`}
        key={message.id}
      >
        <div className="management-message-heading">
          <div>
            <h3>{message.subjek}</h3>
            <p className="management-sender">{message.nama} · <a href={`mailto:${message.email}`}>{message.email}</a></p>
          </div>
          <span className={`management-badge${message.sudah_dibaca ? ' management-badge--read' : ''}`}>
            {message.sudah_dibaca ? 'Sudah dibaca' : 'Belum dibaca'}
          </span>
        </div>
        <p className="management-message-date">{formatSentAt(message.waktu_kirim)}</p>
        <p className="management-message-body">{message.pesan}</p>
        {access.change_pesan && !message.sudah_dibaca && <button
          className="management-read-button"
          type="button"
          disabled={pendingId === message.id}
          onClick={() => markAsRead(message)}
        >
          {pendingId === message.id ? 'Menyimpan…' : 'Tandai sudah dibaca'}
        </button>}
      </article>)}
    </div>}
  </section>
}

function NewsEditor({
  token,
  initial,
  onCancel,
  onSaved,
  onUnauthorized,
}: {
  token: string
  initial: News | null
  onCancel: () => void
  onSaved: (item: News, wasEditing: boolean) => void
  onUnauthorized: () => void
}) {
  const [fields, setFields] = useState<NewsFields>(() => ({
    judul: initial?.judul ?? '',
    slug: initial?.slug ?? '',
    ringkasan: initial?.ringkasan ?? '',
    isi: initial?.isi ?? '',
    tanggal_terbit: initial?.tanggal_terbit ?? todayForInput(),
    status: initial?.status ?? 'draf',
  }))
  const [cover, setCover] = useState<File>()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function updateField<Field extends keyof NewsFields>(field: Field, value: NewsFields[Field]) {
    setFields(current => ({ ...current, [field]: value }))
    setErrors(current => ({ ...current, [field]: '' }))
  }

  function chooseCover(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0]
    setCover(selected)
    setErrors(current => ({ ...current, gambar_sampul: '' }))
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setErrors({})
    setError('')

    if (cover && cover.size > maxCoverSize) {
      setErrors({ gambar_sampul: 'Ukuran gambar maksimal 4 MB.' })
      setSaving(false)
      return
    }

    const body = new FormData()
    body.append('judul', fields.judul.trim())
    body.append('slug', fields.slug.trim())
    body.append('ringkasan', fields.ringkasan.trim())
    body.append('isi', fields.isi.trim())
    body.append('tanggal_terbit', fields.tanggal_terbit)
    body.append('status', fields.status)
    if (cover) body.append('gambar_sampul', cover)

    try {
      const result = await authorizedApi<News>(
        initial ? `kelola/berita/${initial.id}/` : 'kelola/berita/',
        token,
        { method: initial ? 'PATCH' : 'POST', body },
      )
      onSaved(result, Boolean(initial))
    } catch (cause) {
      if ((cause as RequestError).status === 401) {
        onUnauthorized()
      } else {
        const fieldNames = ['judul', 'slug', 'ringkasan', 'isi', 'tanggal_terbit', 'status', 'gambar_sampul']
        const nextErrors: Record<string, string> = {}
        for (const field of fieldNames) {
          const message = fieldError(cause, field)
          if (message) nextErrors[field] = message
        }
        setErrors(nextErrors)
        setError(nonFieldError(cause) || (Object.keys(nextErrors).length
          ? ''
          : 'Berita gagal disimpan. Periksa koneksi lalu coba lagi.'))
      }
    } finally {
      setSaving(false)
    }
  }

  return <section className="management-editor" aria-labelledby="news-editor-title">
    <div className="management-editor-heading">
      <div>
        <span className="management-kicker">{initial ? 'Ubah berita' : 'Berita baru'}</span>
        <h3 id="news-editor-title">{initial ? 'Perbarui berita' : 'Tulis berita'}</h3>
      </div>
      <button className="management-secondary" type="button" onClick={onCancel}>Batal</button>
    </div>
    <form className="management-news-form" onSubmit={save}>
      <label>Judul berita
        <input required value={fields.judul} onChange={event => updateField('judul', event.target.value)} aria-invalid={Boolean(errors.judul)}/>
        {errors.judul && <small className="management-field-error">{errors.judul}</small>}
      </label>
      <label>Slug URL <span className="management-optional">opsional</span>
        <input value={fields.slug} onChange={event => updateField('slug', event.target.value)} aria-invalid={Boolean(errors.slug)}/>
        <small className="management-help">Kosongkan untuk dibuat otomatis dari judul.</small>
        {errors.slug && <small className="management-field-error">{errors.slug}</small>}
      </label>
      <label>Ringkasan
        <textarea rows={3} value={fields.ringkasan} onChange={event => updateField('ringkasan', event.target.value)} aria-invalid={Boolean(errors.ringkasan)}/>
        {errors.ringkasan && <small className="management-field-error">{errors.ringkasan}</small>}
      </label>
      <label>Isi berita
        <textarea rows={8} value={fields.isi} onChange={event => updateField('isi', event.target.value)} aria-invalid={Boolean(errors.isi)}/>
        {errors.isi && <small className="management-field-error">{errors.isi}</small>}
      </label>
      <div className="management-form-row">
        <label>Tanggal terbit
          <input type="date" required value={fields.tanggal_terbit} onChange={event => updateField('tanggal_terbit', event.target.value)} aria-invalid={Boolean(errors.tanggal_terbit)}/>
          {errors.tanggal_terbit && <small className="management-field-error">{errors.tanggal_terbit}</small>}
        </label>
        <label>Status
          <select value={fields.status} onChange={event => updateField('status', event.target.value as NewsFields['status'])} aria-invalid={Boolean(errors.status)}>
            <option value="draf">Draf</option>
            <option value="terbit">Terbit</option>
          </select>
          {errors.status && <small className="management-field-error">{errors.status}</small>}
        </label>
      </div>
      <label>Gambar sampul <span className="management-optional">opsional</span>
        <input type="file" accept="image/*" onChange={chooseCover} aria-invalid={Boolean(errors.gambar_sampul)}/>
        <small className="management-help">Maksimal 4 MB. Jika tidak memilih gambar baru, sampul yang ada tetap dipakai.</small>
        {cover && <small className="management-help">Dipilih: {cover.name}</small>}
        {!cover && initial?.gambar_sampul && <small className="management-help">Sampul saat ini: <a href={initial.gambar_sampul} target="_blank" rel="noreferrer">lihat gambar</a></small>}
        {errors.gambar_sampul && <small className="management-field-error">{errors.gambar_sampul}</small>}
      </label>
      {error && <p className="management-error" role="alert">{error}</p>}
      <div className="management-form-actions">
        <button type="submit" disabled={saving}>{saving ? 'Menyimpan…' : initial ? 'Simpan perubahan' : 'Simpan berita'}</button>
        <button className="management-secondary" type="button" onClick={onCancel} disabled={saving}>Batal</button>
      </div>
    </form>
  </section>
}

function NewsPanel({
  access,
  token,
  news,
  setNews,
  loading,
  loadError,
  retry,
  onUnauthorized,
}: {
  access: Access
  token: string
  news: News[]
  setNews: Dispatch<SetStateAction<News[]>>
  loading: boolean
  loadError: string
  retry: () => void
  onUnauthorized: () => void
}) {
  const [editing, setEditing] = useState<News | null | undefined>(undefined)
  const [pendingDelete, setPendingDelete] = useState<number | null>(null)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const publishedCount = news.filter(item => item.status === 'terbit').length
  const draftCount = news.length - publishedCount

  function saveNews(item: News, wasEditing: boolean) {
    if (access.view_berita) setNews(current => newestFirst([...current.filter(existing => existing.id !== item.id), item]))
    setEditing(undefined)
    setActionError('')
    setNotice(wasEditing ? 'Perubahan berita sudah disimpan.' : 'Berita baru sudah disimpan.')
  }

  async function deleteNews(item: News) {
    if (!window.confirm(`Hapus berita “${item.judul}”?`)) return
    setPendingDelete(item.id)
    setActionError('')
    setNotice('')
    try {
      await authorizedApi(`kelola/berita/${item.id}/`, token, { method: 'DELETE' })
      setNews(current => current.filter(existing => existing.id !== item.id))
      setNotice('Berita sudah dihapus.')
      if (editing?.id === item.id) setEditing(undefined)
    } catch (cause) {
      if ((cause as RequestError).status === 401) onUnauthorized()
      else setActionError('Berita gagal dihapus. Coba lagi.')
    } finally {
      setPendingDelete(null)
    }
  }

  return <section className="management-panel" id="panel-berita" role="tabpanel" aria-labelledby="tab-berita">
    <div className="management-panel-heading">
      <div>
        <h2>Pengaturan berita</h2>
        <p>Berita dan draf madrasah sesuai hak aksesmu.</p>
      </div>
    </div>
    {access.view_berita && <div className="management-news-summary" aria-live="polite">
      <span><strong>{news.length}</strong> semua berita</span>
      <span><strong>{publishedCount}</strong> terbit</span>
      <span><strong>{draftCount}</strong> draf</span>
    </div>}
    {access.add_berita && <div className="management-news-toolbar">
      <button type="button" onClick={() => { setNotice(''); setEditing(null) }}>+ Tambah berita</button>
    </div>}
    {notice && <p className="management-notice" role="status">{notice}</p>}
    {actionError && <p className="management-error" role="alert">{actionError}</p>}
    {editing !== undefined && <NewsEditor
      key={editing?.id ?? 'new'}
      token={token}
      initial={editing}
      onCancel={() => setEditing(undefined)}
      onSaved={saveNews}
      onUnauthorized={onUnauthorized}
    />}
    {loading && <p className="management-loading" role="status">Memuat berita…</p>}
    {!loading && loadError && <div className="management-error-box" role="alert">
      <p>{loadError}</p>
      <button type="button" onClick={retry}>Coba lagi</button>
    </div>}
    {access.view_berita && !loading && !loadError && news.length === 0 && <p className="empty">Belum ada berita.</p>}
    {!loading && !loadError && news.length > 0 && <div className="management-news-table-wrap" role="region" aria-label="Tabel berita" tabIndex={0}>
      <p className="management-table-hint">Geser tabel ke samping untuk melihat semua kolom.</p>
      <table className="management-news-table">
        <caption className="management-visually-hidden">Daftar berita dan draf yang dapat dikelola</caption>
        <thead>
          <tr>
            <th scope="col">Sampul</th>
            <th scope="col">Judul berita</th>
            <th scope="col">Tanggal publikasi</th>
            <th scope="col">Status</th>
            <th scope="col">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {newestFirst(news).map(item => <tr key={item.id}>
            <td>
              {item.gambar_sampul
                ? <img className="management-news-thumb" src={item.gambar_sampul} alt="" loading="lazy"/>
                : <span className="management-news-thumb management-news-thumb--empty">Tanpa sampul</span>}
            </td>
            <td>
              <div className="management-news-table-title">
                <strong>{item.judul}</strong>
                <span>/{item.slug}</span>
              </div>
            </td>
            <td className="management-news-table-date">{formatNewsDate(item.tanggal_terbit)}</td>
            <td>
              <span className={`management-news-status management-news-status--${item.status}`}>
                {item.status === 'terbit' ? 'Terbit' : 'Draf'}
              </span>
            </td>
            <td>
              <div className="management-news-table-actions">
                {access.change_berita && <button className="management-table-action" type="button" onClick={() => { setNotice(''); setEditing(item) }}>Ubah</button>}
                {access.delete_berita && <button className="management-table-action management-table-action--danger" type="button" disabled={pendingDelete === item.id} onClick={() => deleteNews(item)}>
                  {pendingDelete === item.id ? 'Menghapus…' : 'Hapus'}
                </button>}
                {!access.change_berita && !access.delete_berita && <span className="management-table-no-actions">—</span>}
              </div>
            </td>
          </tr>)}
        </tbody>
      </table>
    </div>}
  </section>
}

function PesanMasuk() {
  const navigate = useNavigate()
  const [token, setToken] = useState(() => sessionStorage.getItem(tokenKey) || '')
  const [access, setAccess] = useState<Access>()
  const [accessError, setAccessError] = useState('')
  const [retry, setRetry] = useState(0)
  const [selected, setSelected] = useState<'berita' | 'pesan'>('berita')
  const showNews = access?.view_berita || access?.add_berita
  const activeTab = showNews ? selected : 'pesan'
  const [messages, setMessages] = useState<Message[]>([])
  const [news, setNews] = useState<News[]>([])
  const [messagesLoading, setMessagesLoading] = useState(true)
  const [newsLoading, setNewsLoading] = useState(true)
  const [messagesError, setMessagesError] = useState('')
  const [newsError, setNewsError] = useState('')
  const [messagesRetry, setMessagesRetry] = useState(0)
  const [newsRetry, setNewsRetry] = useState(0)
  const unreadCount = messages.filter(message => !message.sudah_dibaca).length
  const draftCount = news.filter(item => item.status === 'draf').length

  function expireSession() {
    sessionStorage.removeItem(tokenKey)
    setToken('')
  }

  useEffect(() => {
    if (!token) return
    const controller = new AbortController()
    authorizedApi<Access>('kelola/akses/', token, { signal: controller.signal })
      .then(setAccess)
      .catch(cause => {
        if (controller.signal.aborted) return
        if ([401, 403].includes(cause.status)) expireSession()
        else setAccessError('Hak akses gagal dimuat.')
      })
    return () => controller.abort()
  }, [token, retry])

  useEffect(() => {
    if (!token || !access?.view_berita) return
    let active = true
    authorizedApi<News[]>('kelola/berita/', token)
      .then(result => {
        if (!Array.isArray(result)) throw new Error('Format daftar berita tidak sesuai.')
        if (active) setNews(newestFirst(result))
      })
      .catch(cause => {
        if ((cause as RequestError).status === 401) expireSession()
        else if (active) setNewsError('Berita gagal dimuat. Periksa koneksi lalu coba lagi.')
      })
      .finally(() => active && setNewsLoading(false))
    return () => { active = false }
  }, [token, access, newsRetry])

  useEffect(() => {
    if (!token || !access?.view_pesan) return
    let active = true
    authorizedApi<Message[]>('kelola/pesan/', token)
      .then(result => {
        if (!Array.isArray(result)) throw new Error('Format daftar pesan tidak sesuai.')
        if (active) setMessages(result)
      })
      .catch(cause => {
        if ((cause as RequestError).status === 401) expireSession()
        else if (active) setMessagesError('Pesan gagal dimuat. Periksa koneksi lalu coba lagi.')
      })
      .finally(() => active && setMessagesLoading(false))
    return () => { active = false }
  }, [token, access, messagesRetry])

  if (!token) return <Navigate to="/masuk" replace/>

  async function signOut() {
    let notice = ''
    try {
      await authorizedApi('auth/logout/', token, { method: 'POST' })
    } catch {
      notice = 'Sesi lokal sudah ditutup, tetapi server tidak dapat mengonfirmasi pencabutan token.'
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
        <h1>Dashboard pengurus</h1>
        <p>Menu yang tersedia mengikuti izin akunmu.</p>
      </div>
      <button className="management-logout" type="button" onClick={signOut}>Keluar</button>
    </div>

    {!access && !accessError && <p role="status">Memuat hak akses…</p>}
    {accessError && <p role="alert">{accessError} <button onClick={() => {
      setAccessError('')
      setRetry(n => n + 1)
    }}>Coba lagi</button></p>}
    {access && !showNews && !access.view_pesan &&
      <p className="empty">Akun ini belum memiliki akses ke berita atau pesan. Hubungi administrator untuk meminta akses.</p>}
    {access && (showNews || access.view_pesan) &&
      <div className="management-tabs" role="tablist" aria-label="Pengelolaan konten">
        {showNews && <button id="tab-berita" role="tab" aria-selected={activeTab === 'berita'}
          aria-controls="panel-berita" className={activeTab === 'berita' ? 'is-active' : ''}
          onClick={() => setSelected('berita')}>Berita {access.view_berita && <span>{news.length}</span>}</button>}
        {access.view_pesan && <button id="tab-pesan" role="tab" aria-selected={activeTab === 'pesan'}
          aria-controls="panel-pesan" className={activeTab === 'pesan' ? 'is-active' : ''}
          onClick={() => setSelected('pesan')}>Pesan masuk <span>{unreadCount}</span></button>}
        {draftCount > 0 && <span className="management-tab-note">{draftCount} draf berita</span>}
      </div>}
    {access && showNews && <div hidden={activeTab !== 'berita'}>
      <NewsPanel access={access} token={token} news={news} setNews={setNews}
        loading={access.view_berita && newsLoading} loadError={newsError}
        retry={() => { setNewsLoading(true); setNewsError(''); setNewsRetry(value => value + 1) }}
        onUnauthorized={expireSession}/>
    </div>}
    {access?.view_pesan && <div hidden={activeTab !== 'pesan'}>
      <MessagesPanel access={access} token={token} messages={messages} setMessages={setMessages}
        loading={messagesLoading} loadError={messagesError}
        retry={() => { setMessagesLoading(true); setMessagesError(''); setMessagesRetry(value => value + 1) }}
        onUnauthorized={expireSession}/>
    </div>}
  </section>
}

export { MasukPengurus, PesanMasuk }
