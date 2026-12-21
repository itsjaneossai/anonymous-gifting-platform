import {Gift,Sparkles,Snowflake,Star} from 'lucide-react';

export default function SeasonalDecorations({season}){
 if(season==='christmas')return <div className="seasonal-art christmas-art" aria-hidden="true">
  <span className="ornament ornament-one"/><span className="ornament ornament-two"/><span className="ornament ornament-three"/>
  <Gift className="art-gift gift-float" size={78}/>
  <Snowflake className="flake flake-one"/><Snowflake className="flake flake-two"/><Snowflake className="flake flake-three"/>
  <span className="ribbon ribbon-one"/>
  <div className="light-arc arc-one"/><div className="light-arc arc-two"/>
  <Star className="glow-star star-one" fill="currentColor"/><Star className="glow-star star-two" fill="currentColor"/>
  <span className="sparkle-dot dot-one"/><span className="sparkle-dot dot-two"/><span className="sparkle-dot dot-three"/>
  <div className="christmas-tree">
   <Star className="tree-top" fill="currentColor"/>
   <span className="tree-layer one"/><span className="tree-layer two"/><span className="tree-layer three"/>
   <span className="tree-light l1"/><span className="tree-light l2"/><span className="tree-light l3"/><span className="tree-light l4"/>
   <span className="tree-trunk"/>
  </div>
 </div>;
 return <div className="seasonal-art newyear-art" aria-hidden="true">
  <span className="firework fw-one"/><span className="firework fw-two"/><span className="firework fw-three"/>
  <span className="newyear-orbit orbit-one"/><span className="newyear-orbit orbit-two"/>
  <span className="newyear-year">2027</span>
  <Sparkles className="art-sparkle" size={76}/>
  <Star className="newyear-star nys-one" fill="currentColor"/><Star className="newyear-star nys-two" fill="currentColor"/>
 </div>;
}