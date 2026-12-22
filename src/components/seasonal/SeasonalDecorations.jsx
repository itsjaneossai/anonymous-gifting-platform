import {Gift} from 'lucide-react';

export default function SeasonalDecorations({season}){
 if(season==='christmas')return <div className="seasonal-art christmas-art" aria-hidden="true">
  <svg className="seasonal-arch christmas-arch" viewBox="0 0 400 480" role="img">
   <defs>
    <linearGradient id="xmasArch" x2="0" y2="1"><stop stopColor="#f4eadb"/><stop offset="1" stopColor="#e9d9bf"/></linearGradient>
    <radialGradient id="xmasGlow"><stop stopColor="#f6d9a0" stopOpacity=".9"/><stop offset="1" stopColor="#f6d9a0" stopOpacity="0"/></radialGradient>
    <radialGradient id="xmasGold" cx="35%" cy="30%" r="75%"><stop stopColor="#f3d18d"/><stop offset="1" stopColor="#b97a2e"/></radialGradient>
    <radialGradient id="xmasSage" cx="35%" cy="30%" r="75%"><stop stopColor="#b7cdb0"/><stop offset="1" stopColor="#557a62"/></radialGradient>
    <linearGradient id="xmasGift" x2="1" y2="1"><stop stopColor="#c98a3a"/><stop offset="1" stopColor="#9a5f22"/></linearGradient>
    <clipPath id="xmasClip"><path d="M20 460V190a180 180 0 0 1 360 0v270z"/></clipPath>
   </defs>
   <path d="M20 460V190a180 180 0 0 1 360 0v270z" fill="url(#xmasArch)" stroke="#dcc7a4" strokeWidth="1.2"/>
   <g clipPath="url(#xmasClip)">
    <circle className="arch-glow" cx="200" cy="260" r="200" fill="url(#xmasGlow)"/>
    {Array.from({length:22},(_,i)=><circle key={i} className="arch-snow" cx={(i*67+23)%380+10} cy={(i*43)%470} r={i%3===0?3:2} style={{'--delay':`${-i*.7}s`}}/>)}
    <g className="arch-bauble bauble-large"><path d="M150 0v118" stroke="#b58d55" strokeWidth="1.4"/><rect x="142" y="112" width="16" height="10" rx="3" fill="#b97a2e"/><circle cx="150" cy="176" r="46" fill="url(#xmasGold)"/><path d="M118 160q32-10 64 0" stroke="#fff" strokeOpacity=".35" strokeWidth="5" fill="none"/></g>
    <g className="arch-bauble bauble-small"><path d="M272 0v70" stroke="#b58d55" strokeWidth="1.4"/><rect x="266" y="64" width="12" height="8" rx="2" fill="#557a62"/><circle cx="272" cy="112" r="28" fill="url(#xmasSage)"/><path d="M252 102q20-8 40 0" stroke="#fff" strokeOpacity=".35" strokeWidth="4" fill="none"/></g>
    <g className="arch-tree"><rect x="286" y="392" width="22" height="48" rx="3" fill="#7a4e27"/><path d="M297 230l43 70h-84z" fill="#2f5c47"/><path d="M297 268l57 82H240z" fill="#3d6a52"/><path d="M297 318l71 86H226z" fill="#2f5c47"/>{[[284,284],[314,290],[262,330],[300,338],[334,340],[246,382],[286,380],[324,384],[360,390]].map(([x,y],i)=><circle key={i} className="arch-bulb" cx={x} cy={y} r="3.4" fill={i%3===1?'#e8745a':'#f6d28a'} style={{'--delay':`${-i*.23}s`}}/>)}<path className="arch-tree-star" d="M297 200l5 12 13 1-10 8 3 13-11-8-11 8 3-13-10-8 13-1z" fill="#f2c75c"/></g>
    <g className="arch-gift"><rect x="92" y="316" width="96" height="78" rx="6" fill="url(#xmasGift)"/><rect x="84" y="296" width="112" height="26" rx="6" fill="#c98a3a"/><rect x="136" y="296" width="12" height="98" fill="#f4e6cc"/><rect x="84" y="306" width="112" height="6" fill="#f4e6cc" opacity=".8"/><path d="M142 296c-22-34-38-20-18-4zm0 0c22-34 38-20 18-4" fill="none" stroke="#f4e6cc" strokeWidth="5" strokeLinejoin="round"/></g>
    <path d="M40 440q160 12 320 0" stroke="#dcc7a4" fill="none"/>
   </g>
  </svg>
 </div>;
 return <div className="seasonal-art newyear-art" aria-hidden="true">
  <svg className="seasonal-arch newyear-arch" viewBox="0 0 400 480" role="img">
   <defs><linearGradient id="nySky" x2="0" y2="1"><stop stopColor="#1d3349"/><stop offset="1" stopColor="#101e30"/></linearGradient><radialGradient id="nyBurst"><stop stopColor="#f7dc9a" stopOpacity="1"/><stop offset="1" stopColor="#f7dc9a" stopOpacity="0"/></radialGradient><radialGradient id="nyGold" cx="35%" cy="30%" r="75%"><stop stopColor="#f3d18d"/><stop offset="1" stopColor="#b97a2e"/></radialGradient><linearGradient id="nyGift" x2="1" y2="1"><stop stopColor="#c98a3a"/><stop offset="1" stopColor="#9a5f22"/></linearGradient><clipPath id="nyClip"><path d="M20 460V190a180 180 0 0 1 360 0v270z"/></clipPath></defs>
   <path d="M20 460V190a180 180 0 0 1 360 0v270z" fill="url(#nySky)" stroke="#b58d55" strokeOpacity=".45"/>
   <g clipPath="url(#nyClip)">
    {[[70,90],[330,120],[300,60],[110,200],[350,250],[50,290],[230,80],[190,145]].map(([x,y],i)=><circle key={i} className="arch-bulb" cx={x} cy={y} r={i%2?2.2:1.8} fill="#f7dc9a" style={{'--delay':`${-i*.32}s`}}/>)}
    <g className="ny-firework" transform="translate(110 120)"><circle r="60" fill="url(#nyBurst)" className="ny-flash"/><g stroke="#f7dc9a" strokeWidth="2" strokeLinecap="round" className="ny-rays">{Array.from({length:8},(_,i)=><line key={i} x1="0" y1="-38" x2="0" y2="-54" transform={`rotate(${i*45})`}/>)}</g></g>
    <g className="ny-firework second" transform="translate(300 150)"><circle r="46" fill="url(#nyBurst)" className="ny-flash"/><g stroke="#e8745a" strokeWidth="2" strokeLinecap="round" className="ny-rays">{Array.from({length:8},(_,i)=><line key={i} x1="0" y1="-30" x2="0" y2="-42" transform={`rotate(${i*45})`}/>)}</g></g>
    <text x="200" y="244" textAnchor="middle" className="ny-year">2027</text><path d="M120 258h160" stroke="#f2c75c" strokeOpacity=".5"/>
    {Array.from({length:16},(_,i)=><rect key={i} className="arch-snow" x={(i*47+20)%370} y={(i*31)%450} width={i%2?3:6} height={i%2?7:3} rx="1" fill={i%3===0?'#e8745a':'#f2c75c'} style={{'--delay':`${-i*.55}s`}}/>)}
    <g className="arch-gift ny-gift"><rect x="92" y="372" width="96" height="60" rx="6" fill="url(#nyGift)"/><rect x="84" y="356" width="112" height="22" rx="6" fill="#c98a3a"/><rect x="136" y="356" width="12" height="76" fill="#f4e6cc"/><path d="M142 356c-22-30-38-18-18-4zm0 0c22-30 38-18 18-4" fill="none" stroke="#f4e6cc" strokeWidth="5"/></g>
    <g className="ny-sparkler"><path d="M290 300v120" stroke="#b58d55" strokeWidth="1.6"/><circle cx="290" cy="300" r="5" fill="url(#nyGold)"/><circle cx="290" cy="300" r="10" fill="#f7dc9a" opacity=".25"/></g>
    <path d="M40 440q160 12 320 0" stroke="#2f4a63" fill="none"/>
   </g>
  </svg>
 </div>;
}