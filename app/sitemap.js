import {getListings} from '@/lib/listings';
export const dynamic='force-dynamic';
export default async function sitemap(){const b=process.env.NEXT_PUBLIC_SITE_URL||'https://ownloop.vercel.app';
 const core=['','/businesses','/sell-online-business','/buy-online-business','/find-business-partner','/sell-saas','/sell-ecommerce-store','/terms','/privacy','/disclaimer'].map(p=>({url:b+p,lastModified:new Date()}));
 let listings=[];try{listings=(await getListings()).filter(x=>!x.demo).map(x=>({url:b+'/businesses/'+x.slug,lastModified:x.createdAt?new Date(x.createdAt):new Date()}));}catch(e){console.error('[ownloop] sitemap listings failed:',e);}
 return[...core,...listings];}
