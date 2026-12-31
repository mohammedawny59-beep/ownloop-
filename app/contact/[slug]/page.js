import {getListings} from '@/lib/listings';import {notFound} from 'next/navigation';
import ContactForm from '@/components/ContactForm';
export const dynamic='force-dynamic';
export default async function Contact({params}){const {slug}=await params;const b=(await getListings()).find(x=>x.slug===slug);if(!b)notFound();
 if(b.demo)return(<section className="section"><span className="badge">DEMO – NOT A REAL BUSINESS</span><h2>{b.name}</h2><p>This is a demo listing, so there is no seller to contact.</p><p><a className="btn primary" href="/businesses">Browse businesses</a></p></section>);
 return(<section className="section"><p className="eyebrow">Contact seller</p><h2>{b.name}</h2><p>Send a message through Ownloop. The seller&apos;s email is never published; we only make the introduction.</p><ContactForm slug={b.slug} name={b.name}/></section>);}
