/* ---------- Rendu : aperçu éditable (m='edit') et HTML final pour CiviCRM (m='out') ----------
   Un seul générateur pour les deux. */

/* Texte : typographie à l'export, rendu des marques autorisées */
function typo(s){
 s=s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/'/g,'’');
 s=s.replace(/[  ]+([:!?»])/g,' $1').replace(/«[  ]*/g,'« ');
 return s.replace(/’/g,'&rsquo;').replace(/—/g,'&mdash;').replace(/·/g,'&middot;').replace(/ /g,'&nbsp;');
}
const txt=(s,m)=>m==='out'?typo(s||''):esc(s||'');
function rich(c,ctx,m){
 const t=document.createElement('template');t.innerHTML=c||'';
 const walk=n=>[...n.childNodes].map(x=>{
  if(x.nodeType===3)return txt(x.textContent,m);if(x.nodeType!==1)return'';
  const tag=x.tagName.toLowerCase(),inner=walk(x);
  if(tag==='strong')return `<strong style="font-weight:700;color:${ctx.dark?'#FFFFFF':'#222222'};">${inner}</strong>`;
  if(tag==='em'||tag==='i')return `<em style="font-style:italic;">${inner}</em>`;
  if(tag==='a')return `<a href="${esc(x.getAttribute('href')||'')}" style="color:#F7931D;text-decoration:underline;">${inner}</a>`;
  if(tag==='span'&&NLC[x.dataset.c])return `<span style="color:${NLC[x.dataset.c]};">${inner}</span>`;
  if(tag==='br')return'<br />';return inner;
 }).join('');
 return walk(t.content);
}

/* Rendu : un seul générateur pour l'aperçu éditable (m='edit') et le HTML final (m='out') */
function fld(m,tag,style,path,val,ph,o={}){
 if(val===null)return'';
 const ctx=o.ctx||{dark:false};const attrs=(o.id?` id="${o.id}"`:'')+(o.cls&&m==='out'?` class="${o.cls}"`:'');
 const inner=o.plain?txt(val,m):rich(val,ctx,m);
 if(m==='out')return (o.opt&&!plainOf(o.plain?esc(val||''):val))?'':`<${tag}${attrs} style="${style}">${inner}</${tag}>`;
 return `<${tag}${attrs} style="${style}" class="nlf${o.plain?' plain':''}${o.br?' br':''}" contenteditable="true" spellcheck="true" data-f="${path}" data-ph="${esc(ph)}"${ctx.dark?' data-dark="1"':''}>${inner}</${tag}>`;
}
/* Images : taille en % de la largeur du mail (620 px), position gauche / centre / droite.
   Une image placée sur le côté, juste avant ou après un bouton, se met sur la même ligne que lui. */
const imgPct=it=>Math.max(5,Math.min(100,Math.round(+it.taille||100)));
const imgW=it=>Math.round(620*imgPct(it)/100);
const PAIR_MAX=55;
const sideImg=it=>it&&it.t==='img'&&imgPct(it)<=PAIR_MAX&&(it.pos==='gauche'||it.pos==='droite');
function imgPairs(items){const p={},isB=x=>x&&x.t==='btn';
 items.forEach((it,i)=>{if(!sideImg(it)||p[i]!=null)return;if(isB(items[i+1])&&p[i+1]==null){p[i]=i+1;p[i+1]=i}else if(isB(items[i-1])&&p[i-1]==null){p[i]=i-1;p[i-1]=i}});return p}
const BTN_S=()=>ST.btnA.replace('padding:14px 32px;','padding:14px 20px;');
const imgSrc=(it,n)=>esc((it.src||'').trim()||`[URL_IMAGE_${n}]`);
/* Image cliquable si un lien est renseigné */
function imgLink(it,html){const u=(it.lien||'').trim();if(!u)return html;return `<a href="${esc(/^(https?:|mailto:|#|\{)/i.test(u)?u:'https://'+u)}" style="text-decoration:none;">${html}</a>`}
function imgOut(it,ctx){const n=++IMGN.n,bg=ctx.dark?'#222222':'#FFFFFF';
 if(imgPct(it)>=100)return `<tr><td style="padding:0;">${imgLink(it,`<img src="${imgSrc(it,n)}" alt="" style="width:100%;height:auto;display:block;" width="620" />`)}</td></tr>`;
 const W=imgW(it),al=it.pos==='gauche'?'left':it.pos==='droite'?'right':'center';
 return `<tr><td align="${al}" style="padding:0${al==='center'?'':' 32px'};background-color:${bg};">${imgLink(it,`<img alt="" src="${imgSrc(it,n)}" style="width:${W}px;max-width:100%;height:auto;display:block;${al==='center'?'margin:0 auto;':al==='right'?'margin:0 0 0 auto;':''}" width="${W}" />`)}</td></tr>`}
