import {NextRequest} from "next/server";
import {site,hosted,rows,run} from "@/lib/store";
import {json,fail,login,logout,originOk,owner,readBody} from "@/lib/http";
import {configure,mailInfo,forward} from "@/lib/mail";
import {contentSchema,mailAddress} from "@/lib/validate";
export const dynamic="force-dynamic";

async function dashboard(){
  const [snapshot,mail,inbox]=await Promise.all([site(),mailInfo(),rows("SELECT * FROM inbox ORDER BY created DESC LIMIT 250")]);
  return json({...snapshot,mail,inbox});
}
export async function GET(r:NextRequest){
  if(!await owner(r)){
    const reply=fail("Silakan masuk.",401);
    if(!hosted&&process.env.LOCAL_INSTANCE)reply.headers.set("x-local-instance",process.env.LOCAL_INSTANCE);
    return reply;
  }
  return dashboard();
}
export async function POST(r:NextRequest){
  if(!originOk(r))return fail("Buka admin dari alamat situs yang benar.",403);
  const signed=await owner(r);
  const body=await readBody(r,signed?2_000_000:2048).then(b=>JSON.parse(b.toString())).catch(()=>null);
  if(!body)return fail("Data tidak valid atau terlalu besar.");
  if(body.action==="login")return login(r,body.password);
  if(!signed)return fail("Sesi berakhir. Silakan masuk lagi.",401);
  switch(body.action){
    case "logout":return logout(r);
    case "publish":{
      const result=contentSchema.safeParse(body.content);
      if(!result.success)return fail("Periksa data pada formulir ("+result.error.issues[0].path.join(" · ")+").");
      if(!Number.isSafeInteger(body.revision))return fail("Muat ulang halaman.");
      const updated=await run("UPDATE site SET body=?, revision=revision+1 WHERE id=1 AND revision=?",JSON.stringify(result.data),body.revision);
      if(!updated)return fail("Ada perubahan di tab lain. Muat ulang sebelum menyimpan.",409);
      break;
    }
    case "connect":{
      const email=mailAddress.safeParse(body.email);
      const password=typeof body.password==="string"?body.password.replace(/\s/g,""):"";
      if(!email.success||!email.data.toLowerCase().endsWith("@gmail.com")||!/^[a-z0-9]{16}$/i.test(password))return fail("Masukkan alamat Gmail dan 16 karakter sandi aplikasi Google.");
      try{await configure({email:email.data,password});}catch{return fail("Belum terhubung. Cek sandi aplikasi, verifikasi dua langkah, dan akses server ke Gmail.");}
      break;
    }
    case "disconnect":await run("DELETE FROM settings WHERE k='gmail'");break;
    case "retry":
      if(typeof body.id!=="string"||!await forward(body.id))return fail("Pesan belum bisa diteruskan. Periksa koneksi Gmail.");
      break;
    case "removeMessage":
      if(typeof body.id!=="string")return fail("Pesan tidak ditemukan.");
      await run("DELETE FROM inbox WHERE id=?",body.id);break;
    default:return fail("Tindakan tidak dikenal.");
  }
  return dashboard();
}
