export default function Landing({eyebrow,title,intro,sections,faqs,cta,related}){
 const schema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))};
 return(<>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
 <section className="hero"><div><span className="badge">{eyebrow}</span><h1>{title}</h1><p>{intro}</p>
 <div className="actions"><a className="btn primary" href="/#forms">{cta}</a><a className="btn ghost" href="/">Back to Ownloop</a></div>
 <div className="trust"><span>Private submissions</span><span>Emails never published</span><span>Introductions only</span><span>No commissions</span></div></div>
 <aside className="panel"><h2>Clear, honest terms</h2><ul><li>Free during the initial launch.</li><li>We only introduce interested parties.</li><li>You negotiate and close independently, with your own escrow or lawyer if you choose.</li><li>We do not handle payments, verify revenue, or guarantee any business or person.</li></ul></aside></section>
 {sections.map(s=>(<section className="section" key={s.h}><h2>{s.h}</h2>{s.ps.map((p,i)=><p key={i}>{p}</p>)}{s.list&&<ul>{s.list.map(x=><li key={x}>{x}</li>)}</ul>}</section>))}
 <section className="section"><p className="eyebrow">FAQ</p><h2>Questions, answered plainly</h2><div className="cards">{faqs.map(f=>(<div className="card" key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>))}</div></section>
 <section className="section"><h2>Related paths</h2><div className="cats">{related.map(r=><a key={r.href} href={r.href}>{r.label}</a>)}</div>
 <p><a className="btn primary" href="/#forms">{cta}</a></p></section>
 </>);}
