import {NextResponse} from 'next/server';import crypto from 'crypto';
import {listSubmissions,updateStatus,deleteSubmission,updatePayload} from '@/lib/db';
import {rateLimit,clearRateLimit,clientIp} from '@/lib/ratelimit';
function auth(req){
 const p=process.env.ADMIN_PASSWORD,given=req.headers.get('x-admin-password')||'';
 if(!p||given.length!==p.length)return false;
 return crypto.timingSafeEqual(Buffer.from(given),Buffer.from(p));
}
// Failed admin auth attempts are rate-limited: 10 per 10 minutes per IP.
async function guard(req){
 if(auth(req)){await clearRateLimit({formType:'admin-auth',ip:clientIp(req)});return null;}
 const rl=await rateLimit({formType:'admin-auth',ip:clientIp(req),limit:10,windowMs:600000});
 if(rl.unavailable)return NextResponse.json({error:'Service temporarily unavailable.'},{status:503});
 if(!rl.allowed)return NextResponse.json({error:'Too many attempts. Please try again later.'},{status:429});
 return NextResponse.json({error:'Unauthorized'},{status:401});
}
export async function GET(req){const g=await guard(req);if(g)return g;return NextResponse.json({rows:await listSubmissions()});}
export async function PATCH(req){const g=await guard(req);if(g)return g;let body;try{body=await req.json();}catch{return NextResponse.json({error:'Invalid request'},{status:400});}const {id,status,listingStatus}=body||{};if(!id||typeof id!=='string')return NextResponse.json({error:'Missing id'},{status:422});
 if(listingStatus){if(!['pending','published','rejected','hidden'].includes(listingStatus))return NextResponse.json({error:'Bad listing status'},{status:422});
  if(listingStatus==='published'){const row=(await listSubmissions()).find(r=>r.id===id);if(!row||row.type!=='sell'||!row.payload?.publicListing)return NextResponse.json({error:'Seller did not consent to public listing'},{status:422});}
  await updatePayload(id,{listingStatus});return NextResponse.json({ok:true});}
 if(!['new','reviewed','contacted','archived'].includes(status))return NextResponse.json({error:'Bad status'},{status:422});
 await updateStatus(id,status);return NextResponse.json({ok:true});}
export async function DELETE(req){const g=await guard(req);if(g)return g;let body;try{body=await req.json();}catch{return NextResponse.json({error:'Invalid request'},{status:400});}const {id}=body||{};if(!id||typeof id!=='string')return NextResponse.json({error:'Missing id'},{status:422});await deleteSubmission(id);return NextResponse.json({ok:true});}
