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
function zone(m,path,items,o){
 const ctx=o.ctx||{dark:false},sp=o.p||ST.p,sh=ctx.dark?ST.h3Dark:ST.h3,sl=ctx.dark?ST.liDark:ST.li;
 if(m==='out'){
  let out='',lis=[];const flush=()=>{if(lis.length){out+=`<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 0 28px;" width="100%"><tbody>${lis.map(h=>`<tr><td style="${sl}"><span style="color:#F7931D;font-weight:700;margin-right:8px;">›</span>${h}</td></tr>`).join('')}</tbody></table>`;lis=[]}};
  const vis=(items||[]).filter(it=>it.t==='img'||it.t==='duo'||(it.t==='quote'&&(it.texte||'').trim())||(it.t==='btn'&&(it.texte||'').trim())||plainOf(it.h));
  vis.forEach((it,vi)=>{if(it.t==='btn'){flush();out+=button('out','',it,vi<vis.length-1);return}if(it.t==='quote'){flush();out+=quoteOut(it);return}
   /* Images et lignes image + bouton : pleine largeur, hors marges du bloc (voir bleedImages) */
   if(it.t==='img'){flush();const n=++IMGN.n;out+=`\u0001<tr><td style="padding:0;"><img src="${esc((it.src||'').trim()||`[URL_IMAGE_${n}]`)}" alt="" style="width:100%;height:auto;display:block;" width="620" /></td></tr>\u0001`;return}
   if(it.t==='duo'){flush();out+=`\u0001${duoOut(it,ctx)}\u0001`;return}
   const h=rich(it.h,ctx,'out');if(it.t==='li'){lis.push(h);return}flush();out+=it.t==='h3'?`<h3 style="${sh}">${h}</h3>`:`<p style="${sp}">${h}</p>`});
  flush();return out;
 }
 const list=(items&&items.length)?items:[{t:'p',h:''}];
 return `<div class="nlz" contenteditable="true" spellcheck="true" data-z="${path}"${ctx.dark?' data-dark="1"':''}>${list.map((it,k)=>{const h=rich(it.h,ctx,'edit')||'<br>';const ph=list.length===1&&!plainOf(it.h)?` data-ph="${esc(o.ph||'Texte…')}"`:'';
  if(it.t==='duo')return duoEdit(it,path,k,ctx);
  if(it.t==='img'){const n=++IMGN.n;return `<div class="nl-imgph" contenteditable="false" data-img="1" data-n="${n}" data-src="${esc(it.src||'')}" data-nom="${esc(it.nom||'')}"><b>[Image ${n}]${it.nom?` <i>${esc(it.nom)}</i>`:''}</b><span>Emplacement réservé. Dans le HTML : <code>${esc((it.src||'').trim()||`[URL_IMAGE_${n}]`)}</code></span><input type="text" data-nlimg="${path}.${k}" value="${esc(it.src||'')}" placeholder="Adresse CiviCRM de l'image, si vous l'avez déjà (facultatif)" aria-label="Adresse de l'image ${n}"><button class="btn ghost sm" data-act="nlItemDel" data-z="${path}" data-k="${k}">Retirer</button></div>`}
  if(it.t==='btn')return `<div class="nl-btn" contenteditable="false" data-btn="1"><table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:8px auto 0;"><tbody><tr><td align="center" style="border-radius:3px;background-color:#F7931D;"><span class="nlq" contenteditable="true" data-qk="texte" data-ph="Libellé du bouton" style="${ST.btnA}">${esc(it.texte||'')}</span></td></tr></tbody></table><div class="nl-ui"><input type="text" data-nlbl="1" value="${esc(it.lien||'')}" placeholder="Lien du bouton (https://…)" aria-label="Lien du bouton"><button class="btn ghost sm" data-act="nlItemDel" data-z="${path}" data-k="${k}">Retirer le bouton</button></div></div>`;
  if(it.t==='quote')return `<div class="nl-q" contenteditable="false" data-quote="1"><table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:28px 0 8px;" width="100%"><tbody><tr><td style="border-left:4px solid #F7931D;background-color:#FFF8F2;padding:20px 24px;"><p style="${QP.replace('font-style:italic;','margin:0 0 8px;font-style:italic;')}">«&nbsp;<span class="nlq" contenteditable="true" data-qk="texte" data-ph="Citation exacte, sans reformulation">${esc(it.texte||'')}</span>&nbsp;»</p><p class="nlq" contenteditable="true" data-qk="auteur" data-ph="Prénom Nom, titre, organisation ou date" style="${QA}">${esc(it.auteur||'')}</p></td></tr></tbody></table><div class="nl-ui"><button class="btn ghost sm" data-act="nlItemDel" data-z="${path}" data-k="${k}">Retirer la citation</button></div></div>`;
  return it.t==='h3'?`<h3 style="${sh}"${ph}>${h}</h3>`:it.t==='li'?`<p class="nl-li" style="${sl}"${ph}>${h}</p>`:`<p style="${sp}"${ph}>${h}</p>`}).join('')}</div>`;
}
/* Image et bouton sur une même ligne (50 / 50), pleine largeur, fond du bloc */
const BTN_TD='<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation"><tbody><tr><td align="center" style="border-radius:3px;background-color:#F7931D;">';
function duoOut(it,ctx){const n=++IMGN.n,bg=ctx.dark?'#222222':'#FFFFFF',src=esc((it.src||'').trim()||`[URL_IMAGE_${n}]`);
 const bt=(it.texte||'').trim()?`${BTN_TD}<a href="${esc(it.lien||'')}" style="${ST.btnA.replace('padding:14px 32px;','padding:14px 20px;line-height:1.4;')}">${typo(it.texte.trim())}</a></td></tr></tbody></table>`:'';
 return `<tr><td style="padding:0;background-color:${bg};"><table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%"><tbody><tr><td style="width:50%;padding:0;vertical-align:middle;" valign="middle" width="50%"><img alt="" src="${src}" style="width:100%;max-width:310px;height:auto;display:block;" width="310" /></td><td align="center" style="width:50%;padding:0 16px;vertical-align:middle;text-align:center;" valign="middle" width="50%">${bt}</td></tr></tbody></table></td></tr>`}
