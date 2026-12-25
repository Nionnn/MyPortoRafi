import { NextRequest } from "next/server";
import sharp from "sharp";
import { fail, json, originOk, owner, readBody, limited } from "@/lib/http";
import { storeAsset, uploadLimit } from "@/lib/assets";

export async function POST(request:NextRequest){
  if(!originOk(request)||!await owner(request))return fail("Silakan masuk lagi.",401);
  if(await limited(request,"media-upload",30,60000))return fail("Terlalu banyak unggahan. Coba dalam satu menit.",429);

  const data=await readBody(request,uploadLimit).catch(()=>null);
  if(!data?.length)return fail("Berkas kosong atau lebih dari 3 MB.",413);

  let body:Buffer,ext:string;
  if(request.headers.get("content-type")==="application/pdf" && data.subarray(0,5).toString()==="%PDF-" &&
      data.subarray(-2048).includes(Buffer.from("%%EOF"))){
    body=data;
    ext="pdf";
  }else{
    try{
      const photo=sharp(data,{limitInputPixels:30_000_000});
      if(!["jpeg","webp","png"].includes((await photo.metadata()).format))throw Error();
      body=await photo.rotate().resize({width:2400,height:2400,fit:"inside",withoutEnlargement:true}).webp({quality:91}).toBuffer();
      ext="webp";
    }catch{return fail("Pilih JPG, PNG, WebP, atau PDF yang valid.",415);}
  }
  const file=crypto.randomUUID()+"."+ext;
  await storeAsset(file,body);
  return json({url:"/media/"+file});
}
