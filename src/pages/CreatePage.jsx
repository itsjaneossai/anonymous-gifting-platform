import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Gift, Image, Palette, Share2, ShieldCheck, Eye, CheckCircle2 } from 'lucide-react';

export default function CreatePage(){
 const [form,setForm]=useState({displayName:'',username:'',contact:'',message:'',theme:'warm'});
 const [preview,setPreview]=useState(false);
 const update=(key)=>(event)=>{setForm(current=>({...current,[key]:event.target.value}));setPreview(false);};
 const submit=(event)=>{event.preventDefault();setPreview(true);};
 return <main className="journey-page create-flow">
  <a className="back-link" href="/"><ArrowLeft size={16}/> Back to Little Happiness</a>
  <div className="journey-kicker"><Gift size={16}/> YOUR OWN LITTLE CORNER</div>
  <h1>Make a page<br/><em>that feels like you.</em></h1>
  <p className="journey-lead">Start with the details people will see when they visit your gifting page. You can preview the look before anything is published.</p>
  <div className="create-layout">
   <form className="create-form" onSubmit={submit}>
    <div className="form-heading"><span>01 / YOUR PAGE</span><h2>Tell us about your page</h2><p>These details shape your public profile.</p></div>
    <label>Display name<input required maxLength="40" value={form.displayName} onChange={update('displayName')} placeholder="What should people call you?"/></label>
    <label>Choose your page username<div className="username-field"><span>@</span><input required pattern="[A-Za-z0-9_]{3,24}" maxLength="24" value={form.username} onChange={update('username')} placeholder="yourname"/></div><small>3–24 letters, numbers or underscores.</small></label>
    <label>Email address or phone number<input required value={form.contact} onChange={update('contact')} placeholder="How can we reach you?"/></label>
    <label>A short message<textarea maxLength="180" rows="3" value={form.message} onChange={update('message')} placeholder="A little note for the people visiting your page…"/></label>
    <label>Page style<select value={form.theme} onChange={update('theme')}><option value="warm">Warm & classic</option><option value="midnight">Midnight sparkle</option><option value="minimal">Soft & minimal</option></select></label>
    <button className="button-primary create-submit" type="submit"><Eye size={17}/> Preview my page <ArrowUpRight size={16}/></button>
    <p className="form-footnote"><ShieldCheck size={15}/> Your contact details won't appear on your public page.</p>
   </form>
   <aside className="create-preview">
    <div className="preview-top"><span><Eye size={15}/> LIVE PREVIEW</span><span>PUBLIC PAGE</span></div>
    <div className={'preview-card preview-'+form.theme}>
     <div className="preview-avatar"><Gift size={26}/></div>
     <p className="preview-label">A LITTLE HAPPINESS</p>
     <h2>{form.displayName||'Your name here'}</h2>
     <p>{form.message||'A little note will appear here for your visitors.'}</p>
     <span className="preview-handle">@{form.username||'yourname'}</span>
     <div className="preview-gift"><Gift size={19}/> Send a little happiness</div>
    </div>
    {preview?<div className="preview-feedback"><CheckCircle2 size={17}/> Preview updated. This is a local preview; account registration and publishing aren't connected yet.</div>:<p className="preview-hint">Fill in the form and select “Preview my page” to see your details here.</p>}
   </aside>
  </div>
 </main>;
}