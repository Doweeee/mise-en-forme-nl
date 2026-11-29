/* ---------- Utilitaires communs ----------
   Repris du prototype « Outil de publication Pause IA ». */

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const svgUrl=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);

/* Dates */
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
function fd(iso){if(!iso)return'';const d=new Date(iso);return d.getDate()+' '+MOIS[d.getMonth()]}
function fdt(iso){const d=new Date(iso);return fd(iso)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function fdy(iso){const[y,m,d]=iso.slice(0,10).split('-');return `${+d} ${MOIS[+m-1]} ${y}`}
function local(d){return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)}
function nowIso(){const d=new Date();d.setSeconds(0,0);return local(d)}

/* Message temporaire, avec bouton « Annuler » facultatif */
function toast(m,undo){const h=$('#toastHost');h.innerHTML=`<div class="toast" role="status"><span>${esc(m)}</span>${undo?'<button class="btn sm" id="tUndo">Annuler</button>':''}</div>`;
 if(undo)$('#tUndo').onclick=()=>{undo();h.innerHTML=''};clearTimeout(toast.t);toast.t=setTimeout(()=>h.innerHTML='',undo?6000:4000)}

/* Téléchargement d'un fichier généré dans le navigateur */
function downloadFile(name,blob){
 const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
}

/* Position du curseur dans une zone éditable */
function caretOff(el){const s=getSelection();if(!s.rangeCount)return 0;const r=s.getRangeAt(0);const pre=r.cloneRange();pre.selectNodeContents(el);pre.setEnd(r.endContainer,r.endOffset);return pre.toString().length}
function setCaret(el,off){
 (el.closest?.('[contenteditable="true"]')||el).focus();const r=document.createRange();const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let t,rem=off,done=false;
 while((t=w.nextNode())){if(rem<=t.length){r.setStart(t,rem);done=true;break}rem-=t.length}
 if(!done){r.selectNodeContents(el);r.collapse(false)}else r.collapse(true);
 const s=getSelection();s.removeAllRanges();s.addRange(r);
}
