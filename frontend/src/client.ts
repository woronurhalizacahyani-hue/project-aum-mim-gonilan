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
