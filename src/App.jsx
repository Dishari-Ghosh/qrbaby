import {useEffect,useMemo,useRef,useState} from 'react';
import jsQR from 'jsqr';
import {OCC,TEMPLATES,DEFAULTS,SIZES,compose} from './lib/render.js';
import {makeMatrix,validateUrl,warnings} from './lib/qr.js';
import {paint,exportPNG,exportPDF} from './lib/export.js';

const inp="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#b9a7e0] focus:ring-2 focus:ring-[#d9d0f0]";
const Card=({n,t,children})=><section className="rounded-3xl bg-white/80 p-6 shadow-[0_10px_40px_-20px_rgba(43,43,46,.35)] ring-1 ring-black/5"><h3 className="mb-4 flex items-center gap-3 font-display text-xl"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#2b2b2e] text-sm text-white">{n}</span>{t}</h3><div className="space-y-4">{children}</div></section>;
const L=({l,children})=><label className="block text-sm font-medium text-neutral-600">{l}<div className="mt-1">{children}</div></label>;
const Rng=({l,v,min,max,step=1,on,u=''})=><L l={`${l}: ${v}${u}`}><input type="range" className="w-full accent-[#2b2b2e]" min={min} max={max} step={step} value={v} onChange={e=>on(+e.target.value)}/></L>;
const Seg=({v,opts,on})=><div className="flex flex-wrap gap-2">{opts.map(([k,n])=><button key={k} type="button" onClick={()=>on(k)} className={`rounded-full px-3 py-1.5 text-sm transition ${v===k?'bg-[#2b2b2e] text-white':'bg-[#f1ebf8] hover:bg-[#e6dcf5]'}`}>{n}</button>)}</div>;
const Col=({l,v,on})=><L l={l}><input type="color" value={v||'#2b2b2e'} onChange={e=>on(e.target.value)} className="h-10 w-full cursor-pointer rounded-xl border border-neutral-200 bg-white p-1"/></L>;
const Btn=({c='',...p})=><button type="button" {...p} className={`rounded-full px-5 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${c}`}/>;

function Sample(){const r=useRef();useEffect(()=>{const s={...DEFAULTS,url:'https://example.com',template:'romantic',occasion:'valentine'};
 document.fonts.ready.then(()=>compose(r.current,s,{m:makeMatrix(s.url,'M')},700,700))},[]);
 return <canvas ref={r} className="w-full max-w-md rotate-2 rounded-3xl shadow-2xl ring-8 ring-white/70"/>}

