const root=document.querySelector('[data-showroom]');
const tabs=[...root.querySelectorAll('.sx-nav a')], panels=[...root.querySelectorAll('[data-room]')];
const smallMotion=matchMedia('(prefers-reduced-motion: reduce)');
const loadImage=async url=>{
  const image=new Image();image.src=url;await image.decode();return image;
};
function save(canvas,name){
  canvas.toBlob(file=>{
    if(!file)return;
    const link=document.createElement('a');
    link.href=URL.createObjectURL(file);
    link.download=name+'.png';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  });
}
function room(panel){
 const $=s=>panel.querySelector(s), all=s=>[...panel.querySelectorAll(s)];
 const bind=(cmd,fn)=>$('[data-do="'+cmd+'"]').onclick=fn;
 const choose=(key,fn)=>{const set=all('[data-'+key+']');set.forEach((b,i)=>b.onclick=()=>{
  for(const a of set)a.setAttribute('aria-pressed',String(a===b));
  fn(i,b);
 })};
 const warn=()=>{const p=$('.sx-error');p.textContent='Cet aperçu n’a pas pu être chargé. Vous pouvez réessayer en actualisant la page.';p.hidden=false};
 const canvas=$('canvas'),ctx=canvas?.getContext('2d');
 const key=panel.dataset.room;
 if(key==='architect'){
  const img=$('.sx-base'), light=$('#light');
  let color=0,frame=0;
  const colors=['','#bb6349','#f7edd4','#36405b','#397766'];
  // Preserve the photographed shadows and join lines inside the four fronts.
  function draw(){
   frame=0;
   const f=(light.valueAsNumber-65)/65;
   ctx.globalCompositeOperation='source-over';ctx.drawImage(img,0,0);
   if(color){
    ctx.save();ctx.beginPath();
    for(const [x,w] of [[124,329],[455,319],[777,320],[1099,320]])ctx.rect(x,596,w,309);
    ctx.clip();ctx.fillStyle=colors[color];
    ctx.globalCompositeOperation='color';ctx.fillRect(0,0,1536,1024);
    ctx.globalCompositeOperation=color===2?'screen':'multiply';
    ctx.globalAlpha=[0,.44,.55,.72,.53][color];ctx.fillRect(0,0,1536,1024);
    ctx.restore();
   }
   if(f!==0){
    ctx.save();ctx.globalCompositeOperation=f>0?'screen':'multiply';
    const g=ctx.createLinearGradient(0,300,1536,730);
    g.addColorStop(0,f>0?'#ffe9c9':'#5a668c');g.addColorStop(1,f>0?'#ffa876':'#484061');
    ctx.fillStyle=g;ctx.globalAlpha=Math.abs(f)*.84;ctx.fillRect(0,0,1536,1024);
    if(f<0){
     ctx.globalCompositeOperation='screen';
     for(const x of [524,1056]){
      const glow=ctx.createRadialGradient(x,191,0,x,191,248);
      glow.addColorStop(0,'#ffb456');glow.addColorStop(1,'#ff981200');ctx.fillStyle=glow;ctx.fillRect(x-250,0,500,450);
     }
    }
    ctx.restore();
   }
   img.hidden=true;
  }
  const dirty=()=>{if(!frame && img.naturalWidth) frame=requestAnimationFrame(draw)};
  img.loading='eager';img.decode().then(dirty).catch(warn);
  choose('color',(i,b)=>{color=i;$('.sx-current').textContent='Laque mate · '+b.title;dirty()});
  light.oninput=()=>{$('output').textContent=light.value+' %';dirty()};
  bind('photo',()=>{if(img.naturalWidth){draw();save(canvas,'Roseval-Rive')}else warn()});
 }
 if(key==='designer'){
  const field=$('#poster-title');
  let bg,pal=0,left=0;
  const palettes=[['#41115d','#fe83d1','#fff'],['#081950','#358aff','#d6ffff'],['#571c2a','#ff8045','#fffbd4']];
  function write(txt,x,y,size,weight='500',face='Outfit'){
   ctx.font=weight+' '+size+'px '+face+', sans-serif';ctx.fillText(txt,x,y,974);
  }
  function draw(){
   if(!bg)return;
   const [base,highlight,ink]=palettes[pal];
   ctx.fillStyle=base;ctx.fillRect(0,0,1080,1350);
   ctx.save();ctx.globalCompositeOperation='luminosity';
   const w=bg.width*1350/bg.height;ctx.drawImage(bg,(1080-w)/2,0,w,1350);ctx.restore();
   const g=ctx.createLinearGradient(0,0,0,1350);
   g.addColorStop(0,base+'77');g.addColorStop(.58,highlight+'19');g.addColorStop(1,base+'fd');
   ctx.fillStyle=g;ctx.fillRect(0,0,1080,1350);
   ctx.fillStyle=ink;ctx.strokeStyle=ink;ctx.lineWidth=2;
   ctx.textAlign='left';write('É D I T I O N   /   0'+(pal+1),54,92,28);
   ctx.textAlign='right';write('ROSEVAL',1026,92,28);
   ctx.strokeRect(54,128,972,1);ctx.strokeRect(54,1196,972,1);
   const v=field.value.trim()||'AURA';
   ctx.textAlign=left?'left':'center';
   const lines=v.length>12?v.replace(/^(.{5,12})\s/u,'$1\n').split('\n'):[v];
   for(const [i,line] of lines.entries()){
    ctx.font='500 222px Outfit, sans-serif';
    const size=Math.min(275,222*970/Math.max(1,ctx.measureText(line).width));
    write(line,left?48:540,1132-(lines.length-i-1)*180,size);
   }
   ctx.textAlign='left';write('COLLECTION   /   LUMIÈRE',54,1266,28);
   ctx.textAlign='right';write('✳',1026,1276,64);
  }
  const out=$('[data-do="poster"]');out.disabled=true;
  Promise.all([loadImage('/suite/designer.webp'),document.fonts.ready]).then(([pic])=>{bg=pic;draw();out.disabled=false}).catch(warn);
  field.oninput=draw;choose('palette',i=>{pal=i;draw()});choose('align',i=>{left=i;draw()});
  bind('poster',()=>save(canvas,'Roseval-Affiche'));
 }
 if(key==='studio'){
  const film=$('video'), play=$('[data-do="play"]'), seek=$('#seek'),out=$('output');
  let reversed=false, part=0, frame;
  film.poster=film.dataset.poster;film.preload='metadata';film.muted=true;film.src='/showroom/pulsar.mp4';
  film.onerror=warn;
  const start=()=>3*(reversed?1-part:part);
  const pos=()=>3*part+Math.max(0,Math.min(3,film.currentTime-start()));
  function set(seconds){
   part=seconds>=3?1:0;
   film.currentTime=start()+seconds%3;
   seek.value=Math.round(seconds*100);out.value=seconds.toFixed(1).replace('.',',')+' s';
  }
  function tick(){
   if(film.paused)return;
   if(!film.seeking){
    if(film.currentTime>=start()+3-.018)set(part?0:3);
    const p=pos();seek.value=Math.round(p*100);out.value=p.toFixed(1).replace('.',',')+' s';
   }
   frame=requestAnimationFrame(tick);
  }
  const run=()=>film.play().catch(e=>{if(e.name!=='AbortError')warn()});
  film.onplay=()=>{play.textContent='Pause';cancelAnimationFrame(frame);tick()};
  film.onpause=()=>{play.textContent='Lecture';cancelAnimationFrame(frame)};
  film.onended=()=>{if(!panel.hidden&&!document.hidden){set(part?0:3);run()}};
  bind('play',()=>film.paused?run():film.pause());
  seek.oninput=()=>set(seek.valueAsNumber/100);
  bind('order',()=>{
   reversed=!reversed;const labels=all('.sx-cuts span');
   labels[0].textContent=reversed?'01   Onde':'01   Ruban';labels[1].textContent=reversed?'02   Ruban':'02   Onde';set(0);
  });
  choose('speed',i=>film.playbackRate=[.5,1,1.5][i]);
  choose('tone',i=>film.style.filter=['none','hue-rotate(70deg) saturate(1.3)','hue-rotate(-95deg)'][i]);
  return ()=>film.pause();
 }
 if(key==='web'){
  const device=$('.sx-machine'), slider=$('#split'), compare=$('.sx-machine input');
  const update=value=>{
   device.style.setProperty('--pos',value+'%');slider.value=compare.value=value;$('output').value=value+' %';
  };
  slider.oninput=()=>update(slider.value);compare.oninput=()=>update(compare.value);
  const preview=i=>{
   device.classList.toggle('phone',!!i);
   const [after,before]=all('img');
   after.src='/concepts/amafolia-'+(i?'mobile':'accueil')+'.webp';
   before.src='/concepts/amafolia-original'+(i?'-mobile':'')+'.webp';
   before.onerror=after.onerror=warn;
  };
  choose('device',preview);preview(0);
 }
 if(key==='lanevo'){
  const group=$('.sx-lanes'),queue=$('.sx-queue'),score=$('.sx-score');
  const assign=$('[data-do="assign"]'),round=$('[data-do="round"]');
  let lanes,next,selected,step;
  const groups=['Iris · 5 joueurs','Luna · 3 joueurs','Nova · 4 joueurs'];
  function refresh(){
   queue.textContent=next<groups.length?'En attente · '+groups[next]:'Tous les groupes sont installés.';
   assign.disabled=next===groups.length||lanes[selected]!==null;
   round.disabled=!lanes[selected]||step[selected]>=3;
   group.replaceChildren();
   lanes.forEach((v,i)=>{
    const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',i===selected);
    b.innerHTML='<small>Piste 0'+(i+1)+'</small><b>'+(v?v.split(' · ')[0]:'Libre')+'</b>';
    if(!v)b.className='free';
    b.onclick=()=>{selected=i;refresh();group.children[i].focus({preventScroll:true})};
    group.append(b);
   });
   const n=step[selected],points=[0,7,15,24];
   score.textContent=lanes[selected]?lanes[selected]+' · '+(n?'Manche '+n+' / 3 · '+points[n]+' pts':'Partie prête'):'Piste 0'+(selected+1)+' · disponible';
  }
  function reset(){
   lanes=['Azur · 2 joueurs',null,'Équipe 7 · 4 joueurs',null,null,'Orion · 5 joueurs'];
   step=[1,0,2,0,0,1];next=0;selected=1;refresh();
  }
  reset();bind('assign',()=>{lanes[selected]=groups[next++];refresh()});
  bind('round',()=>{step[selected]++;refresh()});bind('reset',reset);
 }
 if(key==='jeux'){
  const btn=$('[data-do="hit"]'),ring=$('.sx-game i'),text=$('.sx-game b'),out=$('.sx-feedback');
  let running=false,start,count=0,score=0,frame;
  const phase=()=>((performance.now()-start)/(smallMotion.matches?2200:1550))%1;
  function tick(){
   const p=phase();ring.style.transform='scale('+(.62+.76*p)+')';
   btn.classList.toggle('target',Math.abs(p-.5)<.088);
   frame=requestAnimationFrame(tick);
  }
  function pause(){running=false;cancelAnimationFrame(frame);btn.classList.remove('target');ring.style.transform='none';text.textContent=count===5?'Rejouer':count?'Reprendre':'Jouer'}
  function show(){$('.sx-game strong').textContent=score+' / 500';$('.sx-hint').textContent=count+' / 5 essais'}
  function reset(){score=count=0;pause();show();out.textContent='Prêt à jouer ?'}
  bind('new',reset);
  bind('hit',()=>{
   if(!running){
    if(count===5)reset();running=true;start=performance.now();text.textContent='Taper';out.textContent='Visez le cercle rose.';tick();return;
   }
   const delta=phase()-.5;const earned=Math.max(0,100-Math.round(Math.abs(delta)*220));score+=earned;count++;show();
   out.textContent=(earned>=85?'Dans le tempo !':delta<0?'Un peu tôt.':'Un peu tard.')+' +'+earned+' points';
   start=performance.now();
   if(count===5){pause();out.textContent='Partie terminée · '+score+' / 500'}
  });
  return pause;
 }
}
let active;
const stop=new Map();
function openRoom(){
 const i=Math.max(0,tabs.findIndex(a=>a.hash===location.hash));
 const current=panels[i];
 if(active===current)return;
 stop.get(active)?.();
 tabs.forEach((t,j)=>{if(j===i)t.setAttribute('aria-current','true');else t.removeAttribute('aria-current');panels[j].hidden=j!==i});
 if(active&&!smallMotion.matches)current.animate([{opacity:.3,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:305,easing:'ease-out'});
 active=current;
 if(!stop.has(current))stop.set(current,room(current));
}
tabs.forEach(t=>t.onclick=e=>{
 if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
 e.preventDefault();history.replaceState(history.state,'',t.hash);openRoom();
});
addEventListener('hashchange',openRoom);
addEventListener('pagehide',()=>stop.get(active)?.());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop.get(active)?.()});
openRoom();