function pairOut(img,bt,ctx){const n=++IMGN.n,bg=ctx.dark?'#222222':'#FFFFFF',W=imgW(img),right=img.pos==='droite',side=right?'right':'left';
 const btc=`<td align="${side}" style="padding:0;vertical-align:middle;text-align:${side};" valign="middle"><table align="${side}" border="0" cellpadding="0" cellspacing="0" role="presentation"><tbody><tr><td align="center" style="border-radius:3px;background-color:#F7931D;"><a href="${esc(bt.lien||'')}" style="${BTN_S()}">${typo((bt.texte||'').trim())}</a></td></tr></tbody></table></td>`;
 const imc=`<td style="width:${W}px;padding:${right?'0 0 0 12px':'0 12px 0 0'};vertical-align:middle;" valign="middle" width="${W+12}">${imgLink(img,`<img alt="" src="${imgSrc(img,n)}" style="width:${W}px;height:auto;display:block;" width="${W}" />`)}</td>`;
 return `<tr><td align="center" style="padding:0 0 0 0;background-color:${bg};"><table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"><tbody><tr>${right?btc+imc:imc+btc}</tr></tbody></table></td></tr>`}
/* Éditeur : une image, avec ses réglages (taille, position, adresse) */
function imgEdit(it,path,k,inRow){const n=++IMGN.n,pct=imgPct(it),W=imgW(it),pos=it.pos||'centre';
 const pb=(v,l)=>`<button class="bb${pos===v?' on':''}" data-act="nlImgPos" data-z="${path}" data-k="${k}" data-v="${v}">${l}</button>`;
 const full=pct>=100&&!inRow,real=/^https?:\/\//.test((it.src||'').trim());
 const box=(full?'width:calc(100% + 64px);margin:0 -32px;':`width:${W}px;max-width:100%;`+(inRow?'':pos==='gauche'?'margin-right:auto;':pos==='droite'?'margin-left:auto;':'margin:0 auto;'))+(real?'':`aspect-ratio:${full?'16 / 9':'1 / 1'};`);
 const hint=sideImg(it)?'Sur le côté : se met sur la ligne du bouton juste avant ou après.':`Jusqu'à ${PAIR_MAX} % et à Gauche ou Droite, l'image se place à côté d'un bouton voisin. La hauteur suit la largeur (proportions gardées).`;
 return `<div class="nl-img" contenteditable="false" data-img="1" data-n="${n}" data-src="${esc(it.src||'')}" data-nom="${esc(it.nom||'')}" data-taille="${pct}" data-pos="${pos}"><div class="nl-imgbox${real?' real':''}${W<90&&!full?' tiny':''}" style="${box}">${real?`<img src="${esc(it.src.trim())}" alt="">`:`<b>[Image ${n}]</b>${it.nom?`<i>${esc(it.nom)}</i>`:''}`}</div>
 <div class="nl-imgctl"><label>Taille <input type="range" min="5" max="100" step="1" value="${pct}" data-imgk="taille" data-z="${path}" data-k="${k}" aria-label="Taille de l'image"><input type="number" min="5" max="100" step="1" value="${pct}" data-imgk="taille" data-z="${path}" data-k="${k}" aria-label="Taille de l'image en %"> %</label><span class="tbsep"></span>${pb('gauche','Gauche')}${pb('centre','Centre')}${pb('droite','Droite')}<span class="tbsep"></span><button class="bb tbdel" data-act="nlItemDel" data-z="${path}" data-k="${k}">Retirer</button>
 <input type="text" data-nlimg="${path}.${k}" value="${esc(it.src||'')}" placeholder="Adresse CiviCRM de l'image (facultatif)" aria-label="Adresse de l'image ${n}"><input type="text" data-nlbl="1" data-imglien="1" value="${esc(it.lien||'')}" placeholder="Lien au clic sur l'image (https://…, facultatif)" aria-label="Lien de l'image ${n}"><code>${esc((it.src||'').trim()||`[URL_IMAGE_${n}]`)}</code>
 <span class="tiny muted">${hint}</span></div></div>`}
