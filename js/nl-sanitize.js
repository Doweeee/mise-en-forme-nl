/* ---------- Nettoyage de ce que le navigateur produit dans les zones éditables ----------
   Seules les marques autorisées sont gardées : gras, liens, couleurs de la charte. */

function colorKey(x){const raw=(x.tagName==='FONT'?x.getAttribute('color'):x.style&&x.style.color)||x.dataset?.c||'';if(NLC[raw])return raw;const v=raw.toLowerCase().replace(/\s/g,'');const m=v.match(/^rgba?\((\d+),(\d+),(\d+)/);return C2K[m?`${m[1]},${m[2]},${m[3]}`:v]||null}
function sanInline(root,allowBr){
 const walk=n=>{let s='';n.childNodes.forEach(x=>{
  if(x.nodeType===3){s+=esc(x.textContent.replace(/ /g,' '));return}
  if(x.nodeType!==1)return;const tag=x.tagName.toLowerCase();
  if(tag==='br'){s+=allowBr?'<br>':' ';return}
  let r=walk(x);if(!r)return;
  const bold=tag==='b'||tag==='strong'||(+x.style?.fontWeight>=600);
  if(tag!=='a'&&!bold){const c=colorKey(x);if(c)r=`<span data-c="${c}">${r}</span>`}
  if(bold)r=`<strong>${r}</strong>`;
  if(tag==='a'&&x.getAttribute('href'))r=`<a href="${esc(x.getAttribute('href'))}">${r}</a>`;
  s+=r;});return s};
 let out=walk(root),prev;do{prev=out;out=out.replace(/<span data-c="(\w+)">((?:(?!<span)[\s\S])*?)<\/span>(\s*)<span data-c="\1">/g,'<span data-c="$1">$2$3')}while(out!==prev);
 return out;
}
function sanZone(z){
 const items=[];
 z.childNodes.forEach(c=>{
  if(c.nodeType===3){if(c.textContent.trim())items.push({t:'p',h:esc(c.textContent)});return}
  if(c.nodeType!==1||c.classList?.contains('nl-ui'))return;
  if(c.dataset&&c.dataset.img){items.push({t:'img',src:(c.querySelector('input')?.value??c.dataset.src??'').trim()});return}
  if(c.dataset&&c.dataset.btn){items.push({t:'btn',texte:(c.querySelector('[data-qk=texte]')?.textContent||'').replace(/\u00A0/g,' '),lien:c.querySelector('input')?.value||''});return}
  if(c.dataset&&c.dataset.quote){items.push({t:'quote',texte:(c.querySelector('[data-qk=texte]')?.textContent||'').replace(/\u00A0/g,' '),auteur:(c.querySelector('[data-qk=auteur]')?.textContent||'').replace(/\u00A0/g,' ')});return}
  const tag=c.tagName.toLowerCase();const t=tag==='h3'?'h3':c.classList.contains('nl-li')?'li':'p';
  const isBlock=['p','div','h3','h1','h2'].includes(tag);
  const h=(isBlock?sanInline(c,true):sanInline({childNodes:[c]},true)).replace(/<br>$/,'');
  h.split('<br>').forEach(part=>items.push({t,h:part}));
 });
 return items;
}
