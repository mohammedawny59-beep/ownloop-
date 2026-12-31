import {getListings,profitability,priceMultiple,categories} from '@/lib/listings';
export const dynamic='force-dynamic';
export const metadata={title:'Businesses for Sale | Ownloop',description:'Browse online businesses listed for sale on Ownloop.',alternates:{canonical:'/businesses'}};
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
 return(<section className="section"><p className="eyebrow">Marketplace</p><h2>Businesses for sale</h2>
 <form className="filters" method="get">
  <input name="q" placeholder="Search name, keyword or reason" defaultValue={sp.q||''}/>
  <select name="category" defaultValue={cat}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select>
  <input name="minPrice" type="number" min="0" placeholder="Min price" defaultValue={sp.minPrice||''}/>
  <input name="maxPrice" type="number" min="0" placeholder="Max price" defaultValue={sp.maxPrice||''}/>
  <input name="minRevenue" type="number" min="0" placeholder="Min monthly revenue" defaultValue={sp.minRevenue||''}/>
  <input name="maxRevenue" type="number" min="0" placeholder="Max monthly revenue" defaultValue={sp.maxRevenue||''}/>
  <input name="minProfit" type="number" min="0" placeholder="Min monthly profit" defaultValue={sp.minProfit||''}/>
  <input name="minUsers" type="number" min="0" placeholder="Min users" defaultValue={sp.minUsers||''}/>
  <select name="profitability" defaultValue={prof}><option value="">Any profitability</option><option>Profitable</option><option>Revenue Generating</option><option>Pre-Revenue</option></select>
  <select name="sort" defaultValue={sort}><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="profit-desc">Profit: high to low</option></select>
  <button className="btn primary">Filter</button>
 </form>
 {items.length===0?<div className="card"><h3>No businesses match yet</h3><p>Try widening your filters, or tell us what you want to buy.</p><a className="btn primary" href="/#forms">Tell us what you want</a></div>:
 <div className="cards">{items.map(b=>{const m=priceMultiple(b);return(<article className="card" key={b.id}>{b.demo&&<span className="badge">DEMO – NOT A REAL BUSINESS</span>}<h3>{b.name}</h3><p>{b.category} · {profitability(b)}</p><p><strong>{money(b.askingPrice)}</strong> asking{m?` · ${m.toFixed(1)}x annual profit`:''}</p><p>Revenue {money(b.monthlyRevenue)}/mo · Profit {money(b.monthlyProfit)}/mo</p><p>Users {b.users==null?'—':Number(b.users).toLocaleString()} · {b.weeklyHours==null?'—':b.weeklyHours} hrs/week</p><a className="btn primary" href={'/businesses/'+b.slug}>View business</a></article>);})}</div>}
 </section>);}
