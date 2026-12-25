import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { row, run, dataDir, hosted } from "./store";
import { join } from "node:path";
import { readFileSync, unlinkSync, statSync } from "node:fs";

export const json=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private,no-store"}});
export const fail=(error:string,status=400)=>json({error},status);

export function originOk(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || request.headers.get("x-portfolio") !== "1" || request.headers.get("sec-fetch-site")==="cross-site") return false;
  return origin === (process.env.SITE_ORIGIN || request.nextUrl.origin);
}
const digest=(s:string)=>createHash("sha256").update(s).digest("hex");

export async function limited(request:NextRequest,scope:string,max:number,windowMs:number){
  // Vercel supplies this header from the edge. Trust other proxies only when configured.
  const client = process.env.VERCEL === "1"
    ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    : process.env.TRUST_PROXY === "1" ? request.headers.get("x-real-ip") : null;
  const key=digest(scope+":"+(client||"shared")), now=Date.now();
  const count=await row(`INSERT INTO quota VALUES(?,1,?)
     ON CONFLICT(k) DO UPDATE SET hits=CASE WHEN until<=? THEN 1 ELSE hits+1 END,
       until=CASE WHEN until<=? THEN excluded.until ELSE until END
     RETURNING hits`,key,now+windowMs,now,now);
  // Keep obsolete rate-limit rows bounded without a database write for every request.
  if (Math.random()<0.02) await run("DELETE FROM quota WHERE until<=?",now);
  return Number(count.hits)>max;
}
export async function readBody(request:NextRequest,limit:number) {
  if(!request.body || Number(request.headers.get("content-length"))>limit) throw Error("Body too large or absent");
  const reader=request.body.getReader(), chunks:Uint8Array[]=[];
  let bytes=0;
  while(true) {
    const {done,value}=await reader.read();
    if(done) break;
    bytes+=value.byteLength;
    if(bytes>limit) { await reader.cancel(); throw Error("Body too large"); }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}
const cookie=()=>hosted?"__Host-rafi_owner":"rafi_owner";
const tokenOf=(request:NextRequest)=>digest(request.cookies.get(cookie())?.value||"");
export async function owner(request:NextRequest){
  if (!request.cookies.has(cookie())) return false;
  return !!await row("SELECT 1 FROM sessions WHERE token=? AND expires>?",tokenOf(request),Date.now());
}
export async function logout(request:NextRequest){
  await run("DELETE FROM sessions WHERE token=?",tokenOf(request));
  const reply=json({ok:true});
  reply.cookies.set(cookie(),"",{path:"/",httpOnly:true,sameSite:"strict",secure:hosted||request.nextUrl.protocol==="https:",maxAge:0});
  return reply;
}
function localLogin(password:string){
  if(hosted || !process.env.LOCAL_INSTANCE || process.env.SITE_ORIGIN!=="http://127.0.0.1:3216")return false;
  const file=join(dataDir,".signin");
  try{
    if(Date.now()-statSync(file).mtimeMs>60000)return false;
    if(!timingSafeEqual(Buffer.from(digest(password)),readFileSync(file)))return false;
    unlinkSync(file);
    return true;
  }catch{return false;}
}
export async function login(request:NextRequest,password:unknown){
  if(await limited(request,"login",6,600000))return fail("Terlalu banyak percobaan. Coba dalam 10 menit.",429);
  const expected=process.env.ADMIN_PASSWORD;
  if(typeof password!=="string" || (!localLogin(password) && (!expected || expected.length<(hosted?24:14) ||
    !timingSafeEqual(Buffer.from(digest(password)),Buffer.from(digest(expected))))))
    return fail(hosted?"Kata sandi tidak cocok.":"Kata sandi tidak cocok. Di Mac, buka kembali pintasan portofolio.",401);

  const token=randomBytes(32).toString("hex");
  const seconds=4*60*60;
  await run("DELETE FROM sessions WHERE expires<=?",Date.now());
  await run("INSERT INTO sessions VALUES(?,?)",digest(token),Date.now()+1000*seconds);
  const reply=json({ok:true});
  reply.cookies.set(cookie(),token,{path:"/",httpOnly:true,sameSite:"strict",secure:hosted||request.nextUrl.protocol==="https:",maxAge:seconds});
  return reply;
}
