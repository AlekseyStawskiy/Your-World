/* style.js — единый «рисованный» стиль: дороги, земля, деревья, машины */
const STYLE=(()=>{
const SC=2,cache=new Map();
const P=(u,v,w)=>[(u-v)*66,(u+v)*33-(w||0)];
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const sh=(h,f)=>{const c=hx(h);return 'rgb('+c.map(v=>Math.max(0,Math.min(255,Math.round(v*f)))).join(',')+')'};
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function mk(w,h){const c=document.createElement('canvas');c.width=w*SC;c.height=h*SC;const g=c.getContext('2d');g.scale(SC,SC);return [c,g]}
function path(g,p){g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);g.closePath()}
function fillPoly(g,p,col){path(g,p);g.fillStyle=col;g.fill()}
function keep(key,c,ox,oy,w,h){const r={c,ox,oy,w,h};cache.set(key,r);if(cache.size>400)cache.delete(cache.keys().next().value);return r}

/* ---------- Дорога ---------- */
function road(mask){
 const key='r'+mask,hit=cache.get(key);if(hit)return hit;
 const [c,g]=mk(132,72);g.translate(66,33);
 const E=.51;
 const base=[P(-E,-E),P(E,-E),P(E,E),P(-E,E)];
 const gr=g.createLinearGradient(0,-33,0,33);gr.addColorStop(0,'#e7dfc8');gr.addColorStop(1,'#d2c8aa');
 fillPoly(g,base,gr);
 g.strokeStyle='rgba(110,95,70,0.16)';g.lineWidth=0.8;
 for(const k of [-.25,0,.25]){
  g.beginPath();let a=P(k,-.5),b=P(k,.5);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
  g.beginPath();a=P(-.5,k);b=P(.5,k);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
 }
 const rw=.27,rects=[[-rw,rw,-rw,rw]];
 if(mask&2)rects.push([0,.5,-rw,rw]);
 if(mask&8)rects.push([-.5,0,-rw,rw]);
 if(mask&4)rects.push([-rw,rw,0,.5]);
 if(mask&1)rects.push([-rw,rw,-.5,0]);
 const rp=(r,e)=>{
  const u0=r[0]>-.5?r[0]-e:r[0],u1=r[1]<.5?r[1]+e:r[1],v0=r[2]>-.5?r[2]-e:r[2],v1=r[3]<.5?r[3]+e:r[3];
  return [P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)];
 };
 g.save();g.translate(0,2);for(const r of rects)fillPoly(g,rp(r,.04),'#8d8470');g.restore();
 for(const r of rects)fillPoly(g,rp(r,.04),'#cbc2a8');
 g.save();
 g.beginPath();
 for(const r of rects){const p=rp(r,0);g.moveTo(p[0][0],p[0][1]);for(let i=1;i<4;i++)g.lineTo(p[i][0],p[i][1]);g.closePath()}
 g.clip();
 const ag=g.createLinearGradient(0,-33,0,33);ag.addColorStop(0,'#666972');ag.addColorStop(1,'#4d5058');
 g.fillStyle=ag;g.fillRect(-70,-36,140,72);
 const r=rng(mask*131+7);
 for(let i=0;i<160;i++){
  g.fillStyle=r()<0.5?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.13)';
  g.fillRect((r()-.5)*132,(r()-.5)*66,0.6+r()*0.9,0.6+r()*0.9);
 }
 g.restore();
 const bits=[[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]];
 const n=bits.filter(b=>mask&b[0]).length;
 g.lineCap='butt';g.strokeStyle='rgba(238,222,150,0.92)';g.lineWidth=1.6;g.setLineDash([5,5]);
 const ln=(a,b)=>{const p=P(a[0],a[1]),q=P(b[0],b[1]);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()};
 if(mask===5)ln([0,-.5],[0,.5]);
 else if(mask===10)ln([-.5,0],[.5,0]);
 else for(const [bit,du,dv] of bits)if(mask&bit)ln([du*.5,dv*.5],[du*.2,dv*.2]);
 g.setLineDash([]);
 if(n>=3){
  g.fillStyle='rgba(255,255,255,0.82)';
  for(const [bit,du,dv] of bits)if(mask&bit){
   const w=2*(rw-.03)/5;
   for(let i=0;i<5;i++){
    const s0=-rw+.03+i*w,s1=s0+w*.55,t0=.33,t1=.41;
    const q=(t,s)=>du!==0?[du*t,s]:[s,dv*t];
    const a=q(t0,s0),b=q(t1,s0),c2=q(t1,s1),d=q(t0,s1);
    fillPoly(g,[P(a[0],a[1]),P(b[0],b[1]),P(c2[0],c2[1]),P(d[0],d[1])],'rgba(255,255,255,0.82)');
   }
  }
 }
 return keep(key,c,-66,-33,132,72);
}

