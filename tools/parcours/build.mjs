import {readFile,writeFile} from 'node:fs/promises';
import {catalog} from '../../public/assets/metiers.js';
const jobs=Object.fromEntries(catalog.map(d=>[d.key,d.label]));
jobs['non-precise']='Métier non précisé';
for(const [id,name] of Object.entries({artisan:'Artisanat',commerce:'Commerce',restaurant:'Restauration',immobilier:'Immobilier',loisirs:'Loisirs',autre:'Autre'}))jobs['secteur-'+id]='Secteur · '+name;
const read=name=>readFile(new URL(name,import.meta.url),'utf8');
const engine=(await read('data.mjs')).replace(/^export /gm,'');
const html=(await read('tableau.html')).replace('/* DATA */',()=> (JSON.stringify(jobs).replaceAll('<','\\u003c')))
 .replace('/* ENGINE */',()=>engine);
await writeFile(process.argv[2]||'Roseval-Conversions.html',html);
