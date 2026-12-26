import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { Data, Meta, Missing } from './api'
import type {Item,News} from './api'
import { Contact } from './Forms'
import { MasukPengurus, PesanMasuk } from './Management'
const menu=[['/','Beranda'],['/profil','Profil'],['/pengurus','Pengurus'],['/layanan','Program'],['/berita','Berita'],['/agenda','Agenda'],['/kontak','Kontak']]
const logo='/muhammadiyah.svg'
const newsPreviewPhoto='/preview-news.jpg'
const date=(s:string)=>new Date(s.length===10?s+'T12:00:00':s).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Jakarta'})
function Brand(){return <Link className="brand footer-brand" to="/"><span className="footer-logos"><img className="footer-mim-logo" src="/logo-mim-gonilan-vertical-transparent.png" alt="Logo MIM Gonilan"/><img className="footer-muhammadiyah-logo" src={logo} alt="Logo Muhammadiyah"/></span></Link>}
function Header(){
  const [open,set]=useState(false)
  return <header><div className="bar"><Link to="/" className="school-brand" aria-label="MIM Gonilan — Beranda"><img src="/logo-mim-gonilan.webp" alt="MIM Gonilan, Kartasura–Sukoharjo"/></Link><button className="toggle" aria-expanded={open} onClick={()=>set(!open)}>Menu ☰</button><nav className={open?'open':''}>{menu.map(([p,n])=><NavLink key={p} to={p} end onClick={()=>set(false)}>{n}</NavLink>)}</nav></div></header>
}
function Footer(){return <footer><div className="foot"><div className="footer-about"><Brand/><p className="footer-name">Madrasah Ibtidaiyah Muhammadiyah Gonilan</p></div><div className="footer-social"><strong>Ikuti Kami</strong><div className="social-list"><a href="https://www.facebook.com/p/MI-Muhammadiyah-Gonilan-100004624758142/?locale=id_ID" target="_blank" rel="noreferrer" aria-label="Facebook MI Muhammadiyah Gonilan"><img src="/facebook.svg" alt="Facebook"/></a><a href="https://www.instagram.com/mim_gokar65/" target="_blank" rel="noreferrer" aria-label="Instagram mim_gokar65"><img src="/instagram.svg" alt="Instagram"/></a><a href="https://www.tiktok.com/@mim_gokar65" target="_blank" rel="noreferrer" aria-label="TikTok mim_gokar65"><img src="/tiktok.svg" alt="TikTok"/></a><a href="https://www.youtube.com/@mim_gokar" target="_blank" rel="noreferrer" aria-label="YouTube MIM Gokar"><img src="/youtube.svg" alt="YouTube"/></a></div></div><div className="footer-contact"><strong>Kontak Kami</strong><a className="contact-link" href="tel:+6227730749">Telepon: (0271) 730749</a><a className="contact-link" href="mailto:mimgonilankartasura@yahoo.co.id">Email: mimgonilankartasura@yahoo.co.id</a><a className="contact-link" href="https://www.google.com/maps/place//data=!4m2!3m1!19sChIJz7L5LmcUei4RB_XICpzS5II" target="_blank" rel="noreferrer">Alamat: Tuwak RT 01/RW 02, Desa Gonilan, Kartasura, Sukoharjo</a></div><div className="footer-hours"><strong>Jam Operasional</strong><p>Senin–Kamis<br/><b>07.00–14.30 WIB</b></p><p>Jumat &amp; Sabtu<br/><b>07.00–10.00 WIB</b></p></div></div><small>Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi MIM Gonilan. <a href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg">Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.</a></small></footer>}
function Heading({label,title,to}:{label?:string,title:string,to?:string}){return <div className="heading"><div>{label&&<span className="eyebrow">{label}</span>}<h2>{title}</h2></div>{to&&<Link to={to}>Lihat semua →</Link>}</div>}
function Cards({items,kind}:{items:Item[],kind:string}){return items.length?<div className={`cards ${kind==='berita'?'news-cards':''}`}>{items.map(i=>kind==='berita'?<Link className="card news-card" key={i.id} to={'/'+kind+'/'+i.slug}><img src={i.gambar||i.gambar_sampul||newsPreviewPhoto} alt={i.judul||i.nama}/><div className="news-card-content"><small>{date(i.tanggal_terbit)}</small><h3>{i.judul||i.nama}</h3><p>{i.ringkasan}</p><b>Baca selengkapnya →</b></div></Link>:<Link className="card" key={i.id} to={'/'+kind+'/'+i.slug}>{(i.gambar||i.gambar_sampul)&&<img src={i.gambar||i.gambar_sampul} alt=" " />}<small>Program madrasah</small><h3>{i.nama||i.judul}</h3><p>{i.ringkasan}</p><b>Baca selengkapnya →</b></Link>)}</div>:<p className="empty">Belum ada {kind} yang tersedia.</p>}
function Events({past=false,limit}:{past?:boolean,limit?:number}){return <Data<Item[]> path={'agenda/?waktu='+(past?'selesai':'akan-datang')}>{rows=>rows.length?rows.slice(0,limit).map(i=><article className="card" key={i.id}><small>{date(i.waktu_mulai)} · {new Date(i.waktu_mulai).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit'})} WIB</small><h3>{i.nama}</h3><p>{i.tempat}</p><p>{i.keterangan}</p></article>):<p className="empty">Belum ada agenda {past?'terlaksana':'mendatang'} yang tercatat.</p>}</Data>}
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
  const revealSection = useHomeReveal()
  return <div className="home-page">
    <div className="hero">
      <div className="heroin">
        <div className="home-hero-copy">
          <span className="eyebrow"><i/> Pendidikan Muhammadiyah</span>
          <h1 className="home-hero-title">
            <span>Madrasah Ibtidaiyah</span>
            <em>Muhammadiyah</em>
            <span>Gonilan</span>
          </h1>
          <p className="home-tagline">Semakin Islami Cerdas &amp; Berkemajuan</p>
          <div className="home-hero-actions">
            <Link className="button" to="/profil">Kenali madrasah <span>→</span></Link>
            <Link className="button home-secondary-button" to="/layanan">Lihat program <span>→</span></Link>
          </div>
        </div>
        <figure><Data<Item> path="profil/">{p=><img src={p.gambar_utama||'/ilustrasi-madrasah.webp'} alt={p.gambar_utama?'Madrasah':'Ilustrasi lingkungan madrasah'}/>}</Data><figcaption>Gonilan, Kartasura <span>Jawa Tengah</span></figcaption></figure>
      </div>
    </div>
    <div className="wrap">
      <Data<Item> path="profil/">{p=><div className="stats">{[1,2,3].map(i=>{
        const value = p['angka_'+i+'_nilai'] || '—'
        return <div className="home-stat" key={i}><strong><AnimatedStat value={value}/></strong><span>{p['angka_'+i+'_label']}{!p['angka_'+i+'_nilai']&&' · belum tersedia'}</span></div>
      })}</div>}</Data>
      <section className="home-section home-scroll-section" ref={revealSection}><Heading label="Pembelajaran" title="Program madrasah" to="/layanan"/><Data<Item[]> path="layanan/">{r=><Cards items={r.slice(0,3)} kind="layanan"/>}</Data></section>
      <section className="home-section home-scroll-section" ref={revealSection}><Heading title="Berita terbaru" to="/berita"/><Data<News> path="berita/">{r=><Cards items={r.results.slice(0,3)} kind="berita"/>}</Data></section>
      <section className="home-section home-scroll-section" ref={revealSection}><Heading title="Agenda mendatang" to="/agenda"/><Events limit={3}/></section>
    </div>
  </div>
}

function useHomeReveal() {
  const observer = useRef<IntersectionObserver | null>(null)
  return useCallback((element: HTMLElement | null) => {
    if (!element) return
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.classList.add('home-scroll-shown')
      return
    }

    observer.current ??= new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const item = entry.target as HTMLElement
        if (entry.isIntersecting) {
          item.classList.remove('home-scroll-pending')
          item.classList.add('home-scroll-shown')
          observer.current?.unobserve(item)
        }
      })
    }, { rootMargin: '0px 0px -10%' })

    element.classList.add('home-scroll-pending')
    observer.current.observe(element)
  }, [])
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
  const about = profile.tentang?.replace(/\s*\(NPSN\s+\d+\s*\/\s*NSM\s+\d+\)/i, '') || ''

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
      <h1>{profile.nama || profile.nama_singkat}</h1>
      {profile.tagline && <p>{profile.tagline}</p>}
    </div>
    <figure ref={reveal}>
      <img src={profile.gambar_utama || '/profil/guru-akhirussanah.jpg'} fetchPriority="high"
        alt={profile.gambar_utama ? profile.nama : 'Para guru MIM Gonilan di Auditorium Mohamad Djazman'}/>
      {!profile.gambar_utama && <figcaption>Guru MIM Gonilan saat Akhirussanah</figcaption>}
    </figure>
    <div className="profile-about">
      {profileLines(about).map((line, i) => <p ref={reveal} key={i}>{line}</p>)}
      {(about.match(/1\s+Agustus\s+1965/i) || profile.angka_2_nilai) &&
        <div className="profile-facts" ref={reveal}>
          {about.match(/1\s+Agustus\s+1965/i) && <div className="profile-founded">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <rect x="7" y="10" width="34" height="31" rx="5" fill="none" stroke="currentColor" strokeWidth="2.5"/>
              <path d="M7 18h34M15 6v8m18-8v8M16 27h7m-7 7h16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            <span>Berdiri <strong>1 Agustus 1965</strong></span>
          </div>}
          {profile.angka_2_nilai && <div className="profile-accreditation">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="21" r="15" fill="none" stroke="currentColor" strokeWidth="2.5"/>
              <path d="m24 11 3 6 7 1-5 5 1.2 7-6.2-3-6.2 3 1.2-7-5-5 7-1Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
              <path d="m15 33-3 9 8-4 4 7 3-9m6-3 3 9-8-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round"/>
            </svg>
            <span>Akreditasi <strong>{profile.angka_2_nilai}</strong></span>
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
      <Data<Item> path="profil/">{p => <>
        <ProfileIntro profile={p}/>
        <ProfileTimeline text={p.sejarah}/>
        <div className="profile-vision-mission">
          <section id="profil-visi" className="profile-vision" ref={reveal}>
            <ProfileSectionHeading eyebrow="Arah pendidikan" title="Visi Madrasah"/>
            <blockquote>{p.visi}</blockquote>
          </section>
          <section id="profil-misi" className="profile-content-section profile-mission" ref={reveal}>
            <ProfileSectionHeading eyebrow="Prinsip pendidikan" title="Misi Madrasah"/>
            <ProfilePoints text={p.misi}/>
          </section>
        </div>
        <section id="profil-tujuan" className="profile-content-section" ref={reveal}>
          <ProfileSectionHeading eyebrow="Hasil yang diharapkan" title="Tujuan Pendidikan"/>
          <ProfilePoints text={p.tujuan}/>
        </section>
      </>}</Data>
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
  const orgNodeIntervalMs = 480
  const orgLineDurationMs = 420
  return <Data<OrgMember[]> path="pengurus/">{items => {
    let nodeOrder = 0
    const nextNodeDelay = () => nodeOrder++ * orgNodeIntervalMs
    const nextLineDelay = () => Math.max(0, nodeOrder * orgNodeIntervalMs - orgLineDurationMs)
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
            <h1>MI Muhammadiyah Gonilan Kartasura</h1>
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
                  <div className="org-row org-row--pairs" data-level={2}>
                    {membersAt(2).map((member, index) => <Fragment key={member.id}>
                      {index > 0 && <OrgConnector level={2} delay={nextLineDelay()} orientation="horizontal"/>}
                      {renderNode(member)}
                    </Fragment>)}
                  </div>
                </>}
                {membersAt(3).length > 0 && <>
                  <OrgConnector level={2} delay={nextLineDelay()}/>
                  <div className="org-row org-row--side" data-level={3}>
                    {membersAt(3).map((member, index) => renderNode(
                      member,
                      index === 0 ? 'org-node--main' : index === 1 ? 'org-node--aside' : '',
                    ))}
                    {membersAt(3).length > 1 && <OrgConnector level={3} delay={nextLineDelay()} orientation="horizontal" className="org-connector--dashed"/>}
                  </div>
                </>}
                {membersAt(4).length > 0 && <>
                  <OrgConnector level={3} delay={nextLineDelay()}/>
                  <div className="org-row org-row--pairs" data-level={4}>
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
                    style={{ gridTemplateColumns: `repeat(${membersAt(6).length}, minmax(0, 1fr))` }}>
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
                    style={{ gridTemplateColumns: `repeat(${membersAt(8).length}, minmax(0, 1fr))` }}>
                    {membersAt(8).map(member => <div className="org-branch-item" key={member.id}>
                      <OrgConnector level={8} delay={nextLineDelay()}/>
                      {renderNode(member)}
                    </div>)}
                  </div>
                </>}
                {membersAt(9).length > 0 && <>
                  <OrgConnector level={8} delay={nextLineDelay()}/>
                  <div className="org-row org-row--guard" data-level={9}>
                    {membersAt(9).map((member, index) => renderNode(member, index === 0 ? 'org-node--aside' : ''))}
                    {membersAt(9).length > 1 && <OrgConnector level={9} delay={nextLineDelay()} orientation="horizontal" className="org-connector--dashed"/>}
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
function Berita(){const [q,set]=useSearchParams();const search=q.get('q')||'';const page=Math.max(1,Number(q.get('page'))||1);return <><h1>Berita madrasah</h1><label>Cari berita<input type="search" value={search} placeholder="Masukkan kata kunci" onChange={e=>set({q:e.target.value,page:'1'},{replace:true})}/></label><Data<News> path={'berita/?page='+page+'&search='+encodeURIComponent(search)}>{r=><><Cards items={r.results} kind="berita"/><div className="pager">{r.previous&&<button onClick={()=>set({q:search,page:String(page-1)})}>← Sebelumnya</button>} Halaman {page} {r.next&&<button onClick={()=>set({q:search,page:String(page+1)})}>Berikutnya →</button>}</div></>}</Data></>}
function Detail({kind}:{kind:string}){const {slug}=useParams();return <Data<Item> path={kind+'/'+slug+'/'}>{i=>{
  const photo=i.gambar||i.gambar_sampul||(kind==='berita'?newsPreviewPhoto:undefined)
  return <div className={`detail-layout ${kind==='berita'?'detail-layout--news':''}`}>
    <article className="article"><Meta name={i.judul||i.nama}/><Link to={'/'+kind}>← Semua {kind}</Link><h1>{i.judul||i.nama}</h1>{i.tanggal_terbit&&<p className="article-published"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><strong>Dipublikasikan :</strong> {date(i.tanggal_terbit)}</p>}<div className="article-photo">{photo&&<img src={photo} alt={i.judul||i.nama}/>}</div><p>{i.isi||i.deskripsi}</p></article>
    {kind==='berita'&&<aside className="recent-news"><h2>Berita lainnya</h2><Data<News> path="berita/">{r=><div className="recent-news-list">{r.results.filter(x=>x.slug!==slug).slice(0,4).map(x=><Link key={x.id} to={`/berita/${x.slug}`}><img src={x.gambar||x.gambar_sampul||newsPreviewPhoto} alt={x.judul}/><div><small>{date(x.tanggal_terbit)}</small><h3>{x.judul}</h3></div></Link>)}</div>}</Data></aside>}
  </div>
}}</Data>}
function Layout(){const path=useLocation().pathname;const title=path==='/masuk'?'Masuk pengurus':path==='/kelola'?'Pesan masuk':menu.find(([p])=>p===path)?.[1]||'Halaman madrasah';return <><Meta name={title}/><Header/><main className={path==='/'?'':'wrap inner'}><Routes><Route path="/" element={<Home/>}/><Route path="/profil" element={<Profile/>}/><Route path="/pengurus" element={<Pengurus/>}/><Route path="/layanan" element={<><h1>Program madrasah</h1><Data<Item[]> path="layanan/">{r=><Cards items={r} kind="layanan"/>}</Data></>}/><Route path="/berita" element={<Berita/>}/>{['berita','layanan'].map(k=><Route key={k} path={'/'+k+'/:slug'} element={<Detail kind={k}/>}/>)}<Route path="/agenda" element={<><h1>Agenda madrasah</h1><Heading title="Akan datang"/><Events/><Heading title="Sudah terlaksana"/><Events past/></>}/><Route path="/kontak" element={<Contact/>}/><Route path="/masuk" element={<MasukPengurus/>}/><Route path="/kelola" element={<PesanMasuk/>}/><Route path="*" element={<Missing/>}/></Routes></main><Footer/></>}
export default function App(){return <BrowserRouter><Layout/></BrowserRouter>}
