import { useCallback, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { Data, Meta, Missing } from './api'
import type {Item,News} from './api'
import { Contact, Dashboard, Login } from './Forms'
const menu=[['/','Beranda'],['/profil','Profil'],['/layanan','Program'],['/berita','Berita'],['/agenda','Agenda'],['/kontak','Kontak']]
const logo='/muhammadiyah.svg'
const date=(s:string)=>new Date(s.length===10?s+'T12:00:00':s).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Jakarta'})
function Brand(){return <Link className="brand footer-brand" to="/"><span className="footer-logos"><img className="footer-mim-logo" src="/logo-mim-gonilan-vertical-transparent.png" alt="Logo MIM Gonilan"/><img className="footer-muhammadiyah-logo" src={logo} alt="Logo Muhammadiyah"/></span></Link>}
function Header(){const [open,set]=useState(false);return <header><div className="bar"><Link to="/" className="school-brand" aria-label="MIM Gonilan — Beranda"><img src="/logo-mim-gonilan.webp" alt="MIM Gonilan, Kartasura–Sukoharjo"/></Link><button className="toggle" aria-expanded={open} onClick={()=>set(!open)}>Menu ☰</button><nav className={open?'open':''}>{menu.map(([p,n])=><NavLink key={p} to={p} end onClick={()=>set(false)}>{n}</NavLink>)}<Link className="login" to="/masuk" onClick={()=>set(false)}>Masuk ↗</Link></nav></div></header>}
function Footer(){return <footer><div className="foot"><div className="footer-about"><Brand/><p>Madrasah Ibtidaiyah Muhammadiyah Gonilan</p></div><div className="footer-social"><strong>Ikuti Kami</strong><div className="social-list"><a href="https://www.facebook.com/p/MI-Muhammadiyah-Gonilan-100004624758142/?locale=id_ID" target="_blank" rel="noreferrer" aria-label="Facebook MI Muhammadiyah Gonilan"><img src="/facebook.svg" alt="Facebook"/></a><a href="https://www.instagram.com/mim_gokar65/" target="_blank" rel="noreferrer" aria-label="Instagram mim_gokar65"><img src="/instagram.svg" alt="Instagram"/></a><a href="https://www.tiktok.com/@mim_gokar65" target="_blank" rel="noreferrer" aria-label="TikTok mim_gokar65"><img src="/tiktok.svg" alt="TikTok"/></a><a href="https://www.youtube.com/@mim_gokar" target="_blank" rel="noreferrer" aria-label="YouTube MIM Gokar"><img src="/youtube.svg" alt="YouTube"/></a></div></div><div className="footer-contact"><strong>Kontak Kami</strong><a className="contact-link" href="tel:+6227730749">Telepon: (0271) 730749</a><a className="contact-link" href="mailto:mimgonilankartasura@yahoo.co.id">Email: mimgonilankartasura@yahoo.co.id</a><a className="contact-link" href="https://www.google.com/maps/place//data=!4m2!3m1!19sChIJz7L5LmcUei4RB_XICpzS5II" target="_blank" rel="noreferrer">Alamat: Tuwak RT 01/RW 02, Desa Gonilan, Kartasura, Sukoharjo</a></div><div className="footer-hours"><strong>Jam Operasional</strong><p>Senin–Kamis<br/><b>07.00–14.30 WIB</b></p><p>Jumat &amp; Sabtu<br/><b>07.00–10.00 WIB</b></p></div></div><small>Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi MIM Gonilan. <a href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg">Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.</a></small></footer>}
function Heading({label,title,to}:{label?:string,title:string,to?:string}){return <div className="heading"><div>{label&&<span className="eyebrow">{label}</span>}<h2>{title}</h2></div>{to&&<Link to={to}>Lihat semua →</Link>}</div>}
function Cards({items,kind}:{items:Item[],kind:string}){return items.length?<div className="cards">{items.map(i=><Link className="card" key={i.id} to={'/'+kind+'/'+i.slug}>{(i.gambar||i.gambar_sampul)&&<img src={i.gambar||i.gambar_sampul} alt=""/>}<small>{kind==='berita'?date(i.tanggal_terbit):'Program madrasah'}</small><h3>{i.nama||i.judul}</h3><p>{i.ringkasan}</p><b>Baca selengkapnya →</b></Link>)}</div>:<p className="empty">Belum ada {kind} yang tersedia.</p>}
function Events({past=false,limit}:{past?:boolean,limit?:number}){return <Data<Item[]> path={'agenda/?waktu='+(past?'selesai':'akan-datang')}>{rows=>rows.length?rows.slice(0,limit).map(i=><article className="card" key={i.id}><small>{date(i.waktu_mulai)} · {new Date(i.waktu_mulai).toLocaleTimeString('id-ID',{timeZone:'Asia/Jakarta',hour:'2-digit',minute:'2-digit'})} WIB</small><h3>{i.nama}</h3><p>{i.tempat}</p><p>{i.keterangan}</p></article>):<p className="empty">Belum ada agenda {past?'terlaksana':'mendatang'} yang tercatat.</p>}</Data>}
function Home(){return <><div className="hero"><div className="heroin"><div><span className="eyebrow"><i/> Pendidikan Muhammadiyah</span><h1>Madrasah Ibtidaiyah<br/><em>Muhammadiyah</em><br/>Gonilan.</h1><p>Mengenal pendidikan, kegiatan, dan kehidupan madrasah di Gonilan, Kartasura.</p><Link className="button" to="/profil">Kenali madrasah <span>→</span></Link> <Link className="second" to="/layanan">Lihat program</Link></div><figure><Data<Item> path="profil/">{p=><img src={p.gambar_utama||'/ilustrasi-madrasah.webp'} alt={p.gambar_utama?'Madrasah':'Ilustrasi lingkungan madrasah'}/>}</Data><figcaption>Gonilan, Kartasura <span>Jawa Tengah</span></figcaption></figure></div></div><div className="wrap"><Data<Item> path="profil/">{p=><div className="stats">{[1,2,3].map(i=><div key={i}><strong>{p['angka_'+i+'_nilai']||'—'}</strong><span>{p['angka_'+i+'_label']}{!p['angka_'+i+'_nilai']&&' · belum tersedia'}</span></div>)}</div>}</Data><section><Heading label="Pembelajaran" title="Program madrasah" to="/layanan"/><Data<Item[]> path="layanan/">{r=><Cards items={r.slice(0,3)} kind="layanan"/>}</Data></section><section><Heading title="Berita terbaru" to="/berita"/><Data<News> path="berita/">{r=><Cards items={r.results.slice(0,3)} kind="berita"/>}</Data></section><section><Heading title="Agenda mendatang" to="/agenda"/><Events limit={3}/></section></div></>}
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
  const codes = profile.tentang?.match(/\s*\(NPSN\s+(\d+)\s*\/\s*NSM\s+(\d+)\)/i)
  const about = codes ? profile.tentang.replace(codes[0], '') : profile.tentang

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
      {codes && <dl className="profile-codes" ref={reveal}>
        <div><dt>NPSN</dt><dd>{codes[1]}</dd></div>
        <div><dt>NSM</dt><dd>{codes[2]}</dd></div>
      </dl>}
    </div>
  </section>
}

function ProfileSummary({ title, icon }: { title: string, icon: string }) {
  return <summary>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon}/></svg>
    <h2>{title}</h2>
    <span aria-hidden="true"/>
  </summary>
}

