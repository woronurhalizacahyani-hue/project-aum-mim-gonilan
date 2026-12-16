import { useState } from 'react'
import type {FormEvent} from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Data } from './api'
import { api, token } from './client'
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
export function Login(){const nav=useNavigate();const [msg,set]=useState('');return <form className="auth" onSubmit={async e=>{e.preventDefault();const data=new FormData(e.currentTarget);try{const r=await api('auth/token/',{method:'POST',body:data});sessionStorage.setItem('pengurus',r.token);nav('/kelola')}catch{set('Gagal masuk. Periksa akun pengurus dan koneksi server.')}}}><span className="eyebrow">Ruang pengurus</span><h1>Masuk</h1><Field name="username" label="Nama pengguna"/><Field name="password" label="Kata sandi" type="password"/><button>Masuk →</button><p role="alert">{msg}</p></form>}
export function Dashboard(){
  const [version,refresh]=useState(0),[edit,setEdit]=useState<Item|null>(null),[msg,setMsg]=useState('')
  const nav=useNavigate()
  if(!token())return <Navigate to="/masuk" replace/>
  async function change(path:string,method:string,body?:FormData){
    try{await api(path,{method,body});refresh(n=>n+1);setMsg('Perubahan tersimpan.');return true}
    catch(err){const fields=(err as {fields?:Errors}).fields;setMsg(fields?Object.entries(fields).map(([k,v])=>k+' — '+v).join(' '):'Perubahan gagal disimpan.');return false}
  }
  return <><div className="heading"><h1>Dashboard pengurus</h1><button onClick={()=>{sessionStorage.removeItem('pengurus');nav('/masuk')}}>Keluar</button></div><h2>Kelola berita</h2><button onClick={()=>setEdit({})}>Tambah berita</button><p role="status">{msg}</p>{edit&&<form key={edit.id||'baru'} onSubmit={async e=>{e.preventDefault();const body=new FormData(e.currentTarget);if(!(body.get('gambar_sampul') as File)?.size)body.delete('gambar_sampul');if(await change('kelola/berita/'+(edit.id?edit.id+'/':''),edit.id?'PATCH':'POST',body))setEdit(null)}}>{[['judul','Judul'],['ringkasan','Ringkasan','area'],['isi','Isi berita','area'],['tanggal_terbit','Tanggal terbit','date'],['gambar_sampul','Gambar sampul','file']].map(([name,label,type])=><Field key={name} {...{name,label,type}} value={type==='file'?'':edit[name]||''}/>)}<label>Status<select name="status" defaultValue={edit.status||'draf'}><option>draf</option><option>terbit</option></select></label><button>Simpan</button> <button type="button" onClick={()=>setEdit(null)}>Batal</button></form>}<Data<Item[]> key={'b'+version} path="kelola/berita/">{r=><div className="table"><table><thead><tr><th>Judul</th><th>Status</th><th>Tindakan</th></tr></thead><tbody>{r.map(i=><tr key={i.id}><td>{i.judul}</td><td>{i.status}</td><td><button onClick={()=>setEdit(i)}>Ubah</button> <button onClick={()=>{if(confirm('Hapus berita ini?'))void change('kelola/berita/'+i.id+'/','DELETE')}}>Hapus</button></td></tr>)}</tbody></table></div>}</Data><h2>Pesan masuk</h2><Data<Item[]> key={'p'+version} path="kelola/pesan/">{r=>r.length?r.map(i=><article className="card" key={i.id}><small>{i.sudah_dibaca?'Sudah dibaca':'Belum dibaca'}</small><h3>{i.subjek}</h3><p>{i.nama} · {i.email}</p><p>{i.pesan}</p>{!i.sudah_dibaca&&<button onClick={()=>{const body=new FormData();body.set('sudah_dibaca','true');void change('kelola/pesan/'+i.id+'/','PATCH',body)}}>Tandai sudah dibaca</button>}</article>):<p>Belum ada pesan masuk.</p>}</Data></>
}
