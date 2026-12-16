import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export type Item = Record<string,string>
export type News = { results:Item[], next:string|null, previous:string|null, count:number }
import { api } from "./client"
export function Missing(){return <section><h1>Halaman tidak ditemukan</h1><Link to="/">Kembali ke beranda →</Link></section>}
export function Data<T>({path,children}:{path:string,children:(data:T)=>ReactNode}) {
  const [result,set]=useState<{path:string,data?:T,error?:number}>()
  const [retry,refresh]=useState(0)
  useEffect(()=>{let active=true;api(path).then(data=>active&&set({path,data})).catch(e=>active&&set({path,error:e.status||500}));return()=>{active=false}},[path,retry])
  if(result?.path!==path)return <p role="status">Memuat informasi…</p>
  if(result.error===404)return <Missing/>
  if(result.error)return <p role="alert">Informasi gagal dimuat. <button onClick={()=>{set(undefined);refresh(retry+1)}}>Coba lagi</button></p>
  return <>{children(result.data!)}</>
}
export function Meta({name}:{name:string}){
  useEffect(()=>{document.title=name+' | MIM Gonilan';document.querySelector('meta[name="description"]')?.setAttribute('content',name+' — informasi MI Muhammadiyah Gonilan, Kartasura.')},[name])
  return null
}
