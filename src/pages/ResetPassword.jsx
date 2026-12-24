import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Gift } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';

export default function ResetPassword(){
 const [password,setPassword]=useState('');
 const [confirm,setConfirm]=useState('');
 const [busy,setBusy]=useState(false);
 const [status,setStatus]=useState('');
 const [done,setDone]=useState(false);
 const submit=async(event)=>{
  event.preventDefault();setStatus('');
  if(password.length<8){setStatus('Use at least 8 characters.');return;}
  if(password!==confirm){setStatus('The passwords do not match.');return;}
  if(!isSupabaseConfigured){setStatus('Password recovery is not connected.');return;}
  setBusy(true);
  try{
   const {error}=await supabase.auth.updateUser({password});
   if(error)throw error;
   setDone(true);setStatus('Your password has been updated. You can now sign in.');
  }catch(error){setStatus(error?.message||'This reset link may have expired. Request a new one.');}
  finally{setBusy(false);}
 };
 return <main className="journey-page create-flow">
  <a className="back-link" href="/create"><ArrowLeft size={16}/> Back to sign in</a>
  <div className="journey-kicker"><Gift size={16}/> ACCOUNT SECURITY</div>
  <h1>Choose a new<br/><em>password.</em></h1>
  <p className="journey-lead">Set a new password for your Little Happiness account.</p>
  <form className="create-form" onSubmit={submit}>
   <label>New password<input required type="password" minLength="8" maxLength="72" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
   <label>Confirm new password<input required type="password" minLength="8" maxLength="72" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Enter it again"/></label>
   <button className="button-primary create-submit" type="submit" disabled={busy||done}>{busy?'Updating…':'Update password'} <ArrowUpRight size={16}/></button>
   {status&&<p className={'auth-status '+(done?'success':'warning')} role="status">{status}</p>}
   {done&&<a className="dashboard-next-link" href="/create">Go to sign in <ArrowUpRight size={15}/></a>}
  </form>
 </main>;
}
