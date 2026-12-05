const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/dist-Bbpr5Zaf.js","assets/topic-strategy-DYWw6Xci.js","assets/dist-Dj4GnKPv.js"])))=>i.map(i=>d[i]);
(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=(e,t,n)=>e<t?t:e>n?n:e,t=t=>{let n=e(t,0,1);return n*n*n*(n*(n*6-15)+10)};function n(e,t){return e%=t,e<0?e+t:e}function r(e,t,n){let r=(t-e)%n;return r>n/2?r-=n:r<-n/2&&(r+=n),r}var i=class{state;constructor(e){this.state=e>>>0||0x9e3779b9}next(){let e=this.state=this.state+0x6d2b79f5>>>0;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}range(e,t){return e+(t-e)*this.next()}int(e){return Math.floor(this.next()*e)}chance(e){return this.next()<e}pick(e){return e[this.int(e.length)]}},a=1/60,o=1.05,s=4.4,c=2.2,l=1.6,u=.72,d=1.25,f=1.4,p=3.6,m=1.9,h=3.2,g=.15,_=.25,v=.25,y=1.5,b=4.5,x=.42,S=.63,C=.21,w=4.4,T=.6,E=.25,D=2.2;function O(){return{steer:0,throttle:0,brake:0,drift:!1,nitro:!1,trick:!1,reset:!1}}function k(e,t){return e.steer=t.steer,e.throttle=t.throttle,e.brake=t.brake,e.drift=t.drift,e.nitro=t.nitro,e.trick=t.trick,e.reset=t.reset,e}function A(e){return e.steer=Math.round(Math.max(-1,Math.min(1,e.steer))*127)/127,e.throttle=+(e.throttle>.5),e.brake=+(e.brake>.5),e}var j=1,M=2,N=4,P=8,ee=16,F=32;function te(e,t,n){t[n]=Math.round(e.steer*127)+256&255,t[n+1]=(e.throttle>.5?j:0)|(e.brake>.5?M:0)|(e.drift?N:0)|(e.nitro?P:0)|(e.trick?ee:0)|(e.reset?F:0)}function ne(e,t,n){let r=e[t];n.steer=(r>127?r-256:r)/127;let i=e[t+1];return n.throttle=i&j?1:0,n.brake=i&M?1:0,n.drift=!!(i&N),n.nitro=!!(i&P),n.trick=!!(i&ee),n.reset=!!(i&F),n}var re=[{id:`rookie`,name:`Rookie`,price:0,tagline:`Forgiving all-rounder`,rating:{speed:5,accel:5,handling:6,nitro:5},mass:1},{id:`sprinter`,name:`Sprinter`,price:150,tagline:`Explosive off the line`,rating:{speed:5,accel:9,handling:5,nitro:4},mass:.9},{id:`drifter`,name:`Drifter`,price:350,tagline:`Lives sideways`,rating:{speed:6,accel:6,handling:9,nitro:5},mass:.95},{id:`bruiser`,name:`Bruiser`,price:700,tagline:`Shrugs off hits, huge tank`,rating:{speed:7,accel:4,handling:4,nitro:10},mass:1.5},{id:`phantom`,name:`Phantom`,price:1200,tagline:`Slippery top speed`,rating:{speed:9,accel:6,handling:6,nitro:6},mass:.95},{id:`apex`,name:`Apex`,price:2e3,tagline:`Peak pace, twitchy`,rating:{speed:10,accel:8,handling:5,nitro:6},mass:1}],ie=[{name:`Racing Red`,hex:0xe8303a},{name:`Volt Yellow`,hex:0xf5c518},{name:`Sky Blue`,hex:2985200},{name:`Mint`,hex:3068832},{name:`Ultraviolet`,hex:9129471},{name:`Sunset Orange`,hex:0xff7a1a},{name:`Pearl White`,hex:0xf0f2f5},{name:`Carbon`,hex:2764084}];function I(e){let t=re.find(t=>t.id===e);if(!t)throw Error(`Unknown car ${e}`);return t}function ae(e,t){return{topSpeed:37+e.speed*1.4,accel:7.5+e.accel*1.35,handling:.78+e.handling*.045,nitroSeconds:2.4+e.nitro*.36,mass:t}}var oe=.28;function se(e,t=!1){let n=I(e);if(!t)return ae(n.rating,n.mass);let r=e=>re.reduce((t,n)=>t+n.rating[e],0)/re.length,i=(e,t)=>t+(e-t)*oe,a=n.rating;return ae({speed:i(a.speed,r(`speed`)),accel:i(a.accel,r(`accel`)),handling:i(a.handling,r(`handling`)),nitro:i(a.nitro,r(`nitro`))},i(n.mass,1))}function ce(e,t){return e.topSpeed=t.topSpeed,e.accel=t.accel,e.handling=t.handling,e.nitroSeconds=t.nitroSeconds,e.mass=t.mass,e}var le={OPEN_EDGE:1,LOOP:2,GAP:4},ue=class{flexLengths;flexRises;step=4;x=0;y=0;z=0;yaw=0;dist=0;width=18;widthTarget=18;openEdge=!1;points=[];features=[];flexYaws=[];flexIndex=0;constructor(e=[],t=[]){this.flexLengths=e,this.flexRises=t,this.emit(0,0)}fx(){return Math.cos(this.yaw)}fz(){return Math.sin(this.yaw)}emit(e,t){let n=this.widthTarget-this.width,r=this.step*.12;this.width+=Math.max(-r,Math.min(r,n)),this.points.push({x:this.x,y:this.y,z:this.z,width:this.width,bank:e,flags:t|(this.openEdge?le.OPEN_EDGE:0),dist:this.dist})}setWidth(e){return this.widthTarget=e,this}open(e){return this.openEdge=e,this}straight(e,t=0){if(e<=0)return this;let n=Math.max(1,Math.ceil(e/this.step)),r=e/n;for(let e=0;e<n;e++)this.x+=this.fx()*r,this.z+=this.fz()*r,this.dist+=r,this.emit(0,t);return this}curve(e,n,r={}){let i=e*Math.PI/180,a=Math.abs(i)*n,o=Math.max(2,Math.ceil(a/this.step)),s=a/o,c=i/o,l=(r.bank??0)*Math.PI/180,u=this.y,d=r.rise??0;for(let n=1;n<=o;n++){let r=n/o;this.yaw+=c/2,this.x+=this.fx()*s,this.z+=this.fz()*s,this.yaw+=c/2,this.y=u+d*t(r),this.dist+=s;let i=Math.min(t(r/.3),t((1-r)/.3));this.emit(Math.sign(e)*l*i,0)}return this}climb(e,n){let r=Math.max(2,Math.ceil(e/this.step)),i=e/r,a=this.y;for(let e=1;e<=r;e++)this.x+=this.fx()*i,this.z+=this.fz()*i,this.y=a+n*t(e/r),this.dist+=i,this.emit(0,0);return this}loop(e,n=1){let r=(this.width+4)*n,i=Math.ceil(2*Math.PI*e/this.step),a=this.x,o=this.y,s=this.z,c=this.fx(),l=this.fz(),u=-l,d=c,f=this.dist,p=Math.hypot(2*Math.PI*e/i,r/i);for(let n=1;n<=i;n++){let f=n/i*Math.PI*2,m=r*t(n/i);this.x=a+c*e*Math.sin(f)+u*m,this.z=s+l*e*Math.sin(f)+d*m,this.y=o+e*(1-Math.cos(f)),this.dist+=p,this.emit(0,le.LOOP)}return this.y=o,this.features.push({type:`loop`,d0:f,d1:this.dist}),this}ramp(e,t=3.2){return this.straight(e),this.features.push({type:`jump`,dist:this.dist,length:Math.min(e,26),height:t}),this}gap(e){let t=this.dist;return this.straight(e,le.GAP),this.features.push({type:`gap`,d0:t,d1:this.dist}),this}chicane(e=0){return this.features.push({type:`chicane`,dist:this.dist+e}),this}tunnelFrom=-1;tunnelStart(){return this.tunnelFrom=this.dist,this}tunnelEnd(){return this.tunnelFrom>=0&&this.features.push({type:`tunnel`,d0:this.tunnelFrom,d1:this.dist}),this.tunnelFrom=-1,this}boost(e=0,t=7,n=0){return this.features.push({type:`boost`,dist:this.dist+n,d:e,w:t}),this}coins(e,t,n,r=n,i=13){return this.features.push({type:`coins`,d0:this.dist+e,d1:this.dist+e+t,lat0:n,lat1:r,spacing:i}),this}hazard(e,t){return this.features.push({type:`hazard`,dist:this.dist+e,d:t}),this}tutorial(e,t=0){return this.features.push({type:`tutorial`,dist:this.dist+t,key:e}),this}flex(){let e=this.flexIndex++;this.flexYaws[e]=this.yaw;let t=this.flexLengths[e]??0,n=this.flexRises[e]??0;return t>0&&(Math.abs(n)>.01?this.climb(t,n):this.straight(t)),this}};function de(e){let t=new ue;e(t);let n=t.yaw/(Math.PI*2);if(Math.abs(Math.abs(n)-1)>1e-6)throw Error(`Track layout must turn exactly 360 degrees, got ${(n*360).toFixed(2)}`);if(t.flexYaws.length!==2)throw Error(`Track layout needs exactly two flex() straights`);let[r,i]=t.flexYaws,a=t.x,o=t.z,s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i),d=s*u-c*l;if(Math.abs(d)<.2)throw Error(`flex() straights are too close to parallel`);let f=(-a*u+o*l)/d,p=(-s*o+c*a)/d;if(f<20||p<20)throw Error(`Track does not close with positive flex lengths (a=${f.toFixed(1)}, b=${p.toFixed(1)})`);let m=t.y,h=new ue([f,p],[-m*f/(f+p),-m*p/(f+p)]);e(h);let g=Math.hypot(h.x,h.y,h.z);if(g>.5)throw Error(`Track closure error ${g.toFixed(2)} m`);return h.points.pop(),h}var L={OPEN_EDGE:1,LOOP:2,GAP:4,RAMP:8,TUNNEL:16},fe=15,pe=0,me=1,he=2,ge=3,_e=4,ve=5,ye=6,be=7,R=8,xe=9,Se=10,Ce=11,z=12,we=13,Te=14;function B(){return{px:0,py:0,pz:0,tx:1,ty:0,tz:0,ux:0,uy:1,uz:0,rx:0,ry:0,rz:1,width:18,curvR:0,curvU:0,flags:0}}function V(e,t,r){let i=n(t,e.length)/e.spacing,a=Math.floor(i),o=i-a;a>=e.count&&(a-=e.count);let s=a+1;s>=e.count&&(s=0);let c=e.data,l=a*fe,u=s*fe,d=1-o;r.px=c[l+pe]*d+c[u+pe]*o,r.py=c[l+me]*d+c[u+me]*o,r.pz=c[l+he]*d+c[u+he]*o,r.tx=c[l+ge]*d+c[u+ge]*o,r.ty=c[l+_e]*d+c[u+_e]*o,r.tz=c[l+ve]*d+c[u+ve]*o,r.ux=c[l+ye]*d+c[u+ye]*o,r.uy=c[l+be]*d+c[u+be]*o,r.uz=c[l+R]*d+c[u+R]*o,r.rx=c[l+xe]*d+c[u+xe]*o,r.ry=c[l+Se]*d+c[u+Se]*o,r.rz=c[l+Ce]*d+c[u+Ce]*o,r.width=c[l+z]*d+c[u+z]*o,r.curvR=c[l+we]*d+c[u+we]*o,r.curvU=c[l+Te]*d+c[u+Te]*o,r.flags=e.flags[o<.5?a:s];let f=1/Math.sqrt(r.tx*r.tx+r.ty*r.ty+r.tz*r.tz);return r.tx*=f,r.ty*=f,r.tz*=f,f=1/Math.sqrt(r.ux*r.ux+r.uy*r.uy+r.uz*r.uz),r.ux*=f,r.uy*=f,r.uz*=f,f=1/Math.sqrt(r.rx*r.rx+r.ry*r.ry+r.rz*r.rz),r.rx*=f,r.ry*=f,r.rz*=f,r}function Ee(e,t,n=0){let i=e.jumps;for(let a=0;a<i.length;a++){let o=i[a],s=r(o.s-o.length,t,e.length);if(s>=0&&s<o.length){if(o.d0!==void 0&&(n<o.d0-.5||n>o.d1+.5))continue;let e=s/o.length;return o.height*e*e}}return 0}function De(e,t,n,i){let a=e.jumps;for(let o=0;o<a.length;o++){let s=a[o];if(s.d0===void 0)continue;let c=r(s.s-s.length,t,e.length);if(c<0||c>=s.length)continue;let l=c/s.length;if(s.height*l*l<i+.5)continue;let u=s.d0-1,d=s.d1+1;if(n>u&&n<d)return n-u<d-n?u:d}return NaN}function Oe(e,t){let n=e.gaps;for(let i=0;i<n.length;i++){let a=n[i],o=r(a.s0,t,e.length);if(o>=0&&o<=a.s1-a.s0)return!1}return!0}function ke(e,t,n,i=0){for(let a=0;a<t.length;a++){let o=t[a],s=r(o.s0-i,n,e.length);if(s>=0&&s<=o.s1-o.s0+i*2)return!0}return!1}function Ae(e,t,n,r,i){let a=i*i,o=a*i;return .5*(2*t+(-e+n)*i+(2*e-5*t+4*n-r)*a+(-e+3*t-3*n+r)*o)}var je=new Map;function Me(e){let t=je.get(e.id);if(t)return t;let n=de(e.layout),r={points:n.points,features:n.features,total:n.dist};return je.set(e.id,r),r}function Ne(t,a={}){let o=!!a.reversed,s=Me(t),c=s.total,l=e=>o?c-e:e,u;if(!o)u=s.points;else{u=[s.points[0]];for(let e=s.points.length-1;e>=1;e--)u.push(s.points[e]);u=u.map(e=>({...e,bank:-e.bank,dist:e.dist===0?0:c-e.dist}))}let d=u.length,f=e=>u[(e%d+d)%d],p=d*8,m=new Float64Array(p+1),h=new Float64Array(p+1),g=new Float64Array(p+1),_=new Float64Array(p+1),v=new Float64Array(p+1),y=new Float64Array(d+1),b=0;for(let e=0;e<d;e++){let t=f(e-1),n=f(e),r=f(e+1),i=f(e+2);for(let a=0;a<8;a++){let o=a/8;m[b]=Ae(t.x,n.x,r.x,i.x,o),h[b]=Ae(t.y,n.y,r.y,i.y,o),g[b]=Ae(t.z,n.z,r.z,i.z,o),_[b]=e+o,b++}}m[p]=m[0],h[p]=h[0],g[p]=g[0],_[p]=d,v[0]=0;for(let e=1;e<=p;e++)v[e]=v[e-1]+Math.hypot(m[e]-m[e-1],h[e]-h[e-1],g[e]-g[e-1]),e%8==0&&(y[e/8]=v[e]);let x=v[p],S=Math.round(x),C=x/S,w=new Float64Array(S*fe),T=new Uint8Array(S),E=new Float64Array(S),D=0;for(let e=0;e<S;e++){let t=e*C;for(;D<p-1&&v[D+1]<t;)D++;let n=v[D+1]-v[D],r=n>0?(t-v[D])/n:0,i=e*fe;w[i+pe]=m[D]+(m[D+1]-m[D])*r,w[i+me]=h[D]+(h[D+1]-h[D])*r,w[i+he]=g[D]+(g[D+1]-g[D])*r;let a=_[D]+(_[D+1]-_[D])*r,o=Math.floor(a),s=a-o,c=f(o),l=f(o+1);w[i+z]=c.width+(l.width-c.width)*s,E[e]=c.bank+(l.bank-c.bank)*s,T[e]=(s<.5?c:l).flags&le.OPEN_EDGE?L.OPEN_EDGE:0}let O=e=>{let t=(e%c+c)%c,n=0,r=d;for(;r-n>1;){let e=n+r>>1;f(e).dist<=t?n=e:r=e}let i=f(n).dist,a=r>=d?c:f(r).dist,o=a>i?(t-i)/(a-i):0;return y[n]+(y[r]-y[n])*o},k=[],A=[],j=[],M=[],N=[],P=[],ee=[],F=[],te=[],ne=o?-1:1,re=(e,t)=>{let n=O(l(e)),r=O(l(t));return o&&([n,r]=[r,n]),r<n&&(r+=x),{s0:n,s1:r}};for(let e of s.features)switch(e.type){case`jump`:k.push({s:O(l(e.dist)),length:e.length,height:e.height});break;case`gap`:A.push(re(e.d0,e.d1));break;case`loop`:j.push(re(e.d0,e.d1));break;case`tunnel`:M.push(re(e.d0,e.d1));break;case`boost`:N.push({s:O(l(e.dist)),d:e.d*ne,w:e.w});break;case`coins`:{let t=re(e.d0,e.d1),r=Math.max(2,Math.round((t.s1-t.s0)/e.spacing)+1);for(let i=0;i<r;i++){let a=i/(r-1),s=o?e.lat1+(e.lat0-e.lat1)*a:e.lat0+(e.lat1-e.lat0)*a;P.push({s:n(t.s0+(t.s1-t.s0)*a,x),d:s*ne,y:.9})}break}case`hazard`:ee.push({s:O(l(e.dist)),d:e.d*ne});break;case`chicane`:F.push(O(l(o?e.dist+Pe.stagger:e.dist)));break;case`tutorial`:o||te.push({s:O(l(e.dist)),key:e.key})}for(let e of A)k.push({s:e.s0,length:26,height:3.6});for(let e of j)N.push({s:n(e.s0-55,x),d:0,w:16});for(let e of k){let t=76*e.height/e.length,r=(t+Math.sqrt(t*t+48*e.height))/24;for(let i=1;i<=5;i++){let a=i/6*r;P.push({s:n(e.s+38*a,x),d:0,y:e.height+t*a-12*a*a+.9})}}k.sort((e,t)=>e.s-t.s),N.sort((e,t)=>e.s-t.s),P.sort((e,t)=>e.s-t.s);for(let e=0;e<S;e++){let t=e*C,n=T[e];for(let e of A)r(e.s0,t,x)>=0&&r(e.s0,t,x)<=e.s1-e.s0&&(n|=L.GAP);for(let e of j){let i=r(e.s0,t,x);i>=-4&&i<=e.s1-e.s0+4&&(n|=L.LOOP)}for(let e of k){let i=r(e.s-e.length,t,x);i>=0&&i<=e.length&&(n|=L.RAMP)}for(let e of M){let i=r(e.s0,t,x);i>=-2&&i<=e.s1-e.s0+2&&(n|=L.TUNNEL)}T[e]=n}let ie=new i((a.seed??1)^0x5bd1e995),I=e(a.hazardDensity??0,0,1),ae=[];for(let e of ee)ie.chance(I)&&(e.s<80||e.s>x-30||ae.push(e));ae.sort((e,t)=>e.s-t.s),Be(w,T,E,S,C);let oe=[],se={id:t.id,name:t.name,theme:t.theme,reversed:o,length:x,spacing:C,count:S,data:w,flags:T,jumps:k,gaps:A,loops:j,tunnels:M,solidWalls:!!t.solidWalls,boosts:N,coins:P,bottles:[],boxes:[],roadblocks:[],hazards:ae,checkpoints:oe,tutorial:te};ze(se,ee,I>0,F);for(let e=0;e<S;e++)for(let t of k){if(t.d0===void 0)continue;let n=r(t.s-t.length,e*C,x);n>=0&&n<=t.length&&(T[e]|=L.RAMP)}for(let e=1;e<8;e++){let t=e*x/8;for(let e=0;e<40&&(T[Math.floor(t/C)%S]&(L.GAP|L.LOOP|L.RAMP|L.OPEN_EDGE)||!Oe(se,t));e++)t+=10;oe.push(t)}return se}var Pe={block:3,depth:.8,height:1,gap:3.2,stagger:40},Fe={length:16,height:1.8,width:4.4},Ie=38;function Le(e,t,n){let r=76*e/t;return{ds:Ie*n,y:e+r*n-12*n*n}}function Re(e,t){let n=76*e/t;return(n+Math.sqrt(n*n+48*e))/24}function ze(e,t,i,a=[]){let s=e.length,c=B(),l=e.bottles,u=[],d=(n,i,a,o=0)=>{if(n<140||i>s-140)return!0;for(let t=n;t<=i;t+=2)if(V(e,t,c),c.flags&(L.GAP|L.LOOP|L.RAMP|L.TUNNEL)||Math.abs(c.curvR)>a||!Oe(e,t))return!0;for(let t of e.gaps)if(r(t.s1+80,n,s)<0&&r(t.s0-40,i,s)>0)return!0;for(let t of e.jumps)if(t.d0===void 0&&r(t.s+70,n,s)<0&&r(t.s-t.length-20,i,s)>0)return!0;for(let e of t)if(e.s>n-15-o&&e.s<i+15)return!0;for(let t of e.boosts)if(t.s>n-20&&t.s<i+20)return!0;for(let e of u)if(e.s1>n-40&&e.s0<i+40)return!0;return!1},f=Fe,p=Ie*Re(f.height,f.length),m=1;for(let t=0;t<2;t++)for(let n=Math.max(160,t*s/2);n<(t+1)*s/2;n+=5){if(d(n,n+f.length+p+30,.0035,120))continue;let t=n+f.length;V(e,t,c);let r=c.width/2,i={s:t,length:f.length,height:f.height,d0:m>0?r-f.width:-r,d1:m>0?r:-r+f.width};e.jumps.push(i),u.push({s0:n,s1:n+f.length+p+30});let a=(i.d0+i.d1)/2,o=Re(f.height,f.length);for(let e=1;e<=4;e++){let n=Le(f.height,f.length,e/5*o);l.push({s:t+n.ds,d:a,y:n.y+.9})}m=-m;break}if(e.jumps.sort((e,t)=>e.s-t.s),i){let t=1;for(let r of a){for(let[i,a]of[[0,t],[1,-t]]){let t=n(r+i*Pe.stagger,s),o=V(e,t,c).width/2;e.roadblocks.push(a>0?{s:t,d0:Pe.gap/2,d1:o}:{s:t,d0:-o,d1:-Pe.gap/2})}u.push({s0:r-60,s1:r+Pe.stagger+40}),t=-t}for(let n of[.3,.68])for(let r=n*s;r<n*s+900;r+=5)if(!d(r-60,r+Pe.stagger+40,.005,40)){for(let[n,i]of[[0,t],[1,-t]]){let t=r+n*Pe.stagger,a=V(e,t,c).width/2;e.roadblocks.push(i>0?{s:t,d0:Pe.gap/2,d1:a}:{s:t,d0:-a,d1:-Pe.gap/2})}u.push({s0:r-60,s1:r+Pe.stagger+40}),t=-t;break}}let h=[],g=new Float64Array(Math.floor(s/2));for(let t=0;t<g.length;t++)g[t]=V(e,t*2,c).curvR;for(let e=0;e<g.length;e++){let t=Math.abs(g[e]);if(t<.006)continue;let n=!0;for(let r=-15;r<=15&&n;r++){let i=Math.abs(g[(e+r+g.length)%g.length]);(i>t||i===t&&r<0)&&(n=!1)}n&&h.push({s:e*2,k:t})}h.sort((e,t)=>t.k-e.k);let _=[];for(let t of h){if(_.length>=3)break;if(_.some(e=>Math.abs(r(e,t.s,s))<200)||d(t.s-12,t.s+12,1/0))continue;_.push(t.s);let i=Math.sign(V(e,t.s,c).curvR);for(let r of[-8,0,8])V(e,t.s+r,c),l.push({s:n(t.s+r,s),d:i*(c.width/2-o-.15),y:.9})}for(let t of e.gaps)for(let r of[9,3]){let i=n(t.s0-r,s);V(e,i,c);let a=c.width/2-o-.15,u=Ee(e,i)+.9;l.push({s:i,d:a,y:u},{s:i,d:-a,y:u})}l.sort((e,t)=>e.s-t.s);for(let t of[.28,.55,.8])for(let n=t*s;n<t*s+700;n+=5)if(!d(n,n+40,.009)&&!l.some(e=>Math.abs(r(e.s,n+20,s))<25)){V(e,n+20,c);for(let t of[-1.5,-.5,.5,1.5])e.boxes.push({s:n+20,d:t*c.width/4,y:1});u.push({s0:n,s1:n+40});break}}function Be(e,t,n,r,i){let a=e=>(e%r+r)%r*fe;for(let t=0;t<r;t++){let n=a(t-1),r=a(t+1),i=a(t),o=e[r+pe]-e[n+pe],s=e[r+me]-e[n+me],c=e[r+he]-e[n+he],l=Math.hypot(o,s,c)||1;o/=l,s/=l,c/=l,e[i+ge]=o,e[i+_e]=s,e[i+ve]=c}let o,s,c;{let t=e[ge],n=e[_e],r=e[ve],i=n;o=-t*i,s=1-n*i,c=-r*i;let a=Math.hypot(o,s,c)||1;o/=a,s/=a,c/=a}let l=e[ge],u=e[_e],d=e[ve],f=!1,p=0,m=0,h=1;for(let a=0;a<r;a++){let r=a*fe,g=e[r+ge],_=e[r+_e],v=e[r+ve],y=u*v-d*_,b=d*g-l*v,x=l*_-u*g,S=Math.hypot(y,b,x);if(S>1e-10){y/=S,b/=S,x/=S;let e=Math.atan2(S,l*g+u*_+d*v),t=Math.cos(e),n=Math.sin(e),r=(y*o+b*s+x*c)*(1-t),i=b*c-x*s,a=x*o-y*c,f=y*s-b*o;o=o*t+i*n+y*r,s=s*t+a*n+b*r,c=c*t+f*n+x*r}let C=(t[a]&L.LOOP)!==0;if(C){if(!f){p=_*c-v*s,m=0,h=g*s-_*o;let e=Math.hypot(p,h)||1;p/=e,h/=e}o=m*v-h*_,s=h*g-p*v,c=p*_-m*g}if(f=C,!C&&Math.abs(_)<.95){let e=-g*_,t=1-_*_,n=-v*_,r=Math.hypot(e,t,n)||1;e/=r,t/=r,n/=r;let a=.06*i;o+=(e-o)*a,s+=(t-s)*a,c+=(n-c)*a}let w=o*g+s*_+c*v;o-=g*w,s-=_*w,c-=v*w;let T=Math.hypot(o,s,c)||1;o/=T,s/=T,c/=T;let E=_*c-v*s,D=v*o-g*c,O=g*s-_*o,k=n[a],A=Math.cos(k),j=Math.sin(k),M=o*A+E*j,N=s*A+D*j,P=c*A+O*j,ee=E*A-o*j,F=D*A-s*j,te=O*A-c*j;e[r+ye]=M,e[r+be]=N,e[r+R]=P,e[r+xe]=ee,e[r+Se]=F,e[r+Ce]=te,l=g,u=_,d=v}let g=new Float64Array(r),_=new Float64Array(r);for(let t=0;t<r;t++){let n=a(t-1),r=a(t+1),o=t*fe,s=(e[r+ge]-e[n+ge])/(2*i),c=(e[r+_e]-e[n+_e])/(2*i),l=(e[r+ve]-e[n+ve])/(2*i);g[t]=s*e[o+xe]+c*e[o+Se]+l*e[o+Ce],_[t]=s*e[o+ye]+c*e[o+be]+l*e[o+R]}for(let t=0;t<r;t++){let n=0,i=0;for(let e=-3;e<=3;e++){let a=((t+e)%r+r)%r;n+=g[a],i+=_[a]}e[t*fe+we]=n/7,e[t*fe+Te]=i/7}}var Ve={WALL:1,LAND_GOOD:2,LAND_BAD:4,TAKEOFF:8,BOOST_PAD:16,TRICK_DONE:32,HAZARD:64,FELL:128,DRIFT_BOOST:256,LOOP_ASSIST:512,TRICK_START:1024,BUMP:2048,SLINGSHOT:4096},He={NONE:0,SPIN:1,ROLL:2};function Ue(){return{s:0,d:0,v:0,vd:0,y:0,vy:0,yawOffset:0,nitro:0,nitroActive:!1,drifting:!1,driftDir:0,driftTime:0,airborne:!1,airTime:0,falling:!1,fallTime:0,boostTime:0,slowTime:0,hazardCooldown:0,trick:0,trickDir:1,trickT:0,pendingTricks:0,tricksLanded:0,trickHeld:!1,resetHeld:!1,lastPad:-1,slip:0,fallS:0,blink:0,steerVis:0,latAcc:0,draftTarget:0,draftSpeed:0,draftGap:0,draftD:0,draft:0,draftPeak:0,slingshot:0,towPower:1,events:0,eventStrength:0}}function We(e,t){return Object.assign(e,t)}function Ge(e,t,n,r=0){e.s=t,e.d=n,e.v=r,e.vd=0,e.y=0,e.vy=0,e.yawOffset=0,e.drifting=!1,e.driftTime=0,e.airborne=!1,e.airTime=0,e.falling=!1,e.fallTime=0,e.trick=0,e.trickT=0,e.pendingTricks=0,e.slowTime=0,e.lastPad=-1,e.nitroActive=!1,e.slip=0}function Ke(e,t){return t.handling*Math.min(2.4,e/(20+e*.55))}function qe(e,t){e.falling=!0,e.airborne=!0,e.drifting=!1,e.fallS=e.s,e.fallTime=0,e.vy=Math.max(Math.min(e.vy,0),t),e.events|=Ve.FELL}var Je=B();function Ye(e){return Math.sqrt(24/Math.max(e,.01))*d}function Xe(e){e.drifting&&=(e.nitro=Math.min(100,e.nitro+15*Math.min(e.driftTime,5)),!1)}function Ze(t,i,a,d,f){t.events=0,t.eventStrength=0;let p=a.length,m=t.s;V(a,t.s,Je),t.boostTime>0&&(t.boostTime=Math.max(0,t.boostTime-f)),t.slowTime>0&&(t.slowTime=Math.max(0,t.slowTime-f)),t.hazardCooldown>0&&(t.hazardCooldown-=f),t.blink>0&&(t.blink=Math.max(0,t.blink-f)),t.steerVis+=(i.steer-t.steerVis)*Math.min(1,10*f);let x=t.falling||t.airborne?0:t.draftTarget;x>0&&(t.towPower=e(1-(d.topSpeed-t.draftSpeed)/3,_,1)),t.draft=x>=t.draft?Math.min(x,t.draft+f/1):Math.max(x,t.draft-f/.2),x>=.05?t.draftPeak=Math.max(t.draftPeak,t.draft):(t.draftPeak>.5&&!t.falling&&(t.slingshot=y,t.events|=Ve.SLINGSHOT),t.draftPeak=0),t.slingshot>0&&(t.slingshot=t.falling?0:Math.max(0,t.slingshot-f));let S=Math.max(t.draft*h,t.slingshot/y*b)*t.towPower;t.draft>0&&(t.nitro+=v*100/d.nitroSeconds*t.draft*t.towPower*f);let C=t.draft>0?Math.max(0,Math.min(t.draftSpeed,d.topSpeed*(1+g))-d.topSpeed)*t.draft:0,w=d.topSpeed+C+S,T=d.accel+S/h*6;if(t.slowTime>0&&(w*=.72),t.boostTime>0&&(w+=11,T+=20),t.nitroActive=i.nitro&&t.nitro>.5&&!t.falling,t.nitroActive&&(w+=13,T+=14,t.nitro=Math.max(0,t.nitro-100/d.nitroSeconds*f)),t.airborne)t.v-=t.v*.01*f;else{let n=i.throttle;if((t.nitroActive||t.boostTime>0)&&(n=Math.max(n,1)),n>0&&t.v<w){let r=Math.max(0,t.v)/w,i=t.drifting&&!t.nitroActive&&t.boostTime<=0?e((t.driftTime-1)/2,0,1)*.3:1;t.v+=T*n*i*(1-r*r)*f,t.v>w&&(t.v=w)}if(i.brake>0)t.v>.5?t.v-=32*i.brake*f:t.v=Math.max(-9,t.v-8*i.brake*f);else if(n<=0){let e=(c+Math.abs(t.v)*.035)*f;t.v=Math.abs(t.v)<=e?0:t.v-Math.sign(t.v)*e}t.v>w&&(t.v-=(t.v-w)*Math.min(1,1.2*f))}let E=Math.abs(t.v),D=(Je.flags&L.LOOP)!==0,O=e(1-Je.curvR*t.d,.6,1.4),k=0;if(!t.falling){let n=i.steer,r=Ke(E,d);t.airborne?r*=.35:t.drifting&&(n=e(i.steer+t.driftDir*.35,-1.3,1.3),r*=1.3),k=n*r*(t.v<0?-1:1);let a=Je.curvR*t.v/O;t.yawOffset+=(k-a)*f,t.yawOffset=e(t.yawOffset,-1.3,1.3)}D&&!t.airborne&&(t.yawOffset*=1-Math.min(1,6*f)),t.latAcc=t.v*k;let A=t.d;(!D||t.airborne)&&(t.d+=t.v*Math.sin(t.yawOffset)*f),t.vd=(t.d-A)/f;let j=t.drifting?t.driftDir*.42+i.steer*.1:0;t.slip+=(j-t.slip)*Math.min(1,7*f),O=e(1-Je.curvR*t.d,.6,1.4),t.s=n(t.s+t.v*Math.cos(t.yawOffset)/O*f,p),V(a,t.s,Je);let M=Je.width/2-o;if(!t.falling&&Math.abs(t.d)>M){let e=Math.sign(t.d),n=e*Math.sin(t.yawOffset),r=!a.solidWalls&&!t.airborne&&n>.3&&t.v>24;if(Je.flags&L.OPEN_EDGE&&!t.airborne||r)qe(t,r?3.5:0);else if(!t.airborne||t.y<1.5){let r=t.v*Math.max(0,n);t.d=e*M;let i=Math.min(.35,Math.max(0,n)*1.1)/d.mass;t.v*=1-i-.2*f,n>0&&(t.yawOffset=-t.yawOffset*.3),t.events|=Ve.WALL,t.eventStrength=Math.max(t.eventStrength,r),t.drifting&&r>5&&Xe(t)}}if(!t.falling){let e=De(a,t.s,t.d,t.y);if(!Number.isNaN(e)){let n=-(Math.sign(e-t.d)||-1)*Math.sin(t.yawOffset),r=t.v*Math.max(0,n);t.d=e,t.vd=0,t.v*=1-Math.min(.35,Math.max(0,n)*1.1)/d.mass,n>0&&(t.yawOffset=-t.yawOffset*.3),t.events|=Ve.WALL,t.eventStrength=Math.max(t.eventStrength,r),t.drifting&&r>5&&Xe(t)}}let N=(Je.flags&L.LOOP)!==0;if(N&&!t.airborne){let e=Ye(Je.curvU);t.v<e&&(t.v=e,t.events|=Ve.LOOP_ASSIST)}let P=t.falling||!Oe(a,t.s)?-1/0:Ee(a,t.s,t.d),ee=-24*Je.uy-t.v*t.v*Je.curvU;t.airborne||(P===-1/0?(t.airborne=!0,t.events|=Ve.TAKEOFF):P<t.y-.35?(t.airborne=!0,t.events|=Ve.TAKEOFF,t.eventStrength=Math.max(t.eventStrength,t.vy)):!N&&ee>6&&t.v>25?(t.airborne=!0,t.vy=.5,t.events|=Ve.TAKEOFF):(t.vy=(P-t.y)/f,t.y=P,t.vy<0&&(t.vy=0)),t.airborne&&(t.airTime=0,t.pendingTricks=0,Xe(t))),t.airborne&&(t.vy+=ee*f,t.y+=t.vy*f,t.airTime+=f,t.falling||(t.nitro+=12*f),!t.falling&&P===-1/0&&t.y<-2.5&&qe(t,0),t.falling?t.fallTime+=f:t.y<=P&&Qe(t,P)),t.airborne||(!t.drifting&&i.drift&&Math.abs(i.steer)>.3&&t.v>18&&(t.drifting=!0,t.driftDir=Math.sign(i.steer),t.driftTime=0),t.drifting&&(t.driftTime+=f,(!i.drift||t.v<12)&&(Xe(t),t.driftTime>.8&&(t.nitro+=(.3+Math.min(t.driftTime,3)*.2)*100/d.nitroSeconds,t.events|=Ve.DRIFT_BOOST))));let F=i.trick&&!t.trickHeld;if(t.trickHeld=i.trick,t.airborne&&!t.falling&&F&&t.trick===He.NONE&&(t.trick=Math.abs(i.steer)>.3?He.ROLL:He.SPIN,t.trickDir=i.steer<-.3?-1:1,t.trickT=0,t.events|=Ve.TRICK_START),t.trick!==He.NONE&&(t.trickT+=f/u,t.trickT>=1&&(t.trick=He.NONE,t.trickT=0,t.pendingTricks++)),!t.airborne){let e=a.boosts;for(let n=0;n<e.length;n++){let i=e[n],a=r(i.s,t.s,p);a>-1&&a<6&&Math.abs(t.d-i.d)<i.w/2+.8&&t.lastPad!==n&&(t.lastPad=n,t.boostTime=Math.max(t.boostTime,l),t.nitro+=8,t.events|=Ve.BOOST_PAD)}t.lastPad>=0&&Math.abs(r(e[t.lastPad].s,t.s,p))>30&&(t.lastPad=-1)}if(t.hazardCooldown<=0&&t.y<1.4&&!t.falling){let e=a.hazards;for(let n=0;n<e.length;n++){let i=e[n];if(Math.abs(r(i.s,t.s,p))<1.8&&Math.abs(t.d-i.d)<1.6){t.v*=1-.38/d.mass,t.yawOffset+=(t.d>=i.d?1:-1)*.22,t.hazardCooldown=.6,t.slowTime=Math.max(t.slowTime,.3),t.events|=Ve.HAZARD,Xe(t);break}}}if(!t.falling&&t.y<Pe.height+.1){let e=a.roadblocks,i=Pe.depth/2+s/2;for(let a=0;a<e.length;a++){let s=e[a],c=r(s.s,t.s,p);if(Math.abs(c)>=i||t.d+1.05*.9<=s.d0||t.d-1.05*.9>=s.d1)continue;let l=s.d0>0?-1:1;if(r(s.s,m,p)<=-i+.05){let e=Math.abs(t.v*Math.cos(t.yawOffset));t.s=n(s.s-i,p),e>8?(t.v*=.18*Math.min(1.4,d.mass),t.yawOffset=l*Math.max(.3,Math.abs(t.yawOffset)*.5),t.slowTime=Math.max(t.slowTime,.6),t.eventStrength=Math.max(t.eventStrength,e)):(l*t.yawOffset<.3&&(t.yawOffset=l*.3),t.v=Math.min(t.v,8),t.vd=t.v*Math.sin(t.yawOffset),t.d+=t.vd*f)}else{let e=-l*Math.sin(t.yawOffset);t.eventStrength=Math.max(t.eventStrength,t.v*Math.max(0,e)),t.d=l<0?s.d0-o*.9:s.d1+o*.9,t.v*=1-Math.min(.35,Math.max(0,e)*1.1)/d.mass,e>0&&(t.yawOffset=-t.yawOffset*.3)}t.eventStrength>2&&(t.events|=Ve.WALL),Xe(t);break}}return t.nitro>100&&(t.nitro=100),t}function Qe(e,t){let n=e.trick!==He.NONE,r=Math.abs(e.yawOffset)<.35;e.eventStrength=Math.max(e.eventStrength,-e.vy),!n&&r?(e.airTime>.45&&(e.boostTime=Math.max(e.boostTime,.6)),e.events|=Ve.LAND_GOOD,e.pendingTricks>0&&(e.tricksLanded+=e.pendingTricks,e.nitro+=25*e.pendingTricks,e.events|=Ve.TRICK_DONE)):(e.slowTime=Math.max(e.slowTime,.9),e.v*=.82,e.events|=Ve.LAND_BAD),e.y=t,e.vy=0,e.airborne=!1,e.airTime=0,e.trick=He.NONE,e.trickT=0,e.pendingTricks=0}var $e=class{track;unwrapped=0;lap=0;nextCheckpoint=0;respawnS=0;respawnUnwrapped=0;lastS=0;crossed=0;constructor(e){this.track=e}init(e){this.lastS=e,this.unwrapped=r(0,e,this.track.length),this.lap=0,this.nextCheckpoint=0,this.respawnS=e,this.respawnUnwrapped=this.unwrapped}snapshot(){return{lastS:this.lastS,unwrapped:this.unwrapped,lap:this.lap,nextCheckpoint:this.nextCheckpoint,respawnS:this.respawnS,respawnUnwrapped:this.respawnUnwrapped}}restore(e){this.lastS=e.lastS,this.unwrapped=e.unwrapped,this.lap=e.lap,this.nextCheckpoint=e.nextCheckpoint,this.respawnS=e.respawnS,this.respawnUnwrapped=e.respawnUnwrapped}update(e){let t=this.track.length;this.crossed=0,this.unwrapped+=r(this.lastS,e,t),this.lastS=e;let n=this.track.checkpoints,i=this.lap*t;for(;this.nextCheckpoint<n.length&&this.unwrapped>=i+n[this.nextCheckpoint];)this.respawnS=n[this.nextCheckpoint],this.respawnUnwrapped=i+this.respawnS,this.nextCheckpoint++,this.crossed=2;this.nextCheckpoint>=n.length&&this.unwrapped>=i+t&&(this.lap++,this.nextCheckpoint=0,this.respawnS=0,this.respawnUnwrapped=this.lap*t,this.crossed=1)}resetCar(e,t){let n=e.nitro;this.unwrapped+=r(e.s,t,this.track.length),Ge(e,t,0,0),e.nitro=n,e.blink=f,e.boostTime=0,e.draft=e.draftPeak=e.slingshot=0,this.lastS=t}};function et(e,t){let i=e.length;for(let a of e.gaps){let e=r(a.s0,t,i);if(e>-40&&e<a.s1-a.s0+15)return n(a.s0-110,i)}for(let a of e.loops){let e=r(a.s0,t,i);if(e>-10&&e<a.s1-a.s0+10)return n(a.s0-90,i)}for(let a of e.roadblocks){let e=r(a.s,t,i);if(e>-10&&e<8)return n(a.s-30,i)}for(let a of e.jumps){let e=r(a.s-a.length,t,i);if(e>-5&&e<a.length+40)return n(a.s-a.length-15,i)}return t}var tt={NONE:0,RESET:1};function nt(e,t,n,r,i,a){let o=tt.NONE,s=n.reset&&!e.resetHeld;return e.resetHeld=n.reset,s?(t.resetCar(e,t.respawnS),o=tt.RESET):e.falling&&e.fallTime>1.3&&(t.resetCar(e,et(r,e.fallS)),o=tt.RESET),Ze(e,n,r,i,a),t.update(e.s),o}var rt=B(),it=class{skill;laneBias;rng;wobble=0;wobbleTime=0;nitroHold=!1;trickArmed=!1;driftHold=0;passTime=0;passD=0;rampChoice=-1;rampTake=!1;constructor(e,t,n=0){this.skill=e,this.laneBias=n,this.rng=new i(t)}update(t,n,i,a,s){let c=n.length,l=Math.max(t.v,5),u=this.skill,d=12+l*.9,f=0;for(let e=1;e<=4;e++)V(n,t.s+d*e/4,rt),f+=rt.curvR;f/=4;let p=!0;for(let e=1;e<=6;e++)V(n,t.s+e*22,rt),(Math.abs(rt.curvR)>.0045||rt.flags&(L.LOOP|L.GAP))&&(p=!1);V(n,t.s,rt);let m=rt.width/2-o-.6,h=e(f*70,-1,1)*m*(.45+.4*u)+this.laneBias*2.5;if(rt.flags&L.OPEN_EDGE&&(h*=.4),this.wobbleTime-=a,this.wobbleTime<=0&&(this.wobble=this.rng.chance((1-u)*.35)?this.rng.range(-1,1)*m*.8:0,this.wobbleTime=this.rng.range(1.2,3.2)),h+=this.wobble,this.passTime>0&&(this.passTime-=a),t.draftTarget>0&&this.passTime<=0&&t.draftGap<5+7*u){let e=t.draftD>0||t.draftD===0&&this.laneBias<0?-1:1;this.passD=t.draftD+e*3.2,this.passTime=2.2}this.passTime>0&&(h=this.passD);let g=n.jumps;for(let e=0;e<g.length;e++){let n=g[e];if(n.d0===void 0)continue;let i=r(t.s,n.s-n.length,c),a=i<=0&&i>-n.length;if(!a&&!(i>0&&i<30+l*1.5))continue;this.rampChoice!==e&&(this.rampChoice=e,this.rampTake=this.rng.chance(.1+.5*u));let o=(n.d0+n.d1)/2;h=t.y>.2&&t.d>n.d0-.5&&t.d<n.d1+.5||this.rampTake&&!a?o:o>0?Math.min(h,n.d0-1.8):Math.max(h,n.d1+1.8)}let _=n.hazards;for(let e=0;e<_.length;e++){let n=_[e],i=r(t.s,n.s,c);i>0&&i<25+l*.6&&Math.abs(n.d-h)<2.8&&(this.rng.chance(.15+.85*u)||i>20)&&(h=n.d+(n.d>0||n.d===0&&this.laneBias<0?-3.6:3.6))}let v=1/0,y=-1,b=n.roadblocks;for(let e=0;e<b.length;e++){let n=r(t.s,b[e].s,c);n>-3&&n<25+l*1.1&&n<v&&(v=n,y=e)}if(y>=0){let e=b[y],t=o+.55;h=e.d0>0?Math.min(h,e.d0-t):Math.max(h,e.d1+t)}h=e(h,-m,m);let x=Ke(Math.abs(t.v),i)*(t.drifting?1.3:1),S=Math.max(.6,Math.min(1.4,1-rt.curvR*t.d)),C=(rt.curvR*t.v/S+(e((h-t.d)*.05,-.22,.22)-t.yawOffset)*(2+u*1.5))/Math.max(x,.05);t.drifting&&(C-=t.driftDir*.35),s.steer=e(C,-1,1),s.throttle=1,s.brake=0,s.reset=!1,!this.nitroHold&&p&&t.nitro>45&&!t.airborne&&this.rng.chance(u*.06)&&(this.nitroHold=!0),this.nitroHold&&(!p||t.nitro<2)&&(this.nitroHold=!1),s.nitro=this.nitroHold,this.driftHold>0&&(this.driftHold-=a);let w=Math.abs(f)>.0085&&t.v>28;return u>.35&&w&&!t.drifting&&this.rng.chance(u*.05)&&(this.driftHold=1.2+u),t.drifting&&(Math.sign(f)!==t.driftDir||Math.abs(f)<.004)&&(this.driftHold=0),s.drift=this.driftHold>0&&(t.drifting||w),s.drift&&!t.drifting&&Math.abs(s.steer)<.35&&(s.steer=(Math.sign(f)||1)*.4),t.airborne&&!t.falling&&t.airTime<.05&&t.vy>6&&(this.trickArmed=this.rng.chance(u*.7)),s.trick=this.trickArmed&&t.airborne&&t.airTime>.08&&t.trick===0&&t.pendingTricks===0,t.airborne||(this.trickArmed=!1),s}},at=[{id:`skyline`,name:`Skyline Run`,theme:`skyline`,defaultTime:`day`,layout:e=>{e.tutorial(`throttle`,5),e.coins(60,90,0),e.straight(150),e.flex(),e.tutorial(`steer`,-10),e.coins(20,110,4),e.curve(55,170,{bank:6}),e.hazard(40,-4).hazard(80,4),e.coins(30,80,-5,5,15),e.straight(140),e.curve(-35,150,{bank:4}),e.tutorial(`jump`,5),e.straight(40),e.ramp(50,3.2),e.tutorial(`trick`,0),e.straight(120),e.tutorial(`drift`,0),e.coins(30,90,5),e.curve(85,120,{bank:8}),e.tutorial(`nitro`,10),e.coins(40,70,-3),e.climb(200,24),e.curve(75,180,{bank:6}),e.hazard(30,0).hazard(70,-5).hazard(110,5),e.coins(20,120,-6,6,15),e.straight(140),e.curve(-45,130,{bank:6}),e.straight(80),e.coins(10,100,3),e.curve(70,150,{bank:8}),e.straight(60),e.ramp(60,3.8),e.straight(140),e.climb(180,-24),e.hazard(40,4).hazard(90,-3),e.coins(20,140,0),e.curve(60,210,{bank:5}),e.flex(),e.coins(20,120,-4,4,15),e.curve(95,170,{bank:7}),e.straight(110)}},{id:`neon`,name:`Neon Circuit`,theme:`neon`,defaultTime:`night`,layout:e=>{e.boost(-5,6,90),e.coins(40,120,5),e.straight(170),e.curve(120,105,{bank:20}),e.hazard(30,4).hazard(60,-4),e.coins(20,100,-5,5,15),e.straight(130),e.curve(-40,140,{bank:10}),e.straight(210),e.loop(24,1),e.coins(10,100,0),e.straight(140),e.curve(-80,115,{bank:20}),e.boost(5,6,40),e.straight(60),e.flex(),e.curve(180,100,{bank:22}),e.hazard(40,5).hazard(80,-5).hazard(120,0),e.coins(30,150,-5,5,15),e.straight(150),e.ramp(50,3.4),e.straight(130),e.curve(30,140,{bank:8}),e.curve(-30,140,{bank:8}),e.boost(0,8,60),e.coins(20,140,-4),e.straight(160),e.curve(90,120,{bank:18}),e.flex(),e.hazard(30,-5).hazard(70,5),e.coins(20,100,4,-4,15),e.curve(90,130,{bank:18}),e.straight(120)}},{id:`sunset`,name:`Sunset Ridge`,theme:`sunset`,defaultTime:`dusk`,layout:e=>{e.coins(50,90,0),e.straight(140),e.hazard(40,-4).hazard(80,4),e.climb(170,42),e.coins(20,90,5),e.curve(40,130,{bank:8}),e.boost(0,16,50),e.straight(110),e.gap(30),e.coins(30,60,0),e.straight(110),e.curve(-40,120,{bank:8}),e.setWidth(13).open(!0),e.hazard(50,-3).hazard(110,3).hazard(170,-2),e.coins(30,170,3,-3,15),e.straight(230),e.open(!1).setWidth(18),e.climb(190,-42),e.curve(90,115,{bank:12}),e.hazard(40,4).hazard(80,-4).hazard(120,0),e.straight(140),e.curve(60,120,{bank:8}),e.coins(20,100,-4),e.climb(150,34),e.curve(50,110,{bank:8}),e.flex(),e.straight(60),e.ramp(50,3.4),e.straight(130),e.climb(160,-34),e.curve(-40,150,{bank:6}),e.hazard(30,5).hazard(60,-5),e.coins(20,110,-5,5,15),e.straight(120),e.curve(110,150,{bank:8}),e.flex(),e.coins(20,100,0),e.curve(90,140,{bank:10}),e.straight(110)}},{id:`downtown`,name:`Downtown`,theme:`downtown`,defaultTime:`day`,solidWalls:!0,layout:e=>{e.coins(40,50,0),e.straight(90),e.curve(-88,139),e.coins(20,100,-4,4),e.curve(74,106),e.hazard(40,4),e.flex(),e.curve(-35,126),e.coins(10,60,3),e.chicane(15),e.curve(46,148),e.curve(76,84),e.flex(),e.coins(0,80,-4,4),e.curve(-42,75),e.curve(56,149),e.coins(10,40,0),e.straight(50),e.ramp(40,3),e.straight(170),e.curve(-69,75),e.coins(10,80,4,-4),e.curve(61,141),e.hazard(40,3),e.curve(58,122),e.tunnelStart(),e.coins(20,60,-3),e.curve(15,300),e.chicane(25),e.hazard(105,4).hazard(120,-3.5),e.coins(85,60,0),e.straight(150),e.curve(-15,300),e.tunnelEnd(),e.curve(55,122),e.coins(10,90,4,-4),e.curve(-57,114),e.curve(89,99),e.coins(20,80,-3,3),e.straight(200),e.curve(-85,95),e.hazard(30,-4),e.curve(81,76),e.boost(10,7,0),e.straight(40),e.ramp(36,2.8),e.straight(160),e.coins(20,100,0,4),e.curve(104,114),e.curve(-52,119),e.hazard(30,0),e.curve(88,92),e.straight(70)}}];function ot(e){let t=at.find(t=>t.id===e);if(!t)throw Error(`Unknown track ${e}`);return t}var st=9,ct=[-4,4,0];function lt(e){return Ne(ot(e.trackId),{reversed:e.reversed,hazardDensity:e.hazardDensity,seed:e.seed})}var ut=class{config;track;phase=`countdown`;countdown=p;raceTime=0;racers=[];localIndex;over=!1;finishGrace=-1;events=[];autoClose=!0;lastCountdownN=4;sorted=[];rng;ticks=0;constructor(e,t){this.config=e,this.track=t??lt(e),this.rng=new i(e.seed),this.localIndex=e.racers.findIndex(e=>e.kind===`human`);let n=this.track.length;e.racers.forEach((t,r)=>{let i=Ue();Ge(i,n-6-r*st,e.racers.length===1?0:ct[r%3],0),i.nitro=20;let a=se(t.carId,!!e.balancedCars),o=new $e(this.track);o.init(i.s);let s=t.kind===`bot`?new it(t.skill??.5,e.seed*31+r*7919>>>0,r===0?-1:+(r===1)):null,c={index:r,config:t,car:i,prev:We(Ue(),i),baseStats:a,stats:ce({...a},a),input:O(),progress:o,bot:s,finished:!1,finishedFor:0,finishTime:0,estimated:!1,position:r+1,lapStartTime:0,lapTimes:[],bestLap:1/0,coins:0,coinTaken:new Uint8Array(this.track.coins.length),bottleTaken:new Uint8Array(this.track.bottles.length),boxTaken:new Uint8Array(this.track.boxes.length),launchPress:1/0,pendingEvents:0,pendingStrength:0,left:!1};if(s){let e=.9+.13*(t.skill??.5)+(t.boss?.035:0);c.baseStats={...a,topSpeed:a.topSpeed*e,accel:a.accel*(.9+.2*(t.skill??.5))},ce(c.stats,c.baseStats)}this.racers.push(c),this.sorted.push(c)})}setInput(e,t){let n=this.racers[e];n&&(k(n.input,t),A(n.input))}setRemoteState(e,t){let n=this.racers[e];n&&n.config.kind===`remote`&&Object.assign(n.car,t)}tick(e=a){this.ticks++;for(let e of this.racers)We(e.prev,e.car);if(this.preTick(),this.phase===`countdown`)this.tickCountdown(e);else{this.raceTime+=e,this.applyRubberBand(),this.updateDrafts();for(let t of this.racers)this.tickRacer(t,e);this.config.mode===`multiplayer`?this.softNudge():this.collide(),this.checkPasses(),this.rank(),this.finishGrace>=0&&this.autoClose&&(this.finishGrace+=e,this.config.mode===`multiplayer`?(this.racers.every(e=>e.finished||e.left||e.config.kind===`bot`)||this.finishGrace>30)&&this.finishRace():(this.racers.every(e=>e.finished)||this.finishGrace>6)&&this.finishRace())}}simulates(e){return e.config.kind!==`remote`&&!e.finished}present(e){let t=e.car;return!e.left&&(!e.finished||e.config.kind!==`bot`&&!e.config.netBot)&&!t.falling&&t.blink<=0}updateDrafts(){let e=this.track.length;for(let t of this.racers){if(t.config.kind===`remote`)continue;let n=t.car;if(n.draftTarget=0,!(t.finished||n.falling||n.airborne||n.v<20))for(let i of this.racers){if(i===t||!this.present(i))continue;let a=i.car;if(a.v<20||a.airborne||Math.abs(n.y-a.y)>1.4)continue;let o=r(n.s,a.s,e);if(o<4.4||o>26)continue;let c=Math.abs(a.d-n.d)/m;if(c>=1)continue;let l=(.45+.55*(1-(o-s)/(26-s)))*(1-c*c);l>n.draftTarget&&(n.draftTarget=l,n.draftSpeed=a.v,n.draftGap=o,n.draftD=a.d)}}}passSide=new Int8Array;bonusAt=new Float64Array;awardNitro(e,t,n,r){let i=e.index*this.racers.length+t.index;if(this.raceTime-this.bonusAt[i]<4)return;this.bonusAt[i]=this.raceTime;let a=Math.round(r*100/e.stats.nitroSeconds);e.car.nitro=Math.min(100,e.car.nitro+a),this.events.push({type:`nitroBonus`,racer:e.index,other:t.index,kind:n,amount:a})}checkPasses(){let e=this.racers,t=e.length;this.passSide.length!==t*t&&(this.passSide=new Int8Array(t*t),this.bonusAt=new Float64Array(t*t).fill(-1e9));for(let n of e)for(let r of e){if(r===n)continue;let e=n.index*t+r.index;if(!this.simulates(n)||!this.present(n)||!this.present(r)||r.finished){this.passSide[e]=0;continue}let i=n.progress.unwrapped-r.progress.unwrapped,a=i>=0?1:-1,o=this.passSide[e];if(this.passSide[e]=a,o!==-1||a!==1||i>12||n.car.v<20)continue;let s=Math.abs(r.car.d-n.car.d)-2.1<.9&&Math.abs(n.car.y-r.car.y)<1.4;this.awardNitro(n,r,s?`closePass`:`overtake`,s?S:x)}}preTick(){}tickCountdown(e){this.countdown-=e;let t=Math.ceil(this.countdown);t<this.lastCountdownN&&t>=1&&t<=3&&this.events.push({type:`countdown`,n:t}),this.lastCountdownN=t;for(let e of this.racers)e.config.kind===`human`&&e.input.throttle>0&&e.launchPress===1/0&&(e.launchPress=-this.countdown),e.config.kind===`human`&&e.input.throttle<=0&&(e.launchPress=1/0);if(this.countdown<=0){this.phase=`racing`,this.raceTime=-this.countdown,this.events.push({type:`go`});for(let e of this.racers){let t=!1,n=!1;e.bot?t=this.rng.chance((e.config.skill??.5)*.75):e.config.kind===`human`&&(t=e.launchPress>=-.45&&e.launchPress<=.001,n=e.launchPress<-1.2&&e.launchPress!==1/0),t?(e.car.boostTime=1.1,e.car.v=10):n&&(e.car.slowTime=.7),e.config.kind===`human`&&this.events.push({type:`launch`,racer:e.index,good:t})}}}applyRubberBand(){let t=this.config.rubberBand,n=this.localIndex>=0?this.racers[this.localIndex]:null;for(let r of this.racers){if(!r.bot||(ce(r.stats,r.baseStats),!n||t<=0||n.finished))continue;let i=r.progress.unwrapped-n.progress.unwrapped,a=i>0?1-t*.1*e(i/160,0,1):1+t*.08*e(-i/160,0,1);r.stats.topSpeed*=a}}tickRacer(e,t){e.config.kind===`remote`?(e.finished&&(e.finishedFor+=t),e.progress.update(e.car.s),this.afterMove(e)):(e.bot&&e.bot.update(e.car,this.track,e.stats,t,e.input),e.finished&&(e.finishedFor+=t,e.config.kind===`bot`&&(e.input.throttle*=Math.max(0,1-e.finishedFor/1.5),e.input.nitro=!1,e.input.drift=!1,e.input.brake=e.finishedFor>1.5&&e.car.v>1?.6:0)),nt(e.car,e.progress,e.input,this.track,e.stats,t)===tt.RESET&&this.events.push({type:`reset`,racer:e.index}),e.pendingEvents|=e.car.events,e.pendingStrength=Math.max(e.pendingStrength,e.car.eventStrength),this.config.coins&&e.config.kind===`human`&&!e.finished&&this.collectCoins(e),!e.finished&&!e.car.falling&&this.collectPickups(e),this.afterMove(e))}afterMove(e){let t=e.progress;if(t.crossed===2&&this.events.push({type:`checkpoint`,racer:e.index}),t.crossed===1&&!e.finished&&e.config.kind===`remote`)e.lapStartTime=this.raceTime;else if(t.crossed===1&&!e.finished){let n=this.raceTime-e.lapStartTime;if(e.lapTimes.push(n),e.bestLap=Math.min(e.bestLap,n),e.lapStartTime=this.raceTime,e.coinTaken.fill(0),e.bottleTaken.fill(0),e.boxTaken.fill(0),t.lap>=this.config.laps){e.finished=!0;let t=r(0,e.car.s,this.track.length);e.finishTime=this.raceTime-Math.max(0,t)/Math.max(e.car.v,1),this.rank(),this.events.push({type:`finish`,racer:e.index,position:e.position,time:e.finishTime}),(e.index===this.localIndex||this.localIndex<0||this.config.mode===`multiplayer`&&e.config.kind!==`bot`)&&this.finishGrace<0&&(this.finishGrace=0),e.config.kind===`human`&&(e.bot=new it(.7,99,0))}else this.events.push({type:`lap`,racer:e.index,lap:t.lap+1,time:n})}}finishRemote(e,t){let n=this.racers[e];if(!n||n.config.kind!==`remote`||n.finished||this.over)return!1;let r=this.config.laps*this.track.length;return n.progress.unwrapped<r-400?!1:(n.finished=!0,n.finishTime=Math.max(0,t),this.rank(),this.events.push({type:`finish`,racer:n.index,position:n.position,time:n.finishTime}),this.finishGrace<0&&(this.finishGrace=0),!0)}markFinished(e,t){let n=this.racers[e];n&&!n.finished&&(n.finished=!0,n.finishTime=t,this.rank(),this.events.push({type:`finish`,racer:n.index,position:n.position,time:t}))}applyResults(e){if(this.over)return;for(let t of e){let e=this.racers[t.i];e&&(e.finished=!0,e.finishTime=t.t,e.estimated=t.e)}let t=e.map(e=>e.i);this.sorted.sort((e,n)=>{let r=t.indexOf(e.index),i=t.indexOf(n.index);return(r<0?99:r)-(i<0?99:i)});for(let e=0;e<this.sorted.length;e++)this.sorted[e].position=e+1;this.phase=`finished`,this.over=!0,this.events.push({type:`raceOver`})}applyOrder(e){e.length===this.racers.length&&(e.forEach((e,t)=>{let n=this.racers[e];n&&(n.position=t+1)}),this.sorted.sort((e,t)=>e.position-t.position))}contacts=new Set;softNudge(){let e=this.racers,t=this.track.length,i=new Set;for(let a of e){if(a.config.kind===`remote`||a.finished)continue;let c=a.car;if(!(c.falling||c.blink>0))for(let l of e){if(l===a)continue;let e=l.car;if(e.falling||e.blink>0||Math.abs(c.y-e.y)>1.4||l.finished&&l.config.kind===`bot`||l.left)continue;let u=r(c.s,e.s,t),d=e.d-c.d,f=s-Math.abs(u),p=o*2-Math.abs(d);if(f<=0||p<=0)continue;let m=`${a.index}:${l.index}`;i.add(m);let h=!this.contacts.has(m),g=p/(o*2)<f/s,_=d>0?-1:d<0?1:a.index<l.index?-1:1,v=0;if(g){if(c.d+=_*Math.min(p,.05+p*.1),h){let t=Math.abs(c.vd-e.vd);c.yawOffset+=_*Math.min(.08,.025+t*.012),c.v*=.985,v=2+t}}else if(u>0){if(c.s=n(c.s-Math.min(f,.05+f*.2),t),h||c.v>e.v){let t=Math.max(0,c.v-e.v);c.v-=t*(h?.6:.2),h&&(v=t),h&&t>2&&this.present(l)&&this.awardNitro(a,l,`bump`,C)}}else if(h){let t=Math.max(0,e.v-c.v);c.v+=t*.35,c.yawOffset+=(d>=0?-1:1)*Math.min(.12,t*.01),v=t}h&&v>.5&&(c.events|=Ve.BUMP,c.eventStrength=Math.max(c.eventStrength,v),a.pendingEvents|=Ve.BUMP,a.pendingStrength=Math.max(a.pendingStrength,v))}}this.contacts.clear();for(let e of i)this.contacts.add(e)}collide(){let e=this.racers,t=this.track.length;for(let i=0;i<e.length;i++){let a=e[i];for(let c=i+1;c<e.length;c++){let i=e[c],l=a.car,u=i.car;if(a.config.kind===`remote`&&i.config.kind===`remote`||l.falling||u.falling||l.blink>0||u.blink>0||Math.abs(l.y-u.y)>1.4||a.finished&&a.config.kind===`bot`||i.finished&&i.config.kind===`bot`)continue;let d=r(l.s,u.s,t),f=u.d-l.d,p=s-Math.abs(d),m=o*2-Math.abs(f);if(p<=0||m<=0)continue;let h=a.stats.mass,g=i.stats.mass,_=g/(h+g),v=h/(h+g),y;if(m/2.1<p/4.4){let e=f>=0?1:-1;l.d-=e*m*_,u.d+=e*m*v;let t=Math.max(0,(l.vd-u.vd)*e);l.yawOffset-=e*(.05+t*.02)*_,u.yawOffset+=e*(.05+t*.02)*v,l.v*=1-.02*_,u.v*=1-.02*v,y=2+t}else{let[e,r,o,s]=d>0?[l,u,_,v]:[u,l,v,_],[c,m]=d>0?[a,i]:[i,a];e.s=n(e.s-p*o,t),r.s=n(r.s+p*s,t);let h=e.v-r.v;h>0&&(e.v-=h*.9*o,r.v+=h*.9*s,r.yawOffset+=(f>=0==(r===u)?1:-1)*Math.min(.3,h*.015)*s),y=Math.max(0,h),h>2&&this.simulates(c)&&this.awardNitro(c,m,`bump`,C)}for(let e of[l,u])e.events|=Ve.BUMP,e.eventStrength=Math.max(e.eventStrength,y);a.pendingEvents|=Ve.BUMP,i.pendingEvents|=Ve.BUMP,a.pendingStrength=Math.max(a.pendingStrength,y),i.pendingStrength=Math.max(i.pendingStrength,y)}}}collectCoins(e){let t=this.track.coins,n=e.car;for(let i=0;i<t.length;i++){if(e.coinTaken[i])continue;let a=t[i];Math.abs(r(a.s,n.s,this.track.length))<2.2&&Math.abs(a.d-n.d)<1.9&&Math.abs(a.y-.9-n.y)<2.2&&(e.coinTaken[i]=1,e.coins++,n.nitro=Math.min(100,n.nitro+3),this.events.push({type:`coin`,racer:e.index,coin:i}))}}collectPickups(e){let t=e.car,n=this.track.length,i=(e,i)=>Math.abs(r(e.s,t.s,n))<2.2&&Math.abs(e.d-t.d)<i&&Math.abs(e.y-.9-t.y)<2.2,a=this.track.bottles;for(let t=0;t<a.length;t++)!e.bottleTaken[t]&&i(a[t],1.4)&&(e.bottleTaken[t]=1,this.givePickup(e,`bottle`,t,T));if(!this.config.catchUp)return;let o=this.track.boxes;for(let t=0;t<o.length;t++)if(!e.boxTaken[t]&&i(o[t],2.3)){for(let n=0;n<o.length;n++)o[n].s===o[t].s&&(e.boxTaken[n]=1);this.givePickup(e,`box`,t,dt(this.leaderGap(e)))}}leaderGap(e){let t=-1/0;for(let e of this.racers)e.left||(t=Math.max(t,e.progress.unwrapped));return Math.max(0,t-e.progress.unwrapped)}givePickup(e,t,n,r){let i=Math.round(r*100/e.stats.nitroSeconds);e.car.nitro=Math.min(100,e.car.nitro+i),this.events.push({type:`pickup`,racer:e.index,kind:t,index:n,amount:i})}rank(){let e=this.sorted;e.sort((e,t)=>e.left===t.left?e.finished===t.finished?e.finished?e.finishTime-t.finishTime:t.progress.unwrapped-e.progress.unwrapped:e.finished?-1:1:e.left?1:-1);for(let t=0;t<e.length;t++)e[t].position=t+1}finishRace(){if(this.over)return;let e=this.config.laps*this.track.length;for(let t of this.racers){if(t.finished)continue;let n=Math.max(0,e-t.progress.unwrapped),r=Math.max(20,t.progress.unwrapped/Math.max(this.raceTime,1));t.finishTime=this.raceTime+n/r,t.finished=!0,t.estimated=!0}this.rank(),this.phase=`finished`,this.over=!0,this.events.push({type:`raceOver`})}forceFinish(){(this.phase===`racing`||this.phase===`countdown`)&&this.finishRace()}abort(){this.phase=`finished`}standings(){return this.sorted}drainEvents(){let e=this.events;return this.events=[],e}totalCoins(){return this.track.coins.length*this.config.laps}};function dt(t){return E+(D-E)*e(t/300,0,1)}var ft=class{buf=new Uint8Array(28800);n=0;start=Ue();progress=null;begin(e,t){this.n=0,We(this.start,e),this.start.events=0,this.progress=t.snapshot()}get recording(){return this.progress!==null}push(e){if(this.progress){if(this.n*2+2>this.buf.length){let e=new Uint8Array(this.buf.length*2);e.set(this.buf),this.buf=e}te(e,this.buf,this.n*2),this.n++}}finish(e,t,n,r){return this.progress?{version:1,trackId:e,carId:t,color:n,seed:r,lapTime:this.n*a,start:{...this.start},progress:{...this.progress},frames:ht(this.buf.subarray(0,this.n*2))}:null}},pt=class{data;track;car=Ue();prev=Ue();frames;progress;stats;input=O();i=0;constructor(e,t){this.data=e,this.track=t,this.frames=gt(e.frames),this.progress=new $e(t),this.stats=se(e.carId),this.restart()}get frameCount(){return this.frames.length/2}get distance(){return this.progress.unwrapped-this.data.progress.lap*this.track.length}get done(){return this.i>=this.frameCount}restart(){We(this.car,this.data.start),We(this.prev,this.car),this.progress.restore(this.data.progress),this.i=0}tick(){We(this.prev,this.car),this.done||(ne(this.frames,this.i*2,this.input),nt(this.car,this.progress,this.input,this.track,this.stats,a),this.i++)}},mt=`ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/`;function ht(e){let t=``,n=0;for(;n+2<e.length;n+=3){let r=e[n]<<16|e[n+1]<<8|e[n+2];t+=mt[r>>18&63]+mt[r>>12&63]+mt[r>>6&63]+mt[r&63]}let r=e.length-n;if(r===1){let r=e[n]<<16;t+=mt[r>>18&63]+mt[r>>12&63]+`==`}else if(r===2){let r=e[n]<<16|e[n+1]<<8;t+=mt[r>>18&63]+mt[r>>12&63]+mt[r>>6&63]+`=`}return t}function gt(e){let t=e.replace(/=+$/,``),n=new Uint8Array(Math.floor(t.length*3/4)),r=0;for(let e=0;e<t.length;e+=4){let i=mt.indexOf(t[e]),a=mt.indexOf(t[e+1]??`A`),o=e+2<t.length?mt.indexOf(t[e+2]):0,s=e+3<t.length?mt.indexOf(t[e+3]):0,c=i<<18|a<<12|o<<6|s;r<n.length&&(n[r++]=c>>16&255),r<n.length&&(n[r++]=c>>8&255),r<n.length&&(n[r++]=c&255)}return n}var _t=[{name:`VEX`,carId:`sprinter`,color:0xff2e88,skill:.62},{name:`MARROW`,carId:`drifter`,color:1630463,skill:.7},{name:`KANE`,carId:`bruiser`,color:0xc6ff1a,skill:.78},{name:`NOCTIS`,carId:`phantom`,color:8006911,skill:.86},{name:`HALO`,carId:`phantom`,color:0xffffff,skill:.93},{name:`APEX ZERO`,carId:`apex`,color:0xffb000,skill:1}],vt=[[`skyline`,!1,1,`day`,0],[`skyline`,!1,1,`day`,.2],[`skyline`,!0,1,`day`,.3],[`skyline`,!1,2,`dusk`,.3],[`skyline`,!1,2,`day`,.4],[`neon`,!1,1,`night`,.2],[`neon`,!1,2,`night`,.3],[`skyline`,!0,2,`night`,.4],[`neon`,!0,1,`night`,.4],[`neon`,!1,2,`night`,.5],[`skyline`,!1,3,`dusk`,.4],[`neon`,!0,2,`dusk`,.5],[`skyline`,!0,2,`day`,.6],[`sunset`,!1,1,`dusk`,.4],[`sunset`,!1,2,`dusk`,.5],[`neon`,!1,3,`night`,.5],[`sunset`,!0,1,`dusk`,.5],[`skyline`,!1,2,`night`,.7],[`sunset`,!1,2,`day`,.6],[`neon`,!0,2,`night`,.7],[`sunset`,!0,2,`dusk`,.7],[`skyline`,!0,3,`dusk`,.7],[`neon`,!1,2,`dusk`,.8],[`sunset`,!1,3,`night`,.7],[`skyline`,!1,3,`day`,.8],[`neon`,!0,3,`night`,.8],[`sunset`,!0,2,`night`,.9],[`skyline`,!0,3,`night`,.9],[`neon`,!1,3,`night`,1],[`sunset`,!1,3,`dusk`,1]].map(([e,t,n,r,i],a)=>{let o=a+1,s=o%5==0?o/5-1:-1;return{level:o,trackId:e,reversed:t,laps:n,timeOfDay:r,hazardDensity:i,botSkill:Math.min(.92,.18+(o-1)*.024+(o>20?.03:0)),rival:s>=0?_t[s]:null,tutorial:o===1}}),yt=vt.length,bt={skyline:1,neon:6,sunset:14},xt=[`Rex`,`Juno`,`Piston`,`Nova`,`Blaze`,`Echo`,`Dash`,`Mika`,`Turbo`,`Sol`,`Riva`,`Zed`],St=[`rookie`,`sprinter`,`drifter`,`bruiser`,`phantom`,`apex`],Ct=[2985200,0xf5c518,3068832,0xff7a1a,9129471,0xe8303a,0xf0f2f5];function wt(e,t,n,r){let i=xt[(t*3+e*5)%xt.length],a=Math.min(St.length-1,Math.floor((t-1)/6)+e%2),o=Ct[(t+e*2)%Ct.length];return o===r&&(o=Ct[(t+e*2+1)%Ct.length]),{id:`bot${e}`,name:i,carId:St[a],color:o,kind:`bot`,skill:n}}function Tt(e,t,n){let r=[],i=wt(0,e.level,e.botSkill,t.color);return e.rival?(r.push({id:`rival`,name:e.rival.name,carId:e.rival.carId,color:e.rival.color,kind:`bot`,skill:e.rival.skill,boss:!0}),r.push(i)):r.push(i,wt(1,e.level,Math.max(.1,e.botSkill-.08),t.color)),r.push({id:`you`,name:t.name,carId:t.carId,color:t.color,kind:`human`}),{mode:`campaign`,trackId:e.trackId,reversed:e.reversed,laps:e.laps,timeOfDay:e.timeOfDay,hazardDensity:e.hazardDensity,seed:n,rubberBand:Math.max(.2,.9-e.level*.02),coins:!0,racers:r,level:e.level}}var Et={easy:.3,normal:.6,hard:.88},Dt={easy:.9,normal:.55,hard:.25},Ot=[50,30,15],kt=[20,20,25],At=[`Finish in the top 2`,`Collect 70% of coins`,`Land a trick`];function jt(e){let t=0;return e.position<=2&&(t|=1),e.coinsTotal>0&&e.coinsCollected>=Math.ceil(e.coinsTotal*.7)&&(t|=2),e.tricksLanded>0&&(t|=4),t}function Mt(e){return(e.beatRival===null||e.beatRival)&&e.position<=2}function Nt(e,t){let n=jt(e)&~t,r=0;for(let e=0;e<3;e++)n&1<<e&&(r+=kt[e]);let i=Ot[e.position-1]??0;return{coins:e.coinsCollected,placement:i,stars:r,total:e.coinsCollected+i+r,newStars:n}}function Pt(e){return(e&1)+(e>>1&1)+(e>>2&1)}var Ft=`ABCDEFGHJKLMNPQRSTUVWXYZ`;function It(e=Math.random){let t=``;for(let n=0;n<4;n++)t+=Ft[Math.floor(e()*24)];return t}function Lt(e){let t=e.trim().toUpperCase().replace(/[^A-Z]/g,``);if(t.length!==4)return null;for(let e of t)if(!Ft.includes(e))return null;return t}function Rt(e){return`apexrush-${e}`}var zt={"not-found":`Could not reach that room. Check the code and that the host still has it open. If both are right, a network between you may be blocking peer-to-peer connections: try another network (a phone hotspot often works).`,full:`That room is full (3 players).`,version:`Someone in this room is on a different version of the game. Everyone should reload the page.`,"host-left":`The host left, so the room has closed.`,lost:`Lost the connection to the host: nothing has arrived for several seconds. The host may have closed the game, or one of your networks dropped.`,connection:`Could not reach the matchmaking service. Check your internet connection, or try another network.`},Bt=class{transport;code;name;isHost;players=new Map;hostId;error=null;log=[];onChange=null;startedAt;offs=[];constructor(e,t,n,r,i){this.transport=e,this.code=t,this.name=n,this.isHost=r,this.startedAt=i;let a=e.selfId;this.players.set(a,{id:a,name:n,host:r,self:!0}),this.hostId=r?a:null;let o=e;this.offs.push(o.onPeerJoin(e=>o.send(`hello`,this.hello(),e)),o.onPeerLeave(e=>this.peerLeft(e)),o.on(`hello`,(e,t)=>this.onHello(e,t)),o.on(`full`,()=>this.fail(`full`)),o.on(`version`,()=>this.fail(`version`)),o.on(`wave`,(e,t)=>this.onWave(e,t)));for(let e of o.peers())o.send(`hello`,this.hello(),e)}get self(){return this.players.get(this.transport.selfId)}get connected(){return this.error===null&&this.hostId!==null}list(){return[...this.players.values()].sort((e,t)=>Number(t.host)-Number(e.host))}update(e){!this.isHost&&this.hostId===null&&this.error===null&&e-this.startedAt>26e3&&this.fail(`not-found`)}rename(e){let t=e.trim().slice(0,16);t&&t!==this.name&&(this.name=t,this.self.name=t,this.transport.send(`hello`,this.hello()),this.changed())}wave(e){this.error||(this.transport.send(`wave`,{text:e}),this.pushLog(this.name,e))}async leave(){for(let e of this.offs)e();this.offs.length=0,await this.transport.leave()}hello(){return{v:3,name:this.name,host:this.isHost}}onHello(e,t){if(this.error)return;if(e.v!==3){this.isHost?this.transport.send(`version`,{},t):e.host&&this.fail(`version`);return}if(!this.players.has(t)&&this.players.size>=3){this.isHost&&this.transport.send(`full`,{},t);return}let n=String(e.name??`Player`).slice(0,16)||`Player`;this.players.set(t,{id:t,name:n,host:!!e.host,self:!1}),e.host&&!this.isHost&&(this.hostId=t),this.changed()}onWave(e,t){let n=this.players.get(t);n&&this.pushLog(n.name,String(e.text??``).slice(0,80))}peerLeft(e){this.players.delete(e)&&(e===this.hostId?this.fail(`host-left`):this.changed())}pushLog(e,t){this.log.push({from:e,text:t}),this.log.length>30&&this.log.shift(),this.changed()}fail(e){this.error||(this.error=e,this.changed())}changed(){this.onChange?.()}},Vt=.1,Ht=.25,Ut=1,Wt=2,Gt=4,Kt=8,qt=16,Jt=32,Yt=64,Xt=128,Zt=1024,Qt=8,$t=e=>Math.round(e*1e3)/1e3;function en(e,t){let n=0;return e.nitroActive&&(n|=Ut),e.drifting&&(n|=Wt),e.driftDir<0&&(n|=Jt),e.airborne&&(n|=Gt),e.falling&&(n|=Kt),e.blink>0&&(n|=qt),t.throttle>0&&(n|=Yt),t.brake>0&&(n|=Xt),n|=(e.trick&3)<<Qt,e.trickDir<0&&(n|=Zt),[$t(e.s),$t(e.d),$t(e.v),$t(e.y),$t(e.yawOffset),$t(e.slip),$t(e.steerVis),$t(e.latAcc),$t(e.trickT),$t(e.fallTime),n]}function tn(e){return Array.isArray(e)&&e.length===11&&e.every(e=>typeof e==`number`&&Number.isFinite(e))}function nn(e,t,n){t.nitroActive=(e&Ut)!==0,t.drifting=(e&Wt)!==0,t.driftDir=t.drifting?(e&Jt)===0?1:-1:0,t.airborne=(e&Gt)!==0,t.falling=(e&Kt)!==0,t.blink=(e&qt)===0?0:.3,t.trick=e>>Qt&3,t.trickDir=(e&Zt)===0?1:-1,n&&(n.throttle=(e&Yt)===0?0:1,n.brake=(e&Xt)===0?0:1)}var rn=class{offset=1/0;lastLocal=0;observe(e,t){let n=t-e;n<this.offset?this.offset=n:this.lastLocal>0&&(this.offset+=Math.min(n-this.offset,(t-this.lastLocal)*.01)),this.lastLocal=t}get ready(){return Number.isFinite(this.offset)}toLocal(e){return e+(Number.isFinite(this.offset)?this.offset:0)}},an=class{trackLength;times=[];cars=[];constructor(e){this.trackLength=e}get size(){return this.times.length}get latest(){return this.cars[this.cars.length-1]??null}get latestTime(){return this.times[this.times.length-1]??-1/0}push(e,t){if(!(e<=this.latestTime))for(this.times.push(e),this.cars.push(t);this.times.length>2&&this.times[1]<e-1;)this.times.shift(),this.cars.shift()}sample(e,t,i=null){let a=this.times.length;if(a===0)return!1;let o=this.trackLength,s=this.times;if(a===1||e<=s[0])return this.write(this.cars[e<=s[0]?0:a-1],t,i),!0;if(e>=s[a-1]){let r=this.cars[a-1];this.write(r,t,i);let c=Math.min(e-s[a-1],Ht);return t.falling||(t.s=n(r[0]+r[2]*c,o)),!0}let c=a-2;for(;c>0&&s[c]>e;)c--;let l=this.cars[c],u=this.cars[c+1],d=(e-s[c])/Math.max(1e-6,s[c+1]-s[c]),f=e=>l[e]+(u[e]-l[e])*d;return t.s=n(l[0]+r(l[0],u[0],o)*d,o),t.d=f(1),t.v=f(2),t.y=f(3),t.yawOffset=f(4),t.slip=f(5),t.steerVis=f(6),t.latAcc=f(7),t.trickT=u[8]>=l[8]?f(8):u[8],t.fallTime=u[9],nn(u[10],t,i),!0}write(e,t,n){t.s=e[0],t.d=e[1],t.v=e[2],t.y=e[3],t.yawOffset=e[4],t.slip=e[5],t.steerVis=e[6],t.latAcc=e[7],t.trickT=e[8],t.fallTime=e[9],nn(e[10],t,n)}},on=.6,sn={trackId:`skyline`,laps:2,timeOfDay:`day`,reversed:!1,balanced:!0,catchUp:!1};function cn(e){return re.some(t=>t.id===e)?e:`rookie`}function ln(e){return typeof e==`number`&&ie.some(t=>t.hex===e)?e:ie[0].hex}function un(e){return{trackId:at.find(t=>t.id===e?.trackId)?.id??sn.trackId,laps:Math.min(3,Math.max(1,Math.round(Number(e?.laps)||sn.laps))),timeOfDay:e?.timeOfDay===`dusk`||e?.timeOfDay===`night`?e.timeOfDay:`day`,reversed:!!e?.reversed,balanced:typeof e?.balanced==`boolean`?e.balanced:sn.balanced,catchUp:typeof e?.catchUp==`boolean`?e.catchUp:sn.catchUp}}var dn=class{room;state;onStart=null;onChange=null;picks=new Map;offs=[];constructor(e,t){this.room=e;let n=e.transport;this.picks.set(n.selfId,{...t,ready:e.isHost||t.ready}),this.state={settings:{...sn},seats:[],inRace:!1},this.offs.push(n.on(`pick`,(e,t)=>this.onPick(e,t)),n.on(`lobby`,(e,t)=>this.onLobby(e,t)),n.on(`start`,(e,t)=>this.onStartMsg(e,t))),this.refresh()}get isHost(){return this.room.isHost}get selfId(){return this.room.transport.selfId}mySeat(){return this.state.seats.find(e=>e.id===this.selfId)}canStart(){return this.isHost&&!this.state.inRace&&this.state.seats.every(e=>e.host||e.ready)}refresh(){this.isHost?this.publish():this.sendPick(),this.onChange?.()}setPick(e){let t=this.picks.get(this.selfId),n={carId:cn(e.carId??t.carId),color:ln(e.color??t.color),ready:this.isHost?!0:e.ready??t.ready};if(this.picks.set(this.selfId,n),this.isHost)this.publish();else{let e=this.mySeat();e&&Object.assign(e,n),this.sendPick()}this.onChange?.()}setSettings(e){this.isHost&&(this.state.settings=un({...this.state.settings,...e}),this.publish(),this.onChange?.())}start(e=Date.now()*0x9e3779b1>>>0&0xffffff){if(!this.canStart())return null;let t=new i(e),n=this.state.seats.map(e=>({peer:e.id,name:e.name,carId:e.carId,color:e.color}));for(let e=n.length-1;e>0;e--){let r=Math.floor(t.next()*(e+1));[n[e],n[r]]=[n[r],n[e]]}let r=n.slice(0,3),a=new Set;for(let e of r){for(let t=0;a.has(e.color)&&t<ie.length;t++)e.color=ie[(ie.findIndex(t=>t.hex===e.color)+1)%ie.length].hex;a.add(e.color)}for(let e=0;r.length<3;e++){let t=wt(e,12+e,on,-1),n=t.color;for(let t=0;r.some(e=>e.color===n)&&t<ie.length;t++)n=ie[(e*3+t)%ie.length].hex;r.push({peer:null,name:t.name,carId:t.carId,color:n})}let o={seed:e,settings:{...this.state.settings},grid:r};this.state.inRace=!0;for(let[e,t]of this.picks)e!==this.selfId&&(t.ready=!1);return this.publish(),this.room.transport.send(`start`,o),this.onStart?.(o),o}raceEnded(){this.isHost&&(this.state.inRace=!1,this.publish(),this.onChange?.())}leave(){for(let e of this.offs)e();this.offs.length=0}sendPick(){let e=this.room.hostId;e&&this.room.transport.send(`pick`,this.picks.get(this.selfId),e)}onPick(e,t){this.isHost&&this.room.players.has(t)&&(this.picks.set(t,{carId:cn(e.carId),color:ln(e.color),ready:!!e.ready}),this.publish(),this.onChange?.())}onLobby(e,t){if(this.isHost||t!==this.room.hostId||!e||!Array.isArray(e.seats))return;let n=this.state.inRace;this.state={settings:un(e.settings),seats:e.seats.slice(0,3).map(e=>({id:String(e.id),name:String(e.name).slice(0,16),carId:cn(e.carId),color:ln(e.color),ready:!!e.ready,host:!!e.host})),inRace:!!e.inRace};let r=this.picks.get(this.selfId),i=this.mySeat();i&&(r.ready=i.ready),n&&!this.state.inRace&&(r.ready=!1),this.onChange?.()}onStartMsg(e,t){!this.isHost&&t===this.room.hostId&&e&&Array.isArray(e.grid)&&e.grid.some(e=>e.peer===this.selfId)&&(this.state.inRace=!0,this.onStart?.(e))}publish(){let e=[];for(let t of this.room.list()){let n=this.picks.get(t.id)??{carId:`rookie`,color:ie[0].hex,ready:!1};e.push({id:t.id,name:t.name,carId:n.carId,color:n.color,ready:t.host||n.ready,host:t.host})}for(let e of[...this.picks.keys()])this.room.players.has(e)||this.picks.delete(e);this.state.seats=e,this.room.transport.send(`lobby`,this.state)}};function fn(e,t,n){let r=e.grid.map((e,r)=>({id:e.peer??`bot${r}`,name:e.name,carId:cn(e.carId),color:ln(e.color),kind:e.peer===t?`human`:e.peer===null&&n?`bot`:`remote`,skill:e.peer===null?on:void 0,netBot:e.peer===null||void 0})),i=un(e.settings);return{mode:`multiplayer`,trackId:i.trackId,reversed:i.reversed,laps:i.laps,timeOfDay:i.timeOfDay,hazardDensity:.5,seed:e.seed,rubberBand:0,coins:!0,balancedCars:i.balanced,catchUp:i.catchUp,racers:r}}var pn=3,mn=120,hn=class extends ut{transport;now;buffers=new Map;clocks=new Map;latest=new Map;indexOf=new Map;offs=[];results=null;constructor(e,t,n){super(e),this.transport=t,this.now=n,e.racers.forEach((e,t)=>{e.kind===`remote`&&(this.indexOf.set(e.id,t),this.buffers.set(t,new an(this.track.length)),this.clocks.set(t,new rn))}),this.offs.push(t.on(`car`,(e,t)=>this.onCar(e,t)),t.on(`fin`,(e,t)=>this.onFin(e,t)))}onCar(e,t){let n=this.indexOf.get(t);if(n===void 0||!e||typeof e.t!=`number`||!tn(e.c))return;let r=e.c;if(Math.abs(r[2])>mn||r[0]<0||r[0]>this.track.length+1||Math.abs(r[1])>30)return;let i=this.clocks.get(n),a=this.now();i.observe(e.t,a);let o=i.toLocal(e.t);this.buffers.get(n).push(o,r),this.latest.set(n,{car:r,t:o})}onFin(e,t){let n=this.indexOf.get(t);n!==void 0&&e&&typeof e.t==`number`&&this.finishRemote(n,e.t)}dropPlayer(e){let t=this.indexOf.get(e);if(t===void 0)return;this.indexOf.delete(e),this.events.push({type:`left`,racer:t});let n=this.racers[t];n.left=!0,n.finished||(n.car.v=0)}preTick(){let e=this.now()-Vt;for(let[t,n]of this.buffers){let r=this.racers[t];this.indexOf.has(r.config.id)&&n.sample(e,r.car,r.input)}}tick(e=a){if(super.tick(e),this.phase===`racing`&&this.ticks%30==0){let e=this.now();for(let[t,n]of[...this.indexOf]){let r=this.latest.get(n);(r?e-r.t:this.raceTime)>10&&!this.racers[n].finished&&this.dropPlayer(t)}}this.over&&!this.results&&(this.results=this.standings().map(e=>({i:e.index,t:e.finishTime,e:e.estimated}))),this.ticks%pn===0&&this.broadcast()}broadcast(){let e=this.now(),t=[],n=[];for(let r of this.racers){let i=r.config.kind===`remote`?this.latest.get(r.index):null;r.config.kind===`remote`?(t.push(i?.car??null),n.push(i?.t??e)):(t.push(en(r.car,r.input)),n.push(e))}let r={t:e,ph:this.phase,cd:this.countdown,cars:t,ct:n,order:this.standings().map(e=>e.index),fin:this.racers.map(e=>e.finished&&!e.estimated?e.finishTime:-1),left:this.racers.filter(e=>e.left).map(e=>e.index),res:this.results};this.transport.send(`world`,r)}dispose(){for(let e of this.offs)e();this.offs.length=0}},gn=class extends ut{transport;hostId;now;buffers;clock=new rn;offs=[];hostCountdown=null;order=null;sentFinish=!1;lastHostMessage;constructor(e,t,n,r){super(e),this.transport=t,this.hostId=n,this.now=r,this.autoClose=!1,this.buffers=this.racers.map(()=>new an(this.track.length)),this.lastHostMessage=r(),this.offs.push(t.on(`world`,(e,t)=>t===n&&this.onWorld(e)))}onWorld(e){if(!e||typeof e.t!=`number`||!Array.isArray(e.cars))return;let t=this.now();if(this.lastHostMessage=t,this.clock.observe(e.t,t),e.cars.forEach((t,n)=>{n!==this.localIndex&&t&&tn(t)&&this.buffers[n]?.push(this.clock.toLocal(e.ct[n]??e.t),t)}),e.ph===`countdown`&&(this.hostCountdown={cd:e.cd,at:this.clock.toLocal(e.t)}),Array.isArray(e.order)&&(this.order=e.order),Array.isArray(e.left))for(let t of e.left){let e=this.racers[t];e&&t!==this.localIndex&&!e.left&&(e.left=!0,this.events.push({type:`left`,racer:t}))}Array.isArray(e.fin)&&e.fin.forEach((e,t)=>{t!==this.localIndex&&typeof e==`number`&&e>=0&&this.markFinished(t,e)}),Array.isArray(e.res)&&!this.over&&this.applyResults(e.res)}preTick(){if(this.phase===`countdown`&&this.hostCountdown){let e=this.hostCountdown.cd-(this.now()-this.hostCountdown.at);Math.abs(e-this.countdown)>.05&&(this.countdown=e)}this.sampleRemotes()}tick(e=a){if(super.tick(e),this.over)return;this.order&&this.phase===`racing`&&this.applyOrder(this.order);let t=this.racers[this.localIndex];t&&t.finished&&!this.sentFinish&&(this.sentFinish=!0,this.transport.send(`fin`,{t:t.finishTime},this.hostId)),t&&this.ticks%pn===0&&this.transport.send(`car`,{t:this.now(),c:en(t.car,t.input)},this.hostId)}hostSilence(){return this.now()-this.lastHostMessage}sampleRemotes(){let e=this.now()-Vt;this.racers.forEach((t,n)=>{n!==this.localIndex&&this.buffers[n].sample(e,t.car,t.input)})}dispose(){for(let e of this.offs)e();this.offs.length=0}},_n=1e3,vn=1001,yn=1002,bn=1003,xn=1004,Sn=1005,Cn=1006,wn=1007,Tn=1008,En=1009,Dn=1010,On=1011,kn=1012,An=1013,jn=1014,Mn=1015,Nn=1016,Pn=1017,Fn=1018,In=1020,Ln=35902,Rn=35899,zn=1021,Bn=1022,Vn=1023,Hn=1026,Un=1027,Wn=1028,Gn=1029,Kn=1030,qn=1031,Jn=1033,Yn=33776,Xn=33777,Zn=33778,Qn=33779,$n=35840,er=35841,tr=35842,nr=35843,rr=36196,ir=37492,ar=37496,or=37488,sr=37489,cr=37490,lr=37491,ur=37808,dr=37809,fr=37810,pr=37811,mr=37812,hr=37813,gr=37814,_r=37815,vr=37816,yr=37817,br=37818,xr=37819,Sr=37820,Cr=37821,wr=36492,Tr=36494,Er=36495,Dr=36283,Or=36284,kr=36285,Ar=36286,jr=2300,Mr=2301,Nr=2302,Pr=2303,Fr=2400,Ir=2401,Lr=2402,Rr=3200,zr=`srgb`,Br=`srgb-linear`,Vr=`linear`,Hr=`srgb`,Ur=7680,Wr=35044,Gr=35048,Kr=2e3;function qr(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Jr(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Yr(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Xr(){let e=Yr(`canvas`);return e.style.display=`block`,e}var Zr={};function Qr(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function $r(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function H(...e){e=$r(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function ei(...e){e=$r(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function ti(...e){let t=e.join(` `);t in Zr||(Zr[t]=!0,H(...e))}function ni(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var ri={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},ii=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},ai=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),oi=1234567,si=Math.PI/180,ci=180/Math.PI;function li(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(ai[e&255]+ai[e>>8&255]+ai[e>>16&255]+ai[e>>24&255]+`-`+ai[t&255]+ai[t>>8&255]+`-`+ai[t>>16&15|64]+ai[t>>24&255]+`-`+ai[n&63|128]+ai[n>>8&255]+`-`+ai[n>>16&255]+ai[n>>24&255]+ai[r&255]+ai[r>>8&255]+ai[r>>16&255]+ai[r>>24&255]).toLowerCase()}function ui(e,t,n){return Math.max(t,Math.min(n,e))}function di(e,t){return(e%t+t)%t}function fi(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function pi(e,t,n){return e===t?0:(n-e)/(t-e)}function mi(e,t,n){return(1-n)*e+n*t}function hi(e,t,n,r){return mi(e,t,1-Math.exp(-n*r))}function gi(e,t=1){return t-Math.abs(di(e,t*2)-t)}function _i(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function vi(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function yi(e,t){return e+Math.floor(Math.random()*(t-e+1))}function bi(e,t){return e+Math.random()*(t-e)}function xi(e){return e*(.5-Math.random())}function Si(e){e!==void 0&&(oi=e);let t=oi+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Ci(e){return e*si}function wi(e){return e*ci}function Ti(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function Ei(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Di(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Oi(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:H(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function ki(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ai(e,t){if(t.constructor===Float32Array)return e;let n=ki(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function ji(e,t){if(t.constructor===Float32Array)return e;let n=ki(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var Mi={DEG2RAD:si,RAD2DEG:ci,generateUUID:li,clamp:ui,euclideanModulo:di,mapLinear:fi,inverseLerp:pi,lerp:mi,damp:hi,pingpong:gi,smoothstep:_i,smootherstep:vi,randInt:yi,randFloat:bi,randFloatSpread:xi,seededRandom:Si,degToRad:Ci,radToDeg:wi,isPowerOfTwo:Ti,ceilPowerOfTwo:Ei,floorPowerOfTwo:Di,setQuaternionFromProperEuler:Oi,normalize:ji,denormalize:Ai},U=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=ui(this.x,e.x,t.x),this.y=ui(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=ui(this.x,e,t),this.y=ui(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ui(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ui(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ni=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:H(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(ui(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},W=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Fi.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Fi.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=ui(this.x,e.x,t.x),this.y=ui(this.y,e.y,t.y),this.z=ui(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=ui(this.x,e,t),this.y=ui(this.y,e,t),this.z=ui(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ui(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Pi.copy(this).projectOnVector(e),this.sub(Pi)}reflect(e){return this.sub(Pi.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(ui(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Pi=new W,Fi=new Ni,Ii=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return ti(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Li.makeScale(e,t)),this}rotate(e){return ti(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Li.makeRotation(-e)),this}translate(e,t){return ti(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Li.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Li=new Ii,Ri=new Ii().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),zi=new Ii().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bi(){let e={enabled:!0,workingColorSpace:Br,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Hi(e.r),e.g=Hi(e.g),e.b=Hi(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Ui(e.r),e.g=Ui(e.g),e.b=Ui(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Vr:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[Br]:{primaries:t,whitePoint:r,transfer:Vr,toXYZ:Ri,fromXYZ:zi,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:zr},outputColorSpaceConfig:{drawingBufferColorSpace:zr}},[zr]:{primaries:t,whitePoint:r,transfer:Hr,toXYZ:Ri,fromXYZ:zi,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:zr}}}),e}var Vi=Bi();function Hi(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Ui(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Wi,Gi=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Wi===void 0&&(Wi=Yr(`canvas`)),Wi.width=e.width,Wi.height=e.height;let t=Wi.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Wi}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Yr(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Hi(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Hi(t[e]/255)*255):t[e]=Hi(t[e]);return{data:t,width:e.width,height:e.height}}return H(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Ki=0,qi=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ki++}),this.uuid=li(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Ji(r[t].image)):e.push(Ji(r[t]))}else e=Ji(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Ji(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Gi.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(H(`Texture: Unable to serialize Texture.`),{})}var Yi=0,Xi=new W,Zi=class e extends ii{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=vn,i=vn,a=Cn,o=Tn,s=Vn,c=En,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Yi++}),this.uuid=li(),this.name=``,this.source=new qi(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new U(0,0),this.repeat=new U(1,1),this.center=new U(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ii,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Xi).x}get height(){return this.source.getSize(Xi).y}get depth(){return this.source.getSize(Xi).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){H(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?H(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case _n:e.x-=Math.floor(e.x);break;case vn:e.x=e.x<0?0:1;break;case yn:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case _n:e.y-=Math.floor(e.y);break;case vn:e.y=e.y<0?0:1;break;case yn:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Zi.DEFAULT_IMAGE=null,Zi.DEFAULT_MAPPING=300,Zi.DEFAULT_ANISOTROPY=1;var Qi=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=ui(this.x,e.x,t.x),this.y=ui(this.y,e.y,t.y),this.z=ui(this.z,e.z,t.z),this.w=ui(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=ui(this.x,e,t),this.y=ui(this.y,e,t),this.z=ui(this.z,e,t),this.w=ui(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ui(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},$i=class extends ii{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Cn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Qi(0,0,e,t),this.scissorTest=!1,this.viewport=new Qi(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Zi({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Cn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new qi(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},ea=class extends $i{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ta=class extends Zi{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=bn,this.minFilter=bn,this.wrapR=vn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},na=class extends Zi{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=bn,this.minFilter=bn,this.wrapR=vn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},G=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/ra.setFromMatrixColumn(e,0).length(),i=1/ra.setFromMatrixColumn(e,1).length(),a=1/ra.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(aa,e,oa)}lookAt(e,t,n){let r=this.elements;return la.subVectors(e,t),la.lengthSq()===0&&(la.z=1),la.normalize(),sa.crossVectors(n,la),sa.lengthSq()===0&&(Math.abs(n.z)===1?la.x+=1e-4:la.z+=1e-4,la.normalize(),sa.crossVectors(n,la)),sa.normalize(),ca.crossVectors(la,sa),r[0]=sa.x,r[4]=ca.x,r[8]=la.x,r[1]=sa.y,r[5]=ca.y,r[9]=la.y,r[2]=sa.z,r[6]=ca.z,r[10]=la.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],ee=r[11],F=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*ee,i[12]=a*w+o*O+s*M+c*F,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*ee,i[13]=l*w+u*O+d*M+f*F,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*ee,i[14]=p*w+m*O+h*M+g*F,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*ee,i[15]=_*w+v*O+y*M+b*F,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=ra.set(r[0],r[1],r[2]).length(),o=ra.set(r[4],r[5],r[6]).length(),s=ra.set(r[8],r[9],r[10]).length();i<0&&(a=-a),ia.copy(this);let c=1/a,l=1/o,u=1/s;return ia.elements[0]*=c,ia.elements[1]*=c,ia.elements[2]*=c,ia.elements[4]*=l,ia.elements[5]*=l,ia.elements[6]*=l,ia.elements[8]*=u,ia.elements[9]*=u,ia.elements[10]*=u,t.setFromRotationMatrix(ia),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Kr,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Kr,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ra=new W,ia=new G,aa=new W(0,0,0),oa=new W(1,1,1),sa=new W,ca=new W,la=new W,ua=new G,da=new Ni,fa=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(ui(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-ui(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(ui(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-ui(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(ui(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-ui(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:H(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ua.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ua,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return da.setFromEuler(this),this.setFromQuaternion(da,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};fa.DEFAULT_ORDER=`XYZ`;var pa=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},ma=0,ha=new W,ga=new Ni,_a=new G,va=new W,ya=new W,ba=new W,xa=new Ni,Sa=new W(1,0,0),Ca=new W(0,1,0),wa=new W(0,0,1),Ta={type:`added`},Ea={type:`removed`},Da={type:`childadded`,child:null},Oa={type:`childremoved`,child:null},ka=class e extends ii{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ma++}),this.uuid=li(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new W,n=new fa,r=new Ni,i=new W(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new G},normalMatrix:{value:new Ii}}),this.matrix=new G,this.matrixWorld=new G,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new pa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ga.setFromAxisAngle(e,t),this.quaternion.multiply(ga),this}rotateOnWorldAxis(e,t){return ga.setFromAxisAngle(e,t),this.quaternion.premultiply(ga),this}rotateX(e){return this.rotateOnAxis(Sa,e)}rotateY(e){return this.rotateOnAxis(Ca,e)}rotateZ(e){return this.rotateOnAxis(wa,e)}translateOnAxis(e,t){return ha.copy(e).applyQuaternion(this.quaternion),this.position.add(ha.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Sa,e)}translateY(e){return this.translateOnAxis(Ca,e)}translateZ(e){return this.translateOnAxis(wa,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(_a.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?va.copy(e):va.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),ya.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_a.lookAt(ya,va,this.up):_a.lookAt(va,ya,this.up),this.quaternion.setFromRotationMatrix(_a),r&&(_a.extractRotation(r.matrixWorld),ga.setFromRotationMatrix(_a),this.quaternion.premultiply(ga.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(ei(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ta),Da.child=e,this.dispatchEvent(Da),Da.child=null):ei(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Ea),Oa.child=e,this.dispatchEvent(Oa),Oa.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),_a.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),_a.multiply(e.parent.matrixWorld)),e.applyMatrix4(_a),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ta),Da.child=e,this.dispatchEvent(Da),Da.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ya,e,ba),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ya,xa,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};ka.DEFAULT_UP=new W(0,1,0),ka.DEFAULT_MATRIX_AUTO_UPDATE=!0,ka.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Aa=class extends ka{constructor(){super(),this.isGroup=!0,this.type=`Group`}},ja={type:`move`},Ma=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Aa,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Aa,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Aa,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ja)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Aa;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Na={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Pa={h:0,s:0,l:0},Fa={h:0,s:0,l:0};function Ia(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var K=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=zr){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Vi.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Vi.workingColorSpace){return this.r=e,this.g=t,this.b=n,Vi.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Vi.workingColorSpace){if(e=di(e,1),t=ui(t,0,1),n=ui(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Ia(i,r,e+1/3),this.g=Ia(i,r,e),this.b=Ia(i,r,e-1/3)}return Vi.colorSpaceToWorking(this,r),this}setStyle(e,t=zr){function n(t){t!==void 0&&parseFloat(t)<1&&H(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:H(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);H(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=zr){let n=Na[e.toLowerCase()];return n===void 0?H(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Hi(e.r),this.g=Hi(e.g),this.b=Hi(e.b),this}copyLinearToSRGB(e){return this.r=Ui(e.r),this.g=Ui(e.g),this.b=Ui(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=zr){return Vi.workingToColorSpace(La.copy(this),e),Math.round(ui(La.r*255,0,255))*65536+Math.round(ui(La.g*255,0,255))*256+Math.round(ui(La.b*255,0,255))}getHexString(e=zr){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Vi.workingColorSpace){Vi.workingToColorSpace(La.copy(this),t);let n=La.r,r=La.g,i=La.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Vi.workingColorSpace){return Vi.workingToColorSpace(La.copy(this),t),e.r=La.r,e.g=La.g,e.b=La.b,e}getStyle(e=zr){Vi.workingToColorSpace(La.copy(this),e);let t=La.r,n=La.g,r=La.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Pa),this.setHSL(Pa.h+e,Pa.s+t,Pa.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Pa),e.getHSL(Fa);let n=mi(Pa.h,Fa.h,t),r=mi(Pa.s,Fa.s,t),i=mi(Pa.l,Fa.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},La=new K;K.NAMES=Na;var Ra=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new K(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},za=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new K(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ba=class extends ka{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new fa,this.environmentIntensity=1,this.environmentRotation=new fa,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Va=new W,Ha=new W,Ua=new W,Wa=new W,Ga=new W,Ka=new W,qa=new W,Ja=new W,Ya=new W,Xa=new W,Za=new Qi,Qa=new Qi,$a=new Qi,eo=class e{constructor(e=new W,t=new W,n=new W){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Va.subVectors(e,t),r.cross(Va);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Va.subVectors(r,t),Ha.subVectors(n,t),Ua.subVectors(e,t);let a=Va.dot(Va),o=Va.dot(Ha),s=Va.dot(Ua),c=Ha.dot(Ha),l=Ha.dot(Ua),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Wa)!==null&&Wa.x>=0&&Wa.y>=0&&Wa.x+Wa.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Wa)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Wa.x),s.addScaledVector(a,Wa.y),s.addScaledVector(o,Wa.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Za.setScalar(0),Qa.setScalar(0),$a.setScalar(0),Za.fromBufferAttribute(e,t),Qa.fromBufferAttribute(e,n),$a.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Za,i.x),a.addScaledVector(Qa,i.y),a.addScaledVector($a,i.z),a}static isFrontFacing(e,t,n,r){return Va.subVectors(n,t),Ha.subVectors(e,t),Va.cross(Ha).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Va.subVectors(this.c,this.b),Ha.subVectors(this.a,this.b),Va.cross(Ha).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Ga.subVectors(r,n),Ka.subVectors(i,n),Ja.subVectors(e,n);let s=Ga.dot(Ja),c=Ka.dot(Ja);if(s<=0&&c<=0)return t.copy(n);Ya.subVectors(e,r);let l=Ga.dot(Ya),u=Ka.dot(Ya);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Ga,a);Xa.subVectors(e,i);let f=Ga.dot(Xa),p=Ka.dot(Xa);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Ka,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return qa.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(qa,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Ga,a).addScaledVector(Ka,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},to=class{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ro.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ro.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ro.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,ro):ro.fromBufferAttribute(r,t),ro.applyMatrix4(e.matrixWorld),this.expandByPoint(ro);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),io.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),io.copy(e.boundingBox)),io.applyMatrix4(e.matrixWorld),this.union(io)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ro),ro.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(fo),po.subVectors(this.max,fo),ao.subVectors(e.a,fo),oo.subVectors(e.b,fo),so.subVectors(e.c,fo),co.subVectors(oo,ao),lo.subVectors(so,oo),uo.subVectors(ao,so);let t=[0,-co.z,co.y,0,-lo.z,lo.y,0,-uo.z,uo.y,co.z,0,-co.x,lo.z,0,-lo.x,uo.z,0,-uo.x,-co.y,co.x,0,-lo.y,lo.x,0,-uo.y,uo.x,0];return!go(t,ao,oo,so,po)||(t=[1,0,0,0,1,0,0,0,1],!go(t,ao,oo,so,po))?!1:(mo.crossVectors(co,lo),t=[mo.x,mo.y,mo.z],go(t,ao,oo,so,po))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ro).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ro).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(no[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),no[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),no[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),no[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),no[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),no[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),no[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),no[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(no)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},no=[new W,new W,new W,new W,new W,new W,new W,new W],ro=new W,io=new to,ao=new W,oo=new W,so=new W,co=new W,lo=new W,uo=new W,fo=new W,po=new W,mo=new W,ho=new W;function go(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){ho.fromArray(e,a);let o=i.x*Math.abs(ho.x)+i.y*Math.abs(ho.y)+i.z*Math.abs(ho.z),s=t.dot(ho),c=n.dot(ho),l=r.dot(ho);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var _o=new W,vo=new U,yo=0,bo=class extends ii{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:yo++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Wr,this.updateRanges=[],this.gpuType=Mn,this.version=0,this._normalizationScale=e===void 0?void 0:ki(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)vo.fromBufferAttribute(this,t),vo.applyMatrix3(e),this.setXY(t,vo.x,vo.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)_o.fromBufferAttribute(this,t),_o.applyMatrix3(e),this.setXYZ(t,_o.x,_o.y,_o.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)_o.fromBufferAttribute(this,t),_o.applyMatrix4(e),this.setXYZ(t,_o.x,_o.y,_o.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_o.fromBufferAttribute(this,t),_o.applyNormalMatrix(e),this.setXYZ(t,_o.x,_o.y,_o.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_o.fromBufferAttribute(this,t),_o.transformDirection(e),this.setXYZ(t,_o.x,_o.y,_o.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?Ai(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ji(e,this.array):Math.round(e*t)}},xo=class extends bo{constructor(e,t,n){super(new Uint16Array(e),t,n)}},So=class extends bo{constructor(e,t,n){super(new Uint32Array(e),t,n)}},Co=class extends bo{constructor(e,t,n){super(new Float32Array(e),t,n)}},wo=new to,To=new W,Eo=new W,Do=class{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?wo.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;To.subVectors(e,this.center);let t=To.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(To,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Eo.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(To.copy(e.center).add(Eo)),this.expandByPoint(To.copy(e.center).sub(Eo))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Oo=0,ko=new G,Ao=new ka,jo=new W,Mo=new to,No=new to,Po=new W,Fo=class e extends ii{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Oo++}),this.uuid=li(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(qr(e)?So:xo)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Ii().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ko.makeRotationFromQuaternion(e),this.applyMatrix4(ko),this}rotateX(e){return ko.makeRotationX(e),this.applyMatrix4(ko),this}rotateY(e){return ko.makeRotationY(e),this.applyMatrix4(ko),this}rotateZ(e){return ko.makeRotationZ(e),this.applyMatrix4(ko),this}translate(e,t,n){return ko.makeTranslation(e,t,n),this.applyMatrix4(ko),this}scale(e,t,n){return ko.makeScale(e,t,n),this.applyMatrix4(ko),this}lookAt(e){return Ao.lookAt(e),Ao.updateMatrix(),this.applyMatrix4(Ao.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(jo).negate(),this.translate(jo.x,jo.y,jo.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new Co(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&H(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new to);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)ei(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Mo.setFromBufferAttribute(n),this.morphTargetsRelative?(Po.addVectors(this.boundingBox.min,Mo.min),this.boundingBox.expandByPoint(Po),Po.addVectors(this.boundingBox.max,Mo.max),this.boundingBox.expandByPoint(Po)):(this.boundingBox.expandByPoint(Mo.min),this.boundingBox.expandByPoint(Mo.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ei(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Do);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)ei(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new W,1/0);else if(e){let n=this.boundingSphere.center;if(Mo.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];No.setFromBufferAttribute(n),this.morphTargetsRelative?(Po.addVectors(Mo.min,No.min),Mo.expandByPoint(Po),Po.addVectors(Mo.max,No.max),Mo.expandByPoint(Po)):(Mo.expandByPoint(No.min),Mo.expandByPoint(No.max))}Mo.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Po.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Po));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Po.fromBufferAttribute(a,t),o&&(jo.fromBufferAttribute(e,t),Po.add(jo)),r=Math.max(r,n.distanceToSquared(Po))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&ei(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ei(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new bo(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new W,s[e]=new W;let l=new W,u=new W,d=new W,f=new U,p=new U,m=new U,h=new W,g=new W;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new W,b=new W,x=new W,S=new W;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new bo(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new W,i=new W,a=new W,o=new W,s=new W,c=new W,l=new W,u=new W;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Po.fromBufferAttribute(e,t),Po.normalize(),e.setXYZ(t,Po.x,Po.y,Po.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new bo(a,r,i)}if(this.index===null)return H(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Io=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=Wr,this.updateRanges=[],this.version=0,this.uuid=li()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Lo(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Lo(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Lo(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=li()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var Ro=new W,zo=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:ki(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Ro.fromBufferAttribute(this,t),Ro.applyMatrix4(e),this.setXYZ(t,Ro.x,Ro.y,Ro.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ro.fromBufferAttribute(this,t),Ro.applyNormalMatrix(e),this.setXYZ(t,Ro.x,Ro.y,Ro.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ro.fromBufferAttribute(this,t),Ro.transformDirection(e),this.setXYZ(t,Ro.x,Ro.y,Ro.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){Qr(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new bo(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Qr(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?Ai(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ji(e,this.data.array):Math.round(e*t)}},Bo=new W,Vo=new W,Ho=new Ii,Uo=class{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Bo.subVectors(n,t).cross(Vo.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Bo),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Ho.getNormalMatrix(e),r=this.coplanarPoint(Bo).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Wo=0,Go=class extends ii{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Wo++}),this.uuid=li(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new K(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ur,this.stencilZFail=Ur,this.stencilZPass=Ur,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){H(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?H(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new K().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Uo().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new U().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new U().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Ko=class extends Go{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new K(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},qo,Jo=new W,Yo=new W,Xo=new W,Zo=new U,Qo=new U,$o=new G,es=new W,ts=new W,ns=new W,rs=new U,is=new U,as=new U,os=class extends ka{constructor(e=new Ko){if(super(),this.isSprite=!0,this.type=`Sprite`,qo===void 0){qo=new Fo;let e=new Io(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);qo.setIndex([0,1,2,0,2,3]),qo.setAttribute(`position`,new zo(e,3,0,!1)),qo.setAttribute(`uv`,new zo(e,2,3,!1))}this.geometry=qo,this.material=e,this.center=new U(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&ei(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),Yo.setFromMatrixScale(this.matrixWorld),$o.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Xo.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Yo.multiplyScalar(-Xo.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;ss(es.set(-.5,-.5,0),Xo,a,Yo,r,i),ss(ts.set(.5,-.5,0),Xo,a,Yo,r,i),ss(ns.set(.5,.5,0),Xo,a,Yo,r,i),rs.set(0,0),is.set(1,0),as.set(1,1);let o=e.ray.intersectTriangle(es,ts,ns,!1,Jo);if(o===null&&(ss(ts.set(-.5,.5,0),Xo,a,Yo,r,i),is.set(0,1),o=e.ray.intersectTriangle(es,ns,ts,!1,Jo),o===null))return;let s=e.ray.origin.distanceTo(Jo);s<e.near||s>e.far||t.push({distance:s,point:Jo.clone(),uv:eo.getInterpolation(Jo,es,ts,ns,rs,is,as,new U),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function ss(e,t,n,r,i,a){Zo.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?Qo.copy(Zo):(Qo.x=a*Zo.x-i*Zo.y,Qo.y=i*Zo.x+a*Zo.y),e.copy(t),e.x+=Qo.x,e.y+=Qo.y,e.applyMatrix4($o)}var cs=new W,ls=new W,us=new W,ds=new W,fs=class{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,cs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=cs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(cs.copy(this.origin).addScaledVector(this.direction,t),cs.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ls.copy(e).add(t).multiplyScalar(.5),us.copy(t).sub(e).normalize(),ds.copy(this.origin).sub(ls);let i=e.distanceTo(t)*.5,a=-this.direction.dot(us),o=ds.dot(this.direction),s=-ds.dot(us),c=ds.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ls).addScaledVector(us,d),f}intersectSphere(e,t){if(e.radius<0)return null;cs.subVectors(e.center,this.origin);let n=cs.dot(this.direction),r=cs.dot(cs)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,cs)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,ee=C/w,F=1/w,te=T-P*D,ne=E-ee*D,re=O-P*A,ie=k-ee*A,I=j-P*N,ae=M-ee*N,oe=I*ie-ae*re,se=te*ae-ne*I,ce=re*ne-ie*te;if(r){if(oe<0||se<0||ce<0)return null}else if((oe<0||se<0||ce<0)&&(oe>0||se>0||ce>0))return null;let le=oe+se+ce;if(le===0)return null;let ue=F*(oe*D+se*A+ce*N);return(le>0?ue<0:ue>0)?null:this.at(ue/le,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ps=class extends Go{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fa,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ms=new G,hs=new fs,gs=new Do,_s=new W,vs=new W,ys=new W,bs=new W,xs=new W,Ss=new W,Cs=new W,ws=new W,q=class extends ka{constructor(e=new Fo,t=new ps){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Ss.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(xs.fromBufferAttribute(s,e),a?Ss.addScaledVector(xs,r):Ss.addScaledVector(xs.sub(t),r))}t.add(Ss)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),gs.copy(n.boundingSphere),gs.applyMatrix4(i),hs.copy(e.ray).recast(e.near),gs.containsPoint(hs.origin)===!1&&(hs.intersectSphere(gs,_s)===null||hs.origin.distanceToSquared(_s)>(e.far-e.near)**2)||(ms.copy(i).invert(),hs.copy(e.ray).applyMatrix4(ms),(n.boundingBox===null||hs.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,hs)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Es(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Es(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Es(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Es(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Ts(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;ws.copy(s),ws.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(ws);return l<n.near||l>n.far?null:{distance:l,point:ws.clone(),object:e}}function Es(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,vs),e.getVertexPosition(c,ys),e.getVertexPosition(l,bs);let u=Ts(e,t,n,r,vs,ys,bs,Cs);if(u){let e=new W;eo.getBarycoord(Cs,vs,ys,bs,e),i&&(u.uv=eo.getInterpolatedAttribute(i,s,c,l,e,new U)),a&&(u.uv1=eo.getInterpolatedAttribute(a,s,c,l,e,new U)),o&&(u.normal=eo.getInterpolatedAttribute(o,s,c,l,e,new W),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new W,materialIndex:0};eo.getNormal(vs,ys,bs,t.normal),u.face=t,u.barycoord=e}return u}var Ds=class extends Zi{constructor(e=null,t=1,n=1,r,i,a,o,s,c=bn,l=bn,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Os=class extends bo{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ks=new G,As=new G,js=[],Ms=new to,Ns=new G,Ps=new q,Fs=new Do,Is=class extends q{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Os(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Ns)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new to),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ks),Ms.copy(e.boundingBox).applyMatrix4(ks),this.boundingBox.union(Ms)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Do),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ks),Fs.copy(e.boundingSphere).applyMatrix4(ks),this.boundingSphere.union(Fs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Ps.geometry=this.geometry,Ps.material=this.material,Ps.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Fs.copy(this.boundingSphere),Fs.applyMatrix4(n),e.ray.intersectsSphere(Fs)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ks),As.multiplyMatrices(n,ks),Ps.matrixWorld=As,Ps.raycast(e,js);for(let e=0,n=js.length;e<n;e++){let n=js[e];n.instanceId=i,n.object=this,t.push(n)}js.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Os(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ds(new Float32Array(r*this.count),r,this.count,Wn,Mn));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ls=new Do,Rs=new U(.5,.5),zs=new W,Bs=class{constructor(e=new Uo,t=new Uo,n=new Uo,r=new Uo,i=new Uo,a=new Uo){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Kr,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ls.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ls.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ls)}intersectsSprite(e){return Ls.center.set(0,0,0),Ls.radius=.7071067811865476+Rs.distanceTo(e.center),Ls.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ls)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(zs.x=r.normal.x>0?e.max.x:e.min.x,zs.y=r.normal.y>0?e.max.y:e.min.y,zs.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(zs)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Vs=new G,Hs=class e{constructor(){this.coordinateSystem=Kr,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];Vs.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Bs),n[e].setFromProjectionMatrix(Vs,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Bs),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},Us=class extends Go{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ws=new W,Gs=new W,Ks=new G,qs=new fs,Js=new Do,Ys=new W,Xs=new W,Zs=class extends ka{constructor(e=new Fo,t=new Us){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)Ws.fromBufferAttribute(t,e-1),Gs.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=Ws.distanceTo(Gs);e.setAttribute(`lineDistance`,new Co(n,1))}else H(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Js.copy(n.boundingSphere),Js.applyMatrix4(r),Js.radius+=i,e.ray.intersectsSphere(Js)===!1)return;Ks.copy(r).invert(),qs.copy(e.ray).applyMatrix4(Ks);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=Qs(this,e,qs,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=Qs(this,e,qs,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=Qs(this,e,qs,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=Qs(this,e,qs,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Qs(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(Ws.fromBufferAttribute(s,i),Gs.fromBufferAttribute(s,a),n.distanceSqToSegment(Ws,Gs,Ys,Xs)>r)return;Ys.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Ys);if(!(c<t.near||c>t.far))return{distance:c,point:Xs.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var $s=new W,ec=new W,tc=class extends Zs{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)$s.fromBufferAttribute(t,e),ec.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+$s.distanceTo(ec);e.setAttribute(`lineDistance`,new Co(n,1))}else H(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},nc=class extends Go{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new K(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},rc=new G,ic=new fs,ac=new Do,oc=new W,sc=class extends ka{constructor(e=new Fo,t=new nc){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ac.copy(n.boundingSphere),ac.applyMatrix4(r),ac.radius+=i,e.ray.intersectsSphere(ac)===!1)return;rc.copy(r).invert(),ic.copy(e.ray).applyMatrix4(rc);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);oc.fromBufferAttribute(l,n),cc(oc,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)oc.fromBufferAttribute(l,a),cc(oc,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function cc(e,t,n,r,i,a,o){let s=ic.distanceSqToPoint(e);if(s<n){let n=new W;ic.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var lc=class extends Zi{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},uc=class extends Zi{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},dc=class extends Zi{constructor(e,t,n=jn,r,i,a,o=bn,s=bn,c,l=Hn,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new qi(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},fc=class extends dc{constructor(e,t=jn,n=301,r,i,a=bn,o=bn,s,c=Hn){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},pc=class extends Zi{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},mc=class e extends Fo{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new Co(c,3)),this.setAttribute(`normal`,new Co(l,3)),this.setAttribute(`uv`,new Co(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new W;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},hc=class e extends Fo{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new W,l=new U;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new Co(a,3)),this.setAttribute(`normal`,new Co(o,3)),this.setAttribute(`uv`,new Co(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},gc=class e extends Fo{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new Co(u,3)),this.setAttribute(`normal`,new Co(d,3)),this.setAttribute(`uv`,new Co(f,2));function _(){let a=new W,_=new W,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new U,m=new W,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},_c=class e extends gc{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},vc=class e extends Fo{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new Co(i,3)),this.setAttribute(`normal`,new Co(i.slice(),3)),this.setAttribute(`uv`,new Co(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new W,r=new W,i=new W;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new W;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new W;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new W,t=new W,n=new W,r=new W,o=new U,s=new U,c=new U;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},yc=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){H(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new U:new W);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new W,r=[],i=[],a=[],o=new W,s=new G;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new W)}i[0]=new W,a[0]=new W;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(ui(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(ui(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},bc=class extends yc{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new U){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},xc=class extends bc{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Sc(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Cc=new W,wc=new W,Tc=new Sc,Ec=new Sc,Dc=new Sc,Oc=class extends yc{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new W){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(wc.subVectors(r[0],r[1]).add(r[0]),c=wc);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(Cc.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=Cc),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Tc.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),Ec.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),Dc.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Tc.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),Ec.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),Dc.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Tc.calc(s),Ec.calc(s),Dc.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new W().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function kc(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function Ac(e,t){let n=1-e;return n*n*t}function jc(e,t){return 2*(1-e)*e*t}function Mc(e,t){return e*e*t}function Nc(e,t,n,r){return Ac(e,t)+jc(e,n)+Mc(e,r)}function Pc(e,t){let n=1-e;return n*n*n*t}function Fc(e,t){let n=1-e;return 3*n*n*e*t}function Ic(e,t){return 3*(1-e)*e*e*t}function Lc(e,t){return e*e*e*t}function Rc(e,t,n,r,i){return Pc(e,t)+Fc(e,n)+Ic(e,r)+Lc(e,i)}var zc=class extends yc{constructor(e=new U,t=new U,n=new U,r=new U){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Rc(e,r.x,i.x,a.x,o.x),Rc(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Bc=class extends yc{constructor(e=new W,t=new W,n=new W,r=new W){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Rc(e,r.x,i.x,a.x,o.x),Rc(e,r.y,i.y,a.y,o.y),Rc(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Vc=class extends yc{constructor(e=new U,t=new U){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new U){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Hc=class extends yc{constructor(e=new W,t=new W){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new W){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new W){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Uc=class extends yc{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Nc(e,r.x,i.x,a.x),Nc(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Wc=class extends yc{constructor(e=new W,t=new W,n=new W){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new W){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Nc(e,r.x,i.x,a.x),Nc(e,r.y,i.y,a.y),Nc(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Gc=class extends yc{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new U){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(kc(o,s.x,c.x,l.x,u.x),kc(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new U().fromArray(n))}return this}},Kc=Object.freeze({__proto__:null,ArcCurve:xc,CatmullRomCurve3:Oc,CubicBezierCurve:zc,CubicBezierCurve3:Bc,EllipseCurve:bc,LineCurve:Vc,LineCurve3:Hc,QuadraticBezierCurve:Uc,QuadraticBezierCurve3:Wc,SplineCurve:Gc}),qc=class extends yc{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new Kc[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new Kc[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},Jc=class extends qc{constructor(e){super(),this.type=`Path`,this.currentPoint=new U,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Vc(this.currentPoint.clone(),new U(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new Uc(this.currentPoint.clone(),new U(e,t),new U(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new zc(this.currentPoint.clone(),new U(e,t),new U(n,r),new U(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Gc([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new bc(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Yc=class extends Jc{constructor(e){super(e),this.uuid=li(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new Jc().fromJSON(n))}return this}};function Xc(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=Zc(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=il(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return $c(a,o,n,s,c,l,0),o}function Zc(e,t,n,r,i){let a;if(i===Ol(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=Tl(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=Tl(i/r|0,e[i],e[i+1],a);return a&&_l(a,a.next)&&(El(a),a=a.next),a}function Qc(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(_l(n,n.next)||gl(n.prev,n,n.next)===0)){if(El(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function $c(e,t,n,r,i,a,o){if(!e)return;!o&&a&&ll(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?tl(e,r,i,a):el(e))t.push(c.i,e.i,l.i),El(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=nl(Qc(e),t),$c(e,t,n,r,i,a,2)):o===2&&rl(e,t,n,r,i,a):$c(Qc(e),t,n,r,i,a,1);break}}}function el(e){let t=e.prev,n=e,r=e.next;if(gl(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&ml(i,s,a,c,o,l,m.x,m.y)&&gl(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function tl(e,t,n,r){let i=e.prev,a=e,o=e.next;if(gl(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=dl(p,m,t,n,r),v=dl(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&ml(s,u,c,d,l,f,y.x,y.y)&&gl(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&ml(s,u,c,d,l,f,b.x,b.y)&&gl(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&ml(s,u,c,d,l,f,y.x,y.y)&&gl(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&ml(s,u,c,d,l,f,b.x,b.y)&&gl(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function nl(e,t){let n=e;do{let r=n.prev,i=n.next.next;!_l(r,i)&&vl(r,n,n.next,i)&&Sl(r,i)&&Sl(i,r)&&(t.push(r.i,n.i,i.i),El(n),El(n.next),n=e=i),n=n.next}while(n!==e);return Qc(n)}function rl(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&hl(o,e)){let s=wl(o,e);o=Qc(o,o.next),s=Qc(s,s.next),$c(o,t,n,r,i,a,0),$c(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function il(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=Zc(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(fl(o))}i.sort(al);for(let e=0;e<i.length;e++)n=ol(i[e],n);return n}function al(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function ol(e,t){let n=sl(e,t);if(!n)return t;let r=wl(n,e);return Qc(r,r.next),Qc(n,n.next)}function sl(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(_l(e,n))return n;do{if(_l(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&pl(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);Sl(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&cl(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function cl(e,t){return gl(e.prev,e,t.prev)<0&&gl(t.next,e,e.next)<0}function ll(e,t,n,r){let i=e;do i.z===0&&(i.z=dl(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,ul(i)}function ul(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function dl(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function fl(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function pl(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function ml(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&pl(e,t,n,r,i,a,o,s)}function hl(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!xl(e,t)&&(Sl(e,t)&&Sl(t,e)&&Cl(e,t)&&(gl(e.prev,e,t.prev)||gl(e,t.prev,t))||_l(e,t)&&gl(e.prev,e,e.next)>0&&gl(t.prev,t,t.next)>0)}function gl(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function _l(e,t){return e.x===t.x&&e.y===t.y}function vl(e,t,n,r){let i=bl(gl(e,t,n)),a=bl(gl(e,t,r)),o=bl(gl(n,r,e)),s=bl(gl(n,r,t));return!!(i!==a&&o!==s||i===0&&yl(e,n,t)||a===0&&yl(e,r,t)||o===0&&yl(n,e,r)||s===0&&yl(n,t,r))}function yl(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function bl(e){return e>0?1:e<0?-1:0}function xl(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&vl(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function Sl(e,t){return gl(e.prev,e,e.next)<0?gl(e,t,e.next)>=0&&gl(e,e.prev,t)>=0:gl(e,t,e.prev)<0||gl(e,e.next,t)<0}function Cl(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function wl(e,t){let n=Dl(e.i,e.x,e.y),r=Dl(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Tl(e,t,n,r){let i=Dl(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function El(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Dl(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Ol(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var kl=class{static triangulate(e,t,n=2){return Xc(e,t,n)}},Al=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];jl(e),Ml(n,e);let a=e.length;t.forEach(jl);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,Ml(n,t[e]);let o=kl.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function jl(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Ml(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var Nl=class e extends Fo{constructor(e=new Yc([new U(.5,.5),new U(-.5,.5),new U(-.5,-.5),new U(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new Co(r,3)),this.setAttribute(`uv`,new Co(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?Pl:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new W,b=new W,x=new W}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!Al.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];Al.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||ei(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new U(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new U(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let M=[],N,P=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];N=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),N[e]=A(t[e],t[r],t[i]);M.push(N),P=P.concat(N)}let ee;if(p===0)ee=Al.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);I(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];N=M[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],N[e],a);I(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}ee=Al.triangulateShape(e,t)}let F=ee.length,te=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],P[e],te):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),I(x.x,x.y,x.z)):I(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],P[t],te):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),I(x.x,x.y,x.z)):I(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);I(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],N[e],r);_?I(i.x,i.y+g[s-1].y,g[s-1].x+n):I(i.x,i.y,c+n)}}}ne(),re();function ne(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<F;e++){let n=ee[e];ae(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<F;e++){let n=ee[e];ae(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<F;e++){let t=ee[e];ae(t[2],t[1],t[0])}for(let e=0;e<F;e++){let t=ee[e];ae(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function re(){let e=r.length/3,t=0;ie(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ie(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function ie(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);oe(t+r+n,t+i+n,t+i+a,t+r+a)}}}function I(e,t,n){a.push(e),a.push(t),a.push(n)}function ae(e,t,i){se(e),se(t),se(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ce(o[0]),ce(o[1]),ce(o[2])}function oe(e,t,i,a){se(e),se(t),se(a),se(t),se(i),se(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ce(s[0]),ce(s[1]),ce(s[3]),ce(s[1]),ce(s[2]),ce(s[3])}function se(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ce(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return Fl(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Kc[i.type]().fromJSON(i)),new e(r,t.options)}},Pl={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new U(a,o),new U(s,c),new U(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new U(o,1-c),new U(l,1-d),new U(f,1-m),new U(h,1-_)]:[new U(s,1-c),new U(u,1-d),new U(p,1-m),new U(g,1-_)]}};function Fl(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var Il=class e extends vc{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Ll=class e extends Fo{constructor(e=[new U(0,-.5),new U(.5,0),new U(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=ui(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new W,d=new U,f=new W,p=new W,m=new W,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new Co(a,3)),this.setAttribute(`uv`,new Co(o,2)),this.setAttribute(`normal`,new Co(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},Rl=class e extends Fo{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new Co(p,3)),this.setAttribute(`normal`,new Co(m,3)),this.setAttribute(`uv`,new Co(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},zl=class e extends Fo{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new W,d=new W,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new Co(p,3)),this.setAttribute(`normal`,new Co(m,3)),this.setAttribute(`uv`,new Co(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Bl=class e extends Fo{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new W,f=new W,p=new W;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new Co(c,3)),this.setAttribute(`normal`,new Co(l,3)),this.setAttribute(`uv`,new Co(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Vl(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Ul(i))i.isRenderTargetTexture?(H(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(Ul(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Hl(e){let t={};for(let n=0;n<e.length;n++){let r=Vl(e[n]);for(let e in r)t[e]=r[e]}return t}function Ul(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Wl(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Gl(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Vi.workingColorSpace}var Kl={clone:Vl,merge:Hl},ql=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Jl=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Yl=class extends Go{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ql,this.fragmentShader=Jl,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Vl(e.uniforms),this.uniformsGroups=Wl(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new K().setHex(r.value);break;case`v2`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new W().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Qi().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Ii().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new G().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Xl=class extends Yl{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},J=class extends Go{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new K(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fa,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Zl=class extends J{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new U(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return ui(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new K(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new K(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new K(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return ti(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){ti(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},Ql=class extends Go{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fa,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},$l=class extends Go{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Rr,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},eu=class extends Go{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function tu(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function nu(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var ru=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},iu=class extends ru{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Fr,endingEnd:Fr}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ir:i=e,o=2*t-n;break;case Lr:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Ir:a=e,s=2*n-t;break;case Lr:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},au=class extends ru{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},ou=class extends ru{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},su=class extends ru{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=uu(n,t,g,y,r);i[p]=cu(x,o,_,b,m)}return i}};function cu(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function lu(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function uu(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=cu(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=lu(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var du=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=tu(t,this.TimeBufferType),this.values=tu(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:tu(e.times,Array),values:tu(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),nu(e.settings)&&(n.settings={inTangents:tu(e.settings.inTangents,Array),outTangents:tu(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ou(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new au(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new iu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new su(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case jr:t=this.InterpolantFactoryMethodDiscrete;break;case Mr:t=this.InterpolantFactoryMethodLinear;break;case Nr:t=this.InterpolantFactoryMethodSmooth;break;case Pr:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return H(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return jr;case this.InterpolantFactoryMethodLinear:return Mr;case this.InterpolantFactoryMethodSmooth:return Nr;case this.InterpolantFactoryMethodBezier:return Pr}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;nu(this.settings)&&(fu(this.settings.inTangents,e),fu(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;nu(this.settings)&&(pu(this.settings.inTangents,e),pu(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ei(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(ei(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){ei(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){ei(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&Jr(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){ei(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Nr,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,nu(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function fu(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function pu(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}du.prototype.ValueTypeName=``,du.prototype.TimeBufferType=Float32Array,du.prototype.ValueBufferType=Float32Array,du.prototype.DefaultInterpolation=Mr;var mu=class extends du{constructor(e,t,n){super(e,t,n)}};mu.prototype.ValueTypeName=`bool`,mu.prototype.ValueBufferType=Array,mu.prototype.DefaultInterpolation=jr,mu.prototype.InterpolantFactoryMethodLinear=void 0,mu.prototype.InterpolantFactoryMethodSmooth=void 0;var hu=class extends du{constructor(e,t,n,r){super(e,t,n,r)}};hu.prototype.ValueTypeName=`color`;var gu=class extends du{constructor(e,t,n,r){super(e,t,n,r)}};gu.prototype.ValueTypeName=`number`;var _u=class extends ru{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Ni.slerpFlat(i,0,a,c-o,a,c,s);return i}},vu=class extends du{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new _u(this.times,this.values,this.getValueSize(),e)}};vu.prototype.ValueTypeName=`quaternion`,vu.prototype.InterpolantFactoryMethodSmooth=void 0;var yu=class extends du{constructor(e,t,n){super(e,t,n)}};yu.prototype.ValueTypeName=`string`,yu.prototype.ValueBufferType=Array,yu.prototype.DefaultInterpolation=jr,yu.prototype.InterpolantFactoryMethodLinear=void 0,yu.prototype.InterpolantFactoryMethodSmooth=void 0;var bu=class extends du{constructor(e,t,n,r){super(e,t,n,r)}};bu.prototype.ValueTypeName=`vector`;var xu=class extends ka{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new K(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Su=class extends xu{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(ka.DEFAULT_UP),this.updateMatrix(),this.groundColor=new K(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Cu=new G,wu=new W,Tu=new W,Eu=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new U(512,512),this.mapType=En,this.map=null,this.mapPass=null,this.matrix=new G,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Bs,this._frameExtents=new U(1,1),this._viewportCount=1,this._viewports=[new Qi(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;wu.setFromMatrixPosition(e.matrixWorld),t.position.copy(wu),Tu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Tu),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Cu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Cu,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Cu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Du=new W,Ou=new Ni,ku=new W,Au=class extends ka{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new G,this.projectionMatrix=new G,this.projectionMatrixInverse=new G,this.coordinateSystem=Kr,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Du,Ou,ku),ku.x===1&&ku.y===1&&ku.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Du,Ou,ku.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Du,Ou,ku),ku.x===1&&ku.y===1&&ku.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Du,Ou,ku.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},ju=new W,Mu=new U,Nu=new U,Pu=class extends Au{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ci*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(si*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ci*2*Math.atan(Math.tan(si*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ju.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ju.x,ju.y).multiplyScalar(-e/ju.z),ju.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ju.x,ju.y).multiplyScalar(-e/ju.z)}getViewSize(e,t){return this.getViewBounds(e,Mu,Nu),t.subVectors(Nu,Mu)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(si*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Fu=class extends Eu{constructor(){super(new Pu(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=ci*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Iu=class extends xu{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(ka.DEFAULT_UP),this.updateMatrix(),this.target=new ka,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new Fu}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},Lu=class extends Eu{constructor(){super(new Pu(90,1,.5,500)),this.isPointLightShadow=!0}},Ru=class extends xu{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new Lu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},zu=class extends Au{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Bu=class extends Eu{constructor(){super(new zu(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Vu=class extends xu{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(ka.DEFAULT_UP),this.updateMatrix(),this.target=new ka,this.shadow=new Bu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Hu=-90,Uu=1,Wu=class extends ka{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Pu(Hu,Uu,e,t);r.layers=this.layers,this.add(r);let i=new Pu(Hu,Uu,e,t);i.layers=this.layers,this.add(i);let a=new Pu(Hu,Uu,e,t);a.layers=this.layers,this.add(a);let o=new Pu(Hu,Uu,e,t);o.layers=this.layers,this.add(o);let s=new Pu(Hu,Uu,e,t);s.layers=this.layers,this.add(s);let c=new Pu(Hu,Uu,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Gu=class extends Pu{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Ku=`\\[\\]\\.:\\/`,qu=RegExp(`[\\[\\]\\.:\\/]`,`g`),Ju=`[^\\[\\]\\.:\\/]`,Yu=`[^`+Ku.replace(`\\.`,``)+`]`,Xu=`((?:WC+[\\/:])*)`.replace(`WC`,Ju),Zu=`(WCOD+)?`.replace(`WCOD`,Yu),Qu=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Ju),$u=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Ju),ed=RegExp(`^`+Xu+Zu+Qu+$u+`$`),td=[`material`,`materials`,`bones`,`map`],nd=class{constructor(e,t,n){let r=n||rd.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},rd=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(qu,``)}static parseTrackName(e){let t=ed.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);td.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){H(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){ei(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){ei(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){ei(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){ei(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){ei(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){ei(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){ei(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){ei(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){ei(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){ei(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};rd.Composite=nd,rd.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},rd.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},rd.prototype.GetterByBindingType=[rd.prototype._getValue_direct,rd.prototype._getValue_array,rd.prototype._getValue_arrayElement,rd.prototype._getValue_toArray],rd.prototype.SetterByBindingTypeAndVersioning=[[rd.prototype._setValue_direct,rd.prototype._setValue_direct_setNeedsUpdate,rd.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[rd.prototype._setValue_array,rd.prototype._setValue_array_setNeedsUpdate,rd.prototype._setValue_array_setMatrixWorldNeedsUpdate],[rd.prototype._setValue_arrayElement,rd.prototype._setValue_arrayElement_setNeedsUpdate,rd.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[rd.prototype._setValue_fromArray,rd.prototype._setValue_fromArray_setNeedsUpdate,rd.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var id=class e{constructor(e){this.value=e}clone(){return new e(this.value.clone===void 0?this.value:this.value.clone())}};(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});function ad(e,t,n,r){let i=od(r);switch(n){case zn:return e*t;case Wn:case Gn:return e*t/i.components*i.byteLength;case Kn:case qn:return e*t*2/i.components*i.byteLength;case Bn:return e*t*3/i.components*i.byteLength;case Vn:case Jn:return e*t*4/i.components*i.byteLength;case Yn:case Xn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Zn:case Qn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case er:case nr:return Math.max(e,16)*Math.max(t,8)/4;case $n:case tr:return Math.max(e,8)*Math.max(t,8)/2;case rr:case ir:case or:case sr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ar:case cr:case lr:case ur:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case dr:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case fr:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case pr:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case mr:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case hr:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case gr:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case _r:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case vr:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case yr:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case br:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case xr:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Sr:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Cr:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case wr:case Tr:case Er:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Dr:case Or:return Math.ceil(e/4)*Math.ceil(t/4)*8;case kr:case Ar:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function od(e){switch(e){case En:case Dn:return{byteLength:1,components:1};case kn:case On:case Nn:return{byteLength:2,components:1};case Pn:case Fn:return{byteLength:2,components:4};case jn:case An:case Mn:return{byteLength:4,components:1};case Ln:case Rn:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?H(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function sd(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function cd(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var ld={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Y={common:{diffuse:{value:new K(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ii},alphaMap:{value:null},alphaMapTransform:{value:new Ii},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ii}},envmap:{envMap:{value:null},envMapRotation:{value:new Ii},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ii}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ii}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ii},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ii},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ii},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ii}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ii}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ii}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new K(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new K(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ii},alphaTest:{value:0},uvTransform:{value:new Ii}},sprite:{diffuse:{value:new K(0xffffff)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ii},alphaMap:{value:null},alphaMapTransform:{value:new Ii},alphaTest:{value:0}}},ud={basic:{uniforms:Hl([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:ld.meshbasic_vert,fragmentShader:ld.meshbasic_frag},lambert:{uniforms:Hl([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new K(0)},envMapIntensity:{value:1}}]),vertexShader:ld.meshlambert_vert,fragmentShader:ld.meshlambert_frag},phong:{uniforms:Hl([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new K(0)},specular:{value:new K(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ld.meshphong_vert,fragmentShader:ld.meshphong_frag},standard:{uniforms:Hl([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new K(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ld.meshphysical_vert,fragmentShader:ld.meshphysical_frag},toon:{uniforms:Hl([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new K(0)}}]),vertexShader:ld.meshtoon_vert,fragmentShader:ld.meshtoon_frag},matcap:{uniforms:Hl([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:ld.meshmatcap_vert,fragmentShader:ld.meshmatcap_frag},points:{uniforms:Hl([Y.points,Y.fog]),vertexShader:ld.points_vert,fragmentShader:ld.points_frag},dashed:{uniforms:Hl([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ld.linedashed_vert,fragmentShader:ld.linedashed_frag},depth:{uniforms:Hl([Y.common,Y.displacementmap]),vertexShader:ld.depth_vert,fragmentShader:ld.depth_frag},normal:{uniforms:Hl([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:ld.meshnormal_vert,fragmentShader:ld.meshnormal_frag},sprite:{uniforms:Hl([Y.sprite,Y.fog]),vertexShader:ld.sprite_vert,fragmentShader:ld.sprite_frag},background:{uniforms:{uvTransform:{value:new Ii},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ld.background_vert,fragmentShader:ld.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ii}},vertexShader:ld.backgroundCube_vert,fragmentShader:ld.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ld.cube_vert,fragmentShader:ld.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ld.equirect_vert,fragmentShader:ld.equirect_frag},distance:{uniforms:Hl([Y.common,Y.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ld.distance_vert,fragmentShader:ld.distance_frag},shadow:{uniforms:Hl([Y.lights,Y.fog,{color:{value:new K(0)},opacity:{value:1}}]),vertexShader:ld.shadow_vert,fragmentShader:ld.shadow_frag}};ud.physical={uniforms:Hl([ud.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ii},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ii},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ii},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ii},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ii},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ii},sheen:{value:0},sheenColor:{value:new K(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ii},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ii},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ii},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ii},attenuationDistance:{value:0},attenuationColor:{value:new K(0)},specularColor:{value:new K(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ii},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ii},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ii}}]),vertexShader:ld.meshphysical_vert,fragmentShader:ld.meshphysical_frag};var dd={r:0,b:0,g:0},fd=new G,pd=new Ii;pd.set(-1,0,0,0,1,0,0,0,1);function md(e,t,n,r,i,a){let o=new K(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new q(new mc(1,1,1),new Yl({name:`BackgroundCubeMaterial`,uniforms:Vl(ud.backgroundCube.uniforms),vertexShader:ud.backgroundCube.vertexShader,fragmentShader:ud.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(fd.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(pd),l.material.toneMapped=Vi.getTransfer(i.colorSpace)!==Hr,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new q(new Rl(2,2),new Yl({name:`BackgroundMaterial`,uniforms:Vl(ud.background.uniforms),vertexShader:ud.background.vertexShader,fragmentShader:ud.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Vi.getTransfer(i.colorSpace)!==Hr,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(dd,Gl(e)),n.buffers.color.setClear(dd.r,dd.g,dd.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function hd(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function gd(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function _d(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(H(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&H(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&H(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function vd(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Uo,s=new Ii,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var yd=class extends ea{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new lc(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new mc(5,5,5),i=new Yl({name:`CubemapFromEquirect`,uniforms:Vl(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new q(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Cn),new Wu(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},bd=256,xd=3,Sd=20,Cd=256,wd=16,Td=3,Ed=new W,Dd=new K,Od=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Wu(1,10,null),this._boxMesh=new q(new mc(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Ed}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Dd));let h=new Wu(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Fd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Pd(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(bd,Di(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?bd:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=kd(e,!1,!1),n=Math.log2(e)-xd;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=kd(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Fd()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Pd()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=jd(),this._integrationMaterial=Md());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/wd);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-Td)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Cd*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Nd());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function kd(e,t,n){return new yd(e,{minFilter:Tn,generateMipmaps:t,type:Nn,colorSpace:Br,depthBuffer:n})}function Ad(e,t,n){return new Yl({name:e,uniforms:t,vertexShader:ld.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function jd(){return Ad(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Cd}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Md(){return Ad(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:wd}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Nd(){return Ad(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Sd}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Pd(){return Ad(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Fd(){return Ad(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Id(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new yd(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Od(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Od(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Ld(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&ti(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Rd(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?So:xo)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function zd(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function Bd(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:ei(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Vd(e,t,n){let r=new WeakMap,i=new Qi;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new ta(h,p,m,u);g.type=Mn,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new U(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Hd(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var Ud={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Wd(e,t,n,r,i,a){let o=new ea(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Fo;u.setAttribute(`position`,new Co([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new Co([0,2,0,0,2,0],2));let d=new Xl({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new q(u,d),p=new zu(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new ea(t,n,{type:Nn,depthBuffer:!1,stencilBuffer:!1}),c=new ea(t,n,{type:Nn,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new dc(t,n),a===!0&&(l.format=Un,l.type=In)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},Vi.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Ud[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var Gd=new Zi,Kd=new dc(1,1),qd=new fc(1),Jd=new ta,Yd=new na,Xd=new lc,Zd=[],Qd=[],$d=new Float32Array(16),ef=new Float32Array(9),tf=new Float32Array(4);function nf(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=Zd[i];if(a===void 0&&(a=new Float32Array(i),Zd[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function rf(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function af(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function of(e,t){let n=Qd[t];n===void 0&&(n=new Int32Array(t),Qd[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function sf(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function cf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(rf(n,t))return;e.uniform2fv(this.addr,t),af(n,t)}}function lf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(rf(n,t))return;e.uniform3fv(this.addr,t),af(n,t)}}function uf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(rf(n,t))return;e.uniform4fv(this.addr,t),af(n,t)}}function df(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(rf(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),af(n,t)}else{if(rf(n,r))return;tf.set(r),e.uniformMatrix2fv(this.addr,!1,tf),af(n,r)}}function ff(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(rf(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),af(n,t)}else{if(rf(n,r))return;ef.set(r),e.uniformMatrix3fv(this.addr,!1,ef),af(n,r)}}function pf(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(rf(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),af(n,t)}else{if(rf(n,r))return;$d.set(r),e.uniformMatrix4fv(this.addr,!1,$d),af(n,r)}}function mf(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function hf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(rf(n,t))return;e.uniform2iv(this.addr,t),af(n,t)}}function gf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(rf(n,t))return;e.uniform3iv(this.addr,t),af(n,t)}}function _f(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(rf(n,t))return;e.uniform4iv(this.addr,t),af(n,t)}}function vf(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function yf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(rf(n,t))return;e.uniform2uiv(this.addr,t),af(n,t)}}function bf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(rf(n,t))return;e.uniform3uiv(this.addr,t),af(n,t)}}function xf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(rf(n,t))return;e.uniform4uiv(this.addr,t),af(n,t)}}function Sf(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Cf(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Sf(Kd):Gd,n.setTexture2D(t||a,i)}function wf(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Yd,i)}function Tf(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Sf(qd):Xd,n.setTextureCube(t||a,i)}function Ef(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Jd,i)}function Df(e){switch(e){case 5126:return sf;case 35664:return cf;case 35665:return lf;case 35666:return uf;case 35674:return df;case 35675:return ff;case 35676:return pf;case 5124:case 35670:return mf;case 35667:case 35671:return hf;case 35668:case 35672:return gf;case 35669:case 35673:return _f;case 5125:return vf;case 36294:return yf;case 36295:return bf;case 36296:return xf;case 35678:case 36198:case 36298:case 36306:case 35682:return Cf;case 35679:case 36299:case 36307:return wf;case 35680:case 36300:case 36308:case 36293:return Tf;case 36289:case 36303:case 36311:case 36292:return Ef}}function Of(e,t){e.uniform1fv(this.addr,t)}function kf(e,t){let n=nf(t,this.size,2);e.uniform2fv(this.addr,n)}function Af(e,t){let n=nf(t,this.size,3);e.uniform3fv(this.addr,n)}function jf(e,t){let n=nf(t,this.size,4);e.uniform4fv(this.addr,n)}function Mf(e,t){let n=nf(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Nf(e,t){let n=nf(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Pf(e,t){let n=nf(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Ff(e,t){e.uniform1iv(this.addr,t)}function If(e,t){e.uniform2iv(this.addr,t)}function Lf(e,t){e.uniform3iv(this.addr,t)}function Rf(e,t){e.uniform4iv(this.addr,t)}function zf(e,t){e.uniform1uiv(this.addr,t)}function Bf(e,t){e.uniform2uiv(this.addr,t)}function Vf(e,t){e.uniform3uiv(this.addr,t)}function Hf(e,t){e.uniform4uiv(this.addr,t)}function Uf(e,t,n){let r=this.cache,i=t.length,a=of(n,i);rf(r,a)||(e.uniform1iv(this.addr,a),af(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Sf(Kd):Gd;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Wf(e,t,n){let r=this.cache,i=t.length,a=of(n,i);rf(r,a)||(e.uniform1iv(this.addr,a),af(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Yd,a[e])}function Gf(e,t,n){let r=this.cache,i=t.length,a=of(n,i);rf(r,a)||(e.uniform1iv(this.addr,a),af(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Sf(qd):Xd;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Kf(e,t,n){let r=this.cache,i=t.length,a=of(n,i);rf(r,a)||(e.uniform1iv(this.addr,a),af(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Jd,a[e])}function qf(e){switch(e){case 5126:return Of;case 35664:return kf;case 35665:return Af;case 35666:return jf;case 35674:return Mf;case 35675:return Nf;case 35676:return Pf;case 5124:case 35670:return Ff;case 35667:case 35671:return If;case 35668:case 35672:return Lf;case 35669:case 35673:return Rf;case 5125:return zf;case 36294:return Bf;case 36295:return Vf;case 36296:return Hf;case 35678:case 36198:case 36298:case 36306:case 35682:return Uf;case 35679:case 36299:case 36307:return Wf;case 35680:case 36300:case 36308:case 36293:return Gf;case 36289:case 36303:case 36311:case 36292:return Kf}}var Jf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Df(t.type)}},Yf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=qf(t.type)}},Xf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Zf=/(\w+)(\])?(\[|\.)?/g;function Qf(e,t){e.seq.push(t),e.map[t.id]=t}function $f(e,t,n){let r=e.name,i=r.length;for(Zf.lastIndex=0;;){let a=Zf.exec(r),o=Zf.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Qf(n,l===void 0?new Jf(s,e,t):new Yf(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Xf(s),Qf(n,e)),n=e}}}var ep=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);$f(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function tp(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var np=37297,rp=0;function ip(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var ap=new Ii;function op(e){Vi._getMatrix(ap,Vi.workingColorSpace,e);let t=`mat3( ${ap.elements.map(e=>e.toFixed(4))} )`;switch(Vi.getTransfer(e)){case Vr:return[t,`LinearTransferOETF`];case Hr:return[t,`sRGBTransferOETF`];default:return H(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function sp(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+ip(e.getShaderSource(t),r)}return i}function cp(e,t){let n=op(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var lp={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function up(e,t){let n=lp[t];return n===void 0?(H(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var dp=new W;function fp(){return Vi.getLuminanceCoefficients(dp),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${dp.x.toFixed(4)}, ${dp.y.toFixed(4)}, ${dp.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function pp(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(gp).join(`
`)}function mp(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function hp(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function gp(e){return e!==``}function _p(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function vp(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var yp=/^[ \t]*#include +<([\w\d./]+)>/gm;function bp(e){return e.replace(yp,xp)}function xp(e,t){let n=ld[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return bp(n)}var Sp=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Cp(e){return e.replace(Sp,wp)}function wp(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Tp(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Ep={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Dp(e){return Ep[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Op={302:`ENVMAP_MODE_REFRACTION`};function kp(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Op[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Ap={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function jp(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Ap[e.combine]||`ENVMAP_BLENDING_NONE`}function Mp(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Dp(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=kp(n),d=jp(n),f=pp(n),p=mp(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(gp).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(gp).join(`
`),g.length>0&&(g+=`
`)):(h=[Tp(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(gp).join(`
`),g=[Tp(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:ld.tonemapping_pars_fragment,n.toneMapping===0?``:up(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,ld.colorspace_pars_fragment,cp(`linearToOutputTexel`,n.outputColorSpace),fp(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(gp).join(`
`)),o=bp(o),o=_p(o,n),o=vp(o,n),s=bp(s),s=_p(s,n),s=vp(s,n),o=Cp(o),s=Cp(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=tp(i,i.VERTEX_SHADER,v),x=tp(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=sp(i,b,`vertex`),n=sp(i,x,`fragment`);ei(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):H(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new ep(i,m),w=hp(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,np)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=rp++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var Np=0,Pp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Fp(e),t.set(e,n)),n}},Fp=class{constructor(e){this.id=Np++,this.code=e,this.usedTimes=0}};function Ip(e){return e===1030||e===37490||e===36285}function Lp(e,t,n,r,i,a){let o=new pa,s=new Pp,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&H(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=ud[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,ee=!!i.matcap,F=!!b,te=F&&b.isPMREMTexture===!0,ne=!!i.aoMap,re=!!i.lightMap,ie=!!i.bumpMap&&i.wireframe===!1,I=!!i.normalMap,ae=!!i.displacementMap,oe=!!i.emissiveMap,se=!!i.metalnessMap,ce=!!i.roughnessMap,le=i.anisotropy>0,ue=i.clearcoat>0,de=i.diffuseRoughness>0,L=i.dispersion>0,fe=i.retroreflectivity>0,pe=i.iridescence>0,me=i.sheen>0,he=i.transmission>0,ge=le&&!!i.anisotropyMap,_e=ue&&!!i.clearcoatMap,ve=ue&&!!i.clearcoatNormalMap,ye=ue&&!!i.clearcoatRoughnessMap,be=de&&!!i.diffuseRoughnessMap,R=pe&&!!i.iridescenceMap,xe=pe&&!!i.iridescenceThicknessMap,Se=me&&!!i.sheenColorMap,Ce=me&&!!i.sheenRoughnessMap,z=!!i.specularMap,we=!!i.specularColorMap,Te=!!i.specularIntensityMap,B=he&&!!i.transmissionMap,V=he&&!!i.thicknessMap,Ee=!!i.gradientMap,De=!!i.alphaMap,Oe=i.alphaTest>0,ke=!!i.alphaHash,Ae=!!i.extensions,je=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(je=e.toneMapping);let Me=te?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Ne={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Vi.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:ee,envMap:F,envMapMode:F&&b.mapping,envMapPMREM:te,envMapMaxLod:te?Me.length-1:null,envMapSize:te?Me[0].width:null,aoMap:ne,lightMap:re,bumpMap:ie,normalMap:I,displacementMap:ae,emissiveMap:oe,normalMapObjectSpace:I&&i.normalMapType===1,normalMapTangentSpace:I&&i.normalMapType===0,packedNormalMap:I&&i.normalMapType===0&&Ip(i.normalMap.format),metalnessMap:se,roughnessMap:ce,anisotropy:le,anisotropyMap:ge,clearcoat:ue,clearcoatMap:_e,clearcoatNormalMap:ve,clearcoatRoughnessMap:ye,diffuseRoughness:de,diffuseRoughnessMap:be,dispersion:L,retroreflection:fe,iridescence:pe,iridescenceMap:R,iridescenceThicknessMap:xe,sheen:me,sheenColorMap:Se,sheenRoughnessMap:Ce,specularMap:z,specularColorMap:we,specularIntensityMap:Te,transmission:he,transmissionMap:B,thicknessMap:V,gradientMap:Ee,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:De,alphaTest:Oe,alphaHash:ke,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:ne&&p(i.aoMap.channel),lightMapUv:re&&p(i.lightMap.channel),bumpMapUv:ie&&p(i.bumpMap.channel),normalMapUv:I&&p(i.normalMap.channel),displacementMapUv:ae&&p(i.displacementMap.channel),emissiveMapUv:oe&&p(i.emissiveMap.channel),metalnessMapUv:se&&p(i.metalnessMap.channel),roughnessMapUv:ce&&p(i.roughnessMap.channel),anisotropyMapUv:ge&&p(i.anisotropyMap.channel),clearcoatMapUv:_e&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ve&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ye&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:be&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:R&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:xe&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:Ce&&p(i.sheenRoughnessMap.channel),specularMapUv:z&&p(i.specularMap.channel),specularColorMapUv:we&&p(i.specularColorMap.channel),specularIntensityMapUv:Te&&p(i.specularIntensityMap.channel),transmissionMapUv:B&&p(i.transmissionMap.channel),thicknessMapUv:V&&p(i.thicknessMap.channel),alphaMapUv:De&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(I||le),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||De),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&I===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:je,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&Vi.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:oe&&i.emissiveMap.isVideoTexture===!0&&Vi.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Ae&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ae&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ne.vertexUv1s=c.has(1),Ne.vertexUv2s=c.has(2),Ne.vertexUv3s=c.has(3),c.clear(),Ne}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=ud[t];n=Kl.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Mp(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Rp(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function zp(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Bp(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Vp(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||zp),r.length>1&&r.sort(t||Bp),i.length>1&&i.sort(t||Bp)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Hp(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Vp,e.set(t,[i])):n>=r.length?(i=new Vp,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Up(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new W,color:new K};break;case`SpotLight`:n={position:new W,direction:new W,color:new K,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new W,color:new K,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new W,skyColor:new K,groundColor:new K};break;case`RectAreaLight`:n={color:new K,position:new W,halfWidth:new W,halfHeight:new W}}return e[t.id]=n,n}}}function Wp(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Gp=0;function Kp(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function qp(e){let t=new Up,n=Wp(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new W);let i=new W,a=new G,o=new G;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Kp);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Y.LTC_FLOAT_1,r.rectAreaLTC2=Y.LTC_FLOAT_2):(r.rectAreaLTC1=Y.LTC_HALF_1,r.rectAreaLTC2=Y.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Gp++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Jp(e){let t=new qp(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function Yp(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Jp(e),t.set(n,[a])):r>=i.length?(a=new Jp(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Xp=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Zp=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Qp=[new W(1,0,0),new W(-1,0,0),new W(0,1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1)],$p=[new W(0,-1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1),new W(0,-1,0),new W(0,-1,0)],em=new G,tm=new W,nm=new W;function rm(e,t,n){let r=new Bs,i=new U,a=new U,o=new Qi,s=new $l,c=new eu,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new Yl({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:Xp,fragmentShader:Zp}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Fo;m.setAttribute(`position`,new bo(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new q(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(H(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){H(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){H(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new ea(i.x,i.y,{format:Kn,type:Nn,minFilter:Cn,magFilter:Cn,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new dc(i.x,i.y,Mn),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=Hn,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=bn,d.map.depthTexture.magFilter=bn}else l.isPointLight?(d.map=new yd(i.x),d.map.depthTexture=new fc(i.x,jn)):(d.map=new ea(i.x,i.y),d.map.depthTexture=new dc(i.x,i.y,jn)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=Hn,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=Cn,d.map.depthTexture.magFilter=Cn):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=bn,d.map.depthTexture.magFilter=bn);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),tm.setFromMatrixPosition(l.matrixWorld),e.position.copy(tm),nm.copy(e.position),nm.add(Qp[t]),e.up.copy($p[t]),e.lookAt(nm),e.updateMatrixWorld(),n.makeTranslation(-tm.x,-tm.y,-tm.z),em.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(em,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new ea(i.x,i.y,{format:Kn,type:Nn}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function im(e,t){function n(){let t=!1,n=new Qi,r=null,i=new Qi(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?se(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ri[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?se(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new K(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,ee=e.getParameter(e.VERSION);ee.indexOf(`WebGL`)===-1?ee.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(ee)[1]),N=P>=1);let F=null,te={},ne=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),ie=new Qi().fromArray(ne),I=new Qi().fromArray(re);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),se(e.DEPTH_TEST),o.setFunc(3),he(!1),ge(1),se(e.CULL_FACE),pe(0);function se(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ce(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function le(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function ue(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function de(t){return h!==t&&(e.useProgram(t),h=t,!0)}let L={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};L[103]=e.MIN,L[104]=e.MAX;let fe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function pe(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(ce(e.BLEND),g=!1);else if(g===!1&&(se(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:ei(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:ei(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:ei(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:ei(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(L[n],L[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(fe[r],fe[i],fe[o],fe[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function me(t,n){t.side===2?ce(e.CULL_FACE):se(e.CULL_FACE);let r=t.side===1;n&&(r=!r),he(r),t.blending===1&&t.transparent===!1?pe(0):pe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ve(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?se(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)}function he(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ge(t){t===0?ce(e.CULL_FACE):(se(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function _e(t){t!==k&&(N&&e.lineWidth(t),k=t)}function ve(t,n,r){t?(se(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):ce(e.POLYGON_OFFSET_FILL)}function ye(t){t?se(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)}function be(t){t===void 0&&(t=e.TEXTURE0+M-1),F!==t&&(e.activeTexture(t),F=t)}function R(t,n,r){r===void 0&&(r=F===null?e.TEXTURE0+M-1:F);let i=te[r];i===void 0&&(i={type:void 0,texture:void 0},te[r]=i),(i.type!==t||i.texture!==n)&&(F!==r&&(e.activeTexture(r),F=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)}function xe(){let t=te[F];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Se(){try{e.compressedTexImage2D(...arguments)}catch(e){ei(`WebGLState:`,e)}}function Ce(){try{e.compressedTexImage3D(...arguments)}catch(e){ei(`WebGLState:`,e)}}function z(){try{e.texSubImage2D(...arguments)}catch(e){ei(`WebGLState:`,e)}}function we(){try{e.texSubImage3D(...arguments)}catch(e){ei(`WebGLState:`,e)}}function Te(){try{e.compressedTexSubImage2D(...arguments)}catch(e){ei(`WebGLState:`,e)}}function B(){try{e.compressedTexSubImage3D(...arguments)}catch(e){ei(`WebGLState:`,e)}}function V(){try{e.texStorage2D(...arguments)}catch(e){ei(`WebGLState:`,e)}}function Ee(){try{e.texStorage3D(...arguments)}catch(e){ei(`WebGLState:`,e)}}function De(){try{e.texImage2D(...arguments)}catch(e){ei(`WebGLState:`,e)}}function Oe(){try{e.texImage3D(...arguments)}catch(e){ei(`WebGLState:`,e)}}function ke(t){return d[t]===void 0?e.getParameter(t):d[t]}function Ae(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function je(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))}function Me(t){I.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),I.copy(t))}function Ne(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Pe(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Fe(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},F=null,te={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new K(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ie.set(0,0,e.canvas.width,e.canvas.height),I.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:se,disable:ce,bindFramebuffer:le,drawBuffers:ue,useProgram:de,setBlending:pe,setMaterial:me,setFlipSided:he,setCullFace:ge,setLineWidth:_e,setPolygonOffset:ve,setScissorTest:ye,activeTexture:be,bindTexture:R,unbindTexture:xe,compressedTexImage2D:Se,compressedTexImage3D:Ce,texImage2D:De,texImage3D:Oe,pixelStorei:Ae,getParameter:ke,updateUBOMapping:Ne,uniformBlockBinding:Pe,texStorage2D:V,texStorage3D:Ee,texSubImage2D:z,texSubImage3D:we,compressedTexSubImage2D:Te,compressedTexSubImage3D:B,scissor:je,viewport:Me,reset:Fe}}function am(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new U,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):Yr(`canvas`)}function v(e,t,n){let r=1,i=ve(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),H(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&H(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];H(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||H(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Vr:Vi.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,H(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),N(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&M(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function M(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function N(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let P=0;function ee(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function F(t,i){let a=r.get(t);if(t.isVideoTexture&&ge(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)H(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)H(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ce(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function te(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?le(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let ne={[_n]:e.REPEAT,[vn]:e.CLAMP_TO_EDGE,[yn]:e.MIRRORED_REPEAT},re={[bn]:e.NEAREST,[xn]:e.NEAREST_MIPMAP_NEAREST,[Sn]:e.NEAREST_MIPMAP_LINEAR,[Cn]:e.LINEAR,[wn]:e.LINEAR_MIPMAP_NEAREST,[Tn]:e.LINEAR_MIPMAP_LINEAR},ie={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function I(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&H(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,ne[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ne[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ne[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,re[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,re[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ie[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ae(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=ee(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&M(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function oe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function se(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=oe(n.start,r.width,4),c=oe(t.start,r.width,4);n.start<=i+1&&a===c&&oe(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ce(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ae(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=Vi.getPrimaries(Vi.workingColorSpace),r=o.colorSpace===``?null:Vi.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=_e(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);I(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===Un,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&se(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=ad(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=ad(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=ve(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=ve(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function le(t,o,s){if(o.image.length!==6)return;let c=ae(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=Vi.getPrimaries(Vi.workingColorSpace),r=o.colorSpace===``?null:Vi.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=_e(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h);I(e.TEXTURE_CUBE_MAP,o);let k;if(o.isDepthTexture){if(x=C(o.format===Un,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?H(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=ve(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ue(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),he(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,me(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function de(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;he(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,me(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,me(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);he(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,me(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,me(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function L(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?te(i.depthTexture,0):F(i.depthTexture,0);let u=c.__webglTexture,d=me(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)he(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)he(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function fe(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)L(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?L(i.__webglFramebuffer[0],t,0):L(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),de(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),de(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let pe=[];function me(e){return Math.min(i.maxSamples,e.samples)}function he(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function ge(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function _e(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Vi.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&H(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):ei(`WebGLTextures: Unsupported texture color space:`,n)),t}function ve(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=P;return e>=i.maxTextures&&H(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),P+=1,e},this.resetTextureUnits=function(){P=0},this.getTextureUnits=function(){return P},this.setTextureUnits=function(e){P=e},this.setTexture2D=F,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ce(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ce(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=te,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ue(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&fe(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&he(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=me(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),de(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),I(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ue(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ue(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),I(c,a),ue(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),I(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ue(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ue(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&fe(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(he(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(pe.length=0,pe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&pe.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,pe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=fe,this.setupFrameBufferTexture=ue,this.useMultisampledRTT=he,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function om(e,t){function n(n,r=``){let i,a=Vi.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var sm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,cm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,lm=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new pc(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Yl({vertexShader:sm,fragmentShader:cm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new q(new Rl(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},um=class extends ii{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new lm,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new U,C=null,w=null,T=new Pu;T.viewport=new Qi;let E=new Pu;E.viewport=new Qi;let D=[T,E],O=new Gu,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new Ma,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new Ma,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new Ma,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ne.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&H(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&H(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?Un:Hn,a=_.stencil?In:jn);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new ea(d.textureWidth,d.textureHeight,{format:Vn,type:En,depthTexture:new dc(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new ea(f.framebufferWidth,f.framebufferHeight,{format:Vn,type:En,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ne.setContext(r),ne.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function P(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;P(O,i);for(let e=0;e<a.length;e++)P(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),ee(e,O,i)};function ee(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ci*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let F=null;function te(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new Pu,o.layers.enable(n),o.viewport=new Qi,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new pc,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}F&&F(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let ne=new sd;ne.setAnimationLoop(te),this.setAnimationLoop=function(e){F=e},this.dispose=function(){}}},dm=new G,fm=new Ii;fm.set(-1,0,0,0,1,0,0,0,1);function pm(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Gl(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(dm.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(fm),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function mm(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?H(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):H(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var hm=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),gm=null;function _m(){return gm===null&&(gm=new Ds(hm,16,16,Kn,Nn),gm.name=`DFG_LUT`,gm.minFilter=Cn,gm.magFilter=Cn,gm.wrapS=vn,gm.wrapT=vn,gm.generateMipmaps=!1,gm.needsUpdate=!0),gm}var vm=class{constructor(e={}){let{canvas:t=Xr(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=En}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([Jn,qn,Gn]),g=new Set([En,jn,kn,In,Pn,Fn]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=zr;let j=0,M=0,N=null,P=-1,ee=null,F=new Qi,te=new Qi,ne=null,re=new K(0),ie=0,I=t.width,ae=t.height,oe=1,se=null,ce=null,le=new Qi(0,0,I,ae),ue=new Qi(0,0,I,ae),de=!1,L=new Bs,fe=new Hs,pe=!1,me=!1,he=new G,ge=new W,_e=new Qi,ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ye=!1;function be(){return N===null?oe:1}let R=n;function xe(e,n){return t.getContext(e,n)}let Se,Ce,z,we,Te,B,V,Ee,De,Oe,ke,Ae,je,Me,Ne,Pe,Fe,Ie,Le,Re,ze,Be,Ve;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,We,!1),t.addEventListener(`webglcontextrestored`,Ge,!1),t.addEventListener(`webglcontextcreationerror`,Ke,!1),R===null){let t=`webgl2`;if(R=xe(t,e),R===null)throw xe(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}He()}catch(e){throw t.removeEventListener(`webglcontextlost`,We,!1),t.removeEventListener(`webglcontextrestored`,Ge,!1),t.removeEventListener(`webglcontextcreationerror`,Ke,!1),ei(`WebGLRenderer: `+e.message),e}function He(){Se=new Ld(R),Se.init(),ze=new om(R,Se),Ce=new _d(R,Se,e,ze),z=new im(R,Se),Ce.reversedDepthBuffer&&d&&z.buffers.depth.setReversed(!0),O=R.createFramebuffer(),k=R.createFramebuffer(),A=R.createFramebuffer(),we=new Bd(R),Te=new Rp,B=new am(R,Se,z,Te,Ce,ze,we),V=new Id(T),Ee=new cd(R),Be=new hd(R,Ee),De=new Rd(R,Ee,we,Be),Oe=new Hd(R,De,Ee,Be,we),Ie=new Vd(R,Ce,B),Ne=new vd(Te),ke=new Lp(T,V,Se,Ce,Be,Ne),Ae=new pm(T,Te),je=new Hp,Me=new Yp(Se),Fe=new md(T,V,z,Oe,p,s),Pe=new rm(T,Oe,Ce),Ve=new mm(R,we,Ce,z),Le=new gd(R,Se,we),Re=new zd(R,Se,we),we.programs=ke.programs,T.capabilities=Ce,T.extensions=Se,T.properties=Te,T.renderLists=je,T.shadowMap=Pe,T.state=z,T.info=we}m!==1009&&(w=new Wd(m,t.width,t.height,o,r,i));let Ue=new um(T,R);this.xr=Ue,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let e=Se.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Se.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return oe},this.setPixelRatio=function(e){e!==void 0&&(oe=e,this.setSize(I,ae,!1))},this.getSize=function(e){return e.set(I,ae)},this.setSize=function(e,n,r=!0){Ue.isPresenting?H(`WebGLRenderer: Can't change size while VR device is presenting.`):(I=e,ae=n,t.width=Math.floor(e*oe),t.height=Math.floor(n*oe),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(I*oe,ae*oe).floor()},this.setDrawingBufferSize=function(e,n,r){I=e,ae=n,oe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)ei(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){H(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(F)},this.getViewport=function(e){return e.copy(le)},this.setViewport=function(e,t,n,r){e.isVector4?le.set(e.x,e.y,e.z,e.w):le.set(e,t,n,r),z.viewport(F.copy(le).multiplyScalar(be()).round())},this.getScissor=function(e){return e.copy(ue)},this.setScissor=function(e,t,n,r){e.isVector4?ue.set(e.x,e.y,e.z,e.w):ue.set(e,t,n,r),z.scissor(te.copy(ue).multiplyScalar(be()).round())},this.getScissorTest=function(){return de},this.setScissorTest=function(e){z.setScissorTest(de=e)},this.setOpaqueSort=function(e){se=e},this.setTransparentSort=function(e){ce=e},this.getClearColor=function(e){return e.copy(Fe.getClearColor())},this.setClearColor=function(){Fe.setClearColor(...arguments)},this.getClearAlpha=function(){return Fe.getClearAlpha()},this.setClearAlpha=function(){Fe.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=Fe.getClearColor(),r=Fe.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,R.clearBufferuiv(R.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,R.clearBufferiv(R.COLOR,0,v))}else r|=R.COLOR_BUFFER_BIT}t&&(r|=R.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&R.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,We,!1),t.removeEventListener(`webglcontextrestored`,Ge,!1),t.removeEventListener(`webglcontextcreationerror`,Ke,!1),Fe.dispose(),je.dispose(),Me.dispose(),B.dispose(),Te.dispose(),V.dispose(),Oe.dispose(),De.dispose(),Be.dispose(),Ve.dispose(),ke.dispose(),Ue.dispose(),Ue.removeEventListener(`sessionstart`,$e),Ue.removeEventListener(`sessionend`,et),tt.stop()};function We(e){e.preventDefault(),Qr(`WebGLRenderer: Context Lost.`),E=!0}function Ge(){Qr(`WebGLRenderer: Context Restored.`),E=!1;let e=we.autoReset,t=Pe.enabled,n=Pe.autoUpdate,r=Pe.needsUpdate,i=Pe.type;He(),we.autoReset=e,Pe.enabled=t,Pe.autoUpdate=n,Pe.needsUpdate=r,Pe.type=i}function Ke(e){ei(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function qe(e){let t=e.target;t.removeEventListener(`dispose`,qe),Je(t)}function Je(e){Ye(e),Te.remove(e)}function Ye(e){let t=Te.get(e).programs;t!==void 0&&(t.forEach(function(e){ke.releaseProgram(e)}),e.isShaderMaterial&&ke.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ve);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=ft(e,t,n,r,i);z.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=De.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Be.setup(i,r,s,n,c);let h,g=Le;if(c!==null&&(h=Ee.get(c),g=Re,g.setIndex(h)),i.isMesh)r.wireframe===!0?(z.setLineWidth(r.wireframeLinewidth*be()),g.setMode(R.LINES)):g.setMode(R.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),z.setLineWidth(e*be()),i.isLineSegments?g.setMode(R.LINES):i.isLineLoop?g.setMode(R.LINE_LOOP):g.setMode(R.LINE_STRIP)}else i.isPoints?g.setMode(R.POINTS):i.isSprite&&g.setMode(R.TRIANGLES);if(i.isBatchedMesh){if(Se.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ee.get(c).bytesPerElement:1,o=Te.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(R,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function Xe(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),pe===!0&&Ne.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,ct(e,t,r),e.side=0,e.needsUpdate=!0,ct(e,t,r),e.side=2):ct(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=Me.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),me=this.localClippingEnabled,pe=Ne.init(this.clippingPlanes,me),pe===!0&&Ne.setGlobalState(this.clippingPlanes,t),D!==null&&Pe.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];Xe(o,n,t,e),r.add(o)}else Xe(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=Te.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Se.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Ze=null;function Qe(e){Ze&&Ze(e)}function $e(){tt.stop()}function et(){tt.start()}let tt=new sd;tt.setAnimationLoop(Qe),typeof self<`u`&&tt.setContext(self),this.setAnimationLoop=function(e){Ze=e,Ue.setAnimationLoop(e),e===null?tt.stop():tt.start()},Ue.addEventListener(`sessionstart`,$e),Ue.addEventListener(`sessionend`,et),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){ei(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=Ue.enabled===!0&&Ue.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Ue.enabled===!0&&Ue.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(Ue.cameraAutoUpdate===!0&&Ue.updateCamera(t),t=Ue.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=Me.get(e,C.length),x.init(t),x.state.textureUnits=B.getTextureUnits(),C.push(x),he.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?fe.setFromArrayCamera(t):L.setFromProjectionMatrix(he,Kr,t.reversedDepth),me=this.localClippingEnabled,pe=Ne.init(this.clippingPlanes,me),b=je.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,Ue.enabled===!0&&Ue.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&nt(e,t,-1/0,T.sortObjects)}nt(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(se,ce),ye=Ue.enabled===!1||Ue.isPresenting===!1||Ue.hasDepthSensing()===!1,ye&&Fe.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),pe===!0&&Ne.beginShadows();let i=x.state.shadowsArray;if(Pe.render(i,e,t),pe===!0&&Ne.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)it(n,r,e,i[t]);ye&&Fe.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];rt(b,e,n,n.viewport)}}else r.length>0&&it(n,r,e,t),ye&&Fe.render(e),rt(b,e,t)}N!==null&&M===0&&(B.updateMultisampleRenderTarget(N),B.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),Be.resetDefaultState(),P=-1,ee=null,C.pop(),C.length>0?(x=C[C.length-1],B.setTextureUnits(x.state.textureUnits),pe===!0&&Ne.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function nt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?fe:L;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&_e.setFromMatrixPosition(e.matrixWorld).applyMatrix4(he);let i=Oe.update(e),a=e.material;a.visible&&b.push(e,i,a,n,_e.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?fe:L;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Oe.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),_e.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),_e.copy(e.boundingSphere.center)),_e.applyMatrix4(e.matrixWorld).applyMatrix4(he)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,_e.z,s,t)}}else a.visible&&b.push(e,i,a,n,_e.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)nt(i[e],t,n,r)}function rt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),pe===!0&&Ne.setGlobalState(T.clippingPlanes,n),r&&z.viewport(F.copy(r)),i.length>0&&at(i,t,n),a.length>0&&at(a,t,n),o.length>0&&at(o,t,n),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function it(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=Se.has(`EXT_color_buffer_half_float`)||Se.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new ea(1,1,{generateMipmaps:!0,type:e?Nn:En,minFilter:Tn,samples:Math.max(4,Ce.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Vi.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||F;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(re),ie=T.getClearAlpha(),ie<1&&T.setClearColor(0xffffff,.5),T.clear(),ye&&Fe.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),pe===!0&&Ne.setGlobalState(T.clippingPlanes,r),at(e,n,r),B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a),Se.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,ot(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(B.updateMultisampleRenderTarget(a),B.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(re,ie),d!==void 0&&(r.viewport=d),T.toneMapping=u}function at(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&ot(o,t,n,s,l,c)}}function ot(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function st(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function ct(e,t,n){t.isScene!==!0&&(t=ve);let r=Te.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=ke.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=ke.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=V.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,qe),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return dt(e,s),d}else s.uniforms=ke.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=ke.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ne.uniform),dt(e,s),r.needsLights=mt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=st(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function lt(e,t,n,r,i){let a=Te.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=ct(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function ut(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=ep.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function dt(e,t){let n=Te.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function ft(e,t,n,r,i){t.isScene!==!0&&(t=ve),B.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:Vi.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=V.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=Te.get(r),b=x.state.lights;if(pe===!0&&(me===!0||e!==ee)){let t=e===ee&&r.id===P;Ne.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ne.numPlanes||v.numIntersection!==Ne.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===st(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?lt(r,t,i,s,h):ct(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(z.useProgram(w.program)&&(E=!0,O=!0,k=!0),r.id!==P&&(P=r.id,O=!0),E||ee!==e){z.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(R,`projectionMatrix`,e.projectionMatrix),A.setValue(R,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(R,ge.setFromMatrixPosition(e.matrixWorld)),Ce.logarithmicDepthBuffer&&A.setValue(R,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(R,`isOrthographic`,e.isOrthographicCamera===!0),ee!==e&&(ee=e,O=!0,k=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(R,`sunShadowMap`,b.state.sunShadowMap,B),b.state.directionalShadowMap.length>0&&A.setValue(R,`directionalShadowMap`,b.state.directionalShadowMap,B),b.state.spotShadowMap.length>0&&A.setValue(R,`spotShadowMap`,b.state.spotShadowMap,B),b.state.pointShadowMap.length>0&&A.setValue(R,`pointShadowMap`,b.state.pointShadowMap,B)),i.isSkinnedMesh){A.setOptional(R,i,`bindMatrix`),A.setOptional(R,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(R,`boneTexture`,e.boneTexture,B))}i.isBatchedMesh&&(A.setOptional(R,i,`batchingTexture`),A.setValue(R,`batchingTexture`,i._matricesTexture,B),A.setOptional(R,i,`batchingIdTexture`),A.setValue(R,`batchingIdTexture`,i._indirectTexture,B),A.setOptional(R,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(R,`batchingColorTexture`,i._colorsTexture,B));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&Ie.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(R,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=_m()),O){if(A.setValue(R,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&pt(j,k),a&&r.fog===!0&&Ae.refreshFogUniforms(j,a),Ae.refreshMaterialUniforms(j,r,oe,ae,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}ep.upload(R,ut(v),j,B)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(ep.upload(R,ut(v),j,B),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(R,`center`,i.center),A.setValue(R,`modelViewMatrix`,i.modelViewMatrix),A.setValue(R,`normalMatrix`,i.normalMatrix),A.setValue(R,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];Ve.update(n,w),Ve.bind(n,w)}}return w}function pt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function mt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=Te.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),Te.get(e.texture).__webglTexture=t,Te.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=Te.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=Te.get(e);if(o.__useDefaultFramebuffer!==void 0){z.bindFramebuffer(R.FRAMEBUFFER,o.__webglFramebuffer),F.copy(e.viewport),te.copy(e.scissor),ne=e.scissorTest,z.viewport(F),z.scissor(te),z.setScissorTest(ne),P=-1;return}if(o.__webglFramebuffer===void 0)B.setupRenderTarget(e);else if(o.__hasExternalTextures)B.rebindTextures(e,Te.get(e.texture).__webglTexture,Te.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&Te.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);B.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=Te.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&B.useMultisampledRTT(e)===!1?Te.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,F.copy(e.viewport),te.copy(e.scissor),ne=e.scissorTest}else F.copy(le).multiplyScalar(oe).floor(),te.copy(ue).multiplyScalar(oe).floor(),ne=de;if(n!==0&&(r=O),z.bindFramebuffer(R.FRAMEBUFFER,r)&&z.drawBuffers(e,r),z.viewport(F),z.scissor(te),z.setScissorTest(ne),i){let r=Te.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=Te.get(e.textures[t]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=Te.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,t.__webglTexture,n)}P=-1};function ht(e){let t=Te.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ce.textureFormatReadable(e.format),t.__typeReadable=Ce.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){ei(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=Te.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){z.bindFramebuffer(R.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let u=ht(o);if(u.__formatReadable===!1){ei(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){ei(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&R.readPixels(t,n,r,i,ze.convert(c),ze.convert(l),a)}finally{let e=N===null?null:Te.get(N).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=Te.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){z.bindFramebuffer(R.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let d=ht(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,f),R.bufferData(R.PIXEL_PACK_BUFFER,a.byteLength,R.STREAM_READ),R.readPixels(t,n,r,i,ze.convert(l),ze.convert(u),0),R.bindBuffer(R.PIXEL_PACK_BUFFER,null);let p=N===null?null:Te.get(N).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,p);let m=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await ni(R,m,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,f),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,a),R.bindBuffer(R.PIXEL_PACK_BUFFER,null),R.deleteBuffer(f),R.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;B.setTexture2D(e,0),R.copyTexSubImage2D(R.TEXTURE_2D,n,0,0,o,s,i,a),z.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=ze.convert(t.format),_=ze.convert(t.type),v;t.isData3DTexture?(B.setTexture3D(t,0),v=R.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(B.setTexture2DArray(t,0),v=R.TEXTURE_2D_ARRAY):(B.setTexture2D(t,0),v=R.TEXTURE_2D),z.activeTexture(R.TEXTURE0),z.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,t.flipY),z.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),z.pixelStorei(R.UNPACK_ALIGNMENT,t.unpackAlignment);let y=z.getParameter(R.UNPACK_ROW_LENGTH),b=z.getParameter(R.UNPACK_IMAGE_HEIGHT),x=z.getParameter(R.UNPACK_SKIP_PIXELS),S=z.getParameter(R.UNPACK_SKIP_ROWS),C=z.getParameter(R.UNPACK_SKIP_IMAGES);z.pixelStorei(R.UNPACK_ROW_LENGTH,h.width),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,h.height),z.pixelStorei(R.UNPACK_SKIP_PIXELS,l),z.pixelStorei(R.UNPACK_SKIP_ROWS,u),z.pixelStorei(R.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=Te.get(e),r=Te.get(t),h=Te.get(n.__renderTarget),g=Te.get(r.__renderTarget);z.bindFramebuffer(R.READ_FRAMEBUFFER,h.__webglFramebuffer),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Te.get(e).__webglTexture,i,d+n),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,Te.get(t).__webglTexture,a,m+n)),R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.DEPTH_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||Te.has(e)){let n=Te.get(e),r=Te.get(t);z.bindFramebuffer(R.READ_FRAMEBUFFER,k),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,n.__webglTexture,i),T?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,r.__webglTexture,a),i===0?T?R.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):R.copyTexSubImage2D(v,a,f,p,l,u,o,s):R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.COLOR_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?R.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h);z.pixelStorei(R.UNPACK_ROW_LENGTH,y),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,b),z.pixelStorei(R.UNPACK_SKIP_PIXELS,x),z.pixelStorei(R.UNPACK_SKIP_ROWS,S),z.pixelStorei(R.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&R.generateMipmap(v),z.unbindTexture()},this.initRenderTarget=function(e){Te.get(e).__webglFramebuffer===void 0&&B.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?B.setTextureCube(e,0):e.isData3DTexture?B.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?B.setTexture2DArray(e,0):B.setTexture2D(e,0),z.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,z.reset(),Be.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Kr}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Vi._getDrawingBufferColorSpace(e),t.unpackColorSpace=Vi._getUnpackColorSpace()}},ym=(()=>{let e=new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),t=new Float32Array([0,0,2,0,0,2]),n=new Fo;return n.setAttribute(`position`,new bo(e,3)),n.setAttribute(`uv`,new bo(t,2)),n})(),bm=class e{static get fullscreenGeometry(){return ym}constructor(e=`Pass`,t=new Ba,n=new zu){this.name=e,this.renderer=null,this.scene=t,this.camera=n,this.screen=null,this.rtt=!0,this.needsSwap=!0,this.needsDepthBlit=!1,this.needsDepthTexture=!1,this.enabled=!0}get renderToScreen(){return!this.rtt}set renderToScreen(e){if(this.rtt===e){let t=this.fullscreenMaterial;t!==null&&(t.needsUpdate=!0),this.rtt=!e}}set mainScene(e){}set mainCamera(e){}setRenderer(e){this.renderer=e}isEnabled(){return this.enabled}setEnabled(e){this.enabled=e}get fullscreenMaterial(){return this.screen===null?null:this.screen.material}set fullscreenMaterial(t){let n=this.screen;n===null?(n=new q(e.fullscreenGeometry,t),n.frustumCulled=!1,this.scene===null&&(this.scene=new Ba),this.scene.add(n),this.screen=n):n.material=t}getFullscreenMaterial(){return this.fullscreenMaterial}setFullscreenMaterial(e){this.fullscreenMaterial=e}getDepthTexture(){return null}setDepthTexture(e,t=Rr){}render(e,t,n,r,i){throw Error(`Render method not implemented!`)}setSize(e,t){}initialize(e,t,n){}dispose(){for(let t of Object.keys(this)){let n=this[t];(n instanceof ea||n instanceof Go||n instanceof Zi||n instanceof e)&&this[t].dispose()}this.fullscreenMaterial!==null&&this.fullscreenMaterial.dispose()}},xm=class extends bm{constructor(){super(`ClearMaskPass`,null,null),this.needsSwap=!1}render(e,t,n,r,i){let a=e.state.buffers.stencil;a.setLocked(!1),a.setTest(!1)}},Sm=`#ifdef COLOR_WRITE
#include <common>
#include <dithering_pars_fragment>
#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#endif
#ifdef DEPTH_WRITE
#include <packing>
#ifdef GL_FRAGMENT_PRECISION_HIGH
uniform highp sampler2D depthBuffer;
#else
uniform mediump sampler2D depthBuffer;
#endif
float readDepth(const in vec2 uv){
#if DEPTH_PACKING == 3201
return unpackRGBAToDepth(texture2D(depthBuffer,uv));
#else
return texture2D(depthBuffer,uv).r;
#endif
}
#endif
#ifdef USE_WEIGHTS
uniform vec4 channelWeights;
#endif
uniform float opacity;varying vec2 vUv;void main(){
#ifdef COLOR_WRITE
vec4 texel=texture2D(inputBuffer,vUv);
#ifdef USE_WEIGHTS
texel*=channelWeights;
#endif
gl_FragColor=opacity*texel;
#ifdef COLOR_SPACE_CONVERSION
#include <colorspace_fragment>
#endif
#include <dithering_fragment>
#else
gl_FragColor=vec4(0.0);
#endif
#ifdef DEPTH_WRITE
gl_FragDepth=readDepth(vUv);
#endif
}`,Cm=`varying vec2 vUv;void main(){vUv=position.xy*0.5+0.5;gl_Position=vec4(position.xy,1.0,1.0);}`,wm=class extends Yl{constructor(){super({name:`CopyMaterial`,defines:{COLOR_SPACE_CONVERSION:`1`,DEPTH_PACKING:`0`,COLOR_WRITE:`1`},uniforms:{inputBuffer:new id(null),depthBuffer:new id(null),channelWeights:new id(null),opacity:new id(1)},blending:0,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:Sm,vertexShader:Cm}),this.depthFunc=1}get inputBuffer(){return this.uniforms.inputBuffer.value}set inputBuffer(e){let t=e!==null;this.colorWrite!==t&&(t?this.defines.COLOR_WRITE=!0:delete this.defines.COLOR_WRITE,this.colorWrite=t,this.needsUpdate=!0),this.uniforms.inputBuffer.value=e}get depthBuffer(){return this.uniforms.depthBuffer.value}set depthBuffer(e){let t=e!==null;this.depthWrite!==t&&(t?this.defines.DEPTH_WRITE=!0:delete this.defines.DEPTH_WRITE,this.depthTest=t,this.depthWrite=t,this.needsUpdate=!0),this.uniforms.depthBuffer.value=e}set depthPacking(e){this.defines.DEPTH_PACKING=e.toFixed(0),this.needsUpdate=!0}get colorSpaceConversion(){return this.defines.COLOR_SPACE_CONVERSION!==void 0}set colorSpaceConversion(e){this.colorSpaceConversion!==e&&(e?this.defines.COLOR_SPACE_CONVERSION=!0:delete this.defines.COLOR_SPACE_CONVERSION,this.needsUpdate=!0)}get channelWeights(){return this.uniforms.channelWeights.value}set channelWeights(e){e===null?delete this.defines.USE_WEIGHTS:(this.defines.USE_WEIGHTS=`1`,this.uniforms.channelWeights.value=e),this.needsUpdate=!0}setInputBuffer(e){this.uniforms.inputBuffer.value=e}getOpacity(e){return this.uniforms.opacity.value}setOpacity(e){this.uniforms.opacity.value=e}},Tm=class extends bm{constructor(e,t=!0){super(`CopyPass`),this.fullscreenMaterial=new wm,this.needsSwap=!1,this.renderTarget=e,e===void 0&&(this.renderTarget=new ea(1,1,{minFilter:Cn,magFilter:Cn,stencilBuffer:!1,depthBuffer:!1}),this.renderTarget.texture.name=`CopyPass.Target`),this.autoResize=t}get resize(){return this.autoResize}set resize(e){this.autoResize=e}get texture(){return this.renderTarget.texture}getTexture(){return this.renderTarget.texture}setAutoResizeEnabled(e){this.autoResize=e}render(e,t,n,r,i){this.fullscreenMaterial.inputBuffer=t.texture,e.setRenderTarget(this.renderToScreen?null:this.renderTarget),e.render(this.scene,this.camera)}setSize(e,t){this.autoResize&&this.renderTarget.setSize(e,t)}initialize(e,t,n){n!==void 0&&(this.renderTarget.texture.type=n,n===1009?e!==null&&e.outputColorSpace===`srgb`&&(this.renderTarget.texture.colorSpace=zr):this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH=`1`)}},Em=new K,Dm=class extends bm{constructor(e=!0,t=!0,n=!1){super(`ClearPass`,null,null),this.needsSwap=!1,this.color=e,this.depth=t,this.stencil=n,this.overrideClearColor=null,this.overrideClearAlpha=-1}setClearFlags(e,t,n){this.color=e,this.depth=t,this.stencil=n}getOverrideClearColor(){return this.overrideClearColor}setOverrideClearColor(e){this.overrideClearColor=e}getOverrideClearAlpha(){return this.overrideClearAlpha}setOverrideClearAlpha(e){this.overrideClearAlpha=e}render(e,t,n,r,i){let a=this.overrideClearColor,o=this.overrideClearAlpha,s=e.getClearAlpha(),c=a!==null,l=o>=0;c?(e.getClearColor(Em),e.setClearColor(a,l?o:s)):l&&e.setClearAlpha(o),e.setRenderTarget(this.renderToScreen?null:t),e.clear(this.color,this.depth,this.stencil),c?e.setClearColor(Em,s):l&&e.setClearAlpha(s)}},Om=class extends bm{constructor(e,t){super(`MaskPass`,e,t),this.needsSwap=!1,this.clearPass=new Dm(!1,!1,!0),this.inverse=!1}set mainScene(e){this.scene=e}set mainCamera(e){this.camera=e}get inverted(){return this.inverse}set inverted(e){this.inverse=e}get clear(){return this.clearPass.enabled}set clear(e){this.clearPass.enabled=e}getClearPass(){return this.clearPass}isInverted(){return this.inverted}setInverted(e){this.inverted=e}render(e,t,n,r,i){let a=e.getContext(),o=e.state.buffers,s=this.scene,c=this.camera,l=this.clearPass,u=+!this.inverted,d=1-u;o.color.setMask(!1),o.depth.setMask(!1),o.color.setLocked(!0),o.depth.setLocked(!0),o.stencil.setTest(!0),o.stencil.setOp(a.REPLACE,a.REPLACE,a.REPLACE),o.stencil.setFunc(a.ALWAYS,u,0xffffffff),o.stencil.setClear(d),o.stencil.setLocked(!0),this.clearPass.enabled&&(this.renderToScreen?l.render(e,null):(l.render(e,t),l.render(e,n))),this.renderToScreen?(e.setRenderTarget(null),e.render(s,c)):(e.setRenderTarget(t),e.render(s,c),e.setRenderTarget(n),e.render(s,c)),o.color.setLocked(!1),o.depth.setLocked(!1),o.stencil.setLocked(!1),o.stencil.setFunc(a.EQUAL,1,0xffffffff),o.stencil.setOp(a.KEEP,a.KEEP,a.KEEP),o.stencil.setLocked(!0)}};function km(e,t){let n=e.getContext();if(t<=0||typeof n.renderbufferStorageMultisample!=`function`)return 0;let r=n.getParameter(n.MAX_SAMPLES),i=Math.min(t,r);if(i<=0)return 0;let a=n.getParameter(n.RENDERBUFFER_BINDING),o=n.createRenderbuffer();try{return n.bindRenderbuffer(n.RENDERBUFFER,o),n.renderbufferStorageMultisample(n.RENDERBUFFER,i,n.RGBA8,1,1),i}catch{return 0}finally{n.bindRenderbuffer(n.RENDERBUFFER,a),n.deleteRenderbuffer(o)}}var Am=.001,jm=1e3,Mm=class{constructor(){this.startTime=performance.now(),this.previousTime=0,this.currentTime=0,this._delta=0,this._elapsed=0,this._fixedDelta=1e3/60,this.timescale=1,this.useFixedDelta=!1,this._autoReset=!1}get autoReset(){return this._autoReset}set autoReset(e){typeof document<`u`&&document.hidden!==void 0&&(e?document.addEventListener(`visibilitychange`,this):document.removeEventListener(`visibilitychange`,this),this._autoReset=e)}get delta(){return this._delta*Am}get fixedDelta(){return this._fixedDelta*Am}set fixedDelta(e){this._fixedDelta=e*jm}get elapsed(){return this._elapsed*Am}update(e){this.useFixedDelta?this._delta=this.fixedDelta:(this.previousTime=this.currentTime,this.currentTime=(e===void 0?performance.now():e)-this.startTime,this._delta=this.currentTime-this.previousTime),this._delta*=this.timescale,this._elapsed+=this._delta}reset(){this._delta=0,this._elapsed=0,this.currentTime=performance.now()-this.startTime}getDelta(){return this.delta}getElapsed(){return this.elapsed}handleEvent(e){document.hidden||(this.currentTime=performance.now()-this.startTime)}dispose(){this.autoReset=!1}},Nm=class{constructor(e=null,{depthBuffer:t=!0,stencilBuffer:n=!1,multisampling:r=0,frameBufferType:i=En}={}){this.renderer=null,this.inputBuffer=this.createBuffer(t,n,i,r),this.outputBuffer=this.inputBuffer.clone(),this.copyPass=new Tm,this.depthRenderTarget=null,this.passes=[],this.timer=new Mm,this.autoRenderToScreen=!0,this.setRenderer(e)}get stableDepthTexture(){return this.depthRenderTarget===null?null:this.depthRenderTarget.depthTexture}get multisampling(){return this.inputBuffer.samples}set multisampling(e){let t=this.renderer===null?e:km(this.renderer,e);this.multisampling!==t&&(this.inputBuffer.samples=t,this.outputBuffer.samples=t,this.inputBuffer.dispose(),this.outputBuffer.dispose())}getTimer(){return this.timer}getRenderer(){return this.renderer}setRenderer(e){if(this.renderer=e,e!==null){let t=e.getSize(new U),n=e.getContext().getContextAttributes().alpha,r=this.inputBuffer.texture.type;r===1009&&e.outputColorSpace===`srgb`&&(this.inputBuffer.texture.colorSpace=zr,this.outputBuffer.texture.colorSpace=zr,this.inputBuffer.dispose(),this.outputBuffer.dispose());let i=this.multisampling;this.multisampling=i,e.autoClear=!1,this.setSize(t.width,t.height);for(let t of this.passes)t.initialize(e,n,r)}}replaceRenderer(e,t=!0){let n=this.renderer,r=n.domElement.parentNode;return this.setRenderer(e),t&&r!==null&&(r.removeChild(n.domElement),r.appendChild(e.domElement)),n}createDepthTexture(){let e=new dc;e.name=`EffectComposer.InputDepth`,this.inputBuffer.stencilBuffer?(e.format=Un,e.type=In):e.type=Mn;let t=new dc;t.format=e.format,t.type=e.type,t.name=`EffectComposer.OutputDepth`;let n=new dc;n.format=e.format,n.type=e.type,n.name=`EffectComposer.StableDepth`,this.inputBuffer.depthTexture=e,this.outputBuffer.depthTexture=t,this.inputBuffer.dispose(),this.outputBuffer.dispose();let{width:r,height:i}=this.inputBuffer;this.depthRenderTarget=new ea(r,i,{depthBuffer:!0,stencilBuffer:this.inputBuffer.stencilBuffer,depthTexture:n})}blitDepthBuffer(e){let t=this.renderer,n=this.depthRenderTarget,r=t.properties,i=t.getContext();t.setRenderTarget(n);let a=r.get(e).__webglFramebuffer,o=r.get(n).__webglFramebuffer,s=e.stencilBuffer?i.DEPTH_BUFFER_BIT|i.STENCIL_BUFFER_BIT:i.DEPTH_BUFFER_BIT;i.bindFramebuffer(i.READ_FRAMEBUFFER,a),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,o),i.blitFramebuffer(0,0,e.width,e.height,0,0,n.width,n.height,s,i.NEAREST),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),t.setRenderTarget(null)}deleteDepthTexture(){let e=this.stableDepthTexture;for(let t of this.passes)t.getDepthTexture()===e&&t.setDepthTexture(null);this.depthRenderTarget!==null&&(this.depthRenderTarget.dispose(),this.depthRenderTarget=null),this.inputBuffer.depthTexture!==null&&(this.inputBuffer.depthTexture.dispose(),this.inputBuffer.depthTexture=null),this.outputBuffer.depthTexture!==null&&(this.outputBuffer.depthTexture.dispose(),this.outputBuffer.depthTexture=null)}createBuffer(e,t,n,r){let i=this.renderer,a=i===null?new U:i.getDrawingBufferSize(new U),o=new ea(a.width,a.height,{minFilter:Cn,magFilter:Cn,samples:r,stencilBuffer:t,depthBuffer:e,type:n});return n===1009&&i!==null&&i.outputColorSpace===`srgb`&&(o.texture.colorSpace=zr),o.texture.name=`EffectComposer.Buffer`,o.texture.generateMipmaps=!1,o}setMainScene(e){for(let t of this.passes)t.mainScene=e}setMainCamera(e){for(let t of this.passes)t.mainCamera=e}addPass(e,t){let n=this.passes,r=this.renderer,i=r.getDrawingBufferSize(new U),a=r.getContext().getContextAttributes().alpha,o=this.inputBuffer.texture.type;if(e.renderer=r,e.setSize(i.width,i.height),e.initialize(r,a,o),this.autoRenderToScreen&&(n.length>0&&(n[n.length-1].renderToScreen=!1),e.renderToScreen&&(this.autoRenderToScreen=!1)),t===void 0?n.push(e):n.splice(t,0,e),this.autoRenderToScreen&&(n[n.length-1].renderToScreen=!0),e.needsDepthTexture||this.depthRenderTarget!==null){if(this.depthRenderTarget===null){this.createDepthTexture();for(let e of n)e.setDepthTexture(this.stableDepthTexture)}else e.setDepthTexture(this.stableDepthTexture)}}removePass(e){let t=this.passes,n=t.indexOf(e);if(n!==-1&&t.splice(n,1).length>0){let r=this.stableDepthTexture;r!==null&&(t.reduce((e,t)=>e||t.needsDepthTexture,!1)||(e.getDepthTexture()===r&&e.setDepthTexture(null),this.deleteDepthTexture())),this.autoRenderToScreen&&n===t.length&&(e.renderToScreen=!1,t.length>0&&(t[t.length-1].renderToScreen=!0))}}removeAllPasses(){let e=this.passes;this.deleteDepthTexture(),e.length>0&&(this.autoRenderToScreen&&(e[e.length-1].renderToScreen=!1),this.passes=[])}render(e){let t=this.renderer,n=this.copyPass,r=this.inputBuffer,i=this.outputBuffer,a,o=!1;e===void 0&&(this.timer.update(),e=this.timer.getDelta());for(let s of this.passes)if(s.enabled){if(s.render(t,r,i,e,o),s.needsDepthBlit&&this.depthRenderTarget!==null&&this.blitDepthBuffer(r),s.needsSwap){if(o){n.renderToScreen=s.renderToScreen;let a=t.getContext(),c=t.state.buffers.stencil;c.setFunc(a.NOTEQUAL,1,0xffffffff),n.render(t,r,i,e,o),c.setFunc(a.EQUAL,1,0xffffffff)}a=r,r=i,i=a}s instanceof Om?o=!0:s instanceof xm&&(o=!1)}}setSize(e,t,n){let r=this.renderer,i=r.getSize(new U);(e===void 0||t===void 0)&&(e=i.width,t=i.height),(i.width!==e||i.height!==t)&&r.setSize(e,t,n);let a=r.getDrawingBufferSize(new U);this.inputBuffer.setSize(a.width,a.height),this.outputBuffer.setSize(a.width,a.height),this.depthRenderTarget!==null&&this.depthRenderTarget.setSize(a.width,a.height);for(let e of this.passes)e.setSize(a.width,a.height)}reset(){this.dispose(),this.autoRenderToScreen=!0}dispose(){for(let e of this.passes)e.dispose();this.deleteDepthTexture(),this.inputBuffer.dispose(),this.outputBuffer.dispose(),this.copyPass.dispose(),this.timer.dispose(),this.passes=[],bm.fullscreenGeometry.dispose()}},Pm={NONE:0,DEPTH:1,CONVOLUTION:2},Fm={FRAGMENT_HEAD:`FRAGMENT_HEAD`,FRAGMENT_MAIN_UV:`FRAGMENT_MAIN_UV`,FRAGMENT_MAIN_IMAGE:`FRAGMENT_MAIN_IMAGE`,VERTEX_HEAD:`VERTEX_HEAD`,VERTEX_MAIN_SUPPORT:`VERTEX_MAIN_SUPPORT`},Im=class{constructor(){this.shaderParts=new Map([[Fm.FRAGMENT_HEAD,null],[Fm.FRAGMENT_MAIN_UV,null],[Fm.FRAGMENT_MAIN_IMAGE,null],[Fm.VERTEX_HEAD,null],[Fm.VERTEX_MAIN_SUPPORT,null]]),this.defines=new Map,this.uniforms=new Map,this.blendModes=new Map,this.extensions=new Set,this.attributes=Pm.NONE,this.varyings=new Set,this.uvTransformation=!1,this.readDepth=!1,this.colorSpace=Br}},Lm=!1,Rm=class{constructor(e=null){this.originalMaterials=new Map,this.material=null,this.materials=null,this.materialsBackSide=null,this.materialsDoubleSide=null,this.materialsFlatShaded=null,this.materialsFlatShadedBackSide=null,this.materialsFlatShadedDoubleSide=null,this.setMaterial(e),this.meshCount=0,this.replaceMaterial=e=>{if(e.isMesh){let t;if(e.material.flatShading)switch(e.material.side){case 2:t=this.materialsFlatShadedDoubleSide;break;case 1:t=this.materialsFlatShadedBackSide;break;default:t=this.materialsFlatShaded}else switch(e.material.side){case 2:t=this.materialsDoubleSide;break;case 1:t=this.materialsBackSide;break;default:t=this.materials}this.originalMaterials.set(e,e.material),e.material=e.isSkinnedMesh?t[2]:e.isInstancedMesh?t[1]:t[0],++this.meshCount}}}cloneMaterial(e){if(!(e instanceof Yl))return e.clone();let t=e.uniforms,n=new Map;for(let e in t){let r=t[e].value;r.isRenderTargetTexture&&(t[e].value=null,n.set(e,r))}let r=e.clone();for(let e of n)t[e[0]].value=e[1],r.uniforms[e[0]].value=e[1];return r}setMaterial(e){if(this.disposeMaterials(),this.material=e,e!==null){let t=this.materials=[this.cloneMaterial(e),this.cloneMaterial(e),this.cloneMaterial(e)];for(let n of t)n.uniforms=Object.assign({},e.uniforms),n.side=0;t[2].skinning=!0,this.materialsBackSide=t.map(t=>{let n=this.cloneMaterial(t);return n.uniforms=Object.assign({},e.uniforms),n.side=1,n}),this.materialsDoubleSide=t.map(t=>{let n=this.cloneMaterial(t);return n.uniforms=Object.assign({},e.uniforms),n.side=2,n}),this.materialsFlatShaded=t.map(t=>{let n=this.cloneMaterial(t);return n.uniforms=Object.assign({},e.uniforms),n.flatShading=!0,n}),this.materialsFlatShadedBackSide=t.map(t=>{let n=this.cloneMaterial(t);return n.uniforms=Object.assign({},e.uniforms),n.flatShading=!0,n.side=1,n}),this.materialsFlatShadedDoubleSide=t.map(t=>{let n=this.cloneMaterial(t);return n.uniforms=Object.assign({},e.uniforms),n.flatShading=!0,n.side=2,n})}}render(e,t,n){let r=e.shadowMap.enabled;if(e.shadowMap.enabled=!1,Lm){let r=this.originalMaterials;this.meshCount=0,t.traverse(this.replaceMaterial),e.render(t,n);for(let e of r)e[0].material=e[1];this.meshCount!==r.size&&r.clear()}else{let r=t.overrideMaterial;t.overrideMaterial=this.material,e.render(t,n),t.overrideMaterial=r}e.shadowMap.enabled=r}disposeMaterials(){if(this.material!==null){let e=this.materials.concat(this.materialsBackSide).concat(this.materialsDoubleSide).concat(this.materialsFlatShaded).concat(this.materialsFlatShadedBackSide).concat(this.materialsFlatShadedDoubleSide);for(let t of e)t.dispose()}}dispose(){this.originalMaterials.clear(),this.disposeMaterials()}static get workaroundEnabled(){return Lm}static set workaroundEnabled(e){Lm=e}},zm=-1,Bm=class extends ii{constructor(e=null,t=zm,n=zm,r=1){super(),e!==null&&this.addEventListener(`change`,()=>e.setSize(this.baseSize.width,this.baseSize.height)),this.baseSize=new U(1,1),this.preferredSize=new U(t,n),this.target=this.preferredSize,this.s=r,this.effectiveSize=new U,this.addEventListener(`change`,()=>this.updateEffectiveSize()),this.updateEffectiveSize()}updateEffectiveSize(){let e=this.baseSize,t=this.preferredSize,n=this.effectiveSize,r=this.scale;n.width=t.width===zm?t.height===zm?Math.round(e.width*r):Math.round(t.height*(e.width/Math.max(e.height,1))):t.width,n.height=t.height===zm?t.width===zm?Math.round(e.height*r):Math.round(t.width/Math.max(e.width/Math.max(e.height,1),1)):t.height}get width(){return this.effectiveSize.width}set width(e){this.preferredWidth=e}get height(){return this.effectiveSize.height}set height(e){this.preferredHeight=e}getWidth(){return this.width}getHeight(){return this.height}get scale(){return this.s}set scale(e){this.s!==e&&(this.s=e,this.preferredSize.setScalar(zm),this.dispatchEvent({type:`change`}))}getScale(){return this.scale}setScale(e){this.scale=e}get baseWidth(){return this.baseSize.width}set baseWidth(e){this.baseSize.width!==e&&(this.baseSize.width=e,this.dispatchEvent({type:`change`}))}getBaseWidth(){return this.baseWidth}setBaseWidth(e){this.baseWidth=e}get baseHeight(){return this.baseSize.height}set baseHeight(e){this.baseSize.height!==e&&(this.baseSize.height=e,this.dispatchEvent({type:`change`}))}getBaseHeight(){return this.baseHeight}setBaseHeight(e){this.baseHeight=e}setBaseSize(e,t){(this.baseSize.width!==e||this.baseSize.height!==t)&&(this.baseSize.set(e,t),this.dispatchEvent({type:`change`}))}get preferredWidth(){return this.preferredSize.width}set preferredWidth(e){this.preferredSize.width!==e&&(this.preferredSize.width=e,this.dispatchEvent({type:`change`}))}getPreferredWidth(){return this.preferredWidth}setPreferredWidth(e){this.preferredWidth=e}get preferredHeight(){return this.preferredSize.height}set preferredHeight(e){this.preferredSize.height!==e&&(this.preferredSize.height=e,this.dispatchEvent({type:`change`}))}getPreferredHeight(){return this.preferredHeight}setPreferredHeight(e){this.preferredHeight=e}setPreferredSize(e,t){(this.preferredSize.width!==e||this.preferredSize.height!==t)&&(this.preferredSize.set(e,t),this.dispatchEvent({type:`change`}))}copy(e){this.s=e.scale,this.baseSize.set(e.baseWidth,e.baseHeight),this.preferredSize.set(e.preferredWidth,e.preferredHeight),this.dispatchEvent({type:`change`})}static get AUTO_SIZE(){return zm}},Vm={SKIP:9,SET:30,ADD:0,ALPHA:1,AVERAGE:2,COLOR:3,COLOR_BURN:4,COLOR_DODGE:5,DARKEN:6,DIFFERENCE:7,DIVIDE:8,DST:9,EXCLUSION:10,HARD_LIGHT:11,HARD_MIX:12,HUE:13,INVERT:14,INVERT_RGB:15,LIGHTEN:16,LINEAR_BURN:17,LINEAR_DODGE:18,LINEAR_LIGHT:19,LUMINOSITY:20,MULTIPLY:21,NEGATION:22,NORMAL:23,OVERLAY:24,PIN_LIGHT:25,REFLECT:26,SATURATION:27,SCREEN:28,SOFT_LIGHT:29,SRC:30,SUBTRACT:31,VIVID_LIGHT:32},Hm=new Map([[Vm.ADD,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.ALPHA,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return mix(dst,src,src.a*opacity);}`],[Vm.AVERAGE,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=(dst.rgb+src.rgb)*0.5;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.COLOR,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(b.xy,a.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.COLOR_BURN,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=dst.rgb,b=src.rgb;vec3 c=mix(step(0.0,b)*(1.0-min(vec3(1.0),(1.0-a)/max(b,1e-9))),vec3(1.0),step(1.0,a));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.COLOR_DODGE,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=dst.rgb,b=src.rgb;vec3 c=step(0.0,a)*mix(min(vec3(1.0),a/max(1.0-b,1e-9)),vec3(1.0),step(1.0,b));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.DARKEN,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=min(dst.rgb,src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.DIFFERENCE,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=abs(dst.rgb-src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.DIVIDE,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb/max(src.rgb,1e-9);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.DST,null],[Vm.EXCLUSION,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb-2.0*dst.rgb*src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.HARD_LIGHT,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=min(dst.rgb,1.0);vec3 b=min(src.rgb,1.0);vec3 c=mix(2.0*a*b,1.0-2.0*(1.0-a)*(1.0-b),step(0.5,b));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.HARD_MIX,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=step(1.0,dst.rgb+src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.HUE,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(b.x,a.yz));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.INVERT,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(1.0-src.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.INVERT_RGB,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=src.rgb*max(1.0-dst.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.LIGHTEN,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(dst.rgb,src.rgb);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.LINEAR_BURN,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=clamp(src.rgb+dst.rgb-1.0,0.0,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.LINEAR_DODGE,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=min(dst.rgb+src.rgb,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.LINEAR_LIGHT,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=clamp(2.0*src.rgb+dst.rgb-1.0,0.0,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.LUMINOSITY,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(a.xy,b.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.MULTIPLY,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb*src.rgb;return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.NEGATION,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(1.0-abs(1.0-dst.rgb-src.rgb),0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.NORMAL,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return mix(dst,src,opacity);}`],[Vm.OVERLAY,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=2.0*src.rgb*dst.rgb;vec3 b=1.0-2.0*(1.0-src.rgb)*(1.0-dst.rgb);vec3 c=mix(a,b,step(0.5,dst.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.PIN_LIGHT,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 src2=2.0*src.rgb;vec3 c=mix(mix(src2,dst.rgb,step(0.5*dst.rgb,src.rgb)),max(src2-1.0,vec3(0.0)),step(dst.rgb,src2-1.0));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.REFLECT,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=min(dst.rgb*dst.rgb/max(1.0-src.rgb,1e-9),1.0);vec3 c=mix(a,src.rgb,step(1.0,src.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.SATURATION,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 a=RGBToHSL(dst.rgb);vec3 b=RGBToHSL(src.rgb);vec3 c=HSLToRGB(vec3(a.x,b.y,a.z));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.SCREEN,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=dst.rgb+src.rgb-min(dst.rgb*src.rgb,1.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.SOFT_LIGHT,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 src2=2.0*src.rgb;vec3 d=dst.rgb+(src2-1.0);vec3 w=step(0.5,src.rgb);vec3 a=dst.rgb-(1.0-src2)*dst.rgb*(1.0-dst.rgb);vec3 b=mix(d*(sqrt(dst.rgb)-dst.rgb),d*dst.rgb*((16.0*dst.rgb-12.0)*dst.rgb+3.0),w*(1.0-step(0.25,dst.rgb)));vec3 c=mix(a,b,w);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.SRC,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){return src;}`],[Vm.SUBTRACT,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=max(dst.rgb-src.rgb,0.0);return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`],[Vm.VIVID_LIGHT,`vec4 blend(const in vec4 dst,const in vec4 src,const in float opacity){vec3 c=mix(max(1.0-min((1.0-dst.rgb)/(2.0*src.rgb),1.0),0.0),min(dst.rgb/(2.0*(1.0-src.rgb)),1.0),step(0.5,src.rgb));return mix(dst,vec4(c,max(dst.a,src.a)),opacity);}`]]),Um=class extends ii{constructor(e,t=1){super(),this._blendFunction=e,this.opacity=new id(t)}getOpacity(){return this.opacity.value}setOpacity(e){this.opacity.value=e}get blendFunction(){return this._blendFunction}set blendFunction(e){this._blendFunction=e,this.dispatchEvent({type:`change`})}getBlendFunction(){return this.blendFunction}setBlendFunction(e){this.blendFunction=e}getShaderCode(){return Hm.get(this.blendFunction)}},Wm=class extends ii{constructor(e,t,{attributes:n=Pm.NONE,blendFunction:r=Vm.NORMAL,defines:i=new Map,uniforms:a=new Map,extensions:o=null,vertexShader:s=null}={}){super(),this.name=e,this.renderer=null,this.attributes=n,this.fragmentShader=t,this.vertexShader=s,this.defines=i,this.uniforms=a,this.extensions=o,this.blendMode=new Um(r),this.blendMode.addEventListener(`change`,e=>this.setChanged()),this._inputColorSpace=Br,this._outputColorSpace=``}get inputColorSpace(){return this._inputColorSpace}set inputColorSpace(e){this._inputColorSpace=e,this.setChanged()}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e,this.setChanged()}set mainScene(e){}set mainCamera(e){}getName(){return this.name}setRenderer(e){this.renderer=e}getDefines(){return this.defines}getUniforms(){return this.uniforms}getExtensions(){return this.extensions}getBlendMode(){return this.blendMode}getAttributes(){return this.attributes}setAttributes(e){this.attributes=e,this.setChanged()}getFragmentShader(){return this.fragmentShader}setFragmentShader(e){this.fragmentShader=e,this.setChanged()}getVertexShader(){return this.vertexShader}setVertexShader(e){this.vertexShader=e,this.setChanged()}setChanged(){this.dispatchEvent({type:`change`})}setDepthTexture(e,t=Rr){}update(e,t,n){}setSize(e,t){}initialize(e,t,n){}dispose(){for(let e of Object.keys(this)){let t=this[e];(t instanceof ea||t instanceof Go||t instanceof Zi||t instanceof bm)&&this[e].dispose()}}},Gm={VERY_SMALL:0,SMALL:1,MEDIUM:2,LARGE:3,VERY_LARGE:4,HUGE:5},Km=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;void main(){vec4 sum=texture2D(inputBuffer,vUv0);sum+=texture2D(inputBuffer,vUv1);sum+=texture2D(inputBuffer,vUv2);sum+=texture2D(inputBuffer,vUv3);gl_FragColor=sum*0.25;
#include <colorspace_fragment>
}`,qm=`uniform vec4 texelSize;uniform float kernel;uniform float scale;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;void main(){vec2 uv=position.xy*0.5+0.5;vec2 dUv=(texelSize.xy*vec2(kernel)+texelSize.zw)*scale;vUv0=vec2(uv.x-dUv.x,uv.y+dUv.y);vUv1=vec2(uv.x+dUv.x,uv.y+dUv.y);vUv2=vec2(uv.x+dUv.x,uv.y-dUv.y);vUv3=vec2(uv.x-dUv.x,uv.y-dUv.y);gl_Position=vec4(position.xy,1.0,1.0);}`,Jm=[new Float32Array([0,0]),new Float32Array([0,1,1]),new Float32Array([0,1,1,2]),new Float32Array([0,1,2,2,3]),new Float32Array([0,1,2,3,4,4,5]),new Float32Array([0,1,2,3,4,5,7,8,9,10])],Ym=class extends Yl{constructor(e=new Qi){super({name:`KawaseBlurMaterial`,uniforms:{inputBuffer:new id(null),texelSize:new id(new Qi),scale:new id(1),kernel:new id(0)},blending:0,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:Km,vertexShader:qm}),this.setTexelSize(e.x,e.y),this.kernelSize=Gm.MEDIUM}set inputBuffer(e){this.uniforms.inputBuffer.value=e}setInputBuffer(e){this.inputBuffer=e}get kernelSequence(){return Jm[this.kernelSize]}get scale(){return this.uniforms.scale.value}set scale(e){this.uniforms.scale.value=e}getScale(){return this.uniforms.scale.value}setScale(e){this.uniforms.scale.value=e}getKernel(){return null}get kernel(){return this.uniforms.kernel.value}set kernel(e){this.uniforms.kernel.value=e}setKernel(e){this.kernel=e}setTexelSize(e,t){this.uniforms.texelSize.value.set(e,t,e*.5,t*.5)}setSize(e,t){let n=1/e,r=1/t;this.uniforms.texelSize.value.set(n,r,n*.5,r*.5)}},Xm=class extends bm{constructor({kernelSize:e=Gm.MEDIUM,resolutionScale:t=.5,width:n=Bm.AUTO_SIZE,height:r=Bm.AUTO_SIZE,resolutionX:i=n,resolutionY:a=r}={}){super(`KawaseBlurPass`),this.renderTargetA=new ea(1,1,{depthBuffer:!1}),this.renderTargetA.texture.name=`Blur.Target.A`,this.renderTargetB=this.renderTargetA.clone(),this.renderTargetB.texture.name=`Blur.Target.B`;let o=this.resolution=new Bm(this,i,a,t);o.addEventListener(`change`,e=>this.setSize(o.baseWidth,o.baseHeight)),this._blurMaterial=new Ym,this._blurMaterial.kernelSize=e,this.copyMaterial=new wm}getResolution(){return this.resolution}get blurMaterial(){return this._blurMaterial}set blurMaterial(e){this._blurMaterial=e}get dithering(){return this.copyMaterial.dithering}set dithering(e){this.copyMaterial.dithering=e}get kernelSize(){return this.blurMaterial.kernelSize}set kernelSize(e){this.blurMaterial.kernelSize=e}get width(){return this.resolution.width}set width(e){this.resolution.preferredWidth=e}get height(){return this.resolution.height}set height(e){this.resolution.preferredHeight=e}get scale(){return this.blurMaterial.scale}set scale(e){this.blurMaterial.scale=e}getScale(){return this.blurMaterial.scale}setScale(e){this.blurMaterial.scale=e}getKernelSize(){return this.kernelSize}setKernelSize(e){this.kernelSize=e}getResolutionScale(){return this.resolution.scale}setResolutionScale(e){this.resolution.scale=e}render(e,t,n,r,i){let a=this.scene,o=this.camera,s=this.renderTargetA,c=this.renderTargetB,l=this.blurMaterial,u=l.kernelSequence,d=t;this.fullscreenMaterial=l;for(let t=0,n=u.length;t<n;++t){let n=t&1?c:s;l.kernel=u[t],l.inputBuffer=d.texture,e.setRenderTarget(n),e.render(a,o),d=n}this.fullscreenMaterial=this.copyMaterial,this.copyMaterial.inputBuffer=d.texture,e.setRenderTarget(this.renderToScreen?null:n),e.render(a,o)}setSize(e,t){let n=this.resolution;n.setBaseSize(e,t);let r=n.width,i=n.height;this.renderTargetA.setSize(r,i),this.renderTargetB.setSize(r,i),this.blurMaterial.setSize(e,t)}initialize(e,t,n){n!==void 0&&(this.renderTargetA.texture.type=n,this.renderTargetB.texture.type=n,n===1009?e!==null&&e.outputColorSpace===`srgb`&&(this.renderTargetA.texture.colorSpace=zr,this.renderTargetB.texture.colorSpace=zr):(this.blurMaterial.defines.FRAMEBUFFER_PRECISION_HIGH=`1`,this.copyMaterial.defines.FRAMEBUFFER_PRECISION_HIGH=`1`))}static get AUTO_SIZE(){return Bm.AUTO_SIZE}},Zm=`#include <common>
#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#ifdef RANGE
uniform vec2 range;
#elif defined(THRESHOLD)
uniform float threshold;uniform float smoothing;
#endif
varying vec2 vUv;void main(){vec4 texel=texture2D(inputBuffer,vUv);float l=luminance(texel.rgb);float mask=1.0;
#ifdef RANGE
float low=step(range.x,l);float high=step(l,range.y);mask=low*high;
#elif defined(THRESHOLD)
mask=smoothstep(threshold,threshold+smoothing,l);
#endif
#ifdef COLOR
gl_FragColor=texel*mask;
#else
gl_FragColor=vec4(l*mask);
#endif
}`,Qm=class extends Yl{constructor(e=!1,t=null){super({name:`LuminanceMaterial`,defines:{THREE_REVISION:`187`.replace(/\D+/g,``)},uniforms:{inputBuffer:new id(null),threshold:new id(0),smoothing:new id(1),range:new id(null)},blending:0,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:Zm,vertexShader:Cm}),this.colorOutput=e,this.luminanceRange=t}set inputBuffer(e){this.uniforms.inputBuffer.value=e}setInputBuffer(e){this.uniforms.inputBuffer.value=e}get threshold(){return this.uniforms.threshold.value}set threshold(e){this.smoothing>0||e>0?this.defines.THRESHOLD=`1`:delete this.defines.THRESHOLD,this.uniforms.threshold.value=e}getThreshold(){return this.threshold}setThreshold(e){this.threshold=e}get smoothing(){return this.uniforms.smoothing.value}set smoothing(e){this.threshold>0||e>0?this.defines.THRESHOLD=`1`:delete this.defines.THRESHOLD,this.uniforms.smoothing.value=e}getSmoothingFactor(){return this.smoothing}setSmoothingFactor(e){this.smoothing=e}get useThreshold(){return this.threshold>0||this.smoothing>0}set useThreshold(e){}get colorOutput(){return this.defines.COLOR!==void 0}set colorOutput(e){e?this.defines.COLOR=`1`:delete this.defines.COLOR,this.needsUpdate=!0}isColorOutputEnabled(e){return this.colorOutput}setColorOutputEnabled(e){this.colorOutput=e}get useRange(){return this.luminanceRange!==null}set useRange(e){this.luminanceRange=null}get luminanceRange(){return this.uniforms.range.value}set luminanceRange(e){e===null?delete this.defines.RANGE:this.defines.RANGE=`1`,this.uniforms.range.value=e,this.needsUpdate=!0}getLuminanceRange(){return this.luminanceRange}setLuminanceRange(e){this.luminanceRange=e}},$m=class extends bm{constructor({renderTarget:e,luminanceRange:t,colorOutput:n,resolutionScale:r=1,width:i=Bm.AUTO_SIZE,height:a=Bm.AUTO_SIZE,resolutionX:o=i,resolutionY:s=a}={}){super(`LuminancePass`),this.fullscreenMaterial=new Qm(n,t),this.needsSwap=!1,this.renderTarget=e,this.renderTarget===void 0&&(this.renderTarget=new ea(1,1,{depthBuffer:!1}),this.renderTarget.texture.name=`LuminancePass.Target`);let c=this.resolution=new Bm(this,o,s,r);c.addEventListener(`change`,e=>this.setSize(c.baseWidth,c.baseHeight))}get texture(){return this.renderTarget.texture}getTexture(){return this.renderTarget.texture}getResolution(){return this.resolution}render(e,t,n,r,i){let a=this.fullscreenMaterial;a.inputBuffer=t.texture,e.setRenderTarget(this.renderToScreen?null:this.renderTarget),e.render(this.scene,this.camera)}setSize(e,t){let n=this.resolution;n.setBaseSize(e,t),this.renderTarget.setSize(n.width,n.height)}initialize(e,t,n){n!==void 0&&n!==1009&&(this.renderTarget.texture.type=n,this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH=`1`)}},eh=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#define WEIGHT_INNER 0.125
#define WEIGHT_OUTER 0.05556
varying vec2 vUv;varying vec2 vUv00;varying vec2 vUv01;varying vec2 vUv02;varying vec2 vUv03;varying vec2 vUv04;varying vec2 vUv05;varying vec2 vUv06;varying vec2 vUv07;varying vec2 vUv08;varying vec2 vUv09;varying vec2 vUv10;varying vec2 vUv11;float clampToBorder(const in vec2 uv){return float(uv.s>=0.0&&uv.s<=1.0&&uv.t>=0.0&&uv.t<=1.0);}void main(){vec4 c=vec4(0.0);vec4 w=WEIGHT_INNER*vec4(clampToBorder(vUv00),clampToBorder(vUv01),clampToBorder(vUv02),clampToBorder(vUv03));c+=w.x*texture2D(inputBuffer,vUv00);c+=w.y*texture2D(inputBuffer,vUv01);c+=w.z*texture2D(inputBuffer,vUv02);c+=w.w*texture2D(inputBuffer,vUv03);w=WEIGHT_OUTER*vec4(clampToBorder(vUv04),clampToBorder(vUv05),clampToBorder(vUv06),clampToBorder(vUv07));c+=w.x*texture2D(inputBuffer,vUv04);c+=w.y*texture2D(inputBuffer,vUv05);c+=w.z*texture2D(inputBuffer,vUv06);c+=w.w*texture2D(inputBuffer,vUv07);w=WEIGHT_OUTER*vec4(clampToBorder(vUv08),clampToBorder(vUv09),clampToBorder(vUv10),clampToBorder(vUv11));c+=w.x*texture2D(inputBuffer,vUv08);c+=w.y*texture2D(inputBuffer,vUv09);c+=w.z*texture2D(inputBuffer,vUv10);c+=w.w*texture2D(inputBuffer,vUv11);c+=WEIGHT_OUTER*texture2D(inputBuffer,vUv);gl_FragColor=c;
#include <colorspace_fragment>
}`,th=`uniform vec2 texelSize;varying vec2 vUv;varying vec2 vUv00;varying vec2 vUv01;varying vec2 vUv02;varying vec2 vUv03;varying vec2 vUv04;varying vec2 vUv05;varying vec2 vUv06;varying vec2 vUv07;varying vec2 vUv08;varying vec2 vUv09;varying vec2 vUv10;varying vec2 vUv11;void main(){vUv=position.xy*0.5+0.5;vUv00=vUv+texelSize*vec2(-1.0,1.0);vUv01=vUv+texelSize*vec2(1.0,1.0);vUv02=vUv+texelSize*vec2(-1.0,-1.0);vUv03=vUv+texelSize*vec2(1.0,-1.0);vUv04=vUv+texelSize*vec2(-2.0,2.0);vUv05=vUv+texelSize*vec2(0.0,2.0);vUv06=vUv+texelSize*vec2(2.0,2.0);vUv07=vUv+texelSize*vec2(-2.0,0.0);vUv08=vUv+texelSize*vec2(2.0,0.0);vUv09=vUv+texelSize*vec2(-2.0,-2.0);vUv10=vUv+texelSize*vec2(0.0,-2.0);vUv11=vUv+texelSize*vec2(2.0,-2.0);gl_Position=vec4(position.xy,1.0,1.0);}`,nh=class extends Yl{constructor(){super({name:`DownsamplingMaterial`,uniforms:{inputBuffer:new id(null),texelSize:new id(new U)},blending:0,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:eh,vertexShader:th})}set inputBuffer(e){this.uniforms.inputBuffer.value=e}setSize(e,t){this.uniforms.texelSize.value.set(1/e,1/t)}},rh=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;uniform mediump sampler2D supportBuffer;
#else
uniform lowp sampler2D inputBuffer;uniform lowp sampler2D supportBuffer;
#endif
uniform float radius;varying vec2 vUv;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;varying vec2 vUv4;varying vec2 vUv5;varying vec2 vUv6;varying vec2 vUv7;void main(){vec4 c=vec4(0.0);c+=texture2D(inputBuffer,vUv0)*0.0625;c+=texture2D(inputBuffer,vUv1)*0.125;c+=texture2D(inputBuffer,vUv2)*0.0625;c+=texture2D(inputBuffer,vUv3)*0.125;c+=texture2D(inputBuffer,vUv)*0.25;c+=texture2D(inputBuffer,vUv4)*0.125;c+=texture2D(inputBuffer,vUv5)*0.0625;c+=texture2D(inputBuffer,vUv6)*0.125;c+=texture2D(inputBuffer,vUv7)*0.0625;vec4 baseColor=texture2D(supportBuffer,vUv);gl_FragColor=mix(baseColor,c,radius);
#include <colorspace_fragment>
}`,ih=`uniform vec2 texelSize;varying vec2 vUv;varying vec2 vUv0;varying vec2 vUv1;varying vec2 vUv2;varying vec2 vUv3;varying vec2 vUv4;varying vec2 vUv5;varying vec2 vUv6;varying vec2 vUv7;void main(){vUv=position.xy*0.5+0.5;vUv0=vUv+texelSize*vec2(-1.0,1.0);vUv1=vUv+texelSize*vec2(0.0,1.0);vUv2=vUv+texelSize*vec2(1.0,1.0);vUv3=vUv+texelSize*vec2(-1.0,0.0);vUv4=vUv+texelSize*vec2(1.0,0.0);vUv5=vUv+texelSize*vec2(-1.0,-1.0);vUv6=vUv+texelSize*vec2(0.0,-1.0);vUv7=vUv+texelSize*vec2(1.0,-1.0);gl_Position=vec4(position.xy,1.0,1.0);}`,ah=class extends Yl{constructor(){super({name:`UpsamplingMaterial`,uniforms:{inputBuffer:new id(null),supportBuffer:new id(null),texelSize:new id(new U),radius:new id(.85)},blending:0,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:rh,vertexShader:ih})}set inputBuffer(e){this.uniforms.inputBuffer.value=e}set supportBuffer(e){this.uniforms.supportBuffer.value=e}get radius(){return this.uniforms.radius.value}set radius(e){this.uniforms.radius.value=e}setSize(e,t){this.uniforms.texelSize.value.set(1/e,1/t)}},oh=class extends bm{constructor(){super(`MipmapBlurPass`),this.needsSwap=!1,this.renderTarget=new ea(1,1,{depthBuffer:!1}),this.renderTarget.texture.name=`Upsampling.Mipmap0`,this.downsamplingMipmaps=[],this.upsamplingMipmaps=[],this.downsamplingMaterial=new nh,this.upsamplingMaterial=new ah,this.resolution=new U}get texture(){return this.renderTarget.texture}get levels(){return this.downsamplingMipmaps.length}set levels(e){if(this.levels!==e){let t=this.renderTarget;this.dispose(),this.downsamplingMipmaps=[],this.upsamplingMipmaps=[];for(let n=0;n<e;++n){let e=t.clone();e.texture.name=`Downsampling.Mipmap`+n,this.downsamplingMipmaps.push(e)}this.upsamplingMipmaps.push(t);for(let n=1,r=e-1;n<r;++n){let e=t.clone();e.texture.name=`Upsampling.Mipmap`+n,this.upsamplingMipmaps.push(e)}this.setSize(this.resolution.x,this.resolution.y)}}get radius(){return this.upsamplingMaterial.radius}set radius(e){this.upsamplingMaterial.radius=e}render(e,t,n,r,i){let{scene:a,camera:o}=this,{downsamplingMaterial:s,upsamplingMaterial:c}=this,{downsamplingMipmaps:l,upsamplingMipmaps:u}=this,d=t;this.fullscreenMaterial=s;for(let t=0,n=l.length;t<n;++t){let n=l[t];s.setSize(d.width,d.height),s.inputBuffer=d.texture,e.setRenderTarget(n),e.render(a,o),d=n}this.fullscreenMaterial=c;for(let t=u.length-1;t>=0;--t){let n=u[t];c.setSize(d.width,d.height),c.inputBuffer=d.texture,c.supportBuffer=l[t].texture,e.setRenderTarget(n),e.render(a,o),d=n}}setSize(e,t){let n=this.resolution;n.set(e,t);let r=n.width,i=n.height;for(let e=0,t=this.downsamplingMipmaps.length;e<t;++e)r=Math.round(r*.5),i=Math.round(i*.5),this.downsamplingMipmaps[e].setSize(r,i),e<this.upsamplingMipmaps.length&&this.upsamplingMipmaps[e].setSize(r,i)}initialize(e,t,n){if(n!==void 0){let t=this.downsamplingMipmaps.concat(this.upsamplingMipmaps);for(let e of t)e.texture.type=n;if(n!==1009)this.downsamplingMaterial.defines.FRAMEBUFFER_PRECISION_HIGH=`1`,this.upsamplingMaterial.defines.FRAMEBUFFER_PRECISION_HIGH=`1`;else if(e!==null&&e.outputColorSpace===`srgb`)for(let e of t)e.texture.colorSpace=zr}}dispose(){super.dispose();for(let e of this.downsamplingMipmaps.concat(this.upsamplingMipmaps))e.dispose()}},sh=`#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D map;
#else
uniform lowp sampler2D map;
#endif
uniform float intensity;void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){outputColor=texture2D(map,uv)*intensity;}`,ch=class extends Wm{constructor({blendFunction:e=Vm.SCREEN,luminanceThreshold:t=1,luminanceSmoothing:n=.03,mipmapBlur:r=!0,intensity:i=1,radius:a=.85,levels:o=8,kernelSize:s=Gm.LARGE,resolutionScale:c=.5,width:l=Bm.AUTO_SIZE,height:u=Bm.AUTO_SIZE,resolutionX:d=l,resolutionY:f=u}={}){super(`BloomEffect`,sh,{blendFunction:e,uniforms:new Map([[`map`,new id(null)],[`intensity`,new id(i)]])}),this.renderTarget=new ea(1,1,{depthBuffer:!1}),this.renderTarget.texture.name=`Bloom.Target`,this.blurPass=new Xm({kernelSize:s}),this.luminancePass=new $m({colorOutput:!0}),this.luminanceMaterial.threshold=t,this.luminanceMaterial.smoothing=n,this.mipmapBlurPass=new oh,this.mipmapBlurPass.enabled=r,this.mipmapBlurPass.radius=a,this.mipmapBlurPass.levels=o,this.uniforms.get(`map`).value=r?this.mipmapBlurPass.texture:this.renderTarget.texture;let p=this.resolution=new Bm(this,d,f,c);p.addEventListener(`change`,e=>this.setSize(p.baseWidth,p.baseHeight))}get texture(){return this.mipmapBlurPass.enabled?this.mipmapBlurPass.texture:this.renderTarget.texture}getTexture(){return this.texture}getResolution(){return this.resolution}getBlurPass(){return this.blurPass}getLuminancePass(){return this.luminancePass}get luminanceMaterial(){return this.luminancePass.fullscreenMaterial}getLuminanceMaterial(){return this.luminancePass.fullscreenMaterial}get width(){return this.resolution.width}set width(e){this.resolution.preferredWidth=e}get height(){return this.resolution.height}set height(e){this.resolution.preferredHeight=e}get dithering(){return this.blurPass.dithering}set dithering(e){this.blurPass.dithering=e}get kernelSize(){return this.blurPass.kernelSize}set kernelSize(e){this.blurPass.kernelSize=e}get distinction(){return console.warn(this.name,`distinction was removed`),1}set distinction(e){console.warn(this.name,`distinction was removed`)}get intensity(){return this.uniforms.get(`intensity`).value}set intensity(e){this.uniforms.get(`intensity`).value=e}getIntensity(){return this.intensity}setIntensity(e){this.intensity=e}getResolutionScale(){return this.resolution.scale}setResolutionScale(e){this.resolution.scale=e}update(e,t,n){let r=this.renderTarget,i=this.luminancePass;i.enabled?(i.render(e,t),this.mipmapBlurPass.enabled?this.mipmapBlurPass.render(e,i.renderTarget):this.blurPass.render(e,i.renderTarget,r)):this.mipmapBlurPass.enabled?this.mipmapBlurPass.render(e,t):this.blurPass.render(e,t,r)}setSize(e,t){let n=this.resolution;n.setBaseSize(e,t),this.renderTarget.setSize(n.width,n.height),this.blurPass.resolution.copy(n),this.luminancePass.setSize(e,t),this.mipmapBlurPass.setSize(e,t)}initialize(e,t,n){this.blurPass.initialize(e,t,n),this.luminancePass.initialize(e,t,n),this.mipmapBlurPass.initialize(e,t,n),n!==void 0&&(this.renderTarget.texture.type=n,e!==null&&e.outputColorSpace===`srgb`&&(this.renderTarget.texture.colorSpace=zr))}},lh=class extends bm{constructor(e,t,n=null){super(`RenderPass`,e,t),this.needsSwap=!1,this.needsDepthBlit=!0,this.clearPass=new Dm,this.overrideMaterialManager=n===null?null:new Rm(n),this.ignoreBackground=!1,this.skipShadowMapUpdate=!1,this.selection=null}set mainScene(e){this.scene=e}set mainCamera(e){this.camera=e}get renderToScreen(){return super.renderToScreen}set renderToScreen(e){super.renderToScreen=e,this.clearPass.renderToScreen=e}get overrideMaterial(){let e=this.overrideMaterialManager;return e===null?null:e.material}set overrideMaterial(e){let t=this.overrideMaterialManager;e===null?t!==null&&(t.dispose(),this.overrideMaterialManager=null):t===null?this.overrideMaterialManager=new Rm(e):t.setMaterial(e)}getOverrideMaterial(){return this.overrideMaterial}setOverrideMaterial(e){this.overrideMaterial=e}get clear(){return this.clearPass.enabled}set clear(e){this.clearPass.enabled=e}getSelection(){return this.selection}setSelection(e){this.selection=e}isBackgroundDisabled(){return this.ignoreBackground}setBackgroundDisabled(e){this.ignoreBackground=e}isShadowMapDisabled(){return this.skipShadowMapUpdate}setShadowMapDisabled(e){this.skipShadowMapUpdate=e}getClearPass(){return this.clearPass}render(e,t,n,r,i){let a=this.scene,o=this.camera,s=this.selection,c=o.layers.mask,l=a.background,u=e.shadowMap.autoUpdate,d=this.renderToScreen?null:t;s!==null&&o.layers.set(s.getLayer()),this.skipShadowMapUpdate&&(e.shadowMap.autoUpdate=!1),(this.ignoreBackground||this.clearPass.overrideClearColor!==null)&&(a.background=null),this.clearPass.enabled&&this.clearPass.render(e,t),e.setRenderTarget(d),this.overrideMaterialManager===null?e.render(a,o):this.overrideMaterialManager.render(e,a,o),o.layers.mask=c,a.background=l,e.shadowMap.autoUpdate=u}},uh={LINEAR:0,REINHARD:1,REINHARD2:2,REINHARD2_ADAPTIVE:3,UNCHARTED2:4,OPTIMIZED_CINEON:5,CINEON:5,ACES_FILMIC:6,AGX:7,NEUTRAL:8},dh={DEFAULT:0,ESKIL:1},fh=`#include <packing>
#define packFloatToRGBA(v) packDepthToRGBA(v)
#define unpackRGBAToFloat(v) unpackRGBAToDepth(v)
uniform lowp sampler2D luminanceBuffer0;uniform lowp sampler2D luminanceBuffer1;uniform float minLuminance;uniform float deltaTime;uniform float tau;varying vec2 vUv;void main(){float l0=unpackRGBAToFloat(texture2D(luminanceBuffer0,vUv));
#if __VERSION__ < 300
float l1=texture2DLodEXT(luminanceBuffer1,vUv,MIP_LEVEL_1X1).r;
#else
float l1=textureLod(luminanceBuffer1,vUv,MIP_LEVEL_1X1).r;
#endif
l0=max(minLuminance,l0);l1=max(minLuminance,l1);float adaptedLum=l0+(l1-l0)*(1.0-exp(-deltaTime*tau));gl_FragColor=(adaptedLum==1.0)?vec4(1.0):packFloatToRGBA(adaptedLum);}`,ph=class extends Yl{constructor(){super({name:`AdaptiveLuminanceMaterial`,defines:{MIP_LEVEL_1X1:`0.0`},uniforms:{luminanceBuffer0:new id(null),luminanceBuffer1:new id(null),minLuminance:new id(.01),deltaTime:new id(0),tau:new id(1)},extensions:{shaderTextureLOD:!0},blending:0,toneMapped:!1,depthWrite:!1,depthTest:!1,fragmentShader:fh,vertexShader:Cm})}set luminanceBuffer0(e){this.uniforms.luminanceBuffer0.value=e}setLuminanceBuffer0(e){this.uniforms.luminanceBuffer0.value=e}set luminanceBuffer1(e){this.uniforms.luminanceBuffer1.value=e}setLuminanceBuffer1(e){this.uniforms.luminanceBuffer1.value=e}set mipLevel1x1(e){this.defines.MIP_LEVEL_1X1=e.toFixed(1),this.needsUpdate=!0}setMipLevel1x1(e){this.mipLevel1x1=e}set deltaTime(e){this.uniforms.deltaTime.value=e}setDeltaTime(e){this.uniforms.deltaTime.value=e}get minLuminance(){return this.uniforms.minLuminance.value}set minLuminance(e){this.uniforms.minLuminance.value=e}getMinLuminance(){return this.uniforms.minLuminance.value}setMinLuminance(e){this.uniforms.minLuminance.value=e}get adaptationRate(){return this.uniforms.tau.value}set adaptationRate(e){this.uniforms.tau.value=e}getAdaptationRate(){return this.uniforms.tau.value}setAdaptationRate(e){this.uniforms.tau.value=e}},mh=class extends bm{constructor(e,{minLuminance:t=.01,adaptationRate:n=1}={}){super(`AdaptiveLuminancePass`),this.fullscreenMaterial=new ph,this.needsSwap=!1,this.renderTargetPrevious=new ea(1,1,{minFilter:bn,magFilter:bn,depthBuffer:!1}),this.renderTargetPrevious.texture.name=`Luminance.Previous`;let r=this.fullscreenMaterial;r.luminanceBuffer0=this.renderTargetPrevious.texture,r.luminanceBuffer1=e,r.minLuminance=t,r.adaptationRate=n,this.renderTargetAdapted=this.renderTargetPrevious.clone(),this.renderTargetAdapted.texture.name=`Luminance.Adapted`,this.copyPass=new Tm(this.renderTargetPrevious,!1)}get texture(){return this.renderTargetAdapted.texture}getTexture(){return this.renderTargetAdapted.texture}set mipLevel1x1(e){this.fullscreenMaterial.mipLevel1x1=e}get adaptationRate(){return this.fullscreenMaterial.adaptationRate}set adaptationRate(e){this.fullscreenMaterial.adaptationRate=e}render(e,t,n,r,i){this.fullscreenMaterial.deltaTime=r,e.setRenderTarget(this.renderToScreen?null:this.renderTargetAdapted),e.render(this.scene,this.camera),this.copyPass.render(e,this.renderTargetAdapted)}},hh=`#include <tonemapping_pars_fragment>
uniform float whitePoint;
#if TONE_MAPPING_MODE == 2 || TONE_MAPPING_MODE == 3
uniform float middleGrey;
#if TONE_MAPPING_MODE == 3
uniform lowp sampler2D luminanceBuffer;
#else
uniform float averageLuminance;
#endif
vec3 Reinhard2ToneMapping(vec3 color){color*=toneMappingExposure;float l=luminance(color);
#if TONE_MAPPING_MODE == 3
float lumAvg=unpackRGBAToFloat(texture2D(luminanceBuffer,vec2(0.5)));
#else
float lumAvg=averageLuminance;
#endif
float lumScaled=(l*middleGrey)/max(lumAvg,1e-6);float lumCompressed=lumScaled*(1.0+lumScaled/(whitePoint*whitePoint));lumCompressed/=(1.0+lumScaled);return clamp(lumCompressed*color,0.0,1.0);}
#elif TONE_MAPPING_MODE == 4
#define A 0.15
#define B 0.50
#define C 0.10
#define D 0.20
#define E 0.02
#define F 0.30
vec3 Uncharted2Helper(const in vec3 x){return((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F;}vec3 Uncharted2ToneMapping(vec3 color){color*=toneMappingExposure;return clamp(Uncharted2Helper(color)/Uncharted2Helper(vec3(whitePoint)),0.0,1.0);}
#endif
void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){
#if TONE_MAPPING_MODE == 2 || TONE_MAPPING_MODE == 3
outputColor=vec4(Reinhard2ToneMapping(inputColor.rgb),inputColor.a);
#elif TONE_MAPPING_MODE == 4
outputColor=vec4(Uncharted2ToneMapping(inputColor.rgb),inputColor.a);
#else
outputColor=vec4(toneMapping(inputColor.rgb),inputColor.a);
#endif
}`,gh=class extends Wm{constructor({blendFunction:e=Vm.SRC,adaptive:t=!1,mode:n=t?uh.REINHARD2_ADAPTIVE:uh.AGX,resolution:r=256,maxLuminance:i=4,whitePoint:a=i,middleGrey:o=.6,minLuminance:s=.01,averageLuminance:c=1,adaptationRate:l=1}={}){super(`ToneMappingEffect`,hh,{blendFunction:e,uniforms:new Map([[`luminanceBuffer`,new id(null)],[`maxLuminance`,new id(i)],[`whitePoint`,new id(a)],[`middleGrey`,new id(o)],[`averageLuminance`,new id(c)]])}),this.renderTargetLuminance=new ea(1,1,{minFilter:Tn,depthBuffer:!1}),this.renderTargetLuminance.texture.generateMipmaps=!0,this.renderTargetLuminance.texture.name=`Luminance`,this.luminancePass=new $m({renderTarget:this.renderTargetLuminance}),this.adaptiveLuminancePass=new mh(this.luminancePass.texture,{minLuminance:s,adaptationRate:l}),this.uniforms.get(`luminanceBuffer`).value=this.adaptiveLuminancePass.texture,this.resolution=r,this.mode=n}get mode(){return Number(this.defines.get(`TONE_MAPPING_MODE`))}set mode(e){if(this.mode===e)return;let t=`187`.replace(/\D+/g,``)>=168?`CineonToneMapping(texel)`:`OptimizedCineonToneMapping(texel)`;switch(this.defines.clear(),this.defines.set(`TONE_MAPPING_MODE`,e.toFixed(0)),e){case uh.LINEAR:this.defines.set(`toneMapping(texel)`,`LinearToneMapping(texel)`);break;case uh.REINHARD:this.defines.set(`toneMapping(texel)`,`ReinhardToneMapping(texel)`);break;case uh.CINEON:case uh.OPTIMIZED_CINEON:this.defines.set(`toneMapping(texel)`,t);break;case uh.ACES_FILMIC:this.defines.set(`toneMapping(texel)`,`ACESFilmicToneMapping(texel)`);break;case uh.AGX:this.defines.set(`toneMapping(texel)`,`AgXToneMapping(texel)`);break;case uh.NEUTRAL:this.defines.set(`toneMapping(texel)`,`NeutralToneMapping(texel)`);break;default:this.defines.set(`toneMapping(texel)`,`texel`)}this.adaptiveLuminancePass.enabled=e===uh.REINHARD2_ADAPTIVE,this.setChanged()}getMode(){return this.mode}setMode(e){this.mode=e}get whitePoint(){return this.uniforms.get(`whitePoint`).value}set whitePoint(e){this.uniforms.get(`whitePoint`).value=e}get middleGrey(){return this.uniforms.get(`middleGrey`).value}set middleGrey(e){this.uniforms.get(`middleGrey`).value=e}get averageLuminance(){return this.uniforms.get(`averageLuminance`).value}set averageLuminance(e){this.uniforms.get(`averageLuminance`).value=e}get adaptiveLuminanceMaterial(){return this.adaptiveLuminancePass.fullscreenMaterial}getAdaptiveLuminanceMaterial(){return this.adaptiveLuminanceMaterial}get resolution(){return this.luminancePass.resolution.width}set resolution(e){let t=Math.max(0,Math.ceil(Math.log2(e))),n=2**t;this.luminancePass.resolution.setPreferredSize(n,n),this.adaptiveLuminanceMaterial.mipLevel1x1=t}getResolution(){return this.resolution}setResolution(e){this.resolution=e}get adaptive(){return this.mode===uh.REINHARD2_ADAPTIVE}set adaptive(e){this.mode=e?uh.REINHARD2_ADAPTIVE:uh.REINHARD2}get adaptationRate(){return this.adaptiveLuminanceMaterial.adaptationRate}set adaptationRate(e){this.adaptiveLuminanceMaterial.adaptationRate=e}get distinction(){return console.warn(this.name,`distinction was removed.`),1}set distinction(e){console.warn(this.name,`distinction was removed.`)}update(e,t,n){this.adaptiveLuminancePass.enabled&&(this.luminancePass.render(e,t),this.adaptiveLuminancePass.render(e,null,null,n))}initialize(e,t,n){this.adaptiveLuminancePass.initialize(e,t,n)}},_h=`uniform float offset;uniform float darkness;void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){const vec2 center=vec2(0.5);vec3 color=inputColor.rgb;
#if VIGNETTE_TECHNIQUE == 0
float d=distance(uv,center);color*=smoothstep(0.8,offset*0.799,d*(darkness+offset));
#else
vec2 coord=(uv-center)*vec2(offset);color=mix(color,vec3(1.0-darkness),dot(coord,coord));
#endif
outputColor=vec4(color,inputColor.a);}`,vh=class extends Wm{constructor({blendFunction:e,eskil:t=!1,technique:n=t?dh.ESKIL:dh.DEFAULT,offset:r=.5,darkness:i=.5}={}){super(`VignetteEffect`,_h,{blendFunction:e,defines:new Map([[`VIGNETTE_TECHNIQUE`,n.toFixed(0)]]),uniforms:new Map([[`offset`,new id(r)],[`darkness`,new id(i)]])})}get technique(){return Number(this.defines.get(`VIGNETTE_TECHNIQUE`))}set technique(e){this.technique!==e&&(this.defines.set(`VIGNETTE_TECHNIQUE`,e.toFixed(0)),this.setChanged())}get eskil(){return this.technique===dh.ESKIL}set eskil(e){this.technique=e?dh.ESKIL:dh.DEFAULT}getTechnique(){return this.technique}setTechnique(e){this.technique=e}get offset(){return this.uniforms.get(`offset`).value}set offset(e){this.uniforms.get(`offset`).value=e}getOffset(){return this.offset}setOffset(e){this.offset=e}get darkness(){return this.uniforms.get(`darkness`).value}set darkness(e){this.uniforms.get(`darkness`).value=e}getDarkness(){return this.darkness}setDarkness(e){this.darkness=e}},yh=`#include <common>
#include <packing>
#include <dithering_pars_fragment>
#define packFloatToRGBA(v) packDepthToRGBA(v)
#define unpackRGBAToFloat(v) unpackRGBAToDepth(v)
#ifdef FRAMEBUFFER_PRECISION_HIGH
uniform mediump sampler2D inputBuffer;
#else
uniform lowp sampler2D inputBuffer;
#endif
#if DEPTH_PACKING == 3201
uniform lowp sampler2D depthBuffer;
#elif defined(GL_FRAGMENT_PRECISION_HIGH)
uniform highp sampler2D depthBuffer;
#else
uniform mediump sampler2D depthBuffer;
#endif
uniform vec2 resolution;uniform vec2 texelSize;uniform float cameraNear;uniform float cameraFar;uniform float aspect;uniform float time;varying vec2 vUv;vec4 sRGBToLinear(const in vec4 value){return vec4(mix(pow(value.rgb*0.9478672986+vec3(0.0521327014),vec3(2.4)),value.rgb*0.0773993808,vec3(lessThanEqual(value.rgb,vec3(0.04045)))),value.a);}float readDepth(const in vec2 uv){
#if DEPTH_PACKING == 3201
float depth=unpackRGBAToDepth(texture2D(depthBuffer,uv));
#else
float depth=texture2D(depthBuffer,uv).r;
#endif
#if defined(USE_LOGARITHMIC_DEPTH_BUFFER) || defined(LOG_DEPTH)
float d=pow(2.0,depth*log2(cameraFar+1.0))-1.0;float a=cameraFar/(cameraFar-cameraNear);float b=cameraFar*cameraNear/(cameraNear-cameraFar);depth=a+b/d;
#elif defined(USE_REVERSED_DEPTH_BUFFER)
depth=1.0-depth;
#endif
return depth;}float getViewZ(const in float depth){
#ifdef PERSPECTIVE_CAMERA
return perspectiveDepthToViewZ(depth,cameraNear,cameraFar);
#else
return orthographicDepthToViewZ(depth,cameraNear,cameraFar);
#endif
}vec3 RGBToHCV(const in vec3 RGB){vec4 P=mix(vec4(RGB.bg,-1.0,2.0/3.0),vec4(RGB.gb,0.0,-1.0/3.0),step(RGB.b,RGB.g));vec4 Q=mix(vec4(P.xyw,RGB.r),vec4(RGB.r,P.yzx),step(P.x,RGB.r));float C=Q.x-min(Q.w,Q.y);float H=abs((Q.w-Q.y)/(6.0*C+EPSILON)+Q.z);return vec3(H,C,Q.x);}vec3 RGBToHSL(const in vec3 RGB){vec3 HCV=RGBToHCV(RGB);float L=HCV.z-HCV.y*0.5;float S=HCV.y/(1.0-abs(L*2.0-1.0)+EPSILON);return vec3(HCV.x,S,L);}vec3 HueToRGB(const in float H){float R=abs(H*6.0-3.0)-1.0;float G=2.0-abs(H*6.0-2.0);float B=2.0-abs(H*6.0-4.0);return clamp(vec3(R,G,B),0.0,1.0);}vec3 HSLToRGB(const in vec3 HSL){vec3 RGB=HueToRGB(HSL.x);float C=(1.0-abs(2.0*HSL.z-1.0))*HSL.y;return(RGB-0.5)*C+HSL.z;}FRAGMENT_HEAD void main(){FRAGMENT_MAIN_UV vec4 color0=texture2D(inputBuffer,UV);vec4 color1=vec4(0.0);FRAGMENT_MAIN_IMAGE color0.a=clamp(color0.a,0.0,1.0);gl_FragColor=color0;
#ifdef ENCODE_OUTPUT
#include <colorspace_fragment>
#endif
#include <dithering_fragment>
}`,bh=`uniform vec2 resolution;uniform vec2 texelSize;uniform float cameraNear;uniform float cameraFar;uniform float aspect;uniform float time;varying vec2 vUv;VERTEX_HEAD void main(){vUv=position.xy*0.5+0.5;VERTEX_MAIN_SUPPORT gl_Position=vec4(position.xy,1.0,1.0);}`,xh=class extends Yl{constructor(e,t,n,r,i=!1){super({name:`EffectMaterial`,defines:{THREE_REVISION:`187`.replace(/\D+/g,``),DEPTH_PACKING:`0`,ENCODE_OUTPUT:`1`},uniforms:{inputBuffer:new id(null),depthBuffer:new id(null),resolution:new id(new U),texelSize:new id(new U),cameraNear:new id(.3),cameraFar:new id(1e3),aspect:new id(1),time:new id(0)},blending:0,toneMapped:!1,depthWrite:!1,depthTest:!1,dithering:i}),e&&this.setShaderParts(e),t&&this.setDefines(t),n&&this.setUniforms(n),this.copyCameraSettings(r)}set inputBuffer(e){this.uniforms.inputBuffer.value=e}setInputBuffer(e){this.uniforms.inputBuffer.value=e}get depthBuffer(){return this.uniforms.depthBuffer.value}set depthBuffer(e){this.uniforms.depthBuffer.value=e}get depthPacking(){return Number(this.defines.DEPTH_PACKING)}set depthPacking(e){this.defines.DEPTH_PACKING=e.toFixed(0),this.needsUpdate=!0}setDepthBuffer(e,t=Rr){this.depthBuffer=e,this.depthPacking=t}setShaderData(e){this.setShaderParts(e.shaderParts),this.setDefines(e.defines),this.setUniforms(e.uniforms),this.setExtensions(e.extensions)}setShaderParts(e){return this.fragmentShader=yh.replace(Fm.FRAGMENT_HEAD,e.get(Fm.FRAGMENT_HEAD)||``).replace(Fm.FRAGMENT_MAIN_UV,e.get(Fm.FRAGMENT_MAIN_UV)||``).replace(Fm.FRAGMENT_MAIN_IMAGE,e.get(Fm.FRAGMENT_MAIN_IMAGE)||``),this.vertexShader=bh.replace(Fm.VERTEX_HEAD,e.get(Fm.VERTEX_HEAD)||``).replace(Fm.VERTEX_MAIN_SUPPORT,e.get(Fm.VERTEX_MAIN_SUPPORT)||``),this.needsUpdate=!0,this}setDefines(e){for(let t of e.entries())this.defines[t[0]]=t[1];return this.needsUpdate=!0,this}setUniforms(e){for(let t of e.entries())this.uniforms[t[0]]=t[1];return this}setExtensions(e){this.extensions={};for(let t of e)this.extensions[t]=!0;return this}get encodeOutput(){return this.defines.ENCODE_OUTPUT!==void 0}set encodeOutput(e){this.encodeOutput!==e&&(e?this.defines.ENCODE_OUTPUT=`1`:delete this.defines.ENCODE_OUTPUT,this.needsUpdate=!0)}isOutputEncodingEnabled(e){return this.encodeOutput}setOutputEncodingEnabled(e){this.encodeOutput=e}get time(){return this.uniforms.time.value}set time(e){this.uniforms.time.value=e}setDeltaTime(e){this.uniforms.time.value+=e}adoptCameraSettings(e){this.copyCameraSettings(e)}copyCameraSettings(e){e&&(this.uniforms.cameraNear.value=e.near,this.uniforms.cameraFar.value=e.far,e instanceof Pu?this.defines.PERSPECTIVE_CAMERA=`1`:delete this.defines.PERSPECTIVE_CAMERA,this.needsUpdate=!0)}setSize(e,t){let n=this.uniforms;n.resolution.value.set(e,t),n.texelSize.value.set(1/e,1/t),n.aspect.value=e/t}static get Section(){return Fm}};Number(`187`.replace(/\D+/g,``));var Sh=255/256;new Float32Array([Sh/256**3,Sh/256**2,Sh/256,Sh]),new Float32Array([Sh,Sh/256,Sh/256**2,1/256**3]);function Ch(e,t,n){for(let r of t){let t=`$1`+e+r.charAt(0).toUpperCase()+r.slice(1),i=RegExp(`([^\\.])(\\b`+r+`\\b)`,`g`);for(let e of n.entries())e[1]!==null&&n.set(e[0],e[1].replace(i,t))}}function wh(e,t,n){let r=t.getFragmentShader(),i=t.getVertexShader(),a=r!==void 0&&/mainImage/.test(r),o=r!==void 0&&/mainUv/.test(r);if(n.attributes|=t.getAttributes(),r===void 0)throw Error(`Missing fragment shader (${t.name})`);if(o&&(n.attributes&Pm.CONVOLUTION)!==0)throw Error(`Effects that transform UVs are incompatible with convolution effects (${t.name})`);if(!a&&!o)throw Error(`Could not find mainImage or mainUv function (${t.name})`);{let s=/\w+\s+(\w+)\([\w\s,]*\)\s*{/g,c=n.shaderParts,l=c.get(Fm.FRAGMENT_HEAD)||``,u=c.get(Fm.FRAGMENT_MAIN_UV)||``,d=c.get(Fm.FRAGMENT_MAIN_IMAGE)||``,f=c.get(Fm.VERTEX_HEAD)||``,p=c.get(Fm.VERTEX_MAIN_SUPPORT)||``,m=new Set,h=new Set;if(o&&(u+=`	${e}MainUv(UV);
`,n.uvTransformation=!0),i!==null&&/mainSupport/.test(i)){let t=/mainSupport *\([\w\s]*?uv\s*?\)/.test(i);p+=`	${e}MainSupport(`,p+=t?`vUv);
`:`);
`;for(let e of i.matchAll(/(?:varying\s+\w+\s+([\S\s]*?);)/g))for(let t of e[1].split(/\s*,\s*/))n.varyings.add(t),m.add(t),h.add(t);for(let e of i.matchAll(s))h.add(e[1])}for(let e of r.matchAll(s))h.add(e[1]);for(let e of t.defines.keys())h.add(e.replace(/\([\w\s,]*\)/g,``));for(let e of t.uniforms.keys())h.add(e);h.delete(`while`),h.delete(`for`),h.delete(`if`),t.uniforms.forEach((t,r)=>n.uniforms.set(e+r.charAt(0).toUpperCase()+r.slice(1),t)),t.defines.forEach((t,r)=>n.defines.set(e+r.charAt(0).toUpperCase()+r.slice(1),t));let g=new Map([[`fragment`,r],[`vertex`,i]]);Ch(e,h,n.defines),Ch(e,h,g),r=g.get(`fragment`),i=g.get(`vertex`);let _=t.blendMode;if(n.blendModes.set(_.blendFunction,_),a){t.inputColorSpace!==null&&t.inputColorSpace!==n.colorSpace&&(d+=t.inputColorSpace===`srgb`?`color0 = sRGBTransferOETF(color0);
	`:`color0 = sRGBToLinear(color0);
	`),t.outputColorSpace===``?t.inputColorSpace!==null&&(n.colorSpace=t.inputColorSpace):n.colorSpace=t.outputColorSpace,d+=`${e}MainImage(color0, UV, `,(n.attributes&Pm.DEPTH)!==0&&/MainImage *\([\w\s,]*?depth[\w\s,]*?\)/.test(r)&&(d+=`depth, `,n.readDepth=!0),d+=`color1);
	`;let i=e+`BlendOpacity`;n.uniforms.set(i,_.opacity),d+=`color0 = blend${_.blendFunction}(color0, color1, ${i});

	`,l+=`uniform float ${i};

`}if(l+=r+`
`,i!==null&&(f+=i+`
`),c.set(Fm.FRAGMENT_HEAD,l),c.set(Fm.FRAGMENT_MAIN_UV,u),c.set(Fm.FRAGMENT_MAIN_IMAGE,d),c.set(Fm.VERTEX_HEAD,f),c.set(Fm.VERTEX_MAIN_SUPPORT,p),t.extensions!==null)for(let e of t.extensions)n.extensions.add(e)}}var Th=class extends bm{constructor(e,...t){super(`EffectPass`),this.fullscreenMaterial=new xh(null,null,null,e),this.listener=e=>this.handleEvent(e),this.effects=[],this.setEffects(t),this.skipRendering=!1,this.minTime=1,this.maxTime=1/0,this.timeScale=1}set mainScene(e){for(let t of this.effects)t.mainScene=e}set mainCamera(e){this.fullscreenMaterial.copyCameraSettings(e);for(let t of this.effects)t.mainCamera=e}get encodeOutput(){return this.fullscreenMaterial.encodeOutput}set encodeOutput(e){this.fullscreenMaterial.encodeOutput=e}get dithering(){return this.fullscreenMaterial.dithering}set dithering(e){let t=this.fullscreenMaterial;t.dithering=e,t.needsUpdate=!0}setEffects(e){for(let e of this.effects)e.removeEventListener(`change`,this.listener);this.effects=e.sort((e,t)=>t.attributes-e.attributes);for(let e of this.effects)e.addEventListener(`change`,this.listener)}updateMaterial(){let e=new Im,t=0;for(let n of this.effects)if(n.blendMode.blendFunction===Vm.DST)e.attributes|=n.getAttributes()&Pm.DEPTH;else if((e.attributes&n.getAttributes()&Pm.CONVOLUTION)!==0)throw Error(`Convolution effects cannot be merged (${n.name})`);else wh(`e`+t++,n,e);let n=e.shaderParts.get(Fm.FRAGMENT_HEAD),r=e.shaderParts.get(Fm.FRAGMENT_MAIN_IMAGE),i=e.shaderParts.get(Fm.FRAGMENT_MAIN_UV),a=/\bblend\b/g;for(let t of e.blendModes.values())n+=t.getShaderCode().replace(a,`blend${t.blendFunction}`)+`
`;(e.attributes&Pm.DEPTH)===0?this.needsDepthTexture=!1:(e.readDepth&&(r=`float depth = readDepth(UV);

	`+r),this.needsDepthTexture=this.getDepthTexture()===null),e.colorSpace===`srgb`&&(r+=`color0 = sRGBToLinear(color0);
	`),e.uvTransformation?(i=`vec2 transformedUv = vUv;
`+i,e.defines.set(`UV`,`transformedUv`)):e.defines.set(`UV`,`vUv`),e.shaderParts.set(Fm.FRAGMENT_HEAD,n),e.shaderParts.set(Fm.FRAGMENT_MAIN_IMAGE,r),e.shaderParts.set(Fm.FRAGMENT_MAIN_UV,i);for(let[t,n]of e.shaderParts)n!==null&&e.shaderParts.set(t,n.trim().replace(/^#/,`
#`));this.skipRendering=t===0,this.needsSwap=!this.skipRendering,this.fullscreenMaterial.setShaderData(e)}recompile(){this.updateMaterial()}getDepthTexture(){return this.fullscreenMaterial.depthBuffer}setDepthTexture(e,t=Rr){this.fullscreenMaterial.depthBuffer=e,this.fullscreenMaterial.depthPacking=t;for(let n of this.effects)n.setDepthTexture(e,t)}render(e,t,n,r,i){for(let n of this.effects)n.update(e,t,r);if(!this.skipRendering||this.renderToScreen){let i=this.fullscreenMaterial;i.inputBuffer=t.texture,i.time+=r*this.timeScale,e.setRenderTarget(this.renderToScreen?null:n),e.render(this.scene,this.camera)}}setSize(e,t){this.fullscreenMaterial.setSize(e,t);for(let n of this.effects)n.setSize(e,t)}initialize(e,t,n){this.renderer=e;for(let r of this.effects)r.initialize(e,t,n);this.updateMaterial(),n!==void 0&&n!==1009&&(this.fullscreenMaterial.defines.FRAMEBUFFER_PRECISION_HIGH=`1`)}dispose(){super.dispose();for(let e of this.effects)e.removeEventListener(`change`,this.listener),e.dispose()}handleEvent(e){e.type===`change`&&this.recompile()}};new Float32Array([0,0,0]),new Float32Array([1,0,0]),new Float32Array([1,1,0]),new Float32Array([1,1,1]),new Float32Array([0,0,0]),new Float32Array([1,0,0]),new Float32Array([1,0,1]),new Float32Array([1,1,1]),new Float32Array([0,0,0]),new Float32Array([0,0,1]),new Float32Array([1,0,1]),new Float32Array([1,1,1]),new Float32Array([0,0,0]),new Float32Array([0,1,0]),new Float32Array([1,1,0]),new Float32Array([1,1,1]),new Float32Array([0,0,0]),new Float32Array([0,1,0]),new Float32Array([0,1,1]),new Float32Array([1,1,1]),new Float32Array([0,0,0]),new Float32Array([0,0,1]),new Float32Array([0,1,1]),new Float32Array([1,1,1]),new Float32Array([0,-.25,.25,-.125,.125,-.375,.375]),new Float32Array([0,0]),new Float32Array([.25,-.25]),new Float32Array([-.25,.25]),new Float32Array([.125,-.125]),new Float32Array([-.125,.125]),new Uint8Array([0,0]),new Uint8Array([3,0]),new Uint8Array([0,3]),new Uint8Array([3,3]),new Uint8Array([1,0]),new Uint8Array([4,0]),new Uint8Array([1,3]),new Uint8Array([4,3]),new Uint8Array([0,1]),new Uint8Array([3,1]),new Uint8Array([0,4]),new Uint8Array([3,4]),new Uint8Array([1,1]),new Uint8Array([4,1]),new Uint8Array([1,4]),new Uint8Array([4,4]),new Uint8Array([0,0]),new Uint8Array([1,0]),new Uint8Array([0,2]),new Uint8Array([1,2]),new Uint8Array([2,0]),new Uint8Array([3,0]),new Uint8Array([2,2]),new Uint8Array([3,2]),new Uint8Array([0,1]),new Uint8Array([1,1]),new Uint8Array([0,3]),new Uint8Array([1,3]),new Uint8Array([2,1]),new Uint8Array([3,1]),new Uint8Array([2,3]),new Uint8Array([3,3]),Dh(0,0,0,0),new Float32Array([0,0,0,0]),Dh(0,0,0,1),new Float32Array([0,0,0,1]),Dh(0,0,1,0),new Float32Array([0,0,1,0]),Dh(0,0,1,1),new Float32Array([0,0,1,1]),Dh(0,1,0,0),new Float32Array([0,1,0,0]),Dh(0,1,0,1),new Float32Array([0,1,0,1]),Dh(0,1,1,0),new Float32Array([0,1,1,0]),Dh(0,1,1,1),new Float32Array([0,1,1,1]),Dh(1,0,0,0),new Float32Array([1,0,0,0]),Dh(1,0,0,1),new Float32Array([1,0,0,1]),Dh(1,0,1,0),new Float32Array([1,0,1,0]),Dh(1,0,1,1),new Float32Array([1,0,1,1]),Dh(1,1,0,0),new Float32Array([1,1,0,0]),Dh(1,1,0,1),new Float32Array([1,1,0,1]),Dh(1,1,1,0),new Float32Array([1,1,1,0]),Dh(1,1,1,1),new Float32Array([1,1,1,1]);function Eh(e,t,n){return e+(t-e)*n}function Dh(e,t,n,r){return Eh(Eh(e,t,.75),Eh(n,r,.75),.875)}var Oh={low:{shadowSize:0,bloom:!1,particles:.35,pixelRatio:1,msaa:0,scenery:.5},medium:{shadowSize:1024,bloom:!0,particles:.7,pixelRatio:1.5,msaa:0,scenery:.8},high:{shadowSize:2048,bloom:!0,particles:1,pixelRatio:2,msaa:4,scenery:1}},kh=`
uniform float saturation;
uniform float contrast;
uniform vec3 shadowTint;
uniform vec3 highTint;
uniform float grain;
uniform float seed;
uniform float blur;
uniform vec2 pan;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}


void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = inputColor.rgb;
  // Motion blur: a zoom blur along the direction of travel (speed, nitro), plus a sideways smear while the camera
  // turns. The middle of the screen, where the car is, stays sharp.
  vec2 dir = uv - vec2(0.5, 0.52);
  float edge = smoothstep(0.08, 0.6, length(dir * vec2(1.2, 1.0)));
  vec2 stepv = (dir * blur * 0.017 + pan) * edge;
  if (dot(stepv, stepv) > 1e-8) {
    // Jittered start per pixel: smooth streaks instead of 12 ghost copies. Red and blue sample a little further
    // out and in than green: a touch of chromatic fringing at the edges at speed.
    float j = hash(uv * 911.0 + seed);
    vec2 ca = dir * blur * edge * 0.004;
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 12; i++) {
      vec2 q = uv - stepv * (float(i) + j);
      acc += vec3(texture2D(inputBuffer, q - ca).r, texture2D(inputBuffer, q).g, texture2D(inputBuffer, q + ca).b);
    }
    c = acc / 12.0;
  }
  // Tunnel vision: the corners darken as the speed builds.
  c *= 1.0 - smoothstep(0.35, 0.95, length(dir * vec2(1.25, 1.0))) * min(blur, 1.4) * 0.32;
  vec3 p = pow(max(c, 0.0), vec3(1.0 / 2.2));
  float l = dot(p, vec3(0.2126, 0.7152, 0.0722));
  p += shadowTint * (1.0 - smoothstep(0.0, 0.55, l)) + highTint * smoothstep(0.45, 1.0, l);
  p = clamp(p, 0.0, 1.0);
  p = mix(p, p * p * (3.0 - 2.0 * p), contrast);
  float l2 = dot(p, vec3(0.2126, 0.7152, 0.0722));
  p = mix(vec3(l2), p, saturation);
  p += (hash(uv * 1733.0 + seed) - 0.5) * grain;
  outputColor = vec4(pow(max(p, 0.0), vec3(2.2)), inputColor.a);
}
`,Ah=class extends Wm{constructor(){super(`GradeEffect`,kh,{blendFunction:Vm.NORMAL,attributes:Pm.CONVOLUTION,uniforms:new Map([[`saturation`,new id(.9)],[`contrast`,new id(.25)],[`shadowTint`,new id(new W)],[`highTint`,new id(new W)],[`grain`,new id(.03)],[`seed`,new id(0)],[`blur`,new id(0)],[`pan`,new id(new U)]])})}set(e){let t=this.uniforms;t.get(`saturation`).value=e.saturation,t.get(`contrast`).value=e.contrast,t.get(`shadowTint`).value.set(...e.shadowTint),t.get(`highTint`).value.set(...e.highTint),t.get(`grain`).value=e.grain}update(e,t,n){let r=this.uniforms.get(`seed`);r.value=(r.value+(n??.016)*7.3)%100}},jh={saturation:.92,contrast:.2,shadowTint:[-.01,0,.015],highTint:[.02,.01,-.01],grain:.025},Mh=class{canvas;renderer;composer=null;scene=null;camera=null;grade=null;gradeStyle=jh;quality=`high`;profile=Oh.high;exposure=1;panBlur=new U;speedBlur=0;constructor(e){this.canvas=e,this.renderer=new vm({canvas:e,antialias:!1,powerPreference:`high-performance`,stencil:!1}),this.renderer.outputColorSpace=zr,this.renderer.shadowMap.type=1,this.renderer.shadowMap.enabled=this.profile.shadowSize>0,window.addEventListener(`resize`,()=>this.resize())}gpuInfo(){let e=this.renderer.getContext(),t=e.getExtension(`WEBGL_debug_renderer_info`),n=String(t?e.getParameter(t.UNMASKED_RENDERER_WEBGL):e.getParameter(e.RENDERER)),r=(/^ANGLE \([^,]+, (.+?)(?: \(0x[0-9a-f]+\))?(?: Direct3D.*| OpenGL.*| Metal.*)?(?:, [^,]+)?\)$/i.exec(n)?.[1]??n).trim();return{name:r,integrated:/\b(UHD|HD Graphics|Iris)\b|Intel\(R\) Graphics|Radeon\(TM\) Graphics|Radeon Graphics|Vega \d+ Graphics/i.test(r)&&!/\bArc\b/i.test(r)}}setQuality(e){this.quality=e,this.profile=Oh[e],this.renderer.shadowMap.enabled=this.profile.shadowSize>0,this.rebuild()}setView(e,t,n){this.scene=e,this.camera=t,this.gradeStyle=n??jh,this.speedBlur=0,this.rebuild()}rebuild(){if(this.composer?.dispose(),this.composer=null,this.grade=null,this.resize(),!this.scene||!this.camera)return;let e=this.renderer;if(!this.profile.bloom){e.toneMapping=4,e.toneMappingExposure=this.exposure;return}e.toneMapping=0;let t=new Nm(e,{frameBufferType:Nn,multisampling:this.profile.msaa});t.addPass(new lh(this.scene,this.camera));let n=new ch({mipmapBlur:!0,luminanceThreshold:.95,luminanceSmoothing:.3,intensity:.9,radius:.75}),r=new gh({mode:uh.ACES_FILMIC}),i=new vh({offset:.3,darkness:.5});t.addPass(new Th(this.camera,n,r,i)),this.grade=new Ah,this.grade.set(this.gradeStyle),t.addPass(new Th(this.camera,this.grade)),this.composer=t,this.resize()}resize(){let e=this.canvas.clientWidth||window.innerWidth,t=this.canvas.clientHeight||window.innerHeight;this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,this.profile.pixelRatio,2)),this.renderer.setSize(e,t,!1),this.composer?.setSize(e,t,!1),this.camera&&(this.camera.aspect=e/t,this.camera.updateProjectionMatrix())}prewarm(){if(!this.scene||!this.camera)return;let e=[],t=[],n=new Set;this.scene.traverse(r=>{r.frustumCulled&&=(t.push(r),!1),r.visible||=(e.push(r),!0);let i=r.material;if(i)for(let e of Array.isArray(i)?i:[i])for(let t of Object.values(e))t instanceof Zi&&n.add(t)});for(let e of n)this.renderer.initTexture(e);let r=this.renderer,i=this.composer?new ea(4,4,{type:Nn}):null,a=r.getRenderTarget();r.setRenderTarget(i),r.compile(this.scene,this.camera),i&&r.render(this.scene,this.camera),r.setRenderTarget(a),i?.dispose();for(let e of r.info.programs??[])e.getUniforms();for(let t of e)t.visible=!1;for(let e of t)e.frustumCulled=!0}render(e){this.scene&&this.camera&&(this.grade&&(this.grade.uniforms.get(`blur`).value=this.speedBlur,this.grade.uniforms.get(`pan`).value.copy(this.panBlur)),this.composer?this.composer.render(e):this.renderer.render(this.scene,this.camera))}},Nh=[`low`,`medium`,`high`],Ph=1.5,Fh=150,Ih=19,Lh=class{onStepDown;warm=0;dts=[];done=!1;constructor(e){this.onStepDown=e}restart(){this.warm=0,this.dts.length=0,this.done=!1}sample(e,t){if(this.done||document.visibilityState!==`visible`)return;if(this.warm<Ph){this.warm+=e/1e3;return}if(e>250||(this.dts.push(e),this.dts.length<Fh))return;let n=[...this.dts].sort((e,t)=>e-t),r=n[n.length>>1],i=Nh.indexOf(t);r>Ih&&i>0?(this.restart(),this.onStepDown(Nh[i-1])):this.done=!0}},Rh=`https://apex-rush-c9cac-default-rtdb.asia-southeast1.firebasedatabase.app`,zh=`apex-rush-v1`;function Bh(){return(new URLSearchParams(location.search).get(`signaling`)??void 0??`firebase`).toLowerCase()===`nostr`?`nostr`:`firebase`}function Vh(){let e=Bh(),t=String(Rh).replace(/\/+$/,``),n=``.split(`,`).map(e=>e.trim()).filter(Boolean);return{strategy:e,appId:e===`firebase`?t:zh,turn:n.length?[{urls:n,username:void 0,credential:void 0}]:[]}}var Hh=`modulepreload`,Uh=function(e){return`/Apex-Rush/`+e},Wh={},Gh={},Kh=function(e){return e.pathname.endsWith(`.css`)},qh=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Jh=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}r=o(t.map(t=>{t=Uh(t,n);let r=s(t),i=Kh(r);return qh(Wh,r.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=i?e.styles:e.all,n=i?Gh[r.href]:void 0;if(!n&&t.has(r.href))return;let o=document.createElement(`link`);if(o.rel=i?`stylesheet`:Hh,i||(o.as=`script`),o.crossOrigin=``,o.href=r.href,a&&o.setAttribute(`nonce`,a),n&&delete Gh[r.href],n?.isConnected?n.replaceWith(o):document.head.appendChild(o),i)return new Promise((e,t)=>{let n=i=>{o.removeEventListener(`load`,n),o.removeEventListener(`error`,n),i.type===`error`?(Gh[r.href]=o,t(Error(`Unable to preload CSS for ${r}`))):e(i)};o.addEventListener(`load`,n),o.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Yh=class extends Error{};async function Xh(e,t,n){let r={appId:e.appId,maxUsers:3,...e.turn.length?{turnConfig:e.turn}:{}},i;try{if(e.strategy===`firebase`){let{joinRoom:e}=await Jh(async()=>{let{joinRoom:e}=await import(`./dist-Bbpr5Zaf.js`);return{joinRoom:e}},__vite__mapDeps([0,1]));i=e(r,t)}else{let{joinRoom:e}=await Jh(async()=>{let{joinRoom:e}=await import(`./dist-Dj4GnKPv.js`);return{joinRoom:e}},__vite__mapDeps([2,1]));i=e(r,t)}}catch(e){throw new Yh(e instanceof Error?e.message:String(e))}i.onError(e=>{e.code===`relay-failed`?n(e.message):console.warn(`Multiplayer: ${e.code}: ${e.message}`)});let a=await i.getSelf();return new Zh(i,a.peerId)}var Zh=class{room;selfId;actions=new Map;constructor(e,t){this.room=e,this.selfId=t}action(e){let t=this.actions.get(e);return t||this.actions.set(e,t=this.room.makeAction(e)),t}send(e,t,n){this.action(e).send(t,n===void 0?void 0:{target:n}).catch(()=>{})}on(e,t){return this.action(e).onMessage((e,n)=>t(e,n.peerId))}onPeerJoin(e){return this.room.onPeerJoin(t=>e(t.peerId),{replay:!0})}onPeerLeave(e){return this.room.onPeerLeave(t=>e(t.peerId))}peers(){return Object.keys(this.room.getPeers())}async ping(e){try{return await Promise.race([this.room.ping(e),new Promise(e=>setTimeout(()=>e(null),3e3))])}catch{return null}}leave(){return this.room.leave().catch(()=>{})}},Qh=15e3,$h=2e3,eg=6e3,tg=3,ng=class e{code;isHost;name;pick;status=`connecting`;session=null;lobby=null;race=null;onRaceStart=null;pings=new Map;cfg=Vh();onChange=null;transport=null;timer=0;closed=!1;pinging=!1;lastPing=0;openedAt=performance.now();attemptAt=0;rejoins=0;rejoining=!1;constructor(e,t,n,r){this.code=e,this.isHost=t,this.name=n,this.pick=r}static create(t,n){let r=new e(It(),!0,t,n);return r.open(),r}static join(t,n,r){let i=new e(t,!1,n,r);return i.open(),i}retry(){let t=this.onChange,n=this.onRaceStart;this.close();let r=new e(this.code,this.isHost,this.name,this.pick);return r.onChange=t,r.onRaceStart=n,r.open(),r}makeRace(e){this.endRace();let t=this.transport,n=fn(e,t.selfId,this.isHost),r=()=>performance.now()/1e3;return this.race=this.isHost?new hn(n,t,r):new gn(n,t,this.session.hostId,r),this.race}endRace(){this.race&&(this.race.dispose(),this.race=null,this.lobby?.raceEnded(),this.changed())}inviteLink(){let e=new URL(location.href);e.search=``,e.hash=``,e.searchParams.set(`room`,this.code);let t=new URLSearchParams(location.search).get(`signaling`);return t&&e.searchParams.set(`signaling`,t),e.toString()}async open(){let e=new Promise(e=>setTimeout(()=>e(`timeout`),Qh)),t;try{t=await Promise.race([Xh(this.cfg,Rt(this.code),()=>this.fail()),e])}catch(e){console.warn(`Multiplayer: could not open room`,e),t=`timeout`}if(this.closed){t!==`timeout`&&t.leave();return}if(t===`timeout`)return this.fail();this.transport=t,this.attemptAt=performance.now();let n=new Bt(t,this.code,this.name,this.isHost,this.openedAt);this.session=n;let r=new dn(n,this.pick());this.lobby=r,r.onChange=()=>this.changed(),r.onStart=e=>this.onRaceStart?.(e),n.onChange=()=>{if(this.race instanceof hn)for(let e of this.race.racers)e.config.kind===`remote`&&!n.players.has(e.config.id)&&this.race.dropPlayer(e.config.id);r.refresh()},this.status=`open`,clearInterval(this.timer),this.timer=window.setInterval(()=>this.tick(),500),this.changed()}tick(){let e=this.session;if(!e||this.closed||this.rejoining)return;if(!this.isHost&&e.hostId===null&&!e.error&&this.rejoins<tg&&performance.now()-this.attemptAt>eg){this.rejoin();return}e.update(performance.now());let t=this.race;t instanceof gn&&!t.over&&t.hostSilence()>8&&e.fail(`lost`);let n=performance.now();if(!this.pinging&&n-this.lastPing>$h&&this.transport){this.pinging=!0,this.lastPing=n;let t=this.transport,r=[...e.players.keys()].filter(e=>e!==t.selfId);Promise.all(r.map(async e=>this.pings.set(e,await t.ping(e)))).finally(()=>{this.pinging=!1;for(let t of this.pings.keys())e.players.has(t)||this.pings.delete(t);this.changed()})}}async rejoin(){this.rejoining=!0,this.rejoins++,console.info(`Multiplayer: no answer from the host, rejoining room ${this.code} (${this.rejoins}/${tg})`),this.lobby?.leave(),this.lobby=null;let e=this.session;this.session=null,this.transport=null,this.pings.clear(),this.status=`connecting`,this.changed(),await e?.leave(),this.rejoining=!1,this.closed||await this.open()}fail(){this.closed||(this.session&&this.session.fail(`connection`),this.status=`error`,this.changed())}errorKind(){return this.status===`error`&&!this.session?.error?`connection`:this.session?.error??null}async close(){this.closed||(this.closed=!0,clearInterval(this.timer),this.onChange=null,this.onRaceStart=null,this.race?.dispose(),this.race=null,this.lobby?.leave(),this.session?await this.session.leave():await this.transport?.leave())}changed(){this.onChange?.()}};function X(e,t=null,...n){let r=document.createElement(e);if(t)for(let[e,n]of Object.entries(t))n!=null&&n!==!1&&(e.startsWith(`on`)&&typeof n==`function`?r.addEventListener(e.slice(2).toLowerCase(),n):e===`class`?r.className=String(n):e===`style`?r.setAttribute(`style`,String(n)):e===`html`?r.innerHTML=String(n):n===!0?r.setAttribute(e,``):r.setAttribute(e,String(n)));return rg(r,n),r}function rg(e,t){for(let n of t)n!=null&&n!==!1&&(Array.isArray(n)?rg(e,n):e.append(n instanceof Node?n:document.createTextNode(String(n))))}function ig(e,t=``){let n=document.createElement(`span`);return n.className=`icon ${t}`,n.innerHTML=e,n}var ag=e=>{if(!isFinite(e))return`--:--.---`;let t=Math.floor(e/60);return`${t}:${(e-t*60).toFixed(3).padStart(6,`0`)}`},og=e=>e===1?`1ST`:e===2?`2ND`:e===3?`3RD`:`${e}TH`,sg=e=>`#`+e.toString(16).padStart(6,`0`),cg=(e,t=`0 0 24 24`)=>`<svg viewBox="${t}" width="1em" height="1em" fill="currentColor" aria-hidden="true">${e}</svg>`,lg={star:cg(`<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/>`),starOutline:cg(`<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`),lock:cg(`<path d="M7 10V7a5 5 0 0110 0v3h1.5a1 1 0 011 1v9a1 1 0 01-1 1h-13a1 1 0 01-1-1v-9a1 1 0 011-1H7zm2 0h6V7a3 3 0 00-6 0v3z"/>`),coin:cg(`<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.6"/><path d="M11 8h2v8h-2z" fill="rgba(0,0,0,.28)"/>`),flag:cg(`<path d="M5 3h2v18H5zM8 4h11l-2.5 4L19 12H8z"/>`),play:cg(`<path d="M7 4.5v15l13-7.5z"/>`),back:cg(`<path d="M15.5 4L7.5 12l8 8 1.5-1.5L10.5 12 17 5.5z"/>`),gear:cg(`<path d="M19.4 13a7.5 7.5 0 000-2l2-1.6-2-3.4-2.4.9a7.6 7.6 0 00-1.7-1L15 3h-4l-.4 2.6a7.6 7.6 0 00-1.7 1l-2.4-.9-2 3.4L6.6 11a7.5 7.5 0 000 2l-2 1.6 2 3.4 2.4-.9c.5.4 1.1.7 1.7 1L11 21h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.4.9 2-3.4zM13 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z" transform="translate(-1 0)"/>`),clock:cg(`<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 10.4l3.6 2.1-1 1.7L11 13V6h2z"/>`),car:cg(`<path d="M5 11l1.6-4.2A2 2 0 018.5 5.5h7a2 2 0 011.9 1.3L19 11h.5a1.5 1.5 0 011.5 1.5V17h-2v1.5a1.5 1.5 0 01-3 0V17H8v1.5a1.5 1.5 0 01-3 0V17H3v-4.5A1.5 1.5 0 014.5 11zm2.2 0h9.6l-1.2-3.3a.5.5 0 00-.5-.3H8.9a.5.5 0 00-.5.3zM6.5 15a1.3 1.3 0 100-2.6 1.3 1.3 0 000 2.6zm11 0a1.3 1.3 0 100-2.6 1.3 1.3 0 000 2.6z"/>`),trophy:cg(`<path d="M7 3h10v2h3v3a4 4 0 01-4 4h-.3A5 5 0 0113 14.9V18h3v3H8v-3h3v-3.1A5 5 0 018.3 12H8a4 4 0 01-4-4V5h3zm0 4H6v1a2 2 0 001 1.7zm10 0v2.7A2 2 0 0018 8V7z"/>`),ghost:cg(`<path d="M12 2a8 8 0 018 8v11l-2.7-2-2.6 2-2.7-2-2.6 2-2.7-2L4 21V10a8 8 0 018-8zm-3 7.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm6 0a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"/>`),bolt:cg(`<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>`),skull:cg(`<path d="M12 2a9 9 0 00-9 9c0 3 1.5 5.3 3.5 6.6V21h3v-2h1v2h3v-2h1v2h3v-3.4c2-1.3 3.5-3.6 3.5-6.6a9 9 0 00-9-9zm-3.5 8a2 2 0 110 4 2 2 0 010-4zm7 0a2 2 0 110 4 2 2 0 010-4z"/>`),check:cg(`<path d="M9.5 16.2L5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7z"/>`),retry:cg(`<path d="M12 5V2L7 6.5 12 11V8a5 5 0 11-5 5H5a7 7 0 107-8z"/>`),menu:cg(`<path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>`),next:cg(`<path d="M8.5 4L7 5.5l6.5 6.5L7 18.5 8.5 20l8-8z"/>`),sound:cg(`<path d="M4 9h4l5-4v14l-5-4H4zm12.5-1.5a6 6 0 010 9l-1.4-1.4a4 4 0 000-6.2z"/>`)},ug={skyline:`#36a7ff`,neon:`#ff2bd6`,sunset:`#ff8a3d`,downtown:`#e8c15a`},dg={day:`Day`,dusk:`Dusk`,night:`Night`};function fg(e,t){return t===1||e.campaign.passed[t-2]===!0}function pg(e,t){return fg(e,bt[t]??1)}function mg(e){return e.campaign.stars.reduce((e,t)=>e+Pt(t),0)}function hg(e,t,n,r={}){let i=X(`button`,{class:`btn ${r.cls??``}`,"data-nav":!0,disabled:r.disabled,"data-autofocus":r.auto},r.icon?ig(r.icon):null,X(`span`,null,t));return i.addEventListener(`click`,()=>{i.disabled||(r.icon===lg.back?e.audio.back():r.icon===lg.play?e.audio.raceStart():e.audio.click(),n())}),i}function gg(e){return X(`div`,{class:`pill`},ig(lg.coin,`coin`),X(`b`,null,e.coins.toLocaleString()))}function _g(e){return X(`div`,{class:`pill`},ig(lg.star,`star-on`),X(`b`,null,`${mg(e)}`),X(`span`,{class:`dim`},`/${vt.length*3}`))}function vg(e,t,n,r=[]){return X(`header`,{class:`screen-head`},hg(e,`Back`,n,{icon:lg.back,cls:`ghost`}),X(`h1`,null,t),X(`div`,{class:`head-right`},...r,gg(e.save)))}function yg(e,t,n,r){let i=X(`div`,{class:`seg`}),a=n=>{i.replaceChildren(...t.map(t=>{let i=X(`button`,{class:`seg-item${t.value===n?` on`:``}`,"data-nav":!0},t.label);return i.addEventListener(`click`,()=>{e.audio.click(),r(t.value),a(t.value),i.focus()}),i}))};return a(n),i}function bg(e,t,n){let r=X(`button`,{class:`toggle${t?` on`:``}`,"data-nav":!0,role:`switch`},X(`i`));return r.addEventListener(`click`,()=>{e.audio.click(),t=!t,r.classList.toggle(`on`,t),n(t)}),r}function xg(e,t=``){return X(`div`,{class:`stars ${t}`},[0,1,2].map(t=>ig(e&1<<t?lg.star:lg.starOutline,e&1<<t?`star-on`:`star-off`)))}function Sg(e){let t=e.gpuInfo(),n=Cg(`Graphics card`,X(`span`,{class:`gpu-name${t.integrated?` weak`:``}`},t.name));return!t.integrated||!/Windows/.test(navigator.userAgent)?n:X(`div`,{class:`gpu-block`},n,X(`p`,{class:`gpu-hint`},`Running on built-in graphics. Browsers choose the graphics card, not the game. If this PC has an NVIDIA or AMD card: Windows Settings › System › Display › Graphics, pick your browser, Options › High performance, then restart the browser.`))}function Cg(e,t){return X(`div`,{class:`form-row`},X(`label`,null,e),t)}var wg=!1;function Tg(){wg=!0}function Eg(e){let t=e.save,n=Math.min(vt.length,t.campaign.passed.filter(Boolean).length+1),r=vt[n-1],i=at.find(e=>e.id===r.trackId),a=I(t.selectedCar),o=0,s=(t,n,r,i=!1)=>{o++;let a=X(`button`,{class:`mm-item`,"data-nav":!0,"data-autofocus":i},X(`span`,{class:`mm-idx`},String(o).padStart(2,`0`)),X(`span`,{class:`mm-label`},t),X(`span`,{class:`mm-sub`},n));return a.addEventListener(`click`,()=>{e.audio.click(),r()}),a.addEventListener(`mouseenter`,()=>a.focus()),i&&a.classList.add(`sel`),a},c=X(`div`,{class:`screen main-menu`},X(`div`,{class:`mm-veil`}),X(`div`,{class:`mm-left`},X(`div`,{class:`mm-brand`},X(`div`,{class:`logo`},X(`span`,{class:`logo-a`},`Apex`),X(`span`,{class:`logo-b`},`Rush`)),X(`div`,{class:`tagline`},`Elevated street racing`)),X(`nav`,{class:`mm-list`},s(`Campaign`,`Level ${n} · ${i.name}${r.rival?` · vs ${r.rival.name}`:``}`,()=>kg(e),!0),s(`Quick Race`,`Pick a track, set the rules, race`,()=>Pg(e)),s(`Time Trial`,`Chase your ghost for a personal best`,()=>Fg(e)),s(`Multiplayer`,`Race up to two friends online`,()=>Gg(e)),s(`Garage`,`${a.name} · ${t.ownedCars.length}/${re.length} owned`,()=>Ag(e)),s(`Settings`,`Audio, graphics, controls`,()=>Lg(e,()=>Eg(e))))),X(`div`,{class:`mm-top-right`},_g(t),gg(t)),X(`div`,{class:`mm-foot`},X(`span`,null,X(`kbd`,null,`↑`),X(`kbd`,null,`↓`),` Navigate`),X(`span`,null,X(`kbd`,null,`Enter`),` Select`),X(`span`,null,X(`kbd`,null,`Esc`),` Back`),X(`span`,{class:`mm-credit`},`A game by `,X(`a`,{class:`mm-author`,href:`https://banukajanith2.github.io/Portfolio/`,target:`_blank`,rel:`noopener noreferrer`},`Banuka Janith`),X(`a`,{class:`mm-gh`,href:`https://github.com/Banukajanith2`,target:`_blank`,rel:`noopener noreferrer`,title:`GitHub`,"aria-label":`GitHub`,html:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>`}))),X(`div`,{class:`mm-press`},`Loading…`)),l=!wg;wg=!0,l&&c.classList.add(`intro`),Dg(c),e.show(c),l&&Og(e,c)}function Dg(e){let t=()=>[...e.querySelectorAll(`.mm-item`)];e.addEventListener(`focusin`,e=>{let n=e.target;if(n.classList.contains(`mm-item`))for(let e of t())e.classList.toggle(`sel`,e===n)}),e.addEventListener(`mousedown`,e=>{e.target.closest(`button, input, select, a, [data-nav]`)||e.preventDefault()});let n=()=>{setTimeout(()=>{if(!e.isConnected||e.classList.contains(`intro`))return;let t=document.activeElement;t&&t!==document.body&&t!==document.documentElement||e.querySelector(`.mm-item.sel`)?.focus({preventScroll:!0})},0)};e.addEventListener(`focusout`,n),window.addEventListener(`focus`,function t(){if(!e.isConnected)return window.removeEventListener(`focus`,t);n()})}function Og(e,t){let n=t.querySelector(`.mm-brand`),r=1.35,i=()=>{if(!t.classList.contains(`intro`))return;n.style.transition=`none`,n.style.transform=`none`;let e=n.getBoundingClientRect();n.style.setProperty(`--ix`,`${innerWidth/2-(e.left+e.width*r/2)}px`),n.style.setProperty(`--iy`,`${innerHeight*.44-(e.top+e.height*r/2)}px`),n.style.transform=``,n.offsetWidth,n.style.transition=``,t.classList.add(`placed`)};requestAnimationFrame(i),document.fonts?.ready.then(i),window.addEventListener(`resize`,i);let a=t.querySelector(`.mm-press`),o=!document.fonts;document.fonts?.ready.then(()=>o=!0);let s=!1;e.audio.loaded.then(()=>s=!0);let c=!1,l=window.setTimeout(()=>c=!0,2e4),u=0,d=!1;t.classList.add(`loading`),t.style.setProperty(`--load`,`0`);let f=()=>{if(!t.isConnected||d)return;let n=c||s&&o,r=n?1:Math.min(.97,e.audio.loadProgress*.92+(o?.08:0));u=Math.min(r,u+Math.max((r-u)*.1,.008)),t.style.setProperty(`--load`,u.toFixed(3)),a.textContent=`Loading… ${Math.round(u*100)}%`,n&&u>=1?(d=!0,window.clearTimeout(l),t.classList.remove(`loading`),t.classList.add(`ready`),a.textContent=`Press any key to play`):requestAnimationFrame(f)};requestAnimationFrame(f);let p=()=>{window.removeEventListener(`keydown`,m,!0),window.removeEventListener(`pointerdown`,h,!0),window.removeEventListener(`resize`,i),e.audio.unlock(),e.audio.click(),t.classList.remove(`intro`),t.classList.add(`revealing`),setTimeout(()=>{t.classList.remove(`revealing`),t.isConnected&&t.querySelector(`[data-autofocus]`)?.focus()},1300)},m=e=>{e.ctrlKey||e.metaKey||e.altKey||/^F\d+$/.test(e.key)||(e.preventDefault(),e.stopPropagation(),d&&p())},h=()=>{d&&p()};window.addEventListener(`keydown`,m,!0),window.addEventListener(`pointerdown`,h,!0)}function kg(e,t){let n=e.save,r=Math.min(vt.length,n.campaign.passed.filter(Boolean).length+1),i=t??r,a=X(`aside`,{class:`level-detail panel`}),o=X(`div`,{class:`level-grid`}),s=()=>{let t=vt[i-1],r=fg(n,t.level),o=n.campaign.stars[t.level-1]??0,s=at.find(e=>e.id===t.trackId),c=I(n.selectedCar);a.replaceChildren(X(`div`,{class:`ld-head`,style:`--tc:${ug[t.trackId]}`},X(`div`,{class:`ld-level`},`LEVEL ${t.level}`),X(`div`,{class:`ld-track`},s.name,t.reversed?X(`span`,{class:`tag`},`Reversed`):null)),t.rival?X(`div`,{class:`rival`,style:`--rc:${sg(t.rival.color)}`},ig(lg.skull),X(`div`,null,X(`b`,null,`RIVAL RACE: ${t.rival.name}`),X(`small`,null,`Beat ${t.rival.name} and finish top 2 to advance`))):``,X(`div`,{class:`ld-facts`},X(`div`,null,X(`small`,null,`Laps`),X(`b`,null,String(t.laps))),X(`div`,null,X(`small`,null,`Time`),X(`b`,null,dg[t.timeOfDay])),X(`div`,null,X(`small`,null,`Rivals`),X(`b`,null,`${Math.round(t.botSkill*10)}/10`)),X(`div`,null,X(`small`,null,`Hazards`),X(`b`,null,t.hazardDensity===0?`None`:t.hazardDensity<.5?`Few`:t.hazardDensity<.8?`Some`:`Many`))),X(`ul`,{class:`objectives`},At.map((e,t)=>X(`li`,{class:o&1<<t?`done`:``},ig(o&1<<t?lg.star:lg.starOutline),e))),X(`div`,{class:`ld-car`},X(`i`,{class:`swatch`,style:`background:${sg(ie[n.carColors[n.selectedCar]??0].hex)}`}),X(`div`,null,X(`small`,null,`Your car`),X(`b`,null,c.name)),hg(e,`Garage`,()=>Ag(e,()=>kg(e,i)),{icon:lg.car,cls:`small ghost`})),r?hg(e,t.tutorial?`Start (tutorial)`:`Start race`,()=>e.startCampaign(t.level),{icon:lg.play,cls:`primary wide`}):X(`div`,{class:`locked-note`},ig(lg.lock),`Finish level ${t.level-1} in the top 2 to unlock`))};for(let t of vt){let r=fg(n,t.level),c=n.campaign.stars[t.level-1]??0,l=X(`button`,{class:`level-card${r?``:` locked`}${t.rival?` rival-card`:``}${n.campaign.passed[t.level-1]?` passed`:``}`,"data-nav":!0,"data-autofocus":t.level===i,style:`--tc:${ug[t.trackId]}${t.rival?`;--rc:${sg(t.rival.color)}`:``}`},X(`div`,{class:`lc-num`},String(t.level)),r?xg(c,`small`):X(`div`,{class:`lc-lock`},ig(lg.lock)),t.rival?X(`div`,{class:`lc-rival`},t.rival.name):X(`div`,{class:`lc-laps`},`${t.laps} lap${t.laps>1?`s`:``}`)),u=()=>{i=t.level,o.querySelectorAll(`.level-card`).forEach(e=>e.classList.remove(`sel`)),l.classList.add(`sel`),s()};l.addEventListener(`focus`,()=>u()),l.addEventListener(`click`,()=>{e.audio.click(),u(),r&&a.querySelector(`.btn.primary`)?.focus()}),t.level===i&&l.classList.add(`sel`),o.append(l)}s(),e.show(X(`div`,{class:`screen campaign`},vg(e,`Campaign`,()=>Eg(e),[_g(n)]),X(`div`,{class:`campaign-body`},X(`div`,{class:`grid-wrap`},o),a)),()=>Eg(e))}function Ag(e,t=()=>Eg(e)){let n=e.save,r=e.enterGarage(),i=n.selectedCar,a=X(`div`,{class:`car-list`}),o=X(`aside`,{class:`car-info panel`}),s=X(`div`,{class:`head-coins`}),c=()=>{e.leaveGarage(),t()},l=e=>n.carColors[e]??0,u=()=>s.replaceChildren(gg(n)),d=()=>{let t=I(i),a=n.ownedCars.includes(i),s=n.selectedCar===i,c=[`speed`,`accel`,`handling`,`nitro`].map(e=>X(`div`,{class:`stat`},X(`label`,null,e===`accel`?`Acceleration`:e===`nitro`?`Nitro tank`:e[0].toUpperCase()+e.slice(1)),X(`div`,{class:`bar`},Array.from({length:10},(n,r)=>X(`i`,{class:r<t.rating[e]?`on`:``}))))),u=X(`div`,{class:`swatches`},ie.map((t,a)=>{let o=X(`button`,{class:`swatch-btn${l(i)===a?` on`:``}`,"data-nav":!0,title:t.name,style:`--sw:${sg(t.hex)}`});return o.addEventListener(`click`,()=>{e.audio.click(),n.carColors[i]=a,e.persist(),r.setColor(t.hex),u.querySelectorAll(`.swatch-btn`).forEach(e=>e.classList.remove(`on`)),o.classList.add(`on`),d.textContent=t.name}),o.addEventListener(`focus`,()=>r.setColor(t.hex)),o.addEventListener(`blur`,()=>r.setColor(ie[l(i)].hex)),o})),d=X(`span`,{class:`dim`},ie[l(i)].name),f;if(s)f=X(`div`,{class:`owned-note`},ig(lg.check),`Selected`);else if(a)f=hg(e,`Select`,()=>{n.selectedCar=i,e.persist(),p()},{icon:lg.check,cls:`primary wide`});else{let r=n.coins>=t.price;f=hg(e,X(`span`,null,`Buy `,ig(lg.coin,`coin`),` ${t.price}`),()=>{n.coins<t.price?e.audio.error():(n.coins-=t.price,n.ownedCars.push(i),n.selectedCar=i,e.persist(),e.audio.purchase(),p())},{cls:`primary wide${r?``:` cant`}`,disabled:!r})}o.replaceChildren(X(`div`,{class:`ci-name`},t.name),X(`div`,{class:`ci-tag`},t.tagline),X(`div`,{class:`stats`},c),X(`div`,{class:`ci-paint`},X(`label`,null,`Paint `,d),u),a?``:X(`div`,{class:`dim small-note`},n.coins>=t.price?`All paints are free once you own it.`:`You need ${t.price-n.coins} more coins.`),f)},f=()=>{a.replaceChildren(...re.map(t=>{let o=n.ownedCars.includes(t.id),s=X(`button`,{class:`car-item${t.id===i?` sel`:``}${o?` owned`:``}`,"data-nav":!0,"data-autofocus":t.id===i},X(`i`,{class:`swatch`,style:`background:${sg(ie[l(t.id)].hex)}`}),X(`span`,{class:`ci-n`},t.name),X(`span`,{class:`ci-p`},n.selectedCar===t.id?`SELECTED`:o?`OWNED`:X(`span`,null,ig(lg.coin,`coin`),` ${t.price}`))),c=()=>{i!==t.id&&(i=t.id,e.audio.carSelect(),r.show(t.id,ie[l(t.id)].hex),a.querySelectorAll(`.car-item`).forEach(e=>e.classList.remove(`sel`)),s.classList.add(`sel`),d())};return s.addEventListener(`focus`,()=>c()),s.addEventListener(`click`,()=>c()),s}))},p=()=>{f(),d(),u()};r.show(i,ie[l(i)].hex),p();let m=X(`header`,{class:`screen-head`},hg(e,`Back`,c,{icon:lg.back,cls:`ghost`}),X(`h1`,null,`Garage`),X(`div`,{class:`head-right`},s));e.show(X(`div`,{class:`screen garage`},m,X(`div`,{class:`garage-body`},a,X(`div`,{class:`garage-hint dim`},`Drag to rotate`),o)),c)}var jg=new Map;function Mg(e){let t=jg.get(e);if(t)return t;let n=Ne(ot(e),{reversed:!1,hazardDensity:0,seed:1}),r=B(),i=[];for(let e=0;e<n.length;e+=10)V(n,e,r),i.push([r.px,r.pz]);let a=i.map(e=>e[0]),o=i.map(e=>e[1]),s=Math.min(...a),c=Math.max(...a),l=Math.min(...o),u=Math.max(...o),d=100/Math.max(c-s,u-l),f=(100-(c-s)*d)/2,p=(100-(u-l)*d)/2;return t=`<svg viewBox="-6 -6 112 112" preserveAspectRatio="xMidYMid meet"><path d="${i.map(([e,t],n)=>`${n?`L`:`M`}${((e-s)*d+f).toFixed(1)} ${((t-l)*d+p).toFixed(1)}`).join(` `)+`Z`}"/></svg>`,jg.set(e,t),t}function Ng(e,t,n,r){let i=e.save,a=X(`div`,{class:`track-cards`});for(let o of at){let s=pg(i,o.id),c=X(`button`,{class:`track-card${o.id===t?` sel`:``}${s?``:` locked`}`,"data-nav":!0,disabled:!s,style:`--tc:${ug[o.id]}`},X(`div`,{class:`tc-art ${o.id}`,html:Mg(o.id)}),X(`div`,{class:`tc-name`},o.name),X(`div`,{class:`tc-sub`},s?r(o.id):X(`span`,null,ig(lg.lock),` Campaign level ${bt[o.id]}`)));c.addEventListener(`click`,()=>{e.audio.click(),a.querySelectorAll(`.track-card`).forEach(e=>e.classList.remove(`sel`)),c.classList.add(`sel`),n(o.id)}),a.append(c)}return a}function Pg(e){let t={trackId:`skyline`,laps:2,difficulty:`normal`,timeOfDay:`day`,reversed:!1},n=e=>at.find(t=>t.id===e).defaultTime;t.timeOfDay=n(t.trackId);let r=X(`div`),i=()=>{r.replaceChildren(yg(e,[{value:`day`,label:`Day`},{value:`dusk`,label:`Dusk`},{value:`night`,label:`Night`}],t.timeOfDay,e=>t.timeOfDay=e))};i();let a=X(`div`,{class:`screen setup`},vg(e,`Quick Race`,()=>Eg(e)),X(`div`,{class:`setup-body panel`},Ng(e,t.trackId,e=>{t.trackId=e,t.timeOfDay=n(e),i()},e=>`${at.find(t=>t.id===e).defaultTime===`night`?`Night`:`Classic`} theme`),Cg(`Laps`,yg(e,[1,2,3].map(e=>({value:e,label:String(e)})),t.laps,e=>t.laps=e)),Cg(`Opponents`,yg(e,[{value:`easy`,label:`Easy`},{value:`normal`,label:`Normal`},{value:`hard`,label:`Hard`}],t.difficulty,e=>t.difficulty=e)),Cg(`Time of day`,r),Cg(`Direction`,yg(e,[{value:0,label:`Forward`},{value:1,label:`Reverse`}],0,e=>t.reversed=e===1)),X(`div`,{class:`setup-foot`},X(`div`,{class:`dim`},`Car: ${I(e.save.selectedCar).name}. Earn coins from pickups and placing.`),hg(e,`Race`,()=>e.startQuick(t),{icon:lg.play,cls:`primary`,auto:!0}))));e.show(a,()=>Eg(e))}function Fg(e){let t=e.save,n=`skyline`,r=!0,i=X(`div`,{class:`dim`}),a=()=>{let e=t.ghosts[n];i.textContent=e?`Ghost: ${ag(e.lapTime)} in the ${I(e.carId).name}`:`No ghost yet. Set a lap to create one.`};a();let o=X(`div`,{class:`screen setup`},vg(e,`Time Trial`,()=>Eg(e)),X(`div`,{class:`setup-body panel`},Ng(e,n,e=>{n=e,a()},e=>t.bestLaps[e]?`Best lap ${ag(t.bestLaps[e])}`:`No time set`),Cg(`Race your ghost`,bg(e,r,e=>r=e)),X(`div`,{class:`tt-note`},i,X(`div`,{class:`dim`},`3 laps, no opponents. Your best lap is saved as a ghost. A new personal best pays a bonus.`)),X(`div`,{class:`setup-foot`},X(`div`),hg(e,`Start`,()=>e.startTimeTrial(n,r),{icon:lg.play,cls:`primary`,auto:!0}))));e.show(o,()=>Eg(e))}function Ig(e,t,n=!1){let r=e.save.settings,i=()=>{e.persist(),e.applySettings()},a=X(`input`,{type:`range`,min:`0`,max:`100`,value:String(Math.round(r.volume*100)),"data-nav":!0,class:`range`});a.addEventListener(`input`,()=>{r.volume=Number(a.value)/100,i()});let o=(e,t)=>{let n=X(`input`,{type:`range`,min:`0`,max:`100`,value:String(Math.round(e()*100)),"data-nav":!0,class:`range`});return n.addEventListener(`input`,()=>{t(Number(n.value)/100),i()}),n},s=!1,c=hg(e,`Reset progress`,()=>{s?e.resetProgress():(s=!0,c.querySelector(`span:last-child`).textContent=`Press again to erase everything`,c.classList.add(`danger`))},{cls:`ghost small`});return X(`div`,{class:`settings panel`},X(`h2`,null,`Settings`),Cg(`Master volume`,a),Cg(`Music`,o(()=>r.musicVolume,e=>r.musicVolume=e)),Cg(`Effects`,o(()=>r.sfxVolume,e=>r.sfxVolume=e)),Cg(`Mute`,bg(e,r.muted,e=>{r.muted=e,i()})),Cg(`Graphics quality`,yg(e,[{value:`auto`,label:`Auto`},{value:`low`,label:`Low`},{value:`medium`,label:`Medium`},{value:`high`,label:`High`}],r.autoQuality?`auto`:r.quality,t=>{t===`auto`?e.enableAutoQuality():(r.autoQuality=!1,r.quality=t),i()})),Sg(e),Cg(`Auto-accelerate`,bg(e,r.autoAccelerate,e=>{r.autoAccelerate=e,i()})),Cg(`Default camera`,yg(e,[{value:`chase`,label:`Chase`},{value:`far`,label:`Far`},{value:`hood`,label:`Hood`}],r.camera,e=>{r.camera=e,i()})),Cg(`Show FPS`,bg(e,r.showFps,e=>{r.showFps=e,i()})),X(`div`,{class:`controls`},X(`h3`,null,`Controls`),X(`div`,{class:`ctl-grid`},...[[[`W`,`↑`],`Accelerate`],[[`S`,`↓`],`Brake / reverse`],[[`A`,`D`],`Steer`],[[`Space`],`Drift`],[[`Shift`],`Nitro`],[[`T`],`Trick in the air`],[[`R`],`Back to checkpoint`],[[`C`],`Camera`],[[`Esc`],`Pause`]].map(([e,t])=>X(`div`,{class:`ctl`},X(`span`,null,e.map(e=>X(`kbd`,null,e))),X(`span`,null,t))))),X(`div`,{class:`settings-foot`},n?X(`div`):c,hg(e,`Done`,t,{cls:`primary`,auto:!0})))}function Lg(e,t){e.show(X(`div`,{class:`screen settings-screen`},Ig(e,t)),t)}function Rg(e,t,n=!1){let r=()=>{e.overlay(X(`div`,{class:`overlay pause`},X(`div`,{class:`pause-box panel`},X(`h2`,null,n?`Race menu`:`Paused`),n?X(`p`,{class:`dim pause-note`},`The race keeps running while this menu is open.`):null,hg(e,`Resume`,t.resume,{icon:lg.play,cls:`primary wide`,auto:!0}),t.restart?hg(e,`Restart`,t.restart,{icon:lg.retry,cls:`wide`}):null,hg(e,`Settings`,()=>e.overlay(X(`div`,{class:`overlay`},Ig(e,r,!0)),r),{icon:lg.gear,cls:`wide`}),hg(e,n?`Leave race`:`Quit to menu`,t.quit,{icon:lg.menu,cls:`wide ghost`}))),t.resume)};r()}function zg(e,t,n){let r=t.result,i=r.setup.config.mode,a=i===`timetrial`,o=a?`Time Trial`:`${og(r.position)} PLACE`,s=i===`campaign`?t.passed?r.setup.level?.rival?`${r.setup.level.rival.name} defeated`:`Level complete`:r.setup.level?.rival&&!r.beatRival?`${r.setup.level.rival.name} beat you. Try again!`:`Finish in the top 2 to advance`:a?t.newBest?`New personal best!`:`Keep pushing`:``,c=a?X(`div`,{class:`laps`},r.lapTimes.map((e,t)=>X(`div`,{class:`lap-row${e===r.bestLap?` best`:``}`},X(`span`,null,`Lap ${t+1}`),X(`b`,null,ag(e)))),X(`div`,{class:`lap-row pb`},X(`span`,null,`Personal best`),X(`b`,null,ag(Math.min(t.previousBest,r.bestLap))))):X(`div`,{class:`standings`},r.standings.map((e,t)=>X(`div`,{class:`st-row${e.isPlayer?` me`:``}`},X(`span`,{class:`st-pos`},String(t+1)),X(`i`,{class:`swatch`,style:`background:${sg(e.color)}`}),X(`span`,{class:`st-name`},e.name,e.boss?X(`span`,{class:`tag boss`},`RIVAL`):null),X(`span`,{class:`st-car dim`},I(e.carId).name),X(`span`,{class:`st-time`},e.left?`DNF`:e.estimated?`~${ag(e.time)}`:ag(e.time))))),l=t.payout,u=X(`div`,{class:`payout`},l?X(`div`,{class:`pay-row`},X(`span`,null,`Coins collected (${r.coinsCollected}/${r.coinsTotal})`),X(`b`,null,`+${l.coins}`)):null,l?X(`div`,{class:`pay-row`},X(`span`,null,`Placement (${og(r.position)})`),X(`b`,null,`+${l.placement}`)):null,l&&i===`campaign`?X(`div`,{class:`pay-row`},X(`span`,null,`New stars`),X(`b`,null,`+${l.stars}`)):null,t.pbBonus?X(`div`,{class:`pay-row`},X(`span`,null,`Personal best bonus`),X(`b`,null,`+${t.pbBonus}`)):null,X(`div`,{class:`pay-row total`},X(`span`,null,`Total`),X(`b`,null,ig(lg.coin,`coin`),` +${(l?.total??0)+t.pbBonus}`))),d=i===`campaign`?X(`div`,{class:`star-break`},At.map((n,r)=>{let i=!!(t.earnedStars&1<<r),a=!!(t.newStars&1<<r),o=X(`div`,{class:`sb${i?` got`:``}${a?` fresh`:``}`,style:`animation-delay:${.3+r*.35}s`},ig(i?lg.star:lg.starOutline),X(`span`,null,n));return i&&setTimeout(()=>e.audio.star(r),300+r*350),o})):null,f=X(`div`,{class:`res-buttons`},n.next?hg(e,`Next level`,n.next,{icon:lg.next,cls:`primary`,auto:!0}):null,hg(e,n.retryLabel??(a?`Go again`:`Retry`),n.retry,{icon:lg.retry,cls:n.next?``:`primary`,auto:!n.next}),hg(e,n.menuLabel??`Menu`,n.menu,{icon:lg.menu,cls:`ghost`}));e.overlay(X(`div`,{class:`overlay results`},X(`div`,{class:`res-box panel`},X(`div`,{class:`res-title`},X(`div`,{class:`big`},o),s?X(`div`,{class:`small`},s):null),X(`div`,{class:`res-grid`},c,X(`div`,null,d,u)),f)),n.menu)}var Bg=null;function Vg(){Bg?.close(),Bg=null}function Hg(e){let t=e.save;return t.playerName&&t.playerName!==`You`||(t.playerName=`Racer${10+Math.floor(Math.random()*90)}`,e.persist()),t.playerName}function Ug(e){let t=e.save;return{carId:t.selectedCar,color:ie[t.carColors[t.selectedCar]??0].hex,ready:!1}}function Wg(e,t){let n=t.trim().slice(0,16);n&&n!==e.save.playerName&&(e.save.playerName=n,e.persist())}function Gg(e,t=``){Vg();let n=X(`input`,{class:`text-input`,maxlength:`16`,value:Hg(e),spellcheck:`false`,"data-nav":!0}),r=()=>{let t=n.value.trim().slice(0,16)||Hg(e);return n.value=t,e.save.playerName=t,e.persist(),t};n.addEventListener(`change`,r),n.addEventListener(`input`,()=>Wg(e,n.value));let i=X(`input`,{class:`text-input code-input`,maxlength:`4`,placeholder:`ABCD`,value:t,spellcheck:`false`,autocomplete:`off`,"data-nav":!0}),a=X(`div`,{class:`mp-msg`});i.addEventListener(`input`,()=>{i.value=i.value.toUpperCase().replace(/[^A-Z]/g,``),a.textContent=``});let o=()=>{let t=Lt(i.value);t?Kg(e,ng.join(t,r(),()=>Ug(e))):(a.textContent=`Room codes are 4 letters.`,i.focus())};i.addEventListener(`keydown`,e=>{e.key===`Enter`&&(e.preventDefault(),o())});let s=X(`div`,{class:`screen setup mp`},vg(e,`Multiplayer`,()=>Eg(e)),X(`div`,{class:`setup-body panel`},Cg(`Your name`,n),X(`div`,{class:`mp-cards`},X(`div`,{class:`mp-card`},X(`h3`,null,`Create a room`),X(`p`,{class:`dim`},`You host: pick the track and start the race. Share the room code or link with up to two friends. Empty places are filled with bots.`),hg(e,`Create room`,()=>Kg(e,ng.create(r(),()=>Ug(e))),{icon:lg.flag,cls:`primary`,auto:!t})),X(`div`,{class:`mp-card`},X(`h3`,null,`Join a room`),X(`p`,{class:`dim`},`Enter the 4-letter code from the host.`),X(`div`,{class:`mp-join`},i,hg(e,`Join`,o,{icon:lg.next,auto:!!t})),a)),X(`div`,{class:`setup-foot`},X(`div`,{class:`dim`},`Players connect directly to each other. No account needed.`))));e.show(s,()=>Eg(e))}function Kg(e,t){Bg!==t&&Vg(),Bg=t,window.__apexNet=t;let n=()=>Gg(e),r=e.save;t.onRaceStart=n=>{let r=t.makeRace(n);e.startOnlineRace({session:r,net:{isHost:t.isHost,hostId:t.session?.hostId??null,ping:e=>t.pings.get(e)},backToLobby:()=>Kg(e,t),leaveRoom:()=>{Vg(),Eg(e)},ended:()=>t.endRace()})};let i=X(`input`,{class:`text-input mp-link`,readonly:!0,value:t.inviteLink(),"data-nav":!0});i.addEventListener(`focus`,()=>i.select());let a=hg(e,`Copy link`,()=>{navigator.clipboard?.writeText(i.value).then(()=>a.querySelector(`span:last-child`).textContent=`Copied`,()=>i.select())},{cls:`small`}),o=X(`div`,{class:`mp-status`}),s=X(`div`,{class:`mp-players`}),c=X(`div`,{class:`mp-settings`}),l=()=>{let n=t.lobby;if(!n)return;let r=n.state.settings,i=e=>n.setSettings(e);c.replaceChildren(Cg(`Track`,yg(e,at.map(e=>({value:e.id,label:e.name.split(` `)[0]})),r.trackId,e=>i({trackId:e,timeOfDay:ot(e).defaultTime}))),Cg(`Laps`,yg(e,[1,2,3].map(e=>({value:e,label:String(e)})),r.laps,e=>i({laps:e}))),Cg(`Time`,yg(e,[{value:`day`,label:`Day`},{value:`dusk`,label:`Dusk`},{value:`night`,label:`Night`}],r.timeOfDay,e=>i({timeOfDay:e}))),Cg(`Direction`,yg(e,[{value:0,label:`Forward`},{value:1,label:`Reverse`}],+!!r.reversed,e=>i({reversed:e===1}))),Cg(`Cars`,yg(e,[{value:1,label:`Balanced`},{value:0,label:`Full stats`}],+!!r.balanced,e=>i({balanced:e===1}))),Cg(`Catch-up items`,yg(e,[{value:0,label:`Off`},{value:1,label:`On`}],+!!r.catchUp,e=>i({catchUp:e===1}))))},u=!1,d=X(`div`,{class:`mp-summary`}),f=X(`b`,{class:`mp-car-name`}),p=X(`div`,{class:`mp-swatches`}),m=()=>({carId:r.selectedCar,color:ie[r.carColors[r.selectedCar]??0].hex,ready:!1}),h=()=>{f.textContent=I(r.selectedCar).name;let n=r.carColors[r.selectedCar]??0;p.replaceChildren(...ie.map((i,a)=>{let o=X(`button`,{class:`swatch-btn${a===n?` on`:``}`,"data-nav":!0,title:i.name,style:`--sw:${sg(i.hex)}`});return o.addEventListener(`click`,()=>{e.audio.click(),r.carColors[r.selectedCar]=a,e.persist(),t.lobby?.setPick({color:i.hex}),h(),p.children[a]?.focus()}),o}))},g=n=>{let i=re.filter(e=>r.ownedCars.includes(e.id)),a=i.findIndex(e=>e.id===r.selectedCar);r.selectedCar=i[(a+n+i.length)%i.length].id,e.persist();let o=m();t.lobby?.setPick({carId:o.carId,color:o.color}),h()},_=Cg(`Your car`,X(`div`,{class:`mp-car`},hg(e,`‹`,()=>g(-1),{cls:`small arrow`}),f,hg(e,`›`,()=>g(1),{cls:`small arrow`}),hg(e,`Garage`,()=>{t.lobby?.setPick({ready:!1}),Ag(e,()=>{let n=m();t.lobby?.setPick({carId:n.carId,color:n.color}),Kg(e,t)})},{icon:lg.car,cls:`small`}))),v=X(`input`,{class:`text-input`,maxlength:`16`,value:Hg(e),spellcheck:`false`,"data-nav":!0});v.addEventListener(`change`,()=>{let n=v.value.trim().slice(0,16);n?(r.playerName=n,e.persist(),t.session?.rename(n)):v.value=r.playerName}),v.addEventListener(`input`,()=>Wg(e,v.value)),v.addEventListener(`keydown`,e=>{e.key===`Enter`&&v.blur()});let y=Cg(`Your name`,v);h();let b=hg(e,`Ready`,()=>{let e=t.lobby;e&&(e.isHost?e.start():e.setPick({ready:!e.mySeat()?.ready}))},{icon:lg.play,cls:`primary wide`,auto:!0}),x=X(`div`,{class:`mp-note dim`}),S=X(`div`,{class:`mp-room`},X(`div`,{class:`mp-col`},X(`div`,{class:`mp-room-top`},X(`div`,null,X(`div`,{class:`mp-label`},`Room code`),X(`div`,{class:`mp-code`},t.code)),X(`div`,{class:`mp-share`},X(`div`,{class:`mp-label`},`Invite link`),X(`div`,{class:`mp-join`},i,a))),o,s),X(`div`,{class:`mp-col`},X(`div`,{class:`mp-label`},`Race`),t.isHost?c:d,y,_,X(`div`,{class:`mp-swatch-row`},p),X(`div`,{class:`mp-action`},b,x))),C=X(`div`,{class:`mp-error`}),w=()=>{if(Bg!==t)return;let r=t.errorKind();if(r&&e.inOnlineRace()){e.abortOnlineRace(),Kg(e,t);return}if(e.inOnlineRace())return;if(S.hidden=!!r,C.hidden=!r,r){C.replaceChildren(X(`h3`,null,r===`host-left`?`Room closed`:r===`lost`?`Connection lost`:`Could not connect`),X(`p`,null,zt[r]),X(`div`,{class:`mp-error-btns`},r===`host-left`||r===`full`?null:hg(e,`Retry`,()=>Kg(e,t.retry()),{icon:lg.retry,cls:`primary`,auto:!0}),hg(e,`Back`,n,{icon:lg.back,cls:`ghost`,auto:r===`host-left`||r===`full`}))),requestAnimationFrame(()=>C.querySelector(`[data-autofocus]`)?.focus());return}let i=t.session,a=t.lobby,c=t.cfg.strategy===`firebase`?`Firebase`:`Nostr`,f=a?.state.seats??[],p=!!a?.state.inRace;if(!t.isHost&&!i?.connected&&performance.now()-t.openedAt>8e3?o.textContent=`Still looking for room ${t.code}… The host must have it open. Slow joins usually mean a network is blocking the connection.`:t.status===`connecting`||!i?o.textContent=`Connecting to matchmaking (${c})…`:!t.isHost&&!i.connected?o.textContent=`Looking for room ${t.code}…`:p?o.textContent=`A race is running. You will be in the next one.`:f.length<3?o.textContent=t.isHost?`Share the code or the link. Bots take any empty places.`:`Connected. Get ready!`:o.textContent=`Room full.`,o.classList.toggle(`ok`,!!i&&(t.isHost||i.connected)),s.replaceChildren(...f.map(e=>{let n=t.pings.get(e.id),r=e.id===a?.selfId;return X(`div`,{class:`mp-player${r?` me`:``}`},X(`i`,{class:`swatch`,style:`background:${sg(e.color)}`}),X(`span`,{class:`mp-pname`},X(`b`,null,e.name),X(`small`,{class:`dim`},I(e.carId).name)),e.host?X(`span`,{class:`tag`},`Host`):null,r?X(`span`,{class:`tag dim-tag`},`You`):null,X(`span`,{class:`mp-ping`},r?``:n==null?`…`:`${Math.round(n)} ms`),X(`span`,{class:`mp-ready${e.ready?` on`:``}`},e.host?`Host`:e.ready?`Ready`:`Not ready`))}),...Array.from({length:Math.max(0,3-f.length)},()=>X(`div`,{class:`mp-player empty`},X(`span`,{class:`mp-dot`}),X(`span`,null,`Open: a bot races here if nobody joins`)))),a){let e=a.state.settings;t.isHost&&!u&&(u=!0,l()),d.textContent=`${ot(e.trackId).name} · ${e.laps} lap${e.laps>1?`s`:``} · ${e.timeOfDay[0].toUpperCase()}${e.timeOfDay.slice(1)}${e.reversed?` · Reverse`:``}${e.balanced?` · Balanced cars`:``}${e.catchUp?` · Catch-up items`:``}`;let n=b.querySelector(`span:last-child`);if(t.isHost){n.textContent=`Start race`,b.disabled=!a.canStart();let e=f.filter(e=>!e.host&&!e.ready).map(e=>e.name);x.textContent=p?``:e.length?`Waiting for ${e.join(` and `)} to get ready.`:f.length<3?`Bots fill the empty places.`:`Everyone is ready.`}else{let e=!!a.mySeat()?.ready;n.textContent=e?`Ready ✓`:`Ready`,b.classList.toggle(`primary`,!e),b.disabled=p||!i?.connected,x.textContent=e?`Waiting for the host to start.`:`Press Ready when you are set.`}}else b.disabled=!0};t.onChange=w;let T=X(`div`,{class:`screen setup mp`},vg(e,t.isHost?`Your room`:`Room`,n),X(`div`,{class:`setup-body panel mp-panel`},S,C));w(),e.show(T,n)}function qg(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new Fo;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Jg(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Jg(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Jg(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new bo(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var Yg={rookie:{length:4.05,shift:-.04,wheelR:.33,wheelBase:2.44,track:1.56,tireW:.24,flare:.04,fenderLift:0,body:[[0,.16,.5,.55,.74],[.04,.15,.62,.68,.84],[.2,.17,.7,.78,.86],[.33,.17,.76,.86,.87],[.6,.17,.82,.9,.87],[.85,.19,.86,.92,.86],[.96,.24,.86,.9,.82],[1,.32,.82,.84,.76]],glass:[[.31,.86,.78,.6],[.47,1.32,.76,.62],[.76,1.3,.74,.6],[.94,.92,.72,.58]],roof:[.465,.78],wing:`roof`,splitter:.03,rim:0xc9cdd6,spokes:6,caliper:3816773,livery:`twotone`,number:`11`,head:.3},sprinter:{length:4.4,shift:.06,wheelR:.34,wheelBase:2.6,track:1.64,tireW:.27,flare:.06,fenderLift:.02,body:[[0,.14,.46,.5,.78],[.04,.13,.58,.62,.88],[.2,.15,.66,.7,.9],[.4,.15,.74,.82,.92],[.6,.15,.78,.86,.92],[.82,.16,.82,.9,.91],[.95,.22,.86,.95,.88],[1,.32,.84,.9,.8]],glass:[[.39,.8,.8,.6],[.53,1.24,.76,.58],[.66,1.24,.74,.56],[.9,.93,.72,.56]],roof:[.52,.67],wing:`duck`,splitter:.06,vents:!0,rim:4869978,spokes:5,caliper:0xd8262e,livery:`twin`,number:`07`,head:.36},drifter:{length:4.5,shift:0,wheelR:.35,wheelBase:2.62,track:1.74,tireW:.3,flare:.11,fenderLift:.03,body:[[0,.13,.5,.54,.8],[.04,.12,.6,.66,.9],[.2,.14,.68,.74,.9],[.37,.14,.74,.82,.9],[.6,.14,.78,.86,.9],[.84,.15,.8,.88,.89],[.97,.2,.8,.87,.86],[1,.3,.78,.82,.8]],glass:[[.36,.8,.78,.6],[.5,1.27,.74,.6],[.68,1.27,.72,.58],[.88,.89,.7,.56]],roof:[.49,.69],wing:`gt`,splitter:.14,vents:!0,fenderVents:!0,rim:0xb58a3c,spokes:6,caliper:0xf2c230,livery:`blade`,number:`26`,head:.34},bruiser:{length:4.75,shift:.05,wheelR:.4,wheelBase:2.84,track:1.86,tireW:.34,flare:.1,fenderLift:.02,body:[[0,.17,.62,.66,.84],[.04,.16,.74,.78,.94],[.2,.18,.82,.88,.96],[.38,.18,.88,.96,.97],[.6,.18,.9,.98,.97],[.84,.2,.92,1,.96],[.96,.26,.94,1.02,.92],[1,.36,.9,.96,.86]],glass:[[.37,.94,.82,.64],[.5,1.42,.78,.62],[.66,1.42,.76,.6],[.88,1.02,.74,.6]],roof:[.49,.67],wing:`duck`,splitter:.08,scoop:!0,rim:1842466,spokes:5,caliper:0xff7a1a,livery:`muscle`,number:`88`,head:.4},phantom:{length:4.6,shift:.1,wheelR:.35,wheelBase:2.7,track:1.72,tireW:.3,flare:.08,fenderLift:.02,body:[[0,.13,.44,.46,.8],[.04,.12,.52,.56,.9],[.2,.14,.6,.62,.92],[.3,.14,.64,.68,.93],[.55,.14,.7,.78,.95],[.8,.15,.74,.84,.95],[.95,.2,.76,.86,.92],[1,.3,.72,.8,.84]],glass:[[.28,.68,.78,.52],[.42,1.14,.7,.52],[.54,1.14,.66,.5],[.8,.84,.58,.44]],roof:[.41,.55],wing:`lip`,splitter:.08,intakes:!0,rim:8225679,spokes:10,caliper:0xe8e8ea,livery:`pin`,number:`00`,head:.3},apex:{length:4.8,shift:.1,wheelR:.36,wheelBase:2.82,track:1.78,tireW:.32,flare:.1,fenderLift:.02,body:[[0,.12,.4,.4,.82],[.04,.11,.48,.46,.92],[.2,.12,.56,.52,.94],[.3,.12,.6,.6,.95],[.55,.12,.66,.7,.96],[.8,.13,.7,.76,.96],[.95,.18,.72,.78,.94],[1,.28,.68,.72,.86]],glass:[[.27,.6,.62,.42],[.41,1.06,.56,.42],[.52,1.06,.52,.4],[.74,.76,.46,.32]],roof:[.4,.53],wing:`big`,splitter:.16,fin:!0,intakes:!0,fenderVents:!0,rim:1447707,spokes:10,caliper:3597055,livery:`chevron`,number:`01`,head:.32}},Xg=(e,t,n)=>Math.max(t,Math.min(n,e)),Zg=(e,t,n)=>{let r=Xg((n-e)/(t-e),0,1);return r*r*(3-2*r)};function Qg(e,t,n){let r=e.length,i=(t,n)=>e[t][n];if(n<=i(0,0))return i(0,t);if(n>=i(r-1,0))return i(r-1,t);let a=0;for(;i(a+1,0)<n;)a++;let o=e=>(i(e+1,t)-i(e,t))/(i(e+1,0)-i(e,0)),s=e=>{if(e<=0)return o(0);if(e>=r-1)return o(r-2);let t=o(e-1),n=o(e);return t*n<=0?0:2/(1/t+1/n)},c=i(a+1,0)-i(a,0),l=(n-i(a,0))/c,u=l*l,d=u*l;return(2*d-3*u+1)*i(a,t)+(d-2*u+l)*c*s(a)+(-2*d+3*u)*i(a+1,t)+(d-u)*c*s(a+1)}var $g=e=>e.wheelR+.05,e_=(e,t)=>-e.length/2+t*e.length+e.shift,t_=(e,t)=>(t+e.length/2-e.shift)/e.length;function n_(e,t){let n=e.body,r=Qg(n,1,t),i=Qg(n,2,t),a=Qg(n,3,t),o=Qg(n,4,t),s=e_(e,t),c=$g(e);for(let t of[-e.wheelBase/2,e.wheelBase/2]){let n=Math.abs(s-t),a=1-Zg(c*.8,c+.5,n);o+=e.flare*a;let l=e.wheelR+c+.05+e.fenderLift;l>i&&(i+=(l-i)*a),n<c&&(r=Math.max(r,e.wheelR+Math.sqrt(c*c-n*n)))}return r=Math.min(r,i-.08),{t,z:s,yb:r,ys:i,yt:a,hw:o}}function r_(e,t){let n=e.hw*.983;if(t>=n)return e.ys;let r=Math.acos((Math.max(0,t)/n)**(1/.45));return e.ys+(e.yt-e.ys)*Math.sin(r)**.45}function i_(e,t){let n=n_(e,t),r=e.glass,i=Math.min(Qg(r,2,t),n.hw*.95),a=Math.min(Qg(r,3,t),i),o=r_(n,i)-.03;return{z:n.z,base:o,roofY:Math.max(Qg(r,1,t),o+.012),bw:i,rw:a}}function a_(e,t){let n=[],r=[],i=e[0].pts.length;for(let t of e)for(let e=0;e<i;e++)n.push(t.pts[e][0],t.pts[e][1],t.z),r.push(t.u,t.vs[e]);let a=[[],[],[]];for(let n=0;n<e.length-1;n++)for(let e=0;e<i-1;e++){let r=n*i+e,o=(n+1)*i+e,s=(n+1)*i+e+1,c=n*i+e+1;a[t.group?t.group(n,e):0].push(r,s,o,r,c,s)}if(t.caps)for(let t of[!0,!1]){let o=e[t?0:e.length-1],s=n.length/3,c=0;for(let e of o.pts)n.push(e[0],e[1],o.z),r.push(o.u,.125),c+=e[1];n.push(0,c/i,o.z+(t?-.012:.012)),r.push(o.u,.125);let l=s+i;for(let e=0;e<i-1;e++)t?a[2].push(l,s+e+1,s+e):a[2].push(l,s+e,s+e+1)}let o=new Fo;return o.setAttribute(`position`,new Co(n,3)),o.setAttribute(`uv`,new Co(r,2)),o.setIndex([...a[0],...a[1],...a[2]]),o.computeVertexNormals(),a.map(e=>{let t=new Fo;return t.setAttribute(`position`,o.getAttribute(`position`)),t.setAttribute(`normal`,o.getAttribute(`normal`)),t.setAttribute(`uv`,o.getAttribute(`uv`)),t.setIndex(e),t.toNonIndexed()})}var o_=9,s_=(e,t)=>.25*Xg(t/e.ysMax,0,1),c_=(e,t)=>.25+.25*(1-Xg(t/e.hwMax,0,1));function l_(e,t){let n=[[0,e.yb],[e.hw*.9,e.yb],[e.hw*.975,e.yb+.035]],r=e.yb+.035;for(let t of[.3,.6,.85,1])n.push([e.hw*(.975+.025*Math.sin(Math.PI*t*.9)),r+(e.ys-r)*t]);let i=n.length,a=n[i-1][0];for(let t=1;t<=o_;t++){let r=t/o_*(Math.PI/2);n.push([t===o_?0:a*Math.cos(r)**.45,e.ys+(e.yt-e.ys)*Math.sin(r)**.45])}let o=n.map(([e,n],r)=>r<i?s_(t,n):c_(t,e)),s=[...n],c=[...o];for(let e=n.length-2;e>=0;e--)s.push([-n[e][0],n[e][1]]),c.push(1-o[e]);return{z:e.z,u:e.t,pts:s,vs:c}}function u_(e,t,n){let r=1/0,i=-1/0;for(let t of e.pts)r=Math.min(r,t[1]),i=Math.max(i,t[1]);let a=(r+i)/2;return{z:e.z+n,u:e.u,vs:e.vs,pts:e.pts.map(([e,n])=>[e*t,a+(n-a)*t])}}function d_(e,t,n,r){let i=Xg((e.roofY-e.base)/.2,0,1),a=e.roofY-.045*i,o=[[e.bw,e.base],[e.bw*.5+e.rw*.5+.03*i,e.base+(a-e.base)*.55],[e.rw,a],[e.rw*.72,e.roofY-.014*i],[e.rw*.36,e.roofY-.003*i],[0,e.roofY]],s={ysMax:r.ysMax,hwMax:Math.max(r.hwMax,n)},c=o.map(([e])=>c_(s,e)),l=[...o],u=[...c];for(let e=o.length-2;e>=0;e--)l.push([-o[e][0],o[e][1]]),u.push(1-c[e]);return{z:e.z,u:t,pts:l,vs:u}}var f_=class{lists=new Map;m=new G;q=new Ni;e=new fa;add(e,t,n=0,r=0,i=0,a=0,o=0,s=0){this.e.set(a,o,s,`YXZ`),this.q.setFromEuler(this.e),this.m.compose(new W(n,r,i),this.q,new W(1,1,1)),t.applyMatrix4(this.m);let c=t.index?t.toNonIndexed():t;for(let e of Object.keys(c.attributes))e!==`position`&&e!==`normal`&&e!==`uv`&&c.deleteAttribute(e);let l=this.lists.get(e);l||this.lists.set(e,l=[]),l.push(c)}box(e,t,n,r,i,a,o,s=0,c=0,l=0){this.add(e,new mc(t,n,r),i,a,o,s,c,l)}merged(){let e=new Map;for(let[t,n]of this.lists){let r=qg(n,!1);r&&e.set(t,r);for(let e of n)e.dispose()}return e}};function p_(e,t,n){let r=new Yc;for(let e=0;e<=12;e++){let i=e/12,a=n*Math.sin(Math.PI*i**.7)**.8*(1-i*.35);e===0?r.moveTo(0,0):r.lineTo(i*t,a)}for(let e=11;e>0;e--){let i=e/12;r.lineTo(i*t,-n*.35*Math.sin(Math.PI*i))}r.closePath();let i=new Nl(r,{depth:e,bevelEnabled:!1,curveSegments:1});return i.rotateY(-Math.PI/2),i.translate(e/2,0,0),i}function m_(e,t){let n=new Nl(new Yc(e.map(([e,t])=>new U(e,t))),{depth:t,bevelEnabled:!1});return n.rotateY(-Math.PI/2),n.translate(t/2,0,0),n}function h_(e){let t=new f_,n=e.length,r=$g(e),i=[];for(let e=0;e<=84;e++)i.push(e/84);for(let t of[-e.wheelBase/2,e.wheelBase/2])for(let n of[-r,r])for(let r of[-.004,.004])i.push(t_(e,t+n+r));i.sort((e,t)=>e-t);let a=i.filter((e,t)=>e>=0&&e<=1&&(t===0||e-i[t-1]>5e-4)).map(t=>n_(e,t)),o={ysMax:Math.max(...a.map(e=>e.ys)),hwMax:Math.max(...a.map(e=>e.hw))},s=a.map(e=>l_(e,o)),c=s[0],l=s[s.length-1],u=a_([u_(c,.84,-.05),u_(c,.95,-.025),...s,u_(l,.95,.025),u_(l,.84,.05)],{caps:!0});t.add(`livery`,u[0]),t.add(`livery`,u[2]),u[1].dispose();let d=e.glass[0][0],f=e.glass[e.glass.length-1][0],p=[];for(let e=0;e<=40;e++)p.push(d+(f-d)*e/40);let m=a_(p.map(t=>d_(i_(e,t),t,n_(e,t).hw,o)),{group:(t,n)=>{let r=(p[t]+p[t+1])/2;return+(n>=2&&n<8&&r>=e.roof[0]&&r<=e.roof[1])}});t.add(`glass`,m[0]),t.add(`livery`,m[1]),m[2].dispose();let h=t=>n_(e,t),g=h(0),_=h(1),v=g.z-.062,y=_.z+.062,b=e.track-e.tireW-.14;t.box(`dark`,b,.34,n*.92,0,.3,e.shift),t.box(`gloss`,g.hw*1.05,.13,.06,0,g.yb+.13,v+.02);for(let n of[-1,1])t.box(`gloss`,.24,.1,.06,n*g.hw*.74,g.yb+.1,v+.03,0,-n*.25),t.box(`gloss`,e.head+.08,.085,.07,n*g.hw*.6,g.ys-.035,v+.035,0,-n*.22),t.box(`head`,e.head,.035,.05,n*g.hw*.6,g.ys-.025,v+.02,0,-n*.22),t.box(`head`,e.head*.8,.014,.05,n*g.hw*.62,g.ys-.07,v+.025,0,-n*.22);let x=e.splitter*.45,S=e_(e,.07)-(v-x);if(t.box(`dark`,g.hw*1.9,.025,S,0,g.yb-.02,v-x+S/2),e.splitter>.1)for(let e of[-1,1])t.box(`dark`,.02,.07,S*.7,e*g.hw*.95,g.yb+.02,v-x+S*.45);let C=h(t_(e,0)),w=e.wheelBase-r*2-.06;for(let e of[-1,1])t.box(`dark`,.07,.07,w,e*(C.hw+.005),.16,0);let T=i_(e,d+.07);for(let e of[-1,1])t.box(`dark`,.14,.025,.05,e*(T.bw+.06),T.base+.06,T.z+.02,0,0,e*.3),t.box(`paint`,.17,.085,.12,e*(T.bw+.15),T.base+.11,T.z);t.box(`gloss`,_.hw*1.8,.15,.03,0,_.ys-.07,y-.005),t.box(`tail`,_.hw*1.64,.03,.04,0,_.ys-.045,y+.008);for(let e of[-1,1])t.box(`tail`,.3,.07,.04,e*_.hw*.66,_.ys-.085,y+.01);let E=_.yb-.14;E>.02&&t.box(`dark`,_.hw*1.7,E,.05,0,.14+E/2,y-.01),t.box(`dark`,_.hw*1.6,.025,.5,0,.16,y-.2);for(let e=0;e<5;e++)t.box(`dark`,.02,.13,.42,(e-2)*_.hw*.32,.22,y-.18);let D=[];for(let e of[-1,1]){let n=new W(e*_.hw*.42,.27,y+.03);t.add(`metal`,new gc(.058,.052,.16,14,1,!0).rotateX(Math.PI/2),n.x,n.y,n.z-.05),t.add(`gloss`,new hc(.052,14),n.x,n.y,n.z-.06),D.push(n)}let O=h(.93);if(e.wing===`lip`&&t.box(`paint`,_.hw*1.7,.03,.2,0,h(.975).yt+.015,e_(e,.975),-.22),e.wing===`duck`&&t.box(`dark`,_.hw*1.6,.03,.07,0,h(.99).yt+.025,e_(e,.99),-.35),e.wing===`roof`){let n=i_(e,e.roof[1]);t.box(`paint`,n.rw*2.1,.03,.3,0,n.roofY+.005,n.z+.12,.14);for(let e of[-1,1])t.box(`paint`,.03,.06,.3,e*n.rw*1.03,n.roofY-.01,n.z+.12)}if(e.wing===`gt`||e.wing===`big`){let n=e.wing===`big`,r=n?.42:.34,i=_.hw*(n?2.1:1.9),a=n?.42:.32,o=O.yt+a,s=O.z-r*.3;t.add(`gloss`,p_(i,r,.055),0,o,s,-.16),n&&t.add(`gloss`,p_(i*.96,r*.5,.03),0,o+.09,s+r*.85,-.42);for(let e of[-1,1])t.add(`dark`,m_([[-.06,-.12],[r+.12,-.08],[r+.12,.2],[.04,.1]],.018),e*i/2,o,s),t.box(`dark`,.03,a+.04,.1,e*i*.27,O.yt+a/2,s+r*.45,-.12)}if(e.fin){let n=i_(e,e.roof[1]);t.add(`paint`,m_([[n.z,n.roofY-.04],[O.z+.1,O.yt+.36],[O.z+.1,O.yt],[n.z+.2,n.roofY-.25]],.02))}if(e.vents)for(let n=0;n<5;n++){let r=.12+n*.016,i=h(r),a=Math.atan2(h(r+.01).yt-h(r-.01).yt,e.length*.02);for(let e of[-1,1]){let n=e*i.hw*.42;t.box(`gloss`,.34,.03,.04,n,r_(i,Math.abs(n))+.004,i.z,-a+.25)}}if(e.scoop){let n=h(.24),r=Math.atan2(h(.26).yt-h(.22).yt,e.length*.04);t.box(`paint`,.66,.12,.85,0,n.yt+.03,n.z,-r),t.box(`gloss`,.56,.07,.04,0,n.yt+.055,n.z-.42,-r)}if(e.intakes){let e=h(.57);for(let n of[-1,1])t.box(`gloss`,.06,.2,.72,n*e.hw*.985,(e.yb+e.ys)/2+.05,e.z,0,n*.05,n*.1)}if(e.fenderVents){let n=h(t_(e,-e.wheelBase/2+r+.12));for(let e=0;e<3;e++)for(let r of[-1,1])t.box(`gloss`,.04,.22,.025,r*n.hw*.99,n.ys-.2,n.z+e*.07,.3,0,0)}return{geos:t.merged(),exhausts:D,uv:o,ysAt:t=>n_(e,t).ys,wheel:g_(e)}}function g_(e){let t=e.wheelR,n=e.tireW,r=t*.7,i=new Ll([[r,-n/2],[t*.9,-n/2],[t*.975,-n*.46],[t,-n*.32],[t,n*.32],[t*.975,n*.46],[t*.9,n/2],[r,n/2]].map(([e,t])=>new U(e,t)),30).rotateZ(-Math.PI/2),a=[],o=n*.3,s=r*.24,c=r-s-.01,l=e.spokes>=10?.032:e.spokes===6?.06:.075;for(let t=0;t<e.spokes;t++){let n=new mc(.035,c,l);n.translate(0,s+c/2,0),n.rotateZ(-.14),n.rotateX(t/e.spokes*Math.PI*2),n.translate(o,0,0),a.push(n)}a.push(new Bl(r-.012,.018,6,36).rotateY(Math.PI/2).translate(n*.36,0,0)),a.push(new gc(s,s*1.1,.07,18).rotateZ(Math.PI/2).translate(o+.01,0,0));let u=qg(a.map(e=>e.index?e.toNonIndexed():e),!1);for(let e of a)e.dispose();let d=[new gc(r-.004,r-.004,n*.8,30,1,!0).rotateZ(Math.PI/2),new hc(r,30).rotateY(Math.PI/2).translate(-n*.3,0,0)],f=qg(d.map(e=>e.index?e.toNonIndexed():e),!1);for(let e of d)e.dispose();return{tire:i,rim:u,barrel:f,disc:new gc(r*.8,r*.8,.028,28).rotateZ(Math.PI/2).translate(n*.06,0,0),caliper:new mc(.07,.11,r*.55)}}var __=1024,v_=512;function y_(e){return`#`+e.toString(16).padStart(6,`0`)}function b_(e){let t=(e>>16&255)/255,n=(e>>8&255)/255,r=(e&255)/255,i=Math.max(t,n,r),a=Math.min(t,n,r),o=(i+a)/2,s=0,c=0;if(i!==a){let e=i-a;c=o>.5?e/(2-i-a):e/(i+a),s=i===t?(n-r)/e+(n<r?6:0):i===n?(r-t)/e+2:(t-n)/e+4,s/=6}return{h:s,s:c,l:o,lum:.2126*t+.7152*n+.0722*r}}var x_=class{d;b;canvas=document.createElement(`canvas`);tex;g;constructor(e,t){this.d=e,this.b=t,this.canvas.width=__,this.canvas.height=v_,this.g=this.canvas.getContext(`2d`),this.tex=new uc(this.canvas),this.tex.flipY=!1,this.tex.colorSpace=zr,this.tex.anisotropy=8}poly(e,t,n){let r=this.g;r.fillStyle=n;for(let n of[!1,!0])r.beginPath(),e.forEach(([e,i],a)=>{let o=t(i),s=(n?1-o:o)*v_;a===0?r.moveTo(e*__,s):r.lineTo(e*__,s)}),r.closePath(),r.fill()}side(e,t){this.poly(e,e=>s_(this.b.uv,e),t)}top(e,t){this.poly(e,e=>c_(this.b.uv,e),t)}sideRect(e,t,n,r,i){this.side([[e,n],[t,n],[t,r],[e,r]],i)}topRect(e,t,n,r,i){this.top([[e,n],[t,n],[t,r],[e,r]],i)}onSides(e,t,n){let r=this.g,i=__/this.d.length,a=.25*v_/this.b.uv.ysMax;for(let o of[!0,!1]){let s=s_(this.b.uv,t);r.save(),r.translate(e*__,(o?s:1-s)*v_),o?r.scale(-i,a):r.scale(i,-a),r.scale(1,-1),n(r),r.restore()}}roundel(e,t,n,r,i,a){this.onSides(e,t,e=>{e.fillStyle=i,e.beginPath(),e.arc(0,0,n,0,Math.PI*2),e.fill(),e.fillStyle=a,e.font=`italic 900 ${n*1.15}px "Exo 2", Arial, sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(r,0,n*.06)})}text(e,t,n,r,i){this.onSides(e,t,e=>{e.fillStyle=i,e.font=`italic 800 ${n}px "Exo 2", Arial, sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(r,0,0)})}draw(e){let t=this.g,n=this.d,r=b_(e),i=y_(e),a=r.lum>.5?`#17181d`:`#f2f3f6`,o=r.lum<.1?`#3b3e48`:`#16171c`,s=`hsl(${(r.s<.25?190:(r.h+.5)%1*360).toFixed(0)} 100% 56%)`;switch(t.fillStyle=i,t.fillRect(0,0,__,v_),n.livery){case`twotone`:this.sideRect(0,1,0,.42,o),this.sideRect(0,1,.44,.47,a),this.text(.7,.3,.1,`APEX RUSH`,a);break;case`twin`:this.topRect(0,1,.08,.18,a),this.sideRect(.08,.92,.22,.28,a),this.roundel(.5,.5,.15,n.number,a,i);break;case`blade`:this.sideRect(0,1,0,.26,o),this.side([[0,.28],[.3,.28],[.8,.58],[1,.62],[1,.7],[.76,.67],[.26,.37],[0,.37]],s),this.top([[.02,.1],[.08,.1],[.3,.62],[.24,.62]],s),this.topRect(0,1,0,.035,a),this.roundel(.48,.48,.16,n.number,`#f2f3f6`,`#17181d`),this.text(.75,.32,.075,`DRIFT LINE`,a);break;case`muscle`:this.topRect(0,1,0,.18,a),this.topRect(0,1,.23,.27,a),this.sideRect(0,1,0,.26,o),this.roundel(.47,.56,.2,n.number,a,i);break;case`pin`:{this.sideRect(0,1,0,.24,o);let e=[],t=[];for(let n=0;n<=50;n++){let r=n/50,i=this.b.ysAt(r);e.push([r,i-.09]),t.unshift([r,i-.11])}this.side([...e,...t],s),this.topRect(n.roof[0]-.02,n.roof[1]+.02,0,3,o),this.text(.82,.32,.07,`PHANTOM`,a);break}case`chevron`:for(let e=0;e<3;e++){let t=.03+e*.065;this.top([[t,0],[t+.03,0],[t+.13,.7],[t+.1,.7]],s)}this.side([[.7,0],[1,0],[1,1.5],[.6,1.5],[.66,.5]],o),this.topRect(.74,1,0,3,o),this.sideRect(.02,.62,.17,.2,s),this.roundel(.35,.42,.13,n.number,`#f2f3f6`,`#17181d`)}this.tex.needsUpdate=!0}dispose(){this.tex.dispose()}},S_=new J({color:1316120,roughness:.92}),C_=new J({color:1579294,roughness:.55,metalness:.25}),w_=new J({color:460811,roughness:.2,metalness:.6}),T_=new J({color:0xc3c7cf,roughness:.22,metalness:.95}),E_=new J({color:8422282,roughness:.38,metalness:.85}),D_=new J({color:2303017,roughness:.5,metalness:.6,side:2}),O_=new ps({color:new K(0xf4f8ff).multiplyScalar(3),toneMapped:!1}),k_=new Zl({color:658968,metalness:.5,roughness:.1,clearcoat:.7,envMapIntensity:.5}),A_=new _c(.16,1.3,10,1,!0).rotateX(Math.PI/2).translate(0,0,.65),j_=new Map,M_=new Map;function N_(e){let t=j_.get(e);return t||j_.set(e,t=h_(Yg[e])),t}function P_(e){let t=M_.get(e);if(!t){let n=Yg[e];t={rim:new J({color:n.rim,roughness:.28,metalness:.9}),caliper:new J({color:n.caliper,roughness:.4,metalness:.3})},M_.set(e,t)}return t}var F_=class{create(e,t){let n=Yg[e],r=N_(e),i=new Aa,a=new Aa;i.add(a);let o=new x_(n,r);o.draw(t);let s={metalness:.45,roughness:.3,clearcoat:1,clearcoatRoughness:.04},c=new Zl({...s,map:o.tex}),l=new Zl({...s,color:t}),u=new ps({color:new K(0xff1830).multiplyScalar(1.6),toneMapped:!1}),d=[c,l,u,o],f={livery:c,paint:l,glass:k_,dark:C_,gloss:w_,head:O_,tail:u,metal:T_};for(let[e,t]of r.geos){let n=new q(t,f[e]);n.castShadow=e===`livery`||e===`glass`||e===`dark`,a.add(n)}let p=P_(e),m=[],h=[],g=[],_=n.wheelR*.7;for(let e of[-1,1])for(let t of[-1,1]){let a=new Aa;a.position.set(t*n.track/2,n.wheelR,e*n.wheelBase/2);let o=new Aa;o.scale.x=t;let s=new q(r.wheel.tire,S_);s.castShadow=!0,o.add(s,new q(r.wheel.rim,p.rim),new q(r.wheel.barrel,D_),new q(r.wheel.disc,E_));let c=new q(r.wheel.caliper,p.caliper),l=.85;c.position.set(t*n.tireW*.1,Math.cos(l)*_*.62,Math.sin(l)*_*.62),c.rotation.x=l,a.add(o,c),i.add(a),m.push(o),e<0?h.push(a):g.push(new W(t*n.track/2,.05,n.wheelBase/2))}let v=[],y=new ps({color:new K(5227519).multiplyScalar(3),transparent:!0,opacity:.9,blending:2,depthWrite:!1,toneMapped:!1});d.push(y);for(let e of r.exhausts){let t=new q(A_,y);t.position.copy(e),t.visible=!1,a.add(t),v.push(t)}let b=[c,l,u];return{root:i,body:a,wheels:m,steer:h,wheelRadius:n.wheelR,paint:c,tail:u,flames:v,rearContacts:g,exhausts:r.exhausts.map(e=>e.clone()),setColor(e){o.draw(e),l.color.setHex(e)},setGhost(e){i.traverse(t=>{let n=t;if(!n.isMesh||v.includes(n))return;n.castShadow=!e,e&&!b.includes(n.material)&&(n.material=n.material.clone(),b.push(n.material),d.push(n.material));let r=n.material;r.transparent=e,r.opacity=e?.38:1,r.depthWrite=!e})},dispose(){for(let e of d)e.dispose()}}}},I_=class{down=new Set;pressed=new Set;constructor(e=window){e.addEventListener(`keydown`,e=>{e.repeat||(this.down.add(e.code),this.pressed.add(e.code),[`Space`,`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`,`Tab`].includes(e.code)&&!L_(e)&&e.preventDefault())}),e.addEventListener(`keyup`,e=>this.down.delete(e.code)),e.addEventListener(`blur`,()=>this.down.clear())}held(...e){return e.some(e=>this.down.has(e))}consume(e){let t=this.pressed.has(e);return this.pressed.delete(e),t}clearPressed(){this.pressed.clear()}};function L_(e){let t=e.target;return!!t&&(t.tagName===`INPUT`||t.tagName===`TEXTAREA`)}var R_=class{kb;input=O();steer=0;autoAccelerate=!1;constructor(e){this.kb=e}update(e){let t=this.kb,n=t.held(`KeyA`,`ArrowLeft`),r=!!t.held(`KeyD`,`ArrowRight`)-+!!n,i=r===0?9:Math.sign(r)!==Math.sign(this.steer)&&this.steer!==0?14:6,a=r-this.steer;this.steer+=Math.sign(a)*Math.min(Math.abs(a),i*e);let o=this.input;o.steer=this.steer;let s=t.held(`KeyS`,`ArrowDown`);return o.throttle=t.held(`KeyW`,`ArrowUp`)||this.autoAccelerate&&!s?1:0,o.brake=+!!s,o.drift=t.held(`Space`),o.nitro=t.held(`ShiftLeft`,`ShiftRight`),o.trick=t.held(`KeyT`),o.reset=t.held(`KeyR`),o}reset(){this.steer=0}},z_=[`chase`,`far`,`hood`],B_=new W,V_=new W,H_=new W,U_=new W,W_={chase:{dist:6.6,height:2.9,lookAhead:6,lookUp:.7},far:{dist:9.6,height:4.2,lookAhead:8,lookUp:.8},hood:{dist:-.5,height:1.3,lookAhead:30,lookUp:1.1}},G_=class{camera;mode=`chase`;up=new W(0,1,0);fwd=new W(0,0,-1);fov=62;roll=0;shake=0;kick=0;wasNitro=!1;rumbleT=0;cine=0;lift=0;distExtra=0;prevSpeed=0;accel=0;initialized=!1;baseFov=62;orbit=!1;orbitAngle=0;constructor(e){this.camera=e}addShake(e){this.shake=Math.min(1.2,this.shake+e)}snap(){this.initialized=!1}update(e,t,n,r){let i=e.state,a=e=>1-Math.exp(-e*t),o=e.frame;H_.set(o.tx,o.ty,o.tz).lerp(e.forward,i.trick?0:.35).normalize(),this.initialized?(this.fwd.lerp(H_,a(8)).normalize(),this.up.lerp(e.up,a(6)).normalize()):(this.fwd.copy(H_),this.up.copy(e.up));let s=i.airborne&&!i.falling&&(i.y>3.5||i.trick!==0);this.cine+=(+!!s-this.cine)*a(s?2.2:3),this.lift+=((i.airborne?Math.min(i.y,4)*.25:0)-this.lift)*a(3);let c=W_[this.mode];if(t>0){let e=(n-this.prevSpeed)/t;this.accel+=(Mi.clamp(e,-40,40)-this.accel)*a(5)}this.prevSpeed=n;let l=this.mode===`hood`?0:Math.max(0,n)*.022+Mi.clamp(this.accel*.09,-1.4,1.3)+(r?1.5:0);if(this.distExtra+=(l-this.distExtra)*a(l>this.distExtra?1.8:3),U_.crossVectors(this.fwd,this.up).normalize(),this.orbit){this.orbitAngle+=t*.35;let n=this.orbitAngle;B_.copy(e.position).addScaledVector(this.fwd,Math.cos(n)*8).addScaledVector(U_,Math.sin(n)*8).addScaledVector(this.up,2.4)}else B_.copy(e.position).addScaledVector(this.fwd,-(c.dist+this.distExtra)*(1-this.cine*.25)).addScaledVector(this.up,c.height+this.cine*1.2-this.lift).addScaledVector(U_,this.cine*4.5);let u=this.camera;if(i.falling?V_.copy(e.position):(u.position.copy(B_),V_.copy(e.position).addScaledVector(this.up,c.lookUp).addScaledVector(this.fwd,this.orbit?0:c.lookAhead)),this.initialized=!0,!this.orbit&&this.mode!==`hood`){this.rumbleT+=t;let e=(Mi.smoothstep(n,40,66)*.035+(r?.04:0))*(1-this.cine);if(e>.001){let t=this.rumbleT;u.position.addScaledVector(this.up,(Math.sin(t*37)+Math.sin(t*53.7)*.6)*e),u.position.addScaledVector(U_,(Math.sin(t*29.3+1.7)+Math.sin(t*61.1)*.5)*e*.7)}}if(this.shake>.001){let e=this.shake*.3;u.position.x+=(Math.random()-.5)*e,u.position.y+=(Math.random()-.5)*e,u.position.z+=(Math.random()-.5)*e,this.shake*=Math.exp(-t*8)}u.up.copy(this.up),u.lookAt(V_);let d=this.mode===`hood`||this.orbit?0:Mi.clamp(-i.latAcc*.003,-.06,.06);this.roll+=(d-this.roll)*a(3),u.rotateZ(this.roll),r&&!this.wasNitro&&(this.kick=1),this.wasNitro=r,this.kick*=Math.exp(-t*2.2);let f=this.baseFov+Math.min(Math.max(n,0),66)*.14+(r?7:0)+this.cine*4;this.fov+=(f-this.fov)*a(3);let p=this.fov+this.kick*6;Math.abs(u.fov-p)>.01&&(u.fov=p,u.updateProjectionMatrix())}},K_={"music/menu-theme.mp3":.603,"music/race-01.mp3":.226,"music/race-02.mp3":.254,"music/race-03.mp3":.178,"music/race-04.mp3":.221,"music/race-05.mp3":.186,"music/race-06.mp3":.412,"music/race-07.mp3":.229,"music/race-08.mp3":.133,"music/race-09.mp3":.145,"music/race-10.mp3":.229,"music/race-11.mp3":.295,"music/race-12.mp3":.202,"music/race-13.mp3":.193,"music/race-14.mp3":.191,"music/race-15.mp3":.437,"sfx/ui/back.mp3":3.162,"sfx/ui/car-select.mp3":3.508,"sfx/ui/move.mp3":4.169,"sfx/ui/purchase.mp3":3.758,"sfx/ui/select.mp3":4.842,"sfx/race/brake.mp3":.457,"sfx/race/coin.mp3":2.884,"sfx/race/crash.mp3":.479,"sfx/race/nitro.mp3":.61,"sfx/race/start.mp3":6.839},q_=[0,13,24,34,44,54,80],J_=`/Apex-Rush/audio/`,Y_=K_,X_=Array.from({length:15},(e,t)=>`music/race-${String(t+1).padStart(2,`0`)}.mp3`),Z_=`music/menu-theme.mp3`,Q_=.55,$_=2.5,e1=6,t1=7,n1=[`ui/move`,`ui/select`,`ui/back`,`ui/purchase`,`ui/car-select`,`race/brake`,`race/coin`,`race/crash`,`race/nitro`,`race/start`],r1=class{ctx=null;master;sfx;raceBus;noise;engines=[];screech=null;whoosh=null;scrapeLoop=null;wind=null;volume=.8;musicVolume=.7;sfxVolume=1;muted=!1;music;buffers=new Map;decks=[];musicMode=`off`;raceMusicLive=!1;queue=[];lastRaceTrack=``;ducked=!1;lastUi=0;pendingRace=0;menuEl=null;loadTotal=0;loadDone=0;loaded;constructor(){if(typeof window>`u`){this.loaded=Promise.resolve();return}let e=new Audio;e.preload=`auto`;let t=new Promise(t=>{e.addEventListener(`canplaythrough`,()=>t(),{once:!0}),e.addEventListener(`error`,()=>t(),{once:!0})});e.src=`${J_}${Z_}`,this.menuEl=e;let n=[...this.loadSamples(),t];this.loadTotal=n.length;for(let e of n)e.then(()=>this.loadDone++);this.loaded=Promise.all(n).then(()=>void 0)}get loadProgress(){return this.loadTotal?this.loadDone/this.loadTotal:1}brakeVoice=null;unlock(){if(!this.ctx){let e=window.AudioContext||window.webkitAudioContext;if(!e)return;this.ctx=new e,this.master=this.ctx.createGain();let t=this.ctx.createDynamicsCompressor();t.threshold.value=-14,t.ratio.value=4,this.master.connect(t).connect(this.ctx.destination),this.sfx=this.ctx.createGain(),this.sfx.connect(this.master),this.raceBus=this.ctx.createGain(),this.raceBus.connect(this.sfx),this.music=this.ctx.createGain(),this.music.connect(this.master);let n=this.ctx.sampleRate*2;this.noise=this.ctx.createBuffer(1,n,this.ctx.sampleRate);let r=this.noise.getChannelData(0);for(let e=0;e<n;e++)r[e]=Math.random()*2-1;this.applyVolume();let i=this.musicMode;this.musicMode=`off`,i===`menu`?this.playMenuMusic():i===`race`&&this.prepareRaceMusic(),this.pendingRace&&this.startRace(this.pendingRace)}this.ctx.state===`suspended`&&this.ctx.resume()}loadSamples(){let e=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!e)return[];let t=new e(2,1,48e3);return n1.map(async e=>{try{let n=await fetch(`${J_}sfx/${e}.mp3`);if(!n.ok)return;this.buffers.set(e,await t.decodeAudioData(await n.arrayBuffer()))}catch{}})}play(e,t=1,n=1){let r=this.buffers.get(e);if(!this.ctx||!r)return null;let i=this.ctx.createBufferSource();i.buffer=r,i.playbackRate.value=n;let a=this.ctx.createGain();return a.gain.value=t*(Y_[`sfx/${e}.mp3`]??1),i.connect(a).connect(this.sfx),i.start(),e.startsWith(`ui/`)&&(this.lastUi=performance.now()),{src:i,gain:a}}playMenuMusic(){if(this.musicMode===`menu`||(this.musicMode=`menu`,this.raceMusicLive=!1,!this.ctx))return;this.fadeOutAll(1.5);let e=this.deck(Z_,!0);e&&this.fadeIn(e,1.5)}prepareRaceMusic(){this.musicMode=`race`,this.raceMusicLive=!1,this.ctx&&this.fadeOutAll(1.2)}fadeInRaceMusic(){this.musicMode===`race`&&!this.raceMusicLive&&this.ctx&&(this.raceMusicLive=!0,this.nextRaceTrack(t1,1.5))}devNextTrack(){if(this.musicMode===`race`&&this.raceMusicLive&&this.ctx){for(let e of this.decks)e.handedOver||(e.handedOver=!0,this.fadeOut(e,2));this.nextRaceTrack(2)}}devPlay(e){this.unlock(),this.play(e,.8)}duckMusic(e){this.ducked=e,this.applyVolume()}stopMusic(){this.musicMode=`off`,this.raceMusicLive=!1,this.fadeOutAll(1)}takeRaceTrack(){if(!this.queue.length){this.queue=[...X_];for(let e=this.queue.length-1;e>0;e--){let t=Math.floor(Math.random()*(e+1));[this.queue[e],this.queue[t]]=[this.queue[t],this.queue[e]]}this.queue[0]===this.lastRaceTrack&&this.queue.push(this.queue.shift())}return this.lastRaceTrack=this.queue.shift(),this.lastRaceTrack}nextRaceTrack(e,t=0){let n=this.deck(this.takeRaceTrack(),!1);n&&(this.fadeIn(n,e,t),n.el.addEventListener(`timeupdate`,()=>{!n.handedOver&&this.musicMode===`race`&&isFinite(n.el.duration)&&n.el.duration-n.el.currentTime<=e1&&(n.handedOver=!0,this.nextRaceTrack(e1),this.fadeOut(n,e1))}),n.el.addEventListener(`ended`,()=>{!n.handedOver&&this.musicMode===`race`&&(n.handedOver=!0,this.nextRaceTrack(2)),this.dropDeck(n)}))}deck(e,t){let n=this.ctx;if(!n)return null;let r;e===Z_&&this.menuEl?(r=this.menuEl,this.menuEl=null):r=new Audio(`${J_}${e}`),r.loop=t,r.preload=`auto`;let i=n.createMediaElementSource(r),a=n.createGain();a.gain.value=0;let o=n.createGain();o.gain.value=(Y_[e]??1)*(e===Z_?1:$_),i.connect(o).connect(a).connect(this.music);let s={file:e,el:r,src:i,fade:a,handedOver:!1};return this.decks.push(s),r.play().catch(()=>this.dropDeck(s)),s}fadeIn(e,t,n=0){let r=this.ctx.currentTime+n;e.fade.gain.cancelScheduledValues(0),e.fade.gain.setValueAtTime(0,this.ctx.currentTime),e.fade.gain.setValueAtTime(1e-4,r),e.fade.gain.setTargetAtTime(1,r,t/3.5)}fadeOut(e,t){let n=this.ctx.currentTime;e.fade.gain.cancelScheduledValues(0),e.fade.gain.setValueAtTime(e.fade.gain.value,n),e.fade.gain.linearRampToValueAtTime(0,n+t),window.setTimeout(()=>this.dropDeck(e),t*1e3+100)}fadeOutAll(e){for(let t of[...this.decks])t.handedOver=!0,this.fadeOut(t,e)}dropDeck(e){let t=this.decks.indexOf(e);t<0||(this.decks.splice(t,1),e.el.pause(),e.src.disconnect(),e.fade.disconnect(),e.el.removeAttribute(`src`),e.el.load())}get ready(){return!!this.ctx&&this.ctx.state===`running`}setVolume(e,t,n=this.musicVolume,r=this.sfxVolume){this.volume=e,this.muted=t,this.musicVolume=n,this.sfxVolume=r,this.applyVolume()}applyVolume(){if(!this.ctx)return;let e=this.ctx.currentTime;this.master.gain.setTargetAtTime(this.muted?0:this.volume*.9,e,.05),this.music.gain.setTargetAtTime(this.musicVolume*Q_*(this.ducked?.35:1),e,.15),this.sfx.gain.setTargetAtTime(this.sfxVolume,e,.05)}noiseLoop(e,t,n){let r=this.ctx,i=r.createBufferSource();i.buffer=this.noise,i.loop=!0;let a=r.createBiquadFilter();a.type=e,a.frequency.value=t,a.Q.value=n;let o=r.createGain();return o.gain.value=0,i.connect(a).connect(o).connect(this.raceBus),i.start(),{src:i,gain:o,filter:a}}startRace(e){if(this.pendingRace=e,!this.ctx)return;this.stopRace();let t=this.ctx;this.raceBus.gain.cancelScheduledValues(0),this.raceBus.gain.setValueAtTime(1,t.currentTime);for(let n=0;n<e;n++){let e=t.createOscillator();e.type=`sawtooth`;let n=t.createOscillator();n.type=`square`;let r=t.createBiquadFilter();r.type=`lowpass`,r.Q.value=3;let i=t.createGain();i.gain.value=0;let a=t.createStereoPanner(),o=t.createGain();o.gain.value=.5,e.connect(r),n.connect(o).connect(r),r.connect(i).connect(a).connect(this.raceBus),e.start(),n.start(),this.engines.push({osc1:e,osc2:n,filter:r,gain:i,pan:a,rpm:0})}this.screech=this.noiseLoop(`bandpass`,1900,7),this.whoosh=this.noiseLoop(`lowpass`,900,1),this.wind=this.noiseLoop(`lowpass`,400,.7),this.scrapeLoop=this.noiseLoop(`bandpass`,1100,1.6)}scrape(e){if(!this.ctx||!this.scrapeLoop)return;let t=this.ctx.currentTime,n=e>0?Math.min(1,.3+e/60):0;this.scrapeLoop.gain.gain.setTargetAtTime(n*.2,t,n>0?.03:.08),this.scrapeLoop.filter.frequency.setTargetAtTime(700+n*900,t,.1)}pauseRace(e){this.ctx&&(this.raceBus.gain.setTargetAtTime(+!e,this.ctx.currentTime,.06),e&&this.brake(!1))}stopRace(){if(this.pendingRace=0,!this.ctx)return;let e=this.ctx.currentTime;for(let t of this.engines)t.gain.gain.setTargetAtTime(0,e,.05),t.osc1.stop(e+.3),t.osc2.stop(e+.3);this.engines=[];for(let t of[this.screech,this.whoosh,this.wind,this.scrapeLoop])t?.gain.gain.setTargetAtTime(0,e,.05),t?.src.stop(e+.3);this.screech=this.whoosh=this.wind=this.scrapeLoop=null}engine(e,t,n,r,i,a,o){let s=this.engines[e];if(!s||!this.ctx)return;let c=Math.max(0,t),l=1;for(;l<q_.length-1&&c>q_[l];)l++;let u=q_[l-1],d=q_[l],f=.25+(c-u)/(d-u)*.75;o&&(f=Math.min(1.1,f+.25*n)),s.rpm+=(f-s.rpm)*.2;let p=55+s.rpm*95+l*6+(r?18:0),m=this.ctx.currentTime;s.osc1.frequency.setTargetAtTime(p,m,.03),s.osc2.frequency.setTargetAtTime(p*.5,m,.03),s.filter.frequency.setTargetAtTime(500+s.rpm*1500+n*700+(r?900:0),m,.05);let h=1/(1+(i/25)**2),g=i<1?.09+n*.06:.13;s.gain.gain.setTargetAtTime(g*h,m,.05),s.pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,a)),m,.05)}passBy(e,t,n,r){if(!this.ctx)return;let i=this.ctx,a=Math.min(1,Math.max(0,(n-22)/40)),o=a*(.05+e*.05)*(.35+r*.65);if(o<.004)return;let s=i.currentTime,c=.16+e*.14+(1-a)*.08,l=i.createBufferSource();l.buffer=this.noise;let u=i.createBiquadFilter();u.type=`bandpass`,u.Q.value=1.4-e*.35;let d=(e>=2?900:1700+a*1300)*(.9+Math.random()*.2);u.frequency.setValueAtTime(d,s),u.frequency.exponentialRampToValueAtTime(d*.45,s+c);let f=i.createGain();f.gain.setValueAtTime(1e-4,s),f.gain.exponentialRampToValueAtTime(o,s+c*.3),f.gain.exponentialRampToValueAtTime(1e-4,s+c);let p=i.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,t)),l.connect(u).connect(f).connect(p).connect(this.raceBus),l.start(s,Math.random()*1.5),l.stop(s+c+.02)}loops(e,t,n,r=0,i=0){if(!this.ctx||!this.screech||!this.whoosh||!this.wind)return;let a=this.ctx.currentTime;this.screech.gain.gain.setTargetAtTime(e*.16,a,.04),this.screech.filter.frequency.setTargetAtTime(1800+Math.sin(a*7)*140+Math.sin(a*2.3)*90,a,.06),this.whoosh.gain.gain.setTargetAtTime(t?.22:0,a,.08),this.whoosh.filter.frequency.setTargetAtTime(t?2600:800,a,.25);let o=Math.max(0,n-15)/50;this.wind.gain.gain.setTargetAtTime(Math.min(.12,o*.12)*(1+i*1.4)+r*.1,a,.1),this.wind.filter.frequency.setTargetAtTime((300+o*900)*(1-i*.4)+r*1400,a,.1)}tone(e,t,n,r,i,a=0){if(!this.ctx)return;let o=this.ctx,s=o.currentTime+a,c=o.createOscillator();c.type=e,c.frequency.setValueAtTime(t,s),n!==t&&c.frequency.exponentialRampToValueAtTime(Math.max(1,n),s+r);let l=o.createGain();l.gain.setValueAtTime(1e-4,s),l.gain.exponentialRampToValueAtTime(i,s+.008),l.gain.exponentialRampToValueAtTime(1e-4,s+r),c.connect(l).connect(this.sfx),c.start(s),c.stop(s+r+.02)}burst(e,t,n,r,i=1,a=0){if(!this.ctx)return;let o=this.ctx,s=o.currentTime+a,c=o.createBufferSource();c.buffer=this.noise;let l=o.createBiquadFilter();l.type=e,l.frequency.value=t,l.Q.value=i;let u=o.createGain();u.gain.setValueAtTime(r,s),u.gain.exponentialRampToValueAtTime(1e-4,s+n),c.connect(l).connect(u).connect(this.sfx),c.start(s,Math.random()),c.stop(s+n+.02)}coin(){this.play(`race/coin`,.55,.96+Math.random()*.08)||(this.tone(`sine`,1318,1318,.09,.16),this.tone(`sine`,1975,1975,.16,.12,.05))}beep(e){this.tone(`square`,e?880:440,e?880:440,e?.5:.22,.12)}thud(e){this.tone(`sine`,120,38,.3,Math.min(.5,.18+e*.02)),this.burst(`lowpass`,500,.18,.25)}wall(e){e>4&&this.play(`race/crash`,Math.min(1,.25+e*.05),.92+Math.random()*.16)||(this.burst(`bandpass`,1100,.16,Math.min(.45,.1+e*.03),2),this.tone(`triangle`,180,90,.12,.12))}hazard(){this.play(`race/crash`,.8)||(this.burst(`lowpass`,900,.3,.5),this.tone(`square`,160,60,.2,.15))}boost(){this.tone(`sawtooth`,220,880,.35,.08),this.burst(`highpass`,2e3,.4,.12)}nitroStart(){this.play(`race/nitro`,.75)||this.burst(`bandpass`,700,.35,.25,.8)}trick(){[660,880,1100,1320].forEach((e,t)=>this.tone(`triangle`,e,e,.12,.1,t*.06))}slingshot(){this.burst(`bandpass`,1600,.45,.22,.7),this.tone(`sawtooth`,160,620,.4,.06)}pickup(e,t=0){if(e===`bottle`){this.tone(`triangle`,660,1320,.12,.1),this.burst(`highpass`,3e3,.12,.05);return}let n=523*(1+t*.5);this.tone(`square`,n,n,.08,.06),this.tone(`square`,n*1.25,n*1.25,.08,.06,.07),this.tone(`triangle`,n*1.5,n*2,.22,.09,.14)}nitroBonus(e){let t=e?990:784;this.tone(`triangle`,t,t*1.5,.16,.11),this.tone(`sine`,t*1.5,t*2,.22,.08,.07)}driftBoost(){this.tone(`sawtooth`,300,700,.25,.07)}launch(e){e&&this.tone(`sawtooth`,300,1200,.4,.09)}lap(){this.tone(`triangle`,880,880,.12,.12),this.tone(`triangle`,1175,1175,.2,.12,.1)}finish(e){(e===1?[523,659,784,1047]:e===2?[523,659,784]:[440,523,659]).forEach((e,t)=>this.tone(`triangle`,e,e,.35,.14,t*.12))}star(e){this.tone(`sine`,988+e*200,988+e*200,.3,.13)}fall(){this.play(`race/crash`,.6,.8),this.tone(`sine`,600,80,.9,.12)}click(){this.play(`ui/select`,.8)||this.tone(`square`,1400,900,.04,.05)}hover(){performance.now()-this.lastUi<80||this.play(`ui/move`,.55)||this.tone(`sine`,2200,2200,.025,.025)}back(){this.play(`ui/back`,.7)||this.tone(`square`,900,600,.05,.05)}carSelect(){this.play(`ui/car-select`,.8)||this.tone(`sine`,2200,2200,.025,.025)}raceStart(){this.play(`race/start`,.9)||this.click()}brake(e,t=0){if(!this.ctx)return;let n=this.ctx.currentTime;if(e&&!this.brakeVoice){let e=this.play(`race/brake`,Math.min(1,.3+(t-18)/40));if(!e)return;let n=e.src;this.brakeVoice=e,n.onended=()=>{this.brakeVoice?.src===n&&(this.brakeVoice=null)}}else!e&&this.brakeVoice&&(this.brakeVoice.gain.gain.setTargetAtTime(0,n,.08),this.brakeVoice.src.stop(n+.4),this.brakeVoice=null)}purchase(){this.play(`ui/purchase`,.9)||[784,988,1318].forEach((e,t)=>this.tone(`triangle`,e,e,.2,.12,t*.07))}error(){this.tone(`square`,220,150,.18,.08)}},i1={skyline:{asphalt:3816512,paint:0xe8e6df,edgePaint:0xe8e6df,concrete:0xb9b6ae,steel:9278363,led:0x9fdcff,rumbleA:0xb8302a,rumbleB:0xe6e3dc,hazard:`cone`,scenery:`peaks`,roadRough:.86},neon:{asphalt:2500395,paint:0xdedcd4,edgePaint:0xf0c44a,concrete:7698042,steel:6186092,led:3789567,rumbleA:1974308,rumbleB:0xd9d6cc,hazard:`block`,scenery:`city`,roadRough:.42},sunset:{asphalt:4209207,paint:0xece2cf,edgePaint:0xf2c35a,concrete:0xc4ad95,steel:9076854,led:0xffb05a,rumbleA:0xb33a26,rumbleB:0xeee3d0,hazard:`barrel`,scenery:`mesas`,roadRough:.9},downtown:{asphalt:3816254,paint:0xe6e4dc,edgePaint:0xe6e4dc,concrete:0xb4afa6,steel:2303787,led:0xffcf8a,rumbleA:0xb8302a,rumbleB:0xe6e3dc,hazard:`cone`,scenery:`street`,roadRough:.8}},a1={day:{sky:{elevation:34,azimuth:150,turbidity:3.2,rayleigh:1.25,mie:.004,g:.82,clouds:.32,exposure:.5,sunDisc:1},top:4026293,horizon:0xc9d8e6,fog:0xc3d3e2,fogDensity:28e-5,sun:0xfff1dc,sunIntensity:2.6,hemiSky:0xb5cde6,hemiGround:9076594,hemiIntensity:.6,cloudLit:0xe6eaef,cloudShade:9346480,stars:!1,lampsOn:!1,ledBoost:.6,envIntensity:.45,grade:{saturation:.86,contrast:.28,shadowTint:[-.012,.004,.018],highTint:[.03,.016,-.012],grain:.028}},dusk:{sky:{elevation:3.2,azimuth:250,turbidity:7.5,rayleigh:2.6,mie:.0028,g:.8,clouds:.25,exposure:.4,sunDisc:.1},top:3817326,horizon:0xf0a070,fog:0xc99079,fogDensity:45e-5,sun:0xffa865,sunIntensity:1.35,hemiSky:9146303,hemiGround:7031356,hemiIntensity:.7,cloudLit:0xffc49a,cloudShade:6969976,stars:!1,lampsOn:!0,ledBoost:1.2,envIntensity:.5,grade:{saturation:.9,contrast:.32,shadowTint:[-.02,0,.03],highTint:[.045,.02,-.02],grain:.032}},night:{sky:null,top:197900,horizon:1909816,fog:1448746,fogDensity:6e-4,sun:0x9fb4ff,sunIntensity:.8,hemiSky:3819366,hemiGround:1709330,hemiIntensity:1.2,cloudLit:3818072,cloudShade:1119261,stars:!0,lampsOn:!0,ledBoost:2,envIntensity:.5,grade:{saturation:.9,contrast:.3,shadowTint:[-.01,.006,.026],highTint:[.04,.022,-.01],grain:.038}}};function o1(e){let t=(e.sky?.elevation??40)*Math.PI/180,n=(e.sky?.azimuth??210)*Math.PI/180;return[Math.cos(t)*Math.sin(n),Math.sin(t),Math.cos(t)*Math.cos(n)]}var s1=class e extends q{constructor(){let t=e.SkyShader,n=new Yl({name:t.name,uniforms:Kl.clone(t.uniforms),vertexShader:t.vertexShader,fragmentShader:t.fragmentShader,side:1,depthWrite:!1});super(new mc(1,1,1),n),this.isSky=!0}};s1.SkyShader={name:`SkyShader`,uniforms:{turbidity:{value:2},rayleigh:{value:1},mieCoefficient:{value:.005},mieDirectionalG:{value:.8},sunPosition:{value:new W},cloudScale:{value:2e-4},cloudSpeed:{value:2e-5},cloudCoverage:{value:.4},cloudDensity:{value:.4},cloudElevation:{value:.5},showSunDisc:{value:1},time:{value:0}},vertexShader:`
		uniform vec3 sunPosition;
		uniform float rayleigh;
		uniform float turbidity;
		uniform float mieCoefficient;

		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying float vSunfade;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		// constants for atmospheric scattering
		const float e = 2.71828182845904523536028747135266249775724709369995957;
		const float pi = 3.141592653589793238462643383279502884197169;

		// wavelength of used primaries, according to preetham
		const vec3 lambda = vec3( 680E-9, 550E-9, 450E-9 );
		// this pre-calculation replaces older TotalRayleigh(vec3 lambda) function:
		// (8.0 * pow(pi, 3.0) * pow(pow(n, 2.0) - 1.0, 2.0) * (6.0 + 3.0 * pn)) / (3.0 * N * pow(lambda, vec3(4.0)) * (6.0 - 7.0 * pn))
		const vec3 totalRayleigh = vec3( 5.804542996261093E-6, 1.3562911419845635E-5, 3.0265902468824876E-5 );

		// mie stuff
		// K coefficient for the primaries
		const float v = 4.0;
		const vec3 K = vec3( 0.686, 0.678, 0.666 );
		// MieConst = pi * pow( ( 2.0 * pi ) / lambda, vec3( v - 2.0 ) ) * K
		const vec3 MieConst = vec3( 1.8399918514433978E14, 2.7798023919660528E14, 4.0790479543861094E14 );

		// earth shadow hack
		// cutoffAngle = pi / 1.95;
		const float cutoffAngle = 1.6110731556870734;
		const float steepness = 1.5;
		const float EE = 1000.0;

		float sunIntensity( float zenithAngleCos ) {
			zenithAngleCos = clamp( zenithAngleCos, -1.0, 1.0 );
			return EE * max( 0.0, 1.0 - pow( e, -( ( cutoffAngle - acos( zenithAngleCos ) ) / steepness ) ) );
		}

		vec3 totalMie( float T ) {
			float c = ( 0.2 * T ) * 10E-18;
			return 0.434 * c * MieConst;
		}

		void main() {

			vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
			vWorldPosition = worldPosition.xyz;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			gl_Position.z = gl_Position.w; // set z to camera.far

			vSunDirection = normalize( sunPosition );

			vSunE = sunIntensity( vSunDirection.y );

			vSunfade = 1.0 - clamp( 1.0 - exp( ( sunPosition.y / 450000.0 ) ), 0.0, 1.0 );

			float rayleighCoefficient = rayleigh - ( 1.0 * ( 1.0 - vSunfade ) );

			// extinction (absorption + out scattering)
			// rayleigh coefficients
			vBetaR = totalRayleigh * rayleighCoefficient;

			// mie coefficients
			vBetaM = totalMie( turbidity ) * mieCoefficient;

		}`,fragmentShader:`
		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		uniform float mieDirectionalG;
		uniform float cloudScale;
		uniform float cloudSpeed;
		uniform float cloudCoverage;
		uniform float cloudDensity;
		uniform float cloudElevation;
		uniform float showSunDisc;
		uniform float time;

		// gradient at a lattice corner; sinless hash so every GPU produces the same clouds
		vec2 gradient( vec2 i ) {
			vec3 p = fract( i.xyx * vec3( 0.1031, 0.1030, 0.0973 ) );
			p += dot( p, p.yzx + 33.33 );
			return fract( ( p.xx + p.yz ) * p.zy ) * 2.0 - 1.0;
		}

		// 2D gradient noise: isotropic lobes like Perlin at value-noise cost
		float noise( vec2 p ) {
			vec2 i = floor( p );
			vec2 f = fract( p );
			vec2 u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); // quintic fade
			float a = dot( gradient( i ), f );
			float b = dot( gradient( i + vec2( 1.0, 0.0 ) ), f - vec2( 1.0, 0.0 ) );
			float c = dot( gradient( i + vec2( 0.0, 1.0 ) ), f - vec2( 0.0, 1.0 ) );
			float d = dot( gradient( i + vec2( 1.0, 1.0 ) ), f - vec2( 1.0, 1.0 ) );
			return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y ) * 1.6; // ~[-1,1]
		}

		// fbm; per-octave drift makes clouds billow instead of scrolling as a rigid stamp
		float fbm( vec2 p, float drift ) {
			float result = 0.0;
			float amplitude = 1.0;
			for ( int i = 0; i < 4; i ++ ) {
				result += amplitude * noise( p );
				amplitude *= 0.5;
				p = p * 2.0 + drift;
			}
			return result;
		}

		// constants for atmospheric scattering
		const float pi = 3.141592653589793238462643383279502884197169;

		const float n = 1.0003; // refractive index of air
		const float N = 2.545E25; // number of molecules per unit volume for air at 288.15K and 1013mb (sea level -45 celsius)

		// optical length at zenith for molecules
		const float rayleighZenithLength = 8.4E3;
		const float mieZenithLength = 1.25E3;
		// 66 arc seconds -> degrees, and the cosine of that
		const float sunAngularDiameterCos = 0.999956676946448443553574619906976478926848692873900859324;

		// 3.0 / ( 16.0 * pi )
		const float THREE_OVER_SIXTEENPI = 0.05968310365946075;
		// 1.0 / ( 4.0 * pi )
		const float ONE_OVER_FOURPI = 0.07957747154594767;

		float rayleighPhase( float cosTheta ) {
			return THREE_OVER_SIXTEENPI * ( 1.0 + pow( cosTheta, 2.0 ) );
		}

		float hgPhase( float cosTheta, float g ) {
			float g2 = pow( g, 2.0 );
			float inverse = 1.0 / pow( 1.0 - 2.0 * g * cosTheta + g2, 1.5 );
			return ONE_OVER_FOURPI * ( ( 1.0 - g2 ) * inverse );
		}

		void main() {

			vec3 direction = normalize( vWorldPosition - cameraPosition );

			// optical length
			// cutoff angle at 90 to avoid singularity in next formula.
			float zenithAngle = acos( max( 0.0, direction.y ) );
			float inverse = 1.0 / ( cos( zenithAngle ) + 0.15 * pow( 93.885 - ( ( zenithAngle * 180.0 ) / pi ), -1.253 ) );
			float sR = rayleighZenithLength * inverse;
			float sM = mieZenithLength * inverse;

			// combined extinction factor
			vec3 Fex = exp( -( vBetaR * sR + vBetaM * sM ) );

			// in scattering
			float cosTheta = dot( direction, vSunDirection );

			float rPhase = rayleighPhase( cosTheta * 0.5 + 0.5 );
			vec3 betaRTheta = vBetaR * rPhase;

			float mPhase = hgPhase( cosTheta, mieDirectionalG );
			vec3 betaMTheta = vBetaM * mPhase;

			vec3 Lin = pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * ( 1.0 - Fex ), vec3( 1.5 ) );
			Lin *= mix( vec3( 1.0 ), pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * Fex, vec3( 1.0 / 2.0 ) ), clamp( pow( 1.0 - vSunDirection.y, 5.0 ), 0.0, 1.0 ) );

			// nightsky
			float theta = acos( direction.y ); // elevation --> y-axis, [-pi/2, pi/2]
			float phi = atan( direction.z, direction.x ); // azimuth --> x-axis [-pi/2, pi/2]
			vec2 uv = vec2( phi, theta ) / vec2( 2.0 * pi, pi ) + vec2( 0.5, 0.0 );
			vec3 L0 = vec3( 0.1 ) * Fex;

			// composition + solar disc
			float sundisc = clamp( ( cosTheta - sunAngularDiameterCos ) * 50000.0, 0.0, 1.0 ) * showSunDisc;
			vec3 sundiscColor = ( 760.0 * sundisc ) * min( vSunE * Fex, 80.0 );

			vec3 texColor = ( Lin + L0 ) * 0.04 + sundiscColor + vec3( 0.0, 0.0003, 0.00075 );

			// Clouds
			if ( direction.y > 0.0 && cloudCoverage > 0.0 ) {

				// Project to cloud plane (higher elevation = clouds appear lower/closer)
				float elevation = mix( 1.0, 0.1, cloudElevation );
				vec2 cloudUV = direction.xz / ( direction.y * elevation );
				cloudUV *= cloudScale;
				cloudUV += time * cloudSpeed;

				// Cloud density field
				float evolve = time * cloudSpeed * 300.0;
				float cloudNoise = clamp( fbm( cloudUV * 1000.0, evolve ) * 0.7 + 0.5, 0.0, 1.0 );

				// Large-scale coverage variation: clear gaps next to dense banks
				float region = noise( cloudUV * 300.0 ) * 0.37 + 0.5;
				float cov = clamp( cloudCoverage + ( region - 0.5 ) * 0.6, 0.0, 1.0 );

				// Carve clouds where noise rises above the coverage level
				float threshold = 1.0 - cov;
				float cloudMask = smoothstep( threshold, threshold + 0.3, cloudNoise );

				// Fade clouds near horizon (adjusted by elevation)
				float horizonFade = smoothstep( 0.0, 0.03 + 0.06 * cloudElevation, direction.y );
				cloudMask *= horizonFade;

				// Cloud lighting from the sky's own radiance
				float dayFactor = smoothstep( -0.08, 0.3, vSunDirection.y );
				vec3 sunColor = vSunE * Fex * 0.22 * 0.04; // 0.22 ~ albedo/pi, 0.04 = exposure; the aerial composite adds the eye-leg extinction
				vec3 skyAmbient = Lin * 0.04 + vec3( 0.0, 0.0003, 0.00075 );

				// Beer-powder self-shadow from the sampled density
				float depth = max( 0.0, cloudNoise - threshold );
				float beer = exp( depth * -4.0 );
				float powder = 1.0 - beer * beer; // beer*beer == exp(-8*depth)
				float shade = mix( 0.45, 1.0, clamp( beer * powder * 2.6, 0.0, 1.0 ) ); // 2.6 = 1/0.385, normalizes beer*powder peak to 1

				// Henyey-Greenstein forward lobe ( g = 0.7 ): silver lining on rims toward the sun
				float silver = clamp( 0.51 / pow( 1.49 - cosTheta * 1.4, 1.5 ), 0.0, 3.0 ); // 0.51=1-g^2, 1.49=1+g^2, 1.4=2g
				float edge = cloudMask * ( 1.0 - cloudMask ) * 4.0;

				vec3 cloudColor = skyAmbient + sunColor * shade;
				cloudColor += sunColor * silver * edge * 0.6;
				cloudColor *= max( dayFactor, 0.03 );

				// Cloud opacity via Beer's law: density sets how solid the clouds get
				float alpha = ( 1.0 - exp( depth * cloudDensity * -12.0 ) ) * horizonFade;

				// Occlude the sun disc/glow behind opaque cloud
				texColor -= L0 * 0.04 * alpha;

				// Composite through the atmosphere so distant clouds dissolve into haze
				vec3 cloudAerial = mix( texColor, cloudColor, Fex );
				texColor = mix( texColor, cloudAerial, alpha );

			}

			gl_FragColor = vec4( texColor, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};function c1(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,[n,n.getContext(`2d`,{willReadFrequently:!0})]}var l1=e=>`#`+e.toString(16).padStart(6,`0`);function u1(e,t=!0,n=!0){let r=new uc(e);return t&&(r.colorSpace=zr),n&&(r.wrapS=r.wrapT=_n),r.anisotropy=8,r.generateMipmaps=!0,r.minFilter=Tn,r}function d1(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function f1(e,t,n,r){let i=Math.max(1,Math.round(e/n)),a=Math.max(1,Math.round(t/n)),o=new Float32Array(i*a);for(let e=0;e<o.length;e++)o[e]=r();return(n,r)=>{let s=n/e*i,c=r/t*a,l=Math.floor(s),u=Math.floor(c),d=s-l,f=c-u,p=d*d*(3-2*d),m=f*f*(3-2*f),h=(e,t)=>o[(t%a+a)%a*i+(e%i+i)%i],g=h(l,u)+(h(l+1,u)-h(l,u))*p;return g+(h(l,u+1)+(h(l+1,u+1)-h(l,u+1))*p-g)*m}}function p1(e,t,n,r,i,a=[96,24,6]){let o=d1(i),s=a.map(e=>f1(t,n,e,o)),c=e.getImageData(0,0,t,n),l=c.data;for(let e=0;e<n;e++)for(let n=0;n<t;n++){let i=0,a=.5;for(let t of s)i+=(t(n,e)-.5)*a,a*=.7;i+=(o()-.5)*.35;let c=1+i*r*2,u=(e*t+n)*4;l[u]=Math.min(255,l[u]*c),l[u+1]=Math.min(255,l[u+1]*c),l[u+2]=Math.min(255,l[u+2]*c)}e.putImageData(c,0,0)}function m1(e,t,n,r){let i=1024,[a,o]=c1(512,i),[s,c]=c1(512,i),l=d1(1234);o.fillStyle=l1(e),o.fillRect(0,0,512,i),c.fillStyle=`#fff`,c.fillRect(0,0,512,i);let u=f1(512,i,256,l);for(let e=0;e<i;e+=8)for(let t=0;t<512;t+=8){let n=u(t,e)-.5;o.fillStyle=n>0?`rgba(255,255,255,${n*.06})`:`rgba(0,0,0,${-n*.12})`,o.fillRect(t,e,8,8)}for(let e of[1/6,.5,5/6])for(let t of[-.055,.055]){let n=(e+t)*512,r=o.createLinearGradient(n-26,0,n+26,0);r.addColorStop(0,`rgba(0,0,0,0)`),r.addColorStop(.5,`rgba(0,0,0,0.16)`),r.addColorStop(1,`rgba(0,0,0,0)`),o.fillStyle=r,o.fillRect(n-26,0,52,i);let a=c.createLinearGradient(n-26,0,n+26,0);a.addColorStop(0,`rgba(0,0,0,0)`),a.addColorStop(.5,`rgba(0,0,0,0.18)`),a.addColorStop(1,`rgba(0,0,0,0)`),c.fillStyle=a,c.fillRect(n-26,0,52,i)}for(let e=0;e<5;e++){let e=l()*512,t=l()*i;o.fillStyle=`rgba(0,0,0,${.08+l()*.1})`,o.fillRect(e,t,40+l()*120,30+l()*160)}o.lineCap=`round`;for(let e=0;e<26;e++){let e=l()*512,t=l()*i;o.strokeStyle=`rgba(10,10,10,${.25+l()*.35})`,o.lineWidth=.8+l()*1.6,o.beginPath(),o.moveTo(e,t);let n=4+Math.floor(l()*8);for(let r=0;r<n;r++)e+=(l()-.5)*34,t+=(l()-.3)*30,o.lineTo(e,t);o.stroke()}for(let e=0;e<60;e++){let e=[1/6,.5,5/6][Math.floor(l()*3)];o.fillStyle=`rgba(0,0,0,${.08+l()*.12})`,o.beginPath(),o.ellipse(e*512+(l()-.5)*30,l()*i,3+l()*9,6+l()*16,0,0,Math.PI*2),o.fill()}p1(o,512,i,.22,77);let d=(e,t,n,r,i)=>{o.fillStyle=i,o.fillRect(e,t,n,r),c.fillStyle=`rgba(0,0,0,0.25)`,c.fillRect(e,t,n,r);for(let i=0;i<n*r/30;i++)o.fillStyle=`rgba(40,40,40,${.2+l()*.5})`,o.fillRect(e+l()*n,t+l()*r,1+l()*2,1+l()*3)};d(9.216,0,10,i,l1(n)),d(492.784,0,10,i,l1(t));for(let e of[1/3,2/3])for(let n of[0,i/2])d(e*512-5,n+40,10,256,l1(t));if(r)for(let e=0;e<18;e++){let e=l()*512,t=l()*i,n=30+l()*90,r=c.createRadialGradient(e,t,0,e,t,n);r.addColorStop(0,`rgba(0,0,0,0.55)`),r.addColorStop(1,`rgba(0,0,0,0)`),c.fillStyle=r,c.fillRect(e-n,t-n,n*2,n*2)}return p1(c,512,i,.12,99,[64,8]),{map:u1(a),rough:u1(s,!1)}}function h1(e,t){let[n,r]=c1(64,256);r.fillStyle=l1(e),r.fillRect(0,0,64,256),r.fillStyle=l1(t),r.fillRect(0,0,64,64),r.fillRect(0,128,64,64);let i=r.createLinearGradient(0,0,64,0);return i.addColorStop(0,`rgba(20,18,16,0.35)`),i.addColorStop(.5,`rgba(20,18,16,0.05)`),i.addColorStop(1,`rgba(20,18,16,0.25)`),r.fillStyle=i,r.fillRect(0,0,64,256),p1(r,64,256,.25,5,[32,8]),u1(n)}function g1(e,t=3){let[n,r]=c1(128,512),i=d1(t);r.fillStyle=l1(e),r.fillRect(0,0,128,512);for(let e=0;e<40;e++){let e=i()*512,t=r.createLinearGradient(0,0,128,0),n=.05+i()*.12;t.addColorStop(0,`rgba(30,28,25,${n})`),t.addColorStop(.6+i()*.3,`rgba(30,28,25,0)`),r.fillStyle=t,r.fillRect(0,e,128,2+i()*8)}for(let e=0;e<4;e++)r.fillStyle=`rgba(0,0,0,0.35)`,r.fillRect(0,e*128,128,2),r.fillStyle=`rgba(255,255,255,0.12)`,r.fillRect(0,e*128+2,128,1);for(let e of[0,106]){let t=r.createLinearGradient(e,0,e+22,0),n=e===0;t.addColorStop(+!n,`rgba(25,22,18,0.4)`),t.addColorStop(+!!n,`rgba(25,22,18,0)`),r.fillStyle=t,r.fillRect(e,0,22,512)}return p1(r,128,512,.16,t+11,[64,16,4]),u1(n)}function _1(e=!1){let[t,n]=c1(128,128);n.fillStyle=e?`#101010`:`rgba(255,255,255,0.06)`,n.fillRect(0,0,128,128),n.fillStyle=`#ffffff`;for(let e=0;e<2;e++){let t=24+e*64;n.beginPath(),n.moveTo(16,t+30),n.lineTo(64,t),n.lineTo(112,t+30),n.lineTo(112,t+40),n.lineTo(64,t+12),n.lineTo(16,t+40),n.closePath(),n.fill()}return u1(t,!1)}function v1(){let[e,t]=c1(256,64);for(let e=0;e<16;e++)for(let n=0;n<4;n++)t.fillStyle=(e+n)%2?`#1c1c1e`:`#dedbd3`,t.fillRect(e*16,n*16,16,16);return p1(t,256,64,.18,8,[16,4]),u1(e)}function y1(e,t){let[n,r]=c1(256,512),[i,a]=c1(256,512),o=d1(e);r.fillStyle=`#2a3038`,r.fillRect(0,0,256,512),a.fillStyle=`#000`,a.fillRect(0,0,256,512);let s=!1;for(let e=0;e<16;e++){let n=o()<.5?t*1.6:t*.3,i=o()<.75;for(let t=0;t<8;t++){let c=t*32+2,l=e*32+3,u=.35+(1-e/16)*.25+(o()-.5)*.1;if(r.fillStyle=`rgb(${Math.round(60*u+40)},${Math.round(75*u+48)},${Math.round(95*u+58)})`,r.fillRect(c,l,28,26),(t===0||o()<.3)&&(s=o()<n),s){let e=.45+o()*.35;a.fillStyle=i?`rgba(255,${Math.round(205*e)},${Math.round(140*e)},1)`:`rgba(${Math.round(215*e)},${Math.round(230*e)},${Math.round(255*e)},1)`,a.fillRect(c,l,28,26)}}r.fillStyle=`#1b1f25`,r.fillRect(0,e*32,256,3)}return p1(r,256,512,.1,e+3,[32]),{map:u1(n),emissive:u1(i)}}function b1(){let[e,t]=c1(256,256),n=d1(42);t.clearRect(0,0,256,256);for(let e=0;e<70;e++){let e=n(),r=256*(.15+.7*n()),i=1-Math.abs(r/256-.5)*1.6,a=256*(.72-n()*.42*i),o=256*(.06+.12*n()*i),s=Math.round(205+50*(1-a/256)),c=t.createRadialGradient(r,a-o*.3,0,r,a,o);c.addColorStop(0,`rgba(${s},${s},${s+4},${.5+e*.3})`),c.addColorStop(1,`rgba(${s},${s},${s+4},0)`),t.fillStyle=c,t.beginPath(),t.arc(r,a,o,0,Math.PI*2),t.fill()}t.globalCompositeOperation=`destination-out`;let r=t.createLinearGradient(0,153.6,0,230.4);return r.addColorStop(0,`rgba(0,0,0,0)`),r.addColorStop(1,`rgba(0,0,0,1)`),t.fillStyle=r,t.fillRect(0,153.6,256,102.4),t.globalCompositeOperation=`source-over`,u1(e,!0,!1)}function x1(){let[e,t]=c1(32,128);return t.fillStyle=`#e8561c`,t.fillRect(0,0,32,128),t.fillStyle=`#e9ebee`,t.fillRect(0,30,32,16),t.fillRect(0,62,32,12),p1(t,32,128,.18,4,[8]),u1(e)}function S1(e,t){let n=1024,[r,i]=c1(n,256);return i.fillStyle=`#16302a`,i.fillRect(0,0,n,256),i.strokeStyle=`#d9dcd6`,i.lineWidth=8,i.strokeRect(14,14,996,228),i.fillStyle=l1(t),i.fillRect(40,40,12,176),i.fillStyle=`#eef0ea`,i.textBaseline=`middle`,i.font=`700 92px "Barlow Condensed", Arial Narrow, sans-serif`,i.fillText(e[0]??``,80,256*(e.length>1?.38:.52)),e[1]&&(i.font=`600 52px "Barlow Condensed", Arial Narrow, sans-serif`,i.fillStyle=`#c9cec6`,i.fillText(e[1],80,184.32)),i.fillStyle=`#eef0ea`,i.beginPath(),i.moveTo(874,179.2),i.lineTo(914,64),i.lineTo(954,179.2),i.lineTo(926,179.2),i.lineTo(926,217.6),i.lineTo(902,217.6),i.lineTo(902,179.2),i.closePath(),i.fill(),p1(i,n,256,.08,21,[64,8]),u1(r,!0,!1)}function C1(){let[e,t]=c1(64,64),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`rgba(255,255,255,1)`),n.addColorStop(.4,`rgba(255,255,255,0.6)`),n.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=n,t.fillRect(0,0,64,64),u1(e,!1,!1)}function w1(e=11){let[t,n]=c1(512,192),r=d1(e),i=e=>(1-e)*192;n.fillStyle=`#cfccc4`,n.fillRect(0,0,512,192),n.save(),n.beginPath(),n.rect(0,i(.97),512,i(.44)-i(.97)),n.clip(),n.fillStyle=`#e9e6de`,n.fillRect(0,0,512,192),n.fillStyle=`#b8302e`;for(let e=-192;e<704;e+=92)n.beginPath(),n.moveTo(e,i(.44)),n.lineTo(e+46,i(.44)),n.lineTo(e+46+70,i(.97)),n.lineTo(e+70,i(.97)),n.closePath(),n.fill();n.restore(),n.fillStyle=`rgba(60,55,50,0.35)`,n.fillRect(0,i(.445),512,3);for(let e=0;e<1400;e++){let e=r()*512,t=r()*192,i=.6+r()*(r()<.08?7:2.2);n.fillStyle=r()<.55?`rgba(70,64,58,${.08+r()*.22})`:`rgba(235,232,224,${.1+r()*.3})`,n.beginPath(),n.arc(e,t,i,0,Math.PI*2),n.fill()}for(let e=0;e<14;e++){let e=r()*512,t=i(.3+r()*.65),a=15+r()*55,o=n.createLinearGradient(0,t,0,t+a);o.addColorStop(0,`rgba(150,85,30,0.55)`),o.addColorStop(1,`rgba(150,85,30,0)`),n.fillStyle=o,n.fillRect(e,t,1.5+r()*2.5,a)}for(let e of[.12,.88])n.fillStyle=`#2a2724`,n.beginPath(),n.roundRect(e*512-10,i(.9),20,16,4),n.fill();let a=n.createLinearGradient(0,i(.3),0,192);return a.addColorStop(0,`rgba(40,36,32,0)`),a.addColorStop(1,`rgba(40,36,32,0.55)`),n.fillStyle=a,n.fillRect(0,i(.3),512,192-i(.3)),u1(t,!0,!1)}function T1(e,t,n,r,i){let a=r/100,o=e=>t+(e-50)*a,s=e=>n+(e-30)*a;e.beginPath(),e.moveTo(o(4),s(40)),e.lineTo(o(4),s(30)),e.quadraticCurveTo(o(6),s(24),o(16),s(22)),e.lineTo(o(30),s(20)),e.quadraticCurveTo(o(38),s(9),o(50),s(8)),e.lineTo(o(64),s(8)),e.quadraticCurveTo(o(74),s(9),o(82),s(19)),e.quadraticCurveTo(o(95),s(21),o(97),s(28)),e.lineTo(o(97),s(40)),e.closePath(),e.fill();for(let t of[24,76])e.beginPath(),e.arc(o(t),s(40),9*a,0,Math.PI*2),e.fill(),e.save(),e.strokeStyle=i,e.lineWidth=2.6*a,e.beginPath(),e.arc(o(t),s(40),10.6*a,Math.PI*1.05,Math.PI*1.95),e.stroke(),e.restore()}function E1(e,t,n,r,i){for(let a of[-1,1]){e.beginPath(),e.arc(t,n,r,Math.PI/2+a*.35,Math.PI/2+a*2.6,a<0),e.stroke();for(let o=0;o<9;o++){let s=Math.PI/2+a*(.45+o*.25),c=t+Math.cos(s)*r,l=n+Math.sin(s)*r;for(let t of[-1,1])e.save(),e.translate(c+Math.cos(s)*t*i*.6,l+Math.sin(s)*t*i*.6),e.rotate(s+Math.PI/2+a*.6+t*.5*a),e.beginPath(),e.ellipse(0,0,i*.38,i,0,0,Math.PI*2),e.fill(),e.restore()}}}function D1(){let e=e=>{let[t,n]=c1(256,256);if(e)n.fillStyle=`#404040`;else{let e=n.createRadialGradient(89.6,76.8,10,128,128,128);e.addColorStop(0,`#ffe58a`),e.addColorStop(.55,`#e8b53a`),e.addColorStop(1,`#b07a14`),n.fillStyle=e}n.fillRect(0,0,256,256);let r=e?`#ffffff`:`#fff0b0`,i=e?`#202020`:`#9a6a10`;return n.lineWidth=14,n.strokeStyle=r,n.beginPath(),n.arc(128,128,120,0,Math.PI*2),n.stroke(),n.lineWidth=3,n.strokeStyle=i,n.beginPath(),n.arc(128,128,111,0,Math.PI*2),n.stroke(),n.fillStyle=r,n.strokeStyle=r,n.lineWidth=3,E1(n,128,128,89.6,9),n.lineWidth=5,n.beginPath(),n.arc(128,128,58.88,0,Math.PI*2),n.stroke(),n.lineWidth=2,n.strokeStyle=i,n.beginPath(),n.arc(128,128,53.88,0,Math.PI*2),n.stroke(),n.fillStyle=r,T1(n,128,132,87.04,i),e||(n.globalCompositeOperation=`multiply`,n.fillStyle=`rgba(200,150,40,0.25)`,n.fillRect(0,0,256,256)),t},t=u1(e(!1),!0,!1),n=u1(e(!0),!1,!1),[r,i]=c1(256,16);for(let e=0;e<256;e+=4)i.fillStyle=`#f2c955`,i.fillRect(e,0,2,16),i.fillStyle=`#9c6c12`,i.fillRect(e+2,0,2,16);return{face:t,bump:n,edge:u1(r,!0,!0)}}function O1(){let[e,t]=c1(512,256),n=d1(5),r=t.createLinearGradient(0,0,512,0);for(let e=0;e<=8;e++)r.addColorStop(e/8,e%2?`#1b45d6`:`#0f2f9e`);t.fillStyle=r,t.fillRect(0,0,512,256);for(let e=0;e<2500;e++)t.fillStyle=`rgba(${n()<.5?`160,190,255`:`10,20,70`},${.08+n()*.15})`,t.fillRect(n()*512,n()*256,1.2,1.2);t.fillStyle=`#d8dce2`,t.fillRect(146,48,220,148),t.fillStyle=`#ff6514`,t.fillRect(150,52,212,140),t.font=`italic 900 50px "Barlow Condensed", Arial Black, sans-serif`,t.textBaseline=`alphabetic`,t.lineJoin=`round`,t.lineWidth=7,t.strokeStyle=`#111`,t.fillStyle=`#ffffff`,t.strokeText(`NITRO`,164,102),t.fillText(`NITRO`,164,102),t.beginPath(),t.moveTo(310,72),t.lineTo(336,72),t.lineTo(336,63),t.lineTo(352,78),t.lineTo(336,93),t.lineTo(336,84),t.lineTo(310,84),t.closePath(),t.lineWidth=4,t.stroke(),t.fill(),t.fillStyle=`rgba(30,15,5,0.75)`;for(let e=0;e<6;e++)t.fillRect(164,116+e*8,110+n()*40,3);let i=(e,n,r)=>{t.save(),t.translate(e,n),t.rotate(Math.PI/4),t.fillStyle=r,t.fillRect(-12,-12,24,24),t.strokeStyle=`#111`,t.lineWidth=2,t.strokeRect(-12,-12,24,24),t.restore()};return i(326,134,`#2fb24c`),i(326,167,`#ffd21f`),t.fillStyle=`#f4f4f4`,t.fillRect(150,170,212,22),t.fillStyle=`#ff6514`,t.font=`italic 700 15px "Barlow Condensed", Arial, sans-serif`,t.fillText(`NITROUS OXIDE · APEX RUSH`,162,186),u1(e,!0,!1)}function k1(e){let t=e.sky,n=new s1;n.scale.setScalar(4500);let r=n.material.uniforms;return r.turbidity.value=t.turbidity,r.rayleigh.value=t.rayleigh,r.mieCoefficient.value=t.mie,r.mieDirectionalG.value=t.g,r.cloudCoverage.value=t.clouds,r.cloudDensity.value=.45,r.cloudElevation.value=.55,r.sunPosition.value.set(...o1(e)),r.showSunDisc.value=t.sunDisc,r.skyExposure={value:t.exposure},n.material.fragmentShader=n.material.fragmentShader.replace(`uniform float time;`,`uniform float time;
uniform float skyExposure;`).replace(`gl_FragColor = vec4( texColor, 1.0 );`,`gl_FragColor = vec4( texColor * skyExposure, 1.0 );`),n.frustumCulled=!1,n.renderOrder=-10,n}function A1(e){let t=new Yl({uniforms:{top:{value:new K(e.top)},horizon:{value:new K(e.horizon)},moonDir:{value:new W(...o1(e))}},vertexShader:`
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,fragmentShader:`
      uniform vec3 top; uniform vec3 horizon; uniform vec3 moonDir;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = max(d.y, 0.0);
        vec3 col = mix(horizon, top, pow(smoothstep(0.0, 0.6, h), 0.55));
        // City glow low on the horizon.
        col += vec3(0.16, 0.11, 0.07) * exp(-abs(d.y) * 14.0);
        float md = max(dot(d, normalize(moonDir)), 0.0);
        col += vec3(0.75, 0.8, 1.0) * (smoothstep(0.99955, 0.9997, md) * 4.0 + pow(md, 60.0) * 0.08);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,side:1,depthWrite:!1,fog:!1}),n=new q(new zl(4e3,32,16),t);return n.renderOrder=-10,n.frustumCulled=!1,n}var j1=`
uniform vec3 lit; uniform vec3 shade; uniform vec3 fogCol; uniform vec3 sunDir; uniform float time; uniform float density;
varying vec3 vW; varying float vDist;
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.3); a *= 0.5; }
  return v;
}
void main() {
  vec2 p = vW.xz / 420.0 + vec2(time * 0.004, time * 0.0015);
  float n = fbm(p);
  float n2 = fbm(p * 3.1 + 4.0);
  float h = n * 0.75 + n2 * 0.25;
  // Fake lighting: brighter where the height field faces the sun.
  float e = 0.06;
  float hx = fbm(p + vec2(e, 0.0)) - n;
  float hz = fbm(p + vec2(0.0, e)) - n;
  vec3 nrm = normalize(vec3(-hx * 9.0, 1.0, -hz * 9.0));
  float diff = clamp(dot(nrm, normalize(sunDir)) * 0.6 + 0.5, 0.0, 1.0);
  vec3 col = mix(shade, lit, smoothstep(0.3, 0.75, h) * 0.55 + diff * 0.45);
  float cover = smoothstep(0.32 - density * 0.25, 0.58 - density * 0.2, h);
  // Denser with distance so the sea reads as a solid layer towards the horizon.
  cover = max(cover, smoothstep(700.0, 2600.0, vDist));
  float fog = 1.0 - exp(-vDist * 0.00055);
  col = mix(col, fogCol, fog * 0.85);
  gl_FragColor = vec4(col, cover);
  #include <colorspace_fragment>
}`;function M1(e,t){let n=new Yl({uniforms:{lit:{value:new K(e.cloudLit)},shade:{value:new K(e.cloudShade)},fogCol:{value:new K(e.fog)},sunDir:{value:new W(...o1(e))},time:{value:0},density:{value:e.sky?.55:.4}},vertexShader:`
      varying vec3 vW; varying float vDist;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,fragmentShader:j1,transparent:!0,depthWrite:!1,fog:!1}),r=new q(new Rl(14e3,14e3,1,1).rotateX(-Math.PI/2),n);return r.position.y=t,r.renderOrder=-5,r.frustumCulled=!1,r}function N1(e,t,n,r,i,a,o=!0){let s=new Aa;s.name=`sky`;let c=new Aa,l=[],u=e.sky?k1(e):A1(e);if(s.add(u),l.push(u.geometry,u.material),e.stars){let e=1800,t=new Float32Array(e*3);for(let n=0;n<e;n++){let e=i(),r=i()*Math.PI*2,a=.04+e**.7*.96,o=Math.sqrt(1-a*a);t.set([Math.cos(r)*o*3800,a*3800,Math.sin(r)*o*3800],n*3)}let n=new Fo;n.setAttribute(`position`,new bo(t,3));let r=new nc({color:0xcfd8ff,size:1.6,sizeAttenuation:!1,fog:!1,transparent:!0,opacity:.7}),a=new sc(n,r);a.frustumCulled=!1,s.add(a),l.push(n,r)}let d=M1(e,r);d.position.x=t.x,d.position.z=t.z,d.visible=o,c.add(d),l.push(d.geometry,d.material);let f=b1();l.push(f);let p=new K(e.cloudLit);for(let o=0;o<a;o++){let a=new Ko({map:f,color:p.clone().lerp(new K(e.cloudShade),i()*.35),transparent:!0,depthWrite:!1,fog:!0,opacity:.75});l.push(a);let o=new os(a),s=i()*Math.PI*2,u=n*(1.1+i()*1.4)+700,d=220+i()*380;o.scale.set(d*(1.4+i()*.8),d,1),o.position.set(t.x+Math.cos(s)*u,r+d*(.15+i()*.35),t.z+Math.sin(s)*u),c.add(o)}return{group:s,world:c,update(t,n){s.position.copy(n),d.material.uniforms.time.value=t,e.sky&&(u.material.uniforms.time.value=t)},dispose(){for(let e of l)e.dispose()}}}function P1(e,t){let n=new Ba,r=t.sky?k1(t):A1(t);r.scale.setScalar(50);let i=r.material.uniforms;t.sky&&i.showSunDisc&&(i.showSunDisc.value=0),n.add(r);let a=new q(new hc(90,32).rotateX(-Math.PI/2),new ps({color:new K(t.cloudLit).lerp(new K(t.cloudShade),.4)}));a.position.y=-12,n.add(a);let o=new Od(e),s=o.fromScene(n,.02,.1,200).texture;return o.dispose(),r.geometry.dispose(),r.material.dispose(),a.geometry.dispose(),a.material.dispose(),s}function F1(e,t,n){let r=new Su(e.hemiSky,e.hemiGround,e.hemiIntensity),i=new Vu(e.sun,e.sunIntensity),a=new W(...o1(e));a.y<.5&&(a.y=.5);let o=a.normalize().multiplyScalar(80);if(n>0){i.castShadow=!0,i.shadow.mapSize.set(n,n);let e=i.shadow.camera;e.left=-30,e.right=30,e.top=30,e.bottom=-30,e.near=10,e.far=200,i.shadow.bias=-4e-4,i.shadow.normalBias=.04}return t.add(r,i,i.target),{hemi:r,sun:i,sunOffset:o,follow(e){i.position.copy(e).add(o),i.target.position.copy(e)}}}var I1=.7,L1=.9,R1=.5,z1=1.12,B1=1.38,V1=class{pos=[];uv=[];idx=[];vert(e,t,n,r,i){return this.pos.push(e,t,n),this.uv.push(r,i),this.pos.length/3-1}quad(e,t,n,r){this.idx.push(e,t,n,e,n,r)}build(){let e=new Fo;return e.setAttribute(`position`,new Co(this.pos,3)),e.setAttribute(`uv`,new Co(this.uv,2)),e.setIndex(this.idx),e.computeVertexNormals(),e.computeBoundingSphere(),e}};function H1(e,t,n,r,i=[0,1],a=e=>e.solidNext){let o=null;for(let s=0;s<=t.length;s++){let c=t[s%t.length],l=n(c);if(!l){o=null;continue}let[u,d,f,p]=l,m=c.f,h=s*(t[1].s-t[0].s)/r,g=e.vert(m.px+m.rx*u+m.ux*d,m.py+m.ry*u+m.uy*d,m.pz+m.rz*u+m.uz*d,i[0],h),_=e.vert(m.px+m.rx*f+m.ux*p,m.py+m.ry*f+m.uy*p,m.pz+m.rz*f+m.uz*p,i[1],h);o&&s>0&&a(t[(s-1)%t.length],c)&&e.quad(o[0],o[1],_,g),o=[g,_]}}function U1(e,t,n,r,i){H1(e,t,n,r,[0,1],i),H1(e,t,e=>{let[t,r,i,a]=n(e);return[-i,a,-t,r]},r,[1,0],i)}function W1(e,t,n){let r=new Aa;r.name=`track`;let i=[],a=Math.ceil(e.length/2),o=e.length/a;for(let t=0;t<a;t++){let n=t*o,r=V(e,n,B()),a=n+o/2;i.push({s:n,f:r,open:(r.flags&L.OPEN_EDGE)!==0,solidNext:Oe(e,a)&&Oe(e,n+o*.05)&&Oe(e,n+o*.95)})}let s=[],c=new V1,l=new V1,u=new V1,d=new V1,f=new V1,p=new V1,m=e=>e.f.width/2,h=t.scenery===`street`,g=h?0:I1;H1(c,i,e=>[-m(e)+g,0,m(e)-g,0],24),h||U1(l,i,e=>[m(e)-I1,.025,m(e),.025],8);let _=(e,t)=>!h&&e.solidNext&&!e.open&&!t.open,v=(e,t)=>!h&&e.solidNext&&(e.open||t.open);U1(u,i,e=>[m(e),0,m(e)+.14,.28],8,_),U1(u,i,e=>[m(e)+.14,.28,m(e)+.2,L1],8,_),U1(u,i,e=>[m(e)+.2,L1,m(e)+R1,L1],8,_),U1(u,i,e=>[m(e)+R1,L1,m(e)+R1,-.55],8,_),U1(d,i,e=>[m(e)+.3,z1,m(e)+.3,B1],4,_),U1(d,i,e=>[m(e)+.3,B1,m(e)+.42,B1],4,_),U1(d,i,e=>[m(e)+.42,B1,m(e)+.42,z1],4,_),U1(f,i,e=>[m(e)+.31,1.07,m(e)+.31,1.11],4,_),U1(u,i,e=>[m(e),.025,m(e)+.3,.12],8,v),U1(u,i,e=>[m(e)+.3,.12,m(e)+.3,-.55],8,v);let y=e=>m(e)+R1,b=e=>Math.max(2,m(e)-2.2);h||(U1(p,i,e=>[y(e),-.55,b(e),-.55],8),U1(p,i,e=>[b(e),-.55,b(e)-1.1,-2.8499999999999996],8),H1(p,i,e=>[b(e)-1.1,-2.8499999999999996,-b(e)+1.1,-2.8499999999999996],8));for(let e=0;e<i.length;e++){let t=i[e],n=i[(e-1+i.length)%i.length];if(t.solidNext!==n.solidNext){let e=t.f,n=y(t),r=b(t)-1.1,i=(t,n)=>p.vert(e.px+e.rx*t+e.ux*n,e.py+e.ry*t+e.uy*n,e.pz+e.rz*t+e.uz*n,0,0),a=[i(-n,0),i(n,0),i(n,-.55),i(-n,-.55)],o=[i(-r,-.55),i(r,-.55),i(r,-2.8499999999999996),i(-r,-2.8499999999999996)];for(let e of[a,o])t.solidNext?p.quad(e[3],e[2],e[1],e[0]):p.quad(e[0],e[1],e[2],e[3])}}let x=t.roadRough<.6,S=m1(t.asphalt,t.paint,t.edgePaint,x),C=h1(t.rumbleA,t.rumbleB),w=g1(t.concrete,3),T=g1(new K(t.concrete).multiplyScalar(.8).getHex(),9);s.push(S.map,S.rough,C,w,T);let E=new J({map:S.map,roughnessMap:S.rough,roughness:t.roadRough,metalness:0,bumpMap:S.map,bumpScale:.6,envMapIntensity:x?1.4:.6}),D=new J({map:C,roughness:.7}),O=new J({map:w,roughness:.9,metalness:0,side:2,envMapIntensity:.4}),k=new J({color:t.steel,roughness:.38,metalness:.85,side:2}),A=n.lampsOn?n.ledBoost:.15,j=new ps({color:new K(t.led).multiplyScalar(1+1.6*A),toneMapped:!1}),M=new J({map:T,roughness:.95,side:2,envMapIntensity:.3});s.push(E,D,O,k,j,M);let N=[[c,E,!0,!1],[l,D,!0,!1],[u,O,!0,!0],[d,k,!1,!0],[f,j,!1,!1],[p,M,!1,!1]];for(let[e,t,n,i]of N){if(!e.idx.length)continue;let a=e.build();s.push(a);let o=new q(a,t);o.receiveShadow=n,o.castShadow=i,o.matrixAutoUpdate=!1,o.updateMatrix(),r.add(o)}{let e=[];for(let t=0;t<i.length;t++){let n=i[t];Math.round(n.s/2)%1==0&&t%2==0&&_(n,i[(t+1)%i.length])&&e.push([t,-1],[t,1])}let t=new mc(.09,.2700000000000001,.09).translate(0,1.01,0),n=new Is(t,k,e.length);e.length||(n.visible=!1);let a=new G,o=new G;e.forEach(([e,t],r)=>{let s=i[e].f,c=t*(m(i[e])+.36);o.makeBasis(new W(s.rx,s.ry,s.rz),new W(s.ux,s.uy,s.uz),new W(-s.tx,-s.ty,-s.tz)),a.copy(o).setPosition(s.px+s.rx*c,s.py+s.ry*c,s.pz+s.rz*c),n.setMatrixAt(r,a)}),s.push(t),r.add(n)}let P=_1(!0);s.push(P);let ee=new V1,F=new V1;for(let t of e.jumps){let n=[],r=Math.ceil(t.length);for(let i=0;i<=r;i++){let a=t.s-t.length+i/r*t.length-.02;n.push({s:a,f:V(e,a,B()),open:!1,solidNext:i<r})}let i=t.d0===void 0?0:(t.d0+t.d1)/2,a=t=>Ee(e,t.s,i)+.04,o=e=>Math.max(-(e.f.width/2-.05),t.d0??-1/0),s=e=>Math.min(e.f.width/2-.05,t.d1??1/0);G1(ee,n,e=>[o(e),a(e),s(e),a(e)],t.length/2),G1(F,n,e=>[o(e),0,o(e),a(e)],4),G1(F,n,e=>[s(e),a(e),s(e),0],4);let c=n[n.length-1],l=c.f,u=o(c),d=s(c),f=a(c),p=(e,t)=>F.vert(l.px+l.rx*e+l.ux*t,l.py+l.ry*e+l.uy*t,l.pz+l.rz*e+l.uz*t,0,0);F.quad(p(u,f),p(d,f),p(d,0),p(u,0))}if(e.jumps.length){let e=new J({color:7172472,metalness:.7,roughness:.42,emissive:new K(t.led).multiplyScalar(.6+A*.8),emissiveMap:P,emissiveIntensity:1}),n=new J({color:3948356,metalness:.6,roughness:.5,side:2});s.push(e,n);let i=ee.build(),a=F.build();s.push(i,a);let o=new q(i,e);o.receiveShadow=!0,r.add(o,new q(a,n))}let te=_1();te.repeat.set(1,2),s.push(te);let ne=new ps({map:te,color:new K(t.led).multiplyScalar(2.4),transparent:!0,toneMapped:!1,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2});s.push(ne);let re=new V1;for(let t of e.boosts){let n=[];for(let r=0;r<=6;r++){let i=t.s+r;n.push({s:i,f:V(e,i,B()),open:!1,solidNext:r<6})}G1(re,n,()=>[t.d-t.w/2,.04,t.d+t.w/2,.04],6,!0)}if(e.boosts.length){let e=re.build();s.push(e);let t=new q(e,ne);t.renderOrder=2,r.add(t)}let ie=v1();s.push(ie);let I=new V1;G1(I,[0,2.5].map((t,n)=>({s:t,f:V(e,t,B()),open:!1,solidNext:n===0})),e=>[-m(e)+g,.012,m(e)-g,.012],2.5,!0);let ae=new J({map:ie,roughness:.75,polygonOffset:!0,polygonOffsetFactor:-2});s.push(ae);let oe=I.build();s.push(oe);let se=new q(oe,ae);return se.receiveShadow=!0,r.add(se),{group:r,boostMaterial:ne,update(e){te.offset.y=-e*2.2},dispose(){for(let e of s)e.dispose()}}}function G1(e,t,n,r,i=!1){let a=null,o=t[0].s,s=t[t.length-1].s;for(let c=0;c<t.length;c++){let l=t[c],[u,d,f,p]=n(l),m=l.f,h=i?(l.s-o)/Math.max(1e-6,s-o):(l.s-o)/r,g=e.vert(m.px+m.rx*u+m.ux*d,m.py+m.ry*u+m.uy*d,m.pz+m.rz*u+m.uz*d,0,h),_=e.vert(m.px+m.rx*f+m.ux*p,m.py+m.ry*f+m.uy*p,m.pz+m.rz*f+m.uz*p,1,h);a&&e.quad(a[0],a[1],_,g),a=[g,_]}}var Z=B();function K1(e,t,n,r){let i=e*374761393+t*668265263+n*0x7fffffff+r*144665|0;return i=Math.imul(i^i>>>13,0x4bf19f61),((i^i>>>16)>>>0)/4294967296}function q1(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=K1(r,i,0,n),u=K1(r+1,i,0,n),d=K1(r,i+1,0,n),f=K1(r+1,i+1,0,n);return l+(u-l)*s+(d-l)*c+(l-u-d+f)*s*c}function J1(e,t,n,r=5){let i=0,a=.5;for(let o=0;o<r;o++)i+=a*q1(e,t,n+o*31),e*=2.02,t*=2.02,a*=.5;return i}function Y1(e,t,n){let r=0,i=.5;for(let a=0;a<5;a++){let o=1-Math.abs(q1(e,t,n+a*17)*2-1);r+=i*o*o,e*=2.1,t*=2.1,i*=.5}return r}function X1(e,t,n,r){let i=new Rl(2,2,e,e).rotateX(-Math.PI/2),a=i.attributes.position;for(let e=0;e<a.count;e++)a.setY(e,t(a.getX(e),a.getZ(e)));i.computeVertexNormals();let o=i.attributes.normal,s=new Float32Array(a.count*3),c=new K;for(let e=0;e<a.count;e++)n(a.getY(e),1-o.getY(e),q1(a.getX(e)*9,a.getZ(e)*9,r),c),s.set([c.r,c.g,c.b],e*3);return i.setAttribute(`color`,new bo(s,3)),i}function Z1(e,t,n,r,i,a,o){let s=[],c=new K(6117975),l=new K(3881532),u=new K(0xf1f4f8);for(let e=0;e<a;e++){let a=100+e*7,o=X1(90,(e,t)=>Math.max(0,1-Math.hypot(e,t))**1.5*(.55+.6*Y1(e*1.6+a,t*1.6,a))-.02,(e,t,n,r)=>{r.copy(c).lerp(l,n*.6);let i=.42+n*.12;e>i&&t<.55&&r.lerp(u,Math.min(1,(e-i)*6)*(1-t*1.2))},a),d=t.range(420,900),f=t.range(520,1050),p=t.range(0,Math.PI*2),m=r+t.range(700,2200);o.scale(d,f,d),o.rotateY(t.range(0,6)),o.translate(n.x+Math.cos(p)*m,i-60,n.z+Math.sin(p)*m),s.push(o)}let d=qg(s,!1);for(let e of s)e.dispose();let f=new J({vertexColors:!0,roughness:.95,metalness:0});e.add(new q(d,f)),o.push(d,f)}function Q1(e,t,n,r,i,a,o){let s=[],c=[0xa4583a,0xc27a4e,9325109,0xd29a68,0xb0634a].map(e=>new K(e)),l=new K(0x9a6a50);for(let e=0;e<a;e++){let a=300+e*11,o=X1(80,(e,t)=>{let n=Math.hypot(e,t)*(1+(J1(e*2+a,t*2,a,3)-.5)*.5),r=1-Mi.smoothstep(n,.48,.58),i=(1-Mi.smoothstep(n,.55,1))*.22;return Math.max(r,i)+J1(e*8,t*8,a+5,3)*.03},(e,t,n,r)=>{let i=Math.floor(e*14+n*.8);r.copy(c[(i%c.length+c.length)%c.length]),t<.25&&r.lerp(l,.5),r.multiplyScalar(.85+n*.3)},a),u=t.range(160,420),d=t.range(160,380),f=t.range(0,Math.PI*2),p=r+t.range(250,2e3);o.scale(u,d,u),o.rotateY(t.range(0,6)),o.translate(n.x+Math.cos(f)*p,i-40,n.z+Math.sin(f)*p),s.push(o)}let u=qg(s,!1);for(let e of s)e.dispose();let d=new J({vertexColors:!0,roughness:1,metalness:0});e.add(new q(u,d)),o.push(u,d)}function $1(e,t,n,r,i,a){let o=new mc(e,t,n).toNonIndexed(),s=o.attributes.position,c=o.attributes.normal,l=o.attributes.uv;for(let e=0;e<s.count;e++){let n=Math.abs(c.getX(e)),r=Math.abs(c.getY(e)),i=s.getX(e),a=s.getY(e)+t/2,o=s.getZ(e);r>.5?l.setXY(e,.01,.01):l.setXY(e,(n>.5?o:i)/28.8,a/57.6)}return o.translate(r,i+t/2,a),o}function e0(e,t,n,r,i,a,o){let s=[],c=[];for(let e of n){if(s.push($1(e.w,e.h,e.d,e.x,r,e.z)),t.chance(.6)){let n=e.h*t.range(.08,.2);s.push($1(e.w*.72,n,e.d*.72,e.x,r+e.h,e.z)),c.push(new W(e.x,r+e.h+n,e.z))}else c.push(new W(e.x,r+e.h,e.z));s.push($1(e.w*.3,3,e.d*.3,e.x+e.w*.15,c[c.length-1].y,e.z))}if(!s.length)return c;let l=qg(s,!1);for(let e of s)e.dispose();let u=y1(7,i),d=new J({map:u.map,emissiveMap:u.emissive,emissive:new K(0xffffff),emissiveIntensity:a,metalness:.55,roughness:.22,envMapIntensity:1.1});return e.add(new q(l,d)),o.push(l,d,u.map,u.emissive),c}function t0(e,t,n){if(!t.length)return null;let r=new Fo().setFromPoints(t.map(e=>e.clone().add(new W(0,2,0)))),i=C1(),a=new nc({color:new K(0xff2a20).multiplyScalar(3),map:i,size:9,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1});return e.add(new sc(r,a)),n.push(r,a,i),a}var n0=new G,r0=new Ni,i0=new W,a0=new W,o0=new fa;function s0(e,t,n,r,i){let a=[];for(let e=40;e<t.length;e+=64)V(t,e,Z),Z.flags&(L.LOOP|L.GAP)||Z.uy<.9||ke(t,t.gaps,e,14)||ke(t,t.loops,e,30)||a.push(e);let o=new mc(3.2,1,2.2).translate(0,-.5,0),s=new mc(1,1.6,2.6).translate(0,-.8,0),c=g1(new K(n.concrete).multiplyScalar(.85).getHex(),21);c.repeat.set(1,20);let l=new J({map:c,roughness:.95,envMapIntensity:.3}),u=new Is(o,l,a.length),d=new Is(s,l,a.length);a.forEach((e,n)=>{V(t,e,Z);let i=Z.py-.55-2.3,a=Math.atan2(Z.tx,Z.tz);r0.setFromEuler(o0.set(0,a,0)),u.setMatrixAt(n,n0.compose(i0.set(Z.px,i-1.6,Z.pz),r0,a0.set(1,Math.max(1,i-1.6-r),1))),d.setMatrixAt(n,n0.compose(i0.set(Z.px,i,Z.pz),r0,a0.set(Math.max(4,Z.width-5),1,1)))}),u.castShadow=!1,e.add(u,d),i.push(o,s,c,l)}function c0(e,t,n,r,i,a=[]){let o=[],s=1;for(let e=18;e<t.length-10;e+=34)V(t,e,Z),Z.flags&(L.LOOP|L.GAP|L.OPEN_EDGE|L.RAMP)||Z.uy<.95||ke(t,t.loops,e,25)||(o.push({s:e,side:s}),a.push({s:e,d:s*(Z.width/2+.36),size:0}),s=-s);let c=new gc(.09,.14,9,8).translate(0,5.4,0),l=new mc(2.6,.12,.12).translate(-1.3,9.2,0),u=new mc(.9,.16,.36).translate(-2.5,9.15,0),d=new J({color:n.steel,metalness:.8,roughness:.45}),f=r.lampsOn,p=new ps({color:f?new K(0xffe2b0).multiplyScalar(5):new K(9080210),toneMapped:!f}),m=new Is(c,d,o.length),h=new Is(l,d,o.length),g=new Is(u,p,o.length),_=[],v=[],y=new G;if(o.forEach(({s:e,side:n},r)=>{V(t,e,Z);let i=n*(Z.width/2+.36),a=new W(Z.rx,Z.ry,Z.rz).multiplyScalar(n),o=new W(Z.ux,Z.uy,Z.uz),s=new W().crossVectors(a,o);y.makeBasis(a,o,s).setPosition(Z.px+Z.rx*i,Z.py+Z.ry*i,Z.pz+Z.rz*i),m.setMatrixAt(r,y),h.setMatrixAt(r,y),g.setMatrixAt(r,y);let c=new W(-2.5,9,0).applyMatrix4(y);_.push(c),v.push(new W(-2.5,.05,0).applyMatrix4(y))}),m.castShadow=!0,e.add(m,h,g),i.push(c,l,u,d,p),f&&_.length){let n=C1(),r=new Fo().setFromPoints(_),a=new nc({color:new K(0xffd9a0).multiplyScalar(1.6),map:n,size:1.4,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1}),s=new sc(r,a);e.add(s);let c=new Rl(9,9).rotateX(-Math.PI/2),l=new ps({map:n,color:new K(0xffc98a).multiplyScalar(.35),transparent:!0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-3}),u=new Is(c,l,v.length);v.forEach((e,n)=>{V(t,o[n].s,Z),y.makeBasis(new W(Z.rx,Z.ry,Z.rz),new W(Z.ux,Z.uy,Z.uz),new W(-Z.tx,-Z.ty,-Z.tz)).setPosition(e),u.setMatrixAt(n,y)}),u.renderOrder=1,e.add(u),i.push(n,r,a,c,l)}}function l0(e,t,n,r,i,a,o=[]){let s=new J({color:n.steel,metalness:.8,roughness:.42});a.push(s);let c=new G,l=(n,r)=>{V(t,n,Z),c.makeBasis(new W(Z.rx,Z.ry,Z.rz),new W(Z.ux,Z.uy,Z.uz),new W(-Z.tx,-Z.ty,-Z.tz)).setPosition(Z.px,Z.py,Z.pz),r.matrixAutoUpdate=!1,r.matrix.copy(c),e.add(r)},u=(e,i,c)=>{o.push({s:e,d:0,size:1}),V(t,e,Z);let u=Z.width/2+.36,d=c?8.2:7.2,f=new Aa,p=new mc(.42,d,.42).translate(0,d/2+.9,0),m=new mc(u*2+.6,.5,.5),h=new mc(u*2+.6,.18,.18);a.push(p,m,h);for(let e of[-1,1]){let t=new q(p,s);t.position.x=e*u,t.castShadow=!0,f.add(t)}let g=new q(m,s);g.position.y=d+.9;let _=new q(h,s);_.position.y=d-1.4,f.add(g,_);let v=S1(i,n.led),y=new J({map:v,roughness:.6,emissive:new K(0xffffff),emissiveMap:v,emissiveIntensity:r.lampsOn?.35:.05}),b=new Rl(c?9:7,c?2.25:1.75);a.push(v,y,b);let x=new q(b,y);if(x.position.set(c?0:u*.35,d-.2,.3),f.add(x),c){let e=new mc(u*1.6,.22,.12),t=new ps({color:new K(n.led).multiplyScalar(2.5),toneMapped:!1});a.push(e,t);let r=new q(e,t);r.position.set(0,d+.4,.32),f.add(r)}l(e,f)};u(0,[`START / FINISH`,i.toUpperCase()],!0),t.checkpoints.forEach((e,n)=>{e<30||ke(t,t.tunnels,e,12)||u(e,[i.toUpperCase(),`SECTOR ${n+1}`],!1)})}function u0(e,t,n,r,i,a=[]){let o=[],s=-1;for(let e=0;e<t.length;e+=5){V(t,e,Z);let n=Math.abs(Z.curvR)<.0025&&Math.abs(Z.curvU)<.003&&!(Z.flags&(L.LOOP|L.GAP|L.RAMP|L.OPEN_EDGE));n&&s<0&&(s=e),(!n||e+5>=t.length)&&s>=0&&(o.push({s,len:e-s}),s=-1)}o.sort((e,t)=>t.len-e.len);let c=[],l=new J({color:new K(n.concrete).multiplyScalar(.95),roughness:.8,metalness:.1}),u=[],d=new G;i.push(l);for(let n of o.slice(0,2)){if(n.len<160)continue;let r=n.len>320?[n.s+n.len*.3,n.s+n.len*.7]:[n.s+n.len/2];for(let n of r){a.push({s:n,d:0,size:1.5}),V(t,n,Z);let r=Z.width/2+1.6,o=new Aa;for(let e of[-1,1]){let t=new mc(1.4,86,1.8);i.push(t);let n=new q(t,l);n.position.set(e*(r+2.5),3,0),n.rotation.z=e*.06,n.castShadow=!0,o.add(n)}for(let e of[40,20.7]){let t=new mc((r+2.5)*2,1.4,1.6);i.push(t);let n=new q(t,l);n.position.y=e,o.add(n)}d.makeBasis(new W(Z.rx,Z.ry,Z.rz),new W(Z.ux,Z.uy,Z.uz),new W(-Z.tx,-Z.ty,-Z.tz)).setPosition(Z.px,Z.py,Z.pz),o.matrixAutoUpdate=!1,o.matrix.copy(d),e.add(o);for(let e of[-1,1]){let i=new W(e*(r+.9),43,0).applyMatrix4(d);c.push(new W(e*(r+.9),47,0).applyMatrix4(d));for(let r=1;r<=7;r++)for(let a of[-1,1]){V(t,n+a*r*11,Z);let o=e*(Z.width/2+.9);u.push(i.clone(),new W(Z.px+Z.rx*o+Z.ux*1,Z.py+Z.ry*o+Z.uy*1,Z.pz+Z.rz*o+Z.uz*1))}}}}if(u.length){let t=new Fo().setFromPoints(u),n=new Us({color:r.lampsOn?9081763:0xd6dade,transparent:!0,opacity:.8});e.add(new tc(t,n)),i.push(t,n)}return c}function d0(e){if(e.hazard===`cone`){let e=new Ll([[0,0],[.42,0],[.42,.06],[.3,.06],[.07,1.05],[0,1.06]].map(([e,t])=>new U(e,t)),20),t=e.attributes.uv,n=e.attributes.position;for(let e=0;e<t.count;e++)t.setY(e,n.getY(e)/1.06);let r=x1();return r.wrapS=_n,{geo:e,mat:new J({map:r,roughness:.55}),extra:[r]}}if(e.hazard===`barrel`){let e=new gc(.5,.5,1.15,18).translate(0,.575,0),t=x1();return{geo:e,mat:new J({map:t,roughness:.5,metalness:.2}),extra:[t]}}let t=new mc(1.8,.9,.6).translate(0,.45,0),n=g1(0x9a9893,31);return{geo:t,mat:new J({map:n,roughness:.9}),extra:[n]}}var Q=256,f0=[{name:`red brick, white sash windows`,mw:3.2,mh:3.3,cornice:!0,floors:[4,8]},{name:`blue-grey brick`,mw:3.4,mh:3.3,cornice:!0,floors:[4,9]},{name:`blue glass curtain wall`,mw:3,mh:3.8,lobby:!0,floors:[14,36]},{name:`green glass with spandrel bands`,mw:3.6,mh:3.8,lobby:!0,floors:[10,28]},{name:`art deco limestone`,mw:2.8,mh:3.6,cornice:!0,floors:[10,24]},{name:`brutalist concrete`,mw:4,mh:3.6,floors:[6,16]},{name:`white ribbon windows`,mw:4,mh:3.4,floors:[5,14]},{name:`white apartments, glass balconies`,mw:4.2,mh:3,floors:[6,18]},{name:`ochre plaster, green shutters`,mw:3.2,mh:3.2,cornice:!0,floors:[3,6]},{name:`sandstone, arched windows`,mw:3.4,mh:4.2,cornice:!0,floors:[4,8]},{name:`black steel and glass`,mw:3.6,mh:4,lobby:!0,floors:[8,22]},{name:`pink plaster flats`,mw:3.2,mh:3,floors:[4,9]},{name:`terracotta louvres`,mw:2.4,mh:3.6,floors:[8,20]},{name:`aluminium panels`,mw:3.6,mh:3.6,floors:[8,20]},{name:`gold mirror glass`,mw:3,mh:3.8,lobby:!0,floors:[16,40]},{name:`parking garage`,mw:5,mh:3,floors:[4,8],dark:!0},{name:`brown brick tenement, fire escape`,mw:3.6,mh:3.2,cornice:!0,floors:[5,8]},{name:`warehouse brick, arched windows`,mw:4.4,mh:4.4,cornice:!0,floors:[3,6]}],p0=f0.length,m0=5.5,h0=4.6,g0=(e,t)=>`rgb(0,${Math.round(e*255)},${Math.round(t*255)})`;function $(e,t,n,r,i,a){e.fillStyle=t,e.fillRect(n,r,i,a)}function _0(e,t,n,r=0){$(e.c,t,0,0,Q,Q),$(e.p,g0(n,r),0,0,Q,Q),$(e.e,`#000`,0,0,Q,Q)}function v0(e,t,n,r=32,i=8){$(e.c,n,0,0,Q,Q);let a=Q/r,o=Q/i;for(let n=0;n<r;n++){let r=n%2?o/2:0;for(let s=-1;s<i;s++){let i=t[Math.floor(e.r()*t.length)];e.c.fillStyle=i,e.c.globalAlpha=.85+e.r()*.15,e.c.fillRect(s*o+r+1,n*a+1,o-2,a-1.5)}}e.c.globalAlpha=1}function y0(e,t,n,r=8,i=3){$(e.c,n,0,0,Q,Q);let a=Q/r,o=Q/i;for(let n=0;n<r;n++){let r=n%2?o/2:0;for(let s=-1;s<i;s++)e.c.fillStyle=t,e.c.globalAlpha=.9+e.r()*.1,e.c.fillRect(s*o+r+1,n*a+1,o-2,a-2)}e.c.globalAlpha=1}function b0(e,t,n,r,i,a,o=.08,s=.55,c=!0){let l=e.c.createLinearGradient(0,n,0,n+i),[u,d,f]=a;l.addColorStop(0,`rgb(${u+60},${d+70},${f+80})`),l.addColorStop(.45,`rgb(${u+15},${d+20},${f+28})`),l.addColorStop(1,`rgb(${u},${d},${f})`),e.c.fillStyle=l,e.c.fillRect(t,n,r,i),e.c.save(),e.c.beginPath(),e.c.rect(t,n,r,i),e.c.clip(),e.c.fillStyle=`rgba(255,255,255,0.08)`,e.c.beginPath(),e.c.moveTo(t+r*.2,n),e.c.lineTo(t+r*.55,n),e.c.lineTo(t+r*.15,n+i),e.c.lineTo(t-r*.2,n+i),e.c.fill(),e.c.restore(),$(e.p,g0(o,s),t,n,r,i);let p=.55+e.r()*.4,m=c?[255,196,120]:[200,225,255],h=e.e.createLinearGradient(0,n,0,n+i);if(h.addColorStop(0,`rgb(${Math.round(m[0]*p*.55)},${Math.round(m[1]*p*.55)},${Math.round(m[2]*p*.55)})`),h.addColorStop(.35,`rgb(${Math.round(m[0]*p)},${Math.round(m[1]*p)},${Math.round(m[2]*p)})`),h.addColorStop(1,`rgb(${Math.round(m[0]*p*.75)},${Math.round(m[1]*p*.75)},${Math.round(m[2]*p*.75)})`),e.e.fillStyle=h,e.e.fillRect(t,n,r,i),e.r()<.6){let a=r*(.2+e.r()*.25);$(e.e,`rgba(0,0,0,0.55)`,e.r()<.5?t:t+r-a,n,a,i)}}function x0(e,t,n,r,i,a,o,s=0,c=0){e.c.strokeStyle=a,e.c.lineWidth=o,e.c.strokeRect(t+o/2,n+o/2,r-o,i-o),e.c.lineWidth=Math.max(2,o*.55);for(let a=1;a<=s;a++){let o=t+r*a/(s+1);e.c.beginPath(),e.c.moveTo(o,n),e.c.lineTo(o,n+i),e.c.stroke()}for(let a=1;a<=c;a++){let o=n+i*a/(c+1);e.c.beginPath(),e.c.moveTo(t,o),e.c.lineTo(t+r,o),e.c.stroke()}e.e.strokeStyle=`#000`,e.e.lineWidth=o,e.e.strokeRect(t+o/2,n+o/2,r-o,i-o),e.p.strokeStyle=g0(.6,.2),e.p.lineWidth=o,e.p.strokeRect(t+o/2,n+o/2,r-o,i-o)}function S0(e,t,n,r,i,a){$(e.c,`rgba(0,0,0,0.35)`,t,n,r,a),$(e.c,`rgba(0,0,0,0.22)`,t,n,a*.7,i)}function C0(e,t,n,r,i,a){$(e.c,a,t,n,r,i),$(e.c,`rgba(0,0,0,0.3)`,t,n+i,r,3)}function w0(e,t,n,r,i,a){e.fillStyle=a,e.beginPath(),e.moveTo(t,n),e.lineTo(t,n+i),e.arc(t+r/2,n+i,r/2,Math.PI,0),e.lineTo(t+r,n),e.closePath(),e.fill()}var T0=(e,t)=>n=>{e(n),$(n.e,`rgba(0,0,0,${1-t})`,0,0,Q,Q)},E0=[e=>{_0(e,`#7a3a2c`,.92),v0(e,[`#8a3f2e`,`#7c3628`,`#93473a`,`#6f3226`,`#86422f`],`#b9aa98`),$(e.c,`#ddd6c8`,54,28,148,16),b0(e,64,46,128,168,[28,34,44]),x0(e,64,46,128,168,`#f1efe8`,9,1,1),C0(e,56,214,144,9,`#e2dccf`)},e=>{_0(e,`#4a5060`,.92),v0(e,[`#4a5162`,`#555c6e`,`#434a5a`,`#5c6376`,`#4f5566`],`#8e9198`),S0(e,52,46,152,162,8),b0(e,58,52,140,150,[22,28,38]),x0(e,58,52,140,150,`#eef0f2`,10,1,0),C0(e,52,202,152,8,`#c9cbd0`)},e=>{_0(e,`#1f3550`,.1,.6),b0(e,0,0,Q,Q,[26,52,86],.06,.7,!1),x0(e,0,0,Q,Q,`#2a3a4c`,6,1,0),$(e.c,`#152030`,0,226,Q,30),$(e.e,`#000`,0,226,Q,30),$(e.p,g0(.2,.7),0,226,Q,30)},e=>{_0(e,`#d9dcd6`,.5,.1),b0(e,0,40,Q,160,[30,64,56],.07,.65,!1),x0(e,0,40,Q,160,`#c8ccc6`,6,2,0),$(e.c,`#e4e7e2`,0,0,Q,40),$(e.c,`#e4e7e2`,0,200,Q,56),$(e.c,`rgba(0,0,0,0.2)`,0,200,Q,4)},e=>{_0(e,`#cfc4ae`,.85),y0(e,`#d2c7b1`,`#b9ad96`,6,2),$(e.c,`#e0d6c2`,0,0,34,Q),$(e.c,`rgba(0,0,0,0.18)`,34,0,5,Q),$(e.c,`#e0d6c2`,222,0,34,Q),b0(e,70,26,116,170,[30,32,36]),x0(e,70,26,116,170,`#3b3a36`,7,1,2),$(e.c,`#4a4a46`,70,196,116,50),e.c.strokeStyle=`#b89a5a`,e.c.lineWidth=3;for(let t=0;t<3;t++)e.c.beginPath(),e.c.moveTo(80,236-t*10),e.c.lineTo(128,210-t*10+10),e.c.lineTo(176,236-t*10),e.c.stroke()},e=>{_0(e,`#8f8c86`,.95);for(let t=0;t<Q;t+=16)$(e.c,`rgba(0,0,0,${.03+e.r()*.05})`,0,t,Q,2);$(e.c,`#5e5b56`,36,26,184,168),$(e.c,`#6f6c66`,36,180,184,14),b0(e,50,40,156,140,[24,26,28]),x0(e,50,40,156,140,`#2d2c2a`,6,0,0),S0(e,50,40,156,140,22)},e=>{_0(e,`#e8e6e0`,.6),b0(e,0,70,Q,120,[30,40,52],.08,.5),x0(e,0,70,Q,120,`#9aa0a6`,5,1,0),$(e.c,`rgba(0,0,0,0.22)`,0,70,Q,10),$(e.c,`#d6d3cc`,0,190,Q,6)},e=>{_0(e,`#efede6`,.75),$(e.c,`#c7c4bc`,20,20,216,236),b0(e,36,34,120,196,[32,40,50]),x0(e,36,34,120,196,`#6a6e72`,6,1,0),$(e.c,`#e9e7e1`,164,34,60,196),b0(e,172,44,44,110,[32,40,50]),x0(e,172,44,44,110,`#6a6e72`,5,0,0),$(e.c,`rgba(160,200,210,0.45)`,20,170,216,64),$(e.c,`#8e979c`,20,168,216,4),$(e.c,`#f7f6f2`,0,234,Q,22),$(e.c,`rgba(0,0,0,0.25)`,0,234,Q,4)},e=>{_0(e,`#c9a061`,.9),b0(e,86,50,84,150,[30,28,26]),x0(e,86,50,84,150,`#efe8da`,6,1,2),$(e.c,`#2e5a3e`,46,50,36,150),$(e.c,`#2e5a3e`,174,50,36,150);for(let t=0;t<9;t++)$(e.c,`rgba(0,0,0,0.25)`,46,58+t*16,36,3),$(e.c,`rgba(0,0,0,0.25)`,174,58+t*16,36,3);$(e.c,`#e9dcc0`,74,34,108,12),C0(e,72,200,112,8,`#e9dcc0`)},e=>{_0(e,`#c8a77a`,.9),y0(e,`#cbab7e`,`#a98c62`,8,3),b0(e,70,40,116,176,[28,30,34]),x0(e,70,98,116,118,`#f2ece0`,7,1,1),w0(e.c,70,40,116,58,`#cbab7e`),w0(e.e,70,40,116,58,`#000`),e.c.strokeStyle=`#e8dcc4`,e.c.lineWidth=10,e.c.beginPath(),e.c.arc(128,98,63,Math.PI,0),e.c.stroke(),$(e.c,`#eadfc8`,119,36,18,22),C0(e,60,216,136,10,`#e8dcc4`)},e=>{_0(e,`#16181b`,.4,.6),b0(e,14,14,228,214,[26,30,34],.07,.6),x0(e,14,14,228,214,`#0f1012`,10,1,1),$(e.c,`#1d2023`,0,228,Q,28),$(e.c,`#2b2f33`,0,0,14,Q)},e=>{_0(e,`#d8a7a0`,.9),b0(e,64,64,128,120,[30,30,34]),x0(e,64,64,128,120,`#f6f3ee`,7,1,0),C0(e,58,184,140,7,`#efe3df`),$(e.c,`#d9dadb`,152,198,44,30);for(let t=0;t<5;t++)$(e.c,`#8a8c8e`,156,202+t*5,36,2)},e=>{_0(e,`#2a2e33`,.2,.5),b0(e,0,0,Q,220,[24,28,32]);for(let t=0;t<4;t++){let n=t*64+18,r=e.c.createLinearGradient(n,0,n+28,0);r.addColorStop(0,`#b4593a`),r.addColorStop(.5,`#cf7552`),r.addColorStop(1,`#8e4129`),$(e.c,r,n,0,28,Q),$(e.e,`#000`,n,0,28,Q),$(e.p,g0(.85,0),n,0,28,Q)}$(e.c,`#3a3f45`,0,220,Q,36),$(e.e,`#000`,0,220,Q,36)},e=>{_0(e,`#a9adb1`,.35,.8);for(let t=0;t<Q;t+=64)$(e.c,`rgba(0,0,0,0.2)`,t,0,2,Q);for(let t=0;t<Q;t+=64)$(e.c,`rgba(0,0,0,0.2)`,0,t,Q,2);b0(e,72,60,112,112,[26,32,40]),x0(e,72,60,112,112,`#6e7378`,6,0,0),S0(e,72,60,112,112,8)},e=>{_0(e,`#8a6a32`,.08,.95);let t=e.c.createLinearGradient(0,0,0,Q);t.addColorStop(0,`#e0c07a`),t.addColorStop(.5,`#a9843e`),t.addColorStop(1,`#7c5e28`),$(e.c,t,0,0,Q,Q),x0(e,0,0,Q,Q,`#5c4520`,5,1,0),$(e.c,`#5c4520`,0,238,Q,18),$(e.e,`rgb(89,70,42)`,6,6,244,226)},e=>{_0(e,`#a5a29b`,.95),$(e.c,`#1a1b1d`,0,90,Q,120),$(e.c,`#2a2b2e`,0,90,Q,14),$(e.c,`#9a978f`,0,160,Q,10),$(e.c,`#b3b0a8`,0,76,Q,14),$(e.c,`#8c8982`,120,90,16,120),$(e.p,g0(.95,0),0,0,Q,Q)},e=>{_0(e,`#5e3a2a`,.92),v0(e,[`#5e3a2a`,`#6b4331`,`#553425`,`#704a36`],`#9c8e80`);for(let t of[40,160])b0(e,t,44,80,150,[26,28,32]),x0(e,t,44,80,150,`#e4ded2`,6,0,1),$(e.c,`#d8cdb8`,t-6,32,92,10),C0(e,t-6,194,92,7,`#d8cdb8`);e.c.strokeStyle=`#141414`,e.c.lineWidth=4,$(e.c,`#1b1b1b`,0,214,Q,8),e.c.beginPath(),e.c.moveTo(0,182),e.c.lineTo(Q,182),e.c.stroke();for(let t=8;t<Q;t+=20)e.c.beginPath(),e.c.moveTo(t,182),e.c.lineTo(t,214),e.c.stroke();e.c.lineWidth=3,e.c.beginPath(),e.c.moveTo(150,222),e.c.lineTo(230,256),e.c.moveTo(166,222),e.c.lineTo(246,256),e.c.stroke(),$(e.e,`#000`,0,178,Q,46)},e=>{_0(e,`#6d3b2a`,.92),v0(e,[`#6d3b2a`,`#7a4430`,`#633424`,`#80492f`],`#a89684`,40,8),b0(e,40,40,176,190,[28,30,30]),x0(e,40,90,176,140,`#2a2d2b`,6,3,3),w0(e.c,40,40,176,50,`#6d3b2a`),w0(e.e,40,40,176,50,`#000`),e.c.strokeStyle=`#4e2a1e`,e.c.lineWidth=12,e.c.beginPath(),e.c.ellipse(128,128,94,52,0,Math.PI,0),e.c.stroke(),C0(e,32,230,192,8,`#8f8172`)}],D0=[`CAFE`,`BAKERY`,`BOOKS`,`FLOWERS`,`DELI`,`PHARMACY`,`NOODLES`,`RECORDS`,`BIKES`,`TAILOR`,`MARKET`,`PIZZA`];function O0(e,t){_0(e,[`#2b2e33`,`#5a3b2a`,`#c8bfae`,`#3a4a3e`,`#e0ddd5`,`#4a5060`][t],.8),t===2&&y0(e,`#cfc6b4`,`#b0a690`,4,2),t===5&&v0(e,[`#4a5162`,`#555c6e`,`#434a5a`],`#8e9198`,24,6),$(e.c,[`#1d4f7a`,`#8a2c22`,`#2e5a3e`,`#c59a2c`,`#202326`,`#6a3a7a`][t],8,8,240,46),e.c.fillStyle=t===3?`#1b1b1b`:`#f3efe4`,e.c.font=`bold 30px Barlow Condensed, Arial Narrow, sans-serif`,e.c.textAlign=`center`,e.c.textBaseline=`middle`;let n=D0[Math.floor(e.r()*D0.length)];if(e.c.fillText(n,Q/2,32),e.e.fillStyle=`rgb(120,110,90)`,e.e.font=e.c.font,e.e.textAlign=`center`,e.e.textBaseline=`middle`,e.e.fillText(n,Q/2,32),t===3){$(e.c,`#8d9196`,20,66,216,186);for(let t=66;t<252;t+=6)$(e.c,`rgba(0,0,0,0.25)`,20,t,216,2);$(e.p,g0(.5,.7),20,66,216,186);return}if(t===2){b0(e,40,70,176,186,[36,30,24],.1,.3),w0(e.c,40,64,176,60,`#cfc6b4`),w0(e.e,40,64,176,60,`#000`),x0(e,40,124,176,132,`#2a2622`,6,1,0);return}let r=t%2==0;b0(e,16,66,r?150:224,186,[34,30,26],.08,.3),x0(e,16,66,r?150:224,186,t===1?`#3b2618`:`#1d1f22`,8,r?1:2,0),r&&($(e.c,t===4?`#2c6aa0`:`#3b2618`,178,76,62,180),b0(e,188,90,42,80,[30,30,30]),$(e.c,`#c9b37a`,222,170,8,4)),$(e.c,`rgba(0,0,0,0.35)`,16,226,r?150:224,26)}function k0(e,t,n){_0(e,t,.9);for(let t=0;t<Q;t+=64)$(e.c,n,t,0,32,Q);$(e.c,`rgba(0,0,0,0.25)`,0,236,Q,20)}function A0(e,t,n){if(_0(e,t,.95),n)for(let t=0;t<1800;t++)$(e.c,`rgba(${e.r()<.5?`0,0,0`:`255,255,255`},${.08+e.r()*.12})`,e.r()*Q,e.r()*Q,2,2);else{for(let t=0;t<Q;t+=64)$(e.c,`rgba(0,0,0,0.25)`,0,t,Q,3);$(e.c,`#6c6f72`,40,40,50,50),$(e.c,`#5a5d60`,170,150,40,70)}}function j0(e){_0(e,`#6f6e6a`,.9),$(e.c,`#2e2f31`,0,226,Q,30),$(e.c,`#d9dbd6`,0,120,Q,106);for(let t=0;t<Q;t+=16)$(e.c,`rgba(0,0,0,0.12)`,t,120,1.5,106);for(let t=120;t<226;t+=16)$(e.c,`rgba(0,0,0,0.12)`,0,t,Q,1.5);$(e.p,g0(.35,0),0,120,Q,106),$(e.c,`#e6b422`,0,112,Q,8);let t=e.c.createLinearGradient(0,Q,0,120);t.addColorStop(0,`rgba(20,18,16,0.5)`),t.addColorStop(1,`rgba(20,18,16,0)`),e.c.fillStyle=t,e.c.fillRect(0,120,Q,136)}function M0(e,t,n){if(_0(e,t,.92),n){for(let t=0;t<Q;t+=64)$(e.c,`rgba(0,0,0,0.22)`,0,t,Q,2);for(let t=0;t<Q;t+=128)$(e.c,`rgba(0,0,0,0.22)`,t,0,2,Q)}for(let t=0;t<30;t++)$(e.c,`rgba(30,28,25,${.04+e.r()*.08})`,e.r()*Q,0,2+e.r()*6,Q)}var N0=null,P0=0;function F0(){if(P0++,N0)return N0;let e=Q*8,t=Q*4,[n,r]=c1(e,t),[i,a]=c1(e,t),[o,s]=c1(e,t),c=d1(2026),l=(e,t,i=.08)=>{let o=e%8*Q,l=Math.floor(e/8)*Q;for(let e of[r,a,s])e.save(),e.translate(o,l),e.beginPath(),e.rect(0,0,Q,Q),e.clip();t({c:r,p:a,e:s,r:c});for(let e of[r,a,s])e.restore();if(i>0){let[t,a]=c1(Q,Q);a.drawImage(n,o,l,Q,Q,0,0,Q,Q),p1(a,Q,Q,i,100+e,[32,8]),r.drawImage(t,o,l)}};E0.forEach((e,t)=>l(t,[2,3,6,10].includes(t)?T0(e,.45):e));for(let e=0;e<6;e++)l(18+e,t=>O0(t,e));l(24,e=>k0(e,`#a8322a`,`#efe8dc`),.05),l(25,e=>k0(e,`#2e5a3e`,`#e8e4d6`),.05),l(26,e=>A0(e,`#55575a`,!0),.1),l(27,e=>A0(e,`#3c3e41`,!1),.1),l(28,j0,.06),l(29,e=>M0(e,`#a19d95`,!0),.12),l(30,e=>M0(e,`#4c4c4a`,!1),.12),l(31,e=>M0(e,`#8a8780`,!1),.1);let u=u1(n),d=u1(i,!1),f=u1(o);for(let e of[u,d,f])e.wrapS=e.wrapT=vn,e.anisotropy=8;return N0={map:u,pbr:d,emissive:f},N0}function I0(){P0=Math.max(0,P0-1),P0===0&&N0&&(N0.map.dispose(),N0.pbr.dispose(),N0.emissive.dispose(),N0=null)}function L0(){let[e,t]=c1(256,256),n=d1(77);t.fillStyle=`#77797b`,t.fillRect(0,0,256,256);for(let e=0;e<4;e++)for(let r=0;r<4;r++){let i=108+Math.floor(n()*22);t.fillStyle=`rgb(${i},${i+1},${i+3})`,t.fillRect(r*64+1.5,e*64+1.5,61,61),n()<.15&&(t.strokeStyle=`rgba(40,40,40,0.5)`,t.lineWidth=1,t.beginPath(),t.moveTo(r*64+n()*64,e*64),t.lineTo(r*64+n()*64,(e+1)*64),t.stroke())}for(let e=0;e<14;e++)t.fillStyle=`rgba(30,30,28,${.05+n()*.08})`,t.beginPath(),t.ellipse(n()*256,n()*256,4+n()*14,3+n()*10,n()*3,0,Math.PI*2),t.fill();return p1(t,256,256,.12,78,[32,8]),u1(e)}function R0(){let[e,t]=c1(64,256);t.fillStyle=`#a7a7a3`,t.fillRect(0,0,64,256);for(let e=0;e<256;e+=64)t.fillStyle=`rgba(0,0,0,0.4)`,t.fillRect(0,e,64,2);return p1(t,64,256,.18,79,[16,4]),u1(e)}function z0(e){let[t,n]=c1(512,256);n.clearRect(0,0,512,256);let r=(e,t,r,i)=>{n.fillStyle=i,n.beginPath(),n.arc(e,t,r,0,Math.PI*2),n.fill()},i=(e,t,r,i,a=!1)=>{n.fillStyle=i,n.beginPath();let o=a?-1:1;n.moveTo(e,t-o*r),n.lineTo(e+r*.95,t+o*r*.7),n.lineTo(e-r*.95,t+o*r*.7),n.closePath(),n.fill()},a=(e,t,r,i,a)=>{n.fillStyle=a,n.font=`bold ${i}px Barlow Condensed, Arial Narrow, sans-serif`,n.textAlign=`center`,n.textBaseline=`middle`,n.fillText(e,t,r+2)};for(let t=0;t<8;t++){let o=t%4*128+64,s=Math.floor(t/4)*128+64;if(e){let e=`#8b8f94`;n.fillStyle=e,t===3||t===6?n.fillRect(o-60,s-60,120,120):t===4?i(o,s,60,e):t===7?i(o,s,60,e,!0):r(o,s,60,e)}else switch(t){case 0:case 1:r(o,s,60,`#c8231c`),r(o,s,60*.78,`#f4f2ec`),a(t===0?`30`:`50`,o,s,54,`#151515`);break;case 2:r(o,s,60,`#c8231c`),n.fillStyle=`#f4f2ec`,n.fillRect(o-39.6,s-9.6,79.2,19.2);break;case 3:n.fillStyle=`#f4f2ec`,n.fillRect(o-60,s-60,120,120),n.fillStyle=`#1f5aa6`,n.fillRect(o-60+5,s-60+5,110,110),a(`P`,o,s,80,`#f4f2ec`);break;case 4:i(o,s,60,`#c8231c`),i(o,s+3,42,`#f4f2ec`),n.strokeStyle=`#151515`,n.lineWidth=7,n.beginPath(),n.moveTo(o-8,s+24),n.quadraticCurveTo(o-10,s-4,o+10,s-10),n.stroke();break;case 5:r(o,s,60,`#1f5aa6`),n.strokeStyle=`#f4f2ec`,n.lineWidth=10,n.beginPath(),n.moveTo(o-18,s-18),n.lineTo(o+14,s+14),n.stroke(),n.fillStyle=`#f4f2ec`,n.beginPath(),n.moveTo(o+24,s+24),n.lineTo(o+22,s-4),n.lineTo(o-4,s+22),n.closePath(),n.fill();break;case 6:n.fillStyle=`#f4f2ec`,n.fillRect(o-60,s-60,120,120),n.fillStyle=`#1f5aa6`,n.fillRect(o-60+5,s-60+5,110,110),i(o,s,45,`#f4f2ec`),n.fillStyle=`#151515`,n.beginPath(),n.arc(o+2,s-14,6,0,Math.PI*2),n.fill(),n.fillRect(o-3,s-6,8,22);for(let e=0;e<4;e++)n.fillRect(o-26+e*14,s+22,9,5);break;case 7:i(o,s,60,`#c8231c`,!0),i(o,s-3,60*.68,`#f4f2ec`,!0)}}return u1(t,!0,!1)}var B0=4.2,V0=1.4,H0=.15,U0=.3,W0=7.6,G0=.75,K0=26,q0=180,J0=760,Y0=(e=0,t=0,n=0)=>new W(e,t,n),X0=Y0(0,1,0),Z0=class{pos=[];nor=[];uv=[];tile=[];seed=[];idx=[];n=Y0();a=Y0();b=Y0();quad(e,t,n,r,i){this.a.subVectors(e[1],e[0]),this.b.subVectors(e[3],e[0]),this.n.crossVectors(this.a,this.b),this.n.lengthSq()<1e-10&&(this.a.subVectors(e[2],e[1]),this.b.subVectors(e[0],e[1]),this.n.crossVectors(this.a,this.b)),this.n.normalize();let a=[0,1,2,3];i&&this.n.dot(i)<0&&(a=[3,2,1,0],this.n.negate());let o=this.pos.length/3;for(let i of a){let a=e[i];this.pos.push(a.x,a.y,a.z),this.nor.push(this.n.x,this.n.y,this.n.z),this.uv.push(t[i][0],t[i][1]),this.tile.push(n),this.seed.push(r)}this.idx.push(o,o+1,o+2,o,o+2,o+3)}tri(e,t,n,r,i){this.quad([e[0],e[1],e[2],e[2]],[t[0],t[1],t[2],t[2]],n,r,i)}get empty(){return this.idx.length===0}build(){let e=new Fo;return e.setAttribute(`position`,new Co(this.pos,3)),e.setAttribute(`normal`,new Co(this.nor,3)),e.setAttribute(`uv`,new Co(this.uv,2)),e.setAttribute(`tile`,new Co(this.tile,1)),e.setAttribute(`seed`,new Co(this.seed,1)),e.setIndex(this.idx),e.computeBoundingSphere(),e.computeBoundingBox(),e}};function Q0(e){let t=F0(),n=e.lampsOn?e.sky?.8:1.5:0,r={value:e.lampsOn?e.sky?.42:.55:0},i=new J({map:t.map,roughnessMap:t.pbr,metalnessMap:t.pbr,emissiveMap:t.emissive,emissive:new K(0xffffff).multiplyScalar(n),roughness:1,metalness:1,side:2,envMapIntensity:.9});return i.onBeforeCompile=e=>{e.uniforms.litShare=r,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute float tile;
attribute float seed;
varying vec2 vMod;
varying float vTile;
varying float vSeed;`).replace(`#include <uv_vertex>`,`#include <uv_vertex>
vMod = uv; vTile = tile; vSeed = seed;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec2 vMod;
varying float vTile;
varying float vSeed;
uniform float litShare;
vec2 cityUv() {
  vec2 f = clamp(fract(vMod), 0.004, 0.996);
  float ti = floor(vTile + 0.5);
  float r = floor((ti + 0.5) / 8.0);
  float c = ti - r * 8.0;
  return vec2((c + f.x) / 8.0, (3.0 - r + f.y) / 4.0);
}`).replace(`#include <map_fragment>`,`vec2 cUv = cityUv();
vec2 cGx = dFdx(vMod) / vec2(8.0, 4.0);
vec2 cGy = dFdy(vMod) / vec2(8.0, 4.0);
diffuseColor *= textureGrad(map, cUv, cGx, cGy);`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = roughness * textureGrad(roughnessMap, cUv, cGx, cGy).g;`).replace(`#include <metalnessmap_fragment>`,`float metalnessFactor = metalness * textureGrad(metalnessMap, cUv, cGx, cGy).b;`).replace(`#include <emissivemap_fragment>`,`{
  float ti = floor(vTile + 0.5);
  // Integer inputs only: an interpolated seed differs in the last bits across a face, and sin() of a large
  // argument turns that into per-pixel noise.
  vec2 cell = mod(floor(vec2(vMod.x / 3.0, vMod.y)), 64.0) + floor(vSeed + 0.5);
  float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
  float lit = (ti >= 18.0 && ti < 24.0) ? 1.0 : step(h, litShare);
  totalEmissiveRadiance *= textureGrad(emissiveMap, cUv, cGx, cGy).rgb * lit;
}`)},i.customProgramCacheKey=()=>`apex-city-atlas`,i}function $0(e,t){let n=f0[t.design],r=Y0(-t.n.z,0,t.n.x),i=t.o.clone().addScaledVector(r,-t.w/2),a=t.o.clone().addScaledVector(r,t.w/2),o=i.clone().addScaledVector(t.n,t.d),s=a.clone().addScaledVector(t.n,t.d),c=(e,t)=>e.clone().addScaledVector(X0,t),l=t.store>=0?h0:0,u=(t.h-l)/n.mh,d=(r,i,a)=>{let o=Math.max(1,Math.round(a/n.mw));if(e.quad([c(r,l),c(i,l),c(i,t.h),c(r,t.h)],[[0,0],[o,0],[o,u],[0,u]],t.design,t.seed),t.store>=0){let n=Math.max(1,Math.round(a/m0));e.quad([r,i,c(i,l),c(r,l)],[[0,0],[n,0],[n,.999],[0,.999]],t.store,t.seed)}};d(i,a,t.w),d(a,s,t.d),d(o,i,t.d),t.back&&d(s,o,t.w);let f=t.h>60?27:t.seed%2==0?26:31;if(e.quad([c(i,t.h),c(a,t.h),c(s,t.h),c(o,t.h)],[[0,0],[t.w/8,0],[t.w/8,t.d/8],[0,t.d/8]],f,t.seed),t.cornice){let n=t.n.clone().multiplyScalar(-.6),o=c(i,t.h-.8).addScaledVector(r,-.3),s=c(a,t.h-.8).addScaledVector(r,.3),l=o.clone().add(n),u=s.clone().add(n),d=(t.w+.6)/4;e.quad([l,u,c(u,.8),c(l,.8)],[[0,0],[d,0],[d,.2],[0,.2]],29,t.seed,t.n.clone().negate()),e.quad([o,s,u,l],[[0,0],[d,0],[d,.15],[0,.15]],29,t.seed,Y0(0,-1,0)),e.quad([c(l,.8),c(u,.8),c(s,.8),c(o,.8)],[[0,0],[d,0],[d,.15],[0,.15]],29,t.seed,X0)}if(t.awning>=0&&t.store>=0){let n=t.w*.08,o=c(i,h0-.3).addScaledVector(r,n).addScaledVector(t.n,-.05),s=c(a,h0-.3).addScaledVector(r,-n).addScaledVector(t.n,-.05),l=o.clone().addScaledVector(t.n,-1.7).addScaledVector(X0,-.85),u=s.clone().addScaledVector(t.n,-1.7).addScaledVector(X0,-.85),d=Math.max(1,Math.round((t.w-2*n)/2.6));e.quad([l,u,s,o],[[0,.05],[d,.05],[d,.95],[0,.95]],t.awning,t.seed,X0)}}var ev=class{cell;cells=new Map;pts=[];constructor(e,t=24){this.cell=t;let n=B();for(let r=0;r<e.length;r+=3){V(e,r,n);let i=this.pts.length/3;this.pts.push(n.px,n.pz,r);let a=this.key(Math.floor(n.px/t),Math.floor(n.pz/t)),o=this.cells.get(a);o||this.cells.set(a,o=[]),o.push(i)}}key(e,t){return`${e},${t}`}dist(e,t,n=72){let r=Math.ceil(n/this.cell),i=Math.floor(e/this.cell),a=Math.floor(t/this.cell),o=n*n;for(let n=i-r;n<=i+r;n++)for(let i=a-r;i<=a+r;i++){let r=this.cells.get(this.key(n,i));if(r)for(let n of r){let r=this.pts[n*3]-e,i=this.pts[n*3+1]-t,a=r*r+i*i;a<o&&(o=a)}}return Math.sqrt(o)}};function tv(e,t,n){V(e,t,n);let r=Y0(n.tx,0,n.tz).normalize(),i=Y0(n.rx,0,n.rz).normalize();return{p:Y0(n.px,n.py,n.pz),t:r,r:i,hw:n.width/2}}function nv(e,t,n,a,o,s=[]){let c=[],l=B(),u=new i(Math.round(t.length)*31+5),d=t.length,f=new ev(t),p=t.tunnels,m=(e,n=0)=>ke(t,p,e,n),h=e=>{let t=0;for(let n of p){let i=r(n.s0,e,d),a=r(e,n.s1,d),o=Math.min(i,a);t=Math.max(t,Mi.clamp((o+4)/8,0,1))}return Mi.lerp(B0,V0,t)};{let n={pos:[],uv:[],idx:[]},r={pos:[],uv:[],idx:[]},i=Math.ceil(d/2),o=[e=>[e-.45,.006,e,.006],e=>[e,0,e,H0],e=>[e,H0,e+U0,H0],(e,t)=>[e+t,H0,e+t,-.4]],s=(e,t)=>[e+U0,H0,e+t,H0],u=(e,n,r,a,o,s)=>{let c=-1;for(let u=0;u<=i;u++){let f=u*d/i,p=tv(t,f%d,l),m=h(f%d),[g,_,v,y]=n(p.hw,m),b=p.p.clone().addScaledVector(p.r,r*g).addScaledVector(X0,_),x=p.p.clone().addScaledVector(p.r,r*v).addScaledVector(X0,y),S=f/o,C=e.pos.length/3;e.pos.push(b.x,b.y,b.z,x.x,x.y,x.z);let w=s?r*g/a:0,T=s?r*v/a:1;e.uv.push(w,S,T,S),c>=0&&e.idx.push(c,c+1,C+1,c,C+1,C),c=C}};for(let e of[1,-1]){for(let t of o)u(r,t,e,1,4,!1);u(n,s,e,4.8,4.8,!0)}let f=e=>{let t=new Fo;return t.setAttribute(`position`,new Co(e.pos,3)),t.setAttribute(`uv`,new Co(e.uv,2)),t.setIndex(e.idx),t.computeVertexNormals(),t},p=L0(),m=R0(),g=new J({map:p,roughness:a.lampsOn&&!a.sky?.55:.9,side:2,envMapIntensity:.5}),_=new J({map:m,roughness:.75,side:2,envMapIntensity:.5}),v=f(n),y=f(r),b=new q(v,g),x=new q(y,_);b.receiveShadow=x.receiveShadow=!0,e.add(b,x),c.push(p,m,g,_,v,y)}let g=new Map,_=(e,t)=>{let n=Math.floor(e/q0),r=Math.floor(t/q0),i=`${n},${r}`,a=g.get(i);return a||g.set(i,a={geo:new Z0,cx:(n+.5)*q0,cz:(r+.5)*q0}),a.geo},v=[],y=[],b=-1,x=()=>{if(!y.length){y=Array.from({length:p0},(e,t)=>t);for(let e=y.length-1;e>0;e--){let t=u.int(e+1);[y[e],y[t]]=[y[t],y[e]]}y[y.length-1]===b&&y.reverse()}return b=y.pop(),b},S=(e,t,n,r,i,a)=>{let o=f0[i],s=!a&&!o.lobby&&!o.dark?18+u.int(6):-1,c=s>=0?h0:0,l=Math.round(u.range(o.floors[0],o.floors[1]+.99));return{o:e,n:t,w:n,d:r,h:c+Math.max(2,l)*o.mh,design:i,store:s,seed:u.int(64),back:a,awning:s>=0&&u.chance(.35)?24+u.int(2):-1,cornice:!!o.cornice}},C=e=>{let t=_(e.o.x+e.n.x*e.d*.5,e.o.z+e.n.z*e.d*.5);$0(t,e);let n=f0[e.design];if(e.h>55&&u.chance(.45)&&e.w>14&&e.d>14){let r=e.o.clone().addScaledVector(e.n,3).addScaledVector(X0,e.h),i=Math.round(u.range(2,6))*n.mh;$0(t,{...e,o:r,w:e.w-6,d:e.d-6,h:i,store:-1,awning:-1,cornice:!1}),v.push(r.clone().addScaledVector(e.n,(e.d-6)/2).addScaledVector(X0,i))}else e.h>45&&v.push(e.o.clone().addScaledVector(e.n,e.d/2).addScaledVector(X0,e.h))};for(let e of[1,-1]){let n=u.range(0,8);for(;n<d-4;){let i=u.range(11,28),a=p.find(e=>r(e.s0,n+i,d)>-1&&r(n,e.s1,d)>-1);if(a){let e=r(n,a.s0,d)-.5;if(e<7){n=n+Math.max(0,r(n,a.s1,d))+.5;continue}i=e}if(n+i>d&&(i=d-n),i<5)break;let o=tv(t,n+i/2,l),s=o.hw+B0+.15,c=o.r.clone().multiplyScalar(e),m=o.p.clone().addScaledVector(c,s);m.y=o.p.y;let h=Y0(-c.z,0,c.x);for(let e=0;e<4;e++){let e=m.clone().addScaledVector(h,-i/2),t=m.clone().addScaledVector(h,i/2),n=Math.min(f.dist(e.x,e.z),f.dist(t.x,t.z),f.dist(m.x,m.z));if(n>=s-.25)break;m.addScaledVector(c,s-n)}let g=u.range(14,30);for(;g>6;g-=2){let e=m.clone().addScaledVector(h,-i/2).addScaledVector(c,g),t=m.clone().addScaledVector(h,i/2).addScaledVector(c,g),n=m.clone().addScaledVector(c,g);if(Math.min(f.dist(e.x,e.z),f.dist(t.x,t.z),f.dist(n.x,n.z))>=s)break}C(S(m,c,i+.4,g,x(),!1)),n+=i,u.chance(.06)&&(n+=u.range(2.5,4))}}{let e=new to;for(let n=0;n<d;n+=20)V(t,n,l),e.expandByPoint(Y0(l.px,0,l.pz));e.expandByScalar(300);for(let t=e.min.x;t<e.max.x;t+=38)for(let n=e.min.z;n<e.max.z;n+=38){if(!u.chance(.85*Math.min(1,o.scenery+.3)))continue;let e=t+u.range(-5,5),r=n+u.range(-5,5),i=u.range(18,32),a=u.range(18,32);if(f.dist(e,r,90)<48.2+Math.hypot(i,a)/2)continue;let s=u.range(-.25,.25)+(u.chance(.5)?0:Math.PI/2),c=Y0(Math.cos(s),0,Math.sin(s));C(S(Y0(e,0,r).addScaledVector(c,-a/2),c,i,a,x(),!0))}}let w=[],T=new Z0;for(let e of p){s.push({s:e.s0,d:0,size:2},{s:e.s1%d,d:0,size:2});let n=f0[4],i=9*n.mh,a=r(e.s0,e.s1,d),o=(e,t,n)=>{let r=n/18*Math.PI,i=Math.cos(r),a=Math.sin(r);return[e*Math.sign(i)*Math.abs(i)**+G0,t*Math.abs(a)**+G0]},c=(e,t,n)=>e.p.clone().addScaledVector(e.r,t).addScaledVector(X0,n),u=Math.ceil(a/2),f=null;for(let r=0;r<=u;r++){let s=tv(t,(e.s0+r/u*a)%d,l),p=s.hw+V0,m=s.hw+B0+K0;if(f){let e=f.f,t=e.hw+V0,r=e.hw+B0+K0,l=f.s/4,d=(f.s+a/u)/4;for(let n=0;n<18;n++){let[r,i]=o(t,W0,n),[a,u]=o(t,W0,n+1),[f,m]=o(p,W0,n),[h,g]=o(p,W0,n+1),_=c(s,0,W0*.4),v=[c(e,r,i),c(e,a,u),c(s,h,g),c(s,f,m)],y=v[0].clone().add(v[2]).multiplyScalar(.5),b=e=>Math.min(.999,(e<=9?e:18-e)/9),x=n>=6&&n<12?30:28;rv(T,v,[[l,b(n)],[l,b(n+1)],[d,b(n+1)],[d,b(n)]],x,_.sub(y))}for(let t of[1,-1]){let o=c(e,t*r,0),l=c(s,t*m,0),d=f.s/n.mw,p=(f.s+a/u)/n.mw,h=i/n.mh;rv(T,[o,l,l.clone().setY(l.y+i),o.clone().setY(o.y+i)],[[d,0],[p,0],[p,h],[d,h]],4,s.r.clone().multiplyScalar(t))}rv(T,[c(e,-r,i),c(e,r,i),c(s,m,i),c(s,-m,i)],[[0,f.s/8],[r/4,f.s/8],[m/4,(f.s+2)/8],[0,(f.s+2)/8]],27,X0)}if(r%2==0&&r>0&&r<u)for(let e of[7,11]){let[t,n]=o(p-.15,7.449999999999999,e),r=new G().makeBasis(s.r,X0,s.t.clone().negate()).setPosition(c(s,t,n));w.push(r)}f={f:s,s:r/u*a}}for(let[r,a]of[[e.s0,-1],[e.s1,1]]){let e=tv(t,r%d,l),s=e.hw+V0,u=e.hw+B0+K0,f=e.t.clone().multiplyScalar(a),p=e=>e/n.mw,m=e=>e/n.mh,h=(e,t)=>{let n=Math.abs(e)>1e-6?u/Math.abs(e):1/0,r=t>1e-6?i/t:1/0,a=Math.min(n,r);return[e*a,t*a]},g=e=>Math.abs(Math.abs(e)-u)<.001?e>0?0:2:1;for(let t=0;t<18;t++){let[n,r]=o(s,W0,t),[a,l]=o(s,W0,t+1),[d,_]=h(n,r),[v,y]=h(a,l),b=(t,n)=>c(e,t,n);rv(T,[b(n,r),b(a,l),b(v,y),b(d,_)],[[p(n),m(r)],[p(a),m(l)],[p(v),m(y)],[p(d),m(_)]],4,f);let x=g(d),S=g(v);if(x!==S){let e=x===0||S===0?u:-u;T.tri([b(d,_),b(e,i),b(v,y)],[[p(d),m(_)],[p(e),m(i)],[p(v),m(y)]],4,0,f)}let[C,w]=o(s+1.1,8.6,t),[E,D]=o(s+1.1,8.6,t+1),O=(t,n,r)=>c(e,t,n).addScaledVector(f,r),k=Math.hypot(a-n,l-r)/4,A=[[0,0],[k,0],[k,.28],[0,.28]];rv(T,[O(n,r,.5),O(a,l,.5),O(E,D,.5),O(C,w,.5)],A,29,f);let j=c(e,0,W0*.4),M=O((n+a)/2,(r+l)/2,.25);rv(T,[O(n,r,0),O(a,l,0),O(a,l,.5),O(n,r,.5)],A,29,j.clone().sub(M));let N=O((C+E)/2,(w+D)/2,.25);rv(T,[O(C,w,0),O(E,D,0),O(E,D,.5),O(C,w,.5)],A,29,N.sub(j))}v.push(c(e,0,i))}}let E=Q0(a);c.push(E,{dispose:I0});let D=[];for(let t of g.values()){if(t.geo.empty)continue;let n=t.geo.build(),r=new q(n,E);r.castShadow=!0,r.receiveShadow=!0,r.matrixAutoUpdate=!1,e.add(r),c.push(n);let i=n.boundingBox,a=i.getCenter(Y0());D.push({mesh:r,cx:a.x,cz:a.z,r:Math.hypot(i.max.x-i.min.x,i.max.z-i.min.z)/2})}if(!T.empty){let t=T.build(),n=new q(t,E);n.castShadow=!0,n.receiveShadow=!0,e.add(n),c.push(t)}if(w.length){let t=new mc(.35,.08,1.6),n=new ps({color:new K(0xfff1d6).multiplyScalar(3.2),toneMapped:!1}),r=new Is(t,n,w.length);w.forEach((e,t)=>r.setMatrixAt(t,e)),e.add(r),c.push(t,n)}{let n=Y0();for(let e=0;e<d;e+=50)V(t,e,l),n.x+=l.px,n.z+=l.pz;n.multiplyScalar(50/d);let r=new Rl(4e3,4e3).rotateX(-Math.PI/2).translate(n.x,-.03,n.z),i=new J({color:a.lampsOn?2829358:5592922,roughness:1}),s=new q(r,i);s.receiveShadow=!0,e.add(s),c.push(r,i);let f=[],p=new to;for(let e=0;e<d;e+=20)V(t,e,l),p.expandByPoint(Y0(l.px,0,l.pz));let m=Math.max(p.max.x-p.min.x,p.max.z-p.min.z)/2;for(let e=0;e<Math.round(70*o.scenery)+12;e++){let e=u.range(0,Math.PI*2),t=m+u.range(420,1100),r=u.range(26,48);f.push({x:n.x+Math.cos(e)*t,z:n.z+Math.sin(e)*t,h:u.range(90,300),w:r,d:r*u.range(.7,1.3)})}v.push(...e0(e,u,f,-.03,a.lampsOn?.35:.03,a.lampsOn?1.3:0,c))}let O=[],k=(e,n,i)=>{if(m(e,6)||Math.abs(r(0,e,d))<12)return!1;for(let n of t.checkpoints)if(Math.abs(r(n,e,d))<4)return!1;for(let t of O)if(t.side===n&&Math.abs(r(t.s,e,d))<t.r+i)return!1;return!0},A=(e,t,n)=>{O.push({s:e,side:t,r:n})},j=new G,M=(e,n,r=H0,i=0,a=1)=>{let o=tv(t,e,l),s=new G().makeBasis(o.r,X0,o.t.clone().negate());return i&&s.multiply(j.makeRotationY(i)),a!==1&&s.scale(Y0(a,a,a)),s.setPosition(o.p.clone().addScaledVector(o.r,n).addScaledVector(X0,r))},N=(t,n,r,i=!0)=>{if(c.push(t),!r.length)return null;let a=new Is(t,n,r.length);return r.forEach((e,t)=>a.setMatrixAt(t,e)),a.castShadow=i,a.receiveShadow=!0,e.add(a),a},P=new J({color:n.steel,metalness:.6,roughness:.5}),ee=new J({color:0x9aa0a6,metalness:.7,roughness:.45});c.push(P,ee);let F=e=>(V(t,e,l),l.width/2),te=[];for(let e=140;e<d-140&&te.length<5;e+=37)V(t,e,l),Math.abs(l.curvR)>.004||m(e,30)||l.flags&L.RAMP||t.jumps.some(t=>Math.abs(r(t.s,e,d))<60)||te.some(t=>Math.abs(r(t,e,d))<380)||te.push(e);{let n={pos:[],idx:[]};for(let e of te){let r=F(e);for(let i=-r+.9;i<r-.6;i+=1.1){let r=n.pos.length/3;for(let[r,a]of[[-1.6,0],[-1.6,.55],[1.6,.55],[1.6,0]]){let o=tv(t,e+r,l),s=o.p.clone().addScaledVector(o.r,i+a).addScaledVector(X0,.014);n.pos.push(s.x,s.y,s.z)}n.idx.push(r,r+1,r+2,r,r+2,r+3)}for(let t of[1,-1])A(e,t,6)}if(n.idx.length){let t=new Fo;t.setAttribute(`position`,new Co(n.pos,3)),t.setIndex(n.idx),t.computeVertexNormals();let r=new J({color:0xd9d7d0,roughness:.7,side:2,polygonOffset:!0,polygonOffsetFactor:-2}),i=new q(t,r);i.receiveShadow=!0,e.add(i),c.push(t,r)}}let ne=[],re=[],ie=[];for(let e of[1,-1])for(let t=e>0?8:23;t<d-6;t+=30){if(!k(t,e,2))continue;A(t,e,2);let n=F(t),r=M(t,e*(n+.75));ne.push(r),s.push({s:t,d:e*(n+.75),size:0}),re.push(Y0(0,4.35,0).applyMatrix4(r)),ie.push(M(t,e*(n-1.2),.03))}{let t=qg([new gc(.17,.22,.7,10).translate(0,.35,0),new gc(.06,.09,3.6,8).translate(0,2.4,0),new gc(.12,.07,.18,8).translate(0,4.08,0),new gc(.06,.34,.3,4).rotateY(Math.PI/4).translate(0,4.78,0),new zl(.06,8,6).translate(0,4.98,0)]),n=new gc(.27,.17,.5,4,1).rotateY(Math.PI/4).translate(0,4.4,0),r=a.lampsOn,i=new J({color:r?0xffffff:0xcfd4d6,emissive:r?new K(0xffc274).multiplyScalar(4):new K(0),roughness:.15,metalness:.1,transparent:!r,opacity:r?1:.75});if(c.push(i),N(t,P,ne),N(n,i,ne,!1),r&&re.length){let t=C1(),n=new Fo().setFromPoints(re),r=new nc({color:new K(0xffc98a).multiplyScalar(1.4),map:t,size:2.2,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1});e.add(new sc(n,r));let i=new Rl(10,10).rotateX(-Math.PI/2),a=new ps({map:t,color:new K(0xffc07a).multiplyScalar(.32),transparent:!0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-3}),o=N(i,a,ie,!1);o&&(o.renderOrder=1),c.push(t,n,r,a)}}let I=Array.from({length:8},()=>[]),ae=[],oe=(e,t,n)=>{let r=t*(F(e)+.5);ae.push(M(e,r)),n.forEach((t,n)=>I[t].push(M(e,r,2.4499999999999997-n*.78)))};for(let e of te)for(let t of[1,-1])oe(e-8,t,[6]);for(let e of[1,-1]){let n=u.range(10,40);for(;n<d-10;){if(k(n,e,1.5)){A(n,e,1.5),V(t,(n+40)%d,l);let r=[Math.abs(l.curvR)>.011&&u.chance(.6)?4:[0,1,2,3,3,5,7][u.int(7)]];u.chance(.22)&&r.push([0,1,3,5][u.int(4)]),oe(n,e,r)}n+=u.range(24,60)}}{let e=z0(!0),t=z0(!1),n=new J({map:t,alphaTest:.5,roughness:.45,metalness:.1,emissive:new K(0xffffff),emissiveMap:t,emissiveIntensity:a.lampsOn?.12:0}),r=new J({map:e,alphaTest:.5,roughness:.6,metalness:.4});c.push(e,t,n,r);for(let e=0;e<8;e++){let t=e%4,i=Math.floor(e/4),a=e=>{let n=new Rl(.72,.72),r=n.attributes.uv;for(let n=0;n<r.count;n++){let a=e?1-r.getX(n):r.getX(n);r.setXY(n,(t+a)/4,(1-i+r.getY(n))/2)}return e&&n.rotateY(Math.PI),n.translate(0,0,e?-.012:.012),n};N(a(!1),n,I[e]),N(a(!0),r,I[e])}N(new gc(.035,.035,2.75,6).translate(0,1.375,0),ee,ae)}{let e=[],t=[];for(let n of te)for(let r of[1,-1]){let i=F(n);e.push(M(n-3.5,r*(i+.6))),t.push(M(n-3.5,r*(i+.6),3.25))}N(new gc(.06,.07,3.3,8).translate(0,1.65,0),P,e),N(new mc(.34,1,.26),P,t);let n=(e,n,r)=>{let i=new hc(.1,14).translate(0,e,.135),a=new ps({color:new K(n).multiplyScalar(r),toneMapped:r<=1});c.push(a),N(i,a,t,!1)};n(.3,3804427,1),n(0,3811848,1),n(-.3,3604362,2.4)}{let e=[],t=[],n=[],r=[],i=[];for(let a of[1,-1]){let o=u.range(5,30);for(;o<d-5;){let c=F(o),l=h(o),d=u.next();if(d<.34&&k(o,a,2.5))A(o,a,2.5),e.push(M(o,a*(c+2),H0,u.range(0,6.28),u.range(.85,1.15))),s.push({s:o,d:a*(c+2),size:.5});else if(d<.52&&k(o,a,.6))A(o,a,.6),t.push(M(o,a*(c+.75)));else if(d<.66&&k(o,a,3.5)){A(o,a,3.5);for(let e=-1.5;e<=1.5;e+=1.5)n.push(M(o+e,a*(c+.45)))}else d<.76&&k(o,a,.6)?(A(o,a,.6),r.push(M(o,a*(c+.6)))):d<.9&&k(o,a,1.2)&&(A(o,a,1.2),i.push(M(o,a*(c+l-.7),H0,a>0?-Math.PI/2:Math.PI/2)));o+=u.range(8,22)}}let o=new mc(1.3,.5,1.3).translate(0,.25,0),l=new gc(.1,.15,2.8,7).translate(0,1.9,0),f=qg([new Il(1.45,1).scale(1,1.15,1).translate(0,4.3,0),new Il(1,1).translate(.7,3.7,.3),new Il(.9,1).translate(-.6,3.8,-.4)]),p=new J({color:a.lampsOn?2768162:5074229,roughness:.9,flatShading:!0}),m=new J({color:4864814,roughness:.95}),g=new J({color:0x9d9990,roughness:.92}),_=new J({color:2375726,roughness:.5,metalness:.4}),v=new J({color:0xb3261e,roughness:.45,metalness:.3}),y=new J({color:8017204,roughness:.8});c.push(p,m,g,_,v,y),N(o,g,e),N(l,m,e),N(f,p,e),N(new gc(.3,.27,.95,12).translate(0,.475,0),_,t),N(new gc(.09,.11,.95,8).translate(0,.475,0),P,n),N(qg([new gc(.15,.18,.62,10).translate(0,.31,0),new zl(.15,10,6,0,Math.PI*2,0,Math.PI/2).translate(0,.62,0),new gc(.06,.06,.42,6).rotateZ(Math.PI/2).translate(0,.42,0)]),v,r),N(qg([new mc(1.7,.07,.48).translate(0,.46,0),new mc(1.7,.42,.06).translate(0,.74,.24)]),y,i),N(qg([new mc(.08,.46,.5).translate(-.75,.23,0),new mc(.08,.46,.5).translate(.75,.23,0)]),P,i)}let se=Y0();return{roofs:v,update(e){for(let t of D)se.set(t.cx,e.y,t.cz),t.mesh.visible=Math.max(0,se.distanceTo(e)-t.r)<J0},dispose(){for(let e of c)e.dispose()}}}function rv(e,t,n,r,i){e.quad(t,n,r,0,i)}function iv(e,t,n,r,a){let o=B(),s=new i(Math.round(t.length*7)+ +!!t.reversed),c=t.length,l=new G,u=new G,d=e=>(V(t,e,o),(o.flags&(L.GAP|L.LOOP|L.RAMP))!==0||!Oe(t,e)||ke(t,t.loops,e,10));if(n.scenery!==`street`){let n=[],i=[];for(let e=6;e<c-4;e+=16){if(V(t,e,o),o.flags&(L.GAP|L.LOOP|L.OPEN_EDGE))continue;let r=o.width/2;n.push(hv(t,e,r+.24,.9,new G)),i.push(hv(t,e,-(r+.24),.9,new G))}let s=new mc(.14,.5,.08).translate(0,.25,0),l=new Rl(.11,.2).translate(0,.36,.041),u=new J({color:2829616,roughness:.6}),d=r.lampsOn?2.2:1,f=new ps({color:new K(0xffa31a).multiplyScalar(d),toneMapped:!r.lampsOn}),p=new ps({color:new K(0xf2f4f8).multiplyScalar(d*.8),toneMapped:!r.lampsOn});a.push(s,l,u,f,p);for(let[t,r]of[[n,f],[i,p]]){if(!t.length)continue;let n=new Is(s,u,t.length),i=new Is(l,r,t.length);t.forEach((e,t)=>{n.setMatrixAt(t,e),i.setMatrixAt(t,e)}),e.add(n,i)}}let f=[],p=[],m=(e,n,r,i)=>{if(d(e)||d(e+r))return;V(t,e,o);let a=o.width/2-1.2;Math.abs(n)>a&&(n=Math.sign(n)*a),hv(t,e+r/2,n,.018,l),l.multiply(u.makeRotationY(i)).multiply(u.makeScale(1,1,r)),f.push(l.clone())},h=-1e9;for(let e=0;e<c;e+=4){let n=Math.abs(V(t,e,o).curvR);if(n<.009||e-h<120)continue;let r=!0;for(let i=-24;i<=24&&r;i+=4)Math.abs(V(t,(e+i+c)%c,o).curvR)>n&&(r=!1);if(!r)continue;h=e;let i=2+s.int(3);for(let t=0;t<i;t++){let t=s.range(9,24);m((e-s.range(20,70)-t+c)%c,s.range(-4,4),t,s.range(-.05,.05))}}for(let e=30;e<c-30;e+=s.range(35,80))if(s.chance(.45)&&m(e,s.range(-5,5),s.range(5,14),s.range(-.08,.08)),s.chance(.55)&&!d(e+10)){V(t,e+10,o);let n=s.range(-o.width/2+1.5,o.width/2-1.5);hv(t,e+10,n,.017,l);let r=s.range(1.2,3.2);l.multiply(u.makeRotationY(s.range(0,Math.PI*2))).multiply(u.makeScale(r,1,r*s.range(.6,1.3))),p.push(l.clone())}let{skidTex:g,stainTex:_}=av(),v=n.roadRough<.6,y=(e,t)=>new J({map:e,transparent:!0,opacity:t,depthWrite:!1,roughness:v?.3:.8,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),b=y(g,.95),x=y(_,.6),S=new Rl(1.9,1).rotateX(-Math.PI/2),C=new Rl(1,1).rotateX(-Math.PI/2);a.push(g,_,b,x,S,C);for(let[t,n,r]of[[S,b,f],[C,x,p]]){if(!r.length)continue;let i=new Is(t,n,r.length);r.forEach((e,t)=>i.setMatrixAt(t,e)),i.receiveShadow=!0,i.renderOrder=1,e.add(i)}}function av(){let[e,t]=c1(64,256),n=d1(31);t.clearRect(0,0,64,256);for(let e of[6,46])for(let r=0;r<256;r++)t.fillStyle=`rgba(14,13,12,${(Math.min(1,r/40,(256-r)/70)*(.6+n()*.3)).toFixed(3)})`,t.fillRect(e+(n()-.5)*1.5,r,12,1);let r=u1(e,!0,!1),[i,a]=c1(128,128);a.clearRect(0,0,128,128);for(let e=0;e<9;e++){let e=64+(n()-.5)*50,t=64+(n()-.5)*50,r=12+n()*26,i=a.createRadialGradient(e,t,0,e,t,r);i.addColorStop(0,`rgba(12,11,10,0.55)`),i.addColorStop(1,`rgba(12,11,10,0)`),a.fillStyle=i,a.fillRect(0,0,128,128)}return{skidTex:r,stainTex:u1(i,!0,!1)}}var ov=B(),sv=new G,cv=new W,lv=new Ni,uv=new W,dv=new W,fv=new W,pv=new W,mv=new fa;function hv(e,t,n,r,i,a=1,o=ov){return V(e,t,o),dv.set(o.rx,o.ry,o.rz),fv.set(o.ux,o.uy,o.uz),pv.set(-o.tx,-o.ty,-o.tz),i.makeBasis(dv,fv,pv),lv.setFromRotationMatrix(i),cv.set(o.px+o.rx*n+o.ux*r,o.py+o.ry*n+o.uy*r,o.pz+o.rz*n+o.uz*r),uv.set(a,a,a),i.compose(cv,lv,uv)}function gv(e,t,n,r,a,o=!1){let s=i1[e.theme],c=a1[t],l=new Ba;l.fog=new Ra(c.fog,c.fogDensity),l.background=new K(c.fog);let u=[],d=P1(r,c);l.environment=d,l.environmentIntensity=c.envIntensity,u.push(d);let f=F1(c,l,n.shadowSize),p=new i(e.length*1e3+e.theme.length),m=[],h=new to;for(let t=0;t<e.length;t+=15){V(e,t,ov);let n=new W(ov.px,ov.py,ov.pz);m.push(n),h.expandByPoint(n)}let g=h.getCenter(new W),_=Math.max(h.max.x-h.min.x,h.max.z-h.min.z)/2,v=(e,t)=>{let n=1/0;for(let r of m){let i=(r.x-e)*(r.x-e)+(r.z-t)*(r.z-t);i<n&&(n=i)}return Math.sqrt(n)},y=s.scenery===`city`,b=s.scenery===`street`;b&&(l.fog.density=c.fogDensity*2.4);let x=h.min.y-48,S=y?h.min.y-170:x-140,C=N1(c,g,_,x,()=>p.next(),y||b?0:Math.round(34*n.scenery),!y&&!b);l.add(C.group,C.world),u.push(C);let w=W1(e,s,c);l.add(w.group),u.push(w),iv(l,e,s,c,u);let T=[];b||(s0(l,e,s,S,u),c0(l,e,s,c,u,T)),l0(l,e,s,c,e.name,u,T);let E=b?[]:u0(l,e,s,c,u,T),D=null;b&&(D=nv(l,e,s,c,n,T),u.push(D),E.push(...D.roofs));let O=n.scenery;if(s.scenery===`peaks`){Z1(l,p,g,_,x,Math.round(9*O)+3,u);let e=p.range(0,Math.PI*2),t=g.x+Math.cos(e)*(_+900),n=g.z+Math.sin(e)*(_+900),r=[];for(let e=0;e<Math.round(26*O);e++){let e=p.range(26,46);r.push({x:t+p.range(-260,260),z:n+p.range(-260,260),h:p.range(180,460),w:e,d:e*p.range(.7,1.2)})}E.push(...e0(l,p,r,x-120,c.lampsOn?.35:.02,c.lampsOn?1.4:0,u))}if(s.scenery===`mesas`&&Q1(l,p,g,_,x,Math.round(30*O)+6,u),y){let e=[];for(let t=0;t<Math.round(170*O);t++){let t=0,n=0;for(let e=0;e<30&&(t=p.range(h.min.x-1e3,h.max.x+1e3),n=p.range(h.min.z-1e3,h.max.z+1e3),!(v(t,n)>48));e++);let r=v(t,n)>380,i=p.range(22,44);e.push({x:t,z:n,h:p.range(110,300)*(r?1.35:1),w:i,d:i*p.range(.7,1.3)})}E.push(...e0(l,p,e,S,c.lampsOn?.3:.04,c.lampsOn?1.1:.1,u)),_v(l,g,S,c,u)}if(c.lampsOn&&t0(l,E,u),e.hazards.length){let{geo:t,mat:n,extra:r}=d0(s),i=new Is(t,n,e.hazards.length);e.hazards.forEach((t,n)=>i.setMatrixAt(n,hv(e,t.s,t.d,0,sv))),i.castShadow=!0,l.add(i),u.push(t,n,...r)}let k=[],A=new i(Math.round(e.length)+77);for(let t of e.roadblocks){let e=t.d1-t.d0,n=Math.max(1,Math.round(e/Pe.block));for(let r=0;r<n;r++)k.push({s:t.s+A.range(-.08,.08),d:t.d0+(r+.5)*e/n,len:e/n-.06,yaw:A.range(-.03,.03)})}let j=null;if(k.length){let t=yv(),n=w1(),r=new J({map:n,roughness:.88,metalness:0}),i=new Is(t,r,k.length),a=new G,o=new G;if(k.forEach((t,n)=>{hv(e,t.s,t.d,0,sv),i.setMatrixAt(n,sv.multiply(o.makeRotationY(t.yaw)).multiply(a.makeScale(t.len/Pe.block,1,1)))}),i.castShadow=!0,i.receiveShadow=!0,l.add(i),u.push(t,n,r),c.lampsOn){let t=qg([new gc(.075,.09,.05,12).translate(0,.025,0).toNonIndexed(),new zl(.075,12,6,0,Math.PI*2,0,Math.PI/2).translate(0,.05,0).toNonIndexed()]),n=new ps({color:0xffffff,toneMapped:!1});j=new Is(t,n,k.length),k.forEach((t,n)=>j.setMatrixAt(n,hv(e,t.s,t.d,Pe.height,sv))),j.frustumCulled=!1,l.add(j),u.push(t,n)}}let M=new K(0xff2a1a).multiplyScalar(4),N=new K(4196358),P=D1(),ee=new gc(.6,.6,.12,32).rotateX(Math.PI/2),F=new J({color:0xd9d2c4,map:P.face,bumpMap:P.bump,bumpScale:3,metalness:.55,roughness:.55,emissive:new K(0xff9a1a),emissiveMap:P.face,emissiveIntensity:c.lampsOn?.16:.04}),te=new J({map:P.edge,color:0xd9d2c4,metalness:.55,roughness:.55,emissive:new K(0xff9a1a),emissiveIntensity:c.lampsOn?.12:.03});P.edge.repeat.set(1,1);let ne=[te,F,F];u.push(P.face,P.bump,P.edge,te);let re=new Is(ee,ne,Math.max(1,e.coins.length));re.count=a?e.coins.length:0,re.frustumCulled=!1,l.add(re),u.push(ee,F);let ie=e.coins.map(t=>hv(e,t.s,t.d,t.y,new G)),I=new G,ae=new G().makeScale(0,0,0),oe=O1(),se=bv(),ce=[new J({map:oe,metalness:.55,roughness:.28,emissive:new K(3828735),emissiveMap:oe,emissiveIntensity:c.lampsOn?.55:.22}),new J({color:0xe3e7ec,metalness:1,roughness:.18}),new J({color:1579291,metalness:.1,roughness:.55})];u.push(oe);let le=new Is(se,ce,Math.max(1,e.bottles.length));le.count=e.bottles.length,le.frustumCulled=!1,l.add(le),u.push(se,...ce);let ue=e.bottles.map(t=>hv(e,t.s,t.d,t.y,new G)),de=vv(),L=new mc(1.3,1.3,1.3),fe=new J({color:0xffffff,map:de,emissive:new K(0xffb21a),emissiveMap:de,emissiveIntensity:c.lampsOn?1.2:.7,metalness:.1,roughness:.35,transparent:!0,opacity:.92}),pe=new Is(L,fe,Math.max(1,e.boxes.length));pe.count=o?e.boxes.length:0,pe.frustumCulled=!1,l.add(pe),u.push(de,L,fe);let me=e.boxes.map(t=>hv(e,t.s,t.d,t.y,new G)),he=new G,ge=new G;return{scene:l,track:e,theme:s,sky:c,lighting:f,trackVisual:w,coins:re,passBys:T.sort((e,t)=>e.s-t.s),update(e,t,n){if(w.update(e),C.update(e,t),D?.update(t),re.count>0){I.makeRotationY(e*3);for(let e=0;e<ie.length;e++)n?.coins[e]?re.setMatrixAt(e,ae):re.setMatrixAt(e,sv.multiplyMatrices(ie[e],I));re.instanceMatrix.needsUpdate=!0}if(j){for(let t=0;t<k.length;t++)j.setColorAt(t,Math.sin(e*6.3+t*1.7)>0?M:N);j.instanceColor.needsUpdate=!0}if(le.count>0){I.makeRotationY(e*2.2);for(let t=0;t<ue.length;t++)ge.makeTranslation(0,Math.sin(e*3+t)*.12,0).multiply(I),le.setMatrixAt(t,n?.bottles[t]?ae:sv.multiplyMatrices(ue[t],ge));le.instanceMatrix.needsUpdate=!0}if(pe.count>0){for(let t=0;t<me.length;t++)he.makeRotationFromEuler(mv.set(.35,e*1.4+t*.7,.2)),ge.makeTranslation(0,Math.sin(e*2.4+t)*.15,0).multiply(he),pe.setMatrixAt(t,n?.boxes[t]?ae:sv.multiplyMatrices(me[t],ge));pe.instanceMatrix.needsUpdate=!0}},dispose(){for(let e of u)e.dispose();l.traverse(e=>{let t=e;(t.isMesh||e.isPoints)&&t.geometry?.dispose()})}}}function _v(e,t,n,r,i){let a=new Yl({uniforms:{base:{value:new K(r.lampsOn?855828:5987681)},lamp:{value:new K(0xffb46a).multiplyScalar(r.lampsOn?1.6:0)},fogCol:{value:new K(r.fog)}},vertexShader:`
      varying vec3 vW; varying float vDepth;
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,fragmentShader:`
      uniform vec3 base; uniform vec3 lamp; uniform vec3 fogCol; varying vec3 vW; varying float vDepth;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 cell = vW.xz / 60.0;
        vec2 g = abs(fract(cell) - 0.5);
        float street = smoothstep(0.47, 0.49, max(g.x, g.y));
        vec2 lp = fract(vW.xz / 15.0) - 0.5;
        float dots = smoothstep(0.18, 0.0, length(lp)) * street;
        float block = hash(floor(cell));
        vec3 c = base * (0.7 + block * 0.6) + lamp * (street * 0.25 + dots * 1.2);
        float fog = 1.0 - exp(-vDepth * 0.0009);
        gl_FragColor = vec4(mix(c, fogCol, fog), 1.0);
        #include <colorspace_fragment>
      }`,fog:!1}),o=new Rl(12e3,12e3).rotateX(-Math.PI/2),s=new q(o,a);s.position.set(t.x,n,t.z),e.add(s),i.push(o,a)}function vv(){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`);t.fillStyle=`#ffb21a`,t.fillRect(0,0,128,128),t.strokeStyle=`#3a2a08`,t.lineWidth=10,t.strokeRect(5,5,118,118),t.fillStyle=`#fff6dc`,t.font=`bold 96px "Barlow Condensed", Arial, sans-serif`,t.textAlign=`center`,t.textBaseline=`middle`,t.fillText(`?`,64,70);let n=new uc(e);return n.colorSpace=zr,n}function yv(){let e=Pe.block/2,t=Pe.depth/2,n=Pe.height,r=(e,t,n)=>{let r=new Nl(new Yc(e.map(([e,t])=>new U(e,t))),{depth:n-t,bevelEnabled:!1,steps:1});return r.rotateY(Math.PI/2).translate(t,0,0),r},i=.17,a=qg([r([[-t,i],[t,i],[t,.3],[.2,.45],[.13,n],[-.13,n],[-.2,.45],[-t,.3]],-e,e),...[[-e,-.78],[-.42,.42],[.78,e]].map(([e,n])=>r([[-t,0],[t,0],[t,i],[-t,i]],e,n))]),o=a.attributes.position,s=new Float32Array(o.count*2);for(let t=0;t<o.count;t++)s[t*2]=(o.getX(t)+e)/Pe.block,s[t*2+1]=o.getY(t)/n;return a.setAttribute(`uv`,new bo(s,2)),a.computeVertexNormals(),a}function bv(){let e=new Ll([[0,-.55],[.2,-.55],[.27,-.54],[.3,-.5],[.3,-.3],[.3,0],[.3,.3],[.29,.37],[.26,.43],[.2,.49],[.12,.53],[.075,.55],[0,.55]].map(([e,t])=>new U(e,t)),28).toNonIndexed(),t=e.attributes.position,n=e.attributes.uv;for(let e=0;e<t.count;e++)n.setY(e,(t.getY(e)+.55)/1.1);let r=qg([new gc(.055,.07,.16,14).translate(0,.63,0).toNonIndexed(),new gc(.03,.03,.14,10).rotateZ(Math.PI/2).translate(.07,.64,0).toNonIndexed(),new gc(.02,.02,.08,8).translate(0,.74,0).toNonIndexed()]),i=new Yc;for(let e=0;e<=10;e++){let t=e/10*Math.PI*2,n=e%2?.07:.13;e===0?i.moveTo(Math.cos(t)*n,Math.sin(t)*n):i.lineTo(Math.cos(t)*n,Math.sin(t)*n)}let a=new Nl(i,{depth:.07,bevelEnabled:!0,bevelSize:.015,bevelThickness:.015,bevelSegments:2}).rotateX(-Math.PI/2).translate(0,.77,0);for(let e of[r,a])e.deleteAttribute(`uv`);let o=e=>{for(let t of Object.keys(e.attributes))t!==`position`&&t!==`normal`&&e.deleteAttribute(t);return e};return qg([o(e.clone()).setAttribute(`uv`,n),o(r),o(a)].map((e,t)=>(t>0&&e.setAttribute(`uv`,new bo(new Float32Array(e.attributes.position.count*2),2)),e)),!0)}var xv=e=>e<.5?2*e*e:1-(-2*e+2)**2/2;function Sv(e,t,i,a,o){return o.s=n(e.s+r(e.s,t.s,a)*i,a),Math.abs(r(e.s,t.s,a))>30&&(o.s=t.s),o.d=e.d+(t.d-e.d)*i,o.y=e.y+(t.y-e.y)*i,o.v=e.v+(t.v-e.v)*i,o.vy=e.vy+(t.vy-e.vy)*i,o.yawOffset=e.yawOffset+(t.yawOffset-e.yawOffset)*i,o.slip=e.slip+(t.slip-e.slip)*i,o.steerVis=e.steerVis+(t.steerVis-e.steerVis)*i,o.latAcc=e.latAcc+(t.latAcc-e.latAcc)*i,o.draft=e.draft+(t.draft-e.draft)*i,o.slingshot=t.slingshot,o.towPower=t.towPower,o.trick=t.trick,o.trickDir=t.trickDir,o.trickT=t.trick===e.trick&&t.trickT>=e.trickT?e.trickT+(t.trickT-e.trickT)*i:t.trickT,o.airborne=t.airborne,o.falling=t.falling,o.fallTime=t.fallTime,o.nitroActive=t.nitroActive,o.drifting=t.drifting,o.driftDir=t.driftDir,o.blink=t.blink,o.boostTime=t.boostTime,o.nitro=t.nitro,o}var Cv=new G,wv=new Ni,Tv=new Ni,Ev=new W,Dv=new W,Ov=new W,kv=new W(1,0,0),Av=new W(0,1,0),jv=new W(0,0,1),Mv=class{model;track;state=Ue();frame=B();forward=new W;up=new W(0,1,0);position=new W;wheelSpin=0;lean=0;pitch=0;braking=!1;hidden=!1;retiring=!1;constructor(e,t){this.model=e,this.track=t}update(e,t,n,r,i){let a=Sv(e,t,n,this.track.length,this.state),o=V(this.track,a.s,this.frame);this.position.set(o.px+o.rx*a.d+o.ux*a.y,o.py+o.ry*a.d+o.uy*a.y,o.pz+o.rz*a.d+o.uz*a.y),Ev.set(o.rx,o.ry,o.rz),Dv.set(o.ux,o.uy,o.uz),Ov.set(-o.tx,-o.ty,-o.tz),Cv.makeBasis(Ev,Dv,Ov),wv.setFromRotationMatrix(Cv),Tv.setFromAxisAngle(Av,-(a.yawOffset+a.slip)),wv.multiply(Tv);let s=a.airborne&&!a.falling?Math.atan2(a.vy,Math.max(a.v,8))*.55:0;this.pitch+=(s-this.pitch)*Math.min(1,r*8),Tv.setFromAxisAngle(kv,this.pitch+(a.falling?-a.fallTime*1.2:0)),wv.multiply(Tv),a.trick===He.SPIN?(Tv.setFromAxisAngle(Av,-xv(a.trickT)*Math.PI*2*a.trickDir),wv.multiply(Tv)):a.trick===He.ROLL&&(Tv.setFromAxisAngle(jv,-xv(a.trickT)*Math.PI*2*a.trickDir),wv.multiply(Tv));let c=this.model.root;c.position.copy(this.position),c.quaternion.copy(wv),this.forward.set(0,0,-1).applyQuaternion(wv),this.up.copy(Dv);let l=Mi.clamp(a.latAcc*.006,-.09,.09)+(a.drifting?-a.driftDir*.05:0);this.lean+=(l-this.lean)*Math.min(1,r*6),this.model.body.rotation.z=a.airborne?0:this.lean,this.wheelSpin-=a.v*r/this.model.wheelRadius;for(let e of this.model.wheels)e.rotation.x=this.wheelSpin;for(let e of this.model.steer)e.rotation.y=-a.steerVis*.42;this.model.tail.color.setRGB(this.braking?6:1.6,this.braking?.3:.1,this.braking?.4:.15);for(let e of this.model.flames)if(e.visible=a.nitroActive||a.boostTime>.2,e.visible){let t=.75+Math.sin(i*61+e.id)*.15+Math.random()*.2,n=a.nitroActive?1.2:.7;e.scale.set(n,n,t*n*1.3)}c.visible=!this.hidden&&!(a.blink>0&&Math.floor(i*14)%2==0)}},Nv=class{renderer;human;keyboard;session;world;views=[];camera;chase;acc=0;lastYaw=null;time=0;alpha=0;paused=!1;focus;hooks={};autopilot=null;inputBlocked=!1;leftAt=new Map;neutral=O();makeAutopilot(){return new it(.9,3)}constructor(e,t,n,r,i,a){this.renderer=t,this.human=r,this.keyboard=i,this.session=a??new ut(e),this.world=gv(this.session.track,e.timeOfDay,t.profile,t.renderer,e.coins,!!e.catchUp),this.camera=new Pu(64,16/9,.3,6e3),this.chase=new G_(this.camera);for(let r of this.session.racers){let i=n.create(r.config.carId,r.config.color),a=e.timeOfDay===`night`;i.root.traverse(e=>{if(e.isMesh&&(e.castShadow=t.profile.shadowSize>0,a))for(let t of[].concat(e.material))Lv(t)}),this.world.scene.add(i.root),this.views.push(new Mv(i,this.session.track)),e.timeOfDay===`night`&&(r.config.kind===`human`||t.profile.shadowSize>0)&&Rv(i.root)}this.focus=Math.max(0,this.session.localIndex),t.setView(this.world.scene,this.camera,this.world.sky.grade)}get local(){return this.session.localIndex>=0?this.session.racers[this.session.localIndex]:null}frame(e){if(e=Math.min(e,.1),!this.paused){this.acc+=e;let t=0;for(;this.acc>=.016666666666666666&&t<6;)this.step(),this.acc-=a,t++;t===6&&(this.acc=0),this.time+=e}let t=this.paused?1:this.acc/a;this.alpha=t;let n=this.session;for(let r=0;r<this.views.length;r++){let i=n.racers[r],a=this.views[r];if(a.braking=i.input.brake>0,a.update(i.prev,i.car,t,this.paused?0:e,this.time),i.finished&&(i.config.kind===`bot`||i.config.netBot)&&(i.finishedFor>1.2&&!a.retiring&&(a.retiring=!0,a.model.setGhost(!0)),a.hidden=i.finishedFor>3.5),i.left){let e=this.leftAt.get(r)??this.time;this.leftAt.set(r,e),a.retiring||(a.retiring=!0,a.model.setGhost(!0)),a.hidden=this.time-e>1.5}}let r=this.views[this.focus],i=n.racers[this.focus];this.chase.update(r,this.paused?0:e,r.state.v,i.car.nitroActive),this.world.lighting.follow(r.position),this.world.update(this.time,this.camera.position,this.local?{coins:this.local.coinTaken,bottles:this.local.bottleTaken,boxes:this.local.boxTaken}:null);let o=Math.max(i.car.draft,i.car.slingshot/y)*i.car.towPower,s=this.chase.orbit?0:Mi.smoothstep(r.state.v,28,66)*.72+(i.car.nitroActive?.83:0)+o*.3;this.renderer.speedBlur+=(s-this.renderer.speedBlur)*Math.min(1,e*4),this.camera.getWorldDirection(Pv);let c=Math.atan2(Pv.x,Pv.z),l=0;if(this.lastYaw!==null&&e>0&&!this.chase.orbit){let t=c-this.lastYaw;t>Math.PI&&(t-=Math.PI*2),t<-Math.PI&&(t+=Math.PI*2),l=Mi.clamp(t/e,-2.5,2.5)*.0011}this.lastYaw=c,this.renderer.panBlur.x+=(l-this.renderer.panBlur.x)*Math.min(1,e*10),this.hooks.onFrame?.(this,e),this.renderer.render(e)}simulate(e,t=5){if(!this.paused){for(this.acc+=Math.min(e,t);this.acc>=a;)this.step(),this.acc-=a;this.time+=e}}step(){let e=this.session;if(this.local&&!this.local.finished){if(this.inputBlocked)e.setInput(e.localIndex,this.neutral);else if(this.autopilot){let t=this.local;e.setInput(e.localIndex,this.autopilot.update(t.car,e.track,t.stats,a,this.human?.input??t.input))}else this.human&&e.setInput(e.localIndex,this.human.update(a))}e.tick(a),this.hooks.onTick?.(this);for(let t of e.drainEvents())this.hooks.onEvent?.(t,this)}dispose(){for(let e of this.views)e.model.dispose();this.world.dispose()}},Pv=new W,Fv=.12,Iv=new WeakSet;function Lv(e){if(Iv.has(e)||!e.isMeshStandardMaterial)return;Iv.add(e);let t=e.onBeforeCompile;e.onBeforeCompile=(n,r)=>{t.call(e,n,r),n.fragmentShader=n.fragmentShader.replace(`#include <lights_fragment_begin>`,ld.lights_fragment_begin.replace(`getSpotLightInfo( spotLight, geometryPosition, directLight );`,`getSpotLightInfo( spotLight, geometryPosition, directLight );
		directLight.color *= ${Fv.toFixed(2)};`))};let n=e.customProgramCacheKey.bind(e);e.customProgramCacheKey=()=>n()+`|dimSpot`,e.needsUpdate=!0}function Rv(e){let t=new Iu(0xf2eee6,300,44,.42,.75,1);t.position.set(0,.75,-2.1),t.target.position.set(0,0,-26),e.add(t,t.target)}var zv=class{texture;points;cap;pos;vel;col;size;life;maxLife;s0;s1;a0;grav;drag;base;aPos;aCol;aSize;next=0;live=0;density=1;constructor(e,t,n=C1()){this.texture=n,this.cap=e,this.pos=new Float32Array(e*3),this.vel=new Float32Array(e*3),this.col=new Float32Array(e*4),this.base=new Float32Array(e*3),this.size=new Float32Array(e),this.life=new Float32Array(e),this.maxLife=new Float32Array(e),this.s0=new Float32Array(e),this.s1=new Float32Array(e),this.a0=new Float32Array(e),this.grav=new Float32Array(e),this.drag=new Float32Array(e);let r=new Fo;this.aPos=new bo(new Float32Array(e*3),3).setUsage(Gr),this.aCol=new bo(new Float32Array(e*4),4).setUsage(Gr),this.aSize=new bo(new Float32Array(e),1).setUsage(Gr),r.setAttribute(`position`,this.aPos),r.setAttribute(`color`,this.aCol),r.setAttribute(`size`,this.aSize),r.setDrawRange(0,0);let i=new Yl({uniforms:{map:{value:n},scale:{value:600}},vertexShader:`
        attribute float size; attribute vec4 color; varying vec4 vColor; uniform float scale;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * scale / max(-mv.z, 0.1);
          gl_Position = projectionMatrix * mv;
        }`,fragmentShader:`
        uniform sampler2D map; varying vec4 vColor;
        void main() {
          vec4 t = texture2D(map, gl_PointCoord);
          gl_FragColor = vec4(vColor.rgb, vColor.a * t.a);
          if (gl_FragColor.a < 0.004) discard;
        }`,transparent:!0,depthWrite:!1,blending:t?2:1,toneMapped:!1});this.points=new sc(r,i),this.points.frustumCulled=!1,this.points.renderOrder=5}setScale(e,t){this.points.material.uniforms.scale.value=e/(2*Math.tan(t*Math.PI/360))}emit(e,t,n,r,i,a,o,s=.3){let c=this.next;this.next=(this.next+1)%this.cap;let l=c*3;this.pos[l]=e,this.pos[l+1]=t,this.pos[l+2]=n,this.vel[l]=r,this.vel[l+1]=i,this.vel[l+2]=a,this.base[l]=o.color.r,this.base[l+1]=o.color.g,this.base[l+2]=o.color.b;let u=o.life*(1+(Math.random()-.5)*s);this.life[c]=u,this.maxLife[c]=u,this.s0[c]=o.size0,this.s1[c]=o.size1,this.a0[c]=o.alpha,this.grav[c]=o.gravity,this.drag[c]=o.drag}update(e){let t=0,n=this.aPos.array,r=this.aCol.array,i=this.aSize.array;for(let a=0;a<this.cap;a++){if(this.life[a]<=0)continue;this.life[a]-=e;let o=this.life[a];if(o<=0)continue;let s=a*3,c=Math.max(0,1-this.drag[a]*e);this.vel[s]*=c,this.vel[s+1]=this.vel[s+1]*c-this.grav[a]*e,this.vel[s+2]*=c,this.pos[s]+=this.vel[s]*e,this.pos[s+1]+=this.vel[s+1]*e,this.pos[s+2]+=this.vel[s+2]*e;let l=1-o/this.maxLife[a],u=t*3;n[u]=this.pos[s],n[u+1]=this.pos[s+1],n[u+2]=this.pos[s+2];let d=t*4;r[d]=this.base[s],r[d+1]=this.base[s+1],r[d+2]=this.base[s+2],r[d+3]=this.a0[a]*(1-l)*Math.min(1,l*8),i[t]=this.s0[a]+(this.s1[a]-this.s0[a])*l,t++}this.live=t,this.points.geometry.setDrawRange(0,t),this.aPos.needsUpdate=this.aCol.needsUpdate=this.aSize.needsUpdate=!0,this.aPos.clearUpdateRanges(),this.aPos.addUpdateRange(0,t*3),this.aCol.clearUpdateRanges(),this.aCol.addUpdateRange(0,t*4),this.aSize.clearUpdateRanges(),this.aSize.addUpdateRange(0,t)}get count(){return this.live}dispose(){this.points.geometry.dispose(),this.points.material.dispose(),this.texture.dispose()}},Bv=class{mesh;cap;pos;alpha;head=0;hasPrev=!1;prevL=new W;prevR=new W;ages;constructor(e,t){this.cap=e;let n=new Fo;this.pos=new bo(new Float32Array(e*4*3),3).setUsage(Gr),this.alpha=new bo(new Float32Array(e*4),1).setUsage(Gr),this.ages=new Float32Array(e);let r=[];for(let t=0;t<e;t++){let e=t*4;r.push(e,e+1,e+2,e,e+2,e+3)}n.setAttribute(`position`,this.pos),n.setAttribute(`alpha`,this.alpha),n.setIndex(r);let i=new Yl({uniforms:{color:{value:t}},vertexShader:`attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,fragmentShader:`uniform vec3 color; varying float vA; void main(){ gl_FragColor = vec4(color, vA); }`,transparent:!0,depthWrite:!1,blending:2,polygonOffset:!0,polygonOffsetFactor:-4,toneMapped:!1});this.mesh=new q(n,i),this.mesh.frustumCulled=!1,this.mesh.renderOrder=3}add(e,t,n,r){let i=Vv.copy(e).addScaledVector(t,-n),a=Hv.copy(e).addScaledVector(t,n);if(this.hasPrev&&this.prevL.distanceToSquared(i)>.04&&this.prevL.distanceToSquared(i)<25){let e=this.head;this.head=(this.head+1)%this.cap;let t=this.pos.array,n=e*12;t.set([this.prevL.x,this.prevL.y,this.prevL.z,this.prevR.x,this.prevR.y,this.prevR.z,a.x,a.y,a.z,i.x,i.y,i.z],n),this.ages[e]=r,this.pos.needsUpdate=!0}(!this.hasPrev||this.prevL.distanceToSquared(i)>.04)&&(this.prevL.copy(i),this.prevR.copy(a)),this.hasPrev=!0}break(){this.hasPrev=!1}update(e){let t=this.alpha.array;for(let n=0;n<this.cap;n++){if(this.ages[n]<=0){t[n*4]!==0&&t.fill(0,n*4,n*4+4);continue}this.ages[n]=Math.max(0,this.ages[n]-e*.18);let r=this.ages[n];t[n*4]=t[n*4+1]=t[n*4+2]=t[n*4+3]=r}this.alpha.needsUpdate=!0}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose()}},Vv=new W,Hv=new W,Uv=e=>({life:.8,size0:.5,size1:1.5,alpha:.8,gravity:0,drag:1.5,...e,color:new K(e.color)}),Wv=Uv({color:0xe8e6f0,life:.9,size0:.8,size1:3.4,alpha:.35,gravity:-1.2,drag:2.5}),Gv=Uv({color:0xd8c8b0,life:.7,size0:1,size1:4,alpha:.45,gravity:1,drag:3}),Kv=Uv({color:0xffc070,life:.35,size0:.22,size1:.05,alpha:1,gravity:14,drag:1}),qv=Uv({color:0x9fdcff,life:.16,size0:.55,size1:.15,alpha:.9,drag:4}),Jv=Uv({color:0xff7a2a,life:.24,size0:.6,size1:.2,alpha:.8,drag:3}),Yv=Uv({color:0xffe27a,life:.5,size0:.35,size1:.05,alpha:1,gravity:-2,drag:2.5}),Xv=Uv({color:5436159,life:.35,size0:.5,size1:.1,alpha:.9,drag:2}),Zv=new W,Qv=new W,$v=new W,ey=new W,ty=class{camera;smoke=new zv(900,!1);glow=new zv(1400,!0);trails=[];density=1;inContact=[];constructor(e,t,n,r,i){this.camera=t,e.add(this.smoke.points,this.glow.points),t.parent||e.add(t),n.forEach((t,n)=>{let a=new K(r[n].config.kind===`human`?i:r[n].config.color).multiplyScalar(.9),o=[new Bv(220,a),new Bv(220,a)];for(let t of o)e.add(t.mesh);this.trails.push(o)})}setDensity(e){this.density=e}chance(e){return Math.random()<e*this.density}update(e,t,n,r,i,a){let o=window.innerHeight;this.smoke.setScale(o,this.camera.fov),this.glow.setScale(o,this.camera.fov);for(let o=0;o<t.length;o++){let s=t[o],c=s.state,l=i[o],u=a[o],d=this.inContact[o]??!1;if(this.inContact[o]=(l&Ve.WALL)!==0,!s.model.root.visible&&c.blink<=0)continue;let f=s.model.root.matrixWorld;s.model.root.updateMatrixWorld(),$v.setFromMatrixColumn(f,0).normalize(),ey.copy(s.forward).negate();let p=o===n,m=!c.airborne&&(c.drifting||Math.abs(c.slip)>.15)&&c.v>12;s.model.rearContacts.forEach((e,t)=>{let n=this.trails[o][t];m?(Zv.copy(e).applyMatrix4(f),Qv.copy(s.up).multiplyScalar(.03),n.add(Zv.add(Qv),$v,.18,c.drifting?1:.5),this.chance(.6)&&this.smoke.emit(Zv.x,Zv.y+.2,Zv.z,ey.x*3+(Math.random()-.5)*2,1+Math.random(),ey.z*3+(Math.random()-.5)*2,Wv)):n.break()});for(let t of this.trails[o])t.update(e);if(c.nitroActive||c.boostTime>.3)for(let e of s.model.exhausts){Zv.copy(e).applyMatrix4(f);let t=c.nitroActive?2:1;for(let e=0;e<t;e++){if(!this.chance(.9))continue;let t=4+Math.random()*4;this.glow.emit(Zv.x,Zv.y,Zv.z,ey.x*t,ey.y*t+.5,ey.z*t,e===0?qv:c.nitroActive?Jv:Xv)}}if(l&(Ve.WALL|Ve.HAZARD|Ve.BUMP)){let e=c.d>0?1:-1;Zv.copy(s.position).addScaledVector($v,+e).addScaledVector(s.up,.4);let t=Math.min(26,6+u*2);for(let e=0;e<t;e++)this.chance(1)&&this.glow.emit(Zv.x,Zv.y,Zv.z,ey.x*6+(Math.random()-.5)*8+s.forward.x*c.v*.6,Math.random()*6,ey.z*6+(Math.random()-.5)*8+s.forward.z*c.v*.6,Kv);let n=!d||u>8||(l&(Ve.HAZARD|Ve.BUMP))!==0;p&&n&&r.addShake(Math.min(.5,u*.05+(l&Ve.HAZARD?.4:0)))}if(l&(Ve.LAND_GOOD|Ve.LAND_BAD)){for(let e=0;e<18;e++){if(!this.chance(1))continue;let e=Math.random()*Math.PI*2;this.smoke.emit(s.position.x,s.position.y+.3,s.position.z,Math.cos(e)*6,1.5,Math.sin(e)*6,Gv)}p&&r.addShake(Math.min(.9,.2+u*.04+(l&Ve.LAND_BAD?.4:0)))}if(l&Ve.BOOST_PAD)for(let e=0;e<24;e++){let e=Math.random()*Math.PI*2;this.glow.emit(s.position.x,s.position.y+.5,s.position.z,Math.cos(e)*5,Math.random()*3,Math.sin(e)*5,Xv)}if(l&Ve.TRICK_DONE)for(let e=0;e<30;e++){let e=Math.random()*Math.PI*2;this.glow.emit(s.position.x,s.position.y+1,s.position.z,Math.cos(e)*7,Math.random()*5,Math.sin(e)*7,Yv)}}this.smoke.update(e),this.glow.update(e)}coinSparkle(e){for(let t=0;t<14;t++){let t=Math.random()*Math.PI*2;this.glow.emit(e.x,e.y,e.z,Math.cos(t)*4,Math.random()*4,Math.sin(t)*4,Yv)}}dispose(){this.smoke.dispose(),this.glow.dispose();for(let e of this.trails)for(let t of e)t.dispose()}},ny=B(),ry=class{session;net=X(`div`,{class:`hud-net panel`,hidden:!0});root;pos;posOf;lap;time;best;speed;nitroCells=[];gauge;draftChip;draftFill;draftLabel;lapNow;bestEl;lastCells=-1;coins;markers=[];dots=[];center;toasts;finishers=X(`div`,{class:`hud-finishers`});prompt;fps;mapScale;lastPos=0;rolled=!0;fpsAcc=0;fpsN=0;showFps=!1;constructor(e,t){this.session=e;let n=e,r=n.track,i=X(`div`,{class:`hud-progress`},X(`div`,{class:`hud-progress-track`}));for(let e=1;e<n.config.laps;e++)i.firstElementChild.append(X(`i`,{class:`lap-tick`,style:`left:${e/n.config.laps*100}%`}));n.racers.forEach(e=>{let t=X(`div`,{class:`hud-marker${e.config.kind===`human`?` me`:``}`,style:`--c:${sg(e.config.color)}`});this.markers.push(t),i.firstElementChild.append(t)}),i.firstElementChild.append(X(`i`,{class:`finish-flag`},ig(lg.flag))),this.pos=X(`span`,{class:`hud-pos-n`},`1`),this.posOf=X(`span`,{class:`hud-pos-of`},`/${n.racers.length}`),this.coins=X(`span`,null,`0`),this.lap=X(`div`,{class:`hud-lap`}),this.time=X(`div`,{class:`hud-time`}),this.best=X(`div`,{class:`hud-best`}),this.speed=X(`div`,{class:`hud-speed-n`},`0`);let a=X(`div`,{class:`nitro-cells`});for(let e=0;e<18;e++){let t=X(`i`,{style:`--i:${e}`});this.nitroCells.push(t),a.append(t)}this.lapNow=X(`span`,null,`0:00.000`),this.bestEl=X(`span`,null,`--:--.---`),this.center=X(`div`,{class:`hud-center`}),this.toasts=X(`div`,{class:`hud-toasts`}),this.prompt=X(`div`,{class:`hud-prompt`}),this.fps=X(`div`,{class:`hud-fps`});let o=1/0,s=-1/0,c=1/0,l=-1/0,u=[];for(let e=0;e<r.length;e+=12)V(r,e,ny),u.push([ny.px,ny.pz]),o=Math.min(o,ny.px),s=Math.max(s,ny.px),c=Math.min(c,ny.pz),l=Math.max(l,ny.pz);let d=150/Math.max(s-o,l-c);this.mapScale={minX:o-(150/d-(s-o))/2,minZ:c-(150/d-(l-c))/2,k:d};let f=u.map(([e,t],n)=>`${n?`L`:`M`}${this.mx(e).toFixed(1)} ${this.mz(t).toFixed(1)}`).join(` `)+`Z`,p=`http://www.w3.org/2000/svg`,m=document.createElementNS(p,`svg`);m.setAttribute(`viewBox`,`-8 -8 166 166`),m.setAttribute(`class`,`hud-map`),m.innerHTML=`<path d="${f}" class="map-outline"/><path d="${f}" class="map-road"/>`,V(r,0,ny);let h=document.createElementNS(p,`rect`);h.setAttribute(`x`,String(this.mx(ny.px)-3)),h.setAttribute(`y`,String(this.mz(ny.pz)-3)),h.setAttribute(`width`,`6`),h.setAttribute(`height`,`6`),h.setAttribute(`class`,`map-start`),m.append(h),n.racers.forEach(e=>{let t=document.createElementNS(p,`circle`);t.setAttribute(`r`,e.config.kind===`human`?`6`:`4.5`),t.setAttribute(`fill`,sg(e.config.color)),t.setAttribute(`class`,e.config.kind===`human`?`map-me`:`map-dot`),this.dots.push(t)}),[...this.dots].sort((e,t)=>+!!e.classList.contains(`map-me`)-!!t.classList.contains(`map-me`)).forEach(e=>m.append(e)),this.draftFill=X(`i`),this.draftLabel=X(`span`,null,`Slipstream`),this.draftChip=X(`div`,{class:`hud-draft`},this.draftLabel,X(`b`,null,this.draftFill)),this.gauge=X(`div`,{class:`hud-gauge`},this.draftChip,X(`div`,{class:`gauge-main`},a,X(`div`,{class:`hud-speed`},this.speed,X(`span`,{class:`hud-unit`},`KM/H`))),X(`div`,{class:`gauge-sub`},X(`span`,{class:`label`},`Best lap`),this.bestEl)),this.root=X(`div`,{class:`hud rolled`},t.showPosition?X(`div`,{class:`hud-in-pos`},X(`div`,{class:`hud-pos panel`},X(`span`,{class:`label`},`POS`),this.pos,this.posOf)):null,X(`div`,{class:`hud-in-topc`},X(`div`,{class:`hud-topc`},X(`div`,{class:`hud-topc-row`},this.lap,this.time),this.best,i)),X(`div`,{class:`hud-tr`},X(`div`,{class:`hud-event panel`},X(`div`,{class:`hud-level`},t.title),X(`div`,{class:`hud-sub`},t.subtitle)),t.showCoins?X(`div`,{class:`hud-coins panel`},ig(lg.coin,`coin`),this.coins):null,this.net),this.center,this.finishers,this.toasts,this.prompt,X(`div`,{class:`hud-map-box`},X(`div`,{class:`map-bar`},X(`span`,null,r.name)),X(`div`,{class:`hud-map-wrap`},m),X(`div`,{class:`map-bar foot`},X(`span`,{class:`label`},`Lap`),this.lapNow)),this.gauge,this.fps)}nitroKick(){let e=this.gauge;e.classList.remove(`kick`),e.offsetWidth,e.classList.add(`kick`)}setNet(e){let t=this.net;t.hidden=!1,e===`host`?(t.className=`hud-net panel good`,t.replaceChildren(X(`span`,{class:`label`},`Online`),X(`b`,null,`Hosting`))):(t.className=`hud-net panel ${e==null?`bad`:e<80?`good`:e<160?`ok`:`bad`}`,t.replaceChildren(X(`span`,{class:`label`},`Ping`),X(`b`,null,e==null?`…`:`${Math.round(e)} ms`)))}mx(e){return(e-this.mapScale.minX)*this.mapScale.k}mz(e){return(e-this.mapScale.minZ)*this.mapScale.k}update(e,t,n,r,i){let a=this.session;this.rolled&&a.phase!==`countdown`&&(this.rolled=!1,this.root.classList.replace(`rolled`,`unroll`));let o=a.track.length,s=a.config.laps*o,c=t??n;a.racers.forEach((e,t)=>{let n=Math.max(0,Math.min(1,e.progress.unwrapped/s));this.markers[t].style.left=`${n*100}%`,V(a.track,e.car.s,ny),this.dots[t].setAttribute(`cx`,this.mx(ny.px).toFixed(1)),this.dots[t].setAttribute(`cy`,this.mz(ny.pz).toFixed(1)),this.dots[t].style.display=e.left||e.finished&&(e.config.kind===`bot`||e.config.netBot)&&e.finishedFor>3.5?`none`:``}),c.position!==this.lastPos&&(this.pos.textContent=og(c.position).replace(/[A-Z]+$/,``),this.pos.dataset.suffix=og(c.position).replace(/^\d+/,``),this.pos.parentElement?.classList.remove(`bump`),this.pos.parentElement?.offsetWidth,this.pos.parentElement?.classList.add(`bump`),this.lastPos=c.position);let l=Math.min(c.progress.lap+1,a.config.laps);this.lap.innerHTML=`LAP<b>${l}/${a.config.laps}</b>`;let u=a.phase===`countdown`?0:c.finished?c.finishTime:a.raceTime;this.time.textContent=ag(u);let d=a.phase===`countdown`?0:a.raceTime-c.lapStartTime;i===null?this.best.textContent=``:this.best.innerHTML=`<span class="${i<=0?`ahead`:`behind`}">${i<=0?`-`:`+`}${Math.abs(i).toFixed(2)}</span> VS GHOST`,this.lapNow.textContent=ag(d),this.bestEl.textContent=isFinite(r)?ag(r):`--:--.---`,this.speed.textContent=String(Math.round(Math.max(0,c.car.v)*w));let f=c.car.nitro,p=Math.round(f/100*this.nitroCells.length);p!==this.lastCells&&(this.nitroCells.forEach((e,t)=>e.classList.toggle(`on`,t<p)),this.lastCells=p),this.gauge.classList.toggle(`active`,c.car.nitroActive);let m=c.car,h=m.slingshot>0,g=h?m.slingshot/y:m.draft;this.draftChip.classList.toggle(`on`,m.draft>.12||h),this.draftChip.classList.toggle(`sling`,h),this.draftFill.style.transform=`scaleX(${Math.min(1,g).toFixed(3)})`;let _=h?`Slingshot`:`Slipstream`;this.draftLabel.textContent!==_&&(this.draftLabel.textContent=_),this.gauge.classList.toggle(`full`,f>=99),t&&(this.coins.textContent=String(t.coins)),this.showFps&&(this.fpsAcc+=e,this.fpsN++,this.fpsAcc>.5&&(this.fps.textContent=`${Math.round(this.fpsN/this.fpsAcc)} FPS`,this.fpsAcc=0,this.fpsN=0)),this.fps.style.display=this.showFps?``:`none`}countdown(e,t=!1){let n=X(`div`,{class:`hud-count${t?` go`:``}`},e);this.center.replaceChildren(n),setTimeout(()=>n.remove(),900)}toast(e,t=`info`,n){let r=n?this.keyed.get(n):void 0;if(r&&r.isConnected&&!r.classList.contains(`out`)){r.textContent=e,this.toastTimers(r,n);return}let i=X(`div`,{class:`hud-toast ${t}`},e);for(this.toasts.prepend(i);this.toasts.children.length>3;)this.toasts.lastElementChild.remove();n&&this.keyed.set(n,i),this.toastTimers(i,n)}keyed=new Map;toastTimers(e,t){let n=String(Number(e.dataset.n??0)+1);e.dataset.n=n,setTimeout(()=>e.dataset.n===n&&e.classList.add(`out`),1600),setTimeout(()=>{e.dataset.n===n&&(e.remove(),t&&this.keyed.get(t)===e&&this.keyed.delete(t))},2100)}finisher(e,t,n,r){this.finishers.append(X(`div`,{class:`hud-fin panel`,style:`--c:${sg(t)}`},X(`div`,{class:`hud-fin-top`},X(`i`,{class:`hud-fin-dot`}),X(`span`,{class:`hud-fin-name`},e),X(`span`,{class:`hud-fin-pos`},`${og(n)} place`)),X(`div`,{class:`hud-fin-time`},ag(r))))}showPrompt(e,t){this.prompt.replaceChildren(X(`div`,{class:`prompt-box`},X(`div`,{class:`keys`},e.map(e=>X(`kbd`,null,e))),X(`div`,null,t))),this.prompt.classList.add(`show`)}hidePrompt(){this.prompt.classList.remove(`show`)}banner(e,t=``){this.center.replaceChildren(X(`div`,{class:`hud-banner`},X(`div`,{class:`big`},e),t?X(`div`,{class:`small`},t):null))}clearCenter(){this.center.replaceChildren()}setTrackTitle(e){}},iy=new W,ay={throttle:[[`W`,`↑`],`Hold to accelerate. Press right on GO for a perfect launch.`],steer:[[`A`,`D`],`Steer. Bends push you outward, so steer into them.`],jump:[[`T`],`Kicker ahead! In the air, tap T for a trick. Land straight for a boost.`],trick:[[`T`],`Tricks fill nitro, but only if you land them.`],drift:[[`SPACE`],`Hold Space while steering to drift. Drifting charges nitro.`],nitro:[[`SHIFT`],`Burn nitro on the straights.`]},oy=new W,sy=new G,cy=new W,ly=B(),uy=class{setup;deps;rc;hud;nameTags=[];netTimer=0;bottleRun=0;bottleAt=-1/0;tagLayer=null;effects;frameEvents;frameStrength;recorder=new ft;ghostPlayer=null;ghostView=null;bestGhost=null;bestLap=1/0;tutorialIdx=0;promptTimer=0;finishedLocal=!1;resultSent=!1;wasNitro=!1;passS=null;tunnelMix=0;wasWall=!1;passAt=[0,0,0];wasBraking=!1;onResult=null;constructor(e,t){this.setup=e,this.deps=t;let n=new Nv(e.config,t.renderer,t.factory,t.human,t.keyboard,e.session);this.rc=n,n.chase.mode=t.cameraMode;let r=n.session;this.frameEvents=r.racers.map(()=>0),this.frameStrength=r.racers.map(()=>0),this.effects=new ty(n.world.scene,n.camera,n.views,r.racers,t.trailColor),this.effects.setDensity(t.renderer.profile.particles);let i=e.config.mode===`timetrial`;if(this.hud=new ry(r,{title:e.title,subtitle:e.subtitle,showCoins:e.config.coins,showPosition:!i}),this.hud.showFps=t.showFps,t.ui.append(this.hud.root),e.ghost){this.bestLap=e.ghost.lapTime,this.ghostPlayer=new pt(e.ghost,r.track);let i=t.factory.create(e.ghost.carId,e.ghost.color);i.setGhost(!0),n.world.scene.add(i.root),this.ghostView=new Mv(i,r.track),this.ghostView.hidden=!0}t.audio.startRace(r.racers.length),n.hooks={onTick:()=>this.onTick(),onEvent:e=>this.onEvent(e),onFrame:(e,t)=>this.onFrame(t)},e.level?.tutorial&&this.hud.showPrompt(...ay.throttle),e.config.mode===`multiplayer`&&(this.tagLayer=document.createElement(`div`),this.tagLayer.className=`name-tags`,r.racers.forEach((e,t)=>{if(t===r.localIndex)return;let n=document.createElement(`div`);n.className=`name-tag${e.config.netBot?` bot`:``}`;let i=document.createElement(`small`);i.className=`tag-ping`,n.append(e.config.name,i),n.style.setProperty(`--tag`,`#${e.config.color.toString(16).padStart(6,`0`)}`),this.tagLayer.append(n),this.nameTags.push({el:n,ping:i,index:t})}),t.ui.append(this.tagLayer)),t.renderer.prewarm()}updateNet(e){let t=this.setup.net;if(!t||(this.netTimer-=e,this.netTimer>0))return;this.netTimer=.5,this.hud.setNet(t.isHost?`host`:t.hostId?t.ping(t.hostId)??null:null);let n=this.rc.session.racers;for(let e of this.nameTags){let r=n[e.index];if(r.config.netBot)continue;let i=t.ping(r.config.id);e.ping.textContent=i==null?``:`${Math.round(i)}ms`}}updateNameTags(){if(!this.tagLayer||(this.tagLayer.hidden=this.rc.session.over,this.tagLayer.hidden))return;let e=this.rc.camera,t=this.tagLayer.clientWidth,n=this.tagLayer.clientHeight,r=[];for(let i of this.nameTags){let a=this.rc.views[i.index];iy.copy(a.position),iy.y+=1.7;let o=iy.distanceTo(e.position);iy.project(e);let s=!a.hidden&&iy.z<1&&o<260&&Math.abs(iy.x)<1.2&&Math.abs(iy.y)<1.2;i.el.style.display=s?``:`none`,s&&r.push({t:i,x:(iy.x+1)/2*t,y:(1-iy.y)/2*n,dist:o})}r.sort((e,t)=>e.dist-t.dist);let i=[];for(let e of r){let t=e.t.el.offsetWidth||80,n=e.y;for(let r of i)Math.abs(r.x-e.x)<(r.w+t)/2+4&&Math.abs(r.y-n)<16&&(n=r.y-16);i.push({x:e.x,y:n,w:t});let r=Math.max(.75,Math.min(1,1.15-e.dist/300));e.t.el.style.transform=`translate(${e.x}px, ${n}px) translate(-50%, -100%) scale(${r.toFixed(3)})`,e.t.el.style.opacity=String(Math.max(.25,Math.min(1,1.4-e.dist/180)))}}onTick(){let e=this.rc.session;e.racers.forEach((e,t)=>{this.frameEvents[t]|=e.pendingEvents,this.frameStrength[t]=Math.max(this.frameStrength[t],e.pendingStrength),e.pendingEvents=0,e.pendingStrength=0});let t=this.rc.local;t&&e.phase===`racing`&&!t.finished&&this.recorder.recording&&this.recorder.push(t.input),this.ghostPlayer&&e.phase===`racing`&&(this.ghostPlayer.done?this.ghostView.hidden=!0:this.ghostPlayer.tick())}onEvent(e){let t=this.rc.session,n=this.deps.audio,r=t.localIndex,i=this.rc.local;switch(e.type){case`countdown`:this.hud.countdown(String(e.n)),n.beep(!1);break;case`go`:this.hud.countdown(`GO!`,!0),n.beep(!0),n.fadeInRaceMusic(),i&&this.recorder.begin(i.car,i.progress),this.restartGhost();break;case`launch`:e.racer===r&&e.good&&(this.hud.toast(`PERFECT LAUNCH`,`good`),n.launch(!0));break;case`lap`:case`finish`:if(e.type===`finish`&&e.racer!==r&&i&&!i.finished&&t.config.mode!==`timetrial`){let n=t.racers[e.racer];this.hud.finisher(n.config.name,n.config.color,e.position,e.time)}e.racer===r&&i&&(this.lapDone(e.type===`lap`?e.time:i.lapTimes[i.lapTimes.length-1]),e.type===`lap`?(n.lap(),this.hud.toast(e.lap===t.config.laps?`FINAL LAP`:`LAP ${e.lap}`,`info`)):this.localFinished(e.position));break;case`left`:this.hud.toast(`${t.racers[e.racer].config.name} left the race`,`warn`);break;case`nitroBonus`:if(e.racer===r&&i&&!i.finished){n.nitroBonus(e.kind===`closePass`);let t=e.kind===`overtake`?`OVERTAKE`:e.kind===`closePass`?`CLOSE PASS`:`BUMP`;this.hud.toast(`${t}  +${e.amount} NITRO`,`good`)}break;case`pickup`:if(e.racer===r&&i&&!i.finished){let r=e.kind===`bottle`?t.track.bottles[e.index]:t.track.boxes[e.index];if(hv(t.track,r.s,r.d,r.y,sy),this.effects.coinSparkle(oy.setFromMatrixPosition(sy)),e.kind===`bottle`)this.bottleRun=t.raceTime-this.bottleAt<1.5?this.bottleRun+e.amount:e.amount,this.bottleAt=t.raceTime,n.pickup(`bottle`),this.hud.toast(`NITRO BOTTLE  +${this.bottleRun}`,`good`,`bottle`);else{let t=Math.min(1,e.amount/60);n.pickup(`box`,t),this.hud.toast(`${t>.6?`MEGA NITRO`:t>.25?`NITRO BOOST`:`NITRO`}  +${e.amount}`,`good`)}}break;case`coin`:if(e.racer===r){n.coin();let r=t.track.coins[e.coin];hv(t.track,r.s,r.d,r.y,sy),this.effects.coinSparkle(oy.setFromMatrixPosition(sy))}break;case`reset`:e.racer===r&&this.rc.chase.snap();break;case`raceOver`:this.sendResult()}}lapDone(e){let t=this.rc.local;if(this.recorder.recording){let n=this.rc.session.config,r=this.recorder.finish(n.trackId,t.config.carId,t.config.color,n.seed);if(r&&e<this.bestLap){let t=isFinite(this.bestLap);this.bestLap=e,this.bestGhost=r,n.mode===`timetrial`&&t&&this.hud.toast(`NEW BEST LAP`,`good`)}}t.finished||this.recorder.begin(t.car,t.progress),this.restartGhost()}restartGhost(){this.ghostPlayer&&this.ghostView&&(this.ghostPlayer.restart(),this.ghostView.hidden=!1)}localFinished(e){this.finishedLocal=!0,this.deps.audio.finish(e);let t=this.rc.session.config.mode===`timetrial`;this.hud.banner(t?`FINISH`:`${e===1?`1ST`:e===2?`2ND`:`3RD`} PLACE`,t?``:e===1?`Victory!`:``),this.rc.chase.orbit=!0,this.hud.hidePrompt()}sendResult(){if(this.resultSent)return;this.resultSent=!0;let e=this.rc.session,t=this.rc.local,n=e.standings().map(e=>({name:e.config.name,carId:e.config.carId,color:e.config.color,time:e.finishTime,estimated:e.estimated,isPlayer:e.config.kind===`human`,left:e.left,boss:!!e.config.boss})),r=e.racers.find(e=>e.config.boss);this.onResult?.({setup:this.setup,standings:n,position:t?.position??0,coinsCollected:t?.coins??0,coinsTotal:e.totalCoins(),tricks:t?.car.tricksLanded??0,lapTimes:t?.lapTimes??[],bestLap:t?.bestLap??1/0,bestGhost:this.bestGhost,beatRival:r&&t?t.position<r.position:null})}onFrame(e){let t=this.rc,n=t.session,i=t.local,a=this.deps.audio;if(this.ghostPlayer&&this.ghostView&&!this.ghostView.hidden){let n=t.alpha;this.ghostView.update(this.ghostPlayer.prev,this.ghostPlayer.car,n,e,t.time)}t.paused||this.effects.update(e,t.views,t.focus,t.chase,this.frameEvents,this.frameStrength),this.updateNameTags(),this.updateNet(e);let o=t.camera,s=oy.set(1,0,0).applyQuaternion(o.quaternion);t.views.forEach((e,r)=>{let i=n.racers[r],c=r===n.localIndex,l=c?0:e.position.distanceTo(o.position),u=c?0:s.dot(cy.copy(e.position).sub(o.position).normalize())*.8,d=t.paused||e.hidden;a.engine(r,d?0:i.car.v,d?0:i.input.throttle,i.car.nitroActive,e.hidden?1e4:l,u,i.car.airborne)});let c=n.racers[t.focus],l=this.frameEvents[t.focus],u=this.frameStrength[t.focus];if(t.paused)a.loops(0,!1,0);else{let o=!c.car.airborne&&(c.car.drifting||Math.abs(c.car.slip)>.15)&&c.car.v>12?1:0,s=n.track,d=(V(s,c.car.s,ly).flags&L.TUNNEL)!==0;if(this.tunnelMix+=(+!!d-this.tunnelMix)*Math.min(1,e*5),a.loops(o,c.car.nitroActive,c.car.v,c.car.draft*c.car.towPower,this.tunnelMix),this.passS!==null&&!c.car.falling){let e=r(this.passS,c.car.s,s.length);if(e>0&&e<40)for(let n of t.world.passBys){let i=r(this.passS,n.s,s.length);if(i<=0||i>e)continue;let o=n.d===0?0:n.d-c.car.d,l=n.d===0?1:o<0?0:2;if(t.time-this.passAt[l]<(n.size>=1?.05:.14))continue;this.passAt[l]=t.time;let u=1/(1+Math.max(0,Math.abs(o)-1.5)/3);a.passBy(n.size,o/6,c.car.v,u)}}this.passS=c.car.s,c.car.nitroActive&&!this.wasNitro&&(a.nitroStart(),t.focus===n.localIndex&&this.hud.nitroKick());let f=c.input.brake>.5&&c.car.v>18&&!c.car.airborne;f!==this.wasBraking&&a.brake(f,c.car.v),this.wasBraking=f,this.wasNitro=c.car.nitroActive;let p=(l&Ve.WALL)!==0;p&&(!this.wasWall||u>8)&&a.wall(u),a.scrape(p?c.car.v:0),this.wasWall=p,l&Ve.HAZARD&&a.hazard(),l&Ve.BUMP&&a.wall(u*.7),l&(Ve.LAND_GOOD|Ve.LAND_BAD)&&a.thud(u),l&Ve.BOOST_PAD&&a.boost(),l&Ve.DRIFT_BOOST&&a.driftBoost(),l&Ve.SLINGSHOT&&a.slingshot(),l&Ve.FELL&&a.fall(),i&&t.focus===n.localIndex&&!i.finished&&(l&Ve.TRICK_DONE&&(a.trick(),this.hud.toast(`TRICK LANDED  +NITRO`,`good`)),l&Ve.LAND_BAD&&this.hud.toast(`BAD LANDING`,`warn`),l&Ve.DRIFT_BOOST&&this.hud.toast(`DRIFT BONUS  +NITRO`,`good`),l&Ve.LOOP_ASSIST)}for(let e=0;e<this.frameEvents.length;e++)this.frameEvents[e]=0,this.frameStrength[e]=0;if(this.setup.level?.tutorial&&i&&!this.finishedLocal){let t=n.track.tutorial;if(this.promptTimer>0&&(this.promptTimer-=e,this.promptTimer<=0&&this.hud.hidePrompt()),n.phase===`racing`&&i.progress.lap===0&&this.tutorialIdx<t.length){let e=t[this.tutorialIdx];if(i.progress.unwrapped>=e.s){let t=ay[e.key];t&&(this.hud.showPrompt(...t),this.promptTimer=5),this.tutorialIdx++}}n.phase===`racing`&&this.tutorialIdx===0&&this.promptTimer<=0&&n.raceTime>3&&this.hud.hidePrompt()}let d=null;if(this.ghostPlayer&&i&&!this.ghostView.hidden&&n.phase===`racing`){let e=n.track.length,t=i.progress.unwrapped-i.progress.lap*e;d=(this.ghostPlayer.distance-t)/Math.max(i.car.v,10)}this.hud.update(e,i,c,this.bestLap,d)}frame(e){this.rc.frame(e)}setPaused(e){this.rc.paused=e,this.deps.audio.pauseRace(e)}dispose(){this.deps.audio.brake(!1),this.deps.audio.stopRace(),this.effects.dispose(),this.ghostView?.model.dispose(),this.hud.root.remove(),this.tagLayer?.remove(),this.rc.dispose()}},dy=class extends Ba{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new mc;e.deleteAttribute(`uv`);let t=new J({side:1}),n=new J,r=new Ru(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new q(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new Is(e,n,6),o=new ka;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new q(e,fy(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new q(e,fy(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new q(e,fy(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new q(e,fy(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new q(e,fy(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new q(e,fy(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function fy(e){return new Ql({color:0,emissive:0xffffff,emissiveIntensity:e})}var py=class{factory;canvas;scene=new Ba;camera=new Pu(32,16/9,.1,200);model=null;turntable=new Aa;angle=.6;dragging=!1;lastX=0;spin=0;env;ringMat;disposables=[];constructor(e,t,n){this.factory=t,this.canvas=n;let r=this.scene;r.background=new K(724497),r.fog=new za(724497,16,38);let i=new Od(e);this.env=i.fromScene(new dy,.03).texture,i.dispose(),r.environment=this.env,r.environmentIntensity=.7;let a=new Vu(0xffffff,2.2);a.position.set(2,9,3),a.castShadow=!0,a.shadow.mapSize.set(2048,2048),a.shadow.camera.left=a.shadow.camera.bottom=-5,a.shadow.camera.right=a.shadow.camera.top=5,a.shadow.radius=4;let o=new Vu(0x9fd8ff,1.4);o.position.set(-6,3,-5);let s=new Vu(0xffc27a,.8);s.position.set(6,2,-4),r.add(a,o,s,new Su(0x9aa8b8,1382170,.45));let c=g1(3816770,51);c.repeat.set(6,2);let l=new J({map:c,color:0x9a9da3,roughness:.32,metalness:.1,envMapIntensity:.8}),u=new q(new hc(30,64).rotateX(-Math.PI/2),l);u.receiveShadow=!0,r.add(u),this.disposables.push(c,l,u.geometry);let d=new J({color:1777186,roughness:.35,metalness:.8}),f=new q(new gc(3.6,3.7,.14,96),d);f.position.y=.07,f.receiveShadow=!0,this.turntable.add(f),this.ringMat=new ps({color:new K(0xffb21a).multiplyScalar(2.2),toneMapped:!1});let p=new q(new Bl(3.66,.02,6,128).rotateX(Math.PI/2),this.ringMat);p.position.y=.13,this.turntable.add(p),r.add(this.turntable),this.disposables.push(d,f.geometry,p.geometry,this.ringMat);let m=new ps({color:new K(0xffffff).multiplyScalar(1.8),toneMapped:!1});for(let e=0;e<3;e++){let t=new q(new mc(7,.06,.3),m);t.position.set(0,7,-2+e*2),r.add(t),this.disposables.push(t.geometry)}for(let e=0;e<6;e++){let t=-.75+e*.3,n=new q(new mc(.08,5,.08),m);n.position.set(Math.sin(t)*15,2.5,-Math.cos(t)*15),r.add(n),this.disposables.push(n.geometry)}this.disposables.push(m);let h=new J({color:1382428,roughness:.9}),g=new q(new gc(17,17,12,64,1,!0,Math.PI*.5,Math.PI),h);g.material.side=1,g.position.y=6,r.add(g),this.disposables.push(h,g.geometry),this.camera.position.set(.9,2.2,12.4),this.camera.lookAt(.9,.55,0),this.turntable.position.x=-.4,n.addEventListener(`pointerdown`,this.onDown),window.addEventListener(`pointermove`,this.onMove),window.addEventListener(`pointerup`,this.onUp)}onDown=e=>{this.dragging=!0,this.lastX=e.clientX,this.canvas.style.cursor=`grabbing`};onMove=e=>{this.dragging&&(this.spin=(e.clientX-this.lastX)*.01,this.angle+=this.spin,this.lastX=e.clientX)};onUp=()=>{this.dragging&&(this.canvas.style.cursor=``),this.dragging=!1};show(e,t){this.model&&(this.turntable.remove(this.model.root),this.model.dispose()),this.model=this.factory.create(e,t),this.model.root.position.y=.14,this.model.root.traverse(e=>{e.isMesh&&(e.castShadow=!0)}),this.turntable.add(this.model.root)}setColor(e){this.model?.setColor(e)}update(e,t){this.dragging||(this.spin*=Math.exp(-e*2),this.angle+=e*.25+this.spin),this.turntable.rotation.y=this.angle;let n=.85+Math.sin(t*1.6)*.15;this.ringMat.color.setRGB(2.2*n,1.5*n,.25*n)}dispose(){this.model?.dispose(),this.env.dispose();for(let e of this.disposables)e.dispose();window.removeEventListener(`pointermove`,this.onMove),window.removeEventListener(`pointerup`,this.onUp)}};function my(){return{version:1,playerName:`You`,coins:0,ownedCars:[`rookie`],selectedCar:`rookie`,carColors:{rookie:0},campaign:{stars:Array(yt).fill(0),passed:Array(yt).fill(!1)},bestLaps:{},ghosts:{},settings:{volume:.8,musicVolume:.7,sfxVolume:1,muted:!1,quality:`high`,autoQuality:!0,autoAccelerate:!1,camera:`chase`,showFps:!1},stats:{races:0,wins:0,coinsEarned:0}}}var hy={};function gy(e){let t=e,n=typeof t.version==`number`?t.version:0;for(;n<1;){let e=hy[n];t=e?e(t):{...t,version:n+1},n=t.version}let r=my(),i={...r,...t};return i.settings={...r.settings,...i.settings??{}},i.stats={...r.stats,...i.stats??{}},i.campaign={stars:Array.from({length:yt},(e,t)=>i.campaign?.stars?.[t]??0),passed:Array.from({length:yt},(e,t)=>i.campaign?.passed?.[t]??!1)},i.ownedCars.includes(`rookie`)||i.ownedCars.unshift(`rookie`),i.ownedCars.includes(i.selectedCar)||(i.selectedCar=`rookie`),i}var _y=class{key;constructor(e=`apexrush.save`){this.key=e}load(){try{let e=localStorage.getItem(this.key);return e?gy(JSON.parse(e)):my()}catch{return my()}}save(e){try{localStorage.setItem(this.key,JSON.stringify(e))}catch(t){console.warn(`Save failed, dropping ghosts`,t),e.ghosts={};try{localStorage.setItem(this.key,JSON.stringify(e))}catch{}}}reset(){return localStorage.removeItem(this.key),my()}},vy=class{scope;onMove;enabled=!0;current=null;quiet=!1;constructor(e,t){this.scope=e,this.onMove=t,window.addEventListener(`keydown`,e=>this.onKey(e)),window.addEventListener(`focusin`,e=>this.onFocus(e.target));let n=()=>{this.quiet=!0},r=()=>{setTimeout(()=>this.quiet=!1,0)};window.addEventListener(`pointerdown`,n,!0),window.addEventListener(`click`,n,!0),window.addEventListener(`pointerup`,r),window.addEventListener(`click`,r)}onFocus(e){if(!e.hasAttribute?.(`data-nav`))return;let t=this.current!==null&&this.current!==e&&this.current.isConnected;this.current=e,t&&!this.quiet&&this.enabled&&this.onMove()}items(){let e=this.scope();return e?[...e.querySelectorAll(`[data-nav]`)].filter(e=>!e.disabled&&e.offsetParent!==null):[]}focusFirst(){let e=this.scope()?.querySelector(`[data-autofocus]`)??this.items()[0];this.current=e??null,e?.focus({preventScroll:!1})}onKey(e){if(!this.enabled)return;let t={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code];if(!t||document.activeElement?.tagName===`INPUT`&&(e.code===`ArrowLeft`||e.code===`ArrowRight`))return;let n=this.items();if(!n.length)return;e.preventDefault();let r=document.activeElement;if(!r||!n.includes(r)){n[0].focus();return}let i=r.getBoundingClientRect(),a=i.left+i.width/2,o=i.top+i.height/2,s=null,c=1/0;for(let e of n){if(e===r)continue;let n=e.getBoundingClientRect(),i=n.left+n.width/2-a,l=n.top+n.height/2-o,u=i*t[0]+l*t[1];if(u<=4)continue;let d=u+(Math.abs(i*t[1])+Math.abs(l*t[0]))*2.5;d<c&&(c=d,s=e)}s&&(s.focus(),s.scrollIntoView({block:`nearest`}))}},yy=[`ui/move`,`ui/select`,`ui/back`,`ui/purchase`,`ui/car-select`,`race/brake`,`race/coin`,`race/crash`,`race/nitro`,`race/start`],by=class{host;root;infiniteNitro=!1;timeScale=1;opts={trackId:`skyline`,timeOfDay:`day`,carId:`rookie`,color:ie[0].hex,laps:1,bots:2,difficulty:`normal`,reversed:!1,coins:!0,hazards:.5,autopilot:!1,balanced:!1,catchUp:!1};stats;liveBox;scaleLabel;frames=0;fpsT=performance.now();fps=0;constructor(e){this.host=e;let t=this.opts;this.stats=X(`pre`,{class:`dev-stats`}),this.scaleLabel=X(`span`,null,`1.00x`),this.liveBox=X(`div`,{class:`dev-sec`},X(`h4`,null,`Live race`),Sy(`Autopilot (player)`,!1,e=>this.setAutopilot(e)),Sy(`Infinite nitro`,!1,e=>this.infiniteNitro=e),X(`label`,{class:`dev-row`},`Time scale `,this.scaleLabel,wy(.1,2,.05,1,e=>{this.timeScale=e,this.scaleLabel.textContent=`${e.toFixed(2)}x`})),X(`div`,{class:`dev-btns`},xy(`Finish race now`,()=>this.host.race?.rc.session.forceFinish()),xy(`Restart test`,()=>this.host.startDevRace({...this.opts})),xy(`Quit to menu`,()=>this.host.mainMenu()))),this.root=X(`div`,{class:`dev-panel interactive`,hidden:!0},X(`div`,{class:`dev-head`},X(`b`,null,`DEV TEST SUITE`),X(`span`,null,`F3 to close`)),X(`div`,{class:`dev-sec`},X(`h4`,null,`Test race`),Cy(`Track`,at.map(e=>[e.id,e.name]),t.trackId,e=>t.trackId=e),Cy(`Time of day`,[[`day`,`Day`],[`dusk`,`Dusk`],[`night`,`Night`]],t.timeOfDay,e=>t.timeOfDay=e),Cy(`Car`,re.map(e=>[e.id,e.name]),t.carId,e=>t.carId=e),Cy(`Paint`,ie.map(e=>[String(e.hex),e.name]),String(t.color),e=>t.color=Number(e)),Cy(`Laps`,[[`1`,`1`],[`2`,`2`],[`3`,`3`],[`5`,`5`]],String(t.laps),e=>t.laps=Number(e)),Cy(`Bots`,[[`0`,`None`],[`1`,`1`],[`2`,`2`]],String(t.bots),e=>t.bots=Number(e)),Cy(`Difficulty`,[[`easy`,`Easy`],[`normal`,`Normal`],[`hard`,`Hard`]],t.difficulty,e=>t.difficulty=e),Cy(`Hazards`,[[`0`,`None`],[`0.5`,`Some`],[`1`,`Many`]],String(t.hazards),e=>t.hazards=Number(e)),Sy(`Reversed`,t.reversed,e=>t.reversed=e),Sy(`Coins`,t.coins,e=>t.coins=e),Sy(`Balanced cars`,t.balanced,e=>t.balanced=e),Sy(`Catch-up items`,t.catchUp,e=>t.catchUp=e),Sy(`Start on autopilot`,t.autopilot,e=>t.autopilot=e),X(`div`,{class:`dev-btns`},xy(`Start test race`,()=>this.host.startDevRace({...this.opts}),`primary`)),X(`small`,{class:`dev-note`},`Test races pay no coins and save nothing.`)),this.liveBox,X(`div`,{class:`dev-sec`},X(`h4`,null,`Audio`),X(`div`,{class:`dev-btns`},xy(`Next race track`,()=>this.host.audio.devNextTrack())),X(`div`,{class:`dev-btns wrap`},...yy.map(e=>xy(e,()=>this.host.audio.devPlay(e),`small`)))),X(`div`,{class:`dev-sec`},X(`h4`,null,`Save`),X(`div`,{class:`dev-btns wrap`},xy(`+5000 coins`,()=>this.host.devAddCoins(5e3)),xy(`Unlock all cars`,()=>this.host.devUnlockCars()),xy(`Unlock all levels`,()=>this.host.devUnlockLevels()))),X(`div`,{class:`dev-sec`},X(`h4`,null,`Stats`),this.stats)),this.root.addEventListener(`keydown`,e=>{e.code!==`F3`&&e.stopPropagation()})}get open(){return!this.root.hidden}toggle(){this.root.hidden=!this.root.hidden,this.host.webgl.info.autoReset=!this.open}setAutopilot(e){let t=this.host.race?.rc;t&&(t.autopilot=e?t.makeAutopilot():null)}frame(){if(!this.open)return;let e=this.host.race;this.liveBox.classList.toggle(`off`,!e),this.frames++;let t=performance.now();if(t-this.fpsT>=500){this.fps=this.frames*1e3/(t-this.fpsT),this.frames=0,this.fpsT=t;let n=this.host.webgl.info,r=e?.rc.session,i=e?.rc.local;this.stats.textContent=[`fps        ${this.fps.toFixed(0)}`,`draw calls ${n.render.calls}`,`triangles  ${(n.render.triangles/1e3).toFixed(0)}k`,`geometries ${n.memory.geometries}   textures ${n.memory.textures}`,r?`race       ${r.phase}  t=${r.raceTime.toFixed(1)}s  ${r.config.trackId} ${r.config.timeOfDay}`:`race       none`,i?`player     ${(i.car.v*3.6).toFixed(0)} km/h  lap ${i.progress.lap+1}  pos ${i.position}`:``].join(`
`)}this.host.webgl.info.reset()}};function xy(e,t,n=``){let r=X(`button`,{class:`dev-btn ${n}`},e);return r.addEventListener(`click`,t),r}function Sy(e,t,n){let r=X(`input`,{type:`checkbox`});return r.checked=t,r.addEventListener(`change`,()=>n(r.checked)),X(`label`,{class:`dev-row check`},r,e)}function Cy(e,t,n,r){let i=X(`select`,null,...t.map(([e,t])=>X(`option`,{value:e},t)));return i.value=n,i.addEventListener(`change`,()=>r(i.value)),X(`label`,{class:`dev-row`},X(`span`,null,e),i)}function wy(e,t,n,r,i){let a=X(`input`,{type:`range`,min:String(e),max:String(t),step:String(n),value:String(r)});return a.addEventListener(`input`,()=>i(Number(a.value))),a}var Ty=new class{canvas;ui;renderer;keyboard=new I_;human;factory=new F_;audio=new r1;store=new _y;save;mode=`menu`;race=null;attract=null;attractTrack=0;attractTimer=0;garageScene=null;screenLayer;overlayLayer;screenBack=null;overlayBack=null;nav;last=0;time=0;lastSetup=null;online=null;hiddenSim=0;lastFrameAt=0;lastSimAt=0;simulatedSinceFrame=0;autoQuality=new Lh(e=>{this.save.settings.quality=e,this.persist(),this.applySettings()});constructor(e,t){this.canvas=e,this.ui=t,this.renderer=new Mh(e),this.human=new R_(this.keyboard),this.save=this.store.load(),this.screenLayer=X(`div`,{class:`layer screens`}),this.overlayLayer=X(`div`,{class:`layer overlays`}),t.append(this.screenLayer,this.overlayLayer),this.nav=new vy(()=>this.overlayLayer.firstElementChild??this.screenLayer.firstElementChild,()=>this.audio.hover());let n=()=>this.audio.unlock();window.addEventListener(`keydown`,n),window.addEventListener(`pointerdown`,n),this.dev=new by(this),t.append(this.dev.root),window.addEventListener(`keydown`,e=>{e.code===`F3`&&(e.preventDefault(),this.dev.toggle())}),this.applySettings()}dev;get webgl(){return this.renderer.renderer}lastDev=null;startDevRace(e){this.lastDev=e;let t=Et[e.difficulty],n=e.difficulty===`easy`?3:e.difficulty===`normal`?12:24,r=Array.from({length:e.bots},(r,i)=>wt(i,n+i,t-i*.05,e.color)),i={mode:`quick`,trackId:e.trackId,reversed:e.reversed,laps:e.laps,timeOfDay:e.timeOfDay,hazardDensity:e.hazards,seed:Date.now()&0xffffff,rubberBand:Dt[e.difficulty],coins:e.coins,balancedCars:e.balanced,catchUp:e.catchUp,racers:[...r,{id:`you`,name:this.save.playerName,carId:e.carId,color:e.color,kind:`human`}]},a=ot(e.trackId);this.startRace({config:i,title:`DEV TEST`,subtitle:`${a.name} · ${e.timeOfDay}${e.reversed?` · reversed`:``}`,dev:!0}),e.autopilot&&this.race&&(this.race.rc.autopilot=this.race.rc.makeAutopilot())}devAddCoins(e){this.save.coins+=e,this.persist()}devUnlockCars(){this.save.ownedCars=re.map(e=>e.id),this.persist()}devUnlockLevels(){this.save.campaign.passed=Array(yt).fill(!0),this.persist()}start(){let e=new URLSearchParams(location.search);e.has(`track`)?this.startQuick({trackId:e.get(`track`),laps:Number(e.get(`laps`)??3),difficulty:`normal`,timeOfDay:e.get(`time`)??ot(e.get(`track`)).defaultTime,reversed:e.has(`rev`)}):e.has(`level`)?this.startCampaign(Number(e.get(`level`))):e.has(`room`)?(Tg(),Gg(this,Lt(e.get(`room`))??``)):this.mainMenu(),requestAnimationFrame(e=>this.loop(e))}persist(){this.store.save(this.save)}show(e,t){this.race&&this.endRace(),this.mode===`race`&&(this.mode=`menu`),this.ensureAttract(),this.audio.playMenuMusic(),this.overlay(null),this.screenLayer.replaceChildren(e),this.screenBack=t??null,this.nav.enabled=!0,requestAnimationFrame(()=>this.nav.focusFirst())}overlay(e,t){this.overlayLayer.replaceChildren(...e?[e]:[]),this.overlayBack=e?t??null:null,e&&requestAnimationFrame(()=>this.nav.focusFirst())}gpuInfo(){return this.renderer.gpuInfo()}enableAutoQuality(){let e=this.save.settings;e.autoQuality=!0,e.quality=`high`,this.autoQuality.restart()}mainMenu(){Eg(this)}applySettings(){let e=this.save.settings;this.audio.setVolume(e.volume,e.muted,e.musicVolume,e.sfxVolume),this.renderer.quality!==e.quality&&(this.renderer.setQuality(e.quality),this.attract&&(this.attract.dispose(),this.attract=null,this.mode===`menu`&&this.ensureAttract()),this.autoQuality.restart()),this.human.autoAccelerate=e.autoAccelerate,this.race&&(this.race.hud.showFps=e.showFps,this.race.effects.setDensity(this.renderer.profile.particles))}resetProgress(){this.save=this.store.reset(),this.persist(),this.applySettings(),this.mainMenu()}enterGarage(){return this.garageScene||=new py(this.renderer.renderer,this.factory,this.canvas),this.mode=`garage`,this.renderer.setView(this.garageScene.scene,this.garageScene.camera),this.garageScene}leaveGarage(){this.mode=`menu`,this.attract&&this.renderer.setView(this.attract.world.scene,this.attract.camera,this.attract.world.sky.grade)}playerChoice(){let e=this.save;return{name:e.playerName,carId:e.selectedCar,color:ie[e.carColors[e.selectedCar]??0].hex}}startCampaign(e){let t=vt[Math.max(1,Math.min(vt.length,e))-1],n=Tt(t,this.playerChoice(),(Date.now()&65535)+t.level*101),r=ot(t.trackId);this.startRace({config:n,title:`LEVEL ${t.level}`,subtitle:`${r.name}${t.reversed?` · reversed`:``}${t.rival?` · rival ${t.rival.name}`:``}`,level:t})}startQuick(e){let t=Et[e.difficulty],n=this.playerChoice(),r=e.difficulty===`easy`?3:e.difficulty===`normal`?12:24,i={mode:`quick`,trackId:e.trackId,reversed:e.reversed,laps:e.laps,timeOfDay:e.timeOfDay,hazardDensity:.5,seed:Date.now()&0xffffff,rubberBand:Dt[e.difficulty],coins:!0,racers:[wt(0,r,t,n.color),wt(1,r+1,t-.05,n.color),{id:`you`,...n,kind:`human`}]};this.startRace({config:i,title:`QUICK RACE`,subtitle:`${ot(e.trackId).name}${e.reversed?` · reversed`:``}`})}startTimeTrial(e,t){let n=this.playerChoice(),r=ot(e),i={mode:`timetrial`,trackId:e,reversed:!1,laps:3,timeOfDay:r.defaultTime,hazardDensity:.3,seed:7,rubberBand:0,coins:!1,racers:[{id:`you`,...n,kind:`human`}]};this.startRace({config:i,title:`TIME TRIAL`,subtitle:r.name,ghost:t?this.save.ghosts[e]??null:null})}startOnlineRace(e){let t=e.session.config,n=ot(t.trackId);this.startRace({config:t,session:e.session,net:e.net,title:`ONLINE RACE`,subtitle:`${n.name}${t.reversed?` · reversed`:``}`}),this.online=e,this.startHiddenSim()}startHiddenSim(){this.stopHiddenSim(),this.lastSimAt=performance.now(),this.hiddenSim=window.setInterval(()=>{let e=performance.now();if(!this.race||!this.online)return this.stopHiddenSim();if(e-this.lastFrameAt>250){let t=(e-Math.max(this.lastSimAt,this.lastFrameAt))/1e3;this.lastSimAt=e,this.race.rc.simulate(t),this.simulatedSinceFrame+=t}},100)}stopHiddenSim(){clearInterval(this.hiddenSim),this.hiddenSim=0}abortOnlineRace(){this.online&&(this.online=null,this.endRace())}inOnlineRace(){return this.online!==null&&this.race!==null}startRace(e){this.endRace(),this.attract?.dispose(),this.attract=null,this.mode=`race`,this.screenLayer.replaceChildren(),this.overlay(null),this.nav.enabled=!1,this.human.reset(),this.keyboard.clearPressed(),this.lastSetup=e,this.audio.duckMusic(!1),this.audio.prepareRaceMusic();let t=this.save.settings;this.race=new uy(e,{renderer:this.renderer,factory:this.factory,human:this.human,keyboard:this.keyboard,audio:this.audio,ui:this.screenLayer,cameraMode:t.camera,showFps:t.showFps,trailColor:0xff3d7f}),this.race.onResult=e=>this.onResult(e),new URLSearchParams(location.search).has(`autopilot`)&&(this.race.rc.autopilot=new it(.9,3))}endRace(){let e=this.online;this.online=null,e?.ended(),this.stopHiddenSim(),this.race&&(this.race.dispose(),this.race=null,this.audio.duckMusic(!1))}pause(){this.race&&!this.race.rc.session.over&&(this.online?(this.nav.enabled=!0,this.human.reset(),this.race.rc.inputBlocked=!0,Rg(this,{resume:()=>{this.overlay(null),this.nav.enabled=!1,this.race&&(this.race.rc.inputBlocked=!1),this.keyboard.clearPressed()},quit:()=>{let e=this.online;this.endRace(),e?.leaveRoom()}},!0)):(this.race.setPaused(!0),this.nav.enabled=!0,this.audio.loops(0,!1,0),this.audio.brake(!1),this.audio.duckMusic(!0),Rg(this,{resume:()=>this.resume(),restart:()=>this.lastSetup&&this.restart(),quit:()=>{this.endRace(),this.mode=`menu`,this.mainMenu()}})))}resume(){this.overlay(null),this.nav.enabled=!1,this.audio.duckMusic(!1),this.race?.setPaused(!1),this.keyboard.clearPressed()}restart(){let e=this.lastSetup;e.config.mode===`campaign`&&e.level?this.startCampaign(e.level.level):e.config.mode===`timetrial`?this.startTimeTrial(e.config.trackId,!!e.ghost||!!this.save.ghosts[e.config.trackId]):this.startRace({...e,config:{...e.config,seed:e.config.seed*0x41c64e6d+12345&0xffffff}})}onResult(e){let t=this.save;if(e.setup.dev)return this.devResult(e);let n=e.setup.config,r={result:e,payout:null,earnedStars:0,newStars:0,passed:null,newBest:!1,pbBonus:0,previousBest:t.bestLaps[n.trackId]??1/0};t.stats.races++,e.position===1&&n.mode!==`timetrial`&&t.stats.wins++;let i={position:e.position,coinsCollected:e.coinsCollected,coinsTotal:e.coinsTotal,tricksLanded:e.tricks,beatRival:e.beatRival};if(n.mode===`campaign`&&e.setup.level){let n=e.setup.level.level-1,a=t.campaign.stars[n]??0,o=Nt(i,a);r.payout=o,r.earnedStars=jt(i),r.newStars=o.newStars,r.passed=Mt(i),t.campaign.stars[n]=a|r.earnedStars,r.passed&&(t.campaign.passed[n]=!0),t.coins+=o.total,t.stats.coinsEarned+=o.total}else if(n.mode===`quick`||n.mode===`multiplayer`){let e=Nt(i,7);r.payout=e,t.coins+=e.total,t.stats.coinsEarned+=e.total}!n.reversed&&isFinite(e.bestLap)&&e.bestLap<r.previousBest&&(t.bestLaps[n.trackId]=e.bestLap,e.bestGhost&&(t.ghosts[n.trackId]=e.bestGhost),r.newBest=!0,n.mode===`timetrial`&&isFinite(r.previousBest)&&(r.pbBonus=25,t.coins+=25)),this.persist(),this.nav.enabled=!0;let a=e.setup.level,o=n.mode===`campaign`&&a&&r.passed&&a.level<vt.length;setTimeout(()=>{if(this.race?.setup!==e.setup)return;this.race.hud.clearCenter(),this.audio.pauseRace(!0);let t=this.online;t&&n.mode===`multiplayer`?zg(this,r,{retry:()=>t.backToLobby(),menu:()=>t.leaveRoom(),retryLabel:`Back to lobby`,menuLabel:`Leave room`}):zg(this,r,{next:o?()=>this.startCampaign(a.level+1):void 0,retry:()=>this.restart(),menu:()=>{this.mode=`menu`,n.mode===`campaign`?kg(this,a?.level):n.mode===`timetrial`?Fg(this):n.mode===`quick`?Pg(this):this.mainMenu()}})},1200)}devResult(e){let t={result:e,payout:null,earnedStars:0,newStars:0,passed:null,newBest:!1,pbBonus:0,previousBest:1/0};this.nav.enabled=!0,setTimeout(()=>{this.race?.setup===e.setup&&(this.race.hud.clearCenter(),this.audio.pauseRace(!0),zg(this,t,{retry:()=>this.startDevRace(this.lastDev),menu:()=>this.mainMenu()}))},1200)}ensureAttract(){if(this.attract){this.mode!==`garage`&&this.renderer.setView(this.attract.world.scene,this.attract.camera,this.attract.world.sky.grade);return}let e=at.filter(e=>pg(this.save,e.id)),t=e[this.attractTrack++%e.length],n={mode:`attract`,trackId:t.id,reversed:!1,laps:99,timeOfDay:t.defaultTime,hazardDensity:.3,seed:Date.now()&65535,rubberBand:0,coins:!1,racers:[{id:`a`,name:`A`,carId:this.save.selectedCar,color:ie[this.save.carColors[this.save.selectedCar]??0].hex,kind:`bot`,skill:.8},{id:`b`,name:`B`,carId:`phantom`,color:2985200,kind:`bot`,skill:.75},{id:`c`,name:`C`,carId:`drifter`,color:0xf5c518,kind:`bot`,skill:.7}]};this.attract=new Nv(n,this.renderer,this.factory,null,this.keyboard),this.attract.chase.orbit=!0,this.attract.focus=0,this.attractTimer=0;for(let e=0;e<230;e++)this.attract.session.tick();this.mode===`garage`&&this.garageScene&&this.renderer.setView(this.garageScene.scene,this.garageScene.camera)}fastForward(e){let t=this.race?.rc;if(t)for(let n=0;n<Math.round(e*60)&&!t.session.over;n++)t.step()}loop(e){this.lastFrameAt=performance.now();let t=this.last?e-this.last:16.7,n=Math.min(.1,t/1e3);this.last=e,this.time+=n;let r=this.keyboard;if(r.consume(`Escape`)&&(this.mode===`race`&&this.race?this.overlayBack?this.overlayBack():this.pause():this.overlayBack?(this.audio.back(),this.overlayBack()):this.screenBack&&(this.audio.back(),this.screenBack())),this.mode===`race`&&this.race){if(r.consume(`KeyC`)){let e=this.race.rc.chase;e.mode=z_[(z_.indexOf(e.mode)+1)%z_.length]}if(this.dev.infiniteNitro&&this.race.rc.local&&(this.race.rc.local.car.nitro=999),this.online){let e=Math.max(0,t/1e3-this.simulatedSinceFrame);e>.1&&(this.race.rc.simulate(e-.1),e=.1),this.race.frame(e)}else this.race.frame(n*this.dev.timeScale)}else this.mode===`garage`&&this.garageScene?(this.garageScene.update(n,this.time),this.renderer.render(n)):this.attract&&(this.attractTimer+=n,this.attractTimer>14&&(this.attractTimer=0,this.attract.focus=(this.attract.focus+1)%this.attract.views.length),this.attract.frame(n),this.save.settings.autoQuality&&this.autoQuality.sample(t,this.renderer.quality));this.simulatedSinceFrame=0,this.dev.frame(),r.clearPressed(),requestAnimationFrame(e=>this.loop(e))}}(document.getElementById(`game`),document.getElementById(`ui`));Ty.start(),window.__apex=Ty;