import { useState } from 'react'
import type { FormEvent } from 'react'
import { Data } from './api'
import { api } from './client'
import type { Item } from './api'
import { parseOperatingHours } from './operatingHours'

type Errors = Record<string, string[]>

function Field({
  name,
  label,
  type = 'text',
  value = '',
  errors = {},
}: {
  name: string
  label: string
  type?: string
  value?: string
  errors?: Errors
}) {
  return (
    <label className={`contact-field contact-field--${name}`}>
      {label}
      {type === 'area'
        ? <textarea name={name} defaultValue={value} rows={6} />
        : <input name={name} type={type} defaultValue={value} />}
      <small className="error">{errors[name]?.join(' ')}</small>
    </label>
  )
}

export function Contact() {
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setErrors({})
    setBusy(true)
    setStatus('')
    try {
      await api('pesan/', { method: 'POST', body: new FormData(form) })
      form.reset()
      setStatus('Pesan berhasil dikirim. Terima kasih!')
    } catch (err) {
      const error = err as { fields?: Errors; status?: number }
      setErrors(error.fields || {})
      setStatus(error.status === 400
        ? 'Periksa kembali isian di bawah.'
        : error.status === 429
          ? 'Batas pengiriman tercapai. Coba lagi nanti.'
          : 'Pengiriman gagal. Silakan coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="contact-page">
      <h1>Hubungi Madrasah</h1>
      <p className="contact-subtitle">Ada pertanyaan tentang kegiatan atau pendaftaran siswa? silahkan hubungi kami</p>
      <div className="contact-layout">
        <Data<Item> path="profil/">{p => {
          const hours = parseOperatingHours(p.jam_layanan)
          const phoneHref = (p.telepon || '').replace(/[^\d+]/g, '')
          return (
            <section className="contact-details" aria-label="Informasi kontak madrasah">
              <div className="contact-info">
                <h2>Kontak Sekretariat</h2>
                <p>
                  <a
                    href="https://www.google.com/maps/place//data=!4m2!3m1!19sChIJz7L5LmcUei4RB_XICpzS5II"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {p.alamat}
                  </a>
                </p>
                <p>
                  <a href={`tel:${phoneHref}`}>Telepon: {p.telepon}</a><br />
                  <a href={`mailto:${p.email}`}>Email: {p.email}</a>
                </p>
              </div>
              <div className="contact-hours">
                <h2>Jam Operasional</h2>
                {hours.map((row, index) => (
                  <div className="contact-hours-row" key={`${row.days}-${index}`}>
                    <span>{row.days}</span>
                    <strong>{row.time}</strong>
                  </div>
                ))}
              </div>
              <iframe
                className="contact-map"
                title="Lokasi MI Muhammadiyah Gonilan"
                src="https://www.google.com/maps?q=MI%20Muhammadiyah%20Gonilan%20Kartasura&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </section>
          )
        }}</Data>
        <form className="contact-form" noValidate onSubmit={submit}>
          <h2>Kirim Pesan</h2>
          <div className="contact-name-email">
            <Field name="nama" label="Nama" errors={errors} />
            <Field name="email" label="Email" type="email" errors={errors} />
          </div>
          <Field name="subjek" label="Subjek" errors={errors} />
          <Field name="pesan" label="Pesan" type="area" errors={errors} />
          <button type="submit" disabled={busy}>{busy ? 'Mengirim...' : 'Kirim Pesan →'}</button>
          <p className="contact-status" role="status">{status}</p>
        </form>
      </div>
    </div>
  )
}
