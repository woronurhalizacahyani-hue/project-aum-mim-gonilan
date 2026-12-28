import { useEffect, useState } from 'react'

export async function api(path:string, options:RequestInit={}) {
  const base = import.meta.env.VITE_API_URL
  if (!base) throw Error('VITE_API_URL belum diatur.')
  const headers = new Headers(options.headers)
  const r = await fetch(base.replace(/\/$/,'')+'/'+path,{...options,headers})
  if (!r.ok) {
    throw Object.assign(Error('Permintaan gagal'),{status:r.status, fields:await r.json().catch(()=>({}))})
  }
  return r.status===204 ? null : r.json()
}

export function useData<T>(path:string) {
  const [result,set]=useState<{path:string,data?:T,error?:number}>()
  const [attempt,refresh]=useState(0)
  useEffect(()=>{
    const controller=new AbortController()
    const {signal}=controller
    api(path,{signal})
      .then(data=>{if(!signal.aborted)set({path,data})})
      .catch(e=>{if(!signal.aborted)set({path,error:e.status||500})})
    return ()=>controller.abort()
  },[path,attempt])
  const current=result?.path===path ? result : undefined
  function retry(){
    set(undefined)
    refresh(n=>n+1)
  }
  return {data:current?.data,error:current?.error,loading:!current,retry}
}
