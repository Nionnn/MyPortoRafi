import { projects, additionalProjects, experiences, certificates, type Project, type Experience, type Certificate } from "./portfolio";

export type Content = {
  projects: Project[];
  experiences: (Experience & {id:string})[];
  certificates: (Certificate & {id:string})[];
  about: { image: string; intro: string; bio: string; en?: {intro?:string;bio?:string} };
};

export const initialContent: Content = {
  projects: [...projects, ...additionalProjects.map((p,i)=>({...p,id:"studi-"+i,gallery:[]}))],
  experiences: experiences.map((e,i)=>({...e,id:"kegiatan-"+i})),
  certificates: certificates.map((c,i)=>({...c,id:"sertifikat-"+i})),
  about:{
    image:"/images/rafi-about.webp",
    intro:"Saya Rafi Ramadhana Bukaryo, mahasiswa Sistem Informasi di Universitas Negeri Surabaya.",
    bio:"Saya suka menelusuri cara orang menggunakan aplikasi, dari tombol pertama yang mereka tekan sampai data yang tersimpan di balik layar.\n\nDi BeliBuku, saya menghubungkan katalog dengan basis data. Saat merancang ulang theAsianparent, saya menelusuri langkah orang tua dari pendaftaran sampai menemukan artikel."
  }
};
