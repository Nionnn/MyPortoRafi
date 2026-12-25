import nodemailer from "nodemailer";
import {createCipheriv,createDecipheriv,randomBytes} from "node:crypto";
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {join} from "node:path";
import {dataDir,hosted,row,run,type Message} from "./store";

type Account={email:string;password:string};
function key(){
  if(hosted) {
    const hex=process.env.MAIL_ENCRYPTION_KEY||"";
    if(!/^[a-fA-F0-9]{64}$/.test(hex))throw Error("Configure MAIL_ENCRYPTION_KEY on the hosting platform.");
    return Buffer.from(hex,"hex");
  }
  const path=join(dataDir,".mail-key");
  if(!existsSync(path))writeFileSync(path,randomBytes(32),{flag:"wx",mode:0o600});
  return readFileSync(path);
}
async function account(): Promise<Account | null> {
  const saved=await row("SELECT value FROM settings WHERE k='gmail'");
  if(!saved)return null;
  const raw=Buffer.from(String(saved.value),"base64");
  const decipher=createDecipheriv("aes-256-gcm",key(),raw.subarray(0,12));
  decipher.setAuthTag(raw.subarray(12,28));
  return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)),decipher.final()]).toString());
}
export async function mailInfo(){
  try{
    const active=await account();
    return {connected:!!active,email:active?.email||process.env.CONTACT_EMAIL||""};
  }catch{return {connected:false,email:process.env.CONTACT_EMAIL||""};}
}
function transport(a:Account){
  return nodemailer.createTransport({
    host:"smtp.gmail.com",port:465,secure:true,auth:{user:a.email,pass:a.password},
    connectionTimeout:8500,greetingTimeout:8500,socketTimeout:15000,
    disableFileAccess:true,disableUrlAccess:true,
  });
}
export async function configure(a:Account){
  await transport(a).verify();
  const iv=randomBytes(12), cipher=createCipheriv("aes-256-gcm",key(),iv);
  const encrypted=Buffer.concat([cipher.update(JSON.stringify(a)),cipher.final()]);
  await run("INSERT OR REPLACE INTO settings VALUES('gmail',?)",Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString("base64"));
}
export async function forward(id:string){
  const claim=await row("UPDATE inbox SET status='sending',attempt=? WHERE id=? AND (status='pending' OR (status='sending' AND attempt<?)) RETURNING *",Date.now(),id,Date.now()-120000);
  if(!claim)return false;
  const m=claim as unknown as Message;
  let sent=false;
  try{
    const a=await account();
    if(a) {
      const result=await transport(a).sendMail({
        from:{name:"Portofolio Rafi",address:a.email},to:a.email,
        subject:"Pesan baru dari portofolio Rafi",
        replyTo:{name:m.name,address:m.email},
        text:"Dari "+m.name+" <"+m.email+">\n\n"+m.message
      });
      sent=!!result.accepted?.length;
    }
  }catch{ /* Pesan tetap dapat dibaca pemilik jika layanan email bermasalah. */ }
  await run("UPDATE inbox SET status=? WHERE id=?",sent?"sent":"pending",id);
  return sent;
}
