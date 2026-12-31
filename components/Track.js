'use client';
import {useEffect,useRef} from 'react';
import {track} from '@vercel/analytics';
// Analytics events carry only public, non-personal fields (slug/category/flags).
export function TrackView({event,props}){const sent=useRef(false);useEffect(()=>{if(!sent.current){sent.current=true;track(event,props);}},[event,props]);return null;}
export function TrackLink({href,event,props,className,children}){return(<a className={className} href={href} onClick={()=>track(event,props)}>{children}</a>);}
export function FilterForm({sp,categories}){
 function onSubmit(e){const fd=new FormData(e.currentTarget);
  track('marketplace_filter',{category:fd.get('category')||'all',profitability:fd.get('profitability')||'any',sort:fd.get('sort')||'newest',has_query:!!String(fd.get('q')||'').trim()});}
 return(<form className="filters" method="get" onSubmit={onSubmit}>
  <input name="q" placeholder="Search name, keyword or reason" defaultValue={sp.q||''}/>
  <select name="category" defaultValue={sp.category||''}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select>
  <input name="minPrice" type="number" min="0" placeholder="Min price" defaultValue={sp.minPrice||''}/>
  <input name="maxPrice" type="number" min="0" placeholder="Max price" defaultValue={sp.maxPrice||''}/>
  <input name="minRevenue" type="number" min="0" placeholder="Min monthly revenue" defaultValue={sp.minRevenue||''}/>
  <input name="maxRevenue" type="number" min="0" placeholder="Max monthly revenue" defaultValue={sp.maxRevenue||''}/>
  <input name="minProfit" type="number" min="0" placeholder="Min monthly profit" defaultValue={sp.minProfit||''}/>
  <input name="minUsers" type="number" min="0" placeholder="Min users" defaultValue={sp.minUsers||''}/>
  <select name="profitability" defaultValue={sp.profitability||''}><option value="">Any profitability</option><option>Profitable</option><option>Revenue Generating</option><option>Pre-Revenue</option></select>
  <select name="sort" defaultValue={sp.sort||'newest'}><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="profit-desc">Profit: high to low</option></select>
  <button className="btn primary">Filter</button>
 </form>);}