/* ---------- Земля ---------- */
function ground(kind,base,v){
 const key='g'+kind+base+v,hit=cache.get(key);if(hit)return hit;
 const [c,g]=mk(136,68);g.translate(68,34);
 g.beginPath();g.moveTo(0,-34);g.lineTo(68,0);g.lineTo(0,34);g.lineTo(-68,0);g.closePath();g.clip();
 const gr=g.createLinearGradient(-40,-30,40,30);gr.addColorStop(0,sh(base,1.1));gr.addColorStop(1,sh(base,0.93));
 g.fillStyle=gr;g.fillRect(-70,-36,140,72);
 const r=rng(v*7919+base.charCodeAt(1)*131+base.charCodeAt(3)*17+kind.length);
 for(let i=0;i<7;i++){g.fillStyle=r()<.5?'rgba(0,0,0,0.05)':'rgba(255,255,255,0.06)';g.beginPath();g.ellipse((r()-.5)*100,(r()-.5)*44,10+r()*14,4+r()*7,0,0,6.3);g.fill()}
 const blade=kind==='grass';
 for(let i=0;i<(blade?110:70);i++){
  const x=(r()-.5)*130,y=(r()-.5)*64;
  if(Math.abs(x)/66+Math.abs(y)/33>0.96)continue;
  if(blade){g.strokeStyle=r()<.5?sh(base,.78):sh(base,1.28);g.lineWidth=0.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*1.6,y-1.8-r()*2.2);g.stroke()}
  else{g.fillStyle=r()<.5?sh(base,.82):sh(base,1.18);g.fillRect(x,y,1+r()*1.3,0.8+r()*0.8)}
 }
 if(blade)for(let i=0;i<4;i++){
  if(r()<.55){g.fillStyle=['#fff6c8','#f7d44a','#ffffff','#f29bb3'][Math.floor(r()*4)];g.beginPath();g.arc((r()-.5)*90,(r()-.5)*40,0.9,0,6.3);g.fill()}
 }
 return keep(key,c,-68,-34,136,68);
}
function water(v){
 const key='w'+v,hit=cache.get(key);if(hit)return hit;
 const [c,g]=mk(136,68);g.translate(68,34);
 g.beginPath();g.moveTo(0,-34);g.lineTo(68,0);g.lineTo(0,34);g.lineTo(-68,0);g.closePath();g.clip();
 const gr=g.createLinearGradient(-30,-30,30,30);gr.addColorStop(0,'#4a95c9');gr.addColorStop(1,'#2f74ad');
 g.fillStyle=gr;g.fillRect(-70,-36,140,72);
 const r=rng(v*104729+5);
 g.strokeStyle='rgba(255,255,255,0.22)';g.lineWidth=1;g.lineCap='round';
 for(let i=0;i<7;i++){const x=(r()-.5)*96,y=(r()-.5)*44;g.beginPath();g.moveTo(x-6,y);g.quadraticCurveTo(x,y-2.2,x+6,y);g.stroke()}
 return keep(key,c,-68,-34,136,68);
}

