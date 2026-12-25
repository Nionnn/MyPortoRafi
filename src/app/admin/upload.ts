async function upload(blob:Blob){
 if(blob.size>3*1024*1024)throw Error("Ukuran berkas maksimal 3 MB.");
 const res=await fetch("/api/upload",{method:"POST",headers:{"X-Portfolio":"1"},body:blob});
 const data=await res.json();
 if(!res.ok)throw Error(data.error||"Unggahan gagal.");
 return data.url as string;
}
export async function addFile(file:File,allowPdf:boolean){
 if(file.size>3*1024*1024)throw Error("Ukuran berkas maksimal 3 MB.");
 if(file.type!=="application/pdf"){
   if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error("Gunakan JPG, PNG, atau WebP.");
   const image=await upload(file);
   return {image,original:image};
 }
 if(!allowPdf)throw Error("Gunakan gambar untuk bagian ini.");
 const pdf=await import("pdfjs-dist");
 pdf.GlobalWorkerOptions.workerSrc="/pdf.worker.min.mjs";
 const job=pdf.getDocument({data:await file.arrayBuffer(),useWasm:false});
 let preview:Blob;
 try{
   const doc=await job.promise,page=await doc.getPage(1);
   const size=page.getViewport({scale:1});
   const viewport=page.getViewport({scale:2200/Math.max(size.width,size.height)});
   const canvas=document.createElement("canvas");
   canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
   await page.render({canvas,viewport}).promise;
   preview=await new Promise<Blob>((ok,bad)=>canvas.toBlob(b=>b?ok(b):bad(),"image/jpeg",.97));
 }catch{throw Error("PDF tidak dapat dibuka. Coba PDF tanpa sandi atau unggah gambar.");}
 finally{await job.destroy();}
 return {image:await upload(preview),original:await upload(file)};
}
