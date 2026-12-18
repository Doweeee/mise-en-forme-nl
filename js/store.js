/* ---------- État et sauvegarde ----------
   Une seule newsletter en cours, gardée dans le navigateur (localStorage), propre à chaque navigateur et poste. */

const KEY='pauseia-nl-editeur-v1';
let S; try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast("Enregistrement impossible dans ce navigateur (stockage plein ou bloqué).")}}

/* Actions déclenchées par les boutons [data-act] : chaque module y ajoute les siennes */
const ACT={};

/* La newsletter en cours */
const curDoc=()=>S&&S.docs[0];
function touchDoc(d){d.updated=nowIso();save();if(typeof histMark==='function')histMark()}
function newDoc(nl,title){const d={id:S.nextId++,title:title||'',updated:nowIso(),nl};S.docs.push(d);save();return d}
