import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

// An identity project must never list the identity option twice, even if it
// remained checked after a switch from a website enquiry.
const label={};
const brand={checked:true,value:'on',closest:()=>label};
const kind={value:'Site vitrine',selectedOptions:[{textContent:'Site vitrine'}]};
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
assert.equal(total.textContent,'Site vitrine · Identité visuelle');
submit();
kind.selectedOptions[0].textContent='Identité visuelle';
kind.value='Identité visuelle';
handlers.change();
assert(brand.disabled && label.hidden);
assert.equal(total.textContent,'Identité visuelle');
submit();
assert(message.value.includes('Options choisies — aucune.'));
assert(message.value.endsWith(draft));
assert.equal(message.value.split('Bonjour Antonny').length,2);
assert.equal(contact.elements.projectType.value,'Identité visuelle');
kind.selectedOptions[0].textContent='Site vitrine';
kind.value='Site vitrine';
handlers.change();
assert(!brand.disabled && !label.hidden);
assert.equal(total.textContent,'Site vitrine · Identité visuelle');
console.log('PASS : choix sans doublon et conservation du message.');