function zone(m,path,items,o){
 const ctx=o.ctx||{dark:false},sp=o.p||ST.p,sh=ctx.dark?ST.h3Dark:ST.h3,sl=ctx.dark?ST.liDark:ST.li;
 if(m==='out'){
  let out='',lis=[];const flush=()=>{if(lis.length){out+=`<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 0 28px;" width="100%"><tbody>${lis.map(h=>`<tr><td style="${sl}"><span style="color:#F7931D;font-weight:700;margin-right:8px;">›</span>${h}</td></tr>`).join('')}</tbody></table>`;lis=[]}};
  const vis=(items||[]).filter(it=>it.t==='img'||(it.t==='quote'&&(it.texte||'').trim())||(it.t==='btn'&&(it.texte||'').trim())||plainOf(it.h));
  const pr=imgPairs(vis);
  vis.forEach((it,vi)=>{
   /* Images et lignes bouton + image : rangées pleine largeur, hors marges du bloc (voir bleedImages) */
   if(pr[vi]!=null){if(pr[vi]<vi)return;flush();const j=pr[vi],img=it.t==='img'?it:vis[j],bt=it.t==='btn'?it:vis[j];out+=`\u0001${pairOut(img,bt,ctx)}\u0001`;return}
   if(it.t==='btn'){flush();out+=button('out','',it,vi<vis.length-1);return}if(it.t==='quote'){flush();out+=quoteOut(it);return}
   if(it.t==='img'){flush();out+=`\u0001${imgOut(it,ctx)}\u0001`;return}
   const h=rich(it.h,ctx,'out');if(it.t==='li'){lis.push(h);return}flush();out+=it.t==='h3'?`<h3 style="${sh}">${h}</h3>`:`<p style="${sp}">${h}</p>`});
  flush();return out;
 }
 const list=(items&&items.length)?items:[{t:'p',h:''}],pr=imgPairs(list);
 const one=(it,k,inRow)=>{const h=rich(it.h,ctx,'edit')||'<br>';const ph=list.length===1&&!plainOf(it.h)?` data-ph="${esc(o.ph||'Texte…')}"`:'';
  if(it.t==='img')return imgEdit(it,path,k,inRow);
  if(it.t==='btn')return `<div class="nl-btn${(it.lien||'').trim()?'':' nolink'}" contenteditable="false" data-btn="1"><table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 auto;"><tbody><tr><td align="center" style="border-radius:3px;background-color:#F7931D;"><span class="nlq" contenteditable="true" data-qk="texte" data-ph="Libellé du bouton" style="${inRow?BTN_S():ST.btnA}">${esc(it.texte||'')}</span></td></tr></tbody></table><div class="nl-btnui"><input type="text" data-nlbl="1" value="${esc(it.lien||'')}" placeholder="Lien du bouton (https://…)" aria-label="Lien du bouton"><button class="nl-x" data-act="nlItemDel" data-z="${path}" data-k="${k}" title="Retirer le bouton" aria-label="Retirer le bouton">✕</button></div></div>`;
  if(it.t==='quote')return `<div class="nl-q" contenteditable="false" data-quote="1"><table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:28px 0 8px;" width="100%"><tbody><tr><td style="border-left:4px solid #F7931D;background-color:#FFF8F2;padding:20px 24px;"><p style="${QP.replace('font-style:italic;','margin:0 0 8px;font-style:italic;')}">«&nbsp;<span class="nlq" contenteditable="true" data-qk="texte" data-ph="Citation exacte, sans reformulation">${esc(it.texte||'')}</span>&nbsp;»</p><p class="nlq" contenteditable="true" data-qk="auteur" data-ph="Prénom Nom, titre, organisation ou date" style="${QA}">${esc(it.auteur||'')}</p></td></tr></tbody></table><div class="nl-ui"><button class="btn ghost sm" data-act="nlItemDel" data-z="${path}" data-k="${k}">Retirer la citation</button></div></div>`;
  return it.t==='h3'?`<h3 style="${sh}"${ph}>${h}</h3>`:it.t==='li'?`<p class="nl-li" style="${sl}"${ph}>${h}</p>`:`<p style="${sp}"${ph}>${h}</p>`};
 let html='';
 list.forEach((it,k)=>{const j=pr[k];if(j==null){html+=one(it,k,false);return}if(j<k)return;
  const img=it.t==='img'?it:list[j],rev=(it.t==='img')===(img.pos==='droite');
  html+=`<div class="nl-row${ctx.dark?' dark':''}${rev?' rev':''}" contenteditable="false">${one(it,k,true)}${one(list[j],j,true)}</div>`});
 return `<div class="nlz" contenteditable="true" spellcheck="true" data-z="${path}"${ctx.dark?' data-dark="1"':''}>${html}</div>`;
}
/* Éléments d'une zone dans l'ordre du modèle (les rangées bouton + image comptent pour deux) */
const zoneItems=z=>[...z.children].flatMap(c=>c.classList.contains('nl-row')?[...c.children]:c.classList.contains('nl-ui')?[]:[c]);
function button(m,path,bt,spaced){
 if(!bt)return'';
 if(m==='out'){if(!plainOf(esc(bt.texte||'')))return'';return `<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"><tbody><tr><td align="center" style="border-radius:3px;background-color:#F7931D;"><a href="${esc(bt.lien||'')}" style="${ST.btnA}">${typo(bt.texte)}</a></td></tr></tbody></table>${spaced?'<table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%"><tbody><tr><td height="28" style="font-size:0;line-height:0;">&nbsp;</td></tr></tbody></table>':''}`}
 return `<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"><tbody><tr><td align="center" style="border-radius:3px;background-color:#F7931D;"><span style="${ST.btnA}" class="nlf plain" contenteditable="true" data-f="${path}.texte" data-ph="Libellé du bouton">${esc(bt.texte||'')}</span></td></tr></tbody></table>
 <div class="nl-ui"><input type="text" data-nlin="${path}.lien" value="${esc(bt.lien||'')}" placeholder="Lien du bouton (https://…)" aria-label="Lien du bouton"></div>`;
}
function bArticle(m,b,i,nl,N){
 const n=N.num[i],P=`blocks.${i}`,dk=b.fond==='sombre',ctx={dark:dk};
 const num=n?`<span style="color:#F7931D;margin-right:8px;">${pad2n(n)}</span>`:'';
 const hs=`font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:22px;line-height:1.2;color:${dk?'#FFFFFF':'#222222'};margin:0 0 16px;`;
 const h2=b.titre===null?'':nl.tpl==='actu'
  ?(m==='out'?(plainOf(b.titre)?`<h2 style="${hs}">${num}${rich(b.titre,ctx,'out')}</h2>`:'')
    :`<h2 style="${hs}">${num}${fld(m,'span','',P+'.titre',b.titre,"Titre de l'article : sélectionnez des mots pour les colorer",{ctx})}</h2>`)
  :fld(m,'h2',"font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:22px;line-height:1.25;color:#F7931D;margin:0 0 44px;text-transform:uppercase;letter-spacing:0.01em;",P+'.titre',b.titre,"Titre de l'article",{ctx,opt:true});
 return `<tr><td class="content-pad" id="${anchorOf(N,i)}" style="padding:40px 32px;background-color:${dk?'#222222':'#FFFFFF'};text-align:center;">${h2}${zone(m,P+'.corps',b.corps,{ctx,p:dk?ST.pDark:ST.p,ph:"Texte de l'article"})}</td></tr>`;
}
const QP="font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:16px;line-height:1.75;color:#222222;font-style:italic;text-align:left;",QA="font-family:'Saira Condensed',sans-serif;font-weight:700;font-size:10px;color:#F7931D;letter-spacing:0.15em;text-transform:uppercase;font-style:normal;margin:0;";
function quoteOut(it){const au=(it.auteur||'').trim();return `<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:28px 0;" width="100%"><tbody><tr><td style="border-left:4px solid #F7931D;background-color:#FFF8F2;padding:20px 24px;"><p style="${QP.replace('font-style:italic;',`margin:0 0 ${au?'8px':'0'};font-style:italic;`)}">«&nbsp;${typo((it.texte||'').trim())}&nbsp;»</p>${au?`<p style="${QA}">${typo(au)}</p>`:''}</td></tr></tbody></table>`}

