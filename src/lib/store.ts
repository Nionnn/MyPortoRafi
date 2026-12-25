import { DatabaseSync } from "node:sqlite";
import { createClient } from "@libsql/client/http";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { initialContent, type Content } from "@/data/content";

export const dataDir = resolve(/*turbopackIgnore: true*/ process.env.PORTFOLIO_DATA_DIR || ".private");
export const mediaDir = join(dataDir, "uploads");
export const hosted = process.env.VERCEL === "1" || !!process.env.TURSO_DATABASE_URL;
type Value = string | number | null | Uint8Array;
type Row = Record<string, unknown>;
type Statement = {sql: string; args?: Value[]};

const schema = [
  "CREATE TABLE IF NOT EXISTS site(id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, body TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS inbox(id TEXT PRIMARY KEY, name TEXT, email TEXT, message TEXT, created INTEGER, status TEXT, attempt INTEGER DEFAULT 0)",
  "CREATE TABLE IF NOT EXISTS quota(k TEXT PRIMARY KEY, hits INTEGER NOT NULL, until INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, value TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS asset_part(file TEXT, part INTEGER, body BLOB NOT NULL, PRIMARY KEY(file, part))",
  "CREATE INDEX IF NOT EXISTS inbox_created ON inbox(created DESC)",
  "CREATE INDEX IF NOT EXISTS quota_until ON quota(until)",
];
const setup: Statement[] = [
  ...schema.map(sql=>({sql})),
  {sql:"INSERT OR IGNORE INTO site VALUES(1,0,?)",args:[JSON.stringify(initialContent)]},
  {sql:`UPDATE site SET revision=revision+1, body=json_set(body,'$.about.image',?)
    WHERE id=1 AND json_extract(body,'$.about.image')='/images/rafi-cv.jpg'`,args:[initialContent.about.image]},
];

let connection: ReturnType<typeof connect> | undefined;
async function connect() {
  if (hosted) {
    const url = process.env.TURSO_DATABASE_URL;
    const authToken = process.env.TURSO_AUTH_TOKEN;
    if (!url || !authToken || !/^(libsql|https):\/\//.test(url) || !process.env.SITE_ORIGIN?.startsWith("https://")) {
      throw Error("Set TURSO_DATABASE_URL, TURSO_AUTH_TOKEN and the HTTPS SITE_ORIGIN on the server.");
    }
    const client = createClient({url, authToken});
    const normalized = (statement: Statement) => ({sql:statement.sql,args:statement.args??[]});
    await client.batch(setup.map(normalized),"write");
    return {
      async rows(sql: string, args: Value[]) { return (await client.execute({sql,args})).rows as Row[]; },
      async run(sql: string, args: Value[]) { return (await client.execute({sql,args})).rowsAffected; },
      async batch(statements: Statement[]) { await client.batch(statements.map(normalized),"write"); },
    };
  }

  mkdirSync(mediaDir,{recursive:true,mode:0o700});
  const sqlite=new DatabaseSync(join(dataDir,"portfolio.sqlite"));
  sqlite.exec("PRAGMA busy_timeout=5000");
  const batch=(statements: Statement[])=>{
    sqlite.exec("BEGIN IMMEDIATE");
    try {
      for(const {sql,args=[]} of statements) sqlite.prepare(sql).run(...args);
      sqlite.exec("COMMIT");
    } catch(error) {
      sqlite.exec("ROLLBACK");
      throw error;
    }
  };
  batch(setup);
  return {
    async rows(sql: string, args: Value[]) { return sqlite.prepare(sql).all(...args) as Row[]; },
    async run(sql: string, args: Value[]) { return Number(sqlite.prepare(sql).run(...args).changes); },
    async batch(statements: Statement[]) { batch(statements); },
  };
}

function db() {
  return connection ??= connect().catch(error=>{connection=undefined;throw error;});
}
export async function rows(sql:string,...args:Value[]){ return (await db()).rows(sql,args); }
export async function row(sql:string,...args:Value[]){ return (await rows(sql,...args))[0]; }
export async function run(sql:string,...args:Value[]){ return (await db()).run(sql,args); }
export async function writeBatch(statements:Statement[]){ return (await db()).batch(statements); }

export async function site():Promise<{content:Content;revision:number}>{
  const entry=await row("SELECT * FROM site WHERE id=1");
  return {content:JSON.parse(String(entry.body)),revision:Number(entry.revision)};
}
export type Message={id:string;name:string;email:string;message:string;created:number;status:string};