function ProfileSectionHeading({ number, eyebrow, title }: { number: string, eyebrow: string, title: string }) {
  const reveal = useProfileReveal()
  return <div className="profile-section-heading" ref={reveal}>
    <span className="profile-section-index" aria-hidden="true">{number}</span>
    <div><p>{eyebrow}</p><h2>{title}</h2></div>
  </div>
}

function ProfileTimeline({ text }: { text: string }) {
  const reveal = useProfileReveal()
  const milestones = profileLines(text).map((description, index) => {
    const date = description.match(/\b(?:\d{1,2}\s+[A-Za-zÀ-ÿ]+\s+\d{4}|\d{4}-an)\b/i)
    return { date: date?.[0] || `Tahap ${String(index + 1).padStart(2, '0')}`, description }
  })

  return <section id="profil-sejarah" className="profile-history">
    <ProfileSectionHeading number="01" eyebrow="Perjalanan" title="Sejarah madrasah"/>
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
        <section id="profil-visi" className="profile-vision" ref={reveal}>
          <ProfileSectionHeading number="02" eyebrow="Arah pendidikan" title="Visi madrasah"/>
          <blockquote>{p.visi}</blockquote>
        </section>
        <section id="profil-misi" className="profile-content-section" ref={reveal}>
          <ProfileSectionHeading number="03" eyebrow="Prinsip pendidikan" title="Misi"/>
          <ProfilePoints text={p.misi}/>
        </section>
        <section id="profil-tujuan" className="profile-content-section" ref={reveal}>
          <ProfileSectionHeading number="04" eyebrow="Hasil yang diharapkan" title="Tujuan pendidikan"/>
          <ProfilePoints text={p.tujuan}/>
        </section>
      </>}</Data>
      <details id="profil-pengurus" className="profile-team-panel" ref={reveal}>
        <ProfileSummary title="Pengurus" icon="M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0ZM16 4a3.5 3.5 0 0 1 0 7m2 4a4 4 0 0 1 4 4v2"/>
        <div className="profile-team">
          <Data<Item[]> path="pengurus/">{rows => rows.length ?
            <ul>{rows.map(item => <li key={item.id} ref={reveal}>
              <div><strong>{item.nama}</strong><p>{item.jabatan}</p></div>
              <small>{item.periode || 'Periode belum tersedia'}</small>
            </li>)}</ul>
            : <p>Informasi pengurus belum tersedia.</p>}
          </Data>
          <Link to="/kontak">Hubungi madrasah →</Link>
        </div>
      </details>
    </div>
  </div>
}
function Berita(){const [q,set]=useSearchParams();const search=q.get('q')||'';const page=Math.max(1,Number(q.get('page'))||1);return <><h1>Berita madrasah</h1><label>Cari berita<input type="search" value={search} placeholder="Masukkan kata kunci" onChange={e=>set({q:e.target.value,page:'1'},{replace:true})}/></label><Data<News> path={'berita/?page='+page+'&search='+encodeURIComponent(search)}>{r=><><Cards items={r.results} kind="berita"/><div className="pager">{r.previous&&<button onClick={()=>set({q:search,page:String(page-1)})}>← Sebelumnya</button>} Halaman {page} {r.next&&<button onClick={()=>set({q:search,page:String(page+1)})}>Berikutnya →</button>}</div></>}</Data></>}
function Detail({kind}:{kind:string}){const {slug}=useParams();return <Data<Item> path={kind+'/'+slug+'/'}>{i=><div className="article"><Meta name={i.judul||i.nama}/><Link to={'/'+kind}>← Semua {kind}</Link><h1>{i.judul||i.nama}</h1>{i.tanggal_terbit&&<small>{date(i.tanggal_terbit)}</small>}{(i.gambar||i.gambar_sampul)&&<img src={i.gambar||i.gambar_sampul} alt=""/>}<p>{i.isi||i.deskripsi}</p>{kind==='berita'&&<><Heading title="Berita lainnya"/><Data<News> path="berita/">{r=><Cards items={r.results.filter(x=>x.id!==i.id).slice(0,3)} kind="berita"/>}</Data></>}</div>}</Data>}
function Layout(){const path=useLocation().pathname;const title=menu.find(([p])=>p===path)?.[1]||({masuk:'Masuk pengurus',kelola:'Dashboard pengurus'}[path.slice(1)])||'Halaman madrasah';return <><Meta name={title}/><Header/><main className={path==='/'?'':'wrap inner'}><Routes><Route path="/" element={<Home/>}/><Route path="/profil" element={<Profile/>}/><Route path="/layanan" element={<><h1>Program madrasah</h1><Data<Item[]> path="layanan/">{r=><Cards items={r} kind="layanan"/>}</Data></>}/><Route path="/berita" element={<Berita/>}/>{['berita','layanan'].map(k=><Route key={k} path={'/'+k+'/:slug'} element={<Detail kind={k}/>}/>)}<Route path="/agenda" element={<><h1>Agenda madrasah</h1><Heading title="Akan datang"/><Events/><Heading title="Sudah terlaksana"/><Events past/></>}/><Route path="/kontak" element={<Contact/>}/><Route path="/masuk" element={<Login/>}/><Route path="/kelola" element={<Dashboard/>}/><Route path="*" element={<Missing/>}/></Routes></main><Footer/></>}
export default function App(){return <BrowserRouter><Layout/></BrowserRouter>}
