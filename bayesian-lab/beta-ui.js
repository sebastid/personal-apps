(function(){
'use strict';
const B=BetaEngine,$=id=>document.getElementById(id);
const names=['P(H) · hypothesis base rate','P(E | H) · likelihood if true','P(E | ¬H) · likelihood if false'];
const defaults=[[2,8,0,0],[1,1,8,2],[1,1,0,10]];
let batch=0,history=[];
const fmt=x=>Number(x.toPrecision(5)).toString(),pct=x=>x>0&&x<1&&Number((100*x).toPrecision(4))===100?'100% − '+((1-x)*100).toPrecision(3)+'%':(100*x).toPrecision(4)+'%';
const table=$('betaRows');
table.innerHTML=names.map((n,i)=>'<tr><th scope="row">'+n+'</th>'+['α','β','Successes','Failures'].map((label,j)=>'<td><input type="number" aria-label="'+n+' '+label+'" id="beta'+i+j+'" min="'+(j<2?.25:0)+'" max="'+(j<2?1000000:10000)+'" step="'+(j<2?'any':1)+'" value="'+defaults[i][j]+'"></td>').join('')+'</tr>').join('');
const field=(i,j)=>$('beta'+i+j);
function read(){
 return names.map((_,i)=>[0,1,2,3].map(j=>{const el=field(i,j),v=Number(el.value);
 if(el.value===''||!el.validity.valid||!Number.isFinite(v))throw Error('Use α, β between 0.25 and 1,000,000, and whole counts from 0 to 10,000.');
 if(j<2&&v+Number(field(i,j+2).value)>1000000)throw Error('Posterior shape exceeds 1,000,000. Reduce counts.');
 return v;}));
}
function dist(prior,post){
 const W=340,H=140,l=24,r=326,top=10,bottom=112;
 // Dense fixed grid plus quantile points captures concentrated distributions.
 const xs=Array.from({length:601},(_,i)=>(i+.5)/601);
 for(const ab of [prior,post])for(let i=1;i<50;i++)xs.push(B.quantile(i/50,ab));
 xs.sort((a,b)=>a-b);
 const ds=[prior,post].map(ab=>xs.map(x=>B.density(Math.max(Number.MIN_VALUE,Math.min(1-Number.EPSILON,x)),ab)));
 const peak=Math.max(...ds.flat()),map=x=>l+(r-l)*x,y=d=>bottom-(bottom-top)*d/peak;
 const path=arr=>arr.map((d,i)=>(i?'L':'M')+map(xs[i]).toFixed(2)+' '+y(d).toFixed(2)).join(' ');
 const ci=B.interval(post);
 return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Prior and posterior Beta density, shaded posterior credible interval"><rect x="'+map(ci[0])+'" y="'+top+'" width="'+(map(ci[1])-map(ci[0]))+'" height="'+(bottom-top)+'" fill="#e0f2f1"/><path d="'+path(ds[0])+'" stroke="#64748b" stroke-dasharray="4 3" stroke-width="1.5" fill="none"/><path d="'+path(ds[1])+'" stroke="#087f8c" stroke-width="2" fill="none"/><line x1="'+l+'" x2="'+r+'" y1="'+bottom+'" y2="'+bottom+'" stroke="#94a3b8"/>'+[0,.25,.5,.75,1].map(x=>'<text x="'+map(x)+'" y="128" font-size="10" text-anchor="middle">'+100*x+'%</text>').join('')+'</svg>';
}
function nomogram(mc,params){
 const k=Math.LN10,lines=mc.samples.filter((_,i)=>i%Math.ceil(mc.samples.length/120)===0);
 const m=params.map(B.mean),p=B.logit(m[0]),lr=Math.log(m[1]/m[2]),q=p+lr;
 const extent=Math.max(3,...lines.flatMap(s=>[Math.abs(s.prior/k),Math.abs(s.post/k),Math.abs(s.lr/k/2)]),Math.abs(p/k),Math.abs(q/k));
 const scale=Math.ceil(extent),y=z=>190-144*z/scale;
 const line=(x1,y1,x2,y2,c,w,op=1)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+op+'"/>';
 const label=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="10" text-anchor="'+anchor+'">'+t+'</text>';
 let s=[55,170,285].map((x,i)=>line(x,46,x,334,'#94a3b8',1)+label(x,20,['Prior %','Likelihood ratio','Posterior %'][i])).join('');
 const step=Math.max(1,Math.ceil(scale/5));
 for(let j=-Math.floor(scale/step)*step;j<=scale;j+=step){
  const pp=100*B.logistic(j*k),str=pp<.001||pp>99.999?(pp<.001?pp.toExponential(1):'≈100'):fmt(pp);
  s+=line(50,y(j),60,y(j),'#64748b',1)+label(46,y(j)+3,str,'end')+line(280,y(-j),290,y(-j),'#64748b',1)+label(294,y(-j)+3,str,'start');
  s+=line(166,y(-j/2),174,y(-j/2),'#64748b',1)+label(179,y(-j/2)+3,Math.pow(10,j).toExponential(0),'start');
 }
 lines.forEach(samp=>{s+=line(55,y(samp.prior/k),285,y(-samp.post/k),'#087f8c',1,.14)});
 s+=line(55,y(p/k),285,y(-q/k),'#075985',2.5);
 [[55,y(p/k)],[170,y(-lr/k/2)],[285,y(-q/k)]].forEach(([x,y])=>s+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="#075985"/>');
 return s;
}
function render(){
 try{
 const rows=read(),priors=rows.map(r=>r.slice(0,2)),params=rows.map(r=>B.update(r.slice(0,2),r[2],r[3]));
 const mc=B.simulate(params);
 $('betaError').textContent='';$('betaResults').hidden=false;$('betaApply').disabled=!rows.some(r=>r[2]||r[3]);
 $('betaCards').innerHTML=params.map((ab,i)=>{const ci=B.interval(ab);return '<article><h3>'+names[i]+'</h3><p>Beta('+priors[i].map(fmt).join(', ')+') → Beta('+ab.map(fmt).join(', ')+')</p><strong>'+pct(B.mean(ab))+'</strong> posterior mean <p>95% credible interval: '+pct(ci[0])+' – '+pct(ci[1])+'</p>'+dist(priors[i],ab)+'</article>'}).join('');
 $('betaPredictive').textContent=pct(mc.predictive);$('betaMedian').textContent=pct(mc.median);$('betaRange').textContent=pct(mc.lo)+' – '+pct(mc.hi);$('betaMean').textContent=pct(mc.mean);
 $('betaNomogram').innerHTML=nomogram(mc,params);
 }catch(e){$('betaError').textContent=e.message;$('betaResults').hidden=true;$('betaApply').disabled=true}
}
function setRows(rows){rows.forEach((r,i)=>r.forEach((v,j)=>field(i,j).value=v))}
$('betaApply').onclick=()=>{
 const rows=read();if(!rows.some(r=>r[2]||r[3]))return;
 const next=rows.map(r=>[...B.update(r.slice(0,2),r[2],r[3]),0,0]);
 batch++;history.push('Batch '+batch+': '+rows.map((r,i)=>names[i]+': +'+r[2]+' / +'+r[3]).join('; '));
 $('betaHistory').textContent=history.join('\n');setRows(next);render();
};
$('betaReset').onclick=()=>{batch=0;history=[];$('betaHistory').textContent='No batches applied.';setRows(defaults);render()};
$('betaLaplace').onclick=()=>{for(let i=0;i<3;i++){field(i,0).value=1;field(i,1).value=1}render()};
$('betaJeffreys').onclick=()=>{for(let i=0;i<3;i++){field(i,0).value=.5;field(i,1).value=.5}render()};
let timer;table.addEventListener('input',()=>{clearTimeout(timer);$('betaApply').disabled=true;timer=setTimeout(render,180)});
$('betaOpen').onclick=()=>{$('classicPanel').hidden=true;$('classicChart').hidden=true;$('classicHelp').hidden=true;$('betaPanel').hidden=false;$('betaOpen').classList.add('active');$('classicOpen').classList.remove('active');$('betaOpen').setAttribute('aria-pressed','true');$('classicOpen').setAttribute('aria-pressed','false');render()};
$('classicOpen').onclick=()=>{$('classicPanel').hidden=false;$('classicChart').hidden=false;$('classicHelp').hidden=false;$('betaPanel').hidden=true;$('classicOpen').classList.add('active');$('betaOpen').classList.remove('active');$('classicOpen').setAttribute('aria-pressed','true');$('betaOpen').setAttribute('aria-pressed','false')};
})();