/* ---------- Деревья и камни ---------- */
function blob(g,x,y,rx,ry,c0,c1){
 const gr=g.createRadialGradient(x-rx*.35,y-ry*.4,1,x,y,Math.max(rx,ry));gr.addColorStop(0,c0);gr.addColorStop(1,c1);
 g.fillStyle=gr;g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.3);g.fill();
}
function tree(type,v){
 const key='t'+type+v,hit=cache.get(key);if(hit)return hit;
 const [c,g]=mk(60,84);g.translate(30,74);
 g.fillStyle='rgba(0,0,0,0.22)';g.beginPath();g.ellipse(3,1,15,6,0,0,6.3);g.fill();
 const pal=[['#9ad45f','#2f7d32'],['#b7dd62','#3c8a35'],['#83c46a','#2b6e3a']][v%3];
 if(type===0){
  g.fillStyle='#6f4a2a';g.fillRect(-2,-22,4,22);
  blob(g,0,-40,16,14,pal[0],pal[1]);blob(g,-9,-33,10,9,pal[0],pal[1]);blob(g,9,-34,10,9,pal[0],pal[1]);blob(g,0,-50,9,8,'#c6e87a',pal[0]);
 }else if(type===1){
  g.fillStyle='#5d3f26';g.fillRect(-2,-12,4,12);
  const cols=['#1f5e3a','#2a7446','#34905a'];
  for(let i=0;i<3;i++){const y=-12-i*15,w=17-i*4;
   const gr=g.createLinearGradient(-w,0,w,0);gr.addColorStop(0,sh(cols[2],1.05));gr.addColorStop(1,sh(cols[0],.9));
   g.fillStyle=gr;g.beginPath();g.moveTo(0,y-22);g.lineTo(w,y);g.lineTo(-w,y);g.closePath();g.fill();}
 }else if(type===2){
  g.fillStyle='#e8e6de';g.fillRect(-1.8,-26,3.6,26);
  g.fillStyle='#444';for(let i=0;i<4;i++)g.fillRect(-1.8,-22+i*6,3.6,1.2);
  blob(g,0,-40,12,15,'#d9ee7a','#6fae3a');blob(g,-6,-34,7,8,'#e6f48e','#79b844');
 }else if(type===3){
  blob(g,-7,-6,9,7,pal[0],pal[1]);blob(g,6,-6,9,7,pal[0],pal[1]);blob(g,0,-11,9,8,'#c6e87a',pal[0]);
 }else{
  const gr=g.createLinearGradient(-12,-14,12,2);gr.addColorStop(0,'#c9ccd1');gr.addColorStop(1,'#7c8189');
  g.fillStyle=gr;g.beginPath();g.moveTo(-13,-2);g.lineTo(-8,-13);g.lineTo(3,-16);g.lineTo(13,-6);g.lineTo(11,-1);g.closePath();g.fill();
  g.fillStyle='rgba(255,255,255,0.25)';g.beginPath();g.moveTo(-8,-13);g.lineTo(3,-16);g.lineTo(0,-8);g.closePath();g.fill();
 }
 return keep(key,c,-30,-74,60,84);
}

