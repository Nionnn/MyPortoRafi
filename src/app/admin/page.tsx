"use client";
import {useEffect,useState,type FormEvent} from "react";
import {ArrowUpRight,ArrowUp,ArrowDown,PenLine,Trash2,Plus,Mail,LogOut,RotateCw} from "lucide-react";
import type {Content} from "@/data/content";
import type {Message} from "@/lib/store";
import Link from "next/link";
import Wordmark from "@/components/wordmark";
import {Editor,names,type Kind} from "./editor";

const sections={...names,inbox:"Kotak masuk",gmail:"Gmail"};
type Section=keyof typeof sections;
type State={content:Content;revision:number;inbox:Message[];mail:{connected:boolean;email:string}};
async function request(action?:string,args:object={}){
 const res=await fetch("/api/admin",action?{method:"POST",headers:{"Content-Type":"application/json","X-Portfolio":"1"},body:JSON.stringify({action,...args})}:{cache:"no-store"});
 const data=await res.json();
 if(!res.ok)throw Error(data.error||"Permintaan gagal.");
 return data;
}
function message(err:unknown){
 return err instanceof Error&&!(err instanceof TypeError)?err.message:"Server tidak dapat dihubungi.";
}
export default function Admin(){
 const [state,setState]=useState<State|null>(null);
 const [busy,setBusy]=useState(true);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [tab,setTab]=useState<Section>("projects");
 const [index,setIndex]=useState<number|null>(null);
 useEffect(()=>{
  let cancelled=false;
  async function start(){
   const key=new URLSearchParams(location.hash.slice(1)).get("masuk");
   if(key){history.replaceState(null,"","/admin");await request("login",{password:key});}
   const data=await request();if(!cancelled)setState(data);
  }
  start().catch(err=>{if(!cancelled&&message(err)!=="Silakan masuk.")setError(message(err));}).finally(()=>{if(!cancelled)setBusy(false);});
  return ()=>{cancelled=true;};
 },[]);
 function goTo(next:Section,edit:number|null=null){
   setError("");setNotice("");setIndex(edit);setTab(next);window.scrollTo(0,0);
 }
 async function act(action:string,args:object={},success=""){
   if(busy)return;
   setBusy(true);setError("");setNotice("");
   try{
    const data=await request(action,args);
    if(action==="logout"){setState(null);goTo("projects");return;}
    setState(action==="login"?await request():data);
    if(action==="publish"){
      setIndex(null);window.scrollTo(0,0);
      if("BroadcastChannel" in window){const channel=new BroadcastChannel("rafi-site");channel.postMessage("published");channel.close();}
    }
    setNotice(success);
   }catch(err){setError(message(err));}
   finally{setBusy(false);}
 }
 function publish(content:Content){
   act("publish",{content,revision:state?.revision},"Perubahan sudah terbit di portofolio.");
 }
 function modify(kind:Exclude<Kind,"about">,i:number,delta:number){
   if(!state)return;
   const next=structuredClone(state.content),list=next[kind];
   if(!delta){
     if(!confirm("Hapus “"+list[i].title+"” dari portofolio?"))return;
     list.splice(i,1);
   }else [list[i],list[i+delta]]=[list[i+delta],list[i]];
   publish(next);
 }
 function submit(e:FormEvent<HTMLFormElement>,action:string){
   e.preventDefault();const args=Object.fromEntries(new FormData(e.currentTarget));
   if(action==="connect")e.currentTarget.querySelector<HTMLInputElement>("[name=password]")!.value="";
   act(action,args,action==="connect"?"Gmail sudah terhubung. Pesan baru akan diteruskan otomatis.":"");
 }
 const alerts=<div aria-live="polite">{error&&<p role="alert" className="alert error">{error}</p>}{notice&&<p className="alert success">{notice}</p>}</div>;
 if(!state)return <main className="panel login"><form className="login-card" onSubmit={e=>submit(e,"login")}>
   <Link className="logo" href="/" prefetch={false}><Wordmark /></Link><h1>Kelola portofolio</h1>
   {busy?<p>Memeriksa sesi…</p>:<>
    <label>Kata sandi admin<input name="password" type="password" required autoComplete="current-password"/></label>
    <button className="primary">Masuk <ArrowUpRight size={18}/></button>
    {alerts}
    <small>Di Mac, klik dua kali <b>Buka Portofolio.command</b> untuk masuk otomatis.</small>
   </>}
 </form></main>;
 const {mail,inbox,content}=state;
 const inEdit=tab==="about"||index!==null;
 const listTab=tab==="projects"||tab==="experiences"||tab==="certificates"?tab:null;
 const items=listTab?content[listTab]:[];
 return <main className="panel">
  <header className="admin-bar">
   <Link className="logo" href="/" prefetch={false}><Wordmark /></Link>
   <span>Ruang admin</span>
   <a className="preview-link" href="/" target="_blank" rel="noopener">Lihat situs <ArrowUpRight size={17}/></a>
   <button className="tool" title="Keluar" disabled={busy} onClick={()=>act("logout")}><LogOut size={17}/></button>
  </header>
  <div className="workspace">
   <aside>
    <nav aria-label="Pengelolaan">{(Object.keys(sections) as Section[]).map(k=><button key={k} disabled={busy} aria-pressed={tab===k} onClick={()=>goTo(k)}>
      {sections[k]}{k==="inbox"&&inbox.length>0&&<b>{inbox.length}</b>}{k==="gmail"&&<i className={mail.connected?"on":""}/>}
    </button>)}</nav>
    <button className="mail-status" onClick={()=>goTo("gmail")}><Mail size={19}/>{mail.connected?"Gmail aktif":"Hubungkan Gmail"}</button>
   </aside>
   <section className="manage">
    {!inEdit&&<div className="panel-head"><h1>{sections[tab]}</h1>
     {listTab&&<button className="primary" disabled={busy} onClick={()=>goTo(tab,-1)}><Plus size={18}/> Tambah</button>}
     {tab==="inbox"&&<button className="quiet" onClick={()=>act("")} disabled={busy}><RotateCw size={16}/> Muat ulang</button>}
    </div>}
    {alerts}
    {inEdit&&<Editor key={tab+"-"+index+"-"+state.revision} kind={tab as Kind} data={content} index={index??0} busy={busy} cancel={()=>goTo(tab==="about"?"projects":tab)} publish={publish}/>}
    {!inEdit&&listTab&&<>
     <p className="hint">{tab==="projects"?"NugasSpot tampil sebagai proyek unggulan. Proyek bergambar lainnya tampil sebelum ringkasan teks.":tab==="certificates"?"Tiga teratas tampil di beranda. Seluruh sertifikat bisa dilihat lewat tombol Lihat semua.":"Atur urutan dengan panah. Kategori muncul otomatis di situs."}</p>
     {items.map((item,i)=><div className="line" key={item.id}>
       <button className="line-name" disabled={busy} onClick={()=>goTo(tab,i)}>
         <span>{"year" in item?item.field+" · "+item.year:"role" in item?item.period+" · "+item.role:item.date+" · "+item.issuer}</span>
         <strong>{item.title}</strong>
       </button>
       <div className="tools">
         <button className="tool" disabled={busy||!i} title="Naikkan" onClick={()=>modify(listTab,i,-1)}><ArrowUp size={16}/></button>
         <button className="tool" disabled={busy||i===items.length-1} title="Turunkan" onClick={()=>modify(listTab,i,1)}><ArrowDown size={16}/></button>
         <button className="tool" disabled={busy} title="Edit" onClick={()=>goTo(tab,i)}><PenLine size={16}/></button>
         <button className="tool danger" disabled={busy} title="Hapus" onClick={()=>modify(listTab,i,0)}><Trash2 size={16}/></button>
       </div>
     </div>)}
     {!items.length&&<p>Belum ada entri. Gunakan tombol Tambah untuk memulai.</p>}
    </>}
    {tab==="gmail"&&<div className="mail-block">
     {mail.connected?<><h2 className="success">Gmail aktif</h2><p>Pesan baru diteruskan ke <strong>{mail.email}</strong>. Tekan Balas di Gmail untuk menjawab pengunjung.</p>
      <button className="quiet" disabled={busy} onClick={()=>confirm("Putuskan Gmail? Pesan berikutnya hanya tersimpan di situs.")&&act("disconnect")}>Putuskan koneksi</button></>:<>
      <p>Setiap pesan masuk tersimpan di admin. Hubungkan Gmail sekali agar salinannya juga masuk ke email Anda.</p>
      <ol>
       <li>Aktifkan <a href="https://myaccount.google.com/signinoptions/two-step-verification" target="_blank" rel="noopener noreferrer">verifikasi dua langkah</a> di akun Google.</li>
       <li>Buat <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer">sandi aplikasi Google</a> bernama Portofolio Rafi.</li>
       <li>Tempel 16 karakter itu di bawah. Simpan sandi akun utama Anda sendiri.</li>
      </ol>
      <form onSubmit={e=>submit(e,"connect")}>
       <label>Alamat Gmail penerima<input name="email" type="email" required defaultValue={mail.email} autoComplete="off" placeholder="nama@gmail.com"/></label>
       <label>Sandi aplikasi Google<input name="password" type="password" autoComplete="new-password" required minLength={16} maxLength={24} placeholder="xxxx xxxx xxxx xxxx"/></label>
       <small>Sandi aplikasi disimpan terenkripsi di server portofolio. Anda dapat mencabut akses dari akun Google kapan saja.</small>
       <button className="primary" disabled={busy}>{busy?"Memeriksa koneksi…":"Hubungkan Gmail"}</button>
      </form></>}
     <button className="quiet" onClick={()=>goTo("inbox")}>Lihat kotak masuk</button>
    </div>}
    {tab==="inbox"&&<>
      {!mail.connected&&<button className="quiet" onClick={()=>goTo("gmail")}>Hubungkan Gmail untuk meneruskan pesan <ArrowUpRight size={16}/></button>}
      {!inbox.length&&<div className="empty"><Mail size={35}/><h2>Belum ada pesan</h2><p>Pesan dari formulir kontak akan muncul di sini.</p></div>}
      {inbox.map(m=><article className="letter" key={m.id}>
       <small>{new Date(m.created).toLocaleString("id-ID")} · {m.status==="sent"?"Diteruskan ke Gmail":m.status==="sending"?"Sedang diproses":"Tersimpan di situs"}</small>
       <h2>{m.name}</h2><a href={"mailto:"+m.email}>{m.email}</a><p>{m.message}</p>
       <div className="tools">
        <a className="quiet" href={"mailto:"+m.email}>Balas</a>
        {mail.connected&&m.status!=="sent"&&<button className="quiet" disabled={busy} onClick={()=>act("retry",{id:m.id},"Pesan berhasil diteruskan.")}>Teruskan ke Gmail</button>}
        <button className="tool danger" title="Hapus pesan" disabled={busy} onClick={()=>confirm("Hapus pesan ini dari situs?")&&act("removeMessage",{id:m.id})}><Trash2 size={17}/></button>
       </div>
      </article>)}
    </>}
   </section>
  </div>
 </main>;
}
