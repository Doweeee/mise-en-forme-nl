/* ---------- Éditeur de newsletter : vue, barre de mise en forme, glisser-déposer ---------- */

/* Vue d'édition */
const NLV={mobile:false,add:false,plus:null,paste:false};
const TITLED=['article','intro','cta'];
function nlLabel(b,i,N){return b.t==='article'?(N.num[i]?`Article ${pad2n(N.num[i])}`:'Article'):NLTYPES.find(x=>x[0]===b.t)[1]}
function zoneOf(b,i){if(TITLED.includes(b.t))return `blocks.${i}.corps`;if(b.t==='pauseia'&&b.actus.length)return `blocks.${i}.actus.${b.actus.length-1}.corps`;return null}
function plusHtml(b,i){
 const z=zoneOf(b,i),opts=[];
 if(z)opts.push(['p','Paragraphe'],['h3','Sous-titre'],['quote','Citation'],['btn','Bouton'],['img','Image'],['duo','Image + bouton (même ligne)']);
 if(b.titre===null)opts.unshift(['titre',"Titre de l'article"]);
 if(b.t==='pauseia'){if(b.actus.some(a=>a.titre===null))opts.unshift(['atitre',"Titre d'actu"]);opts.push(['actu','Actu Pause IA'])}
 if(!opts.length)return'';
 return `<div class="nl-plusw${NLV.plus===i?' open':''}"><button class="nl-plus" data-act="nlPlus" data-i="${i}" title="Ajouter un encart" aria-label="Ajouter un encart">+</button>${NLV.plus===i?`<div class="fmlist">${opts.map(([k,l])=>`<button data-act="nlPlusAdd" data-i="${i}" data-v="${k}">${l}</button>`).join('')}</div>`:''}</div>`;
}
const segBtn=(i,k,v,l,on)=>`<button class="btn sm ${on?'sel':''}" data-act="nlSet" data-i="${i}" data-k="${k}" data-v="${v}">${l}</button>`;
function nlGutter(b,i,nl,N){
 let o='';
 if(b.t==='cta')o=segBtn(i,'fond','sombre','Sombre',b.fond==='sombre')+segBtn(i,'fond','clair','Clair',b.fond==='clair');
 if(b.t==='article')o=(nl.tpl==='actu'&&b.titre!==null?`<button class="btn sm ${b.nonum?'':'sel'}" data-act="nlTogNum" data-i="${i}" title="Afficher ou masquer le numéro du titre" aria-pressed="${!b.nonum}">N°</button>`:'')+segBtn(i,'fond','clair','Clair',b.fond!=='sombre')+segBtn(i,'fond','sombre','Sombre',b.fond==='sombre');
 if(b.t==='sommaire')o=segBtn(i,'style','clair','Clair',b.style==='clair')+segBtn(i,'style','sombre','Sombre',b.style==='sombre')+'<span class="tiny muted">Construit à partir des articles</span>';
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
/* Redessine l'éditeur sans faire bouger la page */
function renderNl(focus){
 const d=curDoc(),nl=d&&d.nl,host=$('#nlhost');if(!nl||!host)return;
 const x=scrollX,y=scrollY;
 if(NLV.mobile){host.innerHTML=`<div class="nl-mob"><iframe title="Aperçu mobile" srcdoc="${esc(nlExport(nl,true))}"></iframe><p class="tiny muted">Aperçu mobile, en lecture seule. Repassez sur « Ordinateur » pour modifier.</p></div>`}
 else host.innerHTML=nlEditHtml(nl);
 renderChecks();
 if(focus)nlFocus(focus);
 scrollTo(x,y);tbPos();
}
function nlSyncAll(){document.querySelectorAll('.nl-mail .nlz').forEach(z=>nlInput(z));document.querySelectorAll('.nl-mail .nlf').forEach(f=>nlInput(f))}
function renderChecks(){const d=curDoc(),c=$('#nlchk');if(!c||!d)return;const l=nlChecks(d.nl);
 c.innerHTML=l.length?`<details><summary><span class="pill warn">${l.length} point${l.length>1?'s':''} à vérifier</span></summary><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`:'<span class="pill ok">Prête pour CiviCRM</span>';
}
let chkT;const checksSoon=()=>{clearTimeout(chkT);chkT=setTimeout(renderChecks,300)};
function nlFocus({path,k,off}){const el=document.querySelector(`[data-z="${path}"]`)||document.querySelector(`[data-f="${path}"]`);if(!el)return;const tgt=el.dataset.z?zoneItems(el)[k||0]:el;if(tgt)setCaret(tgt,off??0)}
function pasteHtml(){return `<div class="nl-pastebox" id="nlpaste"><div class="row"><b>Coller la newsletter depuis Notion</b><span class="grow"></span><button class="icbtn" data-act="nlPasteClose" title="Fermer" aria-label="Fermer">✕</button></div>
 <p class="tiny muted">Collez le corps de la newsletter, sans le titre principal. <b>Titre 1</b> → titre de bloc · <b>Titre 2</b> → sous-titre · <code>Bouton : [texte](lien)</code> → bouton · <code>Image : description</code> → emplacement d'image (suivie d'une ligne Bouton : image et bouton côte à côte). Gras, italique et liens sont gardés.</p>
 <div class="nl-pastearea" id="nlpastearea" contenteditable="true" data-ph="Collez ici (Ctrl+V)…"></div>
 <div class="row" style="margin-top:10px"><span class="tiny muted">Remplace le contenu actuel, sauf le titre principal.</span><span class="grow"></span><button class="btn" data-act="nlPasteClose">Annuler</button><button class="btn primary" data-act="nlPasteApply">Mettre en forme</button></div></div>`}
function vNl(d){
 $('#view').innerHTML=`<div class="nled">
  <div class="dmeta">
   <span class="tpill nl">Newsletter</span>
   <label class="row" style="gap:6px">Modèle <select data-chg="nltpl">${NLTPL.map(([k,l])=>`<option value="${k}" ${d.nl.tpl===k?'selected':''}>${l}</option>`).join('')}</select></label>
  </div>
  <div class="nlbar">
   <div class="seg" role="group" aria-label="Aperçu"><button class="${NLV.mobile?'':'on'}" data-act="nlView" data-v="0">Ordinateur</button><button class="${NLV.mobile?'on':''}" data-act="nlView" data-v="1">Mobile</button></div>
   <div id="nlchk" class="nlchk"></div><span class="grow"></span>
   <div class="nl-pastew"><button class="btn" data-act="nlPasteOpen">Coller depuis Notion</button>${NLV.paste?pasteHtml():''}</div>
   <button class="btn" data-act="nlDownload">Télécharger .html</button><button class="btn primary" data-act="nlCopy">Copier le HTML pour CiviCRM</button>
  </div>
  <div id="nlhost"></div></div>
  <div id="nltb" class="nltb" hidden></div>`;
 renderNl();
}

/* Barre de mise en forme : à droite de l'aperçu, à la hauteur de la ligne en cours */
let TB={el:null,range:null,link:false};
const curLink=()=>{const s=getSelection();let n=s.anchorNode;while(n&&n!==TB.el){if(n.nodeType===1&&n.tagName==='A')return n;n=n.parentNode}return null};
function tbHtml(){
 const z=TB.el&&TB.el.dataset.z,split=z&&/^blocks\.\d+\.corps$/.test(z);
 if(TB.link)return `<input type="text" id="tblink" placeholder="https://… (vide : retirer le lien)" aria-label="Adresse du lien" style="width:100%;padding:4px 8px;font-size:13px"><button class="bb" data-tb="linkok">OK</button><button class="bb" data-tb="linkno">Annuler</button>`;
 return `<button class="bb" data-tb="bold" title="Gras (Ctrl+B)"><b>G</b></button><button class="bb" data-tb="italic" title="Italique (Ctrl+I)"><i>I</i></button><button class="bb" data-tb="link" title="Ajouter, modifier ou retirer un lien">Lien</button>
 <span class="tbsep"></span>${NLCL.map(([k,l])=>`<button class="sw" style="background:${NLC[k]};width:20px;height:20px" data-tb="c-${k}" title="${l}" aria-label="Couleur ${l}"></button>`).join('')}
 ${z?`<span class="tbbr"></span>${split?'<button class="bb" data-tb="t-titre" title="Ce paragraphe devient le titre d\'un nouvel article (le bloc est coupé ici)">Titre</button>':''}<button class="bb" data-tb="t-p">Texte</button><button class="bb" data-tb="t-h3">Sous-titre</button><button class="bb" data-tb="t-li">Puce</button><span class="tbbr"></span><button class="bb" data-tb="img" title="Réserver l'emplacement d'une image sous ce paragraphe">+ Image</button>${split?'<button class="bb" data-tb="split" title="Couper le bloc : ce paragraphe et la suite passent dans un nouveau bloc">Scinder ici</button>':''}`:''}
 <span class="tbbr"></span><button class="bb tbdel" data-tb="del" title="${z?'Supprimer cet encart':'Supprimer ce titre'}">Supprimer</button>`;
}
function tbShow(el){TB.el=el;TB.link=false;const t=$('#nltb');if(!t)return;t.innerHTML=tbHtml();t.hidden=false;tbPos()}
function caretRect(){const s=getSelection();if(!TB.el||!s.rangeCount||!TB.el.contains(s.anchorNode))return null;
 const rg=s.getRangeAt(0),rs=rg.getClientRects();if(rs.length&&rs[0].height)return rs[0];
 let n=s.anchorNode;if(n.nodeType===3)n=n.parentNode;return n&&n.getBoundingClientRect?n.getBoundingClientRect():null}
function tbPos(){const t=$('#nltb');if(!t||t.hidden||!TB.el||!TB.el.isConnected)return;
 const blk=(TB.el.closest('.nlb')||TB.el).getBoundingClientRect(),r=caretRect()||TB.el.getBoundingClientRect();
 const left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,blk.right+16+206+14));
 const top=Math.max(8,Math.min(innerHeight-t.offsetHeight-8,r.top-6));
 t.style.left=left+'px';t.style.top=top+'px'}
