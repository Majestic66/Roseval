export const steps={
 rv_open:'Ouvertures',rv_picker:'Sélecteur',rv_job:'Métier ciblé',rv_project:'Projet',
 rv_options:'Options',rv_styles:'Étape style',rv_style:'Style choisi',rv_color:'Couleur',
 rv_demo:'Simulations',rv_recap:'Récapitulatifs',rv_preview:'Vers la maquette',rv_edit:'Retouches',
 rv_back:'Retours',rv_close:'Fermetures',rv_engage:'Configurations',rv_prepare:'Messages préparés',
 rv_form:'Saisies',rv_submit:'Tentatives',rv_error:'Non confirmées',quote_success:'Devis envoyés'
};
const styleNames={pure:'Épuré',cinema:'Cinéma',maison:'Élégant',pulse:'Audacieux',indefini:'À définir',colore:'Coloré',immersif:'Immersif',institutionnel:'Institutionnel'};
const pathNames={preview:'Maquette',plan:'Configurateur'};
const clean=s=>String(s??'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const missing=s=>['','notset','nondefini','indisponible','unknown','inconnu'].includes(clean(s));
const countries=[
 ['France','fr'],['Suisse','ch','switzerland'],['Belgique','be','belgium'],['Luxembourg','lu'],
 ['Maroc','ma','morocco'],['Algérie','dz','algeria'],['Tunisie','tn','tunisia'],['Sénégal','sn'],
 ['Côte d’Ivoire','ci','ivorycoast'],['Monaco','mc'],['Canada','ca']
];
export function market(country,region){
 if(missing(country))return 'Non renseigné';
 const name=countries.find(a=>a.map(clean).includes(clean(country)))?.[0];
 if(name!=='Canada')return name||'Autres pays';
 if(missing(region))return 'Canada · région inconnue';
 return ['qc','quebec','caqc'].includes(clean(region))?'Québec':'Canada hors Québec';
}
function fields(line,sep){
 const out=[];let s='',quoted=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(c==='"'){
   if(quoted&&line[i+1]==='"'){s+='"';i++}else quoted=!quoted;
  }else if(c===sep&&!quoted){out.push(s.trim());s=''}
  else s+=c;
 }
 if(quoted)throw Error('Guillemets CSV incomplets.');
 return [...out,s.trim()];
}
const aliases={
 event:['eventname','nomdelevenement','event','evenement'],
 count:['eventcount','nombredevenements','count'],
 path:['rvpath','customeventrvpath'],job:['rvjob','customeventrvjob'],style:['rvstyle','customeventrvstyle'],
 country:['country','countryid','pays','iddupays','countrycode'],region:['region'],date:['date']
};
export function parseCSV(raw,jobs){
 const lines=raw.replace(/^\uFEFF/,'').split(/\r?\n/).filter(s=>s.trim()&&!s.trim().startsWith('#'));
 if(!lines.length)throw Error('Fichier vide.');
 const sep=[',',';','\t'].sort((a,b)=>lines[0].split(b).length-lines[0].split(a).length)[0];
 const head=fields(lines.shift(),sep).map(clean);
 const idx=Object.fromEntries(Object.entries(aliases).map(([k,v])=>[k,head.findIndex(h=>v.includes(h))]));
 if([idx.event,idx.count,idx.path].includes(-1))throw Error('Colonnes requises manquantes. Vérifie le format ci-dessous.');
 const rows=[],seen=new Set();let ignored=0;
 for(const line of lines){
  const cells=fields(line,sep);
  if(cells.length!==head.length)throw Error('Nombre de colonnes incohérent.');
  const get=k=>cells[idx[k]]||'';
  const event=get('event'),p=get('path'),j=get('job'),s=get('style');
  if(!Object.hasOwn(steps,event)||!Object.hasOwn(pathNames,p)){ignored++;continue}
  const quantity=get('count').replace(/[ \u00a0\u202f]/g,'');
  if(!/^\d+$/.test(quantity)||!Number.isSafeInteger(+quantity))throw Error('Effectif invalide ou masqué. Utilise des nombres entiers.');
  if(!missing(j)&&!Object.hasOwn(jobs,j)||!missing(s)&&!Object.hasOwn(styleNames,s))throw Error('Métier ou style inconnu. Vérifie le catalogue ou les lignes groupées.');
  const key=JSON.stringify([event,p,j,s,get('country'),get('region'),get('date')]);
  if(seen.has(key))throw Error('Ligne en double. Exporte une seule période avec les dimensions indiquées.');
  seen.add(key);
  rows.push({event,count:+quantity,path:pathNames[p],job:jobs[j]||'Non renseigné',style:styleNames[s]||'Non renseigné',market:market(get('country'),get('region'))});
 }
 if(!rows.length)throw Error('Aucun événement Roseval attribuable dans ce fichier.');
 return {rows,ignored};
}
export function summarize(rows,group){
 const groups=new Map();
 for(const r of rows){
  const name=group==='all'?'Total':group==='cross'?[r.job,r.style,r.market,r.path].join(' · '):r[group];
  if(!groups.has(name))groups.set(name,{name});
  const data=groups.get(name);
  data[r.event]=(data[r.event]??0)+r.count;
  if(!Number.isSafeInteger(data[r.event]))throw Error('Total hors limite.');
 }
 return [...groups.values()].map(d=>{
  const n=d.rv_engage,k=d.quote_success;
  return {...d,rate:n>0&&k!=null&&k<=n?k/n:null};
 });
}
