import QRCode from 'qrcode';
export const rr=(x,X,Y,w,h,r)=>{r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()};
export function validateUrl(v){const s=v.trim();if(!s)return 'Enter a URL.';let u;
 try{u=new URL(s)}catch{return 'Not a valid URL — include the scheme, e.g. https://example.com'}
 if(!/^https?:$/.test(u.protocol))return 'Only http:// and https:// URLs are supported.';
 if(!u.hostname.includes('.')&&u.hostname!=='localhost')return 'The URL needs a valid domain, e.g. example.com';return null}
export function makeMatrix(url,ecl){const q=QRCode.create(url,{errorCorrectionLevel:ecl});return {size:q.modules.size,get:(r,c)=>q.modules.get(r,c)===1||q.modules.get(r,c)===true}}
const lum=h=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255].map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)};
export const contrast=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
export function warnings(s,m,hasLogo){const w=[];
 if(lum(s.fg)>lum(s.bg))w.push('Light-on-dark (inverted) codes fail on many scanners. Use a dark foreground on a light background.');
 const c=contrast(s.fg,s.bg);if(c<4)w.push(`Contrast is only ${c.toFixed(1)}:1. Aim for 4:1 or higher.`);
 if(s.margin<4)w.push('Quiet zone is under 4 modules; many scanners need at least 4.');
 if(s.qrSize<30)w.push('The QR is small and may be hard to scan once printed.');
 if(m&&m.size>=45)w.push('This URL makes a dense code. A shorter link prints more reliably.');
 if(hasLogo&&s.ecl!=='H')w.push('A center logo is active, so error correction was raised to H automatically.');
 return w}
export function drawQR(x,m,X,Y,S,s,logo){
 const n=m.size,mg=s.margin,c=S/(n+2*mg);x.fillStyle=s.bg;x.fillRect(X,Y,S,S);x.fillStyle=s.fg;
 const fin=(r,k)=>(r<7&&k<7)||(r<7&&k>=n-7)||(r>=n-7&&k<7);
 for(let r=0;r<n;r++)for(let k=0;k<n;k++){if(!m.get(r,k)||fin(r,k))continue;const px=X+(k+mg)*c,py=Y+(r+mg)*c;
  if(s.style==='dots'){x.beginPath();x.arc(px+c/2,py+c/2,c*.47,0,7);x.fill()}
  else if(s.style==='rounded'){rr(x,px+.04*c,py+.04*c,c*.92,c*.92,c*.3);x.fill()}
  else x.fillRect(px-.3,py-.3,c+.6,c+.6)}
 [[0,0],[0,n-7],[n-7,0]].forEach(([r,k])=>{const px=X+(k+mg)*c,py=Y+(r+mg)*c,d=s.style==='square'?0:c*1.5;
  x.fillStyle=s.fg;rr(x,px,py,7*c,7*c,d);x.fill();x.fillStyle=s.bg;rr(x,px+c,py+c,5*c,5*c,d*.6);x.fill();x.fillStyle=s.fg;rr(x,px+2*c,py+2*c,3*c,3*c,d*.4);x.fill()});
 if(logo){const L=Math.max(3,Math.round(n*.2))*c,cx=X+S/2,cy=Y+S/2,pad=c*.6;
  x.fillStyle=s.bg;rr(x,cx-L/2-pad,cy-L/2-pad,L+2*pad,L+2*pad,L*.3);x.fill();
  x.save();rr(x,cx-L/2,cy-L/2,L,L,L*.25);x.clip();const k=Math.max(L/logo.width,L/logo.height);
  x.drawImage(logo,cx-logo.width*k/2,cy-logo.height*k/2,logo.width*k,logo.height*k);x.restore()}}
