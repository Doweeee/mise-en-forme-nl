/* ---------- Nettoyage de ce que le navigateur produit dans les zones éditables ----------
   Seules les marques autorisées sont gardées : gras, italique, liens, couleurs de la charte. */

function colorKey(x){const raw=(x.tagName==='FONT'?x.getAttribute('color'):x.style&&x.style.color)||x.dataset?.c||'';if(NLC[raw])return raw;const v=raw.toLowerCase().replace(/\s/g,'');const m=v.match(/^rgba?\((\d+),(\d+),(\d+)/);return C2K[m?`${m[1]},${m[2]},${m[3]}`:v]||null}
function isBold(x,tag){const w=x.style?.fontWeight;if(w==='normal'||(+w&&+w<600))return false;return tag==='b'||tag==='strong'||w==='bold'||+w>=600}
function isItalic(x,tag){const s=x.style?.fontStyle;if(s==='normal')return false;return tag==='i'||tag==='em'||s==='italic'}
function sanInline(root,allowBr){
 const walk=n=>{let s='';n.childNodes.forEach(x=>{
  if(x.nodeType===3){s+=esc(x.textContent.replace(/ /g,' '));return}
  if(x.nodeType!==1)return;const tag=x.tagName.toLowerCase();
  if(tag==='br'){s+=allowBr?'<br>':' ';return}
  if(/^(style|script|meta|title|img)$/.test(tag))return;
  let r=walk(x);if(!r)return;
  const bold=isBold(x,tag),ital=isItalic(x,tag);
  if(tag!=='a'&&!bold){const c=colorKey(x);if(c)r=`<span data-c="${c}">${r}</span>`}
  if(ital)r=`<em>${r}</em>`;
  if(bold)r=`<strong>${r}</strong>`;
  if(tag==='a'&&x.getAttribute('href'))r=`<a href="${esc(x.getAttribute('href'))}">${r}</a>`;
  s+=r;});return s};
 let out=walk(root),prev;do{prev=out;out=out.replace(/<span data-c="(\w+)">((?:(?!<span)[\s\S])*?)<\/span>(\s*)<span data-c="\1">/g,'<span data-c="$1">$2$3').replace(/<\/(strong|em)>(\s*)<\1>/g,'$2')}while(out!==prev);
 return out;
}
const qtext=(c,k)=>(c.querySelector(`[data-qk=${k}]`)?.textContent||'').replace(/ /g,' ');
function sanZone(z){
 const items=[];
 const one=c=>{
  if(c.nodeType===3){if(c.textContent.trim())items.push({t:'p',h:esc(c.textContent)});return}
  if(c.nodeType!==1||c.classList?.contains('nl-ui'))return;
  const ds=c.dataset||{};
  if(ds.img){items.push({t:'img',src:(c.querySelector('[data-nlimg]')?.value??ds.src??'').trim(),lien:(c.querySelector('[data-imglien]')?.value||'').trim(),nom:ds.nom||'',taille:+ds.taille||100,pos:ds.pos||'centre'});return}
  if(ds.btn){items.push({t:'btn',texte:qtext(c,'texte'),lien:c.querySelector('input')?.value||''});return}
  if(ds.quote){items.push({t:'quote',texte:qtext(c,'texte'),auteur:qtext(c,'auteur')});return}
  const tag=c.tagName.toLowerCase();const t=tag==='h3'?'h3':c.classList.contains('nl-li')?'li':'p';
  const isBlock=['p','div','h3','h1','h2'].includes(tag);
  const h=(isBlock?sanInline(c,true):sanInline({childNodes:[c]},true)).replace(/<br>$/,'');
  /* Maj+Entrée : le saut de ligne reste dans le même paragraphe ou la même puce */
  items.push({t,h});
 };
 /* Les rangées bouton + image contiennent deux éléments */
 z.childNodes.forEach(c=>{if(c.nodeType===1&&c.classList.contains('nl-row'))c.childNodes.forEach(x=>{if(x.nodeType===1)one(x)});else one(c)});
 return items;
}
