import {getListings,profitability,priceMultiple} from '@/lib/listings';import {notFound} from 'next/navigation';
import {TrackView} from '@/components/Track';
export async function generateMetadata({params}){const {slug}=await params;const b=(await getListings()).find(x=>x.slug===slug);
 if(!b)return{title:'Business not found | Ownloop',robots:{index:false,follow:false}};
 const title=`${b.name} for Sale | Ownloop`;
 const description=(b.description||'').slice(0,155)||`Online business for sale on Ownloop.`;
 return{title,description,alternates:{canonical:'/businesses/'+b.slug},
  robots:b.demo?{index:false,follow:false}:undefined,
  openGraph:{title,description,type:'website',url:'/businesses/'+b.slug},
  twitter:{card:'summary',title,description}};}
export const dynamic='force-dynamic';
const money=v=>v==null?'Not disclosed':'$'+Number(v).toLocaleString();
export default async function Detail({params}){const {slug}=await params;const b=(await getListings()).find(x=>x.slug===slug);if(!b)notFound();
 const m=priceMultiple(b);
 const rows=[['Category',b.category],['Status',profitability(b)],['Asking price',money(b.askingPrice)],['Price multiple',m?m.toFixed(1)+'x annual profit':'Not disclosed'],['Monthly revenue',money(b.monthlyRevenue)],['Annualized revenue run-rate',b.monthlyRevenue==null?'Not disclosed':money(b.monthlyRevenue*12)+' (monthly × 12)'],['Monthly profit',money(b.monthlyProfit)],['Users',b.users==null?'Not disclosed':Number(b.users).toLocaleString()],['Founded',b.foundedYear??'Not disclosed'],['Reason for selling',b.reasonForSelling||'Not disclosed'],['Monthly expenses',money(b.monthlyExpenses)],['Weekly hours required',b.weeklyHours??'Not disclosed'],['Growth',b.growthRate||'Not disclosed']];
 const schema=b.demo?null:{'@context':'https://schema.org','@type':'Product',name:b.name,description:b.description,category:b.category,offers:{'@type':'Offer',price:b.askingPrice,priceCurrency:'USD',availability:'https://schema.org/InStock',url:(process.env.NEXT_PUBLIC_SITE_URL||'https://ownloop.vercel.app')+'/businesses/'+b.slug}};
 return(<section className="section"><TrackView event="listing_view" props={{slug:b.slug,category:b.category,demo:!!b.demo}}/>{schema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>}{b.demo&&<span className="badge">DEMO – NOT A REAL BUSINESS</span>}<h2>{b.name}</h2><p style={{lineHeight:1.7,maxWidth:760}}>{b.description}</p><div className="cards">{rows.map(([k,v])=>(<div className="card" key={k}><strong>{k}</strong><p>{v}</p></div>))}</div>
 <p style={{marginTop:24}}>{b.demo
   ?<><button className="btn ghost" disabled aria-disabled="true">Contact seller (disabled for DEMO)</button> <span>This is a demo listing, not a real business.</span></>
   :<a className="btn primary" href={'/contact/'+b.slug}>Contact seller via Ownloop</a>}</p>
 <p>Seller contact details are never published. Ownloop only makes introductions; do your own due diligence.</p></section>);}
