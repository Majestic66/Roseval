import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

// An identity project must never pay the identity option twice, even if it
// remained checked after a switch from a website estimate.
const label={};
const brand={checked:true,value:'199',closest:()=>label};
const kind={value:'399',selectedOptions:[{textContent:'Site vitrine'}]};
const handlers={};
const quote={elements:{kind,brand},addEventListener:(key,handler)=>{handlers[key]=handler;}};
const total={};
const draft='Je souhaite présenter mon atelier.';
const message={value:draft,maxLength:6000};
const contact={
  elements:{projectType:{},message,namedItem:()=>({focus(){}})},
  querySelector:()=>({}),scrollIntoView(){}
};
const fields={'#quote-form':quote,'#quote-total':total,'#contact-form':contact,'#quote-dialog':{close(){}}};
class FormData extends Map {
  constructor(form) {
    super();
    for(const [name,input] of Object.entries(form.elements)){
      if(!input.disabled && input.checked!==false)this.set(name,input.value);
    }
  }
}
runInNewContext(await readFile('src/main.js','utf8'),{
  document:{querySelector:s=>fields[s]??null,querySelectorAll:()=>[],getElementById:()=>null},
  location:{pathname:'/web',hash:''},
  window:{addEventListener(){}},matchMedia:()=>({matches:true}),FormData
});
const submit=()=>handlers.submit({preventDefault(){}});
assert.match(total.textContent,/598 €/);
submit();
kind.selectedOptions[0].textContent='Identité visuelle';
kind.value='199';
handlers.change();
assert(brand.disabled && label.hidden);
assert.match(total.textContent,/199 €/);
submit();
assert(message.value.includes('Options choisies — aucune.'));
assert(message.value.endsWith(draft));
assert.equal(message.value.split('Bonjour Antonny').length,2);
assert.equal(contact.elements.projectType.value,'Image de marque (199€+)');
kind.selectedOptions[0].textContent='Site vitrine';
kind.value='399';
handlers.change();
assert(!brand.disabled && !label.hidden);
assert.match(total.textContent,/598 €/);
console.log('PASS : estimation sans double facturation et conservation du message.');
