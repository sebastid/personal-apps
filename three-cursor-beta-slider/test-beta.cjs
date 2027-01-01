const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const match=html.match(/<script id="beta-math">([\s\S]*?)<\/script>/);
assert.ok(match,'Embedded beta math script exists');
const math=vm.runInNewContext(match[1]+'\nBetaMath');
const near=(actual,expected,tol=1e-10)=>assert.ok(Math.abs(actual-expected)<=tol,actual+' != '+expected);
for(const x of [0,.01,.2,.5,.8,.99,1]) {
  near(math.cdf(x,1,1),x);
  near(math.cdf(x,2,1),x*x);
  near(math.cdf(x,1,2),1-(1-x)**2);
  near(math.cdf(x,.5,.5),2*Math.asin(Math.sqrt(x))/Math.PI,1e-9);
}
for(const [a,b] of [[.05,.05],[.5,.5],[1,1],[2.2,3.8],[3,3],[4,2],[.05,29.95],[29.95,.05]]) {
  for(const p of [.1,.5,.8,.9]) {
    const q=math.quantile(p,a,b);
    assert.ok(q>=0&&q<=1);
    // Extreme shapes can round to an endpoint in double precision.
    if(q>1e-12&&q<1-1e-12) near(math.cdf(q,a,b),p,2e-5);
  }
}
near(math.quantile(.8,1,1),.8);
near(math.exceedance(150,100,200,1,1),.5);
near(math.exceedance(90,100,200,2,3),1);
near(math.exceedance(210,100,200,2,3),0);
assert.throws(()=>math.cdf(.5,0,1));
assert.throws(()=>math.quantile(2,1,1));
console.log('Beta distribution tests passed');
