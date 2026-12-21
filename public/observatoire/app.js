'use strict';
const $=id=>document.getElementById(id);
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const esc=x=>String(x??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=n=>typeof n==='number'?n.toLocaleString('fr-FR'):esc(n);
const date=d=>d?d.split('-').reverse().join('/'):'—';
const pct=n=>n==null?'—':fmt(n)+' %';
const card=(title,body)=>'<article><h2>'+esc(title)+'</h2>'+body+'</article>';
const line=(label,n,source)=>'<div class="line"><div class="row"><span>'+esc(label)+'</span><b>'+fmt(n)+'</b></div><div class="muted">'+esc(source)+'</div></div>';
const table=(cols,rows)=>rows?.length?'<table><thead><tr>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+fmt(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>':'<p>Aucune mesure disponible.</p>';
let reports=[],tab=0,timer;
const buttons=[...document.querySelectorAll('nav button')];
function render(){
 const r=reports[$('dates').selectedIndex],s=r.seo||{},idx=r.index||{},map=r.sitemap||{};
 const prev=reports[$('dates').selectedIndex+1]?.seo;
 const comparable=prev && Date.parse(s.start)-Date.parse(prev.end)===86400000 && [s,prev].every(p=>Date.parse(p.end)-Date.parse(p.start)===6*86400000);
 const kpis=[['Clics','clicks'],['Impressions','impressions'],['Taux de clics','ctr'],['Position moy.','position']];
 const stats='<p>Google Search Console · '+date(s.start)+' – '+date(s.end)+'</p><div class="stats">'+kpis.map(([name,k])=>{
  const delta=comparable&&s[k]!=null&&prev[k]!=null?s[k]-prev[k]:null;
  return '<article>'+name+'<b class="num">'+(k==='ctr'?pct(s[k]):fmt(s[k]))+'</b><span class="muted">'+(delta==null?'':(delta>0?'+':'')+fmt(delta)+(k==='ctr'?' pt':'')+' sur 7 j')+'</span></article>';
 }).join('')+'</div>';
 const traffic=r.bots?.rows||[];
 const bots=card('Trafic des robots','<p>Vercel · '+esc(r.bots?.window)+'</p>'+traffic.map(([name,n])=>'<div class="row">'+esc(name)+'<b>'+fmt(n)+'</b></div><div class="bar" style="width:'+100*Number(n)/Math.max(1,...traffic.map(t=>Number(t[1])))+'%"></div>').join('')+'<p>Requêtes techniques sur le site. Une requête ne prouve ni lecture d’un fichier précis, ni recommandation.</p>');
 const geo=card('Visibilité dans les réponses IA',(r.geo||[]).map(row=>line(...row)).join('')||'<p>Mesures indisponibles.</p>');
 const index=card('Indexation et découverte',line('Pages indexées',idx.indexed,'Google · '+date(idx.date))+line('Pages non indexées',idx.excluded,'Google · exclusions comprises')+line('Pages du sitemap',map.pages,'Sitemap · '+date(map.date))+line('Images référencées',map.images,'Sitemap XML')+'<p>Les rapports Google et le sitemap ont des périmètres et des dates distincts.</p>');
 const notes=card('Priorités de la semaine','<ol>'+r.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ol>');
 const grid=(a,b)=>'<div class="grid">'+a+b+'</div>';
 const ranking=(title,label,rows)=>card(title,table([label,'Clics','Impr.'],rows));
 const history=card('Bilans hebdomadaires','<p>Google Search Console · fin de période'+(reports.length===1?' · première mesure':'')+'</p>'+table(['Fin','Clics','Impr.','CTR','Pos.'],reports.map(({seo:p={}})=>[date(p.end),p.clicks,p.impressions,pct(p.ctr),p.position])));
 $('view').innerHTML=[stats+grid(notes,index)+grid(bots,geo),stats+grid(ranking('Pages visibles','Page',s.pages),ranking('Requêtes observées','Recherche',s.queries))+index,grid(bots,geo),history][tab];
 buttons.forEach((b,i)=>{b.classList.toggle('active',i===tab);b.setAttribute('aria-pressed',String(i===tab))});
}
function lock(){
 clearTimeout(timer);reports=[];tab=0;$('view').replaceChildren();$('dates').replaceChildren();$('file').value='';
 $('panel').hidden=$('lock').hidden=true;$('gate').hidden=false;$('error').textContent='';
}
function reset(){if(reports.length){clearTimeout(timer);timer=setTimeout(lock,600000)}}
for(const event of ['pointerdown','keydown','scroll'])addEventListener(event,reset,{passive:true});
addEventListener('pagehide',lock);
buttons.forEach((b,i)=>b.onclick=()=>{tab=i;render()});
$('dates').onchange=render;$('lock').onclick=lock;
$('open').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 const file=$('file').files[0];$('file').value='';if(!file)return;
 $('open').disabled=true;$('error').textContent='Ouverture du bilan…';
 try{
  if(file.size>8192)throw Error();
  const pem=(await file.text()).replace(/-----[^-]+-----|\s/g,'');
  const key=await crypto.subtle.importKey('pkcs8',bytes(pem),{name:'RSA-OAEP',hash:'SHA-256'},false,['unwrapKey']);
  const response=await fetch('/observatoire/rapports.json',{cache:'no-store',credentials:'omit'});
  if(!response.ok)throw Error();
  const archive=await response.json();
  const result=[];
  for(const d of Object.keys(archive).sort().reverse()){
   const [wrapped,iv,data]=archive[d].map(bytes);
   const aes=await crypto.subtle.unwrapKey('raw',wrapped,key,'RSA-OAEP','AES-GCM',false,['decrypt']);
   const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(d)},aes,data);
   const r=JSON.parse(new TextDecoder().decode(decoded));
   if(r.date!==d)throw Error();result.push(r);
  }
  reports=result;for(const r of reports)$('dates').add(new Option('Bilan du '+date(r.date),r.date));
  render();$('gate').hidden=true;$('panel').hidden=$('lock').hidden=false;reset();
 }catch{lock();$('error').textContent='Ouverture impossible. Vérifiez le fichier d’accès et la connexion.'}
 finally{$('open').disabled=false}
};
