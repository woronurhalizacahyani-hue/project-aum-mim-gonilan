import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'

function Home() {
  const [status, setStatus] = useState('Memeriksa koneksi API…')
  useEffect(() => {
    const controller = new AbortController()
    async function checkApi() {
      try {
        const url = import.meta.env.VITE_API_URL
        if (!url) throw new Error()
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        })
        if (!response.ok) throw new Error()
        await response.json()
        setStatus('Terhubung ke API Django.')
      } catch {
        if (!controller.signal.aborted) setStatus('API belum terhubung. Periksa server Django dan VITE_API_URL.')
      }
    }
    void checkApi()
    return () => controller.abort()
  }, [])
  return <main><h1>MIM Gonilan</h1><p role="status">{status}</p></main>
}

export default function App() {
  return <BrowserRouter><Routes>
    <Route path="/" element={<Home />} />
    <Route path="*" element={<main><h1>Halaman tidak ditemukan</h1><Link to="/">Ke beranda</Link></main>} />
  </Routes></BrowserRouter>
}
