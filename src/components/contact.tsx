"use client";
import { useLanguage } from "./language";
import {type FormEvent,useState} from "react";
import {ArrowUpRight,ArrowUp,Send,Mail} from "lucide-react";
import {FaGithub,FaWhatsapp} from "react-icons/fa";
import {socialLinks,publicContact} from "@/data/portfolio";
import SectionHeading from "./section-heading";

export default function Contact({offline}:{offline:boolean}){
 const {t}=useLanguage();
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState({text:"",error:false});
 async function submit(e:FormEvent<HTMLFormElement>){
   e.preventDefault();
   if(busy||offline)return;
   const form=e.currentTarget;
   setBusy(true);setNotice({text:"",error:false});
   try{
     const res=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json","X-Portfolio":"1"},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
     const data=await res.json();
     if(!res.ok||!data.received)throw Error(t(data.error||"Gagal menyimpan pesan.","Could not send your message. Please check the form and try again."));
     form.reset();
     setNotice({text:data.forwarded?t("Terima kasih! Pesan sudah diteruskan ke email Rafi.","Thanks! Your message was forwarded to Rafi by email."):t("Terima kasih! Pesan sudah masuk ke kotak pesan Rafi di situs ini.","Thanks! Your message is in Rafi’s inbox."),error:false});
   }catch(err){setNotice({text:err instanceof Error&&err.message.length<110&&!(err instanceof TypeError)?err.message:t("Koneksi terputus. Periksa jaringan dan coba lagi.","Check your connection and try again."),error:true});}
   finally{setBusy(false);}
 }
 return <section id="contact" className="pf-section pf-contact"><div className="pf-container">
   <div className="contact-grid">
    <div>
      <SectionHeading number="05" label={t("Kontak","Contact")} title={t("Mari","Let’s")} accent={t("terhubung.","connect.")}/>
      <p>{t("Punya ide proyek, peluang magang, atau pertanyaan tentang karya saya? Ceritakan di sini.","Have a project idea, an internship opportunity, or a question about my work? I’d love to hear from you.")}</p>
      <div className="contact-options">
        <a href={`mailto:${publicContact.email}`}><Mail size={17} aria-hidden/>{publicContact.email}</a>
        <a href={`https://wa.me/${publicContact.whatsapp}`} target="_blank" rel="noopener noreferrer"><FaWhatsapp size={18} aria-hidden/>WhatsApp · {publicContact.phoneLabel}</a>
        <a href={publicContact.github} target="_blank" rel="noopener noreferrer"><FaGithub size={18} aria-hidden/>GitHub · @Nionnn</a>
      </div>
      <div className="channels">{socialLinks.filter(({name})=>name!=="GitHub").map(({name,href})=><a key={name} href={href} target="_blank" rel="noopener noreferrer">{name}<ArrowUpRight size={15}/></a>)}</div>
    </div>
    <form className="contact-form" onSubmit={submit}>
      <label>{t("Nama","Name")}<input name="name" placeholder={t("Nama Anda","Your name")} autoComplete="name" required maxLength={100}/></label>
      <label>Email<input name="email" type="email" autoComplete="email" placeholder={t("nama@email.com","name@example.com")} required maxLength={254}/></label>
      <label>{t("Pesan","Message")}<textarea placeholder={t("Apa yang ingin Anda diskusikan?","What would you like to discuss?")} name="message" rows={4} maxLength={4000} required/></label>
      <input name="website" type="text" hidden tabIndex={-1} aria-hidden autoComplete="off"/>
      <small>{offline?t("Pratinjau offline. Gunakan tautan email, WhatsApp, atau GitHub di atas.","Offline preview. Use the email, WhatsApp, or GitHub links above."):t("Nama, email, dan pesan disimpan di kotak masuk pribadi Rafi untuk dibalas.","Your name, email, and message go to Rafi’s private inbox for a reply.")}</small>
      <button className="btn-primary" type="submit" disabled={busy||offline}>{busy?t("Mengirim…","Sending…"):t("Kirim pesan","Send message")} <Send size={17}/></button>
      <p role="status" className={notice.error?"error":"success"}>{notice.text}</p>
    </form>
   </div>
   <footer className="pf-footer"><span>© {new Date().getFullYear()} Rafi Ramadhana Bukaryo</span><a href="#home">{t("Ke atas","Back to top")} <ArrowUp size={16}/></a></footer>
 </div></section>;
}
