/* ---------- Modèle de newsletter : blocs du template CiviCRM Pause IA ----------
   Repris tels quels du prototype. */

const NLC={orange:'#F7931D',noir:'#222222',gris:'#666666',blanc:'#FFFFFF'};
const NLCL=[['orange','Orange'],['noir','Noir'],['gris','Gris'],['blanc','Blanc']];
const C2K={'#f7931d':'orange','247,147,29':'orange','#222222':'noir','#222':'noir','34,34,34':'noir','#666666':'gris','#666':'gris','102,102,102':'gris','#ffffff':'blanc','#fff':'blanc','white':'blanc','255,255,255':'blanc'};
const NLTYPES=[['hero','Titre principal'],['intro','Introduction'],['cta',"Appel à l'action"],['sommaire','Sommaire'],['article','Article'],['pauseia','Actualités Pause IA'],['don','Appel aux dons']];
const NLTPL=[['actu','Actualité en IA'],['pauseia','Actualité de Pause IA']];
const defTagline=(tpl,prevu)=>`Newsletter - ${moisLabel(prevu)} - ${tpl==='actu'?'Actualité en IA':'Actualité de Pause IA'}`;
const isDefTagline=t=>!t||/^Newsletter mensuelle/.test(t)||/^Newsletter - .+ - Actualité (en IA|de Pause IA)$/.test(t);
const MOISC=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const URL_LOGO_W='https://civicrm.pauseia.fr/public/media/images/Logo%20Circle%20White.png',URL_LOGO_T='https://civicrm.pauseia.fr/public/media/images/Logo%20Circle%20Transparent%282%29.png';
const SOC=[['https://discord.com/invite/vyXGd7AeGc','Discord','icons8-discord-48.png'],['https://twitter.com/pause_ia','X','x.png'],['https://www.instagram.com/pause_ia/','Instagram','nstagram.png'],['https://www.linkedin.com/company/pause-ia/','LinkedIn','icons8-linkedin-48.png'],['https://www.youtube.com/@Pause_IA','YouTube','icons8-youtube-48.png'],['https://www.facebook.com/Pause.IA/','Facebook','facebook.png']];
const PH_LOGO=c=>svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><circle cx="24" cy="24" r="22" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="4 3"/></svg>`);
const PH_SOC=svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26"><rect width="26" height="26" rx="6" fill="#555555"/></svg>');
/* Styles repris des templates */
const ST={
 p:"font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:16px;line-height:1.75;color:#333333;margin:0 0 20px;text-align:left;",
 pIntro:"font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:16px;line-height:1.75;color:#333333;margin:0 0 18px;",
 pDark:"font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:16px;line-height:1.75;color:#DDDDDD;margin:0 0 16px;text-align:left;",
 pLight:"font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:16px;line-height:1.75;color:#333333;margin:0 0 18px;text-align:left;",
 h3:"font-family:'Montserrat',Arial,sans-serif;font-weight:700;font-size:18px;color:#333333;margin:0 0 12px;letter-spacing:0.01em;line-height:1.4;text-align:left;",
 h3Dark:"font-family:'Montserrat',Arial,sans-serif;font-weight:700;font-size:18px;color:#FFFFFF;margin:0 0 12px;letter-spacing:0.01em;line-height:1.4;text-align:left;",
 li:"font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:16px;line-height:1.75;color:#333333;padding:4px 0;text-align:left;",
 liDark:"font-family:'Roboto Slab',Georgia,serif;font-weight:300;font-size:16px;line-height:1.75;color:#DDDDDD;padding:4px 0;text-align:left;",
 btnA:"display:inline-block;background-color:#F7931D;color:#FFFFFF;font-family:'Montserrat',Arial,sans-serif;font-weight:700;font-size:14px;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;padding:14px 32px;border-radius:3px;",
 saira:"font-family:'Saira Condensed',Arial Narrow,sans-serif;font-weight:700;font-size:11px;color:#F7931D;letter-spacing:0.2em;text-transform:uppercase;margin:0 0 12px;"
};
const IMGN={n:0};
const SEP_O='<tr><td height="1" style="border-top:3px solid #F7931D;font-size:0;line-height:0;">&nbsp;</td></tr>';
const SEP_G='<tr><td height="1" style="border-top:1px solid #E8E8E8;font-size:0;line-height:0;">&nbsp;</td></tr>';
/* Modèle */
function moisLabel(iso){const d=iso?new Date(+iso.slice(0,4),+iso.slice(5,7)-1,1):new Date();return `${MOISC[d.getMonth()]} ${d.getFullYear()}`}
function nlBlock(t){switch(t){
 case'hero':return{t,titre:'',accroche:''};
 case'intro':return{t,etiquette:'',titre:'',corps:[]};
 case'cta':return{t,fond:'sombre',titre:'',corps:[]};
 case'sommaire':return{t,style:'clair',label:'Au sommaire ce mois-ci',intro:''};
 case'article':return{t,titre:'',court:'',corps:[]};
 case'pauseia':return{t,actus:[{titre:'',court:'',corps:[]}]};
 case'don':return{t,contexte:'',fort:''};
}}
function newNl(tpl,prevu){
 const seq=tpl==='actu'?['hero','sommaire','article','article','article','pauseia']:['hero','intro','cta','cta','sommaire','article','article'];
 const blocks=seq.map(nlBlock);
 if(tpl!=='actu'){blocks[3].fond='clair';blocks[4].style='sombre';blocks[4].label='Pour aller plus loin'}
 return{tpl,objet:'',tagline:defTagline(tpl,prevu),blocks};
}
function nlDemo(){
 const nl=newNl('actu','');
 nl.objet="Qui évalue les modèles d'IA avant leur mise en ligne ?";
 nl.blocks=[
  {t:'hero',titre:'Qui évalue <span data-c="orange">les modèles</span> avant leur mise en ligne ?',accroche:''},
  {t:'sommaire',style:'clair',label:'Au sommaire ce mois-ci',intro:''},
  {t:'article',titre:'Un laboratoire publie <span data-c="orange">sa propre évaluation</span>',court:'Un laboratoire s’évalue lui-même',
   corps:[{t:'p',h:"Le document, rédigé par l'entreprise elle-même, décrit les tests menés avant le déploiement."},{t:'h3',h:'Ce qui manque'},{t:'p',h:"Une partie des résultats <strong>n'est pas rendue publique</strong>."},{t:'btn',texte:"Lire l'évaluation",lien:''}]},
  {t:'article',titre:'Un baromètre <span data-c="orange">à lire avec précaution</span>',court:'',
   corps:[{t:'p',h:"Sondage en ligne. Méthodologie et taille d'échantillon à vérifier avant toute reprise de chiffre."},{t:'btn',texte:'Voir le baromètre',lien:''}]},
  {t:'pauseia',actus:[{titre:'',court:'',corps:[]}]}];
 return nl;
}
const nlOf=()=>{const d=curDoc();return d&&d.nl};
function getP(o,path){return path.split('.').reduce((x,k)=>x==null?x:x[k],o)}
function setP(o,path,v){const ks=path.split('.');const last=ks.pop();const t=ks.reduce((x,k)=>x[k],o);t[last]=v}
const plainOf=c=>{const t=document.createElement('template');t.innerHTML=c||'';return t.content.textContent.replace(/\s+/g,' ').trim()};
const itemsEmpty=l=>!(l||[]).some(it=>it.t==='p'||it.t==='h3'||it.t==='li'?plainOf(it.h):it.t==='quote'?(it.texte||'').trim():false);
function nlNums(nl){let n=0;const num={};nl.blocks.forEach((b,i)=>{if(b.t==='article')num[i]=++n});return{num,pn:n+1}}
const pad2n=n=>String(n).padStart(2,'0');