function tbHide(){const t=$('#nltb');if(t)t.hidden=true;TB.el=null}
function nlInput(f){
 const d=curDoc(),nl=d&&d.nl;if(!nl)return;
 const zz=f.closest&&f.closest('.nlz');if(zz&&zz!==f){f=zz;const ph=document.activeElement;if(ph&&ph.dataset.qk&&!ph.textContent)ph.innerHTML=''}
 if(f.dataset.z){setP(nl,f.dataset.z,sanZone(f))}
 else if(f.dataset.f){const path=f.dataset.f;if(f.classList.contains('plain'))setP(nl,path,f.textContent.replace(/ /g,' '));else setP(nl,path,sanInline(f,f.classList.contains('br')));if(!f.textContent)f.innerHTML='';
  const m=path.match(/^(blocks\.\d+(?:\.actus\.\d+)?)\.titre$/);if(m){const o=getP(nl,m[1]);if(!o.court){const s=document.querySelector(`[data-f="${m[1]}.court"]`);if(s)s.dataset.ph=plainOf(o.titre)||'Titre court'}}}
 touchDoc(d);checksSoon();
}
/* Indice de l'encart qui contient le curseur dans une zone */
function itemIdx(el){const s=getSelection();let n=s.anchorNode;while(n&&n.parentNode!==el&&!(n.parentNode&&n.parentNode.classList&&n.parentNode.classList.contains('nl-row')))n=n.parentNode;return n?zoneItems(el).indexOf(n):-1}
const newImg=(o={})=>Object.assign({t:'img',src:'',nom:'',taille:100,pos:'centre'},o);
function tbAct(k){
 const el=TB.el;if(!el)return;const d=curDoc(),nl=d.nl;
 if(k==='bold')document.execCommand('bold');
 else if(k==='italic')document.execCommand('italic');
 else if(k.startsWith('c-')){document.execCommand('styleWithCSS',false,false);document.execCommand('foreColor',false,NLC[k.slice(2)])}
 else if(k==='del'){
  if(el.dataset.z){nlInput(el);const idx=itemIdx(el);const items=getP(nl,el.dataset.z);if(idx<0||!items[idx])return;
   const x=items.splice(idx,1)[0],z=el.dataset.z;tbHide();touchDoc(d);renderNl(items.length?{path:z,k:Math.max(0,idx-1),off:1e6}:null);toast('Encart supprimé.',()=>{items.splice(idx,0,x);touchDoc(d);renderNl()});return}
  const path=el.dataset.f,old=getP(nl,path);setP(nl,path,null);tbHide();touchDoc(d);renderNl();toast('Titre supprimé. Le « + » sous le bloc permet de le remettre.',()=>{setP(nl,path,old);touchDoc(d);renderNl()});return;
 }
 else if(k==='link'){const s=getSelection(),a=curLink();
  if(a){const r=document.createRange();r.selectNodeContents(a);s.removeAllRanges();s.addRange(r)}
  else if(!s.rangeCount||s.isCollapsed){toast("Sélectionnez d'abord le texte à lier.");return}
  TB.range=s.getRangeAt(0).cloneRange();TB.a=a;TB.link=true;$('#nltb').innerHTML=tbHtml();tbPos();setTimeout(()=>{const i=$('#tblink');if(i){i.value=a?a.getAttribute('href')||'':'';i.focus({preventScroll:true});i.select()}});return}
 else if(k==='linkok'||k==='linkno'){const url=$('#tblink')?.value.trim();TB.link=false;el.focus({preventScroll:true});const s=getSelection();s.removeAllRanges();if(TB.range)s.addRange(TB.range);
  if(k==='linkok'){if(url)document.execCommand('createLink',false,/^(https?:|mailto:|#|\{)/.test(url)?url:'https://'+url);else if(TB.a&&TB.a.isConnected)TB.a.replaceWith(...TB.a.childNodes);else document.execCommand('unlink')}TB.a=null;
  $('#nltb').innerHTML=tbHtml();tbPos()}
 else if(k==='img'&&el.dataset.z){
  nlInput(el);let idx=itemIdx(el);if(idx<0)idx=zoneItems(el).length-1;
  const items=getP(nl,el.dataset.z);items.splice(idx+1,0,newImg());if(idx+1===items.length-1)items.push({t:'p',h:''});touchDoc(d);renderNl({path:el.dataset.z,k:idx+2,off:0});return;
 }
 else if(k==='split'&&el.dataset.z){nlInput(el);splitAt(el.dataset.z,itemIdx(el));return}
 else if(k==='t-titre'&&el.dataset.z){nlInput(el);titleAt(el.dataset.z,itemIdx(el));return}
 else if(k.startsWith('t-')&&el.dataset.z){
  nlInput(el);const idx=itemIdx(el),n=zoneItems(el)[idx];if(!n)return;const off=caretOff(n);
  const items=getP(nl,el.dataset.z);if(!items[idx]||!['p','h3','li'].includes(items[idx].t))return;items[idx].t=k.slice(2);touchDoc(d);renderNl({path:el.dataset.z,k:idx,off});return;
 }
 nlInput(el);tbPos();
}
/* Scinder un bloc : l'encart k et la suite passent dans un nouveau bloc, sans titre, juste en dessous */
function splitAt(z,k){
 const d=curDoc(),nl=d.nl,i=+z.split('.')[1],b=nl.blocks[i],items=b.corps||[];
 if(k<=0||k>=items.length){toast('Placez le curseur sur le paragraphe qui doit commencer le nouveau bloc.');return}
 const nb=Object.assign(nlBlock(b.t==='intro'?'article':b.t),{titre:null,nonum:true,fond:b.fond||'clair',corps:items.splice(k)});
 nl.blocks.splice(i+1,0,nb);tbHide();touchDoc(d);renderNl();
 toast('Bloc scindé.',()=>{nl.blocks.splice(i+1,1);b.corps=items.concat(nb.corps);touchDoc(d);renderNl()});
}

/* « Titre » : le paragraphe k devient le titre d'un article. En tête d'un bloc sans titre, il prend la place du titre ;
   sinon le bloc est coupé et la suite forme un nouvel article sous ce titre. */
function titleAt(z,k){
 const d=curDoc(),nl=d.nl,i=+z.split('.')[1],b=nl.blocks[i],items=b.corps||[],it=items[k];
 if(!it||!['p','h3','li'].includes(it.t)||!plainOf(it.h)){toast("Placez le curseur sur le paragraphe qui doit devenir le titre.");return}
 if(k===0&&b.titre===null){b.titre=it.h;items.splice(0,1)}
 else{const nb=Object.assign(nlBlock(b.t==='intro'?'article':b.t),{titre:it.h,court:'',nonum:!!b.nonum,fond:b.fond||'clair',corps:items.splice(k+1)});items.splice(k,1);nl.blocks.splice(i+1,0,nb)}
 tbHide();touchDoc(d);renderNl();
}
/* Curseur de taille : le chiffre suit pendant le glissement, la taille s'applique au relâchement (la page ne bouge pas) */
document.addEventListener('input',e=>{const f=e.target;if(f.dataset?.imgk!=='taille'||f.type!=='range')return;const n=f.closest('.nl-img')?.querySelector('input[type=number][data-imgk]');if(n)n.value=Math.round(+f.value)});
document.addEventListener('change',e=>{const f=e.target;if(f.dataset?.imgk!=='taille')return;const d=curDoc(),it=getP(d.nl,f.dataset.z)[+f.dataset.k];if(!it)return;it.taille=Math.max(5,Math.min(100,Math.round(+f.value||100)));touchDoc(d);renderNl()});

/* Événements propres à l'éditeur */
document.addEventListener('focusin',e=>{const f=e.target;if(!f.closest?.('.nl-mail'))return;if((f.dataset.f&&!f.classList.contains('plain'))||f.dataset.z)tbShow(f);else tbHide()});
document.addEventListener('focusout',e=>{if(!e.target.closest?.('.nl-mail'))return;const to=e.relatedTarget;if(to&&to.closest?.('#nltb'))return;setTimeout(()=>{if(!document.activeElement?.closest?.('#nltb')&&!document.activeElement?.closest?.('.nl-mail [contenteditable]'))tbHide()},0)});
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('#nltb [data-tb]');if(!b)return;e.preventDefault();tbAct(b.dataset.tb)});
document.addEventListener('selectionchange',()=>{if(TB.el&&!TB.link)tbPos()});
document.addEventListener('keydown',e=>{
 const f=e.target;
 if(e.key==='Escape'&&closeMenus())return;
 if(f.id==='tblink'&&(e.key==='Enter'||e.key==='Escape')){e.preventDefault();tbAct(e.key==='Enter'?'linkok':'linkno');return}
 if(!f.closest?.('.nl-mail'))return;
 if((f.dataset.f||f.dataset.qk)&&e.key==='Enter'){e.preventDefault();if(e.shiftKey&&f.classList.contains('br'))document.execCommand('insertLineBreak')}
 const rich=f.dataset.f&&!f.classList.contains('plain')||f.dataset.z;
 if(rich&&(e.metaKey||e.ctrlKey)&&['b','i'].includes(e.key.toLowerCase())){e.preventDefault();document.execCommand(e.key.toLowerCase()==='b'?'bold':'italic');nlInput(f)}
});
/* Plusieurs lignes collées dans une zone : insérées à l'endroit du curseur, puces et sous-titres compris */
function pasteLines(z,lines){
 const s=getSelection();if(!s.isCollapsed)document.execCommand('delete');nlInput(z);
 const d=curDoc(),path=z.dataset.z,items=getP(d.nl,path),k=itemIdx(z),it=items[k];
 const add=lines.map(l=>({t:l.kind==='li'?'li':/^h/.test(l.kind)?'h3':'p',h:l.html}));let at=items.length,n=0;
 if(it&&['p','h3','li'].includes(it.t)){
  const el=zoneItems(z)[k],r=s.getRangeAt(0),part=(a,b)=>{const q=document.createRange();q.selectNodeContents(el);if(a)q.setStart(r.endContainer,r.endOffset);if(b)q.setEnd(r.startContainer,r.startOffset);return sanInline(q.cloneContents(),true)};
  const avant=part(false,true),apres=part(true,false);
  if(plainOf(avant)){if(add[0].t==='p')add[0]={t:it.t,h:avant+add[0].h};else add.unshift({t:it.t,h:avant})}
  n=plainOf(add[add.length-1].h).length;if(plainOf(apres))add[add.length-1].h+=apres;
  items.splice(k,1,...add);at=k;
 }else{items.push(...add);n=1e6}
 touchDoc(d);renderNl({path,k:at+add.length-1,off:n});
}
/* Collage : gras, italique et liens gardés ; plusieurs paragraphes dans une zone de texte */
document.addEventListener('paste',e=>{
 if(e.target.matches?.('input,textarea'))return;const f=e.target.closest?.('.nl-mail [contenteditable="true"]');if(!f)return;e.preventDefault();
 const cd=e.clipboardData,html=cd?.getData('text/html')||'',t=(cd?.getData('text/plain')||'').replace(/\r/g,'');
 const plain=f.classList.contains('plain')||f.dataset.qk!==undefined;
 if(plain){document.execCommand('insertText',false,t.replace(/\s*\n\s*/g,' '));return}
 const lines=clipLines(html,t).filter(l=>l.html&&plainOf(l.html));if(!lines.length)return;
 const z=f.closest('.nlz')||(f.dataset.z?f:null);
 if(z&&lines.length>1){pasteLines(z,lines.map(bulletOf));return}
 /* Les espaces en bord de collage sont perdus par le navigateur : insécables le temps de l'insertion */
 document.execCommand('insertHTML',false,lines.map(l=>l.html).join(' ').replace(/^ | $/g,'&nbsp;'));
 nlInput(z||f);
});
window.addEventListener('scroll',tbPos,{passive:true});
window.addEventListener('resize',tbPos);
document.addEventListener('change',e=>{const f=e.target;if(f.dataset&&(f.dataset.nlimg||f.dataset.nlbl)){const z=f.closest('.nlz');if(z)nlInput(z)}});
document.addEventListener('click',e=>{const a=e.target.closest?.('.nl-mail a');if(a)e.preventDefault()},true);
/* Un clic en dehors d'un menu (+ encart, + bloc, collage Notion) le ferme */
function closeMenus(except){let done=false;
 if(NLV.plus!=null&&except!=='plus'){NLV.plus=null;document.querySelectorAll('.nl-plusw').forEach(w=>{w.classList.remove('open');w.querySelector('.fmlist')?.remove()});done=true}
 if(NLV.add&&except!=='add'){NLV.add=false;document.querySelector('.nl-add .fmlist')?.remove();done=true}
 if(NLV.paste&&except!=='paste'){NLV.paste=false;$('#nlpaste')?.remove();done=true}
 return done}
document.addEventListener('pointerdown',e=>{const t=e.target;
 closeMenus(t.closest?.('.nl-plusw')?'plus':t.closest?.('.nl-add')?'add':t.closest?.('.nl-pastew')?'paste':null)},true);

/* Glisser-déposer des encarts et des titres de bloc */
let NLH=null,NLDR=null;
function nlhEl(){let h=$('#nlh');if(!h){h=document.createElement('div');h.id='nlh';h.className='nlh';h.title='Glisser pour déplacer';h.setAttribute('aria-hidden','true');h.textContent='⋮⋮';document.body.appendChild(h);const l=document.createElement('div');l.id='nlline';l.className='nlline';document.body.appendChild(l)}return h}
function nlItemAt(t){const row=t.closest?.('.nl-mail .nl-row > *');if(row)return row;const it=t.closest?.('.nl-mail .nlz > *');return it&&it.parentNode.classList.contains('nlz')&&!it.classList.contains('nl-row')?it:null}
/* Titre de bloc (article, introduction, appel à l'action) sous le pointeur */
function nlTitleAt(t){const f=t.closest?.('.nl-mail [data-f$=".titre"]');if(!f)return null;const m=f.dataset.f.match(/^blocks\.(\d+)\.titre$/);if(!m)return null;
 const b=curDoc().nl.blocks[+m[1]];return b&&TITLED.includes(b.t)?{i:+m[1],el:f.closest('h2')||f}:null}
document.addEventListener('mousemove',e=>{
 if(NLDR||!$('.nl-mail'))return;const h=nlhEl();
 if(e.target.closest?.('#nlh'))return;
 const it=nlItemAt(e.target),ti=!it&&nlTitleAt(e.target);
 if(it||ti){const el=it||ti.el,r=el.getBoundingClientRect();NLH=it?{z:it.closest('.nlz').dataset.z,k:zoneItems(it.closest('.nlz')).indexOf(it),r}:{title:ti.i,r};h.title=it?'Glisser pour déplacer':'Glisser le titre à l\'endroit où la section doit commencer';h.style.left=(r.left+scrollX-26)+'px';h.style.top=(r.top+scrollY+Math.min(6,r.height/2-9))+'px';h.classList.add('on');return}
 if(NLH){const r=NLH.r;if(e.clientX>=r.left-40&&e.clientX<=r.right&&e.clientY>=r.top-4&&e.clientY<=r.bottom+4)return}
 h.classList.remove('on');NLH=null;
});
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest?.('#nlh')||!NLH)return;e.preventDefault();
 nlSyncAll();
 NLDR={src:NLH.title!=null?{title:NLH.title}:{z:NLH.z,k:NLH.k},tgt:null};document.body.classList.add('nl-dragging');
 const tick=()=>{if(!NLDR)return;const y=NLDR.y??innerHeight/2,edge=70;const v=y<edge?-(edge-y)/3:y>innerHeight-edge?(y-innerHeight+edge)/3:0;if(v){scrollBy(0,v);if(NLDR.x!=null)nlDragAt(NLDR.x,NLDR.y)}requestAnimationFrame(tick)};requestAnimationFrame(tick);
 const src=NLH.title!=null?nlTitleAt(document.querySelector(`[data-f="blocks.${NLH.title}.titre"]`))?.el:(z=>z&&zoneItems(z)[NLH.k])(document.querySelector(`.nlz[data-z="${NLH.z}"]`));if(src)src.classList.add('nl-src');
});
document.addEventListener('pointermove',e=>{if(!NLDR)return;NLDR.x=e.clientX;NLDR.y=e.clientY;nlDragAt(e.clientX,e.clientY)});
function nlDragAt(cx,cy){
 const line=$('#nlline');
 const el=document.elementFromPoint(cx,cy);let z=el&&el.closest?.('.nl-mail .nlz');
 if(z&&NLDR.src.title!=null&&!/^blocks\.\d+\.corps$/.test(z.dataset.z))z=null;
 if(!z){line.classList.remove('on');NLDR.tgt=null;return}
 const kids=zoneItems(z),items=getP(curDoc().nl,z.dataset.z)||[];let idx=kids.findIndex(c=>{const r=c.getBoundingClientRect();return cy<r.top+r.height/2});if(idx<0)idx=kids.length;
 if(!items.length)idx=0;
 const zr=z.getBoundingClientRect(),y=idx<kids.length?kids[idx].getBoundingClientRect().top-4:kids[kids.length-1].getBoundingClientRect().bottom+2;
 Object.assign(line.style,{left:(zr.left+scrollX)+'px',width:zr.width+'px',top:(y+scrollY)+'px'});line.classList.add('on');NLDR.tgt={z:z.dataset.z,idx};
}
document.addEventListener('pointerup',()=>{
 if(!NLDR)return;const {src,tgt}=NLDR;NLDR=null;document.body.classList.remove('nl-dragging');$('#nlline')?.classList.remove('on');$('#nlh')?.classList.remove('on');
 document.querySelectorAll('.nl-src').forEach(x=>x.classList.remove('nl-src'));
 if(!tgt)return;
 if(src.title!=null){moveTitle(src.title,tgt);return}
 const d=curDoc(),nl=d.nl,si=getP(nl,src.z),it=si&&si[src.k];if(!it)return;let ti=getP(nl,tgt.z);if(!ti){ti=[];setP(nl,tgt.z,ti)}
 let idx=Math.min(tgt.idx,ti.length);
 if(src.z===tgt.z){if(idx===src.k||idx===src.k+1)return;si.splice(src.k,1);if(idx>src.k)idx--;si.splice(idx,0,it)}else{si.splice(src.k,1);ti.splice(idx,0,it)}
 touchDoc(d);renderNl();
});
/* Déplacer un titre de bloc : en tête d'un bloc, il remplace (échange) le titre ; au milieu, il coupe le bloc et ouvre une nouvelle section */
function moveTitle(i,{z,idx}){
 const d=curDoc(),nl=d.nl,keep=clone(nl.blocks),sb=nl.blocks[i],tb=nl.blocks[+z.split('.')[1]];if(!sb||!tb)return;
 const title=sb.titre,court=sb.court||'';
 if(idx===0){if(tb===sb)return;sb.titre=tb.titre===undefined?null:tb.titre;tb.titre=title;if(sb.t==='article'&&tb.t==='article'){sb.court=tb.court||'';tb.court=court}}
 else{const items=tb.corps||[];
  const nb=Object.assign(nlBlock(tb.t==='intro'?'article':tb.t),{titre:title,court,nonum:!!sb.nonum,fond:tb.fond||'clair',corps:items.splice(idx)});
  sb.titre=null;sb.court='';nl.blocks.splice(nl.blocks.indexOf(tb)+1,0,nb)}
 if(sb.titre===null&&!(sb.corps||[]).length&&TITLED.includes(sb.t))nl.blocks.splice(nl.blocks.indexOf(sb),1);
 touchDoc(d);renderNl();toast('Titre déplacé.',()=>{nl.blocks=keep;touchDoc(d);renderNl()});
}

