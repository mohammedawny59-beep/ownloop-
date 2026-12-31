export const siteUrl=()=>process.env.VERCEL_ENV==='production'?'https://ownloop.vercel.app':(process.env.NEXT_PUBLIC_SITE_URL||'https://ownloop.vercel.app');
