export default function sitemap(){const b=process.env.NEXT_PUBLIC_SITE_URL||'https://ownloop.vercel.app';return['','/terms','/privacy','/disclaimer'].map(p=>({url:b+p,lastModified:new Date()}));}
