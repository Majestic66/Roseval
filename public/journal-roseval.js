const journal = document.querySelector('.rv-journal');
if (journal) {
  const clean = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-’']/g,' ');
  const articles = [...journal.querySelectorAll('.post-card')].map(card => ({
    card, text:clean(card.textContent+' '+card.dataset.tags+' '+card.dataset.category)
  }));
  const search = journal.querySelector('input');
  const more = journal.querySelector('.rv-more');
  const filters = journal.querySelectorAll('[data-topic]');
  const saved=history.state?.journal;
  let topic = [...filters].some(b=>b.dataset.topic===saved?.topic) ? saved.topic : 'Tous';
  let limit = Number.isSafeInteger(saved?.limit) && saved.limit>=9 ? saved.limit : 9;
  if (typeof saved?.search==='string') search.value=saved.search;
  function remember(){
    try {history.replaceState({...history.state,journal:{topic,limit,search:search.value}},'');} catch {}
  }
  // The result list can be recreated before the browser restores the scroll position.
  journal.addEventListener('click',e=>{if(e.target.closest('a[href]'))remember()},true);
  window.addEventListener('pagehide',remember);
  window.addEventListener('pageshow',refresh);
  function refresh() {
    filters.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.topic===topic)));
    const terms = clean(search.value).trim().split(/\s+/);
    let count = 0;
    for (const {card,text} of articles) {
      const match = (topic === 'Tous' || card.dataset.category===topic) && terms.every(term=>text.includes(term));
      card.hidden = !match || ++count > limit;
    }
    more.hidden = count <= limit;
    journal.querySelector('.rv-count').textContent = count
      ? Math.min(limit,count)+' sur '+count+' article'+(count===1?'':'s')
      : 'Aucun résultat. Essayez un autre mot ou sélectionnez « Tous ».';
  }
  for(const filter of filters) filter.onclick = () => {
    topic = filter.dataset.topic;
    limit=9;
    refresh();
  };
  search.oninput=()=>{limit=9;refresh()};
  more.onclick=()=>{
    const index=limit;
    limit+=9;
    refresh();
    journal.querySelectorAll('.post-card:not([hidden]) a')[index]?.focus({preventScroll:true});
    remember();
  };
  refresh();
}
for (const figure of document.querySelectorAll('.rv-code')) {
  const button = figure.querySelector('button');
  const code = figure.querySelector('code');
  button.hidden=false;
  button.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent='Copié !';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(code);
      button.textContent='Code sélectionné';
    }
    setTimeout(()=>{button.textContent='Copier'},2100);
  };
}
for(const quiz of document.querySelectorAll('.rv-quiz')) {
  const buttons = [...quiz.querySelectorAll('button')];
  const answer = Number(quiz.dataset.answer);
  quiz.querySelector('[role=group]').hidden=false;
  buttons.forEach((button,index)=>button.onclick=()=>{
    for(const choice of buttons) choice.setAttribute('aria-pressed',String(choice===button));
    const correct = index===answer;
    quiz.querySelector('[role=status]').textContent=correct?'Bonne réponse !':'Pas tout à fait. Vous pouvez réessayer.';
    quiz.querySelector('details').open=correct;
  });
}
const bar = document.querySelector('.rv-progress');
if (bar) {
  const article = bar.closest('article');
  const update = () => {
    const pos = article.getBoundingClientRect();
    bar.style.transform = 'scaleX('+Math.min(1,Math.max(0,-pos.top/Math.max(1,pos.height-innerHeight)))+')';
  };
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  update();
}
