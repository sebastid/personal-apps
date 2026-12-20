'use strict';
const assert=require('node:assert/strict'),B=require('./beta-engine.js');
let passed=0;
function test(name,fn){fn();console.log('PASS',name);passed++}
function near(a,b,t=1e-10){assert.ok(Math.abs(a-b)<=t,`${a} != ${b} (tol ${t})`)}
test('Laplace smoothing reproduces 69.230769% posterior',()=>{const a=B.mean(B.update([1,1],8,2)),b=B.mean(B.update([1,1],0,10));near(a,.75);near(b,1/12);near(B.bayes(.2,a,b),9/13)});
test('asymmetric update and sequential equivalence',()=>{assert.deepEqual(B.update(B.update([2,8],8,2),3,7),B.update([2,8],11,9));near(B.mean(B.update([2,8],8,2)),.5)});
test('zero counts retain prior',()=>assert.deepEqual(B.update([.5,3],0,0),[.5,3]));
test('uniform and Jeffreys quantiles match analytic results',()=>{for(const p of [.025,.5,.975]){near(B.quantile(p,[1,1]),p);near(B.quantile(p,[.5,.5]),Math.sin(Math.PI*p/2)**2)}});
test('asymmetric and extreme reference quantiles (SciPy 1.17)',()=>{const refs=[[[9,3],.4822441476398275,.9397822658270932],[[1,11],.00229897221381427,.28491415291815425],[[.25,.25],4.6160204216514384e-6,.9999953839795783],[[1000000,1000000],.4993070483335249,.5006929516664751],[[.25,1000000],2.6366022923530725e-13,1.7166168195803522e-6]];for(const [ab,lo,hi] of refs){const got=B.interval(ab);near(got[0],lo,2e-8);near(got[1],hi,2e-8);near(B.cdf(got[0],ab),.025,1e-7);near(B.cdf(got[1],ab),.975,1e-7)}});
test('Gamma-ratio samples recover Beta mean and variance',()=>{const ab=[2,8],r=B.rng(123),n=50000;let m=0,v=0;for(let i=0;i<n;i++){const x=B.logistic(B.sampleLogOdds(ab,r));m+=x;v+=x*x}m/=n;v=v/n-m*m;near(m,B.mean(ab),.003);near(v,B.variance(ab),.001)});
test('seeded Monte Carlo repeatability, finite bounds and correct predictive ratio',()=>{let a=B.simulate([[2,8],[9,3],[1,11]],20000,42),b=B.simulate([[2,8],[9,3],[1,11]],20000,42);near(a.predictive,9/13);assert.equal(a.mean,b.mean);assert.ok(0<=a.lo&&a.lo<a.median&&a.median<a.hi&&a.hi<=1);for(const s of a.samples){assert.ok(Number.isFinite(s.prior+s.lr+s.post));near(s.post,s.prior+s.lr);near((s.prior-s.post)/2,-s.lr/2)}});
test('concentrated parameters converge to point prediction',()=>{const m=B.simulate([[20000,80000],[80000,20000],[10000,90000]],20000);near(m.median,2/3,.002);assert.ok(m.hi-m.lo<.015)});
test('all small-shape Monte Carlo log odds remain finite',()=>{const m=B.simulate([[.25,.25],[.25,.25],[.25,.25]],20000);assert.ok(m.samples.every(s=>Number.isFinite(s.post)&&s.q>=0&&s.q<=1));near(m.predictive,.5)});
console.log(passed+' numerical test groups passed');
