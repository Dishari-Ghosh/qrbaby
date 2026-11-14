import {drawQR,rr} from './qr.js';
const O=(label,c1,c2,accent,ink,glyph,heading,msgs)=>({label,c1,c2,accent,ink,glyph,heading,msgs});
export const OCC={
 birthday:O('Birthday','#fde6c8','#f6c1d0','#e9788f','#3a2a33','✦','Happy Birthday',['Scan to unlock your surprise.','Another year, another beautiful memory.']),
 anniversary:O('Anniversary','#f9e1e4','#d9cdf0','#b76e8f','#3a2a33','♥','Our Anniversary',['A little piece of us.','Your next memory begins here.']),
 valentine:O("Valentine's Day",'#fbd5dc','#f4a7b9','#d6456b','#4a1d2b','♥','Be Mine',['Made with love, just for you.','Scan to unlock your surprise.']),
 letter:O('Love Letter','#f7ead7','#ecd3d8','#a65d6e','#43292f','❦','For You',['Open this when you miss me.','Words were never enough, so scan.']),
 friendship:O('Friendship','#e4ddf6','#fbe3d6','#8f78c9','#2f2b45','★','Friends Forever',['Here is to every memory we made.','Our story, one scan away.']),
 graduation:O('Graduation','#e6e2f4','#f8e8c8','#6b5ca5','#2b2b3e','✧','Congratulations!',['You did it. Scan to relive the journey.','Your next chapter begins here.']),
 wedding:O('Wedding','#fbf3ea','#efe0ea','#b08968','#3b3028','❀','Forever Begins',['Scan to see our day.','Two hearts, one beautiful story.']),
 custom:O('Custom Occasion','#f6efe6','#e9e1f5','#8f78c9','#2b2b2e','✦','Your Title Here',['Your message goes here.'])};
export const TEMPLATES=[['memory','Memory Frame'],['polaroid','Polaroid Memories'],['romantic','Romantic Edition'],['minimal','Minimal Edition'],['vintage','Vintage Letter']];
export const SIZES={'4x4':[4,4],'5x7':[5,7]};
export const FONTS={serif:'"Playfair Display",Georgia,serif',script:'Caveat,cursive',sans:'Inter,system-ui,sans-serif'};
export const DEFAULTS={url:'',occasion:'birthday',template:'memory',heading:'',subtitle:'',message:'',date:'',signature:'',align:'center',font:'serif',textColor:'',
 fg:'#2b2b2e',bg:'#ffffff',style:'rounded',qrSize:40,margin:4,ecl:'M',frame:'line',decor:true,zoom:1,ox:0,oy:0,brightness:100,blur:0,overlay:true,overlayColor:'#000000',overlayOpacity:25,print:'4x4'};
let U=1;
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
function wrap(x,t,mw){const out=[];t.split('\n').forEach(p=>{let l='';p.split(' ').forEach(w=>{const n=l?l+' '+w:w;if(x.measureText(n).width>mw&&l){out.push(l);l=w}else l=n});out.push(l)});return out}
function photo(x,img,X,Y,w,h,s,o,r){x.save();rr(x,X,Y,w,h,r);x.clip();
 if(img){const sc=Math.max(w/img.width,h/img.height)*s.zoom,dw=img.width*sc,dh=img.height*sc;
  x.filter=`brightness(${s.brightness}%) blur(${s.blur*U}px)`;x.drawImage(img,X+(w-dw)/2+(s.ox/100)*(dw-w)/2,Y+(h-dh)/2+(s.oy/100)*(dh-h)/2,dw,dh);x.filter='none';
  if(s.overlay){x.fillStyle=rgba(s.overlayColor,s.overlayOpacity/100);x.fillRect(X,Y,w,h)}}
 else{const g=x.createLinearGradient(X,Y,X+w,Y+h);g.addColorStop(0,o.c1);g.addColorStop(1,o.c2);x.fillStyle=g;x.fillRect(X,Y,w,h)}
 x.restore()}
function frame(x,k,X,Y,S,c){x.save();x.strokeStyle=c;x.lineWidth=3;const i=12;
 if(k==='line'){rr(x,X+i,Y+i,S-2*i,S-2*i,20);x.stroke()}
 if(k==='double'){rr(x,X+8,Y+8,S-16,S-16,22);x.stroke();x.lineWidth=1.5;rr(x,X+16,Y+16,S-32,S-32,16);x.stroke()}
 if(k==='corners'){const l=34;[[X+i,Y+i,1,1],[X+S-i,Y+i,-1,1],[X+i,Y+S-i,1,-1],[X+S-i,Y+S-i,-1,-1]].forEach(([a,b,dx,dy])=>{x.beginPath();x.moveTo(a+dx*l,b);x.lineTo(a,b);x.lineTo(a,b+dy*l);x.stroke()})}
 x.restore()}
