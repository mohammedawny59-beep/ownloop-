import {NextResponse} from 'next/server';import crypto from 'crypto';
import {validate} from '@/lib/validate';import {insertSubmission,listSubmissions} from '@/lib/db';
import {getListings} from '@/lib/listings';import {rateLimit,clientIp} from '@/lib/ratelimit';
const norm=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
export async function POST(req){
 let b;try{b=await req.json();}catch{b=null;}
 // Persistent rate limit per form type + IP: 10 attempts / 10 minutes,
 // counting successes and failures. Fails closed if the database is down.
 const formType=['sell','buy','partner','contact'].includes(b?.type)?b.type:'unknown';
 const rl=await rateLimit({formType:'submit-'+formType,ip:clientIp(req),limit:10,windowMs:600000});
 if(rl.unavailable)return NextResponse.json({error:'Service temporarily unavailable. Please try again shortly.'},{status:503});
 if(!rl.allowed)return NextResponse.json({error:'Too many submissions. Please try again later.'},{status:429});
 if(!b||typeof b!=='object')return NextResponse.json({error:'Invalid request.'},{status:400});
 if(b.companyWebsite)return NextResponse.json({ok:true}); // honeypot
 const {errors,payload}=validate(b.type,b);
 if(Object.keys(errors).length)return NextResponse.json({errors},{status:422});
 if(b.type==='contact'){
   const listing=(await getListings()).find(x=>x.slug===payload.listingSlug);
   if(!listing||listing.demo)return NextResponse.json({errors:{listingSlug:'This listing cannot be contacted.'}},{status:422});
   payload.listingName=listing.name;
 }
 const existing=await listSubmissions();
 const day=86400000,now=Date.now();
 // Duplicate guard is per project/listing, not per email: the same seller
 // may submit different projects on the same day.
 const dup=existing.some(r=>{
   if(r.type!==b.type||r.payload?.email!==payload.email||now-new Date(r.createdAt).getTime()>=day)return false;
   if(b.type==='sell')return norm(r.payload.businessName)===norm(payload.businessName)||norm(r.payload.businessWebsite)===norm(payload.businessWebsite);
   if(b.type==='contact')return r.payload.listingSlug===payload.listingSlug;
   return norm(r.payload.description)===norm(payload.description);
 });
 if(dup)return NextResponse.json({error:'We already received this submission today.'},{status:409});
 await insertSubmission({id:crypto.randomUUID(),type:b.type,status:'new',payload,createdAt:new Date().toISOString()});
 return NextResponse.json({ok:true});
}
