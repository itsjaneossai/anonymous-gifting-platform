import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Gift, LogOut, Wallet, Landmark, ShieldCheck } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

const money=(minor,currency)=>new Intl.NumberFormat(undefined,{style:'currency',currency:currency==='USDC'?'USD':currency,maximumFractionDigits:2}).format(Number(minor)/(currency==='USDC'?1000000:100))+(currency==='USDC'?' USDC':'');
export default function Dashboard(){
 const [loading,setLoading]=useState(true);
 const [user,setUser]=useState(null);
 const [profile,setProfile]=useState(null);
 const [gifts,setGifts]=useState([]);
 const [error,setError]=useState('');
 useEffect(()=>{
  let active=true;
  async function load(){
   if(!isSupabaseConfigured){setError('Your dashboard needs the Supabase connection first.');setLoading(false);return;}
   const {data:{user:current},error:authError}=await supabase.auth.getUser();
   if(authError||!current){window.location.replace('/create');return;}
   const [{data:profileData,error:profileError},{data:giftData,error:giftError}]=await Promise.all([
    supabase.from('profiles').select('username,display_name,is_published,theme').eq('id',current.id).single(),
    supabase.from('gifts').select('id,amount_minor,currency,message,status,created_at,sender_label').eq('recipient_user_id',current.id).order('created_at',{ascending:false}).limit(100)
   ]);
   if(!active)return;
   if(profileError||giftError){setError('We could not load your dashboard. Please refresh and try again.');}
   else if(profileData && !profileData.is_published){window.location.replace('/create');return;}
   else{setUser(current);setProfile(profileData);setGifts(giftData||[]);}
   setLoading(false);
  }
  load();
  return()=>{active=false;};
 },[]);
 const signOut=async()=>{await supabase.auth.signOut();window.location.assign('/');};
 const confirmed=gifts.filter(gift=>['confirmed','available','claimed'].includes(gift.status));
 const totals=confirmed.reduce((acc,gift)=>({...acc,[gift.currency]:(acc[gift.currency]||0)+Number(gift.amount_minor)}),{});
 if(loading)return <main className="journey-page"><p>Loading your little corner…</p></main>;
 if(error)return <main className="journey-page"><a className="back-link" href="/"><ArrowLeft size={16}/> Home</a><div className="journey-notice"><strong>Dashboard unavailable</strong><p>{error}</p></div></main>;
 return <main className="journey-page dashboard-page">
  <div className="dashboard-top"><div><div className="journey-kicker"><Gift size={16}/> YOUR LITTLE CORNER</div><h1>Hello, <em>{profile?.display_name||'there'}.</em></h1><p className="journey-lead">Here are the thoughtful surprises sent your way.</p></div><button className="dashboard-signout" onClick={signOut}><LogOut size={15}/> Sign out</button></div>
  <div className="dashboard-link-card"><div><span className="dashboard-overline">YOUR PUBLIC PAGE</span><strong>{window.location.origin}/@{profile?.username}</strong><small>{profile?.is_published?'Your page is published':'Your page is not published yet'}</small></div><a href={'/@'+encodeURIComponent(profile?.username||'')}><ArrowUpRight size={17}/></a></div>
  <section className="dashboard-section"><div className="dashboard-section-heading"><div><span className="dashboard-overline">GIFT OVERVIEW</span><h2>Your gifts</h2></div><span>{confirmed.length} confirmed</span></div>
   {Object.keys(totals).length?<div className="gift-total-grid">{Object.entries(totals).map(([currency,total])=><article key={currency}><span>{currency} received</span><strong>{money(total,currency)}</strong></article>)}</div>:<div className="dashboard-empty"><Gift size={25}/><strong>Your first surprise is on its way.</strong><p>When someone sends you a gift, it will appear here.</p></div>}
   <div className="gift-history">{gifts.map(gift=><article className="gift-history-item" key={gift.id}><div className="gift-history-icon"><Gift size={18}/></div><div className="gift-history-copy"><strong>{money(gift.amount_minor,gift.currency)}</strong><span>{gift.message||'A little gift, just because.'}</span><small>{new Date(gift.created_at).toLocaleDateString()} · {gift.sender_label}</small></div><span className={'gift-status '+gift.status}>{gift.status}</span></article>)}</div>
  </section>
  <section className="dashboard-section"><div className="dashboard-section-heading"><div><span className="dashboard-overline">RECIPIENT-CONTROLLED</span><h2>Withdrawals</h2></div></div>
   <div className="withdrawal-options"><article><Landmark size={22}/><strong>Bank account</strong><p>Fiat payout setup will appear here once the payment provider approves recipient payouts.</p><span>Not connected</span></article><article><Wallet size={22}/><strong>Your crypto wallet</strong><p>USDC wallet claims will be added after the privacy and smart-contract design is reviewed.</p><span>Not connected</span></article></div>
   <p className="dashboard-privacy"><ShieldCheck size={15}/> Sender identity and payment details are never shown in this dashboard.</p>
  </section>
 </main>;
}
