import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useData } from './client'
import { useProfile } from './profile'
import { Link } from 'react-router-dom'

export type Item = Record<string,string>
export type News = { results:Item[], next:string|null, previous:string|null, count:number }

export function Missing(){
  return <section>
    <Meta name="404 – Halaman tidak ditemukan" description="Halaman yang kamu cari tidak ditemukan. Kembali ke beranda MI Muhammadiyah Gonilan."/>
    <h1>Halaman tidak ditemukan</h1><Link to="/">Kembali ke beranda →</Link>
  </section>
}

export function LoadStatus({label,error,retry}:{label:string,error?:number,retry:()=>void}){
  return error
    ? <div className="load-status" role="alert">{label.charAt(0).toUpperCase()+label.slice(1)} gagal dimuat. <button type="button" onClick={retry}>Coba lagi</button></div>
    : <div className="load-status" role="status">Memuat {label}…</div>
}

export function Data<T>({path,children,detail=false}:{path:string,children:(data:T)=>ReactNode,detail?:boolean}) {
  const state=useData<T>(path)
  if(detail && state.error===404)return <Missing/>
  if(state.loading || state.error)return <>
    {detail && <Meta name={state.loading?'Memuat halaman':'Halaman gagal dimuat'}/>}
    <LoadStatus label="informasi" {...state}/>
  </>
  return <>{children(state.data!)}</>
}
export function ProfileData({children}:{children:(profile:Item)=>ReactNode}){
  const state=useProfile()
  return state.data ? <>{children(state.data)}</> : <LoadStatus label="profil madrasah" {...state}/>
}

export function Meta({name,description}:{name:string,description?:string}){
  const {data}=useProfile()
  const school=data?.nama || 'MI Muhammadiyah Gonilan'
  const brand=data?.nama_singkat || school
  useEffect(()=>{
    document.title=name+' | '+brand
    document.querySelector('meta[name="description"]')?.setAttribute('content',description || name+' — informasi '+school+'.')
  },[name,description,brand,school])
  return null
}
