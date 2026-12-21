import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock3, ShieldCheck } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';

export default function PaymentReturn(){
 const params=new URLSearchParams(window.location.search);
 const transactionId=params.get('transaction_id')||'';
 const txRef=params.get('tx_ref')||'';
 const [state,setState]=useState('checking');
 const [message,setMessage]=useState('Checking the payment provider’s confirmation. Please keep this page open.');
 useEffect(()=>{
  let active=true;
  async function verify(){
   if(params.get('status')==='cancelled'){if(active){setState('cancelled');setMessage('Checkout was cancelled. No gift has been confirmed.');}return;}
   if(!isSupabaseConfigured||!transactionId||!txRef){if(active){setState('pending');setMessage('We could not verify this return yet. Check your payment receipt before trying again. Do not submit another payment if you may already have been charged.');}return;}
   try{
    const {data,error}=await supabase.functions.invoke('verify-fiat-payment',{body:{transactionId,txRef}});
    if(error)throw error;
    if(!active)return;
    if(data?.verified){setState('success');setMessage(data.message||'Payment verified. Thank you for sending a little happiness.');}
    else{setState('pending');setMessage(data?.message||'Your payment is not confirmed yet. Please check your receipt before retrying.');}
   }catch{
    if(active){setState('pending');setMessage('We could not verify the payment just now. Your payment may still be processing. Check your receipt before retrying.');}
   }
  }
  verify();
  return()=>{active=false;};
 },[]);
 return <main className="journey-page payment-return">
  <a className="back-link" href="/"><ArrowLeft size={16}/> Back to Little Happiness</a>
  <div className="journey-kicker"><ShieldCheck size={16}/> SECURE PAYMENT STATUS</div>
  <section className={'payment-result '+state}>
   {state==='success'?<CheckCircle2 size={34}/>:<Clock3 size={34}/>}
   <h1>{state==='success'?'A little happiness, delivered.':state==='cancelled'?'Checkout cancelled.':'We’re checking your gift.'}</h1>
   <p>{message}</p>
   <small>A gift is only added to the recipient’s balance after server-side payment verification.</small>
  </section>
 </main>;
}
