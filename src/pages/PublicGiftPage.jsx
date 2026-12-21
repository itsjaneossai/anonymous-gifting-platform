import { useEffect, useState } from 'react';
import { ArrowLeft, Gift, ShieldCheck } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';

export default function PublicGiftPage({username}){
 const [profile,setProfile]=useState(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 useEffect(()=>{
  let active=true;
  async function load(){
   if(!isSupabaseConfigured){if(active){setError('This page is not connected yet.');setLoading(false);}return;}
   const {data,error}=await supabase.from('profiles').select('username,display_name,page_message,theme,avatar_path').eq('username',username).eq('is_published',true).maybeSingle();
   if(!active)return;
   if(error||!data)setError('We couldn’t find a published Little Happiness page with that username.');
   else setProfile(data);
   setLoading(false);
  }
  load();
  return()=>{active=false;};
 },[username]);
 if(loading)return <main className="journey-page"><p>Opening this little corner…</p></main>;
 if(error)return <main className="journey-page"><a className="back-link" href="/"><ArrowLeft size={16}/> Home</a><div className="journey-notice"><strong>Page unavailable</strong><p>{error}</p></div></main>;
 return <main className="public-gift-page">
  <a className="back-link" href="/"> <ArrowLeft size={16}/> Little Happiness</a>
  <section className={'public-recipient-card preview-'+profile.theme}>
   <div className="preview-avatar"><Gift size={27}/></div>
   <p className="preview-label">A LITTLE HAPPINESS</p>
   <h1>{profile.display_name}</h1>
   <p>{profile.page_message||'A little space for thoughtful surprises.'}</p>
   <span className="preview-handle">@{profile.username}</span>
   <a className="button-primary" href={'/send?recipient='+encodeURIComponent(profile.username)}><Gift size={18}/> Send a little happiness</a>
   <p className="public-privacy"><ShieldCheck size={15}/> Gifts are shown without revealing sender identity.</p>
  </section>
 </main>;
}
