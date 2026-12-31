// Simple in-memory rate limiter (per server instance).
// Counts every attempt, including failed ones.
const buckets=globalThis.__ownloopRateBuckets||(globalThis.__ownloopRateBuckets=new Map());
export function rateLimit(key,limit,windowMs){
  const now=Date.now();
  const arr=(buckets.get(key)||[]).filter(t=>now-t<windowMs);
  if(arr.length>=limit){buckets.set(key,arr);return false;}
  arr.push(now);buckets.set(key,arr);return true;
}
export function clearRateLimit(key){buckets.delete(key);}
export const clientIp=req=>(req.headers.get('x-forwarded-for')||'').split(',')[0].trim()||'local';
