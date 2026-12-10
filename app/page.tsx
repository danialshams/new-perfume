"use client";
import {useEffect,useRef,useState} from "react";
import Aurora from "../components/react-bits/Aurora";
import BlurText from "../components/react-bits/BlurText";
import AnimatedContent from "../components/react-bits/AnimatedContent";
import Magnet from "../components/react-bits/Magnet";
import SpotlightCard from "../components/react-bits/SpotlightCard";
import ShinyText from "../components/react-bits/ShinyText";
import LogoLoop from "../components/react-bits/LogoLoop";
import GradualBlur from "../components/react-bits/GradualBlur";
import type {PointerEvent as PE} from "react";
const products=[
{id:"bleu",name:"BLEU",fa:"بلو",family:"چوبی و دریایی",price:2890000,color:"#789bbf",notes:"ترنج، چوب سدر، عنبر"},
{id:"amber",name:"AMBER",fa:"آمبر",family:"کهربایی و گرم",price:3250000,color:"#d7a353",notes:"وانیل، کهربا، دارچین"},
{id:"oud",name:"OUD ELIXIR",fa:"عود الیکسیر",family:"عودی و شرقی",price:4390000,color:"#ab7047",notes:"عود، زعفران، چرم"},
{id:"rose",name:"ROSE BLOOM",fa:"رز بلوم",family:"گلی و لطیف",price:2980000,color:"#d99da9",notes:"رز، گل صدتومانی، مشک"},
{id:"vetiver",name:"VETIVER TERRA",fa:"وتیور ترا",family:"سبز و چوبی",price:3190000,color:"#a6aa75",notes:"وتیور، گریپ‌فروت، خزه"},
{id:"musk",name:"MUSK",fa:"ماسک",family:"مشکی و پودری",price:2790000,color:"#d9cfbb",notes:"مشک سفید، زنبق، چوب صندل"}];
type Product=typeof products[number];
type Gesture={id:number,x:number,y:number,lastX:number,lastT:number,velocity:number,product?:Product,active:boolean,mode:"rail"|"bottle",source:HTMLElement};
const money=(n:number)=>n.toLocaleString("fa-IR")+" تومان";
const wrap=(n:number,w:number)=>w?((n%w)+w)%w:0;
const image=(p:Product)=>"/perfumes/"+p.id+".webp";
export default function Page(){
const [cart,setCart]=useState<Record<string,number>>({});
const [detail,setDetail]=useState<Product|null>(null);
const [bagOpen,setBagOpen]=useState(false);
const [paused,setPaused]=useState(false);
const [ghost,setGhost]=useState<{p:Product,x:number,y:number}|null>(null);
const [over,setOver]=useState(false);
const [toast,setToast]=useState("");
const [ready,setReady]=useState(false);
const [hover,setHover]=useState(false);
const [reduced,setReduced]=useState(false);
const track=useRef<HTMLDivElement>(null),first=useRef<HTMLDivElement>(null),drop=useRef<HTMLButtonElement>(null),viewport=useRef<HTMLDivElement>(null);
const gesture=useRef<Gesture|null>(null),position=useRef(0),speed=useRef(0),toastTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
const flags=useRef({paused:false,hover:false,detail:false,bag:false,reduced:false});
flags.current={paused,hover,detail:!!detail,bag:bagOpen,reduced};
useEffect(()=>{try{const saved=JSON.parse(localStorage.getItem("essence-cart")||"{}"); const clean:Record<string,number>={}; for(const p of products){if(Number.isInteger(saved[p.id])&&saved[p.id]>0)clean[p.id]=Math.min(saved[p.id],99);}setCart(clean);}catch{}setReady(true);const mq=matchMedia("(prefers-reduced-motion: reduce)"); const update=()=>setReduced(mq.matches);update();mq.addEventListener("change",update);return()=>{mq.removeEventListener("change",update);if(toastTimer.current)clearTimeout(toastTimer.current)}},[]);
useEffect(()=>{if(ready)try{localStorage.setItem("essence-cart",JSON.stringify(cart))}catch{}},[cart,ready]);
useEffect(()=>{let frame=0,last=0; const tick=(t:number)=>{const dt=last?Math.min((t-last)/1000,.05):0;last=t;const w=first.current?.offsetWidth||0;const f=flags.current;if(!gesture.current&&!f.detail&&!f.bag){if(Math.abs(speed.current)>2){position.current+=speed.current*dt;speed.current*=Math.exp(-5*dt);}else if(!f.paused&&!f.hover&&!f.reduced){position.current+=22*dt;}}position.current=wrap(position.current,w);if(track.current)track.current.style.transform="translate3d("+(-position.current)+"px,0,0)";frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame)},[]);
useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape"){setDetail(null);setBagOpen(false);setGhost(null);setOver(false);gesture.current=null;}};window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey)},[]);
const count=Object.values(cart).reduce((a,b)=>a+b,0),total=products.reduce((a,p)=>a+p.price*(cart[p.id]||0),0);
function add(p:Product){setCart(c=>({...c,[p.id]:Math.min(99,(c[p.id]||0)+1)}));setToast(p.fa+" به سبد اضافه شد");if(toastTimer.current)clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(""),2300);}
function quantity(p:Product,delta:number){setCart(c=>{const n={...c};n[p.id]=Math.max(0,Math.min(99,(n[p.id]||0)+delta));if(!n[p.id])delete n[p.id];return n})}
function begin(e:PE<HTMLElement>,p?:Product){if(e.button!==0||gesture.current)return;e.stopPropagation();speed.current=0;gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastT:performance.now(),velocity:0,product:p,active:false,mode:p?"bottle":"rail",source:e.currentTarget};e.currentTarget.setPointerCapture(e.pointerId)}
function inBag(x:number,y:number){const r=drop.current?.getBoundingClientRect();return !!r&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;}
function move(e:PE<HTMLElement>){const g=gesture.current;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.active&&Math.hypot(dx,dy)>8){g.active=true;if(g.product&&e.pointerType==="touch"&&Math.abs(dx)>Math.abs(dy)*1.5)g.mode="rail";}
if(!g.active)return;if(g.mode==="bottle"&&g.product){setGhost({p:g.product,x:e.clientX,y:e.clientY});setOver(inBag(e.clientX,e.clientY))}else{const now=performance.now(),d=e.clientX-g.lastX;position.current-=d;g.velocity=Math.max(-1200,Math.min(1200,-d/Math.max(8,now-g.lastT)*1000));g.lastX=e.clientX;g.lastT=now;}}
function finish(e:PE<HTMLElement>,cancel=false){const g=gesture.current;if(!g||g.id!==e.pointerId)return;gesture.current=null;if(g.source.hasPointerCapture(e.pointerId))g.source.releasePointerCapture(e.pointerId);if(!cancel){if(g.active&&g.mode==="bottle"&&g.product&&inBag(e.clientX,e.clientY))add(g.product);else if(g.active&&g.mode==="rail")speed.current=performance.now()-g.lastT<100?g.velocity:0;else if(!g.active&&g.product)setDetail(g.product)}setGhost(null);setOver(false)}
function nudge(d:number){speed.current=0;position.current+=d*260;}
return <main>
<header className="nav"><a className="logo" href="/">ESSENCE<small>MAISON DE PARFUM</small></a><nav aria-label="منوی اصلی"><a href="#collection">مجموعه رایحه‌ها</a><a href="#story">داستان ما</a></nav><button className="header-link" onClick={()=>setBagOpen(true)} aria-label="سبد خرید"><svg width="20" height="22" viewBox="0 0 24 26" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M4 8h16l2 16H2L4 8ZM8 9V6a4 4 0 0 1 8 0v3"/></svg><span>سبد خرید</span><b className="count">{count.toLocaleString("fa-IR")}</b></button></header>
<section className="hero" aria-label="معرفی مجموعه">
<div className="hero-bg" aria-hidden="true"><Aurora colorStops={["#160c17","#783c51","#b97457","#342034"]} amplitude={0.75} blend={0.65} speed={0.25} brightness={0.65} height={0.65} glow={0.8} mouseInteraction={false} opacity={0.7} paused={reduced} dpr={1}/></div>
<div className="hero-copy">
<AnimatedContent trigger="mount" distance={12} duration={0.65} delay={0.1}><span className="eyebrow hero-label"><i/> مجموعه اختصاصی شماره ۰۱</span></AnimatedContent>
<h1 aria-label="رایحه‌ای فراتر از خاطره"><BlurText text="رایحه‌ای فراتر" animateBy="words" direction="bottom" trigger="load" delay={130} stepDuration={0.45} className="hero-title"/><span className="hero-title accent-title"><ShinyText text="از خاطره." color="#d5aa80" shineColor="#fff4dd" speed={4} delay={1} glow={0.1}/></span></h1>
<AnimatedContent trigger="mount" distance={24} delay={0.72} duration={0.9} className="hero-description"><p>شش رایحه، شش داستان. مجموعه‌ای برای لحظه‌هایی که می‌خواهی در ذهن بمانی.</p></AnimatedContent>
<AnimatedContent trigger="mount" distance={18} delay={1.05} duration={0.75}><Magnet padding={30} magnetStrength={5} maxOffset={9}><a className="hero-cta" href="#collection">کشف مجموعه <span>↙</span></a></Magnet></AnimatedContent>
</div>
<AnimatedContent trigger="mount" distance={30} duration={1.15} delay={0.28} scale={0.93} className="hero-art"><div className="halo"/><div className="hero-image-stage"><span className="hero-monogram" aria-hidden="true">E</span><img src={image(products[1])} alt="عطر آمبر، مجموعه ESSENCE" fetchPriority="high"/><div className="hero-disc"/></div><div className="art-caption"><span>01 — AMBER</span><span>EAU DE PARFUM / 100 ML</span></div></AnimatedContent>
<GradualBlur position="bottom" target="parent" height="60px" strength={1.2} layers={5} opacity={0.45}/><div className="hero-index">MAISON DE PARFUM <span/> EST. 2026</div>
</section>
<div className="ticker" aria-hidden="true"><LogoLoop logos={["EAU DE PARFUM","THE ART OF SCENT","MAISON ESSENCE","SIGNATURE COLLECTION","SIX OLFACTORY STORIES"].map(word=>({node:<span className="ticker-word">{word} <i>✦</i></span>}))} speed={32} logoHeight={19} gap={38} direction="left" hoverSpeed={0} fadeOut fadeOutColor="#171018" ariaLabel="مجموعه رایحه‌ها"/></div>
<section className="showroom" id="collection" aria-label="ریل عطرها">
<AnimatedContent distance={25} duration={0.8} className="collection-intro"><div><span className="eyebrow"><i/> COLLECTION NO. 01</span><h2><BlurText text="رایحه‌ات را پیدا کن." animateBy="words" delay={100} direction="bottom" className="collection-title"/></h2><p>ریل را بکش یا عطرت را بردار و در سبد خرید رها کن.</p></div><div className="collection-count"><span>06</span><small>EAU DE PARFUM</small></div></AnimatedContent>
<div className="scene-top"><span>01 / THE COLLECTION</span><button className="live" onClick={()=>setPaused(v=>!v)} aria-label={paused?"ادامه حرکت ریل":"توقف حرکت ریل"}><i/> {paused?"ادامه حرکت":"توقف ریل"} {paused?"▶":"Ⅱ"}</button></div>
<div className="viewport" ref={viewport} onPointerEnter={()=>setHover(true)} onPointerLeave={()=>setHover(false)} onPointerDown={e=>begin(e)} onPointerMove={move} onPointerUp={finish as (e:PE<HTMLDivElement>)=>void} onPointerCancel={e=>finish(e,true)}>
<div className="track" ref={track} dir="ltr">{[0,1,2].map(copy=><div className="sequence" key={copy} ref={copy===0?first:undefined}>{products.map((p,i)=><SpotlightCard className="station" key={p.id} theme="light" spotlightColor={p.color} intensity={0.28} spotlightSize={170} softness={0.85} grain={0} style={{"--glow":p.color} as React.CSSProperties}><span className="serial">0{i+1} / 06</span><div className="plinth"/><button className="bottle" aria-label={p.fa+"؛ مشاهده جزئیات یا کشیدن"} tabIndex={copy===0?0:-1} onPointerDown={e=>begin(e,p)} onPointerMove={e=>{e.stopPropagation();move(e)}} onPointerUp={e=>{e.stopPropagation();finish(e)}} onPointerCancel={e=>{e.stopPropagation();finish(e,true)}} onClick={e=>{if(e.detail===0)setDetail(p)}}><img src={image(p)} alt={p.name} draggable={false}/></button><div className="plate"><div className="plate-info"><strong>{p.name}</strong><small>{p.family}</small></div><button className="plus" tabIndex={copy===0?0:-1} aria-label={"افزودن "+p.fa} onPointerDown={e=>e.stopPropagation()} onClick={()=>add(p)}>+</button></div><span className="price">{money(p.price)}</span></SpotlightCard>)}</div>)}</div>
</div><div className="belt"><div/></div>
<div className="rail-controls"><Magnet maxOffset={5} padding={12}><button onClick={()=>nudge(1)} aria-label="حرکت به راست">→</button></Magnet><span>ریل را به چپ و راست بکش <b>·</b> <span>برای خرید شیشه را بردار</span></span><Magnet maxOffset={5} padding={12}><button onClick={()=>nudge(-1)} aria-label="حرکت به چپ">←</button></Magnet></div>
</section>
<section className="story" id="story"><AnimatedContent className="story-heading" distance={35} duration={0.9}><span className="eyebrow"><i/> THE ESSENCE PHILOSOPHY</span><h2>هر رایحه،<br/><em>یک جهان تازه.</em></h2><p>از انتخاب نت‌ها تا آخرین قطره، رایحه بخشی از هویت توست.</p></AnimatedContent><AnimatedContent distance={24} duration={0.8} stagger={0.13} className="story-grid">{[{number:"01",title:"گرم و شرقی",copy:"کهربا، وانیل و عود",product:products[2]},{number:"02",title:"گلی و لطیف",copy:"رز، گلبرگ و مشک",product:products[3]},{number:"03",title:"سبز و چوبی",copy:"وتیور، سدر و خزه",product:products[4]}].map(item=><SpotlightCard key={item.number} className="story-card" spotlightColor={item.product.color} intensity={0.45} theme="dark" grain={0}><span className="story-no">{item.number}</span><img src={image(item.product)} alt={item.product.name} loading="lazy"/><div><h3>{item.title}</h3><p>{item.copy}</p><Magnet maxOffset={5} padding={10}><button onClick={()=>setDetail(item.product)}>کشف رایحه ↗</button></Magnet></div></SpotlightCard>)}</AnimatedContent></section><footer><div><ShinyText text="ESSENCE" color="#c7a483" shineColor="#fff1d2" speed={5}/><p>هنر انتخاب رایحه.</p></div><div><a href="#collection">مجموعه</a><a href="#story">درباره ما</a><span>© 2026 · DEMO</span></div></footer>
<button ref={drop} className={"drop "+(ghost?"dragging ":"")+(over?"over":"")} onClick={()=>setBagOpen(true)} aria-label="باز کردن سبد خرید؛ عطر را اینجا رها کنید"><svg width="30" height="32" viewBox="0 0 32 34" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M5 11h22l2 20H3l2-20ZM10 12V8a6 6 0 0 1 12 0v4"/></svg><span><strong>{over?"رها کن!":"سبد رایحه‌ها"}</strong><small>{count?count.toLocaleString("fa-IR")+" عطر · "+money(total):"عطر را اینجا رها کن"}</small></span><b>{count.toLocaleString("fa-IR")}</b></button>
{ghost&&<div className="ghost" style={{left:ghost.x,top:ghost.y}}><img src={image(ghost.p)} alt=""/></div>}
<div className={"toast "+(toast?"visible":"")} role="status">{toast}</div>
{(detail||bagOpen)&&<div className="shade" onClick={()=>{setDetail(null);setBagOpen(false)}}/>}
{detail&&<section className="panel" role="dialog" aria-modal="true" aria-label="مشخصات عطر"><button className="close" onClick={()=>setDetail(null)}>×</button><img className="detail-image" src={image(detail)} alt={detail.name}/><span className="eyebrow">EAU DE PARFUM · 100 ML</span><h2>{detail.name}</h2><p>{detail.family}</p><p className="notes">{detail.notes}</p><strong>{money(detail.price)}</strong><button className="primary" onClick={()=>add(detail)}>افزودن به سبد</button></section>}
{bagOpen&&<section className="panel cart" role="dialog" aria-modal="true" aria-label="سبد خرید"><button className="close" onClick={()=>setBagOpen(false)}>×</button><span className="eyebrow">YOUR COLLECTION</span><h2>سبد خرید</h2>{count===0?<p>هنوز عطری انتخاب نکرده‌ای.</p>:products.filter(p=>cart[p.id]).map(p=><div className="cart-item" key={p.id}><img src={image(p)} alt={p.name}/><div><strong>{p.name}</strong><small>{money(p.price)}</small><div className="qty"><button onClick={()=>quantity(p,-1)} aria-label="کم کردن">−</button>{cart[p.id]}<button onClick={()=>quantity(p,1)} aria-label="زیاد کردن">+</button></div></div></div>)}<div className="total"><span>مجموع</span><strong>{money(total)}</strong></div><p className="demo">نسخه نمایشی · پرداخت واقعی فعال نیست.</p><button className="primary" onClick={()=>setBagOpen(false)}>ادامه کشف رایحه‌ها</button></section>}
</main>}