const D=[[.08,.06,60],[.92,.07,48],[.06,.94,56],[.93,.93,50],[.05,.47,40],[.95,.5,60],[.5,.03,34],[.2,.72,36],[.82,.74,38]];
export function compose(cv,s,A,w,h){
 U=w/1000;const W=1000,H=h/U;cv.width=w;cv.height=h;const x=cv.getContext('2d');x.setTransform(U,0,0,U,0,0);
 const o=OCC[s.occasion],img=A.bg,t=s.template,F=FONTS[s.font],pad=80;
 const tx=s.align==='left'?pad:s.align==='right'?W-pad:W/2;
 const ink=s.textColor||(t==='memory'&&img?'#ffffff':t==='vintage'?'#5a3d22':o.ink);
 const head=s.heading||o.heading,msg=s.message||o.msgs[0];
 const T=(str,y,size,col=ink,f=F)=>{if(!str)return y;x.font=`500 ${size}px ${f}`;x.fillStyle=col;x.textAlign=s.align;x.textBaseline='top';
  const L=wrap(x,str,W-2*pad);L.forEach((l,i)=>x.fillText(l,tx,y+i*size*1.25));return y+L.length*size*1.25};
 let qs=Math.min(s.qrSize*10*(t==='minimal'?1.2:1),W-2*pad-60);
 const card=(Y,q=qs,fill='#fff')=>{const S=q+60,X=(W-S)/2;x.save();x.shadowColor='rgba(0,0,0,.22)';x.shadowBlur=40*U;x.shadowOffsetY=12*U;x.fillStyle=fill;rr(x,X,Y,S,S,28);x.fill();x.restore();
  frame(x,s.frame,X,Y,S,o.accent);drawQR(x,A.m,X+30,Y+30,q,s,A.logo);return Y+S};
 const decor=()=>{if(!s.decor||t==='minimal')return;(t==='romantic'?D:D.slice(0,4)).forEach(([a,b,z],i)=>{x.save();x.globalAlpha=.55;x.font=`${z}px serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=o.accent;x.translate(a*W,b*H);x.rotate((i%3-1)*.35);x.fillText(t==='romantic'&&i%3===0?'🌹':o.glyph,0,0);x.restore()})};
 const foot=y=>{y=T(msg,y,32);y=T(s.date,y+6,26);T(s.signature,y+8,52,ink,FONTS.script)};
 if(t==='polaroid'){photo(x,null,0,0,W,H,s,o,0);decor();
  const ph=Math.min(H*.52,W*.8),pw=Math.min(W*.7,ph*.95),X=(W-pw)/2,Y=50;
  x.save();x.translate(W/2,Y+ph/2);x.rotate(-.03);x.translate(-W/2,-Y-ph/2);
  x.shadowColor='rgba(0,0,0,.25)';x.shadowBlur=30*U;x.shadowOffsetY=10*U;x.fillStyle='#fff';x.fillRect(X,Y,pw,ph);x.shadowColor='transparent';
  photo(x,img,X+26,Y+26,pw-52,ph-146,s,o,0);
  let fs=56;x.font=`500 ${fs}px ${FONTS.script}`;while(x.measureText(head).width>pw-60&&fs>26){fs-=2;x.font=`500 ${fs}px ${FONTS.script}`}
  x.fillStyle=s.textColor||'#3a3a3d';x.textAlign='center';x.textBaseline='top';x.fillText(head,W/2,Y+ph-102);
  x.font=`500 30px ${FONTS.script}`;x.fillText(s.date||s.subtitle||'',W/2,Y+ph-50);x.restore();
  const q=Math.max(200,Math.min(qs,H-(Y+ph)-25-60-40));const e=card(Y+ph+25,q);if(H-e>130)foot(e+24);return}
 if(t==='memory'||t==='romantic')photo(x,img,0,0,W,H,s,o,0);
 if(t==='romantic'&&img){x.fillStyle=rgba(o.c1,.5);x.fillRect(0,0,W,H)}
 if(t==='minimal'){x.fillStyle='#fbf8f3';x.fillRect(0,0,W,H)}
 if(t==='vintage'){x.fillStyle='#f3e7cf';x.fillRect(0,0,W,H);let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  x.fillStyle='rgba(120,90,50,.08)';for(let i=0;i<2500;i++)x.fillRect(rnd()*W,rnd()*H,1.6,1.6);
  const g=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.8);g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(120,80,30,.25)');x.fillStyle=g;x.fillRect(0,0,W,H)}
 decor();
 x.save();x.strokeStyle=t==='vintage'?'#7a5c3a':o.accent;x.lineWidth=3;
 if(t==='vintage'){rr(x,26,26,W-52,H-52,4);x.stroke();x.lineWidth=1.2;rr(x,40,40,W-80,H-80,2);x.stroke()}
 if(t==='romantic'){rr(x,24,24,W-48,H-48,30);x.stroke()}x.restore();
 let y=t==='vintage'?80:70;
 if(t==='vintage'&&img){photo(x,img,pad,y,W-2*pad,H*.2,s,o,24);y+=H*.2+30}
 y=T(head,y,t==='minimal'?54:68);y=T(s.subtitle,y+8,34);
 const q=Math.max(220,Math.min(qs,H-y-30-60-180));
 const e=card(y+30,q,t==='vintage'?'#fffaf0':'#fff');foot(e+30)}
