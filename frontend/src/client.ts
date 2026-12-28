import { useEffect, useState } from 'react'
type StartupListener = () => void

let startupResolved = false
let startupRequestCount = 0
let startupRequestPending = false
const startupListeners = new Set<StartupListener>()

export function subscribeStartupRequest(listener: StartupListener) {
  startupListeners.add(listener)
  return () => {
    startupListeners.delete(listener)
  }
}

export function getStartupRequestPending() {
  return startupRequestPending
}

function setStartupRequestPending(pending: boolean) {
  startupRequestPending = pending
  startupListeners.forEach(listener => listener())
}

export async function api(path:string, options:RequestInit={}) {
  const base = import.meta.env.VITE_API_URL
  if (!base) throw Error('VITE_API_URL belum diatur.')
  const headers = new Headers(options.headers)
  const isStartupRequest = !startupResolved
  if (isStartupRequest) {
    startupRequestCount += 1
    setStartupRequestPending(true)
  }
  let responseReceived = false
  try {
    const r = await fetch(base.replace(/\/$/,'')+'/'+path,{...options,headers})
    responseReceived = true
    if (!r.ok) {
      throw Object.assign(Error('Permintaan gagal'),{status:r.status, fields:await r.json().catch(()=>({}))})
    }
    return r.status===204 ? null : await r.json()
  } catch (error) {
    if ((error as {name?:string})?.name !== 'AbortError') responseReceived = true
    throw error
  } finally {
    if (isStartupRequest) {
      startupRequestCount = Math.max(0, startupRequestCount - 1)
      if (responseReceived) startupResolved = true
      setStartupRequestPending(!startupResolved && startupRequestCount > 0)
    }
  }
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