function bSommaire(m,b,i,nl,N){
 const P=`blocks.${i}`,arts=nl.blocks.map((x,k)=>[x,k]).filter(([x])=>x.t==='article'&&x.titre!==null),pz=nl.blocks.map((x,k)=>[x,k]).find(([x])=>x.t==='pauseia');
 const court=(x,path,fallback)=>m==='out'?typo(plainOf(esc(x.court||''))?x.court.trim():plainOf(fallback)):`<span class="nlf plain" contenteditable="true" data-f="${path}.court" data-ph="${esc(plainOf(fallback)||'Titre court')}">${esc(x.court||'')}</span>`;
 if(b.style==='sombre'){
  const rows=arts.map(([x,k])=>`<tr><td style="font-family:'Montserrat',Arial,sans-serif;font-weight:700;font-size:14px;padding:8px 0;border-bottom:1px solid #444444;letter-spacing:0.02em;"><a href="#${anchorOf(N,k)}" style="color:#F7931D;text-decoration:none;text-transform:uppercase;">${court(x,'blocks.'+k,x.titre)}</a></td></tr>`).join('');
  return `<tr><td class="toc-pad" style="background-color:#222222;border-left:4px solid #F7931D;padding:28px;">${fld(m,'p',"font-family:'Saira Condensed',Arial Narrow,sans-serif;font-weight:700;font-size:11px;color:#FFFFFF;letter-spacing:0.2em;text-transform:uppercase;margin:0 0 14px;",P+'.label',b.label,'Pour aller plus loin',{plain:true})}${fld(m,'p',"font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:15px;color:#FFFFFF;margin:0 0 14px;",P+'.intro',b.intro,'Phrase d\'introduction (facultatif)',{plain:true,opt:true,ctx:{dark:true}})}<table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%"><tbody>${rows}</tbody></table></td></tr>`;
 }
 const row=(num,href,inner)=>`<tr><td style="font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:14px;color:#444444;padding:5px 0;border-bottom:1px solid #E0E0E0;"><span style="font-family:'Saira Condensed',sans-serif;font-weight:700;color:#F7931D;font-size:13px;margin-right:8px;">${num}</span><a href="${href}" style="color:#222222;text-decoration:none;">${inner}</a></td></tr>`;
 let rows=arts.map(([x,k])=>row(N.num[k]?pad2n(N.num[k]):'•','#'+anchorOf(N,k),court(x,'blocks.'+k,x.titre))).join('');
 if(pz){const [x,k]=pz;rows+=row(pad2n(N.pn),'#pauseia','Actualités Pause IA');
  rows+=x.actus.map((a,j)=>`<tr><td style="font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:13px;color:#666666;padding:3px 0 3px 24px;"><span style="font-family:'Saira Condensed',sans-serif;font-weight:700;color:#F7931D;font-size:12px;opacity:0.75;margin-right:8px;">•</span><a href="#pauseia-${j+1}" style="color:#222222;text-decoration:none;">${court(a,`blocks.${k}.actus.${j}`,a.titre)}</a></td></tr>`).join('')}
 return `<tr><td class="toc-pad" style="background-color:#FFFFFF;border-left:4px solid #F7931D;padding:24px 28px;">${fld(m,'p',ST.saira,P+'.label',b.label,'Au sommaire ce mois-ci',{plain:true})}<table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%"><tbody>${rows}</tbody></table></td></tr>`;
}
function blockRows(m,b,i,nl,N){
 const P=`blocks.${i}`,D={dark:true};
 switch(b.t){
 case'hero':return `<tr><td align="center" class="hero-pad" style="background-color:#222222;padding:40px 32px 36px;">${fld(m,'h1',"font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:36px;line-height:1.15;color:#FFFFFF;margin:0;letter-spacing:-0.01em;",P+'.titre',b.titre,'Titre principal : sélectionnez des mots pour les mettre en orange',{cls:'hero-headline',br:true,ctx:D})}</td></tr>`;
 case'intro':return `<tr><td class="content-pad" style="padding:40px 32px 32px;background-color:#FFFFFF;">${fld(m,'p',ST.saira,P+'.etiquette',b.etiquette,'Étiquette (facultatif)',{plain:true,opt:true})}${fld(m,'h2',"font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:24px;line-height:1.25;color:#222222;margin:0 0 44px;",P+'.titre',b.titre,"Titre de l'introduction",{opt:true})}${zone(m,P+'.corps',b.corps,{p:ST.pIntro,ph:"Texte de l'introduction"})}</td></tr>`;
 case'cta':{const dk=b.fond==='sombre',ctx={dark:dk};return `<tr><td class="content-pad" style="padding:40px 32px;background-color:${dk?'#222222':'#FFFFFF'};text-align:center;">${fld(m,'h2',`font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:24px;line-height:1.25;color:${dk?'#FFFFFF':'#222222'};margin:0 0 20px;`,P+'.titre',b.titre,"Titre de l'appel à l'action",{ctx,opt:true})}${zone(m,P+'.corps',b.corps,{ctx,p:dk?ST.pDark:ST.pLight,ph:'Texte (une puce : bouton « Puce » de la barre de mise en forme)'})}</td></tr>`}
 case'sommaire':return bSommaire(m,b,i,nl,N);
 case'article':return bArticle(m,b,i,nl,N);
 case'pauseia':return `<tr><td class="content-pad" id="pauseia" style="padding:40px 32px;background-color:#FFFFFF;text-align:center;"><h2 style="font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:22px;line-height:1.2;color:#222222;margin:0 0 16px;">${nl.tpl==='actu'?`<span style="color:#F7931D;margin-right:8px;">${pad2n(N.pn)}</span>`:''}Actualités <span style="color:#F7931D;">Pause IA</span></h2>${b.actus.map((a,j)=>`${fld(m,'h3',"font-family:'Montserrat',Arial,sans-serif;font-weight:700;font-size:18px;color:#222222;margin:0 0 12px;letter-spacing:0.01em;line-height:1.4;",`${P}.actus.${j}.titre`,a.titre,"Titre de l'actu Pause IA",{id:'pauseia-'+(j+1)})}${zone(m,`${P}.actus.${j}.corps`,a.corps,{ph:"Texte de l'actu"})}${m==='edit'&&b.actus.length>1?`<div class="nl-ui"><button class="btn ghost sm" data-act="nlDelActu" data-i="${i}" data-j="${j}">Retirer cette actu</button></div>`:''}`).join('')}</td></tr>`;
 case'don':return `<tr><td class="content-pad" style="padding:40px 32px;background-color:#F5F5F5;text-align:center;">${fld(m,'p',ST.p,P+'.contexte',b.contexte,"Contexte de l'appel aux dons")}${m==='out'?(plainOf(b.fort)?`<p style="font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:16px;line-height:1.75;color:#333333;margin:0 0 28px;text-align:left;"><strong style="font-weight:700;color:#222222;">${rich(b.fort,{},'out')}</strong></p>`:''):`<p style="font-family:'Roboto Slab',Georgia,serif;font-weight:700;font-size:16px;line-height:1.75;color:#222222;margin:0 0 28px;text-align:left;">${fld(m,'span','',P+'.fort',b.fort,'Message fort (en gras)')}</p>`}<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"><tbody><tr><td align="center" style="border-radius:3px;background-color:#F7931D;"><a href="https://pauseia.fr/dons" style="${ST.btnA}">Faire un don</a></td></tr></tbody></table></td></tr>`;
 }
 return'';
}
function bleedImages(row){
 if(!row.includes('\u0001'))return row;
 const m=row.match(/^(\s*<tr>\s*<td)([^>]*)>([\s\S]*)<\/td>\s*<\/tr>\s*$/);if(!m)return row.replace(/\u0001([^\u0001]*)\u0001/g,'');
 const attrs=m[2],inner=m[3],pm=attrs.match(/padding:([^;"]+);/),p=(pm?pm[1]:'40px 32px').trim().split(/\s+/);
 const [t,r,b,l]=p.length===1?[p[0],p[0],p[0],p[0]]:p.length===2?[p[0],p[1],p[0],p[1]]:p.length===3?[p[0],p[1],p[2],p[1]]:p;
 const parts=inner.split(/\u0001([^\u0001]*)\u0001/);let out='';
 parts.forEach((seg,k)=>{
  if(k%2){out+=seg;return}
  if(!seg.trim())return;
  const first=k===0,last=k===parts.length-1,pad=`padding:${first?t:'24px'} ${r} ${last?b:'24px'} ${l};`;
  let at=pm?attrs.replace(pm[0],pad):attrs.replace('style="',`style="${pad}`);if(!first)at=at.replace(/\sid="[^"]*"/,'');
  out+=`<tr><td${at}>${seg}</td></tr>`;
 });
 return out;
}
function sepBefore(nl,i){const b=nl.blocks[i],p=nl.blocks[i-1];if(!p)return'';if(b.titre===null||b.fond==='sombre'||p.fond==='sombre')return'';if(b.t==='article'&&p.t==='sommaire')return SEP_O;if(b.t==='article'&&p.t==='article')return SEP_G;if(b.t==='pauseia'&&p.t==='article')return SEP_G;return''}
function headRows(m,nl,ph){
 const dark=nl.tpl==='actu',logo=ph?PH_LOGO(dark?'#FFFFFF':'#BBBBBB'):dark?URL_LOGO_W:URL_LOGO_T;
 return `<tr><td align="center" style="background-color:${dark?'#222222':'#FFFFFF'};padding:${dark?'20px 32px':'24px 32px'};${dark?'':'border-bottom:1px solid #EEEEEE;'}"><table border="0" cellpadding="0" cellspacing="0" role="presentation"><tbody><tr><td style="padding-right:14px;" valign="middle"><a href="https://pauseia.fr" style="text-decoration:none;"><img alt="PauseIA" height="48" src="${logo}" style="display:block;width:48px;height:48px;" width="48" /></a></td><td valign="middle"><a href="https://pauseia.fr" style="text-decoration:none;"><span style="font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:28px;letter-spacing:0.04em;line-height:1;color:${dark?'#FFFFFF':'#222222'};">PAUSE</span><span style="font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:28px;letter-spacing:0.04em;line-height:1;color:#F7931D;">IA</span></a></td></tr></tbody></table></td></tr>
 <tr><td align="center" style="background-color:#F7931D;padding:10px 32px;">${fld(m,'p',"font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:13px;color:#FFFFFF;letter-spacing:0.12em;text-transform:uppercase;margin:0;",'tagline',nl.tagline,'Texte du bandeau',{plain:true,ctx:{dark:true}})}</td></tr>`;
}
function footRows(m,ph){
 const soc=SOC.map(([u,l,f])=>`<td style="padding:0 3px;"><a href="${u}" title="${l}"><img alt="${l}" height="26" src="${ph?PH_SOC:'https://civicrm.pauseia.fr/public/media/images/uploads/Logo%20des%20reseaux%20sociaux/'+f}" style="display:block;width:26px;height:26px;" width="26" /></a></td>`).join('');
 const lk=(u,l)=>`<a href="${u}" style="font-family:'Saira Condensed',sans-serif;font-weight:700;font-size:12px;color:#AAAAAA;text-decoration:none;letter-spacing:0.12em;text-transform:uppercase;margin:0 10px;">${l}</a>`;
 return `<tr><td align="center" class="mid-cta-pad" style="background-color:#F7931D;padding:28px 32px 20px;"><h2 style="font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:20px;color:#FFFFFF;margin:0 0 12px;">Rejoignez le mouvement PauseIA</h2><table border="0" cellpadding="0" cellspacing="0" role="presentation"><tbody><tr><td style="padding-right:8px;"><a href="https://pauseia.fr/rejoindre" style="display:inline-block;background-color:#FFFFFF;color:#F7931D;font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;padding:11px 26px;border-radius:3px;">Adhérer maintenant</a></td><td style="padding-left:8px;"><a href="https://pauseia.fr/dons" style="display:inline-block;background-color:transparent;color:#FFFFFF;font-family:'Montserrat',Arial,sans-serif;font-weight:900;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;padding:9px 24px;border-radius:3px;border:2px solid #FFFFFF;">Faire un don</a></td></tr></tbody></table></td></tr>
 <tr><td class="footer-pad" style="background-color:#222222;padding:20px 32px;"><table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%"><tbody><tr><td style="padding-right:20px;padding-bottom:16px;" valign="middle" width="92"><img alt="PauseIA" height="72" src="${ph?PH_LOGO('#FFFFFF'):URL_LOGO_W}" style="display:block;width:72px;height:72px;" width="72" /></td><td align="right" style="padding-bottom:16px;" valign="middle"><table border="0" cellpadding="0" cellspacing="0" role="presentation"><tbody><tr>${soc}</tr></tbody></table></td></tr>
 <tr><td align="center" colspan="2" style="padding-bottom:12px;">${lk('https://pauseia.fr','Site web')} ${lk('https://pauseia.fr/presse','Presse')} ${lk('https://pauseia.fr/contact','Contact')}</td></tr>
 <tr><td align="center" colspan="2" style="padding-bottom:8px;"><span style="color:#555555;font-size:10px;font-family:'Roboto Slab',Georgia,serif;">{domain.address}</span></td></tr>
 <tr><td align="left" style="padding-top:4px;"><a href="{action.unsubscribeUrl}" style="color:#F7931D;text-decoration:none;font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:11px;">Se désinscrire</a></td><td align="right" style="padding-top:4px;"><a href="{action.optOutUrl}" style="color:#555555;font-size:11px;font-family:'Roboto Slab',Georgia,serif;text-decoration:none;">Gérer mes préférences</a></td></tr></tbody></table></td></tr>`;
}
const NAVROW='<td align="right" style="background-color:#222222;padding:6px 32px 0;"><a href="{mailing.viewUrl}" style="font-family:\'Roboto Slab\',Georgia,serif;font-weight:300;font-size:11px;color:#FFFFFF;text-decoration:none;letter-spacing:0.05em;">Lire dans le navigateur</a></td>';
function nlExport(nl,preview){
 const N=nlNums(nl);IMGN.n=0;
 let rows=headRows('out',nl,preview);
 nl.blocks.forEach((b,i)=>{rows+=sepBefore(nl,i)+bleedImages(blockRows('out',b,i,nl,N))});
 rows+=footRows('out',preview);
 return `<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta http-equiv="X-UA-Compatible" content="IE=edge">
<title></title>
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<![endif]-->
<style type="text/css">body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
  table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
  img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
  body { margin: 0 !important; padding: 0 !important; background-color: #F5F5F5; width: 100% !important; }
  a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; }
  @media screen and (max-width: 620px) {
    .email-container { width: 100% !important; }
    .hero-headline { font-size: 26px !important; }
    .content-pad { padding: 28px 20px !important; }
    .hero-pad { padding: 28px 20px 24px !important; }
    .footer-pad { padding: 20px 16px !important; }
    .toc-pad { padding: 20px !important; }
    .mid-cta-pad { padding: 22px 16px 16px !important; }
  }
</style>
<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#F5F5F5;" width="100%"><tbody><tr></tr><tr>${NAVROW}</tr><tr><td align="center" style="padding:24px 0 48px;"><table border="0" cellpadding="0" cellspacing="0" class="email-container" role="presentation" style="max-width:620px;background-color:#FFFFFF;" width="620"><tbody>
${rows}
</tbody></table></td></tr></tbody></table>
<img src="https://civicrm.pauseia.fr/civicrm/mailing/open?qid=" width='1' height='1' alt='' border='0'>
`;
}
function nlText(nl){if(!nl)return'';const out=[nl.objet,nl.tagline];const walk=o=>{if(!o||typeof o!=='object')return;Object.entries(o).forEach(([k,v])=>{if(typeof v==='string'&&!['t','fond','style','src','lien','tpl'].includes(k))out.push(plainOf(v));else walk(v)})};walk(nl.blocks);return out.join(' ')}
function nlChecks(nl){
 const r=[],N=nlNums(nl);
 nl.blocks.forEach((b,i)=>{const L=nlLabel(b,i,N);
  if(b.t==='hero'&&b.titre!==null&&!plainOf(b.titre))r.push('Titre principal vide');
  if(b.t==='article'){
   if(b.titre!==null&&!plainOf(b.titre))r.push(`${L} : titre vide`);
   if(itemsEmpty(b.corps))r.push(`${L} : pas de texte`);
  }
  if(b.t==='pauseia')b.actus.forEach((a,j)=>{if(a.titre!==null&&!plainOf(a.titre))r.push(`Actu Pause IA ${j+1} : titre vide`)});
  (b.corps||[]).concat(...(b.actus||[]).map(a=>a.corps||[])).forEach(x=>{if(x.t==='quote'&&!(x.texte||'').trim())r.push(`${L} : citation vide`);const isB=x.t==='btn';if(isB&&!(x.texte||'').trim())r.push(`${L} : bouton sans libellé`);if(isB&&(x.texte||'').trim()&&!(x.lien||'').trim())r.push(`${L} : bouton sans lien`)});
  if(b.t==='don'&&!plainOf(b.fort))r.push('Appel aux dons : message fort vide');
 });
 let imgs=0,todo=[];const scan=o=>{if(Array.isArray(o))o.forEach(x=>{if(x&&x.t==='img'){imgs++;if(!(x.src||'').trim())todo.push(imgs)}else scan(x)});else if(o&&typeof o==='object')Object.values(o).forEach(scan)};scan(nl.blocks);
 if(todo.length)r.push(`${todo.length>1?'Images':'Image'} ${todo.join(', ')} : après l'envoi sur CiviCRM, remplacer ${todo.map(n=>`[URL_IMAGE_${n}]`).join(', ')} par l'adresse de l'image`);
 if(/—/.test(nlText(nl)))r.push('Tiret cadratin détecté (règle de rédaction)');
 return r;
}

