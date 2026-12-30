import {NextResponse} from 'next/server';import crypto from 'crypto';import {validate} from '@/lib/validate';import {insertSubmission,listSubmissions} from '@/lib/db';
const hits=new Map();
export async function POST(req){
 const ip=req.headers.get('x-forwarded-for')?.split(',')[0]||'local';const now=Date.now();const arr=(hits.get(ip)||[]).filter(t=>now-t<600000);
 if(arr.length>=5)return NextResponse.json({error:'Too many submissions. Please try again later.'},{status:429});
 let b;try{b=await req.json();}catch{return NextResponse.json({error:'Invalid request.'},{status:400});}
 if(b.companyWebsite)return NextResponse.json({ok:true}); // honeypot
 const {errors,payload}=validate(b.type,b);
 if(Object.keys(errors).length)return NextResponse.json({errors},{status:422});
 const existing=await listSubmissions();
 if(existing.some(r=>r.type===b.type&&r.payload.email===payload.email&&Date.now()-new Date(r.createdAt).getTime()<86400000))return NextResponse.json({error:'We already received a submission from this email today.'},{status:409});
 arr.push(now);hits.set(ip,arr);
 await insertSubmission({id:crypto.randomUUID(),type:b.type,status:'new',payload,createdAt:new Date().toISOString()});
 return NextResponse.json({ok:true});
}
