import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Gift, ShieldCheck, Eye, CheckCircle2, LockKeyhole } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

const themes = [
 {value:'sunday-brunch',label:'Sunday Brunch'},
 {value:'emerald-affair',label:'Emerald Affair'},
 {value:'lavender-daydream',label:'Lavender Daydream'},
 {value:'quiet-edit',label:'The Quiet Edit'},
 {value:'coastal-day',label:'Coastal Day'},
 {value:'after-hours',label:'After Hours'},
 {value:'celestial',label:'Celestial'}
];

export default function CreatePage(){
 const [form,setForm]=useState({displayName:'',username:'',email:'',password:'',message:'',theme:'sunday-brunch'});
 const [mode,setMode]=useState('signup');
 const [preview,setPreview]=useState(false);
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState('');
 const [statusKind,setStatusKind]=useState('info');
 const backendReady=isSupabaseConfigured;
 const [showPassword,setShowPassword]=useState(false);
 const [published,setPublished]=useState(false);
 const [oauthUser,setOauthUser]=useState(null);
 useEffect(()=>{let active=true;if(isSupabaseConfigured){supabase.auth.getSession().then(async({data})=>{if(!active||!data.session?.user)return;const user=data.session.user;setOauthUser(user);const {data:profile}=await supabase.from('profiles').select('username,display_name,page_message,theme').eq('id',user.id).maybeSingle();if(!active)return;setForm(current=>({...current,displayName:profile?.display_name||user.user_metadata?.full_name||user.user_metadata?.name||'',username:profile?.username||'',message:profile?.page_message||'',theme:profile?.theme||'sunday-brunch',email:user.email||''}));});}return()=>{active=false;};},[]);
 const signInWithGoogle=async()=>{if(!isSupabaseConfigured){setStatus('Google sign-in is not connected yet.');setStatusKind('warning');return;}setBusy(true);setStatus('');try{const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin+'/create'}});if(error)throw error;}catch(error){setStatus(error?.message||'Google sign-in could not start. Please try again.');setStatusKind('warning');setBusy(false);}};
 const update=(key)=>(event)=>{const value=key==='username'?event.target.value.replace(/[^A-Za-z0-9_]/g,'').slice(0,24):event.target.value;setForm(current=>({...current,[key]:value}));setPreview(false);};
 const publish=async(user)=>{
  const {error}=await supabase.from('profiles').update({
   username:form.username.trim(),display_name:form.displayName.trim(),
   page_message:form.message.trim(),theme:form.theme,is_published:true,updated_at:new Date().toISOString()
  }).eq('id',user.id);
  if(error)throw error;
  setStatus('Your account is ready and your page has been published. Your public page link is /@'+form.username.trim()+'.');
  setStatusKind('success');
  setPublished(true);
 };
 const submit=async(event)=>{
  event.preventDefault();setStatus('');
  if(!isSupabaseConfigured){setStatus('Account creation is not connected yet. Add the Supabase project URL and anon key to Vercel environment variables, then apply the database migrations.');setStatusKind('warning');return;}
  setBusy(true);
  try{
   if(oauthUser){await publish(oauthUser);}
   else if(mode==='forgot'){
    const {error}=await supabase.auth.resetPasswordForEmail(form.email.trim(),{redirectTo:`${window.location.origin}/reset-password`});
    if(error)throw error;
    setStatus('If an account is registered with that email, a password-reset link will be sent. Check your inbox and spam folder.');setStatusKind('success');
   }else if(mode==='signup'){
    const {data,error}=await supabase.auth.signUp({email:form.email.trim(),password:form.password,options:{data:{username:form.username.trim(),display_name:form.displayName.trim(),page_message:form.message.trim(),theme:form.theme}}});
    if(error)throw error;
    if(data.user && Array.isArray(data.user.identities) && data.user.identities.length===0){
     setStatus('An account may already exist with this email. Try signing in or use Forgot password to regain access.');setStatusKind('warning');return;
    }
    if(data.session&&data.user){await publish(data.user);}
    else{setStatus('Account request received. Check your email to confirm your address, then return here and choose “I already have an account” to sign in and publish your page.');setStatusKind('success');}
   }else{
    const {data,error}=await supabase.auth.signInWithPassword({email:form.email.trim(),password:form.password});
    if(error)throw error;
    await publish(data.user);
   }
  }catch(error){
   setStatus(error?.message||'Something went wrong. Please try again.');
   setStatusKind('warning');
  }finally{setBusy(false);}
 };
 const previewTheme=({ 'sunday-brunch':'preview-warm','emerald-affair':'preview-emerald','lavender-daydream':'preview-lavender','quiet-edit':'preview-quiet','coastal-day':'preview-coastal','after-hours':'preview-afterhours','celestial':'preview-celestial' })[form.theme]||'preview-warm';
 return <main className="journey-page create-flow">
  <a className="back-link" href="/"><ArrowLeft size={16}/> Back to Little Happiness</a>
  <div className="journey-kicker"><Gift size={16}/> YOUR OWN LITTLE CORNER</div>
  <h1>Make a page<br/><em>that feels like you.</em></h1>
  <p className="journey-lead">Create your account, choose your page look and publish your own Little Happiness link.</p>
  <div className="create-layout">
   <form className="create-form" onSubmit={submit}>
    <div className="form-heading"><span>01 / YOUR PAGE</span><h2>{oauthUser?'Finish your page':mode==='signup'?'Create your page':mode==='forgot'?'Reset your password':'Sign in'}</h2><p>{oauthUser?'Choose your page username and personalise your public profile.':mode==='signup'?'Set up your account and personalise your public profile.':mode==='forgot'?'Enter your account email and we’ll send a reset link if it is registered.':'Sign in to publish or update your page.'}</p></div>
    {(mode==='signup'||oauthUser)&&<>
    <label>Display name<input required minLength="2" maxLength="40" value={form.displayName} onChange={update('displayName')} placeholder="What should people call you?" autoComplete="nickname"/></label>
    <label>Choose your page username<div className="username-field"><span>@</span><input required pattern="[A-Za-z0-9_]{3,24}" minLength="3" maxLength="24" value={form.username} onChange={update('username')} placeholder="yourname" autoComplete="username" title="Use 3–24 letters, numbers or underscores."/></div><small>3–24 letters, numbers or underscores. Availability is checked when the page is saved.</small></label>
    </>}
    {!oauthUser&&<label>Email address<input required type="email" value={form.email} onChange={update('email')} placeholder="you@example.com" autoComplete="email"/></label>}
    {mode!=='forgot'&&!oauthUser&&<label>Password<input required type={showPassword?'text':'password'} minLength={mode==='signup'?8:1} maxLength="72" value={form.password} onChange={update('password')} placeholder={mode==='signup'?'At least 8 characters':'Your password'} autoComplete={mode==='signup'?'new-password':'current-password'}/>{mode==='signup'&&<small>Use at least 8 characters.</small>}<button type="button" className="password-toggle" onClick={()=>setShowPassword(value=>!value)}>{showPassword?'Hide password':'Show password'}</button></label>}
    {mode==='signup'&&<>
    <label>A short message<textarea maxLength="180" rows="3" value={form.message} onChange={update('message')} placeholder="A little note for the people visiting your page…"/></label>
    <label>Page style<select value={form.theme} onChange={update('theme')}>{themes.map(theme=><option key={theme.value} value={theme.value}>{theme.label}</option>)}</select></label>
    </>}
    {!backendReady&&<div className="backend-notice" role="status"><strong>Account setup is not connected yet.</strong><span>The form is ready, but account creation needs the Supabase project URL, public key and database migrations. No account will be created until that connection is configured.</span></div>}<button className="button-primary create-submit" type="submit" disabled={busy} title={!backendReady?'Click to see what is still required for account creation':''}>{busy?'Please wait…':oauthUser?'Publish my page':mode==='signup'?'Create my account':mode==='forgot'?'Send reset link':'Sign in & publish'} <ArrowUpRight size={16}/></button>
    {mode!=='forgot'&&!oauthUser&&<><div className="auth-divider"><span>OR</span></div><button className="auth-mode-toggle google-auth-button" type="button" onClick={signInWithGoogle} disabled={busy}>Continue with Google <ArrowUpRight size={15}/></button></>}
    {mode==='signin'&&<button className="auth-mode-toggle" type="button" onClick={()=>{setMode('forgot');setForm(current=>({...current,displayName:'',username:'',email:'',password:'',message:''}));setStatus('');}}>Forgot password?</button>}
    {mode==='forgot'&&<button className="auth-mode-toggle" type="button" onClick={()=>{setMode('signin');setForm(current=>({...current,displayName:'',username:'',password:'',message:''}));setStatus('');}}>Back to sign in</button>}
    {mode!=='forgot'&&!oauthUser&&<button className="auth-mode-toggle" type="button" onClick={()=>{setMode(mode==='signup'?'signin':'signup');setForm(current=>({...current,displayName:'',username:'',password:'',message:''}));setStatus('');setShowPassword(false);}}>{mode==='signup'?'Already registered? Sign in':'New to Little Happiness? Create an account'}</button>}
    <p className="form-footnote"><ShieldCheck size={15}/> Your email and password are private and never appear on your public page.</p>
    {status&&<p className={'auth-status '+statusKind} role="status">{status}</p>}
    {published&&<a className="dashboard-next-link" href="/dashboard">Open my dashboard <ArrowUpRight size={15}/></a>}
   </form>
   <aside className="create-preview">
    <div className="preview-top"><span><Eye size={15}/> LIVE PREVIEW</span><span>PUBLIC PAGE</span></div>
    <div className={'preview-card '+previewTheme}>
     <div className="preview-avatar"><Gift size={26}/></div>
     <p className="preview-label">A LITTLE HAPPINESS</p>
     <h2>{form.displayName||'Your name here'}</h2>
     <p>{form.message||'A little note will appear here for your visitors.'}</p>
     <span className="preview-handle">@{form.username||'yourname'}</span>

    </div>
    {preview?<div className="preview-feedback"><CheckCircle2 size={17}/> Preview updated.</div>:<p className="preview-hint">Your page preview updates as you personalise it.</p>}
    <div className="privacy-mini"><LockKeyhole size={15}/> Recipient contact and payout details are kept out of the public page.</div>
   </aside>
  </div>
 </main>;
}
