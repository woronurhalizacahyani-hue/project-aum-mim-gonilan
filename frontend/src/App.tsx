import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { Data, LoadStatus, Meta, Missing, ProfileData } from './api'
import { ProfileContext, useProfile, mapLinks } from './profile'
import { useData } from './client'
import type {Item,News} from './api'
import { Contact } from './Forms'
import { MasukPengurus, PesanMasuk } from './Management'
import { parseOperatingHours } from './operatingHours'
import RunningText, { type Spmb } from './RunningText'
import BackendStartup from './BackendStartup'
const menu=[['/','Beranda'],['/profil','Profil'],['/pengurus','Pengurus'],['/layanan','Program'],['/berita','Berita'],['/agenda','Agenda'],['/kontak','Kontak']]
const logo='/muhammadiyah.svg'
function newsCardPhoto(item: Item) {
  return item.gambar_kartu || item.gambar || item.gambar_sampul
}
const date=(s:string)=>new Date(s.length===10?s+'T12:00:00':s).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Jakarta'})
function Brand(){return <Link className="brand footer-brand" to="/"><span className="footer-logos"><img className="footer-mim-logo" src="/logo-mim-gonilan-vertical-transparent.png" alt="Logo MIM Gonilan"/><img className="footer-muhammadiyah-logo" src={logo} alt="Logo Muhammadiyah"/></span></Link>}
function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    const saved = document.documentElement.dataset.theme
    return saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)')
    const sync = () => setDark((document.documentElement.dataset.theme ?? (system.matches ? 'dark' : 'light')) === 'dark')
    system.addEventListener('change', sync)
    return () => system.removeEventListener('change', sync)
  }, [])

  function toggle() {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    setDark(!dark)
    try { localStorage.setItem('mim-theme', next) } catch { /* Storage may be disabled. */ }
  }

  return <button type="button" className="theme-toggle" onClick={toggle}
    aria-label="Mode gelap" aria-pressed={dark} title={dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}>
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>
        : <path d="M20.5 14a8.5 8.5 0 0 1-10.6-10.5A8.8 8.8 0 1 0 20.5 14Z"/>}
    </svg>
  </button>
}
function HeaderLogo() {
  return <svg viewBox="0 0 720 211" aria-hidden="true" focusable="false">
    <defs>
      <filter id="header-logo-ink" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        {/* Isolate each brand ink by its red/blue difference. Neutral pixels become transparent. */}
        <feColorMatrix in="SourceGraphic" type="matrix" result="blue" values="
          0 0 0 0 .004
          0 0 0 0 .475
          0 0 0 0 .753
          -1.43 0 1.43 0 -.075"/>
        <feColorMatrix in="SourceGraphic" type="matrix" values="
          0 0 0 0 .98
          0 0 0 0 .816
          0 0 0 0 .004
          1.08 0 -1.08 0 -.045"/>
        <feComposite in2="blue" operator="over"/>
      </filter>
    </defs>
    <image href="/logo-mim-gonilan.webp" width="720" height="211" filter="url(#header-logo-ink)"/>
  </svg>
}
function Header(){
  const {data}=useProfile()
  const brand=data?.nama_singkat || data?.nama || 'MIM Gonilan'
  const [open,set]=useState(false)
  return <header><div className="bar"><Link to="/" className="school-brand" title={brand} aria-label={brand+" — Beranda"}><HeaderLogo/></Link><button className="toggle" aria-expanded={open} onClick={()=>set(!open)}>Menu ☰</button><nav className={open?'open':''}>{menu.map(([p,n])=><NavLink key={p} to={p} end={p==='/'} onClick={()=>set(false)}>{n}</NavLink>)}</nav><ThemeToggle/></div></header>
}
const socialIcons: Record<string, string> = {
  'facebook.com': 'facebook', 'instagram.com': 'instagram',
  'tiktok.com': 'tiktok', 'youtube.com': 'youtube', 'youtu.be': 'youtube',
}

