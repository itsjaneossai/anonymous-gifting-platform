import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Gift, ShieldCheck, Eye, CheckCircle2 } from 'lucide-react';

const themes = [
 {value:'warm',label:'Warm & classic'},
 {value:'midnight',label:'Midnight sparkle'},
 {value:'minimal',label:'Soft & minimal'},
 {value:'winter',label:'Winter frost'},
 {value:'rose',label:'Rose gold'},
 {value:'garden',label:'Garden party'},
 {value:'newyear',label:'Midnight celebration'}
];

export default function CreatePage(){
 const [form,setForm]=useState({displayName:'',username:'',contact:'',message:'',theme:'warm'});
 const [preview,setPreview]=useState(false);
 const update=(key)=>(event)=>{const value=key==='username'?event.target.value.replace(/[^A-Za-z0-9_]/g,'').slice(0,24):event.target.value;setForm(current=>({...current,[key]:value}));setPreview(false);};
 const submit=(event)=>{event.preventDefault();setPreview(true);};
 const senderUrl='/send?recipient='+encodeURIComponent(form.username.trim());
 return <main className="journey-page create-flow">
  <a className="back-link" href="/"><ArrowLeft size={16}/> Back to Little Happiness</a>
  <div className="journey-kicker"><Gift size={16}/> YOUR OWN LITTLE CORNER</div>
  <h1>Make a page<br/><em>that feels like you.</em></h1>
  <p className="journey-lead">Start with the details people will see when they visit your gifting page. You can preview the look before anything is published.</p>
  <div className="create-layout">
   <form className="create-form" onSubmit={submit}>
    <div className="form-heading"><span>01 / YOUR PAGE</span><h2>Tell us about your page</h2><p>These details shape your public profile.</p></div>
    <label>Display name<input required minLength="2" maxLength="40" value={form.displayName} onChange={update('displayName')} placeholder="What should people call you?" autoComplete="nickname"/></label>
    <label>Choose your page username<div className="username-field"><span>@</span><input required pattern="[A-Za-z0-9_]{3,24}" minLength="3" maxLength="24" value={form.username} onChange={update('username')} placeholder="yourname" autoComplete="username" title="Use 3–24 letters, numbers or underscores."/></div><small>3–24 letters, numbers or underscores. Usernames must be unique when publishing.</small></label>
    <label>Email address or phone number<input required type="text" inputMode="email" value={form.contact} onChange={update('contact')} placeholder="you@example.com or +234…" pattern="(?:[^\s@]+@[^\s@]+\.[^\s@]+|\+?[0-9][0-9\s()\-]{7,18})" title="Enter a valid email address or phone number, including country code." autoComplete="email"/></label>
    <label>A short message<textarea maxLength="180" rows="3" value={form.message} onChange={update('message')} placeholder="A little note for the people visiting your page…"/></label>
    <label>Page style<select value={form.theme} onChange={update('theme')}>{themes.map(theme=><option key={theme.value} value={theme.value}>{theme.label}</option>)}</select></label>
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
     <a className="preview-gift" href={senderUrl}><Gift size={19}/> Send a little happiness <ArrowUpRight size={14}/></a>
    </div>
    {preview?<div className="preview-feedback"><CheckCircle2 size={17}/> Preview updated. This is a local preview; registration and publishing still need to be connected.</div>:<p className="preview-hint">Your changes appear here as you type. Select “Preview my page” to validate the form and confirm your design.</p>}
   </aside>
  </div>
 </main>;
}