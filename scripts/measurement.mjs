import {catalog} from '../public/assets/metiers.js';
import {readFile} from 'node:fs/promises';

// Compile the finite vocabulary, without photos, titles, user labels or extra requests.
export async function measurementSource(){
 const source=await readFile(new URL('../public/measurement.js',import.meta.url),'utf8');
 const slot='/* catalog.keys */[]';
 const keys=catalog.map(d=>d.key);
 if(!source.includes(slot)||keys.some(k=>!/^[a-z0-9-]{1,60}$/.test(k)))throw Error('Catalogue de mesure invalide');
 return source.replace(slot,JSON.stringify(keys));
}
