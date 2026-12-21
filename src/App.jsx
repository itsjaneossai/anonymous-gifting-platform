import { useState } from 'react';
import { Gift, ArrowUpRight, ShieldCheck, Heart, Globe2, Sparkles, Menu, X, Lightbulb } from 'lucide-react';
import { useSeasonalTheme } from './hooks/useSeasonalTheme.js';
import Countdown from './components/seasonal/Countdown.jsx';
import SeasonalDecorations from './components/seasonal/SeasonalDecorations.jsx';
import Fireworks from './components/seasonal/Fireworks.jsx';
import ComingSoon from './pages/ComingSoon.jsx';

const faqs = [
  { q: 'Who can create a Little Happiness page?', a: 'Anyone can register with an email address or phone number, create a personal gifting page, and share its unique link. You’ll be able to personalise the page with a display name, photo, message and theme.' },
  { q: 'Does someone need an account to send me a gift?', a: 'No. A sender can open your public page, choose an amount and currency, add an optional message, and proceed through checkout without creating an account.' },
  { q: 'Will I know who sent me a gift?', a: 'No. Sender identity is kept private. Your gift history is designed to show the amount, currency and any message, without revealing the sender’s name, contact details or payment information.' },
  { q: 'Which currencies can people use, and how do I receive my money?', a: 'The platform is being designed for NGN, USD, GBP and EUR. Available currencies, settlement and withdrawals will depend on the payment provider’s supported and approved setup. Recipients will need to complete verification and add an eligible bank account before withdrawals can be enabled.' },
  { q: 'Is Little Happiness available all year?', a: 'The brand stays here, but gifting campaigns run during selected seasonal windows, including Christmas and New Year. Outside an active campaign, the site displays a coming-soon experience; closed campaign pages are intended to remain available as read-only archives.' },
];

export default function App() {
  const season = useSeasonalTheme();
  const [menu, setMenu] = useState(false);
  if (season === 'coming-soon') return <div className="theme-christmas"><ComingSoon /></div>;
  const christmas = season === 'christmas';
  const isDec31 = new Date().getMonth() === 11 && new Date().getDate() === 31;

  return <div className={'app-shell ' + (christmas ? 'theme-christmas' : 'theme-newyear')}>
    {!christmas && <Fireworks />}
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Little Happiness home"><span className="brand-mark"><Gift size={21} /></span><span>little<span className="brand-light">happiness</span></span></a>
      <nav className={menu ? 'nav-open' : ''} aria-label="Main navigation">
        <a href="#how" onClick={() => setMenu(false)}>How it works</a>
        <a href="#why" onClick={() => setMenu(false)}>Why anonymous?</a>
        <a href="#faq" onClick={() => setMenu(false)}>FAQs</a>
      </nav>
      <a className="header-cta" href="#create-details">Create your page <ArrowUpRight size={16} /></a>
      <button className="menu-toggle" onClick={() => setMenu(!menu)} aria-label="Toggle menu">{menu ? <X /> : <Menu />}</button>
    </header>
    <main id="top">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} />{christmas ? 'A SEASON MADE FOR GIVING' : 'A NEW YEAR. A LITTLE MORE MAGIC.'}</div>
          <h1>{christmas ? <>Make someone’s<br /><em>Christmas brighter.</em></> : <>A fresh start.<br /><em>A little happiness.</em></>}</h1>
          <p className="hero-intro">{christmas ? 'Send a thoughtful gift to someone you love. No names, no fuss — just a little happiness, delivered anonymously.' : 'Welcome a new beginning with a thoughtful gift. Send a little happiness, quietly and anonymously.'}</p>
          <div className="hero-actions"><a className="button-primary" href="#send-gift">Send a little happiness <ArrowUpRight size={17} /></a><a className="text-link" href="#how">See how it works <span>→</span></a></div>
          <div className="trust-line"><span><ShieldCheck size={16} /> Private by design</span><span><Globe2 size={16} /> Made for giving</span></div>
        </div>
        <div className="hero-visual"><SeasonalDecorations season={season} /><div className="floating-note"><span className="note-icon"><Heart size={17} fill="currentColor" /></span><span><b>A gift, just because.</b><small>From someone thinking of you.</small></span></div>{isDec31 ? <Countdown /> : christmas ? <div className="visual-caption">THE JOY IS IN THE GIVING ✳</div> : <div className="newyear-greeting">HAPPY NEW YEAR <span>✳</span></div>}</div>
      </section>
      <section className="how-section" id="how">
        <div className="section-heading"><p className="eyebrow">THOUGHTFULNESS, MADE SIMPLE</p><h2>Giving should feel <em>easy.</em></h2><p>Three little steps. One lovely surprise.</p></div>
        <div className="steps">
          <article id="create-page"><span className="step-number">01</span><Gift /><h3>Create your page</h3><p>Register, personalise your page and share its unique link with the people you love.</p><a className="step-link" href="#create-details">How page creation works <ArrowUpRight size={15} /></a></article>
          <article id="send-gift"><span className="step-number">02</span><Heart /><h3>Someone sends a gift</h3><p>They open your link, choose a currency and amount, add an optional message and pay without an account.</p><a className="step-link" href="#faq">Learn about sending gifts <ArrowUpRight size={15} /></a></article>
          <article><span className="step-number">03</span><Sparkles /><h3>Enjoy the surprise</h3><p>You see the amount, currency and message — never the sender’s identity. Verified recipients can withdraw through the supported payout process.</p></article>
        </div>
      </section>
      <section className="closing-strip" id="why"><div><p className="eyebrow">A LITTLE PRIVACY. A LOT OF HEART.</p><h2>Let the gift speak<br /><em>for itself.</em></h2></div><p>Your identity stays yours. The sender stays anonymous. The moment belongs to you.</p></section>
      <section className="final-cta" id="create-details"><span className="cta-spark">✳</span><p className="eyebrow">YOUR LITTLE CORNER OF HAPPINESS</p><h2>Create a page of your own.</h2><p>Personal pages and account registration are part of the planned experience, but they are not live in this preview yet.</p><p className="disclaimer">We’ll open page creation when registration, payment handling and recipient withdrawals are ready to use safely.</p></section>
      <section className="faq-section" id="faq">
        <div className="faq-heading"><div className="faq-title-wrap"><h2>A few things<br /><em>you might wonder.</em></h2><Lightbulb className="faq-heading-icon" aria-hidden="true" /></div><p>Answers about creating a page, sending gifts and keeping every sender anonymous.</p></div>
        <div className="faq-list">{faqs.map((item, index) => <details className="faq-item" key={item.q}><summary><span className="faq-index">0{index + 1}</span><span>{item.q}</span><span className="faq-plus">+</span></summary><p>{item.a}</p></details>)}</div>
      </section>
    </main>
    <footer><a className="brand" href="#top"><span className="brand-mark"><Gift size={18} /></span>little<span className="brand-light">happiness</span></a><span>Made for the moments that matter.</span><span>© {new Date().getFullYear()} Little Happiness</span></footer>
  </div>;
}