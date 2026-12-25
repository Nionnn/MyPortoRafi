// Membuka panel pemilik hanya di komputer ini. Kode sekali pakai tidak dicetak.
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {randomBytes,createHash} from "node:crypto";
import {join,resolve} from "node:path";
import {spawn,spawnSync} from "node:child_process";
import {setTimeout as wait} from "node:timers/promises";
const port=3216, base="http://127.0.0.1:"+port;
const folder=resolve(".private");
mkdirSync(folder,{recursive:true,mode:0o700});
let id;
try{id=readFileSync(join(folder,".instance"),"utf8");}
catch{id=randomBytes(16).toString("hex");writeFileSync(join(folder,".instance"),id,{mode:0o600});}
async function check(){
  try{
    const res=await fetch(base+"/api/admin",{signal:AbortSignal.timeout(1600),redirect:"manual"});
    return res.headers.get("x-local-instance")===id?"ready":"other";
  }catch{return "closed";}
}
let state=await check();
if(state==="closed"){
  const child=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",String(port)],{
    stdio:"inherit",env:{...process.env,PORTFOLIO_DATA_DIR:folder,LOCAL_INSTANCE:id,SITE_ORIGIN:base,ADMIN_PASSWORD:""}
  });
  process.on("SIGINT",()=>child.kill("SIGTERM"));
  process.on("SIGTERM",()=>child.kill("SIGTERM"));
  for(let i=0;i<100&&state==="closed";i++){await wait(200);state=await check();}
  if(state!=="ready")child.kill("SIGTERM");
}
if(state!=="ready"){console.error("Port 3216 sedang digunakan. Tutup jendela Terminal portofolio lain dan coba lagi.");process.exit(1);}
const code=randomBytes(32).toString("hex");
writeFileSync(join(folder,".signin"),createHash("sha256").update(code).digest("hex"),{mode:0o600});
console.log("\nPortofolio Rafi berjalan di "+base+"\nBiarkan jendela server tetap terbuka selama mengelola portofolio.\n");
const url=base+"/admin#masuk="+code;
if(process.platform==="darwin"){
 const result=spawnSync("open",[url],{stdio:"ignore"});
 if(result.status!==0)console.error("Buka kembali pintasan untuk masuk otomatis.");
}else console.log("Buka tautan lokal pribadi ini dalam satu menit. Jangan bagikan.\n"+url);
