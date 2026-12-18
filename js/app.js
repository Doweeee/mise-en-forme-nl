/* ---------- Application : affichage, événements globaux, démarrage ---------- */

function render(){
 tbHide();NLV.add=false;NLV.plus=null;
 vNl(curDoc());
}

/* Thème clair / sombre : par défaut celui du système, puis le choix de l'utilisateur (mémorisé) */
const THEME_KEY='pauseia-nl-theme';
const isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};
const SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON='<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
function renderThemeBtn(){const b=$('#themeBtn');if(!b)return;const d=isDark(),l=d?'Passer en mode clair':'Passer en mode sombre';b.innerHTML=d?SUN:MOON;b.title=l;b.setAttribute('aria-label',l)}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',renderThemeBtn);

Object.assign(ACT,{
 toggleTheme(){const t=isDark()?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem(THEME_KEY,t)}catch(e){}renderThemeBtn()},
 resetNl(){const d=curDoc();nlSyncAll();const keep=clone(d);d.title='';d.nl=newNl(d.nl.tpl,'');touchDoc(d);render();window.scrollTo(0,0);
  toast(`Newsletter remise à zéro (modèle « ${NLTPL.find(x=>x[0]===d.nl.tpl)[1]} »).`,()=>{Object.assign(d,keep);touchDoc(d);render()})}
});

/* Annuler / rétablir (Ctrl+Z, Ctrl+Y ou Ctrl+Maj+Z) : un historique des états de la newsletter.
   Chaque modification est enregistrée après une courte pause de frappe. */
const HIST={stack:[],i:-1,t:null};
const nlState=()=>JSON.stringify(curDoc().nl);
function histReset(){clearTimeout(HIST.t);HIST.stack=[nlState()];HIST.i=0}
function histMark(){clearTimeout(HIST.t);HIST.t=setTimeout(histCommit,400)}
function histCommit(){clearTimeout(HIST.t);HIST.t=null;const s=nlState();if(s===HIST.stack[HIST.i])return;HIST.stack.splice(HIST.i+1);HIST.stack.push(s);if(HIST.stack.length>300)HIST.stack.shift();HIST.i=HIST.stack.length-1}
function histGo(step){histCommit();const j=HIST.i+step;if(j<0||j>=HIST.stack.length){toast(step<0?'Rien à annuler.':'Rien à rétablir.');return}
 HIST.i=j;const d=curDoc();d.nl=JSON.parse(HIST.stack[j]);d.updated=nowIso();save();tbHide();renderNl()}
document.addEventListener('keydown',e=>{
 if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase();if(k!=='z'&&k!=='y')return;
 const t=e.target;if(t.matches?.('input,textarea,select')&&!t.closest?.('.nl-mail'))return;
 e.preventDefault();histGo(k==='y'||e.shiftKey?1:-1)},true);

/* Délégation des événements */
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 if(b.tagName==='INPUT'){ACT[b.dataset.act]?.(b,e);return}
 e.preventDefault();ACT[b.dataset.act]?.(b,e)});
document.addEventListener('input',e=>{const f=e.target;
 if(f.dataset.nlbl){nlInput(f);f.closest('.nl-btn')?.classList.toggle('nolink',!f.value.trim());if(f.dataset.k==='src'){const c=f.parentNode.querySelector('code');if(c)c.textContent=f.value.trim()||'[URL_IMAGE_'+c.dataset.n+']'}return}
 if(f.dataset.nlimg){nlInput(f);const d=curDoc(),ks=f.dataset.nlimg.split('.'),k=+ks.pop(),it=getP(d.nl,ks.join('.'))[k];it.src=f.value;f.closest('[data-img]').dataset.src=f.value;const box=f.closest('[data-img]'),c=box.querySelector('code');if(c)c.textContent=f.value.trim()||`[URL_IMAGE_${box.dataset.n}]`;touchDoc(d);checksSoon();return}
 if(f.dataset.nlin!==undefined){const d=curDoc();setP(d.nl,f.dataset.nlin,f.value);touchDoc(d);checksSoon();if(f.dataset.nlin==='objet')renderChecks();return}
 if(f.isContentEditable&&f.closest('.nl-mail')){nlInput(f);return}
});
document.addEventListener('change',e=>{const f=e.target;
 const k=f.dataset.chg;if(!k)return;
 if(k==='nltpl'){const d=curDoc();d.nl.tpl=f.value;if(isDefTagline(d.nl.tagline))d.nl.tagline=defTagline(d.nl.tpl,'');touchDoc(d);renderNl();return}
});

/* Démarrage : au premier lancement, le modèle vierge « Actualité en IA ».
   L'ancienne newsletter d'exemple (premières versions), si elle est encore là, est remplacée par le modèle vierge. */
const isOldDemo=d=>d&&d.title==='Exemple de newsletter'&&d.nl&&d.nl.objet==="Qui évalue les modèles d'IA avant leur mise en ligne ?";
if(!S||!Array.isArray(S.docs)||!S.docs.length||isOldDemo(S.docs[0])){S={nextId:1,docs:[]};newDoc(newNl('actu',''),'')}
/* Bandeau par défaut : toujours le mois en cours */
{const d=curDoc();if(isDefTagline(d.nl.tagline)){d.nl.tagline=defTagline(d.nl.tpl,'');save()}}
/* Anciennes lignes « image + bouton » (premières versions) : une image à gauche (50 %) et un bouton */
{const d=curDoc(),fix=l=>Array.isArray(l)?l.flatMap(x=>x&&x.t==='duo'?[{t:'img',src:x.src||'',nom:x.nom||'',taille:50,pos:'gauche'},{t:'btn',texte:x.texte||'',lien:x.lien||''}]:[x]):l;
 d.nl.blocks.forEach(b=>{if(b.corps)b.corps=fix(b.corps);(b.actus||[]).forEach(a=>{a.corps=fix(a.corps)})});save()}
renderThemeBtn();
render();
histReset();
