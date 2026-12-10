import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { seed } from './content/seed.js';
import { validateContent } from './schema.js';

let database, ready;
export const storageAvailable = () => Boolean(process.env.DATABASE_URL || !process.env.VERCEL);
export async function query(sql, params=[]) {
  if (!database) {
    if(process.env.DATABASE_URL) {
      const {neon}=await import('@neondatabase/serverless');
      const client=neon(process.env.DATABASE_URL);
      database=(s,p)=>client.query(s,p);
    } else {
      if(process.env.VERCEL) throw new Error('DATABASE_URL não configurada.');
      const directory=process.env.DATA_DIR || path.resolve('data'); await mkdir(directory,{recursive:true});
      const {DatabaseSync}=await import('node:sqlite');
      const db=new DatabaseSync(path.join(directory,'site.sqlite'));
      db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
      database=async(s,p)=> { const stmt=db.prepare(s.replace(/\$\d+/g,'?')); return stmt.all(...p); };
    }
  }
  return database(sql,params);
}
export async function initStore() {
  if(!storageAvailable()) return;
  if(!ready) ready=(async()=>{
    await query('CREATE TABLE IF NOT EXISTS content (id TEXT PRIMARY KEY, body TEXT NOT NULL, version INTEGER NOT NULL)');
    await query('CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, hash TEXT NOT NULL, role TEXT NOT NULL)');
    await query('CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, csrf TEXT NOT NULL, expires BIGINT NOT NULL)');
    await query('CREATE TABLE IF NOT EXISTS login_attempts (id TEXT PRIMARY KEY, count INTEGER NOT NULL, expires BIGINT NOT NULL)');
    await query('CREATE TABLE IF NOT EXISTS audit (id TEXT PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, created BIGINT NOT NULL)');
    await query('INSERT INTO content (id,body,version) VALUES ($1,$2,$3) ON CONFLICT(id) DO NOTHING',['site',JSON.stringify(validateContent(seed)),1]);
  })().catch(e=>{ready=undefined;throw e});
  await ready;
}
export async function readContent() {
  if(!storageAvailable()) return {data:structuredClone(seed),version:0};
  await initStore();
  const [row]=await query('SELECT body,version FROM content WHERE id=$1',['site']);
  return {data:JSON.parse(row.body),version:row.version};
}
export async function writeContent(data,version) {
  validateContent(data);
  const rows=await query('UPDATE content SET body=$1,version=version+1 WHERE id=$2 AND version=$3 RETURNING version',[JSON.stringify(data),'site',version]);
  if(!rows.length) {const e=new Error('Outro usuário alterou o conteúdo. Recarregue antes de salvar.');e.status=409;throw e;}
  return rows[0].version;
}
