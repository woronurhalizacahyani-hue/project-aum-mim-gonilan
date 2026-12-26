import { useEffect, useRef } from 'react'
import './RunningText.css'

const registrationUrl =
  'https://docs.google.com/forms/d/e/1FAIpQLScYrLAME8-cTYdA5yIFcVUCXh22hL_TOBS53xK64KBCmmzZrA/viewform'
const whatsappUrl = 'https://wa.me/6281239183091'

function Announcement({ onBrochure }: { onBrochure: () => void }) {
  return (
    <span>
      Seleksi Penerimaan Murid Baru (SPMB) MI Muhammadiyah Gonilan Tahun Ajaran 2027/2028 telah dibuka!{' '}
      <a href="#spmb-brosur" onClick={event => { event.preventDefault(); onBrochure() }}>Lihat Brosur</a>
      {' untuk informasi lengkap, '}
      <a href={registrationUrl} target="_blank" rel="noreferrer">Daftar Sekarang</a>
      {' atau '}
      <a href={whatsappUrl} target="_blank" rel="noreferrer">Hubungi Kami</a>
      {' melalui WhatsApp.'}
    </span>
  )
}

export default function RunningText() {
  const groupRef=useRef<HTMLSpanElement>(null)
  const trackRef=useRef<HTMLDivElement>(null)

  useEffect(()=>{
    const group=groupRef.current
    const track=trackRef.current
    if(!group || !track) return
    const update=()=>{
      track.style.animationDuration=`${Math.max(30, group.offsetWidth / 50)}s`
    }
    update()
    const observer=new ResizeObserver(update)
    observer.observe(group)
    const marquee=track.closest<HTMLElement>('.running-text-marquee')
    const resume=()=>{track.style.animationPlayState=marquee?.matches(':hover')?'paused':'running'}
    const pause=()=>{track.style.animationPlayState='paused'}
    const mouseEnter=()=>pause()
    const mouseLeave=()=>resume()
    const visibilityChange=()=>{
      if(document.visibilityState==='visible') resume()
    }
    const links=track.querySelectorAll<HTMLAnchorElement>('a')
    links.forEach(link=>{
      link.addEventListener('focus',pause)
      link.addEventListener('blur',resume)
    })
    marquee?.addEventListener('mouseenter',mouseEnter)
    marquee?.addEventListener('mouseleave',mouseLeave)
    window.addEventListener('focus',resume)
    document.addEventListener('visibilitychange',visibilityChange)
    return ()=>{
      observer.disconnect()
      links.forEach(link=>{
        link.removeEventListener('focus',pause)
        link.removeEventListener('blur',resume)
      })
      marquee?.removeEventListener('mouseenter',mouseEnter)
      marquee?.removeEventListener('mouseleave',mouseLeave)
      window.removeEventListener('focus',resume)
      document.removeEventListener('visibilitychange',visibilityChange)
    }
  },[])

  const openBrochure=()=>window.dispatchEvent(new Event('open-spmb-popup'))

  return (
    <aside className="running-text" aria-label="Informasi penting SPMB">
      <strong className="running-text-label">INFO PENTING</strong>
      <div className="running-text-marquee">
        <div className="running-text-track" ref={trackRef}>
          <span className="running-text-group" ref={groupRef}><Announcement onBrochure={openBrochure}/></span>
          <span className="running-text-group" aria-hidden="true"><Announcement onBrochure={openBrochure}/></span>
        </div>
      </div>
    </aside>
  )
}
