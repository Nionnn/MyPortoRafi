import { useState, type FormEvent } from "react";
import Image from "next/image";
import {ArrowUp,Trash2,Upload,Check} from "lucide-react";
import {experienceLabels,type Project,type ExperienceType,type GalleryItem} from "@/data/portfolio";
import type {Content} from "@/data/content";
import {addFile} from "./upload";

export const names={projects:"Proyek",experiences:"Pengalaman",certificates:"Sertifikat",about:"Tentang saya"};
export type Kind=keyof typeof names;
export function Editor({kind,data,index,busy,cancel,publish}:{kind:Kind;data:Content;index:number;busy:boolean;cancel:()=>void;publish:(d:Content)=>void}){
 const p=data.projects[index],ex=data.experiences[index],c=data.certificates[index],a=data.about;
 const [gallery,setGallery]=useState<GalleryItem[]>(kind==="projects"?p?.gallery||[]:[]);
 const [picture,setPicture]=useState({image:kind==="about"?a.image:c?.image||"",original:c?.original||""});
 const [uploading,setUploading]=useState(false),[error,setError]=useState("");
 const cur=kind==="about"?undefined:data[kind][index];
 async function files(list:File[]){
  if(!list.length)return;
  setError("");setUploading(true);
  try{
   if(kind==="projects"){
     if(list.length+gallery.length>25)throw Error("Maksimal 25 gambar per proyek.");
     for(const f of list){
       const img=await addFile(f,false);
       setGallery(old=>[...old,{...img,title:f.name.replace(/\.[^.]+$/,"").slice(0,160),caption:""}]);
     }
   }else setPicture(await addFile(list[0],kind==="certificates"));
  }catch(err){setError(err instanceof Error?err.message:"Unggahan gagal.");}finally{setUploading(false);}
 }
 function save(e:FormEvent<HTMLFormElement>){
   e.preventDefault();setError("");
   const fields=new FormData(e.currentTarget);
   const get=(key:string)=>String(fields.get(key)||"").trim();
   const translation=(keys:string[])=>Object.fromEntries(keys.map(key=>[key,get("en_"+key)]).filter(([,value])=>value));
   const id=cur?.id||crypto.randomUUID(),title=get("title"),description=get("description");
   const next=structuredClone(data);
   const pos=Math.max(index,0),replace=index<0?0:1;
   if(kind==="projects"){
     const item:Project={id,title,field:get("field"),year:get("year"),description,link:get("link"),tags:get("tags").split(",").map(t=>t.trim()).filter(Boolean),gallery,en:translation(["title","field","description"])};
     if(item.link&&!/^https?:\/\//.test(item.link))return setError("Tautan harus diawali https:// atau http://.");
     if(item.tags.length>20||item.tags.some(t=>t.length>70))return setError("Masukkan hingga 20 kata kunci pendek.");
     next.projects.splice(pos,replace,item);
   }else if(kind==="experiences"){
     next.experiences.splice(pos,replace,{id,title,description,role:get("role"),organization:get("organization"),period:get("period"),type:get("type") as ExperienceType,en:translation(["title","role","organization","period","description"])});
   }else if(kind==="certificates"){
     if(!picture.image)return setError("Pilih gambar atau PDF sertifikat.");
     const issuer=get("issuer"),date=get("date");
     next.certificates.splice(pos,replace,{id,title,issuer,date,...picture,caption:issuer+" · "+date,en:translation(["title","issuer","date"])});
   }else next.about={intro:get("intro"),bio:get("bio"),image:picture.image,en:translation(["intro","bio"])};
   publish(next);
 }
 const input=(name:string,label:string,initial="",placeholder="",required=true,max=180)=><label>{label}<input type={name==="link"?"url":"text"} name={name} maxLength={max} defaultValue={initial} required={required} placeholder={placeholder}/></label>;
 const desc=(name:string,label:string,initial="",max=2000,required=true)=><label className="wide">{label}<textarea name={name} defaultValue={initial} required={required} rows={name==="bio"?7:4} maxLength={max}/></label>;
 return <form className="edit-form" onSubmit={save}>
   <h2>{kind==="about"?"Foto dan cerita saya":(cur?"Edit ":"Tambah ")+names[kind].toLowerCase()}</h2>
   <fieldset disabled={busy}>
    {kind!=="about"&&input("title",kind==="experiences"?"Nama kegiatan atau pekerjaan":"Judul",cur?.title)}
    {kind==="projects"&&<>
      {input("field","Bidang",p?.field,"Misalnya UI/UX")}
      {input("year","Tahun",p?.year||String(new Date().getFullYear()),"",true,60)}
      {input("link","Tautan proyek (opsional)",p?.link,"https://",false,800)}
      {desc("description","Ceritakan proyek ini",p?.description)}
      <div className="wide">{input("tags","Kata kunci (opsional)",p?.tags.join(", "),"Figma, Prototipe, Riset",false,500)}</div>
    </>}
    {kind==="experiences"&&<>
      <label>Kategori<select name="type" defaultValue={ex?.type||"magang"}>{Object.entries(experienceLabels).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      {input("role","Peran",ex?.role)}
      {input("organization","Organisasi (opsional)",ex?.organization,"",false)}
      {input("period","Periode",ex?.period,"2026 atau Jan – Jun 2026",true,100)}
      {desc("description","Tanggung jawab dan hasil",ex?.description)}
    </>}
    {kind==="certificates"&&<>
     {input("issuer","Penerbit",c?.issuer)}
     {input("date","Tanggal",c?.date,"12 Mei 2026",true,100)}
    </>}
    {kind==="about"&&<>{desc("intro","Perkenalan",a.intro,420)}{desc("bio","Cerita saya",a.bio,3000)}</>}
    <details className="edit-translation wide">
      <summary>Terjemahan Inggris (opsional)</summary>
      <p className="hint">Isian yang dibiarkan kosong memakai teks asal atau terjemahan bawaan.</p>
      {kind==="about"&&<>
        {desc("en_intro","Introduction",a.en?.intro,420,false)}
        {desc("en_bio","Biography",a.en?.bio,3000,false)}
      </>}
      {kind!=="about"&&input("en_title","Title",cur?.en?.title,"",false)}
      {kind==="projects"&&<>
        {input("en_field","Field",p?.en?.field,"",false)}
        {desc("en_description","Description",p?.en?.description,2000,false)}
      </>}
      {kind==="experiences"&&<>
        {input("en_role","Role",ex?.en?.role,"",false)}
        {input("en_organization","Organisation",ex?.en?.organization,"",false,220)}
        {input("en_period","Period",ex?.en?.period,"",false,100)}
        {desc("en_description","Responsibilities and outcomes",ex?.en?.description,2000,false)}
      </>}
      {kind==="certificates"&&<>
        {input("en_issuer","Issuer",c?.en?.issuer,"",false)}
        {input("en_date","Date",c?.en?.date,"",false,100)}
      </>}
    </details>
    {kind!=="experiences"&&<>
      <label className="upload-box wide">
        <span><Upload size={20}/>{uploading?"Mengunggah…":kind==="projects"?"Tambahkan gambar (opsional)":kind==="about"?"Ganti foto profil":"Pilih sertifikat"}</span>
        <small>JPG, PNG, WebP{kind==="certificates"?" atau PDF":""} · Maksimal 3 MB per berkas</small>
        <input disabled={uploading} type="file" accept={"image/jpeg,image/png,image/webp"+(kind==="certificates"?",application/pdf":"")} multiple={kind==="projects"} onChange={e=>{files(Array.from(e.target.files||[]));e.target.value="";}}/>
      </label>
      {kind==="projects"?<>
       <small className="wide">{p?.id==="nugasspot"?"Tiga layar asli NugasSpot diperlukan untuk tampilan peta interaktif. Menghapus salah satunya mengubah tampilan menjadi galeri biasa.":"Gambar pertama menjadi sampul. Tanpa gambar, proyek tampil sebagai ringkasan."}</small>
       {gallery.map((g,i)=><div className="asset wide" key={g.image}>
         <Image src={g.image} unoptimized width={92} height={98} alt="Pratinjau"/>
         <div>
          <input aria-label="Judul gambar" placeholder="Judul gambar" required maxLength={180} value={g.title} onChange={e=>setGallery(gallery.map((item,j)=>i===j?{...item,title:e.target.value}:item))}/>
          <input aria-label="Keterangan gambar" placeholder="Keterangan (opsional)" maxLength={1000} value={g.caption} onChange={e=>setGallery(gallery.map((item,j)=>i===j?{...item,caption:e.target.value}:item))}/>
         </div>
         <div>
          <button className="tool" type="button" disabled={!i} title="Naikkan gambar" onClick={()=>{const next=gallery.slice();[next[i-1],next[i]]=[next[i],next[i-1]];setGallery(next);}}><ArrowUp size={17}/></button>
          <button className="tool danger" type="button" title="Hapus gambar dari galeri" onClick={()=>setGallery(gallery.filter((_,j)=>i!==j))}><Trash2 size={17}/></button>
         </div>
       </div>)}
      </>:picture.image&&<Image className="edit-preview wide" unoptimized src={picture.image} width={460} height={270} alt="Pratinjau berkas"/>}
    </>}
   </fieldset>
   <p role="alert" className="error">{error}</p>
   <div className="save-row">
    <button className="primary" disabled={uploading||busy}><Check size={18}/>{busy?"Menyimpan…":"Terbitkan"}</button>
    <button type="button" className="quiet" disabled={busy||uploading} onClick={cancel}>Batal</button>
   </div>
 </form>
}
