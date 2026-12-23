import { useState } from 'react'
import type {FormEvent} from 'react'
import { Data } from './api'
import { api } from './client'
import type {Item} from './api'

type Errors = Record<string,string[]>
function Field({name,label,type='text',value='',errors={}}:{name:string,label:string,type?:string,value?:string,errors?:Errors}){
  return <label>{label}{type==='area'?<textarea name={name} defaultValue={value} rows={5}/>:<input name={name} type={type} defaultValue={value} accept={type==='file'?'image/*':undefined}/>}<small className="error">{errors[name]?.join(' ')}</small></label>
}
export function Contact(){
  const [errors,setErrors]=useState<Errors>({}),[status,setStatus]=useState(''),[busy,setBusy]=useState(false)
  async function send(e:FormEvent<HTMLFormElement>){
    e.preventDefault();const form=e.currentTarget;setErrors({});setBusy(true);setStatus('')
    try{await api('pesan/',{method:'POST',body:new FormData(form)});form.reset();setStatus('Pesan berhasil dikirim. Terima kasih!')}
    catch(err){const e=err as {fields?:Errors,status?:number};setErrors(e.fields||{});setStatus(e.status===400?'Periksa kembali isian di bawah.':e.status===429?'Batas pengiriman tercapai. Coba lagi nanti.':'Pengiriman gagal. Silakan coba lagi.')}
    finally{setBusy(false)}
  }
  return <><h1>Hubungi madrasah</h1><div className="columns"><Data<Item> path="profil/">{p=><article><h2>Kontak sekretariat</h2><p>{p.alamat}</p><p>{p.telepon}<br/>{p.email}</p><h3>Jam layanan</h3><p>{p.jam_layanan||'Belum tersedia'}</p></article>}</Data><form noValidate onSubmit={send}><h2>Kirim pesan</h2>{[['nama','Nama'],['email','Email','email'],['subjek','Subjek'],['pesan','Pesan','area']].map(([name,label,type])=><Field key={name} {...{name,label,type,errors}}/>)}<button disabled={busy}>Kirim pesan →</button><p role="status">{status}</p></form></div></>
}
