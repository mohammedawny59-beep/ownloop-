import {listPublishedSell} from './db';
import {demos,slugify} from './demos';
export {demos,slugify};
export function profitability(b){if((b.monthlyProfit||0)>0)return'Profitable';if((b.monthlyRevenue||0)>0)return'Revenue Generating';return'Pre-Revenue';}
export function priceMultiple(b){if(!b.askingPrice||!(b.monthlyProfit>0))return null;return b.askingPrice/(b.monthlyProfit*12);}
export async function getListings(){
 let rows=[];
 try{rows=await listPublishedSell();}catch(e){console.error('[ownloop] getListings database read failed:',e);rows=[];}
 const published=rows.filter(r=>r.type==='sell'&&r.payload?.publicListing&&r.payload?.listingStatus==='published')
  .map(r=>({id:r.id,slug:r.payload.slug||(slugify(r.payload.businessName)+'-'+r.id.slice(0,6)),name:r.payload.businessName,category:r.payload.category,askingPrice:r.payload.askingPrice,monthlyRevenue:r.payload.monthlyRevenue,monthlyProfit:r.payload.monthlyProfit,users:r.payload.users,foundedYear:r.payload.foundedYear,reasonForSelling:r.payload.reasonForSelling,monthlyExpenses:r.payload.monthlyExpenses,weeklyHours:r.payload.weeklyHours,growthRate:r.payload.growthRate,description:r.payload.description,createdAt:r.createdAt,demo:r.payload.demo===true}));
 if(process.env.VERCEL_ENV!=='preview')return published.filter(b=>!b.demo);
 if(!published.some(b=>b.demo)){console.error('[ownloop] no DEMO rows in Preview DB; using fixtures fallback.');return [...demos,...published];}
 return published;
}
export const categories=['SaaS','E-commerce','Website / Online Business','Mobile App','Digital Business'];
