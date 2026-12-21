import { useState } from 'react';
import { ArrowLeft, Gift, Heart, Link2, Search, ShieldCheck, LockKeyhole } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';

const initialRecipient=new URLSearchParams(window.location.search).get('recipient')||'';
const supportedCurrencies=(import.meta.env.VITE_FIAT_CURRENCIES||'NGN').split(',').map(value=>value.trim().toUpperCase()).filter(value=>['NGN','USD','GBP','EUR'].includes(value));
function normaliseRecipient(input){
 const value=input.trim();
 try{if(value.includes('/@'))return decodeURIComponent(value.split('/@').pop().split(/[?#/]/)[0]);}catch{return '';}
 return value.replace(/^@/,'').replace(/\/$/,'');
}

export default function SendGift(){
 const [recipient,setRecipient]=useState(initialRecipient);
 const [amount,setAmount]=useState('2500');
 const [currency,setCurrency]=useState(supportedCurrencies[0]||'NGN');
 const [email,setEmail]=useState('');
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [info,setInfo]=useState('');
 const lookup=(event)=>{
  event.preventDefault();
  const username=normaliseRecipient(recipient);
  if(!/^[A-Za-z0-9_]{3,24}$/.test(username)){setError('Enter a valid Little Happiness username or a link ending in /@username.');return;}
  window.location.assign('/@'+encodeURIComponent(username));
 };
 const checkout=async(event)=>{
  event.preventDefault();setError('');setInfo('');
  if(!isSupabaseConfigured){setError('Secure checkout is not connected yet. The Supabase project must be configured before a payment can start.');return;}
  if(!/^[A-Za-z0-9_]{3,24}$/.test(recipient)){setError('Enter the recipient username first.');return;}
  const numeric=Number(amount);
  if(!Number.isFinite(numeric)||numeric<100||Math.round(numeric*100)!==numeric*100){setError('Enter an amount of at least 100 with no more than two decimal places.');return;}
  setBusy(true);
  try{
   const {data,error}=await supabase.functions.invoke('create-fiat-checkout',{body:{username:recipient,email:email.trim(),amount:numeric,currency,message:message.trim()}});
   if(error)throw error;
   if(!data?.checkoutUrl)throw new Error(data?.error||'The payment provider did not return a checkout link.');
   window.location.assign(data.checkoutUrl);
  }catch(err){setError(err?.message||'We could not start checkout. Please try again.');setBusy(false);}
 };
 if(!initialRecipient)return <main className="journey-page send-flow">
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
  <div className="journey-notice"><strong>Giving starts with a recipient link.</strong><p>Find their page first. You’ll be able to choose an amount and add a message there.</p></div>
 </main>;
 return <main className="journey-page send-flow">
  <a className="back-link" href={'/@'+encodeURIComponent(recipient)}><ArrowLeft size={16}/> Back to recipient page</a>
  <div className="journey-kicker"><Gift size={16}/> A THOUGHTFUL LITTLE SURPRISE</div>
  <h1>Send a little<br/><em>happiness.</em></h1>
  <p className="journey-lead">Choose your gift and leave a note. Your identity stays hidden from the recipient.</p>
  <form className="gift-checkout-form" onSubmit={checkout}>
   <label>Gift amount<div className="amount-entry"><span>{currency==='NGN'?'₦':currency==='USD'?'$':currency==='GBP'?'£':'€'}</span><input required type="number" min="100" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)}/><select aria-label="Currency" value={currency} onChange={e=>setCurrency(e.target.value)}>{supportedCurrencies.map(code=><option key={code} value={code}>{code}</option>)}</select></div></label>
   <label>Email for your payment receipt<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label>
   <small className="field-explanation">Your email is shared with the payment provider for checkout and receipts. It is never shown to the recipient. Currency options appear only when enabled for this checkout.</small>
   <label>A message (optional)<textarea maxLength="500" rows="4" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write something lovely…"/></label>
   <div className="checkout-privacy"><LockKeyhole size={16}/><span>The recipient sees your gift amount and message, not your email or payment details. Card/bank details are entered on the payment provider’s secure checkout page.</span></div>
   <button className="button-primary create-submit" type="submit" disabled={busy||!isSupabaseConfigured}>{busy?'Opening secure checkout…':'Continue to secure payment'} <Gift size={17}/></button>
   {!isSupabaseConfigured&&<div className="backend-notice"><strong>Checkout is not connected yet.</strong><span>Supabase and the payment provider's test credentials must be configured before payments can begin.</span></div>}
   {error&&<p className="auth-status warning" role="alert">{error}</p>}
   {info&&<p className="auth-status success" role="status">{info}</p>}
  </form>
 </main>;
}
