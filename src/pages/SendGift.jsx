import { useState } from 'react';
import { ArrowLeft, Heart, Link2, ShieldCheck, Search } from 'lucide-react';

const initialRecipient=new URLSearchParams(window.location.search).get('recipient')||'';

export default function SendGift(){
 const [recipient,setRecipient]=useState(initialRecipient);
 const [error,setError]=useState('');
 const lookup=(event)=>{event.preventDefault();const value=recipient.trim().replace(/^@/,'');if(!value){setError('Enter the recipient’s public Little Happiness link or username.');return;}setError('“@'+value+'” is ready to look up, but public pages and secure checkout are not live until publishing and payments are connected.');};
 return <main className="journey-page send-flow">
  <a className="back-link" href="/"><ArrowLeft size={16}/> Back to Little Happiness</a>
  <div className="journey-kicker"><Heart size={16}/> THE JOY IS IN THE GIVING</div>
  <h1>Send a little<br/><em>happiness.</em></h1>
  <p className="journey-lead">Enter the recipient’s Little Happiness link or username. You don’t need an account to give.</p>
  <form className="recipient-lookup" onSubmit={lookup}>
   <label htmlFor="recipient-link">Recipient’s page link or username</label>
   <div className="recipient-input"><Link2 size={19}/><input id="recipient-link" value={recipient} onChange={e=>{setRecipient(e.target.value);setError('');}} placeholder="littlehappiness.com/@theirname" required/><button type="submit" aria-label="Find recipient"><Search size={18}/></button></div>
   {error&&<p className="lookup-message" role="status">{error}</p>}
   <p className="lookup-note"><ShieldCheck size={15}/> You won’t be asked to create an account to send a gift.</p>
  </form>
  <div className="sender-steps"><article><span>01</span><h2>Find their page</h2><p>Open the personal link they shared with you.</p></article><article><span>02</span><h2>Choose your gift</h2><p>Select an available currency and amount, then add an optional message.</p></article><article><span>03</span><h2>Give anonymously</h2><p>Complete secure checkout. Your identity and payment details stay private from the recipient.</p></article></div>
  <div className="journey-notice"><strong>Gifting is not live yet.</strong><p>This sender journey is ready to receive a published recipient page. Recipient lookup, payment verification and payouts still need the backend and an approved payment-provider setup.</p></div>
 </main>;
}