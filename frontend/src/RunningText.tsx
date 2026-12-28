import { useEffect, useRef } from 'react'
import './RunningText.css'

export type Spmb = {
  teks: string
  brosur: string[]
  tautan_daftar: string
  teks_tombol: string
  tautan_kontak: string
}

type Props = { info: Spmb, onBrochure: () => void }

function Announcement({ info, onBrochure, duplicate }: Props & { duplicate?: boolean }) {
  return (
    <span>
      {info.teks}
      {info.brosur.length > 0 && <> · <a tabIndex={duplicate ? -1 : undefined} href="#spmb-brosur" onClick={event => { event.preventDefault(); onBrochure() }}>Lihat Brosur</a></>}
      {info.tautan_daftar && <> · <a tabIndex={duplicate ? -1 : undefined} href={info.tautan_daftar} target="_blank" rel="noreferrer">{info.teks_tombol || "Selengkapnya"}</a></>}
      {info.tautan_kontak && <> · <a tabIndex={duplicate ? -1 : undefined} href={info.tautan_kontak} target="_blank" rel="noreferrer">Hubungi Kami</a> melalui WhatsApp</>}
    </span>
  )
}

export default function RunningText(props: Props) {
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

  return (
    <aside className="running-text" aria-label="Info Penting">
      <strong className="running-text-label">INFO PENTING</strong>
      <div className="running-text-marquee">
        <div className="running-text-track" ref={trackRef}>
          <span className="running-text-group" ref={groupRef}><Announcement {...props}/></span>
          <span className="running-text-group" aria-hidden="true"><Announcement {...props} duplicate/></span>
        </div>
      </div>
    </aside>
  )
}