function FooterLinks({links}: {links: Item[]}) {
  const social = []
  const related = []
  for (const link of links) {
    const host = URL.parse(link.url)?.hostname ?? ''
    const icon = socialIcons[host.split('.').slice(-2).join('.')]
    if (icon) social.push({link, icon})
    else related.push(link)
  }
  return <>
    {social.length > 0 && <div><strong>Ikuti Kami</strong><div className="social-list">
      {social.map(({link, icon}) => <a key={link.id} href={link.url} target="_blank" rel="noreferrer" aria-label={link.nama}>
        <img src={`/${icon}.svg`} alt=""/>
      </a>)}
    </div></div>}
    {related.length > 0 && <div className="footer-links"><strong>Tautan terkait</strong>
      {related.map(link => <a key={link.id} href={link.url} target="_blank" rel="noreferrer">{link.nama}</a>)}
    </div>}
  </>
}
function Footer(){
  const {data}=useProfile()
  return <footer>
    <div className="foot">
      <div className="footer-about"><Brand/><p className="footer-name">{data?.nama || 'MI Muhammadiyah Gonilan'}</p></div>
      <Data<Item[]> path="tautan/">{links => <FooterLinks links={links}/>}</Data>
      <ProfileData>{p =>
        <div className="footer-contact-group"><div className="footer-contact"><strong>Kontak Kami</strong><a className="contact-link" href={`tel:${(p.telepon || '').replace(/[^\d+]/g, '')}`}>Telepon: {p.telepon}</a><a className="contact-link" href={`mailto:${p.email}`}>Email: {p.email}</a><a className="contact-link" href={mapLinks(p).link} target="_blank" rel="noreferrer">Alamat: {p.alamat}</a></div>
        <div className="footer-hours"><strong>Jam Operasional</strong>{parseOperatingHours(p.jam_layanan).map((row,index)=><p key={`${row.days}-${index}`}>{row.days}<br/><b>{row.time}</b></p>)}</div></div>
      }</ProfileData>
    </div>
    <small>Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi MIM Gonilan. <a href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg">Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.</a> Sumber foto berita Rangers Bumi: <a href="https://rapmafm-ukm.ums.ac.id/">RAPMA FM UMS</a>.</small>
  </footer>
}
function Heading({label,title,to}:{label?:string,title:string,to?:string}){return <div className="heading"><div>{label&&<span className="eyebrow">{label}</span>}<h2>{title}</h2></div>{to&&<Link to={to}>Lihat semua</Link>}</div>}
function Extracurricular(){
  return <Data<Item[]> path="ekstrakurikuler/">{items => items.length ? (
    <section className="extracurricular-section">
      <Heading title="Ekstrakurikuler"/>
      <p className="home-section-subtitle">Pilihan kegiatan untuk mengembangkan minat, bakat, dan karakter siswa.</p>
      <div className="extracurricular-grid">{items.map((item,index)=>
        <div className="extracurricular-item" key={item.id}>
          <span>{String(index+1).padStart(2,'0')}</span><strong>{item.nama}</strong>
        </div>
      )}</div>
    </section>
  ) : null}</Data>
}
function Cards({items,kind}:{items:Item[],kind:string}){return items.length?<div className={`cards ${kind==='berita'?'news-cards':kind==='layanan'?'layanan-cards':''}`}>{items.map(i=>kind==='berita'?<Link className="card news-card" key={i.id} to={'/'+kind+'/'+i.slug}>{newsCardPhoto(i) && <img src={newsCardPhoto(i)} loading="lazy" decoding="async" alt={i.judul||i.nama}/>}<div className="news-card-content"><small>{date(i.tanggal_terbit)}</small><h3>{i.judul||i.nama}</h3><p>{i.ringkasan}</p><b>Baca selengkapnya</b></div></Link>:<Link className="card" key={i.id} to={'/'+kind+'/'+i.slug}>{(i.gambar||i.gambar_sampul)&&<img src={i.gambar||i.gambar_sampul} alt={i.nama||i.judul}/>}<small>Program madrasah</small><h3>{i.nama||i.judul}</h3><p>{i.ringkasan}</p><b>Baca selengkapnya</b></Link>)}</div>:<p className="empty">Belum ada {kind} yang tersedia.</p>}
type Agenda = {id:number, nama:string, waktu_mulai:string, ada_jam:boolean, tempat:string, keterangan:string}
const agendaTime = new Intl.DateTimeFormat('id-ID',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Jakarta'})
function Events({past=false,limit}:{past?:boolean,limit?:number}){return <Data<Agenda[]> path={'agenda/?waktu='+(past?'selesai':'akan-datang')}>{rows=>rows.length?<div className="agenda-grid">{rows.slice(0,limit).map(i=><article className="agenda-card" key={i.id}>
  <div className="agenda-date"><span>{new Date(i.waktu_mulai).toLocaleDateString('id-ID',{day:'2-digit',timeZone:'Asia/Jakarta'})}</span><small>{new Date(i.waktu_mulai).toLocaleDateString('id-ID',{month:'short',year:'numeric',timeZone:'Asia/Jakarta'}).toUpperCase()}</small></div>
  <div className="agenda-content"><h3>{i.nama}</h3>
    {i.ada_jam && <time dateTime={i.waktu_mulai}>{agendaTime.format(new Date(i.waktu_mulai))} WIB</time>}
    {i.tempat && <p className="agenda-location"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z"/><circle cx="12" cy="9" r="2.3"/></svg>{i.tempat}</p>}
    {i.keterangan && <p className="agenda-note">{i.keterangan}</p>}
  </div>
</article>)}</div>:<p className="empty">Belum ada agenda {past?'terlaksana':'mendatang'} yang tercatat.</p>}</Data>}
function AnimatedStat({ value }: { value: string }) {
  const [current, setCurrent] = useState(0)
  const numeric = /^-?\d+$/.test(value) ? Number(value) : null

  useEffect(() => {
    if (numeric === null) {
      setCurrent(0)
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCurrent(numeric)
      return
    }

    let frame = 0
    const started = performance.now()
    const duration = 1400
    const tick = (now: number) => {
      const progress = Math.min((now - started) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCurrent(Math.round(numeric * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [numeric, value])

  return <>{numeric === null ? value : current}</>
}

function Home(){
  const hero=useProfile()
  const profile=hero.data
  return <div className="home-page">
    <div className="hero" style={profile?.foto_beranda ? {backgroundImage:`url("${profile.foto_beranda}")`} : undefined}>
      <div className="heroin">
        <div className="home-hero-copy">
          <span className="eyebrow"><i/> Pendidikan Muhammadiyah</span>
          <h1 className="home-hero-title">
            <span>{profile?.nama || 'MI Muhammadiyah Gonilan'}</span>
          </h1>
          {profile?.tagline && <p className="home-tagline">{profile.tagline}</p>}
          <div className="home-hero-actions">
            <Link className="button" to="/profil">Kenali madrasah</Link>
            <Link className="button home-secondary-button" to="/layanan">Lihat program</Link>
          </div>
        </div>
        <figure><img src={profile?.gambar_utama||'/ilustrasi-madrasah.webp'} alt={profile?.gambar_utama?'Madrasah':'Ilustrasi lingkungan madrasah'}/><figcaption>Gonilan, Kartasura <span>Jawa Tengah</span></figcaption></figure>
      </div>
    </div>
    <div className="wrap">
      {profile ? <div className="stats">{[1,2,3].map(i=>{
        const value = profile['angka_'+i+'_nilai'] || '—'
        return <div className="home-stat" key={i}><strong><AnimatedStat value={value}/></strong><i className="home-stat-accent" aria-hidden="true"/><span>{profile['angka_'+i+'_label']}{!profile['angka_'+i+'_nilai']&&' · belum tersedia'}</span></div>
      })}</div> : <LoadStatus label="foto beranda dan statistik" {...hero}/>}
      <section className="home-section home-featured">
        <Heading title="Program Madrasah" to="/layanan"/>
        <Data<Item[]> path="layanan/">{r=><Cards items={r.slice(0,3)} kind="layanan"/>}</Data>
      </section>
      <section className="home-section home-featured"><Heading title="Berita Terbaru" to="/berita"/><Data<News> path="berita/">{r=><Cards items={r.results.slice(0,3)} kind="berita"/>}</Data></section>
      <section className="home-section"><Heading title="Agenda Mendatang" to="/agenda"/><Events limit={3}/></section>
    </div>
  </div>
}

// Stagger only elements entering together, so off-screen rows wait for their turn.
function useProfileReveal() {
  const observer = useRef<IntersectionObserver | null>(null)
  return useCallback((element: HTMLElement | null) => {
    if (!element) return
    if (!('IntersectionObserver' in window)) {
      element.style.setProperty('--reveal-delay', '0ms')
      element.classList.add('profile-shown')
      return
    }

    observer.current ??= new IntersectionObserver(entries => {
      let order = 0
      for (const entry of entries) {
        const item = entry.target as HTMLElement
        if (!entry.isIntersecting) {
          item.classList.remove('profile-shown')
          item.classList.add('profile-pending')
          continue
        }

        item.style.setProperty('--reveal-delay', Math.min(order++, 8) * 110 + 'ms')
        item.classList.remove('profile-pending')
        item.classList.add('profile-shown')
      }
    }, { rootMargin: '0px 0px -36px' })

    element.classList.add('profile-pending')
    observer.current.observe(element)
    return () => observer.current?.unobserve(element)
  }, [])
}

function profileLines(text: string) {
  // Tampilkan tanda baca dari data lama tanpa mengubah isi yang disimpan.
  return (text || '').replaceAll('â€™', '’').replace(/Â([±²])/g, '$1')
    .split('\n').map(line => line.trim()).filter(Boolean)
}

function ProfileIntro({ profile }: { profile: Item }) {
  const reveal = useProfileReveal()
  const about = profile.tentang || ""

  // Keep direct links to a section working after the API response arrives.
  useEffect(() => {
    const showSection = () => {
      const id = window.location.hash.slice(1)
      if (!id.startsWith('profil-')) return
      const target = document.getElementById(id)
      if (target instanceof HTMLDetailsElement) target.open = true
      target?.scrollIntoView()
    }
    showSection()
    window.addEventListener('hashchange', showSection)
    return () => window.removeEventListener('hashchange', showSection)
  }, [])

  return <section id="profil-tentang" className="profile-intro">
    <div className="profile-heading" ref={reveal}>
      <span className="eyebrow"><i/>Profil madrasah</span>
      <h1>{profile.nama}</h1>
      <p className="profile-identity">{[profile.nama_singkat, profile.jenis, profile.organisasi_induk].filter(Boolean).join(' · ')}</p>
      {profile.tagline && <p>{profile.tagline}</p>}
    </div>
    <figure ref={reveal}>
      <img src={profile.gambar_utama || '/profil/guru-mim.jpeg'} fetchPriority="high"
        alt={profile.gambar_utama ? profile.nama : 'Foto guru MIM Gonilan'}/>
    </figure>
    <div className="profile-about">
      {profileLines(about).map((line, i) => <p ref={reveal} key={i}>{line}</p>)}
      {(profile.tanggal_berdiri || profile.angka_2_nilai) &&
        <div className="profile-facts" ref={reveal}>
          {profile.tanggal_berdiri && <div className="profile-founded">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <rect x="7" y="10" width="34" height="31" rx="5" fill="none" stroke="currentColor" strokeWidth="2.5"/>
              <path d="M7 18h34M15 6v8m18-8v8M16 27h7m-7 7h16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            <span>Berdiri <strong>{date(profile.tanggal_berdiri)}</strong></span>
          </div>}
          {profile.angka_2_nilai && <div className="profile-accreditation">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="21" r="15" fill="none" stroke="currentColor" strokeWidth="2.5"/>
              <path d="m24 11 3 6 7 1-5 5 1.2 7-6.2-3-6.2 3 1.2-7-5-5 7-1Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
              <path d="m15 33-3 9 8-4 4 7 3-9m6-3 3 9-8-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>
            </svg>
            <span>{profile.angka_2_label} <strong>{profile.angka_2_nilai}</strong></span>
          </div>}
        </div>}
    </div>
  </section>
}

function ProfileSectionHeading({ eyebrow, title }: { eyebrow?: string, title: string }) {
  const reveal = useProfileReveal()
  return <div className="profile-section-heading" ref={reveal}>
    <div>{eyebrow && <p>{eyebrow}</p>}<h2>{title}</h2></div>
  </div>
}

function ProfileTimeline({ text }: { text: string }) {
  const reveal = useProfileReveal()
  const milestones = profileLines(text).map((description, index) => {
    const date = description.match(/\b(?:\d{1,2}\s+[A-Za-zÀ-ÿ]+\s+\d{4}|\d{4}-an)\b/i)
    return { date: date?.[0] || `Tahap ${String(index + 1).padStart(2, '0')}`, description }
  })

  return <section id="profil-sejarah" className="profile-history">
    <ProfileSectionHeading eyebrow="Perjalanan" title="Sejarah Madrasah"/>
    <ol className="profile-timeline">
      {milestones.map(({ date, description }) => <li ref={reveal} key={description}>
        <span>{date}</span><p>{description}</p>
      </li>)}
    </ol>
  </section>
}

function ProfilePoints({ text }: { text: string }) {
  const reveal = useProfileReveal()
  return <ol className="profile-points">
    {profileLines(text).map((line, index) => <li ref={reveal} key={index}>
      <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      {line}
    </li>)}
  </ol>
}

function Profile() {
  const reveal = useProfileReveal()
  return <div className="profile-page">
    <div className="profile-layout">
      <ProfileData>{p => <>
        <ProfileIntro profile={p}/>
        <ProfileTimeline text={p.sejarah}/>
        <div className="profile-vision-mission">
          <section id="profil-visi" className="profile-vision" ref={reveal}>
          <ProfileSectionHeading title="Visi Madrasah"/>
          <p className="profile-vision-text">{p.visi}</p>
          </section>
          <section id="profil-misi" className="profile-content-section profile-mission" ref={reveal}>
          <ProfileSectionHeading title="Misi Madrasah"/>
            <ProfilePoints text={p.misi}/>
          </section>
        </div>
        <section id="profil-tujuan" className="profile-content-section" ref={reveal}>
          <ProfileSectionHeading eyebrow="TARGET KELULUSAN" title="Tujuan Pendidikan"/>
          <ProfilePoints text={p.tujuan}/>
        </section>
      </>}</ProfileData>
    </div>
  </div>
}
function OrgNode({ title, name, level, delay, className = '', children }: {
  title: string
  name?: string
  level: number
  delay: number
  className?: string
  children?: ReactNode
}) {
  return <article className={`org-node ${className}`} data-level={level}
    style={{ animationDelay: `${delay}ms` }}>
    <h3>{title}</h3>
    {name && <p>{name}</p>}
    {children}
  </article>
}

function OrgConnector({ level, delay, orientation = 'vertical', className = '' }: {
  level: number
  delay: number
  orientation?: 'vertical' | 'horizontal'
  className?: string
}) {
  return <span className={`org-connector org-connector--${orientation} ${className}`}
    data-level={level} style={{ animationDelay: `${delay}ms` }} aria-hidden="true"/>
}

type OrgMember = {
  id: number
  nama: string
  jabatan: string
  periode: string
  tingkat: number
  urutan: number
  rincian: string
}

function Pengurus() {
  const {data}=useProfile()
  const orgNodeIntervalMs = 480
  return <Data<OrgMember[]> path="pengurus/">{items => {
    let nodeOrder = 0
    const nextNodeDelay = () => nodeOrder++ * orgNodeIntervalMs
    const nextLineDelay = () => (nodeOrder + 1) * orgNodeIntervalMs
    const nodeGroupEndDelay = (count: number) => (nodeOrder + count) * orgNodeIntervalMs
    const membersAt = (level: number) => items
      .filter(item => item.tingkat === level)
      .sort((a, b) => a.urutan - b.urutan || a.id - b.id)
    const renderNode = (member: OrgMember, className = '') => {
      const details = member.rincian.split(/\r?\n/).filter(Boolean).map(line => {
        const [label, ...name] = line.split('|')
        return { label: label.trim(), name: name.join('|').trim() }
      })
      return <OrgNode key={member.id} title={member.jabatan} name={member.nama || undefined}
        level={member.tingkat} delay={nextNodeDelay()} className={className}>
        {details.length > 0 && <ul className={`org-class-list ${member.jabatan === 'Guru Mapel' ? 'org-class-list--teachers' : ''}`}>
          {details.map((detail, index) => <li key={`${member.id}-${index}`}>
            {detail.label}{detail.name && <span className="org-class-teacher">{detail.name}</span>}
          </li>)}
        </ul>}
      </OrgNode>
    }
    const centerRow = (level: number) => {
      const members = membersAt(level)
      if (!members.length) return null
      return <div className="org-center-row" data-level={level} key={`center-${level}`}>
        {members.map(member => renderNode(member, 'org-node--center'))}
      </div>
    }
    const period = items.find(item => item.periode)?.periode

    return <div className="profile-page">
      <div className="profile-layout org-layout">
        <section className="org-section">
          <header className="org-chart-heading">
            <span className="eyebrow"><i/>Struktur Organisasi {period || ''}</span>
            <h1>{data?.nama || 'MI Muhammadiyah Gonilan'}</h1>
          </header>
          <p className="org-chart-hint">Geser ke samping untuk melihat seluruh bagan.</p>
          {items.length === 0
            ? <p className="empty">Data struktur organisasi belum tersedia.</p>
            : <div className="org-chart-viewport">
              <div className="org-chart">
                {membersAt(1).length > 0 && <div className="org-row org-row--head">
                  {membersAt(1).map((member, index) => <Fragment key={member.id}>
                    {index === 1 && <OrgConnector level={1} delay={nextLineDelay()} orientation="horizontal" className="org-connector--dashed"/>}
                    {renderNode(member, index === 0 ? 'org-node--committee' : index === 1 ? 'org-node--principal' : '')}
                  </Fragment>)}
                </div>}
                {membersAt(2).length > 0 && <>
                  <OrgConnector level={1} delay={nextLineDelay()}/>
                  <div className="org-row org-row--pairs" data-level={2}
                    style={{ animationDelay: `${nodeGroupEndDelay(membersAt(2).length)}ms` }}>
                    {membersAt(2).map((member, index) => <Fragment key={member.id}>
                      {index > 0 && <OrgConnector level={2} delay={nextLineDelay()} orientation="horizontal"/>}
                      {renderNode(member)}
                    </Fragment>)}
                  </div>
                </>}
                {membersAt(3).length > 0 && <>
                  <OrgConnector level={2} delay={nextLineDelay()}/>
                  <div className="org-row org-row--side" data-level={3}
                    style={{ animationDelay: `${nodeGroupEndDelay(membersAt(3).length)}ms` }}>
                    {membersAt(3).map((member, index) => renderNode(
                      member,
                      index === 0 ? 'org-node--main' : index === 1 ? 'org-node--aside' : '',
                    ))}
                    {membersAt(3).length > 1 && <OrgConnector level={3} delay={nextLineDelay()} orientation="horizontal" className="org-connector--dashed"/>}
                  </div>
                </>}
                {membersAt(4).length > 0 && <>
                  <OrgConnector level={3} delay={nextLineDelay()}/>
                  <div className="org-row org-row--pairs" data-level={4}
                    style={{ animationDelay: `${nodeGroupEndDelay(membersAt(4).length)}ms` }}>
                    {membersAt(4).map((member, index) => <Fragment key={member.id}>
                      {index > 0 && <OrgConnector level={4} delay={nextLineDelay()} orientation="horizontal"/>}
                      {renderNode(member)}
                    </Fragment>)}
                  </div>
                </>}
                {membersAt(5).length > 0 && <>
                  <OrgConnector level={4} delay={nextLineDelay()}/>
                  {centerRow(5)}
                </>}
                {membersAt(6).length > 0 && <>
                  <OrgConnector level={5} delay={nextLineDelay()}/>
                  <div className="org-branch-grid org-branch-grid--five" data-level={6}
                    style={{ animationDelay: `${nodeGroupEndDelay(membersAt(6).length)}ms`,
                      gridTemplateColumns: `repeat(${membersAt(6).length}, minmax(0, 1fr))` }}>
                    {membersAt(6).map(member => <div className="org-branch-item" key={member.id}>
                      <OrgConnector level={6} delay={nextLineDelay()}/>
                      {renderNode(member)}
                    </div>)}
                  </div>
                </>}
                {membersAt(7).length > 0 && <>
                  <OrgConnector level={6} delay={nextLineDelay()} className="org-connector--branch-gap"/>
                  {centerRow(7)}
                </>}
                {membersAt(8).length > 0 && <>
                  <OrgConnector level={7} delay={nextLineDelay()} className="org-connector--branch-gap"/>
                  <div className="org-branch-grid org-branch-grid--seven" data-level={8}
                    style={{ animationDelay: `${nodeGroupEndDelay(membersAt(8).length)}ms`,
                      gridTemplateColumns: `repeat(${membersAt(8).length}, minmax(0, 1fr))` }}>
                    {membersAt(8).map(member => <div className="org-branch-item" key={member.id}>
                      <OrgConnector level={8} delay={nextLineDelay()}/>
                      {renderNode(member)}
                    </div>)}
                  </div>
                </>}
                {membersAt(9).length > 0 && <>
                  <OrgConnector level={8} delay={nextLineDelay()}/>
                  <div className="org-row org-row--guard" data-level={9}
                    style={{ animationDelay: `${nodeGroupEndDelay(membersAt(9).length)}ms` }}>
                    {membersAt(9).map((member, index) => renderNode(member, index === 0 ? 'org-node--aside' : ''))}
                    <OrgConnector level={9} delay={nextLineDelay()} orientation="horizontal" className="org-connector--dashed"/>
                  </div>
                </>}
                {membersAt(10).length > 0 && <>
                  <OrgConnector level={9} delay={nextLineDelay()}/>
                  {centerRow(10)}
                </>}
              </div>
            </div>}
        </section>
      </div>
    </div>
  }}</Data>
}
function Pager({page,total,set}: {page:number,total:number,set:(page:number)=>void}) {
  const pages=Math.max(1,Math.ceil(total/6))
  const setPage=(next:number)=>set(next)
  const numbers=pages<=7?Array.from({length:pages},(_,i)=>i+1):
    page<=4?[1,2,3,4,5,'…',pages]:
    page>=pages-3?[1,'…',pages-4,pages-3,pages-2,pages-1,pages]:
    [1,'…',page-1,page,page+1,'…',pages]
  return <nav className="pager" aria-label="Navigasi halaman berita">
    <button className="pager-arrow" disabled={page<=1} onClick={()=>setPage(page-1)} aria-label="Halaman sebelumnya">
      Sebelumnya
    </button>
    {numbers.map((number,index)=>typeof number==='number'?
      <button key={number} className={number===page?'pager-number active':'pager-number'} aria-current={number===page?'page':undefined} onClick={()=>setPage(number)}>{number}</button>:
      <span className="pager-ellipsis" key={`ellipsis-${index}`}>…</span>)}
    <button className="pager-arrow" disabled={page>=pages} onClick={()=>setPage(page+1)} aria-label="Halaman berikutnya">
      Berikutnya
    </button>
  </nav>
}
function Berita(){
  const [q,set]=useSearchParams()
  const search=q.get('q')||''
  const page=Math.max(1,Number(q.get('page'))||1)
  return <>
    <h1>Berita Madrasah</h1>
    <label className="news-search"><span>Cari Berita</span>
      <span className="news-search-field">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></svg>
        <input type="search" value={search} placeholder="Masukkan kata kunci" onChange={e=>set({q:e.target.value,page:'1'},{replace:true})}/>
      </span>
    </label>
    <Data<News> path={'berita/?page='+page+'&search='+encodeURIComponent(search)}>{r=><div className="news-results">
      <Cards items={r.results} kind="berita"/>
      <Pager page={page} total={r.count} set={next=>set({q:search,page:String(next)})}/>
    </div>}</Data>
  </>
}
function NewsPhoto({preview, original, title}: {preview: string, original: string, title: string}) {
  const trigger = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [opened, setOpened] = useState(false)
  function enlarge() {
    dialog.current?.showModal()
    setOpened(true)
  }
  return <>
    <button className="news-photo-trigger" ref={trigger} type="button" onClick={enlarge} aria-haspopup="dialog">
      <img src={preview} decoding="async" alt={title}/>
      <span>Klik untuk memperbesar</span>
    </button>
    <dialog className="news-photo-viewer" ref={dialog} aria-label={`Foto berita: ${title}`}
      onClose={() => { setOpened(false); trigger.current?.focus({preventScroll: true}) }} onClick={event => {
        if (event.target === event.currentTarget) dialog.current?.close()
      }}>
      <button type="button" autoFocus onClick={() => dialog.current?.close()}>Tutup ×</button>
      {opened && <img src={original} alt={title}/>}
    </dialog>
  </>
}
function Detail({kind}:{kind:string}){const {slug}=useParams();return <Data<Item> detail path={kind+'/'+slug+'/'}>{i=>{
  const photo = i.gambar_artikel || i.gambar || i.gambar_sampul
  return <div className={`detail-layout ${kind==='berita'?'detail-layout--news':kind==='layanan'?'detail-layout--program':''}`}>
    <article className="article"><Meta name={i.judul||i.nama} description={i.ringkasan}/><Link to={'/'+kind}>Semua {kind}</Link><h1>{i.judul||i.nama}</h1>{i.tanggal_terbit&&<p className="article-published"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><strong>Dipublikasikan :</strong> {date(i.tanggal_terbit)}</p>}<div className="article-photo">{photo && (kind === 'berita'
      ? <NewsPhoto preview={photo} original={i.gambar_sampul || i.gambar || photo} title={i.judul}/>
      : <img src={photo} decoding="async" alt={i.nama}/>)}</div><p>{i.isi||i.deskripsi}</p></article>
    {kind==='berita' && <aside className="recent-news" aria-labelledby="recent-news-heading">
      <h2 id="recent-news-heading">Berita lainnya</h2>
      <Data<News> path="berita/">{r => <div className="recent-news-list">
        {r.results.filter(x => x.slug !== slug).slice(0,4).map(x =>
          <Link key={x.id} to={`/berita/${x.slug}`}>
            {newsCardPhoto(x) && <img src={newsCardPhoto(x)} loading="lazy" decoding="async" alt=""/>}
            <div>
              <time dateTime={x.tanggal_terbit}>{date(x.tanggal_terbit)}</time>
              <h3 title={x.judul}>{x.judul}</h3>
              <span className="recent-news-read">Baca</span>
            </div>
          </Link>
        )}
      </div>}</Data>
    </aside>}
  </div>
}}</Data>}
function usePageReveal(path: string) {
  useEffect(() => {
    const main = document.querySelector('main')
    const section = path.split('/')[1]
    if (!main || section === 'profil' || section === 'pengurus' || !('IntersectionObserver' in window)) return

    const selector = [
      'main > h1', 'main > label', '.hero', '.home-stat', '.heading', '.card', '.extracurricular-grid', '.empty', '.pager',
      '.detail-layout--program .article > :is(a, h1, .article-photo, p)',
      '.columns', 'main > section > h1', '.contact-page > h1', '.contact-subtitle',
      '.contact-details', '.contact-form',
    ].join(', ')

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.toggleAttribute('data-page-visible', entry.isIntersecting)
      }
    })

    // Older browsers replay the entrance when enough of the item is in view.
    const needsFeaturedObserver = path === '/' && !CSS.supports('animation-timeline: view()')
    const featuredObserver = needsFeaturedObserver ? new IntersectionObserver(entries => {
      for (const { target, intersectionRatio, boundingClientRect, rootBounds } of entries) {
        if (intersectionRatio <= 0.03) {
          target.setAttribute('data-feature-reveal', 'waiting')
        } else if (intersectionRatio >= 0.3 && target.getAttribute('data-feature-reveal') === 'waiting') {
          const fromAbove = rootBounds && boundingClientRect.top < rootBounds.top
          target.setAttribute('data-feature-reveal', fromAbove ? 'from-above' : 'from-below')
        }
      }
    }, { rootMargin: '-40px 0px', threshold: [0.03, 0.3] }) : null

    function visit(node: Node, action: (target: Element) => void) {
      if (!(node instanceof Element)) return
      if (node.matches(selector)) action(node)
      node.querySelectorAll(selector).forEach(action)
    }
    const observe = (target: Element) => {
      if (main.classList.contains('menu-page') && target.closest('main')) return
      if (target.closest('.home-featured')) {
        if (!featuredObserver) return
        if (!target.hasAttribute('data-feature-reveal')) target.setAttribute('data-feature-reveal', 'waiting')
        featuredObserver.observe(target)
      } else {
        observer.observe(target)
      }
    }
    const release = (target: Element) => {
      observer.unobserve(target)
      featuredObserver?.unobserve(target)
      target.removeAttribute('data-feature-reveal')
      target.removeAttribute('data-page-visible')
    }

    visit(main, observe)
    const footerBlocks = ['', 'berita', 'layanan', 'agenda'].includes(section)
      ? document.querySelectorAll('.foot > div, footer > small')
      : []
    footerBlocks.forEach(observe)

    // Cards and agenda entries may arrive after the route has mounted.
    const updates = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'attributes' && record.target instanceof Element) {
          // React may reuse a loading paragraph for the final empty state.
          if (record.target.matches(selector)) observe(record.target)
          else release(record.target)
          continue
        }
        record.removedNodes.forEach(node => visit(node, release))
        record.addedNodes.forEach(node => visit(node, observe))
      }
    })
    updates.observe(main, { childList: true, subtree: true, attributeFilter: ['class'] })

    return () => {
      updates.disconnect()
      observer.disconnect()
      featuredObserver?.disconnect()
      main.querySelectorAll('[data-page-visible], [data-feature-reveal]').forEach(release)
      footerBlocks.forEach(el => el.removeAttribute('data-page-visible'))
    }
  }, [path])
}

