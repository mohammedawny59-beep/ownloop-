import {getListings,profitability,priceMultiple} from '@/lib/listings';import {notFound} from 'next/navigation';
export const dynamic='force-dynamic';
const money=v=>v==null?'Not disclosed':'$'+Number(v).toLocaleString();
export default async function Detail({params}){const {slug}=await params;const b=(await getListings()).find(x=>x.slug===slug);if(!b)notFound();
 const m=priceMultiple(b);
 const rows=[['Category',b.category],['Status',profitability(b)],['Asking price',money(b.askingPrice)],['Price multiple',m?m.toFixed(1)+'x annual profit':'Not disclosed'],['Monthly revenue',money(b.monthlyRevenue)],['Annualized revenue run-rate',b.monthlyRevenue==null?'Not disclosed':money(b.monthlyRevenue*12)+' (monthly × 12)'],['Monthly profit',money(b.monthlyProfit)],['Users',b.users==null?'Not disclosed':Number(b.users).toLocaleString()],['Founded',b.foundedYear??'Not disclosed'],['Reason for selling',b.reasonForSelling||'Not disclosed'],['Monthly expenses',money(b.monthlyExpenses)],['Weekly hours required',b.weeklyHours??'Not disclosed'],['Growth',b.growthRate||'Not disclosed']];
 return(<section className="section">{b.demo&&<span className="badge">DEMO – NOT A REAL BUSINESS</span>}<h2>{b.name}</h2><p style={{lineHeight:1.7,maxWidth:760}}>{b.description}</p><div className="cards">{rows.map(([k,v])=>(<div className="card" key={k}><strong>{k}</strong><p>{v}</p></div>))}</div>
 <p style={{marginTop:24}}>{b.demo
   ?<><button className="btn ghost" disabled aria-disabled="true">Contact seller (disabled for DEMO)</button> <span>This is a demo listing, not a real business.</span></>
   :<a className="btn primary" href={'/contact/'+b.slug}>Contact seller via Ownloop</a>}</p>
 <p>Seller contact details are never published. Ownloop only makes introductions; do your own due diligence.</p></section>);}