function duoEdit(it,path,k,ctx){const n=++IMGN.n;
 return `<div class="nl-duo${ctx.dark?' dark':''}" contenteditable="false" data-duo="1" data-nom="${esc(it.nom||'')}"><div class="nl-duo-img"><b>[Image ${n}]${it.nom?` <i>${esc(it.nom)}</i>`:''}</b><code data-n="${n}">${esc((it.src||'').trim()||`[URL_IMAGE_${n}]`)}</code><input type="text" data-k="src" data-nlbl="1" value="${esc(it.src||'')}" placeholder="Adresse CiviCRM de l'image (facultatif)" aria-label="Adresse de l'image ${n}"></div>
 <div class="nl-duo-btn">${BTN_TD}<span class="nlq" contenteditable="true" data-qk="texte" data-ph="Libellé du bouton" style="${ST.btnA.replace('padding:14px 32px;','padding:14px 20px;line-height:1.4;')}">${esc(it.texte||'')}</span></td></tr></tbody></table><input type="text" data-k="lien" data-nlbl="1" value="${esc(it.lien||'')}" placeholder="Lien du bouton (https://…)" aria-label="Lien du bouton"></div>
 <button class="btn ghost sm nl-duo-del" data-act="nlItemDel" data-z="${path}" data-k="${k}">Retirer</button></div>`}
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
 if(!(nl.objet||'').trim())r.push("Objet du mail à définir");
 nl.blocks.forEach((b,i)=>{const L=nlLabel(b,i,N);
  if(b.t==='hero'&&b.titre!==null&&!plainOf(b.titre))r.push('Titre principal vide');
  if(b.t==='article'){
   if(b.titre!==null&&!plainOf(b.titre))r.push(`${L} : titre vide`);
   if(itemsEmpty(b.corps))r.push(`${L} : pas de texte`);
  }
  if(b.t==='pauseia')b.actus.forEach((a,j)=>{if(a.titre!==null&&!plainOf(a.titre))r.push(`Actu Pause IA ${j+1} : titre vide`)});
  (b.corps||[]).concat(...(b.actus||[]).map(a=>a.corps||[])).forEach(x=>{if(x.t==='quote'&&!(x.texte||'').trim())r.push(`${L} : citation vide`);const isB=x.t==='btn'||x.t==='duo';if(isB&&!(x.texte||'').trim())r.push(`${L} : bouton sans libellé`);if(isB&&(x.texte||'').trim()&&!(x.lien||'').trim())r.push(`${L} : bouton sans lien`)});
  if(b.t==='don'&&!plainOf(b.fort))r.push('Appel aux dons : message fort vide');
 });
 let imgs=0,todo=[];const scan=o=>{if(Array.isArray(o))o.forEach(x=>{if(x&&(x.t==='img'||x.t==='duo')){imgs++;if(!(x.src||'').trim())todo.push(imgs)}else scan(x)});else if(o&&typeof o==='object')Object.values(o).forEach(scan)};scan(nl.blocks);
 if(todo.length)r.push(`${todo.length>1?'Images':'Image'} ${todo.join(', ')} : après l'envoi sur CiviCRM, remplacer ${todo.map(n=>`[URL_IMAGE_${n}]`).join(', ')} par l'adresse de l'image`);
 if(/—/.test(nlText(nl)))r.push('Tiret cadratin détecté (règle de rédaction)');
 return r;
}

