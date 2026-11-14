import {jsPDF} from 'jspdf';
import {compose,SIZES} from './render.js';
import {drawQR} from './qr.js';
export function paint(cv,s,A,mode,w){
 if(mode==='qr'){const t=A.m.size+2*s.margin,S=Math.ceil(w/t)*t;cv.width=cv.height=S;drawQR(cv.getContext('2d'),A.m,0,0,S,s,A.logo)}
 else{const[a,b]=SIZES[s.print];compose(cv,s,A,w,Math.round(w*b/a))}return cv}
const save=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
export function exportPNG(s,A,mode){const cv=paint(document.createElement('canvas'),s,A,mode,mode==='qr'?1500:SIZES[s.print][0]*300);
 cv.toBlob(b=>b?save(b,`memora-${mode}-${s.print}.png`):alert('Export failed'),'image/png')}
export function exportPDF(s,A){const[a,b]=SIZES[s.print];const cv=paint(document.createElement('canvas'),s,A,'design',a*300);
 const p=new jsPDF({unit:'in',format:[a,b],orientation:'portrait'});p.addImage(cv.toDataURL('image/png'),'PNG',0,0,a,b);p.save(`memora-print-${s.print}.pdf`)}
