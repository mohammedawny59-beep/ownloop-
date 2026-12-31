import {listSubmissions} from './db';
export const slugify=s=>String(s||'business').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'business';
export const demos=[
{name:'InvoiceFlow Demo',category:'SaaS',askingPrice:85000,monthlyRevenue:4200,monthlyProfit:2600,users:340,foundedYear:2022,reasonForSelling:'Founder moving to a new project',monthlyExpenses:1600,weeklyHours:6,growthRate:'8% MoM',description:'DEMO invoicing SaaS for small businesses with recurring subscriptions.'},
{name:'TaskNest Demo',category:'SaaS',askingPrice:18000,monthlyRevenue:0,monthlyProfit:0,users:1200,foundedYear:2024,reasonForSelling:'No time to monetize',monthlyExpenses:220,weeklyHours:3,growthRate:'12% user growth',description:'DEMO task app with users but no revenue yet.'},
{name:'TrailGear Demo Store',category:'E-commerce',askingPrice:62000,monthlyRevenue:7800,monthlyProfit:2100,users:null,foundedYear:2021,reasonForSelling:'Relocating',monthlyExpenses:5700,weeklyHours:10,growthRate:null,description:'DEMO niche outdoor gear store.'},
{name:'FitMinutes Demo',category:'Mobile App',askingPrice:34000,monthlyRevenue:1100,monthlyProfit:700,users:8500,foundedYear:2023,reasonForSelling:'Focus on main job',monthlyExpenses:400,weeklyHours:4,growthRate:'5% MoM',description:'DEMO mobile fitness app.'},
{name:'CaptionAI Demo',category:'Digital Business',askingPrice:120000,monthlyRevenue:6500,monthlyProfit:3900,users:920,foundedYear:2023,reasonForSelling:'Portfolio exit',monthlyExpenses:2600,weeklyHours:8,growthRate:'15% MoM',description:'DEMO AI caption tool with monthly subscriptions.'},
{name:'LocalLeads Demo',category:'Website / Online Business',askingPrice:25000,monthlyRevenue:900,monthlyProfit:500,users:210,foundedYear:2022,reasonForSelling:'Seeking partner instead of full exit',monthlyExpenses:400,weeklyHours:5,growthRate:null,description:'DEMO project seeking a partner or investor.'}].map((d,i)=>({...d,id:'demo-'+(i+1),slug:slugify(d.name),demo:true,createdAt:new Date(Date.now()-i*86400000).toISOString()}));
export function profitability(b){if((b.monthlyProfit||0)>0)return'Profitable';if((b.monthlyRevenue||0)>0)return'Revenue Generating';return'Pre-Revenue';}
export async function getListings(){
 let rows=[];try{rows=await listSubmissions();}catch{rows=[];}
 const real=rows.filter(r=>r.type==='sell'&&r.payload?.publicListing&&r.payload?.listingStatus==='published').map(r=>({id:r.id,slug:slugify(r.payload.businessName)+'-'+r.id.slice(0,6),name:r.payload.businessName,category:r.payload.category,askingPrice:r.payload.askingPrice,monthlyRevenue:r.payload.monthlyRevenue,monthlyProfit:r.payload.monthlyProfit,users:r.payload.users,foundedYear:r.payload.foundedYear,reasonForSelling:r.payload.reasonForSelling,monthlyExpenses:r.payload.monthlyExpenses,weeklyHours:r.payload.weeklyHours,growthRate:r.payload.growthRate,description:r.payload.description,createdAt:r.createdAt,demo:false}));
 const showDemo=process.env.VERCEL_ENV==='preview'||process.env.NEXT_PUBLIC_DEMO_LISTINGS==='1';
 return showDemo?[...demos,...real]:real;
}
