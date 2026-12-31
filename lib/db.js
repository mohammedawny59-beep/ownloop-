import fs from 'fs';import path from 'path';import {neon} from '@neondatabase/serverless';
import {demoRows} from './demos';
const file=path.join(process.cwd(),'data','submissions.json');
let sql=null,ready=false;
export const isPreview=process.env.VERCEL_ENV==='preview';
// Preview isolation: never fall back to the production DATABASE_URL.
// Preview uses PREVIEW_DATABASE_URL (separate Neon branch) if set, else
// an ephemeral in-memory store. DEMO projects seed into Preview only.
const mem=globalThis.__ownloopPreviewRows||(globalThis.__ownloopPreviewRows=[]);
function getSql(){const url=isPreview?process.env.PREVIEW_DATABASE_URL:process.env.DATABASE_URL;if(!url)return null;if(!sql)sql=neon(url);return sql;}
async function seedDemo(s){for(const r of demoRows()){await s`INSERT INTO submissions(id,type,status,payload,created_at) VALUES(${r.id},${r.type},${r.status},${JSON.stringify(r.payload)}::jsonb,${r.createdAt}) ON CONFLICT (id) DO NOTHING`;}}
function seedDemoMem(){for(const r of demoRows())if(!mem.some(x=>x.id===r.id))mem.push(r);}
async function ensure(){const s=getSql();if(!s){if(isPreview)seedDemoMem();return null;}if(ready)return s;
 await s`CREATE TABLE IF NOT EXISTS submissions(id TEXT PRIMARY KEY,type TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'new',payload JSONB NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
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
