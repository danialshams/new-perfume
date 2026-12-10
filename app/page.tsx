"use client";
import {useEffect,useRef,useState,useLayoutEffect} from "react";
import gsap from "gsap";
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
const root=useRef<HTMLElement>(null);
useLayoutEffect(()=>{const ctx=gsap.context(()=>{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;const tl=gsap.timeline({defaults:{ease:"power3.out"}});tl.from(".logo,.header-link",{opacity:0,y:-16,duration:.65,stagger:.09}).from(".intro .eyebrow",{opacity:0,y:14,duration:.5},"-=.2").from(".intro .reveal-word",{yPercent:120,opacity:0,duration:.85,stagger:.12},"-=.15").from(".intro p,.edition",{opacity:0,y:20,duration:.65,stagger:.14},"-=.35").from(".scene-top,.belt",{opacity:0,duration:.55},"-=.25").from(".sequence:first-child .station",{opacity:0,y:65,scale:.94,duration:.9,stagger:.11},"-=.35").from(".rail-controls,.drop,footer",{opacity:0,y:18,duration:.6,stagger:.12},"-=.45");},root);return()=>ctx.revert()},[]);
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
return <main ref={root}>
<header><button className="header-link" onClick={()=>setPaused(v=>!v)} aria-label={paused?"ادامه حرکت":"توقف حرکت"}>{paused?"▶":"Ⅱ"} <span>{paused?"ادامه حرکت":"توقف ریل"}</span></button><a className="logo" href="/">ESSENCE<span>PARFUMS · 01</span></a><button className="header-link" onClick={()=>setBagOpen(true)}>سبد خرید <b className="count">{count.toLocaleString("fa-IR")}</b></button></header>
<section className="intro"><span className="eyebrow"><i/> THE ART OF FRAGRANCE</span><h1><span className="reveal-line"><span className="reveal-word">رایحه‌ای که </span></span> <span className="reveal-line"><span className="reveal-word"><em>تو</em> را تعریف می‌کند.</span></span></h1><p>رایحه‌ات را کشف کن. بردار. به سبد بسپار.</p><div className="edition">COLLECTION Nº 01 <span/> EAU DE PARFUM</div></section>
<section className="showroom" aria-label="ریل عطرها">
<div className="scene-top"><span>01 — PRIVATE COLLECTION</span><span className="live"><i/> {paused?"PAUSED":"LIVE SHOWROOM"}</span></div>
<div className="viewport" ref={viewport} onPointerEnter={()=>setHover(true)} onPointerLeave={()=>setHover(false)} onPointerDown={e=>begin(e)} onPointerMove={move} onPointerUp={finish as (e:PE<HTMLDivElement>)=>void} onPointerCancel={e=>finish(e,true)}>
<div className="track" ref={track} dir="ltr">{[0,1,2].map(copy=><div className="sequence" key={copy} ref={copy===0?first:undefined}>{products.map((p,i)=><article className="station" key={p.id} style={{"--glow":p.color} as React.CSSProperties}><span className="serial">0{i+1} / 06</span><div className="plinth"/><button className="bottle" aria-label={p.fa+"؛ مشاهده جزئیات یا کشیدن"} tabIndex={copy===0?0:-1} onPointerDown={e=>begin(e,p)} onPointerMove={e=>{e.stopPropagation();move(e)}} onPointerUp={e=>{e.stopPropagation();finish(e)}} onPointerCancel={e=>{e.stopPropagation();finish(e,true)}} onClick={e=>{if(e.detail===0)setDetail(p)}}><img src={image(p)} alt={p.name} draggable={false}/></button><div className="plate"><div className="plate-info"><strong>{p.name}</strong><small>{p.family}</small></div><button className="plus" tabIndex={copy===0?0:-1} aria-label={"افزودن "+p.fa} onPointerDown={e=>e.stopPropagation()} onClick={()=>add(p)}>+</button></div><span className="price">{money(p.price)}</span></article>)}</div>)}</div>
</div><div className="belt"><div/></div>
<div className="rail-controls"><button onClick={()=>nudge(1)} aria-label="حرکت به راست">→</button><span>ریل را به چپ و راست بکش <b>·</b> <span>برای خرید شیشه را بردار</span></span><button onClick={()=>nudge(-1)} aria-label="حرکت به چپ">←</button></div>
</section>
<footer><span>هنر انتخاب رایحه.</span><span>ESSENCE © 2026 · DEMO</span></footer>
<button ref={drop} className={"drop "+(ghost?"dragging ":"")+(over?"over":"")} onClick={()=>setBagOpen(true)} aria-label="باز کردن سبد خرید؛ عطر را اینجا رها کنید"><svg width="30" height="32" viewBox="0 0 32 34" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M5 11h22l2 20H3l2-20ZM10 12V8a6 6 0 0 1 12 0v4"/></svg><span><strong>{over?"رها کن!":"سبد رایحه‌ها"}</strong><small>{count?count.toLocaleString("fa-IR")+" عطر · "+money(total):"عطر را اینجا رها کن"}</small></span><b>{count.toLocaleString("fa-IR")}</b></button>
{ghost&&<div className="ghost" style={{left:ghost.x,top:ghost.y}}><img src={image(ghost.p)} alt=""/></div>}
<div className={"toast "+(toast?"visible":"")} role="status">{toast}</div>
{(detail||bagOpen)&&<div className="shade" onClick={()=>{setDetail(null);setBagOpen(false)}}/>}
{detail&&<section className="panel" role="dialog" aria-modal="true" aria-label="مشخصات عطر"><button className="close" onClick={()=>setDetail(null)}>×</button><img className="detail-image" src={image(detail)} alt={detail.name}/><span className="eyebrow">EAU DE PARFUM · 100 ML</span><h2>{detail.name}</h2><p>{detail.family}</p><p className="notes">{detail.notes}</p><strong>{money(detail.price)}</strong><button className="primary" onClick={()=>add(detail)}>افزودن به سبد</button></section>}
{bagOpen&&<section className="panel cart" role="dialog" aria-modal="true" aria-label="سبد خرید"><button className="close" onClick={()=>setBagOpen(false)}>×</button><span className="eyebrow">YOUR COLLECTION</span><h2>سبد خرید</h2>{count===0?<p>هنوز عطری انتخاب نکرده‌ای.</p>:products.filter(p=>cart[p.id]).map(p=><div className="cart-item" key={p.id}><img src={image(p)} alt={p.name}/><div><strong>{p.name}</strong><small>{money(p.price)}</small><div className="qty"><button onClick={()=>quantity(p,-1)} aria-label="کم کردن">−</button>{cart[p.id]}<button onClick={()=>quantity(p,1)} aria-label="زیاد کردن">+</button></div></div></div>)}<div className="total"><span>مجموع</span><strong>{money(total)}</strong></div><p className="demo">نسخه نمایشی · پرداخت واقعی فعال نیست.</p><button className="primary" onClick={()=>setBagOpen(false)}>ادامه کشف رایحه‌ها</button></section>}
</main>}
