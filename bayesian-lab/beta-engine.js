/* Bayesian Laboratory 0.3.0 — dependency-free numerical engine. */
(function(root){
'use strict';
const logGamma=z=>{
 const p=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];
 if(z<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-logGamma(1-z);
 z--;let x=.99999999999980993;for(let i=0;i<p.length;i++)x+=p[i]/(z+i+1);
 const t=z+7.5;return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(x);
};
const logBeta=(a,b)=>logGamma(a)+logGamma(b)-logGamma(a+b);
const mean=([a,b])=>a/(a+b);
const update=([a,b],s,f)=>[a+s,b+f];
const variance=([a,b])=>a*b/((a+b)**2*(a+b+1));
function fraction(a,b,x){
 const tiny=1e-300, guard=v=>Math.abs(v)<tiny?tiny:v;
 let c=1,d=1/guard(1-(a+b)*x/(a+1)),h=d;
 for(let m=1;m<=10000;m++){
  let j=2*m,aa=m*(b-m)*x/((a-1+j)*(a+j));
  d=1/guard(1+aa*d);c=guard(1+aa/c);h*=d*c;
  aa=-(a+m)*(a+b+m)*x/((a+j)*(a+1+j));
  d=1/guard(1+aa*d);c=guard(1+aa/c);const delta=d*c;h*=delta;
  if(Math.abs(delta-1)<3e-14)return h;
 }
 throw Error('Beta CDF did not converge');
}
function cdf(x,[a,b]){
 if(x<=0)return 0;if(x>=1)return 1;
 const front=Math.exp(a*Math.log(x)+b*Math.log1p(-x)-logBeta(a,b));
 return Math.min(1,Math.max(0,x<(a+1)/(a+b+2)?front*fraction(a,b,x)/a:1-front*fraction(b,a,1-x)/b));
}
function quantile(p,ab){
 if(p<=0)return 0;if(p>=1)return 1;
 if(p>.5)return 1-quantile(1-p,[ab[1],ab[0]]);
 let lo=0,hi=1;for(let i=0;i<130;i++){const m=(lo+hi)/2;if(m===lo||m===hi)break;if(cdf(m,ab)<p)lo=m;else hi=m;}
 return (lo+hi)/2;
}
const interval=ab=>[quantile(.025,ab),quantile(.975,ab)];
function density(x,[a,b]){return Math.exp((a-1)*Math.log(x)+(b-1)*Math.log1p(-x)-logBeta(a,b))}
function rng(seed){let t=seed>>>0;return()=>{t=(t+0x6D2B79F5)>>>0;let z=t;z=Math.imul(z^(z>>>15),z|1);z^=z+Math.imul(z^(z>>>7),z|61);return (((z^(z>>>14))>>>0)+.5)/4294967296}}
function logGammaSample(a,r){
 if(a<1)return logGammaSample(a+1,r)+Math.log(r())/a;
 const d=a-1/3,c=1/Math.sqrt(9*d);
 for(;;){const z=Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r());let v=1+c*z;if(v<=0)continue;v=v*v*v;const u=r();
 if(u<1-.0331*z**4||Math.log(u)<.5*z*z+d*(1-v+Math.log(v)))return Math.log(d)+Math.log(v);}
}
const logistic=x=>x>=0?1/(1+Math.exp(-x)):Math.exp(x)/(1+Math.exp(x));
const logit=p=>Math.log(p)-Math.log1p(-p);
const softplus=x=>Math.max(0,x)+Math.log1p(Math.exp(-Math.abs(x)));
function sampleLogOdds([a,b],r){return logGammaSample(a,r)-logGammaSample(b,r)}
const bayes=(p,a,b)=>a*p/(a*p+b*(1-p));
function sampleQuantile(sorted,p){const i=(sorted.length-1)*p,l=Math.floor(i);return sorted[l]+(sorted[Math.ceil(i)]-sorted[l])*(i-l)}
function simulate(params,n=20000,seed=42){
 const r=rng(seed),samples=[];let sum=0;
 for(let i=0;i<n;i++){
  const prior=sampleLogOdds(params[0],r),h=sampleLogOdds(params[1],r),nh=sampleLogOdds(params[2],r);
  const lr=softplus(-nh)-softplus(-h),post=prior+lr,q=logistic(post);
  samples.push({prior,lr,post,q});sum+=q;
 }
 const sorted=samples.map(s=>s.q).sort((a,b)=>a-b);
 const m=params.map(mean);
 return {samples,mean:sum/n,median:sampleQuantile(sorted,.5),lo:sampleQuantile(sorted,.025),hi:sampleQuantile(sorted,.975),predictive:bayes(...m)};
}
const api={mean,update,variance,cdf,quantile,interval,density,rng,sampleLogOdds,logistic,logit,bayes,simulate};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BetaEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
