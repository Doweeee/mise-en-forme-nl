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

/* Délégation des événements */
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 if(b.tagName==='INPUT'){ACT[b.dataset.act]?.(b,e);return}
 e.preventDefault();ACT[b.dataset.act]?.(b,e)});
document.addEventListener('input',e=>{const f=e.target;
 if(f.dataset.nlbl){nlInput(f);return}
 if(f.dataset.nlimg){nlInput(f);const d=curDoc(),ks=f.dataset.nlimg.split('.'),k=+ks.pop(),it=getP(d.nl,ks.join('.'))[k];it.src=f.value;f.closest('[data-img]').dataset.src=f.value;const box=f.closest('[data-img]'),c=box.querySelector('code');if(c)c.textContent=f.value.trim()||`[URL_IMAGE_${box.dataset.n}]`;touchDoc(d);checksSoon();return}
 if(f.dataset.nlin!==undefined){const d=curDoc();setP(d.nl,f.dataset.nlin,f.value);touchDoc(d);checksSoon();if(f.dataset.nlin==='objet')renderChecks();return}
 if(f.isContentEditable&&f.closest('.nl-mail')){nlInput(f);return}
 if(f.dataset.din==='title'){const d=curDoc();d.title=f.textContent;if(!f.textContent)f.innerHTML='';touchDoc(d)}
});
document.addEventListener('change',e=>{const f=e.target;
 const k=f.dataset.chg;if(!k)return;
 if(k==='nltpl'){const d=curDoc();d.nl.tpl=f.value;if(isDefTagline(d.nl.tagline))d.nl.tagline=defTagline(d.nl.tpl,'');touchDoc(d);renderNl();return}
});
document.addEventListener('keydown',e=>{const f=e.target;if(f.dataset?.din==='title'&&e.key==='Enter'){e.preventDefault();f.blur()}});
document.addEventListener('paste',e=>{const f=e.target;if(f.dataset?.din!=='title')return;e.preventDefault();document.execCommand('insertText',false,(e.clipboardData?.getData('text/plain')||'').replace(/\s+/g,' '))});

/* Démarrage : au premier lancement, le modèle vierge « Actualité en IA ».
   L'ancienne newsletter d'exemple (premières versions), si elle est encore là, est remplacée par le modèle vierge. */
const isOldDemo=d=>d&&d.title==='Exemple de newsletter'&&d.nl&&d.nl.objet==="Qui évalue les modèles d'IA avant leur mise en ligne ?";
if(!S||!Array.isArray(S.docs)||!S.docs.length||isOldDemo(S.docs[0])){S={nextId:1,docs:[]};newDoc(newNl('actu',''),'')}
/* Bandeau par défaut : toujours le mois en cours */
{const d=curDoc();if(isDefTagline(d.nl.tagline)){d.nl.tagline=defTagline(d.nl.tpl,'');save()}}
renderThemeBtn();
render();