export default function App(){
 const [s,setS]=useState(DEFAULTS),hist=useRef([]);
 const set=p=>{hist.current.push(s);if(hist.current.length>40)hist.current.shift();setS({...s,...p})};
 const undo=()=>{const p=hist.current.pop();if(p)setS(p)};
 const reset=()=>{hist.current.push(s);setS({...DEFAULTS,url:s.url});setBg(null);setLogo(null);setTest(null)};
 const [bg,setBg]=useState(null),[logo,setLogo]=useState(null),[err,setErr]=useState(''),[mode,setMode]=useState('design'),[fonts,setFonts]=useState(false),[test,setTest]=useState(null),[busy,setBusy]=useState('');
 const cv=useRef();
 useEffect(()=>{Promise.all(['500 40px "Playfair Display"','500 40px Caveat','500 40px Inter'].map(f=>document.fonts.load(f))).catch(()=>{}).finally(()=>setFonts(true))},[]);
 const uerr=s.url?validateUrl(s.url):null,ok=!!s.url&&!uerr,ecl=logo?'H':s.ecl;
 const [m,mErr]=useMemo(()=>{if(!ok)return[null,''];try{return[makeMatrix(s.url.trim(),ecl),'']}catch{return[null,'This URL is too long to fit in a QR code. Please use a shorter link.']}},[s.url,ok,ecl]);
 const A=useMemo(()=>({m,bg,logo}),[m,bg,logo]);
 useEffect(()=>{if(cv.current&&m&&fonts){paint(cv.current,s,A,mode==='qr'?'qr':'design',mode==='qr'?600:800);setTest(null)}},[s,A,mode,fonts,m]);
 const warn=useMemo(()=>warnings(s,m,!!logo),[s,m,logo]);
 const load=(f,setter)=>{if(!f)return;if(!/^image\/(jpe?g|png|webp)$/.test(f.type)){setErr('Please choose a JPG, PNG or WEBP image.');return}
  if(f.size>25e6){setErr('That image is over 25 MB.');return}const u=URL.createObjectURL(f),i=new Image();
  i.onload=()=>{setter(i);setErr('');URL.revokeObjectURL(u)};i.onerror=()=>{setErr('That image could not be read.');URL.revokeObjectURL(u)};i.src=u};
 const dl=async k=>{setBusy(k);try{await new Promise(r=>setTimeout(r,40));k==='pdf'?exportPDF(s,A):exportPNG(s,A,k)}catch(e){setErr('Export failed: '+e.message)}setBusy('')};
 const runTest=()=>{setTest(['qr','design'].map(md=>{const c=paint(document.createElement('canvas'),s,A,md,md==='qr'?800:1200),d=c.getContext('2d').getImageData(0,0,c.width,c.height),q=jsQR(d.data,d.width,d.height);return[md,!!q&&q.data===s.url.trim()]}))};
 const o=OCC[s.occasion],[pw,ph]=SIZES[s.print];
 return <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-8">
  <header className="flex items-center justify-between py-6"><span className="font-display text-2xl tracking-[.25em]">MEMORA</span><a href="#studio" className="text-sm underline-offset-4 hover:underline">Open studio</a></header>
  <section className="grid items-center gap-10 py-10 md:grid-cols-2"><div>
   <p className="mb-3 text-xs uppercase tracking-[.3em] text-[#8f78c9]">Personalized QR Studio</p>
   <h1 className="font-display text-5xl leading-tight sm:text-6xl">Turn any link into a <em className="text-[#d6456b]">keepsake</em>.</h1>
   <p className="mt-5 max-w-md text-neutral-600">Design a QR code with your own photo, an occasion template and a heartfelt message, then export it print-ready. Everything happens in your browser; your photos and links never leave your device.</p>
   <div className="mt-7 flex gap-3"><a href="#studio"><Btn c="bg-[#2b2b2e] text-white hover:-translate-y-0.5">Start creating</Btn></a><Btn c="bg-white ring-1 ring-black/10 hover:bg-[#f1ebf8]" onClick={()=>{set({url:'https://example.com'});document.getElementById('studio').scrollIntoView({behavior:'smooth'})}}>Try the sample</Btn></div></div>
   <div className="flex justify-center"><Sample/></div></section>
  <div id="studio" className="grid scroll-mt-6 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
   <div className="space-y-6">
    <div className="flex gap-2"><Btn c="bg-white ring-1 ring-black/10" onClick={undo}>↶ Undo</Btn><Btn c="bg-white ring-1 ring-black/10" onClick={reset}>Reset design</Btn></div>
    {err&&<p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}
    <Card n="1" t="Destination URL"><L l="Website address"><input className={inp} placeholder="https://example.com/our-story" value={s.url} onChange={e=>set({url:e.target.value})} spellCheck={false}/></L>
     {(uerr||mErr)&&<p className="text-sm text-red-600">{uerr||mErr}</p>}{ok&&m&&<p className="text-sm text-emerald-700">✓ Valid. The QR encodes this exact URL.</p>}</Card>
    <Card n="2" t="Occasion"><Seg v={s.occasion} on={v=>set({occasion:v})} opts={Object.entries(OCC).map(([k,v])=>[k,v.label])}/>
     <L l="Suggested messages"><div className="flex flex-wrap gap-2">{o.msgs.map(t=><button key={t} onClick={()=>set({message:t})} className="rounded-xl bg-[#fbe6ea] px-3 py-1.5 text-left text-sm hover:bg-[#f7d3da]">{t}</button>)}</div></L>
     <L l="Template"><Seg v={s.template} on={v=>set({template:v})} opts={TEMPLATES}/></L>
     <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.decor} onChange={e=>set({decor:e.target.checked})}/>Occasion decorations</label></Card>
    <Card n="3" t="Background photo">
     <input type="file" accept="image/jpeg,image/png,image/webp" className={inp} onChange={e=>{load(e.target.files[0],setBg);e.target.value=''}}/>
     {!bg?<p className="rounded-xl border border-dashed border-neutral-300 p-4 text-center text-sm text-neutral-500">No photo yet. A soft gradient from your occasion is used instead.</p>:<>
      <Btn c="bg-white ring-1 ring-black/10" onClick={()=>setBg(null)}>Remove photo</Btn>
      <Rng l="Zoom" v={s.zoom} min={1} max={3} step={.05} on={v=>set({zoom:v})} u="×"/><Rng l="Horizontal position" v={s.ox} min={-100} max={100} on={v=>set({ox:v})}/><Rng l="Vertical position" v={s.oy} min={-100} max={100} on={v=>set({oy:v})}/>
      <Rng l="Brightness" v={s.brightness} min={40} max={160} on={v=>set({brightness:v})} u="%"/><Rng l="Blur" v={s.blur} min={0} max={20} on={v=>set({blur:v})} u="px"/>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.overlay} onChange={e=>set({overlay:e.target.checked})}/>Color overlay</label>
      {s.overlay&&<><Col l="Overlay color" v={s.overlayColor} on={v=>set({overlayColor:v})}/><Rng l="Overlay opacity" v={s.overlayOpacity} min={0} max={90} on={v=>set({overlayOpacity:v})} u="%"/></>}</>}</Card>
    <Card n="4" t="QR customization"><div className="grid grid-cols-2 gap-4"><Col l="Foreground" v={s.fg} on={v=>set({fg:v})}/><Col l="Background" v={s.bg} on={v=>set({bg:v})}/></div>
     <L l="Module style"><Seg v={s.style} on={v=>set({style:v})} opts={[['square','Square'],['rounded','Rounded'],['dots','Dots']]}/></L>
     <Rng l="QR size" v={s.qrSize} min={20} max={60} on={v=>set({qrSize:v})} u="%"/><Rng l="Quiet zone" v={s.margin} min={1} max={8} on={v=>set({margin:v})} u=" modules"/>
     <L l={logo?'Error correction (locked to H with a logo)':'Error correction'}><Seg v={ecl} on={v=>!logo&&set({ecl:v})} opts={[['L','Low'],['M','Medium'],['Q','Quartile'],['H','High']]}/></L>
     <L l="Frame"><Seg v={s.frame} on={v=>set({frame:v})} opts={[['none','None'],['line','Line'],['double','Double'],['corners','Corners']]}/></L>
     <L l="Center logo or photo (optional)"><input type="file" accept="image/jpeg,image/png,image/webp" className={inp} onChange={e=>{load(e.target.files[0],setLogo);e.target.value=''}}/></L>
     {logo&&<Btn c="bg-white ring-1 ring-black/10" onClick={()=>setLogo(null)}>Remove center image</Btn>}</Card>
    <Card n="5" t="Personal message"><L l="Heading"><input className={inp} placeholder={o.heading} value={s.heading} onChange={e=>set({heading:e.target.value})}/></L>
     <L l="Subtitle"><input className={inp} value={s.subtitle} onChange={e=>set({subtitle:e.target.value})}/></L>
     <L l="Message"><textarea rows={3} className={inp} placeholder={o.msgs[0]} value={s.message} onChange={e=>set({message:e.target.value})}/></L>
     <div className="grid grid-cols-2 gap-4"><L l="Date"><input className={inp} placeholder="14 Feb 2027" value={s.date} onChange={e=>set({date:e.target.value})}/></L><L l="Signature"><input className={inp} value={s.signature} onChange={e=>set({signature:e.target.value})}/></L></div>
     <L l="Typeface"><Seg v={s.font} on={v=>set({font:v})} opts={[['serif','Serif'],['sans','Sans'],['script','Handwritten']]}/></L>
     <L l="Alignment"><Seg v={s.align} on={v=>set({align:v})} opts={[['left','Left'],['center','Center'],['right','Right']]}/></L>
     <div className="flex items-end gap-3"><div className="flex-1"><Col l="Text color" v={s.textColor||o.ink} on={v=>set({textColor:v})}/></div><Btn c="bg-white ring-1 ring-black/10" onClick={()=>set({textColor:''})}>Auto</Btn></div></Card>
   </div>
   <aside className="lg:sticky lg:top-4 lg:self-start"><div className="space-y-4 rounded-3xl bg-white/80 p-6 shadow-xl ring-1 ring-black/5">
    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-display text-xl">Live preview</h3><Seg v={mode} on={setMode} opts={[['qr','QR only'],['design','Design'],['print','Print layout']]}/></div>
    {!m?<div className="grid min-h-72 place-items-center rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500">{mErr||(uerr?'Fix the URL to see your design.':'Enter a URL in step 1 and your design appears here.')}</div>:
     <div className={mode==='print'?'rounded-2xl bg-neutral-200 p-6':'flex justify-center'}>
      <canvas ref={cv} className={`h-auto max-w-full ${mode==='print'?'mx-auto bg-white shadow-2xl':'rounded-2xl shadow-lg'}`} style={mode==='print'?{width:`${Math.min(100,pw*14)}%`}:{width:mode==='qr'?'60%':'100%'}}/>
      {mode==='print'&&<></>}</div>}
    {mode==='print'&&m&&<p className="text-center text-xs text-neutral-500">{pw} × {ph} in at 300 DPI ({pw*300} × {ph*300} px). The exported file matches this layout.</p>}
    {warn.length>0&&<ul role="alert" className="space-y-1 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{warn.map(w=><li key={w}>⚠ {w}</li>)}</ul>}
    <div><p className="mb-2 text-sm font-medium text-neutral-600">Print size</p><Seg v={s.print} on={v=>set({print:v})} opts={[['4x4','4 × 4 in'],['5x7','5 × 7 in']]}/></div>
    <div className="flex flex-wrap gap-2">
     <Btn disabled={!m||!!busy} c="bg-[#2b2b2e] text-white" onClick={()=>dl('qr')}>{busy==='qr'?'Rendering…':'QR as PNG'}</Btn>
     <Btn disabled={!m||!!busy} c="bg-[#2b2b2e] text-white" onClick={()=>dl('design')}>{busy==='design'?'Rendering…':'Design as PNG'}</Btn>
     <Btn disabled={!m||!!busy} c="bg-[#d6456b] text-white" onClick={()=>dl('pdf')}>{busy==='pdf'?'Building PDF…':'Print-ready PDF'}</Btn></div>
    <div className="rounded-2xl bg-[#f1ebf8] p-4 text-sm"><p className="font-medium">Scan test</p>
     <p className="mt-1 text-neutral-600">Before printing, always scan the downloaded file with your phone camera and confirm it opens the right page. Test the printed copy too.</p>
     <Btn disabled={!m} c="mt-3 bg-white ring-1 ring-black/10" onClick={runTest}>Run built-in decode check</Btn>
     {test&&<ul className="mt-2 space-y-1">{test.map(([k,v])=><li key={k} className={v?'text-emerald-700':'text-red-700'}>{v?'✓':'✗'} {k==='qr'?'QR-only export':'Full design export'} {v?'decodes to your exact URL':'could not be decoded. Adjust colors, size or frame.'}</li>)}</ul>}</div>
   </div></aside></div></div>}
