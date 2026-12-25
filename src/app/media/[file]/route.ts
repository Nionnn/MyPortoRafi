import { NextRequest } from "next/server";
import { mediaPattern, isPublished, loadAsset } from "@/lib/assets";
import { owner } from "@/lib/http";

const missing=()=>new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
export async function GET(request:NextRequest,{params}:{params:Promise<{file:string}>}){
  const {file}=await params;
  if(!mediaPattern.test(file))return missing();

  const published=await isPublished(file);
  if(!published&&!await owner(request))return missing();
  const data=await loadAsset(file);
  if(!data)return missing();

  const pdf=file.endsWith(".pdf");
  return new Response(new Uint8Array(data),{headers:{
    "Content-Type":pdf?"application/pdf":"image/webp",
    "Content-Disposition":pdf?'attachment; filename="sertifikat.pdf"':"inline",
    "X-Content-Type-Options":"nosniff",
    "Cache-Control":published?"public,max-age=300":"private,no-store",
    "Content-Security-Policy":"default-src 'none'; sandbox",
  }});
}