Object.assign(ACT,{
 nlView(b){NLV.mobile=b.dataset.v==='1';tbHide();vNl(curDoc())},
 nlCopy(){nlSyncAll();const h=nlExport(curDoc().nl);try{navigator.clipboard.writeText(h).then(()=>toast("HTML copié. Dans CiviCRM, collez-le dans l'éditeur en mode source."),()=>toast('Copie refusée par le navigateur.'))}catch(_){toast('Copie refusée par le navigateur.')}},
 nlDownload(){nlSyncAll();const d=curDoc();const ml=moisLabel().normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,'-');downloadFile(`pauseia-newsletter-${ml}.html`,new Blob([nlExport(d.nl)],{type:'text/html'}))},
 nlMove(b){const nl=nlOf(),i=+b.dataset.i,j=i+ +b.dataset.v;if(j<0||j>=nl.blocks.length||nl.blocks[j].t==='hero'||nl.blocks[i].t==='hero')return;[nl.blocks[i],nl.blocks[j]]=[nl.blocks[j],nl.blocks[i]];touchDoc(curDoc());renderNl()},
 nlDel(b){const d=curDoc(),nl=d.nl,i=+b.dataset.i,x=nl.blocks[i];nl.blocks.splice(i,1);touchDoc(d);renderNl();toast('Bloc supprimé.',()=>{nl.blocks.splice(i,0,x);touchDoc(d);renderNl()})},
 nlAddMenu(){NLV.add=!NLV.add;NLV.plus=null;renderNl()},
 nlPlus(b){const i=+b.dataset.i;NLV.plus=NLV.plus===i?null:i;NLV.add=false;renderNl()},
 nlPlusAdd(b){const d=curDoc(),nl=d.nl,i=+b.dataset.i,x=nl.blocks[i],k=b.dataset.v;NLV.plus=null;
  if(k==='actu'){x.actus.push({titre:'',court:'',corps:[]});touchDoc(d);renderNl();return}
  const z=zoneOf(x,i);let items=getP(nl,z);if(!items){items=[];setP(nl,z,items)}
  if(k==='titre'){x.titre='';touchDoc(d);renderNl({path:`blocks.${i}.titre`});return}
  if(k==='atitre'){const j=x.actus.findIndex(a=>a.titre===null);x.actus[j].titre='';touchDoc(d);renderNl({path:`blocks.${i}.actus.${j}.titre`});return}
  const isle=['quote','btn','duo','img'].includes(k);
  if(k==='duo')items.push(newImg({taille:50,pos:'gauche'}),{t:'btn',texte:'',lien:''});else items.push(k==='quote'?{t:'quote',texte:'',auteur:''}:k==='btn'?{t:'btn',texte:'',lien:''}:k==='img'?newImg():{t:k,h:''});touchDoc(d);renderNl(isle?null:{path:z,k:items.length-1,off:0});
  if(isle)setTimeout(()=>{const zz=document.querySelector(`[data-z="${z}"]`),el=zz&&zoneItems(zz)[items.length-1];el?.querySelector('[data-qk=texte]')?.focus({preventScroll:true})})},
 nlAdd(b){const nl=nlOf();NLV.add=false;const nb=nlBlock(b.dataset.v);if(nb.t==='sommaire'&&nl.tpl!=='actu'){nb.style='sombre';nb.label='Pour aller plus loin'}nl.blocks.push(nb);touchDoc(curDoc());renderNl()},
 nlSet(b){const nl=nlOf(),x=nl.blocks[+b.dataset.i];x[b.dataset.k]=b.dataset.v;if(x.t==='sommaire'&&b.dataset.k==='style'&&['Au sommaire ce mois-ci','Pour aller plus loin',''].includes(x.label))x.label=b.dataset.v==='sombre'?'Pour aller plus loin':'Au sommaire ce mois-ci';touchDoc(curDoc());renderNl()},
 nlImgPos(b){const d=curDoc(),it=getP(d.nl,b.dataset.z)[+b.dataset.k];if(!it)return;it.pos=b.dataset.v;touchDoc(d);renderNl()},
 nlTogNum(b){const nl=nlOf(),x=nl.blocks[+b.dataset.i];x.nonum=!x.nonum;touchDoc(curDoc());renderNl()},
 nlAddActu(b){const nl=nlOf();nl.blocks[+b.dataset.i].actus.push({titre:'',court:'',corps:[]});touchDoc(curDoc());renderNl()},
 nlDelActu(b){const d=curDoc(),x=d.nl.blocks[+b.dataset.i],j=+b.dataset.j,a=x.actus[j];x.actus.splice(j,1);touchDoc(d);renderNl();toast('Actu retirée.',()=>{x.actus.splice(j,0,a);touchDoc(d);renderNl()})},
 nlItemDel(b){const d=curDoc(),items=getP(d.nl,b.dataset.z),k=+b.dataset.k,x=items[k];items.splice(k,1);touchDoc(d);renderNl();toast('Encart retiré.',()=>{items.splice(k,0,x);touchDoc(d);renderNl()})},
 /* Coller depuis Notion */
 nlPasteOpen(){if(NLV.paste){closeMenus();return}NLV.paste=true;$('.nl-pastew').insertAdjacentHTML('beforeend',pasteHtml());setTimeout(()=>$('#nlpastearea')?.focus({preventScroll:true}))},
 nlPasteClose(){NLV.paste=false;$('#nlpaste')?.remove()},
 nlPasteApply(){const a=$('#nlpastearea');if(!a)return;const blocks=notionBlocks(a);
  if(!blocks.length){toast('Rien à mettre en forme : collez le texte de la newsletter dans le cadre.');return}
  nlSyncAll();const d=curDoc(),nl=d.nl,keep=clone(nl.blocks);const hero=nl.blocks[0]&&nl.blocks[0].t==='hero'?[nl.blocks[0]]:[nlBlock('hero')];
  nl.blocks=[...hero,...blocks];NLV.paste=false;touchDoc(d);vNl(d);
  toast(`Newsletter mise en forme : ${blocks.length} bloc${blocks.length>1?'s':''}.`,()=>{nl.blocks=keep;touchDoc(d);renderNl()})}
});