/* ---------- Машины ---------- */
function isoBox(g,cu,cv,lu,lv,z0,h,col,top){
 const u0=cu-lu/2,u1=cu+lu/2,v0=cv-lv/2,v1=cv+lv/2,z1=z0+h;
 fillPoly(g,[P(u1,v0,z0),P(u1,v1,z0),P(u1,v1,z1),P(u1,v0,z1)],sh(col,0.74));
 fillPoly(g,[P(u0,v1,z0),P(u1,v1,z0),P(u1,v1,z1),P(u0,v1,z1)],sh(col,0.95));
 fillPoly(g,[P(u0,v0,z1),P(u1,v0,z1),P(u1,v1,z1),P(u0,v1,z1)],top||sh(col,1.18));
}
const CARS={
 sedan:{L:.34,W:.17,hb:7,cab:{L:.17,H:6,a:-.02}},
 taxi:{L:.34,W:.17,hb:7,cab:{L:.17,H:6,a:-.02}},
 police:{L:.34,W:.17,hb:7,cab:{L:.17,H:6,a:-.02}},
 van:{L:.38,W:.19,hb:8,cab:{L:.30,H:7,a:-.03}},
 ambulance:{L:.38,W:.19,hb:8,cab:{L:.30,H:7,a:-.03}},
 garbage:{L:.44,W:.2,hb:8,cab:{L:.12,H:6,a:.15},load:{L:.26,H:11,a:-.08}},
 bus:{L:.6,W:.2,hb:15,cab:null}
};
function car(type,col,dir){
 const key='c'+type+col+dir,hit=cache.get(key);if(hit)return hit;
 const D=CARS[type]||CARS.sedan;
 const [c,g]=mk(110,76);g.translate(55,52);
 const m=(a,b)=>dir==='SE'?[a,b]:dir==='NW'?[-a,-b]:dir==='SW'?[-b,a]:[b,-a];
 const alongX=(dir==='SE'||dir==='NW');
 const ext=(la,wb)=>alongX?[la,wb]:[wb,la];
 const B=(a,b,la,wb,z0,h,colr,top)=>{const [cu,cv]=m(a,b),[lu,lv]=ext(la,wb);isoBox(g,cu,cv,lu,lv,z0,h,colr,top)};
 g.fillStyle='rgba(0,0,0,0.25)';{const [sx,sy]=P(0,0);g.beginPath();g.ellipse(sx+2,sy+2,D.L*66*.8,D.L*33*.9+2,0,0,6.3);g.fill()}
 B(0,0,D.L,D.W,2,D.hb-2,col);
 if(D.load)B(D.load.a,0,D.load.L,D.W*.96,D.hb,D.load.H,'#8a96a1');
 if(D.cab){
  const roof=type==='police'?'#f2f4f7':col;
  B(D.cab.a,0,D.cab.L,D.W*.88,D.hb,D.cab.H,roof);
  const [cu,cv]=m(D.cab.a,0),[lu,lv]=ext(D.cab.L,D.W*.88),z0=D.hb+1.2,z1=D.hb+D.cab.H-1.2;
  const u1=cu+lu/2+0.001,v1=cv+lv/2+0.001;
  fillPoly(g,[P(u1,cv-lv/2+.015,z0),P(u1,v1-.015,z0),P(u1,v1-.015,z1),P(u1,cv-lv/2+.015,z1)],'#6f9bb6');
  fillPoly(g,[P(cu-lu/2+.015,v1,z0),P(u1-.015,v1,z0),P(u1-.015,v1,z1),P(cu-lu/2+.015,v1,z1)],'#9ec9e2');
  if(type==='taxi')B(D.cab.a,0,.06,.1,D.hb+D.cab.H,3,'#fff4b8');
  if(type==='police'){B(D.cab.a,-.035,.05,.05,D.hb+D.cab.H,3,'#d6322e');B(D.cab.a,.035,.05,.05,D.hb+D.cab.H,3,'#2f6fd6')}
  if(type==='ambulance'){B(D.cab.a,0,.05,.12,D.hb+D.cab.H,2.5,'#e53935')}
 }else{
  const [cu,cv]=m(0,0),[lu,lv]=ext(D.L,D.W);
  const u1=cu+lu/2+0.001,v1=cv+lv/2+0.001,u0=cu-lu/2,v0=cv-lv/2,z0=D.hb-8,z1=D.hb-2;
  if(alongX)for(let i=0;i<5;i++){const a=u0+.03+i*(D.L-.06)/5;fillPoly(g,[P(a,v1,z0),P(a+.07,v1,z0),P(a+.07,v1,z1),P(a,v1,z1)],'#bfe0f2')}
  else for(let i=0;i<5;i++){const a=v0+.03+i*(D.L-.06)/5;fillPoly(g,[P(u1,a,z0),P(u1,a+.07,z0),P(u1,a+.07,z1),P(u1,a,z1)],'#8db8d0')}
 }
 const [cu,cv]=m(0,0),[lu,lv]=ext(D.L,D.W);
 if(type==='ambulance'){
  const hh=D.hb;
  if(alongX)fillPoly(g,[P(cu-lu/2,cv+lv/2+.001,hh*.35),P(cu+lu/2,cv+lv/2+.001,hh*.35),P(cu+lu/2,cv+lv/2+.001,hh*.6),P(cu-lu/2,cv+lv/2+.001,hh*.6)],'#e53935');
  else fillPoly(g,[P(cu+lu/2+.001,cv-lv/2,hh*.35),P(cu+lu/2+.001,cv+lv/2,hh*.35),P(cu+lu/2+.001,cv+lv/2,hh*.6),P(cu+lu/2+.001,cv-lv/2,hh*.6)],'#e53935');
 }
 const wheels=type==='bus'?[-.36,0,.36]:[-.3,.3];
 for(const f of wheels){
  const a=f*D.L,[wu,wv]=m(a,0);
  const p=alongX?P(wu,cv+lv/2,3.2):P(cu+lu/2,wv,3.2);
  g.fillStyle='#1d1f24';g.beginPath();g.ellipse(p[0],p[1],3.4,4,0,0,6.3);g.fill();
  g.fillStyle='#9aa0a8';g.beginPath();g.ellipse(p[0],p[1],1.4,1.7,0,0,6.3);g.fill();
 }
 const front=(dir==='SE'||dir==='SW'),lc=front?'#fff3b0':'#c62828',zz0=3,zz1=5.6;
 if(alongX){const u=cu+lu/2+.001;for(const s of [-1,1]){const v=cv+s*lv*.26;fillPoly(g,[P(u,v-.022,zz0),P(u,v+.022,zz0),P(u,v+.022,zz1),P(u,v-.022,zz1)],lc)}}
 else{const v=cv+lv/2+.001;for(const s of [-1,1]){const u=cu+s*lu*.26;fillPoly(g,[P(u-.022,v,zz0),P(u+.022,v,zz0),P(u+.022,v,zz1),P(u-.022,v,zz1)],lc)}}
 return keep(key,c,-55,-52,110,76);
}
return {road,ground,water,tree,car};
})();
