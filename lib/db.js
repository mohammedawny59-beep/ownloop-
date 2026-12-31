import fs from 'fs';import path from 'path';import {neon} from '@neondatabase/serverless';
import {demoRows} from './demos.js';
const file=path.join(process.cwd(),'data','submissions.json');
let sql=null,ready=false;
export const isPreview=process.env.VERCEL_ENV==='preview';
// Preview isolation: never fall back to the production DATABASE_URL.
// Preview uses PREVIEW_DATABASE_URL (separate Neon branch) if set, else
// an ephemeral in-memory store. DEMO projects seed into Preview only.
const mem=globalThis.__ownloopPreviewRows||(globalThis.__ownloopPreviewRows=[]);
// Env values pasted by hand may carry quotes, a psql prefix or a
// "DATABASE_URL=" label; extract the bare postgres URL if present.
export function cleanDbUrl(raw){if(!raw)return null;const m=String(raw).match(/postgres(?:ql)?:\/\/[^\s'"]+/);return m?m[0].replace(/;$/,''):null;}
let dbBroken=false; // Preview only: set after a connection failure
function getSql(){if(dbBroken)return null;const url=cleanDbUrl(isPreview?process.env.PREVIEW_DATABASE_URL:process.env.DATABASE_URL);if(!url)return null;if(!sql){try{sql=neon(url);}catch(e){console.error('[ownloop] invalid database URL:',e);if(isPreview){dbBroken=true;return null;}throw e;}}return sql;}
function markBroken(e){console.error('[ownloop] Preview database unreachable, falling back to in-memory store:',e);dbBroken=true;sql=null;ready=false;rateReady=false;}
async function seedDemo(s){for(const r of demoRows()){await s`INSERT INTO submissions(id,type,status,payload,created_at) VALUES(${r.id},${r.type},${r.status},${JSON.stringify(r.payload)}::jsonb,${r.createdAt}) ON CONFLICT (id) DO NOTHING`;}}
function seedDemoMem(){for(const r of demoRows())if(!mem.some(x=>x.id===r.id))mem.push(r);}
async function ensure(){const s=getSql();if(!s){if(isPreview)seedDemoMem();return null;}if(ready)return s;
 try{await s`CREATE TABLE IF NOT EXISTS submissions(id TEXT PRIMARY KEY,type TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'new',payload JSONB NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;}
 catch(e){if(!isPreview)throw e;markBroken(e);seedDemoMem();return null;}
 if(isPreview){try{await seedDemo(s);}catch(e){console.error('[ownloop] DEMO seed into Preview DB failed:',e);}}
 ready=true;return s;}
function readLocal(){if(isPreview){seedDemoMem();return mem;}try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch{return[];}}
function writeLocal(rows){if(isPreview){if(rows!==mem){mem.length=0;mem.push(...rows);}return;}fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(rows,null,2));}
export async function insertSubmission(row){const s=await ensure();if(s){await s`INSERT INTO submissions(id,type,status,payload,created_at) VALUES(${row.id},${row.type},${row.status},${JSON.stringify(row.payload)}::jsonb,${row.createdAt})`;return;}const rows=readLocal();rows.unshift(row);writeLocal(rows);}
export async function listSubmissions(){const s=await ensure();if(s){const rows=await s`SELECT id,type,status,payload,created_at FROM submissions ORDER BY created_at DESC LIMIT 500`;return rows.map(r=>({id:r.id,type:r.type,status:r.status,payload:r.payload,createdAt:r.created_at}));}return readLocal();}
export async function updateStatus(id,status){const s=await ensure();if(s){await s`UPDATE submissions SET status=${status} WHERE id=${id}`;return;}const rows=readLocal();const r=rows.find(x=>x.id===id);if(r)r.status=status;writeLocal(rows);}
export async function deleteSubmission(id){const s=await ensure();if(s){await s`DELETE FROM submissions WHERE id=${id}`;return;}writeLocal(readLocal().filter(x=>x.id!==id));}
export async function updatePayload(id,patch){const s=await ensure();if(s){const rows=await s`SELECT payload FROM submissions WHERE id=${id}`;if(!rows[0])return;const payload={...rows[0].payload,...patch};await s`UPDATE submissions SET payload=${JSON.stringify(payload)}::jsonb WHERE id=${id}`;return;}const rows=readLocal();const r=rows.find(x=>x.id===id);if(r)r.payload={...r.payload,...patch};writeLocal(rows);}

export async function listPublishedSell(){const s=await ensure();
 if(s){const rows=await s`SELECT id,type,status,payload,created_at FROM submissions WHERE type='sell' AND payload->>'listingStatus'='published' AND payload->>'publicListing'='true' ORDER BY created_at DESC LIMIT 500`;
  return rows.map(r=>({id:r.id,type:r.type,status:r.status,payload:r.payload,createdAt:r.created_at}));}
 return readLocal().filter(r=>r.type==='sell'&&r.payload?.listingStatus==='published'&&r.payload?.publicListing);}

// --- Persistent rate limiting (additive table, created on first use) ---
// Stores only an HMAC hash of (form type + IP), the form type, a counter and
// expiry. No raw IP, no personal data. Expired rows are pruned opportunistically.
let rateReady=false;
export const hasDbConfig=()=>!!(isPreview?process.env.PREVIEW_DATABASE_URL:process.env.DATABASE_URL);
async function ensureRateTable(s){
 if(rateReady)return;
 try{
  await s`CREATE TABLE IF NOT EXISTS rate_limit_buckets(bucket_hash TEXT PRIMARY KEY,form_type TEXT NOT NULL,window_start TIMESTAMPTZ NOT NULL,count INTEGER NOT NULL,expires_at TIMESTAMPTZ NOT NULL)`;
  await s`CREATE INDEX IF NOT EXISTS rate_limit_buckets_expires_idx ON rate_limit_buckets(expires_at)`;
  rateReady=true;
 }catch(e){/* concurrent first-use creation can race; the consume query below
   still fails closed if the database is genuinely unavailable */
  console.error('[ownloop] rate limit table ensure failed:',e);}
}
// Atomically increments the bucket (row lock on conflict serializes concurrent
// requests across serverless instances) and returns the new count, or null
// when no database is configured. Throws on database errors (caller fails closed).
export async function consumeRateLimit({bucketHash,formType,windowSeconds}){
 const s=getSql();if(!s)return null;
 await ensureRateTable(s);
 let rows;try{rows=await s`
  WITH cleanup AS (DELETE FROM rate_limit_buckets WHERE expires_at < now() - interval '1 day' RETURNING 1),
  upsert AS (
   INSERT INTO rate_limit_buckets(bucket_hash,form_type,window_start,count,expires_at)
   VALUES(${bucketHash},${formType},now(),1,now()+make_interval(secs=>${windowSeconds}))
   ON CONFLICT (bucket_hash) DO UPDATE SET
     count=CASE WHEN rate_limit_buckets.expires_at<=now() THEN 1 ELSE rate_limit_buckets.count+1 END,
     window_start=CASE WHEN rate_limit_buckets.expires_at<=now() THEN now() ELSE rate_limit_buckets.window_start END,
     expires_at=CASE WHEN rate_limit_buckets.expires_at<=now() THEN now()+make_interval(secs=>${windowSeconds}) ELSE rate_limit_buckets.expires_at END
   RETURNING count)
  SELECT count FROM upsert`;}
 catch(e){if(!isPreview)throw e;markBroken(e);return null;}
 return rows[0].count;
}
export async function clearRateLimitBucket(bucketHash){
 const s=getSql();if(!s)return;
 await ensureRateTable(s);
 await s`DELETE FROM rate_limit_buckets WHERE bucket_hash=${bucketHash}`;
}
