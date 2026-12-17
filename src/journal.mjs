import {readdirSync,readFileSync,existsSync} from 'node:fs';

const folder = new URL('./journal/',import.meta.url);
const themes = ['Développement web','Développement logiciel','Code','No-code','IA','Design'];

export function collectPosts(archive) {
  const posts = [...archive];
  const files = readdirSync(folder).filter(name=>name.endsWith('.json'));
  for (const name of files) {
    const p = JSON.parse(readFileSync(new URL(name, folder),'utf8'));
    const check = (ok,key) => {if (!ok) throw new Error('Journal '+name+' — '+key)};
    const filled = s => typeof s === 'string' && s.trim().length > 0;
    const many = (items,min,fn) => Array.isArray(items) && items.length>=min && items.every(fn);
    check(/^\d{4}-\d{2}-\d{2}\.json$/.test(name) && p.date+'.json'===name && new Date(p.date).toISOString().slice(0,10)===p.date,'date');
    check(filled(p.slug) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug),'slug');
    check(themes.includes(p.category),'catégorie');
    for (const key of ['title','excerpt','content','summary','alt']) check(filled(p[key]),key);
    check(!posts.some(q=>q.slug===p.slug || q.title===p.title || q.excerpt===p.excerpt || q.image===p.image),'doublon');
    check(/^\/[a-zA-Z0-9_/-]+\.(?:webp|jpe?g|png|avif)$/.test(p.image) && existsSync(new URL('../public'+p.image,import.meta.url)),'image');
    check(many(p.sources,2,s=>filled(s.label)&&new URL(s.url).protocol==='https:') && new Set(p.sources.map(s=>s.url)).size>=2,'sources');
    check(many(p.relatedLinks,1,l=>filled(l.label)&&/^\/(?!\/)[^\\\s]*$/.test(l.url)),'liens internes');
    check(many(p.tags,1,filled) && many(p.takeaways,2,filled),'repères');
    const q=p.quiz;
    check(q && filled(q.question) && filled(q.explanation) && many(q.options,2,filled) && Number.isInteger(q.answer) && q.answer>=0 && q.answer<q.options.length,'quiz');
    check((p.content.match(/^## /gm)||[]).length>=2 && (p.content.match(/^```/gm)||[]).length%2===0,'structure');
    posts.push({...p,studioJournal:true});
  }
  return posts.sort((a,b)=>b.date.localeCompare(a.date));
}
