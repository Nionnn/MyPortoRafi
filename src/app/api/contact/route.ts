import {NextRequest} from "next/server";
import {fail,json,originOk,limited,readBody} from "@/lib/http";
import {run} from "@/lib/store";
import {forward} from "@/lib/mail";
import {messageSchema} from "@/lib/validate";

export async function POST(req:NextRequest){
  if(!originOk(req))return fail("Muat ulang halaman dan coba lagi.",403);
  if(await limited(req,"contact",6,300000))return fail("Terlalu banyak pesan. Coba lagi dalam lima menit.",429);
  const raw=await readBody(req,24000).then(b=>JSON.parse(b.toString())).catch(()=>null);
  const result=messageSchema.safeParse(raw);
  if(!result.success)return fail("Periksa nama, alamat email, dan isi pesan.");
  const {name,email,message}=result.data;
  const id=crypto.randomUUID();
  await run("INSERT INTO inbox(id,name,email,message,created,status) VALUES(?,?,?,?,?,'pending')",id,name,email,message,Date.now());
  return json({received:true,forwarded:await forward(id)});
}
