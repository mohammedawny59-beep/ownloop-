"use client";
import {useState} from 'react';import {track} from '@vercel/analytics';
export default function ContactForm({slug,name}){
 const [state,setState]=useState({});
 async function submit(e){e.preventDefault();setState({loading:true});
  const fd=new FormData(e.currentTarget);
  const body={type:'contact',listingSlug:slug,consent:fd.get('consent')==='on',name:fd.get('name'),email:fd.get('email'),description:fd.get('description'),companyWebsite:fd.get('companyWebsite')};
  let r;try{r=await fetch('/api/submit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});}catch{setState({error:'Something went wrong. Please try again.'});return;}
  const d=await r.json().catch(()=>({}));
  if(!r.ok){setState({errors:d.errors||{},error:d.error||'Something went wrong. Please try again.'});return;}
  try{track('contact_submission',{slug});}catch{}setState({ok:true});}
 if(state.ok)return(<div className="success" role="status"><h3>Message received</h3><p>Thanks — Ownloop will introduce you to the seller of {name} by email. Your email is never published.</p></div>);
 const er=state.errors||{};
 return(<form onSubmit={submit} noValidate style={{display:'grid',gap:16,maxWidth:640}}>
  <input name="companyWebsite" tabIndex="-1" autoComplete="off" className="hp" aria-hidden="true"/>
  <label className="field"><span>Your name *</span><input name="name" required/>{er.name&&<em>{er.name}</em>}</label>
  <label className="field"><span>Email address *</span><input name="email" type="email" required/>{er.email&&<em>{er.email}</em>}</label>
  <label className="field"><span>Message to the seller of {name} *</span><textarea name="description" required rows="5" placeholder="Introduce yourself, your budget and timeline, and any questions."/>{er.description&&<em>{er.description}</em>}</label>
  <label className="consent"><input type="checkbox" name="consent" required/> I agree to be contacted about this listing and accept the Terms and Privacy Policy.</label>
  {er.consent&&<em className="err">{er.consent}</em>}
  {state.error&&<p className="err" role="alert">{state.error}</p>}
  <button className="btn primary" disabled={state.loading}>{state.loading?'Sending…':'Contact seller via Ownloop'}</button>
 </form>);
}
