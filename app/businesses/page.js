import {getListings,profitability} from '@/lib/listings';
export const dynamic='force-dynamic';
export const metadata={title:'Businesses for Sale | Ownloop',description:'Browse online businesses listed for sale on Ownloop.',alternates:{canonical:'/businesses'}};
const money=v=>v==null?'—':'$'+Number(v).toLocaleString();
export default async function Businesses({searchParams}){
 const sp=await searchParams;const q=(sp.q||'').toLowerCase(),cat=sp.category||'',maxPrice=Number(sp.maxPrice)||Infinity,minRev=Number(sp.minRevenue)||0,prof=sp.profitability||'',sort=sp.sort||'newest';
 let items=await getListings();
 items=items.filter(b=>(!q||(b.name+' '+b.description+' '+b.category).toLowerCase().includes(q))&&(!cat||b.category===cat)&&b.askingPrice<=maxPrice&&(b.monthlyRevenue||0)>=minRev&&(!prof||profitability(b)===prof));
 items.sort((a,b)=>sort==='price-asc'?a.askingPrice-b.askingPrice:sort==='price-desc'?b.askingPrice-a.askingPrice:new Date(b.createdAt)-new Date(a.createdAt));
 return(<section className="section"><p className="eyebrow">Marketplace</p><h2>Businesses for sale</h2>
 <form className="filters" method="get"><input name="q" placeholder="Search name or keyword" defaultValue={sp.q||''}/><select name="category" defaultValue={cat}><option value="">All categories</option>{['SaaS','E-commerce','Website / Online Business','Mobile App','Digital Business'].map(c=><option key={c}>{c}</option>)}</select><input name="maxPrice" type="number" placeholder="Max price" defaultValue={sp.maxPrice||''}/><input name="minRevenue" type="number" placeholder="Min monthly revenue" defaultValue={sp.minRevenue||''}/><select name="profitability" defaultValue={prof}><option value="">Any profitability</option><option>Profitable</option><option>Revenue Generating</option><option>Pre-Revenue</option></select><select name="sort" defaultValue={sort}><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select><button className="btn primary">Filter</button></form>
 {items.length===0?<div className="card"><h3>No businesses match yet</h3><p>Try widening your filters, or tell us what you want to buy.</p><a className="btn primary" href="/#forms">Tell us what you want</a></div>:
 <div className="cards">{items.map(b=>(<article className="card" key={b.id}>{b.demo&&<span className="badge">DEMO – NOT A REAL BUSINESS</span>}<h3>{b.name}</h3><p>{b.category} · {profitability(b)}</p><p><strong>{money(b.askingPrice)}</strong> asking</p><p>Revenue {money(b.monthlyRevenue)}/mo · Profit {money(b.monthlyProfit)}/mo</p><a className="btn primary" href={'/businesses/'+b.slug}>View business</a></article>))}</div>}
 </section>);}
