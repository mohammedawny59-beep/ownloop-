import crypto from 'crypto';
import {consumeRateLimit,clearRateLimitBucket,hasDbConfig} from './db.js';
// Persistent rate limiter backed by Neon/Postgres (shared across serverless
// instances). Buckets are separated by form type and IP; only an HMAC hash of
// "formType:ip" is stored, never the raw IP. Rows expire with the window and
// are pruned after a day. On database failure we fail closed (no bypass).
// In-memory fallback is used only where no database exists at all (local dev,
// or Preview without PREVIEW_DATABASE_URL) — never in Production.
const mem=globalThis.__ownloopRateBuckets||(globalThis.__ownloopRateBuckets=new Map());
let storeOverride=null; // test injection
export const __setRateStoreForTest=s=>{storeOverride=s;};
function bucketHash(formType,ip){
 const key=process.env.RATE_LIMIT_SALT||process.env.ADMIN_PASSWORD||'ownloop-local-dev';
 return crypto.createHmac('sha256',key).update(`${formType}:${ip}`).digest('hex');
}
function memConsume(hash,windowMs,now){
 const arr=(mem.get(hash)||[]).filter(t=>now-t<windowMs);
 arr.push(now);mem.set(hash,arr);return arr.length;
}
// Returns {allowed:boolean, unavailable?:boolean}
export async function rateLimit({formType,ip,limit,windowMs,now=Date.now()}){
 const hash=bucketHash(formType,ip);
 try{
  let count;
  if(storeOverride)count=await storeOverride.consume({bucketHash:hash,formType,windowSeconds:windowMs/1000,now});
  else if(hasDbConfig()){count=await consumeRateLimit({bucketHash:hash,formType,windowSeconds:windowMs/1000});
   // Preview DB unreachable: db.js returns null and logs loudly; keep
   // per-instance protection instead of 503. Production never reaches
   // here with null (consumeRateLimit throws there, failing closed).
   if(count===null&&process.env.VERCEL_ENV==='preview')count=memConsume(hash,windowMs,now);}
  else if(process.env.VERCEL_ENV==='production')return {allowed:false,unavailable:true};
  else count=memConsume(hash,windowMs,now);
  return {allowed:count<=limit};
 }catch(e){
  console.error('[ownloop] rate limit check failed, failing closed:',e);
  return {allowed:false,unavailable:true};
 }
}
export async function clearRateLimit({formType,ip}){
 const hash=bucketHash(formType,ip);
 mem.delete(hash);
 try{
  if(storeOverride)await storeOverride.clear(hash);
  else if(hasDbConfig())await clearRateLimitBucket(hash);
 }catch(e){console.error('[ownloop] rate limit clear failed:',e);}
}
export const clientIp=req=>(req.headers.get('x-forwarded-for')||'').split(',')[0].trim()||'local';
