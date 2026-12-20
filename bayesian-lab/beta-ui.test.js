// Dependency-free DOM-stub smoke test; not a real browser rendering test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const files=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const html=files('index.html'),nodes={};
function make(id,value='',type=''){
 const node={id,value,hidden:false,disabled:false,textContent:'',classList:{toggle(){},add(){},remove(){}},attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this['on'+k]=f}};
 Object.defineProperty(node,'validity',{get(){return {valid:this.value!==''&&Number.isFinite(+this.value)&&(!id.startsWith('beta')||(+this.value>= (Number(id.at(-1))<2?.25:0)))}}});
 Object.defineProperty(node,'innerHTML',{get(){return this._html||''},set(v){this._html=v;parse(v)}});
 nodes[id]=node;return node;
}
function parse(markup){for(const match of markup.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)){const tag=match[0],id=match[1];if(!nodes[id]){const el=make(id,tag.match(/\bvalue="([^"]+)"/)?.[1]||'');el.hidden=/\bhidden\b/.test(tag)}}}
parse(html);
const ctx=vm.createContext({document:{getElementById:id=>nodes[id]},console,setTimeout:fn=>{fn();return 1},clearTimeout(){}});
vm.runInContext(files('beta-engine.js'),ctx);
vm.runInContext(html.match(/<script>\s*([\s\S]*?)<\/script>/)[1],ctx);
vm.runInContext(files('beta-ui.js'),ctx);
assert.equal(nodes.posterior.textContent,'66.667%');
nodes.odds.onclick();assert.equal(nodes.posterior.textContent,'66.667%');
nodes.counts.onclick();assert.equal(nodes.posterior.textContent,'69.231%');
nodes.raw.onclick();assert.equal(nodes.posterior.textContent,'100%');
nodes.laplace.onclick();assert.equal(nodes.posterior.textContent,'69.231%');
nodes.betaOpen.onclick();assert.equal(nodes.betaPredictive.textContent,'69.23%');
assert.ok(nodes.betaNomogram.innerHTML.includes('Likelihood ratio'));assert.ok(!nodes.betaNomogram.innerHTML.includes('NaN'));
assert.ok(nodes.betaCards.innerHTML.includes('Beta(9, 3)'));assert.ok(!nodes.betaCards.innerHTML.includes('NaN'));
nodes.betaApply.onclick();assert.equal(String(nodes.beta10.value),'9');assert.equal(String(nodes.beta12.value),'0');assert.ok(nodes.betaApply.disabled);
nodes.beta12.value='3';nodes.betaRows.oninput();nodes.betaApply.onclick();assert.equal(String(nodes.beta10.value),'12');
nodes.beta00.value='0';nodes.betaRows.oninput();assert.ok(nodes.betaError.textContent);assert.ok(nodes.betaResults.hidden);
nodes.betaReset.onclick();assert.equal(nodes.betaPredictive.textContent,'69.23%');nodes.classicOpen.onclick();assert.equal(nodes.posterior.textContent,'69.231%');
console.log('PASS classic modes and Beta UI smoke test (DOM stub)');
