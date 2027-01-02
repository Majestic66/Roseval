import {writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

// Share static icon geometry across the galleries. The outer SVG keeps its
// viewBox, dimensions and classes, including hover and reduced-motion styles.
const shapes=new Map();
const key=text=>createHash('sha256').update(text).digest('hex').slice(0,12);
function use(shape){
  const id='i'+key(shape);
  shapes.set(id,shape);
  return '<use href="/assets/marks.svg#'+id+'"/>';
}

export function compactIllustrations(html){
  return html.replace(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/g,(svg,attrs,content)=>{
    if(attrs.includes('class="silk"')){
      // Keep the theme-dependent gradient and paths inside the document.
      return svg.replace(/<g fill="currentColor">(<circle [\s\S]*?)<\/g>/,
        (_,dots)=>'<g fill="currentColor">'+use(dots)+'</g>');
    }
    if(!attrs.includes('aria-hidden="true"') || !attrs.includes('stroke="currentColor"') ||
       !attrs.includes('fill="none"') || /<(defs|use|style|script)\b|\bid=/.test(content))return svg;
    const paint=attrs.match(/ (?:stroke(?:-width|-linecap|-linejoin)?|fill)="[^"]*"/g);
    for(const attr of paint)attrs=attrs.replace(attr,'');
    return '<svg'+attrs+'>'+use('<g'+paint.join('')+'>'+content+'</g>')+'</svg>';
  });
}
export async function writeIllustrations(){
  const nodes=Array.from(shapes,([id,shape])=>'<g id="'+id+'">'+shape+'</g>');
  await writeFile('dist/assets/marks.svg','<svg xmlns="http://www.w3.org/2000/svg">'+nodes.join('')+'</svg>');
}
