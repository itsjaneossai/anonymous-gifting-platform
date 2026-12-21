import { useState } from 'react';
import { ArrowLeft, Heart, Link2, ShieldCheck, Search } from 'lucide-react';

const initialRecipient=new URLSearchParams(window.location.search).get('recipient')||'';

function normaliseRecipient(input){
 const value=input.trim();
 try{
  if(value.includes('/@'))return decodeURIComponent(value.split('/@').pop().split(/[?#/]/)[0]);
 }catch{return '';}
 return value.replace(/^@/,'').replace(/\/$/,'');
}

export default function SendGift(){
 const [recipient,setRecipient]=useState(initialRecipient);
 const [error,setError]=useState('');
 const lookup=(event)=>{
  event.preventDefault();
  const username=normaliseRecipient(recipient);
  if(!/^[A-Za-z0-9_]{3,24}$/.test(username)){setError('Enter a valid Little Happiness username or a link ending in /@username.');return;}
  window.location.assign('/@'+encodeURIComponent(username));
 };
 return <main className="journey-page send-flow">
  <a className="back-link" href="/"><ArrowLeft size={16}/> Back to Little Happiness</a>
  <div className="journey-kicker"><Heart size={16}/> THE JOY IS IN THE GIVING</div>
  <h1>Send a little<br/><em>happiness.</em></h1>
  <p className="journey-lead">Enter the recipient’s Little Happiness link or username. You don’t need an account to give.</p>
  <form className="recipient-lookup" onSubmit={lookup}>
   <label htmlFor="recipient-link">Recipient’s page link or username</label>
   <div className="recipient-input"><Link2 size={19}/><input id="recipient-link" value={recipient} onChange={e=>{setRecipient(e.target.value);setError('');}} placeholder="littlehappiness.com/@theirname" required/><button type="submit" aria-label="Find recipient"><Search size={18}/></button></div>
   {error&&<p className="lookup-message" role="alert">{error}</p>}
   <p className="lookup-note"><ShieldCheck size={15}/> You won’t be asked to create an account to send a gift.</p>
  </form>
  <div className="journey-notice"><strong>Secure checkout is being connected.</strong><p>Once a recipient page is published and payment providers are approved, you’ll be able to choose a gift amount, currency and payment method here. No sender identity is displayed to the recipient.</p></div>
 </main>;
}
