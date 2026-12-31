import {getListings,profitability,priceMultiple,categories} from '@/lib/listings';
import {FilterForm,TrackLink} from '@/components/Track';
export const dynamic='force-dynamic';
export const metadata={title:'Businesses for Sale | Ownloop',description:'Browse online businesses listed for sale on Ownloop: SaaS, e-commerce stores, websites and apps. Free introductions, no commission.',alternates:{canonical:'/businesses'},openGraph:{title:'Businesses for Sale | Ownloop',description:'Browse online businesses listed for sale on Ownloop. Free introductions, no commission.',type:'website',url:'/businesses'},twitter:{card:'summary',title:'Businesses for Sale | Ownloop',description:'Browse online businesses listed for sale on Ownloop.'}};
const money=v=>v==null?'—':'$'+Number(v).toLocaleString();
const numParam=(v,fallback)=>{const n=Number(v);return v!==undefined&&v!==''&&Number.isFinite(n)&&n>=0?n:fallback;};
export default async function Businesses({searchParams}){
 const sp=await searchParams;
 const q=(sp.q||'').toLowerCase(),cat=sp.category||'',prof=sp.profitability||'',sort=sp.sort||'newest';
 const minPrice=numParam(sp.minPrice,0),maxPrice=numParam(sp.maxPrice,Infinity);
 const minRev=numParam(sp.minRevenue,0),maxRev=numParam(sp.maxRevenue,Infinity);
 const minProfit=numParam(sp.minProfit,0),minUsers=numParam(sp.minUsers,0);
 let items=await getListings();
 items=items.filter(b=>{
   const hay=[b.name,b.description,b.category,b.reasonForSelling,b.growthRate].filter(Boolean).join(' ').toLowerCase();
   return (!q||hay.includes(q))&&(!cat||b.category===cat)
     &&b.askingPrice>=minPrice&&b.askingPrice<=maxPrice
     &&(b.monthlyRevenue||0)>=minRev&&(b.monthlyRevenue||0)<=maxRev
     &&(b.monthlyProfit||0)>=minProfit&&(b.users||0)>=minUsers
     &&(!prof||profitability(b)===prof);
 });
 items.sort((a,b)=>sort==='price-asc'?a.askingPrice-b.askingPrice:sort==='price-desc'?b.askingPrice-a.askingPrice:sort==='profit-desc'?(b.monthlyProfit||0)-(a.monthlyProfit||0):new Date(b.createdAt)-new Date(a.createdAt));
 const real=items.filter(b=>!b.demo);const schema={'@context':'https://schema.org','@type':'ItemList',name:'Businesses for sale on Ownloop',itemListElement:real.map((b,i)=>({'@type':'ListItem',position:i+1,name:b.name,url:(process.env.NEXT_PUBLIC_SITE_URL||'https://ownloop.vercel.app')+'/businesses/'+b.slug}))};
 return(<section className="section"><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/><p className="eyebrow">Marketplace</p><h2>Businesses for sale</h2>
 <FilterForm sp={sp} categories={categories}/>
 {items.length===0?<div className="card"><h3>No businesses match yet</h3><p>Try widening your filters, or tell us what you want to buy.</p><a className="btn primary" href="/#forms">Tell us what you want</a></div>:
 <div className="cards">{items.map(b=>{const m=priceMultiple(b);return(<article className="card" key={b.id}>{b.demo&&<span className="badge">DEMO – NOT A REAL BUSINESS</span>}<h3>{b.name}</h3><p>{b.category} · {profitability(b)}</p><p><strong>{money(b.askingPrice)}</strong> asking{m?` · ${m.toFixed(1)}x annual profit`:''}</p><p>Revenue {money(b.monthlyRevenue)}/mo · Profit {money(b.monthlyProfit)}/mo</p><p>Users {b.users==null?'—':Number(b.users).toLocaleString()} · {b.weeklyHours==null?'—':b.weeklyHours} hrs/week</p><TrackLink className="btn primary" href={'/businesses/'+b.slug} event="listing_click" props={{slug:b.slug,category:b.category,demo:!!b.demo}}>View business</TrackLink></article>);})}</div>}
 </section>);}
