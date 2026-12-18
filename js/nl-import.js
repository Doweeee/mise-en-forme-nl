/* ---------- Import de texte : collage riche et « Coller depuis Notion » ----------
   Lit le HTML du presse-papiers (Notion, Google Docs, Word, site web) ou du texte au format Markdown,
   et le découpe en lignes typées, en ne gardant que les marques autorisées (gras, italique, liens, couleurs). */

/* Markdown dans une ligne déjà échappée : [texte](lien), **gras**, *italique* */
function mdInline(h){
 return h.replace(/\[([^\]]+)\]\(((?:https?:|mailto:)[^)\s]+)\)/g,(_,t,u)=>`<a href="${u}">${t}</a>`)
  .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g,'<strong>$1</strong>')
  .replace(/(^|[^*\w])\*(?=\S)([^*]*?\S)\*(?![*\w])/g,'$1<em>$2</em>');
}
const BLK=/^(P|DIV|H1|H2|H3|H4|H5|H6|LI|BLOCKQUOTE|UL|OL|SECTION|ARTICLE|HEADER|FOOTER|TABLE|THEAD|TBODY|TR|TD|TH|FIGURE|PRE)$/;
const tagKind=t=>t==='H1'?'h1':t==='H2'?'h2':/^H[3-6]$/.test(t)?'h3':t==='LI'?'li':t==='BLOCKQUOTE'?'quote':'p';
/* Lignes d'un fragment DOM : [{kind:'p'|'h1'|'h2'|'h3'|'li'|'quote'|'img', html}] */
function domLines(root){
 const out=[];let buf=null;
 const push=(kind,node)=>sanInline(node,true).split('<br>').forEach(part=>{part=part.trim();if(plainOf(part))out.push({kind,html:part})});
 const flush=()=>{if(buf){push('p',buf);buf=null}};
 const walk=(n,ov)=>{n.childNodes.forEach(x=>{
  if(x.nodeType===1){const T=x.tagName;
   if(/^(STYLE|SCRIPT|META|TITLE|LINK)$/.test(T))return;
   if(T==='IMG'){flush();out.push({kind:'img',html:''});return}
   if(BLK.test(T)){flush();const k=tagKind(T),inh=k==='p'?ov:k;
    if(x.querySelector('p,div,h1,h2,h3,h4,h5,h6,li,blockquote,ul,ol,table,img'))walk(x,inh);else push(inh||'p',x);return}
  }
  if(x.nodeType===3&&!x.textContent.trim()&&!buf)return;
  if(!buf)buf=document.createElement('span');buf.appendChild(x.cloneNode(true));
 });flush()};
 walk(root,null);return out;
}
/* Collage dans l'éditeur : HTML si disponible, sinon texte (Markdown compris) */
function clipLines(html,text){
 if(html){const t=document.createElement('template');t.innerHTML=html.replace(/<!--[\s\S]*?-->/g,'');const l=domLines(t.content);
  /* Une seule ligne : on garde les espaces de début et de fin (collage au milieu d'une phrase) */
  if(l.length===1&&l[0].kind!=='img')l[0].html=sanInline(t.content,false).replace(/\s+/g,' ');return l}
 return text.split(/\n+/).map(l=>l.trim()).filter(Boolean).map(l=>({kind:'p',html:mdInline(esc(l))}));
}

/* « Coller depuis Notion » : du texte de la newsletter aux blocs de l'éditeur
   Titre 1 → nouveau bloc titré ; Titre 2 / 3 → sous-titre ; « Bouton : [texte](lien) » → bouton ;
   « Image : description » → emplacement d'image ; une image suivie d'un bouton → image et bouton sur une ligne. */
function notionBlocks(root){
 const blocks=[];let cur=null;
 const open=titre=>{cur=Object.assign(nlBlock('article'),{titre,nonum:true,corps:[]});blocks.push(cur)};
 const add=it=>{if(!cur)open(null);cur.corps.push(it)};
 domLines(root).forEach(({kind,html})=>{
  if(kind==='img'){add({t:'img',src:'',nom:'',taille:100,pos:'centre'});return}
  html=mdInline(html);let text=plainOf(html);
  const md=text.match(/^(#{1,3})\s+/);if(md){kind=['h1','h2','h3'][md[1].length-1];html=html.replace(/^\s*#{1,3}\s+/,'');text=plainOf(html)}
  else if(/^[-*•]\s+/.test(text)){kind='li';html=html.replace(/^\s*[-*•]\s+/,'')}
  const bt=text.match(/^bouton\s*:\s*(.*)$/i);
  if(bt){const a=html.match(/<a href="([^"]*)">([\s\S]*?)<\/a>/);const texte=a?plainOf(a[2]):bt[1].trim(),lien=a?a[1].replace(/&amp;/g,'&'):'';
   const last=cur&&cur.corps[cur.corps.length-1];
   if(last&&last.t==='img'&&(+last.taille||100)>=100)Object.assign(last,{taille:50,pos:'gauche'});add({t:'btn',texte,lien});return}
  const im=text.match(/^image\s*:?\s*(.*)$/i);
  if(im&&/^image\s*:/i.test(text)){const v=im[1].trim();add(Object.assign({t:'img',src:'',nom:'',taille:100,pos:'centre'},/^https?:\/\//.test(v)?{src:v}:{nom:v}));return}
  if(kind==='h1'){open(html);return}
  if(kind==='h2'||kind==='h3'){add({t:'h3',h:html});return}
  if(kind==='quote'){add({t:'quote',texte:text.replace(/^[«"]\s*|\s*[»"]$/g,''),auteur:''});return}
  add({t:kind==='li'?'li':'p',h:html});
 });
 return blocks.filter(b=>b.titre!==null||b.corps.length);
}
