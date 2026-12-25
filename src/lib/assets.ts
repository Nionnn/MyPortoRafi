import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { hosted, mediaDir, rows, site, writeBatch } from "./store";

const partBytes=192*1024;
export const uploadLimit=3*1024*1024;
export const mediaPattern=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.(?:webp|pdf)$/;

export async function storeAsset(file:string, body:Buffer) {
  if (!hosted) {
    await site(); // Initialise the local data directory before writing.
    await writeFile(join(/*turbopackIgnore: true*/ mediaDir,file),body,{flag:"wx",mode:0o600});
    return;
  }

  const fragments=Array.from({length:Math.ceil(body.length/partBytes)},(_,index)=>({
    sql:"INSERT INTO asset_part(file,part,body) VALUES(?,?,?)",
    args:[file,index,body.subarray(index*partBytes,(index+1)*partBytes)],
  }));
  await writeBatch(fragments);
}

export async function loadAsset(file:string) {
  if (!hosted) return readFile(join(/*turbopackIgnore: true*/ mediaDir,file)).catch(()=>null);
  const chunks=await rows("SELECT body FROM asset_part WHERE file=? ORDER BY part",file);
  return chunks.length ? Buffer.concat(chunks.map(({body})=>Buffer.from(body as ArrayBuffer))) : null;
}

export async function isPublished(file:string) {
  const {content}=await site();
  const path="/media/"+file;
  return content.about.image===path ||
    content.certificates.some(item=>item.image===path||item.original===path) ||
    content.projects.some(project=>project.gallery.some(item=>item.image===path||item.original===path));
}
