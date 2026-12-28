import assert from 'node:assert/strict';
import {coach,payload,mount} from './nova.mjs';
globalThis.fetch=()=>{throw Error('No network calls allowed')};
const c={game:'Cipher Repair',topic:'Edit distance',stage:'Play',goal:'Repair CAT',target:'Use one edit',moves:['Keep C'],choices:['Replace A'],position:'AT / UT',tip:'Compare the letters',state:'offsets',rule:'Keep equals',java:'int cost = 1;',trace:'A → U',approach:'Recursion'};
assert.match(coach(c,0),/Repair CAT/);assert.match(coach(c,1),/Keep C/);assert.match(coach(c,2),/int cost/);
assert.equal(coach(c,3),c.tip);
class Element{
 constructor(){this.children=[]}
 append(e){this.children.push(e)} after(){} addEventListener(){} attachShadow(){return this}
 querySelector(k){return elements[k]??=new Element()}
 remove(){this.removed=true}replaceChildren(){this.children=[]}
}
let elements={};
globalThis.document={querySelector:()=>new Element(),createElement:()=>new Element()};
await mount(()=>c,null);
for(const b of elements['.chips'].children)b.onclick();
assert.equal(elements['#log'].children.length,4);
const submit=async(q='Why?')=>{elements.textarea.value=q;await elements.form.onsubmit({preventDefault(){}})};
const last=()=>elements['#log'].children.at(-1).textContent;
await submit('Java?');assert.match(last(),/int cost/);
elements['#clear'].onclick();assert.equal(elements['#log'].children.length,0);
let sent,created=0,destroyed=0;
const fake={
  availability:async()=> 'downloadable',
  create:async()=>{created++;return {
    prompt:async s=>{sent=JSON.parse(s);return '<b>Hint</b>'},
    destroy:()=>destroyed++
  }}
};
elements={};await mount(()=>c,fake);
assert.equal(created,0);
assert.match(elements['button[type=submit]'].textContent,/Download/);
await submit();assert.equal(sent.previous,null);
assert.equal(sent.context.game,c.game);assert.equal(sent.context.java,c.java);
assert.match(last(),/<b>Hint<\/b>/);
await submit();assert.equal(sent.previous.question,'Why?');
assert.equal(destroyed,2);
elements['#clear'].onclick();await submit();assert.equal(sent.previous,null);
fake.create=async()=>{throw Error('disabled')};
await submit();assert.match(last(),/Built-in guide/);
let finish;
fake.create=async()=>new Promise(resolve=>{finish=resolve});
const request=submit();elements['#clear'].onclick();
finish({destroy(){destroyed++}});await request;
assert.equal(elements['#log'].children.length,0);
console.log('Passed local guide, model consent, context, follow-up, clear, failure and cancellation tests.');
