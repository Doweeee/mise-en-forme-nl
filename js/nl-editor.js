/* ---------- Éditeur de newsletter : vue, barre de mise en forme, glisser-déposer ----------
   Repris du prototype. */

/* Vue d'édition */
const NLV={mobile:false,add:false};
function nlLabel(b,i,N){return b.t==='article'?`Article ${pad2n(N.num[i])}`:NLTYPES.find(x=>x[0]===b.t)[1]}
function zoneOf(b,i){if(['article','intro','cta'].includes(b.t))return `blocks.${i}.corps`;if(b.t==='pauseia'&&b.actus.length)return `blocks.${i}.actus.${b.actus.length-1}.corps`;return null}
function plusHtml(b,i){
 const z=zoneOf(b,i),opts=[];
 if(z)opts.push(['p','Paragraphe'],['h3','Sous-titre'],['quote','Citation'],['btn','Bouton']);
 if(b.titre===null)opts.unshift(['titre','Titre']);
 if(b.t==='pauseia'){if(b.actus.some(a=>a.titre===null))opts.unshift(['atitre',"Titre d'actu"]);opts.push(['actu','Actu Pause IA'])}
 if(!opts.length)return'';
 return `<div class="nl-plusw${NLV.plus===i?' open':''}"><button class="nl-plus" data-act="nlPlus" data-i="${i}" title="Ajouter un encart" aria-label="Ajouter un encart">+</button>${NLV.plus===i?`<div class="fmlist">${opts.map(([k,l])=>`<button data-act="nlPlusAdd" data-i="${i}" data-v="${k}">${l}</button>`).join('')}</div>`:''}</div>`;
}
function nlGutter(b,i,nl,N){
 let o='';
 if(b.t==='cta')o=`<button class="btn sm ${b.fond==='sombre'?'sel':''}" data-act="nlSet" data-i="${i}" data-k="fond" data-v="sombre">Sombre</button><button class="btn sm ${b.fond==='clair'?'sel':''}" data-act="nlSet" data-i="${i}" data-k="fond" data-v="clair">Clair</button>`;
 if(b.t==='sommaire')o=`<button class="btn sm ${b.style==='clair'?'sel':''}" data-act="nlSet" data-i="${i}" data-k="style" data-v="clair">Clair</button><button class="btn sm ${b.style==='sombre'?'sel':''}" data-act="nlSet" data-i="${i}" data-k="style" data-v="sombre">Sombre</button><span class="tiny muted">Construit à partir des articles</span>`;
 if(b.t==='pauseia')o=`<button class="btn sm" data-act="nlAddActu" data-i="${i}">+ Actu</button>`;
 if(b.t==='hero'&&i===0)return `<div class="nlg"><b class="small">Titre principal</b><div class="tiny muted">Toujours en tête.</div></div>`;
 const top=nl.blocks[0]&&nl.blocks[0].t==='hero'?1:0;
 return `<div class="nlg"><div class="row" style="gap:4px"><b class="small">${nlLabel(b,i,N)}</b><span class="grow"></span><button class="icbtn" data-act="nlMove" data-i="${i}" data-v="-1" title="Monter" aria-label="Monter" ${i>top?'':'disabled'}>↑</button><button class="icbtn" data-act="nlMove" data-i="${i}" data-v="1" title="Descendre" aria-label="Descendre" ${i<nl.blocks.length-1?'':'disabled'}>↓</button><button class="icbtn" data-act="nlDel" data-i="${i}" title="Supprimer le bloc" aria-label="Supprimer le bloc">✕</button></div>${o?`<div class="row" style="gap:4px;margin-top:6px">${o}</div>`:''}</div>`;
}
const TBL=r=>`<table border="0" cellpadding="0" cellspacing="0" role="presentation" width="620" style="width:620px;background-color:#FFFFFF;"><tbody>${r}</tbody></table>`;
function nlEditHtml(nl){
 const N=nlNums(nl);IMGN.n=0;
 return `<div class="nl-mail">
 <div class="nlb fixed"><table border="0" cellpadding="0" cellspacing="0" role="presentation" width="620"><tbody><tr>${NAVROW}</tr></tbody></table></div>
 <div class="nlb fixed">${TBL(headRows('edit',nl,true))}<div class="nlg"><b class="small">En-tête</b><div class="tiny muted">Fixe. Le bandeau orange se modifie.</div></div></div>
 ${nl.blocks.map((b,i)=>`<div class="nlb" data-i="${i}">${TBL(sepBefore(nl,i)+blockRows('edit',b,i,nl,N))}${nlGutter(b,i,nl,N)}${plusHtml(b,i)}</div>`).join('')}
 <div class="nl-add"><button class="btn sm" data-act="nlAddMenu">+ Ajouter un bloc</button>${NLV.add?`<div class="fmlist" style="top:auto;bottom:calc(100% + 4px)">${NLTYPES.filter(([k])=>k!=='hero'&&k!=='don').map(([k,l])=>`<button data-act="nlAdd" data-v="${k}">${l}</button>`).join('')}</div>`:''}</div>
 <div class="nlb fixed">${TBL(footRows('edit',true))}<div class="nlg"><b class="small">Pied de page</b><div class="tiny muted">Fixe. Jetons CiviCRM conservés.</div></div></div>
 </div>`;
}
function renderNl(focus){
 const d=curDoc(),nl=d&&d.nl,host=$('#nlhost');if(!nl||!host)return;
 if(NLV.mobile){host.innerHTML=`<div class="nl-mob"><iframe title="Aperçu mobile" srcdoc="${esc(nlExport(nl,true))}"></iframe><p class="tiny muted">Aperçu mobile, en lecture seule. Repassez sur « Ordinateur » pour modifier.</p></div>`}
 else host.innerHTML=nlEditHtml(nl);
 renderChecks();
 if(focus)nlFocus(focus);
}
function nlSyncAll(){document.querySelectorAll('.nl-mail .nlz').forEach(z=>nlInput(z));document.querySelectorAll('.nl-mail .nlf').forEach(f=>nlInput(f))}
function renderChecks(){const d=curDoc(),c=$('#nlchk');if(!c||!d)return;const l=nlChecks(d.nl);
 c.innerHTML=l.length?`<details><summary><span class="pill warn">${l.length} point${l.length>1?'s':''} à vérifier</span></summary><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:'<span class="pill ok">Prête pour CiviCRM</span>';
}
let chkT;const checksSoon=()=>{clearTimeout(chkT);chkT=setTimeout(renderChecks,300)};
function nlFocus({path,k,off}){const el=document.querySelector(`[data-z="${path}"]`)||document.querySelector(`[data-f="${path}"]`);if(!el)return;const tgt=el.dataset.z?el.children[k||0]:el;if(tgt)setCaret(tgt,off??0)}
function vNl(d){
 $('#view').innerHTML=`<div class="nled">
  <div class="dtitle" contenteditable="true" data-din="title" data-ph="Nom interne de la newsletter">${esc(d.title)}</div>
  <div class="dmeta">
   <span class="tpill nl">Newsletter</span>
   <label class="row" style="gap:6px">Modèle <select data-chg="nltpl">${NLTPL.map(([k,l])=>`<option value="${k}" ${d.nl.tpl===k?'selected':''}>${l}</option>`).join('')}</select></label>
   <select data-chg="dstat" aria-label="État"><option value="brouillon" ${d.statut!=='pret'?'selected':''}>Brouillon</option><option value="pret" ${d.statut==='pret'?'selected':''}>Prête</option></select>
   <label class="row" style="gap:6px">Envoi prévu <input type="date" data-chg="dprevu" value="${d.prevu||''}"></label>
  </div>
  <label class="f" style="max-width:720px;margin-bottom:14px"><span class="lab">Objet du mail<span class="hint">à reporter dans CiviCRM à l'envoi, n'apparaît pas dans la newsletter</span></span><input type="text" data-nlin="objet" value="${esc(d.nl.objet||'')}" placeholder="Objet visible dans la boîte de réception"></label>
  <div class="nlbar">
   <div class="seg" role="group" aria-label="Aperçu"><button class="${NLV.mobile?'':'on'}" data-act="nlView" data-v="0">Ordinateur</button><button class="${NLV.mobile?'on':''}" data-act="nlView" data-v="1">Mobile</button></div>
   <div id="nlchk" class="nlchk"></div><span class="grow"></span>
   <button class="btn" data-act="nlDownload">Télécharger .html</button><button class="btn primary" data-act="nlCopy">Copier le HTML pour CiviCRM</button>
  </div>
  <div id="nlhost"></div></div>
  <div id="nltb" class="nltb" hidden></div>`;
 renderNl();
}

/* Barre de mise en forme */
let TB={el:null,range:null,link:false};
function tbHtml(){
 const z=TB.el&&TB.el.dataset.z;
 if(TB.link)return `<input type="text" id="tblink" placeholder="https://…" aria-label="Adresse du lien" style="width:240px;padding:4px 8px;font-size:13px"><button class="bb" data-tb="linkok">OK</button><button class="bb" data-tb="linkno">Annuler</button>`;
 return `<button class="bb" data-tb="bold" title="Gras (Ctrl+B)"><b>G</b></button><button class="bb" data-tb="link" title="Lien">Lien</button><button class="bb" data-tb="unlink" title="Retirer le lien">Sans lien</button>
 <span class="tbsep"></span>${NLCL.map(([k,l])=>`<button class="sw" style="background:${NLC[k]};width:20px;height:20px" data-tb="c-${k}" title="${l}" aria-label="Couleur ${l}"></button>`).join('')}<span class="tbsep"></span><button class="bb tbdel" data-tb="del" title="${z?'Supprimer cet encart':'Supprimer ce titre'}">Supprimer</button>
 ${z?`<span class="tbsep"></span><button class="bb" data-tb="t-p">Texte</button><button class="bb" data-tb="t-h3">Sous-titre</button><button class="bb" data-tb="t-li">Puce</button><span class="tbsep"></span><button class="bb" data-tb="img" title="Réserver l'emplacement d'une image sous ce paragraphe">+ Image</button>`:''}`;
}
function tbShow(el){TB.el=el;TB.link=false;const t=$('#nltb');if(!t)return;t.innerHTML=tbHtml();t.hidden=false;tbPos()}
function tbPos(){const t=$('#nltb');if(!t||t.hidden||!TB.el)return;const r=TB.el.getBoundingClientRect();let top=r.top-t.offsetHeight-8;if(top<8)top=r.bottom+8;t.style.top=top+'px';t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,r.left))+'px'}
function tbHide(){const t=$('#nltb');if(t)t.hidden=true;TB.el=null}
function nlInput(f){
 const d=curDoc(),nl=d&&d.nl;if(!nl)return;
 const zz=f.closest&&f.closest('.nlz');if(zz&&zz!==f){f=zz;const ph=document.activeElement;if(ph&&ph.dataset.qk&&!ph.textContent)ph.innerHTML=''}
 if(f.dataset.z){setP(nl,f.dataset.z,sanZone(f))}
 else{const path=f.dataset.f;if(f.classList.contains('plain'))setP(nl,path,f.textContent.replace(/ /g,' '));else setP(nl,path,sanInline(f,f.classList.contains('br')));if(!f.textContent)f.innerHTML='';
  const m=path.match(/^(blocks\.\d+(?:\.actus\.\d+)?)\.titre$/);if(m){const o=getP(nl,m[1]);if(!o.court){const s=document.querySelector(`[data-f="${m[1]}.court"]`);if(s)s.dataset.ph=plainOf(o.titre)||'Titre court'}}}
 touchDoc(d);checksSoon();
}
function tbAct(k){
 const el=TB.el;if(!el)return;const d=curDoc(),nl=d.nl;
 if(k==='bold')document.execCommand('bold');
 else if(k.startsWith('c-')){document.execCommand('styleWithCSS',false,false);document.execCommand('foreColor',false,NLC[k.slice(2)])}
 else if(k==='del'){
  if(el.dataset.z){nlInput(el);const s=getSelection();let n=s.anchorNode;while(n&&n.parentNode!==el)n=n.parentNode;const kids=[...el.childNodes].filter(c=>c.nodeType===1);const idx=n?kids.indexOf(n):-1;const items=getP(nl,el.dataset.z);if(idx<0||!items[idx])return;
   const x=items.splice(idx,1)[0],z=el.dataset.z;tbHide();touchDoc(d);renderNl(items.length?{path:z,k:Math.max(0,idx-1),off:1e6}:null);toast('Encart supprimé.',()=>{items.splice(idx,0,x);touchDoc(d);renderNl()});return}
  const path=el.dataset.f,old=getP(nl,path);setP(nl,path,null);tbHide();touchDoc(d);renderNl();toast('Titre supprimé. Le « + » sous le bloc permet de le remettre.',()=>{setP(nl,path,old);touchDoc(d);renderNl()});return;
 }
 else if(k==='unlink')document.execCommand('unlink');
 else if(k==='link'){const s=getSelection();if(!s.rangeCount||s.isCollapsed){toast("Sélectionnez d'abord le texte à lier.");return}TB.range=s.getRangeAt(0).cloneRange();TB.link=true;$('#nltb').innerHTML=tbHtml();tbPos();setTimeout(()=>$('#tblink')?.focus());return}
 else if(k==='linkok'||k==='linkno'){const url=$('#tblink')?.value.trim();TB.link=false;el.focus();const s=getSelection();s.removeAllRanges();if(TB.range)s.addRange(TB.range);if(k==='linkok'&&url)document.execCommand('createLink',false,/^(https?:|mailto:|#|\{)/.test(url)?url:'https://'+url);$('#nltb').innerHTML=tbHtml();tbPos()}
 else if(k==='img'&&el.dataset.z){
  nlInput(el);const s=getSelection();let n=s.anchorNode;while(n&&n.parentNode!==el)n=n.parentNode;const kids=[...el.childNodes].filter(c=>c.nodeType===1);const idx=n?kids.indexOf(n):kids.length-1;
  const items=getP(nl,el.dataset.z);items.splice(idx+1,0,{t:'img',src:''});if(idx+1===items.length-1)items.push({t:'p',h:''});touchDoc(d);renderNl({path:el.dataset.z,k:idx+2,off:0});return;
 }
 else if(k.startsWith('t-')&&el.dataset.z){
  nlInput(el);const s=getSelection();let n=s.anchorNode;while(n&&n.parentNode!==el)n=n.parentNode;if(!n)return;const idx=[...el.childNodes].filter(c=>c.nodeType===1&&!c.classList.contains('nl-ui')).indexOf(n);const off=caretOff(n);
  const items=getP(nl,el.dataset.z);if(!items[idx])return;items[idx].t=k.slice(2);touchDoc(d);renderNl({path:el.dataset.z,k:idx,off});return;
 }
 nlInput(el);
}

/* Événements propres à l'éditeur */
document.addEventListener('focusin',e=>{const f=e.target;if(!f.closest?.('.nl-mail'))return;if((f.dataset.f&&!f.classList.contains('plain'))||f.dataset.z)tbShow(f);else tbHide()});
document.addEventListener('focusout',e=>{if(!e.target.closest?.('.nl-mail'))return;const to=e.relatedTarget;if(to&&to.closest?.('#nltb'))return;setTimeout(()=>{if(!document.activeElement?.closest?.('#nltb')&&!document.activeElement?.closest?.('.nl-mail [contenteditable]'))tbHide()},0)});
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('#nltb [data-tb]');if(!b)return;e.preventDefault();tbAct(b.dataset.tb)});
document.addEventListener('keydown',e=>{
 const f=e.target;
 if(f.id==='tblink'&&(e.key==='Enter'||e.key==='Escape')){e.preventDefault();tbAct(e.key==='Enter'?'linkok':'linkno');return}
 if(!f.closest?.('.nl-mail'))return;
 if((f.dataset.f||f.dataset.qk)&&e.key==='Enter'){e.preventDefault();if(e.shiftKey&&f.classList.contains('br'))document.execCommand('insertLineBreak')}
 if((f.dataset.f&&!f.classList.contains('plain')||f.dataset.z)&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='b'){e.preventDefault();document.execCommand('bold');nlInput(f)}
});
document.addEventListener('paste',e=>{if(e.target.matches?.('input,textarea'))return;const f=e.target.closest?.('.nl-mail [contenteditable="true"]');if(!f)return;e.preventDefault();const t=(e.clipboardData?.getData('text/plain')||'').replace(/\r/g,'');document.execCommand('insertText',false,f.dataset.z?t.replace(/\n{2,}/g,'\n'):t.replace(/\s*\n\s*/g,' '))});
window.addEventListener('scroll',tbPos,{passive:true});
document.addEventListener('change',e=>{const f=e.target;if(f.dataset&&(f.dataset.nlimg||f.dataset.nlbl)){const z=f.closest('.nlz');if(z)nlInput(z)}});
document.addEventListener('click',e=>{const a=e.target.closest?.('.nl-mail a');if(a)e.preventDefault()},true);


/* Glisser-déposer des encarts */
let NLH=null,NLDR=null;
function nlhEl(){let h=$('#nlh');if(!h){h=document.createElement('div');h.id='nlh';h.className='nlh';h.title='Glisser pour déplacer';h.setAttribute('aria-hidden','true');h.textContent='⋮⋮';document.body.appendChild(h);const l=document.createElement('div');l.id='nlline';l.className='nlline';document.body.appendChild(l)}return h}
function nlItemAt(t){const it=t.closest?.('.nl-mail .nlz > *');return it&&it.parentNode.classList.contains('nlz')?it:null}
document.addEventListener('mousemove',e=>{
 if(NLDR||!$('.nl-mail'))return;const h=nlhEl();
 if(e.target.closest?.('#nlh'))return;
 const it=nlItemAt(e.target);
 if(it){const r=it.getBoundingClientRect(),z=it.parentNode;NLH={z:z.dataset.z,k:[...z.children].indexOf(it),r};h.style.left=(r.left+scrollX-26)+'px';h.style.top=(r.top+scrollY+Math.min(6,r.height/2-9))+'px';h.classList.add('on');return}
 if(NLH){const r=NLH.r;if(e.clientX>=r.left-40&&e.clientX<=r.right&&e.clientY>=r.top-4&&e.clientY<=r.bottom+4)return}
 h.classList.remove('on');NLH=null;
});
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest?.('#nlh')||!NLH)return;e.preventDefault();
 const d=curDoc();const z=document.querySelector(`.nlz[data-z="${NLH.z}"]`);if(z)nlInput(z);
 NLDR={src:{z:NLH.z,k:NLH.k},tgt:null};document.body.classList.add('nl-dragging');
 const tick=()=>{if(!NLDR)return;const y=NLDR.y??innerHeight/2,edge=70;const v=y<edge?-(edge-y)/3:y>innerHeight-edge?(y-innerHeight+edge)/3:0;if(v){scrollBy(0,v);if(NLDR.x!=null)nlDragAt(NLDR.x,NLDR.y)}requestAnimationFrame(tick)};requestAnimationFrame(tick);
 const it=z&&z.children[NLH.k];if(it)it.classList.add('nl-src');
});
document.addEventListener('pointermove',e=>{if(!NLDR)return;NLDR.x=e.clientX;NLDR.y=e.clientY;nlDragAt(e.clientX,e.clientY)});
function nlDragAt(cx,cy){
 const e={clientX:cx,clientY:cy};const line=$('#nlline');
 const el=document.elementFromPoint(e.clientX,e.clientY);const z=el&&el.closest?.('.nl-mail .nlz');
 if(!z){line.classList.remove('on');NLDR.tgt=null;return}
 const kids=[...z.children],items=getP(curDoc().nl,z.dataset.z)||[];let idx=kids.findIndex(c=>{const r=c.getBoundingClientRect();return e.clientY<r.top+r.height/2});if(idx<0)idx=kids.length;
 if(!items.length)idx=0;
 const zr=z.getBoundingClientRect(),y=idx<kids.length?kids[idx].getBoundingClientRect().top-4:kids[kids.length-1].getBoundingClientRect().bottom+2;
 Object.assign(line.style,{left:(zr.left+scrollX)+'px',width:zr.width+'px',top:(y+scrollY)+'px'});line.classList.add('on');NLDR.tgt={z:z.dataset.z,idx};
}
document.addEventListener('pointerup',()=>{
 if(!NLDR)return;const {src,tgt}=NLDR;NLDR=null;document.body.classList.remove('nl-dragging');$('#nlline')?.classList.remove('on');$('#nlh')?.classList.remove('on');
 document.querySelectorAll('.nl-src').forEach(x=>x.classList.remove('nl-src'));
 if(!tgt)return;const d=curDoc(),nl=d.nl,si=getP(nl,src.z),it=si&&si[src.k];if(!it)return;let ti=getP(nl,tgt.z);if(!ti){ti=[];setP(nl,tgt.z,ti)}
 let idx=Math.min(tgt.idx,ti.length);
 if(src.z===tgt.z){if(idx===src.k||idx===src.k+1)return;si.splice(src.k,1);if(idx>src.k)idx--;si.splice(idx,0,it)}else{si.splice(src.k,1);ti.splice(idx,0,it)}
 touchDoc(d);renderNl();
});
Object.assign(ACT,{
 nlView(b){NLV.mobile=b.dataset.v==='1';tbHide();vNl(curDoc())},
 nlCopy(){nlSyncAll();const h=nlExport(curDoc().nl);try{navigator.clipboard.writeText(h).then(()=>toast("HTML copié. Dans CiviCRM, collez-le dans l'éditeur en mode source."),()=>toast('Copie refusée par le navigateur.'))}catch(_){toast('Copie refusée par le navigateur.')}},
 nlDownload(){nlSyncAll();const d=curDoc();const ml=moisLabel(d.prevu).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,'-');downloadFile(`pauseia-newsletter-${ml}.html`,new Blob([nlExport(d.nl)],{type:'text/html'}))},
 nlMove(b){const nl=nlOf(),i=+b.dataset.i,j=i+ +b.dataset.v;if(j<0||j>=nl.blocks.length||nl.blocks[j].t==='hero'||nl.blocks[i].t==='hero')return;[nl.blocks[i],nl.blocks[j]]=[nl.blocks[j],nl.blocks[i]];touchDoc(curDoc());renderNl()},
 nlDel(b){const d=curDoc(),nl=d.nl,i=+b.dataset.i,x=nl.blocks[i];nl.blocks.splice(i,1);touchDoc(d);renderNl();toast('Bloc supprimé.',()=>{nl.blocks.splice(i,0,x);touchDoc(d);renderNl()})},
 nlAddMenu(){NLV.add=!NLV.add;NLV.plus=null;renderNl()},
 nlPlus(b){const i=+b.dataset.i;NLV.plus=NLV.plus===i?null:i;NLV.add=false;renderNl()},
 nlPlusAdd(b){const d=curDoc(),nl=d.nl,i=+b.dataset.i,x=nl.blocks[i],k=b.dataset.v;NLV.plus=null;
  if(k==='actu'){x.actus.push({titre:'',court:'',corps:[]});touchDoc(d);renderNl();return}
  const z=zoneOf(x,i);let items=getP(nl,z);if(!items){items=[];setP(nl,z,items)}
  if(k==='titre'){x.titre='';touchDoc(d);renderNl({path:`blocks.${i}.titre`});return}
  if(k==='atitre'){const j=x.actus.findIndex(a=>a.titre===null);x.actus[j].titre='';touchDoc(d);renderNl({path:`blocks.${i}.actus.${j}.titre`});return}
  const isle=k==='quote'||k==='btn';
  items.push(k==='quote'?{t:'quote',texte:'',auteur:''}:k==='btn'?{t:'btn',texte:'',lien:''}:{t:k,h:''});touchDoc(d);renderNl(isle?null:{path:z,k:items.length-1,off:0});
  if(isle)setTimeout(()=>{const el=document.querySelectorAll(`[data-z="${z}"] > *`)[items.length-1];el?.querySelector('[data-qk=texte]')?.focus()})},
 nlAdd(b){const nl=nlOf();NLV.add=false;const nb=nlBlock(b.dataset.v);if(nb.t==='sommaire'&&nl.tpl!=='actu'){nb.style='sombre';nb.label='Pour aller plus loin'}nl.blocks.push(nb);touchDoc(curDoc());renderNl();document.querySelector(`.nlb[data-i="${nl.blocks.length-1}"]`)?.scrollIntoView({block:'center'})},
 nlSet(b){const nl=nlOf(),x=nl.blocks[+b.dataset.i];x[b.dataset.k]=b.dataset.v;if(x.t==='sommaire'&&b.dataset.k==='style'&&['Au sommaire ce mois-ci','Pour aller plus loin',''].includes(x.label))x.label=b.dataset.v==='sombre'?'Pour aller plus loin':'Au sommaire ce mois-ci';touchDoc(curDoc());renderNl()},
 nlAddActu(b){const nl=nlOf();nl.blocks[+b.dataset.i].actus.push({titre:'',court:'',corps:[]});touchDoc(curDoc());renderNl()},
 nlDelActu(b){const d=curDoc(),x=d.nl.blocks[+b.dataset.i],j=+b.dataset.j,a=x.actus[j];x.actus.splice(j,1);touchDoc(d);renderNl();toast('Actu retirée.',()=>{x.actus.splice(j,0,a);touchDoc(d);renderNl()})},
 nlItemDel(b){const d=curDoc(),items=getP(d.nl,b.dataset.z),k=+b.dataset.k,x=items[k];items.splice(k,1);touchDoc(d);renderNl();toast('Encart retiré.',()=>{items.splice(k,0,x);touchDoc(d);renderNl()})},
});
