import {randomBytes,scrypt as scryptCallback,timingSafeEqual,createHash,randomUUID} from 'node:crypto';
import {promisify} from 'node:util';
import {initStore,query,storageAvailable} from './store.js';
const scrypt=promisify(scryptCallback);
export const digest=v=>createHash('sha256').update(v).digest('hex');
export async function hashPassword(password) {
  const salt=randomBytes(24).toString('hex');
  const hash=await scrypt(password,salt,64);
  return `${salt}:${hash.toString('hex')}`;
}
export async function verifyPassword(password,stored) {
  const [salt,hex]=stored.split(':');
  const actual=await scrypt(password,salt,64);const expected=Buffer.from(hex,'hex');
  return actual.length===expected.length && timingSafeEqual(actual,expected);
}
export async function createUser(email,password,role='admin') {
  await initStore();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length<12 || !['admin','editor'].includes(role)) throw new Error('Informe e-mail válido, senha de ao menos 12 caracteres e perfil admin ou editor.');
  await query('INSERT INTO users (id,email,hash,role) VALUES ($1,$2,$3,$4)',[randomUUID(),email.toLowerCase(),await hashPassword(password),role]);
}
export async function session(req,res,next) {
  if(!storageAvailable()) return next();
  await initStore();
  const token=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('mm_session='))?.slice(11);
  if(token && /^[a-f0-9]{64}$/.test(token)) {
    const [row]=await query('SELECT sessions.id,sessions.csrf,sessions.expires,users.email,users.role,users.id AS user_id FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.id=$1 AND sessions.expires>$2',[digest(token),Date.now()]);
    if(row) req.auth=row;
  }
  next();
}
export function requireAuth(req,res,next) {
  if(!req.auth) return res.status(401).json({error:'Entre no painel para continuar.'});next();
}
export function requireAdmin(req,res,next) {
  if(req.auth?.role!=='admin') return res.status(403).json({error:'Esta ação exige um administrador.'});next();
}
export function sameOrigin(req) {
  const origin=req.get('origin');
  return Boolean(origin && origin===`${req.protocol}://${req.get('host')}`);
}
export function csrf(req,res,next) {
  if(!sameOrigin(req) || !req.auth || req.get('x-csrf-token')!==req.auth.csrf) return res.status(403).json({error:'Sessão de segurança inválida. Recarregue a página.'});next();
}
export async function login(req,res) {
  if(!storageAvailable()) return res.status(503).json({error:'Conecte o banco de dados antes de acessar o painel.'});
  if(!sameOrigin(req)) return res.status(403).json({error:'Origem inválida.'});
  const email=String(req.body.email||'').toLowerCase().trim().slice(0,254);
  const password=String(req.body.password||'').slice(0,256);
  const now=Date.now();
  await query('DELETE FROM login_attempts WHERE expires<$1',[now]);
  await query('DELETE FROM sessions WHERE expires<$1',[now]);
  for(const key of [`ip:${req.ip}`,`email:${email}`]) {
    const [row]=await query('INSERT INTO login_attempts (id,count,expires) VALUES ($1,1,$2) ON CONFLICT(id) DO UPDATE SET count=login_attempts.count+1 RETURNING count',[digest(key),now+15*60*1000]);
    if(row.count>10) return res.status(429).json({error:'Muitas tentativas. Aguarde 15 minutos.'});
  }
  const [user]=await query('SELECT * FROM users WHERE email=$1',[email]);
  const valid=await verifyPassword(password,user?.hash||`${'0'.repeat(48)}:${'0'.repeat(128)}`);
  if(!user || !valid) return res.status(401).json({error:'E-mail ou senha inválidos.'});
  const token=randomBytes(32).toString('hex'),csrfToken=randomBytes(32).toString('hex');
  await query('INSERT INTO sessions (id,user_id,csrf,expires) VALUES ($1,$2,$3,$4)',[digest(token),user.id,csrfToken,now+8*60*60*1000]);
  res.cookie('mm_session',token,{httpOnly:true,secure:Boolean(process.env.VERCEL)||process.env.NODE_ENV==='production',sameSite:'strict',maxAge:8*60*60*1000,path:'/admin'});
  res.json({ok:true});
}
export async function audit(req,action) {await query('INSERT INTO audit (id,actor,action,created) VALUES ($1,$2,$3,$4)',[randomUUID(),req.auth.email,action,Date.now()]);}
export async function changePassword(req,res) {
 const current=String(req.body.currentPassword||''),next=String(req.body.newPassword||'');
 if(next.length<12||next.length>256)return res.status(400).json({error:'A nova senha deve ter entre 12 e 256 caracteres.'});
 const [user]=await query('SELECT hash FROM users WHERE id=$1',[req.auth.user_id]);
 if(!user||!await verifyPassword(current.slice(0,256),user.hash))return res.status(400).json({error:'A senha atual não confere.'});
 await query('UPDATE users SET hash=$1 WHERE id=$2',[await hashPassword(next),req.auth.user_id]);
 await query('DELETE FROM sessions WHERE user_id=$1 AND id<>$2',[req.auth.user_id,req.auth.id]);
 await audit(req,'Alterou a própria senha');res.json({ok:true});
}
