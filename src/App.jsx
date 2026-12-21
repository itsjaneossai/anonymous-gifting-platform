import { useState } from 'react';
import { Gift, ArrowUpRight, ShieldCheck, Heart, Globe2, Sparkles, Menu, X, CircleHelp } from 'lucide-react';
import { useSeasonalTheme } from './hooks/useSeasonalTheme.js';
import Countdown from './components/seasonal/Countdown.jsx';
import SeasonalDecorations from './components/seasonal/SeasonalDecorations.jsx';
import Fireworks from './components/seasonal/Fireworks.jsx';
import ComingSoon from './pages/ComingSoon.jsx';

const faqs = [
  { q: 'What is Little Happiness?', a: 'It is a gifting concept built around sending someone a thoughtful surprise without making the moment about who sent it.' },
  { q: 'Will the recipient know who sent a gift?', a: 'No. The experience is designed to keep the sender anonymous. A recipient should see the gift amount and any message, not the sender’s identity or payment details.' },
  { q: 'Do I need an account to send a gift?', a: 'The planned sender experience is designed to be simple and not require an account. The payment flow is not connected yet.' },
  { q: 'Can I create my own gifting page now?', a: 'Not yet. Account creation and personal gifting pages are still being built, so this preview does not create a live page.' },
  { q: 'Are payments and withdrawals available?', a: 'Not at this stage. No payment is collected through this preview, and withdrawals are not available.' },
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
      <a className="header-cta" href="#start">Create your page <ArrowUpRight size={16} /></a>
      <button className="menu-toggle" onClick={() => setMenu(!menu)} aria-label="Toggle menu">{menu ? <X /> : <Menu />}</button>
    </header>
    <main id="top">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} />{christmas ? 'A SEASON MADE FOR GIVING' : 'A NEW YEAR. A LITTLE MORE MAGIC.'}</div>
          <h1>{christmas ? <>Make someone’s<br /><em>Christmas brighter.</em></> : <>A fresh start.<br /><em>A little happiness.</em></>}</h1>
          <p className="hero-intro">{christmas ? 'Send a thoughtful gift to someone you love. No names, no fuss — just a little happiness, delivered anonymously.' : 'Welcome a new beginning with a thoughtful gift. Send a little happiness, quietly and anonymously.'}</p>
          <div className="hero-actions"><a className="button-primary" href="#how">Send a little happiness <ArrowUpRight size={17} /></a><a className="text-link" href="#how">See how it works <span>→</span></a></div>
          <div className="trust-line"><span><ShieldCheck size={16} /> Private by design</span><span><Globe2 size={16} /> Made for giving</span></div>
        </div>
        <div className="hero-visual"><SeasonalDecorations season={season} /><div className="floating-note"><span className="note-icon"><Heart size={17} fill="currentColor" /></span><span><b>A gift, just because.</b><small>From someone thinking of you.</small></span></div>{isDec31 ? <Countdown /> : christmas ? <div className="visual-caption">THE JOY IS IN THE GIVING ✳</div> : <div className="newyear-greeting">HAPPY NEW YEAR <span>✳</span></div>}</div>
      </section>
      <section className="how-section" id="how">
        <div className="section-heading"><p className="eyebrow">THOUGHTFULNESS, MADE SIMPLE</p><h2>Giving should feel <em>easy.</em></h2><p>Three little steps. One lovely surprise.</p></div>
        <div className="steps">
          <article><span className="step-number">01</span><Gift /><h3>Create your page</h3><p>Set up your personal gifting page and share its link with the people you love.</p></article>
          <article><span className="step-number">02</span><Heart /><h3>Someone sends a gift</h3><p>They choose an amount, add a message if they like, and send anonymously.</p></article>
          <article><span className="step-number">03</span><Sparkles /><h3>Enjoy the surprise</h3><p>You see the gift and its message — never the sender’s identity.</p></article>
        </div>
      </section>
      <section className="closing-strip" id="why"><div><p className="eyebrow">A LITTLE PRIVACY. A LOT OF HEART.</p><h2>Let the gift speak<br /><em>for itself.</em></h2></div><p>Your identity stays yours. The sender stays anonymous. The moment belongs to you.</p></section>
      <section className="final-cta" id="start"><span className="cta-spark">✳</span><p className="eyebrow">YOUR LITTLE CORNER OF HAPPINESS</p><h2>Your gifting page starts here.</h2><p>Personal pages and account creation are coming soon. This preview does not create an account or collect payments.</p><a className="button-primary" href="#faq">Read the FAQs <ArrowUpRight size={17} /></a><p className="disclaimer">We’ll only enable gifting when the account and payment experience is ready to use safely.</p></section>
      <section className="faq-section" id="faq">
        <div className="faq-heading"><div><p className="eyebrow"><CircleHelp size={14} /> GOOD TO KNOW</p><h2>A few things<br /><em>you might wonder.</em></h2></div><p>Clear answers about how Little Happiness is intended to work.</p></div>
        <div className="faq-list">{faqs.map((item, index) => <details className="faq-item" key={item.q}><summary><span className="faq-index">0{index + 1}</span><span>{item.q}</span><span className="faq-plus">+</span></summary><p>{item.a}</p></details>)}</div>
      </section>
    </main>
    <footer><a className="brand" href="#top"><span className="brand-mark"><Gift size={18} /></span>little<span className="brand-light">happiness</span></a><a href="#faq">FAQs</a><span>Made for the moments that matter.</span><span>© {new Date().getFullYear()} Little Happiness</span></footer>
  </div>;
}