function Layout(){
  const profile=useData<Item>('profil/')
  const path=useLocation().pathname
  const menuPath = path.replace(/\/$/, '').toLowerCase() || '/'
  const title=menuPath==='/masuk'?'Masuk pengurus':menuPath==='/kelola'?'Dashboard pengurus':menu.find(([p])=>p===menuPath)?.[1]
  const animateEntry = ['/layanan', '/berita', '/agenda', '/kontak'].includes(menuPath)
  const [ppdbOpen,setPpdbOpen]=useState(false)
  const [ppdbIndex,setPpdbIndex]=useState(0)

  const info=useData<Spmb>('spmb/')
  const spmb=info.data
  usePageReveal(path)

  useEffect(()=>{
    if(path!=='/' || !spmb?.brosur.length) return
    const key='mim-ppdb-popup-seen'
    const version=spmb.brosur.map(src=>src.split('?')[0]).join('|')
    try {
      if(sessionStorage.getItem(key)===version) return
      sessionStorage.setItem(key,version)
    } catch { /* Browser storage may be disabled. */ }
    setPpdbIndex(0)
    setPpdbOpen(true)
  },[path,spmb])

  useEffect(()=>{
    if(!ppdbOpen) return
    const previousOverflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    const closeOnEscape=(event:KeyboardEvent)=>{
      if(event.key==='Escape') setPpdbOpen(false)
    }
    window.addEventListener('keydown',closeOnEscape)
    return ()=>{
      document.body.style.overflow=previousOverflow
      window.removeEventListener('keydown',closeOnEscape)
    }
  },[ppdbOpen])

  return (
    <ProfileContext.Provider value={profile}>
      {title && <Meta name={title}/>}
      {(info.loading || info.error) && <LoadStatus label="Info Penting" {...info}/>}
      {spmb?.teks && <RunningText info={spmb} onBrochure={()=>{setPpdbIndex(0);setPpdbOpen(true)}}/>}
      <Header/>
      {ppdbOpen && spmb && <div className="ppdb-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setPpdbOpen(false)}} role="presentation">
        <section className="ppdb-modal" role="dialog" aria-modal="true" aria-labelledby="ppdb-modal-title">
          <button className="ppdb-modal-close" type="button" onClick={()=>setPpdbOpen(false)} aria-label="Tutup brosur">×</button>
          <h2 id="ppdb-modal-title">Info Penting</h2>
          <div className="ppdb-modal-stack">
            {spmb.brosur.length===1
              ? <img className="ppdb-modal-single" src={spmb.brosur[0]} alt="Brosur madrasah"/>
              : spmb.brosur.map((src,index)=>
                <button
                  className={`ppdb-modal-brochure ${ppdbIndex===index?'is-active':'is-rear'} ${index===0?'is-left':'is-right'}`}
                  type="button"
                  key={index}
                  onClick={()=>setPpdbIndex(1-ppdbIndex)}
                  aria-label={`Tampilkan brosur ${2-ppdbIndex}`}
                >
                  <img src={src} alt={`Brosur madrasah ${index+1}`}/>
                </button>
              )}
          </div>
          {spmb.tautan_daftar && <a className="button ppdb-modal-action" href={spmb.tautan_daftar} target="_blank" rel="noreferrer">{spmb.teks_tombol || "Selengkapnya"}</a>}
        </section>
      </div>}
      <main key={animateEntry ? menuPath : 'default'}
        className={animateEntry ? 'wrap inner menu-page' : path==='/' ? '' : 'wrap inner'}>
        <Routes>
          <Route path="/" element={<Home/>}/>
          <Route path="/profil" element={<Profile/>}/>
          <Route path="/pengurus" element={<Pengurus/>}/>
          <Route path="/layanan" element={
            <>
              <h1>Program Madrasah</h1>
              <p className="home-section-subtitle">Kenali kegiatan belajar dan pengembangan diri siswa di {profile.data?.nama || 'MI Muhammadiyah Gonilan'}</p>
              <Data<Item[]> path="layanan/">{r =>
                <Cards items={r} kind="layanan"/>
              }</Data>
              <Extracurricular/>
            </>
          }/>
          <Route path="/berita" element={<Berita/>}/>
          {['berita','layanan'].map(k =>
            <Route key={k} path={'/'+k+'/:slug'} element={<Detail kind={k}/>}/>
          )}
          <Route path="/agenda" element={
            <>
              <h1>Agenda Madrasah</h1>
              <div className="agenda-section-heading agenda-section-heading--upcoming"><span/>Akan Datang</div>
              <Events/>
              <div className="agenda-section-heading agenda-section-heading--completed"><span/>Sudah Terlaksana</div>
              <Events past/>
            </>
          }/>
          <Route path="/masuk" element={<MasukPengurus/>}/>
          <Route path="/kelola" element={<PesanMasuk/>}/>
          <Route path="/kontak" element={<Contact/>}/>
          <Route path="*" element={<Missing/>}/>
        </Routes>
      </main>
      <Footer/>
    </ProfileContext.Provider>
  )
}
export default function App(){return <BrowserRouter><Layout/><BackendStartup/></BrowserRouter>}
