export const token = () => sessionStorage.getItem('pengurus')
export async function api(path:string, options:RequestInit={}) {
  const base = import.meta.env.VITE_API_URL
  if (!base) throw Error('VITE_API_URL belum diatur.')
  const headers = new Headers(options.headers)
  if(path.startsWith('kelola/') && token()) headers.set('Authorization','Token '+token())
  const r = await fetch(base.replace(/\/$/,'')+'/'+path,{...options,headers})
  if (!r.ok) {
    if(path.startsWith('kelola/') && [401,403].includes(r.status)){
      sessionStorage.removeItem('pengurus')
      window.location.assign('/masuk')
    }
    throw Object.assign(Error('Permintaan gagal'),{status:r.status, fields:await r.json().catch(()=>({}))})
  }
  return r.status===204 ? null : r.json()
}
