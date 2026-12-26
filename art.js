/* art.js — процедурная графика зданий (изометрия) */
const ART=(()=>{
const SC=2,CW=140,cache=new Map();
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const sh=(h,f)=>{const c=hx(h);return 'rgb('+c.map(v=>Math.max(0,Math.min(255,Math.round(v*f)))).join(',')+')'};
const H=(a,b,c)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296};
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const face=(P0,P1,u,v)=>[P0[0]+(P1[0]-P0[0])*u,P0[1]+(P1[1]-P0[1])*u-v];
function poly(g,p,fill,stroke){
 g.beginPath();g.moveTo(p[0][0],p[0][1]);
 for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1]);
 g.closePath();
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=0.8;g.stroke()}
}
function slab(g,s,top,side,th){
 th=th||4;
 const L=[-66*s,0],T=[0,-33*s],R=[66*s,0],B=[0,33*s];
 poly(g,[L,B,[B[0],B[1]+th],[L[0],L[1]+th]],sh(side,0.95));
 poly(g,[B,R,[R[0],R[1]+th],[B[0],B[1]+th]],sh(side,0.7));
 poly(g,[T,R,B,L],top);
}
function wins(g,P0,P1,o){
 const dim=o.dim||1,glass=sh(o.glass||'#9fd0ea',dim),lit=sh('#ffe08a',dim);
 for(let r=0;r<o.rows;r++)for(let c=0;c<o.cols;c++){
  const u0=(c+0.2)/o.cols,u1=(c+0.8)/o.cols,v0=o.v0+r*o.fh+o.fh*0.22,v1=v0+o.fh*0.55;
  poly(g,[face(P0,P1,u0,v0),face(P0,P1,u1,v0),face(P0,P1,u1,v1),face(P0,P1,u0,v1)],H(o.seed,r,c)<o.lit?lit:glass,'rgba(0,0,0,0.28)');
 }
}
function door(g,P0,P1,u,w,hh,col){
 poly(g,[face(P0,P1,u,0),face(P0,P1,u+w,0),face(P0,P1,u+w,hh),face(P0,P1,u,hh)],col,'rgba(0,0,0,0.35)');
}
function awning(g,P0,P1,v,h,c1,c2,n){
 for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n;
  poly(g,[face(P0,P1,u0,v),face(P0,P1,u1,v),face(P0,P1,u1,v+h),face(P0,P1,u0,v+h)],i%2?c2:c1)}
}
function line(g,P0,P1,u0,u1,v,h,col){
 poly(g,[face(P0,P1,u0,v),face(P0,P1,u1,v),face(P0,P1,u1,v+h),face(P0,P1,u0,v+h)],col);
}
function box(g,cx,cy,ax,hgt,o){
 const ay=ax/2,b=o.b||0,Tp=[cx,cy-ay-b],Rp=[cx+ax,cy-b],Bp=[cx,cy+ay-b],Lp=[cx-ax,cy-b];
 const U=p=>[p[0],p[1]-hgt];
 poly(g,[Lp,Bp,U(Bp),U(Lp)],sh(o.wall,1),sh(o.wall,0.65));
 poly(g,[Bp,Rp,U(Rp),U(Bp)],sh(o.wall,0.72),sh(o.wall,0.5));
 if(o.wl)wins(g,Lp,Bp,Object.assign({dim:1},o.wl));
 if(o.wr)wins(g,Bp,Rp,Object.assign({dim:0.8},o.wr));
 if(!o.noTop){
  poly(g,[U(Tp),U(Rp),U(Bp),U(Lp)],sh(o.roof||o.wall,1.1),sh(o.wall,0.55));
  if(o.parapet){const c=[cx,cy-b-hgt],f=0.8;
   poly(g,[U(Tp),U(Rp),U(Bp),U(Lp)].map(p=>[c[0]+(p[0]-c[0])*f,c[1]+(p[1]-c[1])*f]),sh(o.roof||o.wall,0.86));}
 }
 return {T:U(Tp),R:U(Rp),B:U(Bp),L:U(Lp),Lb:Lp,Bb:Bp,Rb:Rp,Tb:Tp,c:[cx,cy-b-hgt]};
}
function pyramid(g,cx,cy,ax,hgt,rh,col,over){
 const a=ax*(over||1.12),ay=a/2;
 const Lf=[cx-a,cy-hgt],Bt=[cx,cy+ay-hgt],Rt=[cx+a,cy-hgt],Tp=[cx,cy-ay-hgt],A=[cx,cy-hgt-rh];
 poly(g,[Tp,Rt,A],sh(col,0.7));poly(g,[Tp,Lf,A],sh(col,0.8));
 poly(g,[Lf,Bt,A],sh(col,1.0),sh(col,0.6));
 poly(g,[Bt,Rt,A],sh(col,0.72),sh(col,0.5));
}
function cyl(g,x,y,r,h,col){
 g.fillStyle=sh(col,0.82);g.fillRect(x-r,y-h,2*r,h);
 g.beginPath();g.ellipse(x,y,r,r/2,0,0,Math.PI);g.fill();
 g.fillStyle=sh(col,1.05);g.fillRect(x-r*0.55,y-h,r*0.6,h);
 g.fillStyle=sh(col,1.12);g.beginPath();g.ellipse(x,y-h,r,r/2,0,0,Math.PI*2);g.fill();
}
function tree(g,x,y,s,seed,col){
 g.fillStyle='rgba(0,0,0,0.18)';g.beginPath();g.ellipse(x+2*s,y+1,9*s,4*s,0,0,6.3);g.fill();
 g.fillStyle='#7a5532';g.fillRect(x-1.6*s,y-9*s,3.2*s,10*s);
 const c=col||['#3f9a3a','#4fae3f','#2f8a45'][(((seed|0)%3)+3)%3];
 g.fillStyle=sh(c,0.85);g.beginPath();g.ellipse(x,y-14*s,9*s,8*s,0,0,6.3);g.fill();
 g.fillStyle=c;g.beginPath();g.ellipse(x-2*s,y-17*s,7*s,6.5*s,0,0,6.3);g.fill();
 g.fillStyle=sh(c,1.2);g.beginPath();g.ellipse(x-3.5*s,y-19*s,3.5*s,3*s,0,0,6.3);g.fill();
}

function house(g,L,v){
 const pal=[{w:'#efe0bd',r:'#b8493b'},{w:'#cf8d63',r:'#704b3c'},{w:'#aac0d3',r:'#4f6285'}][v%3];
 const floors=[1,1,2,2,3,3,4,5,6,8][L-1],hi=L>=7,fh=15,hgt=floors*fh+3;
 slab(g,0.97,hi?'#cdc6b0':'#7bba57','#8a7656');
 const ax=hi?34:(L<=2?27:31),cols=L<=2?2:3;
 if(!hi){tree(g,-47,4,0.9,v);tree(g,46,7,0.8,v+1)}
 const wl={cols,rows:floors,fh,v0:5,lit:0.3,seed:v*17+L};
 const b=box(g,0,4,ax,hgt,{wall:pal.w,roof:hi?'#9c9a94':pal.r,parapet:hi,noTop:!hi,wl,wr:Object.assign({},wl,{seed:wl.seed+5})});
 door(g,b.Lb,b.Bb,0.42,0.16,11,'#6a4630');
 if(!hi){
  pyramid(g,0,4,ax,hgt,13+floors*3,pal.r);
  if(L>=3){box(g,ax*0.55,-4,4,10,{wall:'#a55a4a',roof:'#555',b:hgt+4,noTop:false})}
 }else{
  for(let r=1;r<floors;r++){line(g,b.Bb,b.Rb,0.06,0.94,r*fh,2,'rgba(0,0,0,0.25)')}
  box(g,ax*0.4,-6,6,5,{wall:'#bbbbbb',roof:'#dddddd',b:hgt});
  if(L>=9){
   const t=box(g,0,4,ax*0.62,fh*3,{wall:'#c0bcb0',roof:'#8c8a85',parapet:true,b:hgt,
    wl:{cols:2,rows:3,fh,v0:3,lit:0.3,seed:v+L},wr:{cols:2,rows:3,fh,v0:3,lit:0.3,seed:v+L+3}});
   if(L===10){g.strokeStyle='#888';g.lineWidth=1.2;g.beginPath();g.moveTo(t.c[0],t.c[1]);g.lineTo(t.c[0],t.c[1]-22);g.stroke();
    g.fillStyle='#e33';g.beginPath();g.arc(t.c[0],t.c[1]-22,1.8,0,6.3);g.fill()}
  }
 }
}
function shop(g,L,v,name){
 const CFG={
  'Лавка':{ax:28,fl:[1,1,1,2,2,2,2,3,3,3],a1:'#d9503f',wall:['#f2e3c6','#e9c9a0','#d8e3c2']},
  'Бутик':{ax:32,fl:[1,1,2,2,2,3,3,3,4,4],a1:'#7a4fb5',wall:['#f4ece0','#e6d3dc','#d6dfe9']},
  'Супермаркет':{ax:42,fl:[1,1,1,1,2,2,2,3,3,3],a1:'#2e9b57',wall:['#e8ecef','#dfe6d2','#d3dce6']}}[name]||{ax:30,fl:[1,1,1,2,2,2,2,3,3,3],a1:'#d9503f',wall:['#eeeeee']};
 const floors=CFG.fl[L-1],fh=14,gh=19,hgt=gh+(floors-1)*fh,big=name==='Супермаркет';
 slab(g,0.97,big?'#8e9196':'#cdc6b0','#7a7a72');
 if(big){g.strokeStyle='rgba(255,255,255,0.7)';g.lineWidth=1.5;g.setLineDash([4,4]);
  g.beginPath();g.moveTo(0,-27);g.lineTo(54,0);g.lineTo(0,27);g.lineTo(-54,0);g.closePath();g.stroke();g.setLineDash([])}
 const w=CFG.wall[v%3],cy=big?2:5;
 const b=box(g,0,cy,CFG.ax,hgt,{wall:w,roof:'#a9a7a2',parapet:true});
 const cols=big?4:3,seed=v*11+L;
 wins(g,b.Lb,b.Bb,{cols,rows:1,fh:gh-2,v0:1,lit:0.4,seed,dim:1,glass:'#8fd0e8'});
 wins(g,b.Bb,b.Rb,{cols,rows:1,fh:gh-2,v0:1,lit:0.4,seed:seed+3,dim:0.8,glass:'#8fd0e8'});
 if(floors>1){
  wins(g,b.Lb,b.Bb,{cols,rows:floors-1,fh,v0:gh,lit:0.3,seed:seed+9,dim:1});
  wins(g,b.Bb,b.Rb,{cols,rows:floors-1,fh,v0:gh,lit:0.3,seed:seed+13,dim:0.8});
 }
 awning(g,b.Lb,b.Bb,gh-1,6,CFG.a1,'#f4ead8',6);
 awning(g,b.Bb,b.Rb,gh-1,6,sh(CFG.a1,0.8),sh('#f4ead8',0.8),6);
 if(L>=4)box(g,0,cy,CFG.ax*0.28,9,{wall:CFG.a1,roof:'#ffffff',b:hgt});
 if(L>=8)box(g,CFG.ax*0.3,cy-8,6,5,{wall:'#bbbbbb',roof:'#dddddd',b:hgt});
}
function factory(g,L,v){
 const wall=['#b9c0c8','#cfae86','#a9b8ad'][v%3],hgt=[22,24,26,28,30,32,34,36,38,42][L-1];
 slab(g,0.97,'#8c918d','#666a67');
 const ax=L<4?32:36,cx=-4,cy=6;
 if(L>=8)box(g,-30,-6,16,hgt-8,{wall:sh(wall,0.95),roof:'#7f858c',parapet:true});
 const wl={cols:4,rows:1,fh:10,v0:hgt-15,lit:0.2,seed:L+v,glass:'#7fa8c4'};
 const b=box(g,cx,cy,ax,hgt,{wall,roof:'#7f858c',parapet:true,wl,wr:Object.assign({},wl,{seed:L+v+4})});
 door(g,b.Lb,b.Bb,0.1,0.26,hgt*0.5,'#4d5a68');
 line(g,b.Lb,b.Bb,0,1,hgt*0.62,3,'#e07a2f');line(g,b.Bb,b.Rb,0,1,hgt*0.62,3,sh('#e07a2f',0.8));
 const n=1+Math.floor(L/4),P=[[-14,-6],[4,-10],[-26,2]],smoke=[];
 for(let i=0;i<n;i++){
  const chH=22+L*2,px=cx+P[i][0],py=cy+P[i][1];
  box(g,px,py,4,chH,{wall:'#a8554a',roof:'#555555',b:hgt});
  smoke.push([px,py-hgt-chH]);
 }
 if(L>=6){cyl(g,34,16,6,18,'#d0d4d8');cyl(g,44,10,5,15,'#c4c9ce')}
 if(L>=3)box(g,-40,12,5,5,{wall:'#a97c50',roof:'#c49a6c'});
 return {smoke};
}
function store(g,L,v){
 slab(g,0.97,'#9a9a94','#6e6e68');
 const wall=['#c9d3dc','#cdbfa4','#b6c7b8'][v%3],hgt=22+L*2;
 if(L>=5)box(g,-30,-8,18,hgt-6,{wall:sh(wall,0.92),roof:'#6e7f90'});
 const b=box(g,6,8,38,hgt,{wall,roof:'#6e7f90'});
 for(let i=0;i<3;i++){
  door(g,b.Lb,b.Bb,0.08+i*0.3,0.24,hgt*0.62,'#44607c');
  line(g,b.Lb,b.Bb,0.08+i*0.3,0.32+i*0.3,hgt*0.62-3,3,'#e0b83e');
 }
 g.strokeStyle='rgba(0,0,0,0.18)';g.lineWidth=1;
 for(let i=1;i<6;i++){const a=lerp(b.T,b.L,i/6),c=lerp(b.R,b.B,i/6);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(c[0],c[1]);g.stroke()}
 if(L>=3){box(g,40,16,5,5,{wall:'#b98c58',roof:'#d2a66f'});box(g,32,22,4,4,{wall:'#b98c58',roof:'#d2a66f'})}
}
function field(g,L,v){
 slab(g,0.98,'#6b4a2e','#4f3822',4);
 const s=0.9,T=[0,-33*s],R=[66*s,0],B=[0,33*s],Lf=[-66*s,0],n=7;
 const stage=L<=2?0:L<=5?1:L<=8?2:3;
 const C=[['#8fcf5a','#7bbd48'],['#6fb84a','#58a03f'],['#e2c24a','#cfae3a'],['#e6b53b','#d19a2a']][stage];
 g.lineCap='round';g.lineWidth=stage===0?3:5;
 if(stage===0)g.setLineDash([3,5]);
 for(let i=0;i<n;i++){
  const t=(i+0.5)/n,a=lerp(T,Lf,t),b=lerp(R,B,t),p=lerp(a,b,0.08),q=lerp(a,b,0.92);
  g.strokeStyle=C[i%2];g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();
 }
 g.setLineDash([]);
 const bh=11+L;
 box(g,24,-10,13,bh,{wall:'#b9473b',roof:'#6b3b2e',noTop:true});
 pyramid(g,24,-10,13,bh,9,'#5c3a2e');
 if(L>=4){cyl(g,-26,-4,6,22,'#cfd3d8');g.fillStyle='#aeb3ba';g.beginPath();g.ellipse(-26,-26,6,3,0,Math.PI,0);g.fill()}
 if(L>=8)box(g,-6,16,14,9,{wall:'#bfe6e0',roof:'#d8f2ee',parapet:false});
}
function orchard(g,L,v){
 slab(g,0.98,'#79b956','#7a5a3a');
 g.strokeStyle='#d9c9a0';g.lineWidth=5;g.lineCap='round';
 g.beginPath();g.moveTo(-33,-16);g.lineTo(33,16);g.stroke();
 const s=0.62+L*0.05,pts=[];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)pts.push([(i-j)*20,(i+j)*9.5-6,i+j]);
 pts.sort((a,b)=>a[2]-b[2]);
 for(const p of pts){tree(g,p[0],p[1],s,v+p[2],['#3f9a3a','#4fae3f','#2f8a45'][v%3]);
  if(L>=3){g.fillStyle='#d9392b';for(let k=0;k<Math.min(5,L);k++){g.beginPath();g.arc(p[0]-6*s+k*3*s,p[1]-15*s+(k%2)*4*s,1.4,0,6.3);g.fill()}}}
}
function park(g,L,v){
 slab(g,0.98,'#7bc258','#6a5a3a');
 g.strokeStyle='#eadfb5';g.lineWidth=6;g.lineCap='round';
 g.beginPath();g.moveTo(-33,-16);g.lineTo(33,16);g.stroke();g.beginPath();g.moveTo(33,-16);g.lineTo(-33,16);g.stroke();
 for(let i=0;i<14;i++){g.fillStyle=['#f4d03f','#ff8fa3','#ffffff','#ff9f43'][i%4];g.beginPath();g.arc((H(i,v,1)-0.5)*100,(H(i,v,2)-0.5)*40,1.5,0,6.3);g.fill()}
 if(L>=3){g.fillStyle='#3d8cc4';g.beginPath();g.ellipse(-26,10,15,7,0,0,6.3);g.fill();g.fillStyle='#6cc0ee';g.beginPath();g.ellipse(-27,9,12,5,0,0,6.3);g.fill()}
 const spots=[[-46,-2],[44,-2],[0,-24],[0,24],[-22,-14],[24,-14],[30,10],[-10,16],[10,-8],[50,6]];
 const cnt=Math.min(spots.length,2+L);
 const arr=spots.slice(0,cnt).sort((a,b)=>a[1]-b[1]);
 for(const p of arr)tree(g,p[0],p[1]+6,0.8+L*0.03,p[0]+v);
 if(L>=6){cyl(g,0,2,7,5,'#c8ccd0');g.fillStyle='#9fd8f5';g.beginPath();g.ellipse(0,-3,5,2.5,0,0,6.3);g.fill();g.strokeStyle='#d9f2ff';g.lineWidth=1.2;g.beginPath();g.moveTo(0,-3);g.lineTo(0,-11);g.stroke()}
 if(L>=8){box(g,30,2,5,5,{wall:'#e04b4b',roof:'#f2b13a'});box(g,38,8,4,8,{wall:'#3b82c4',roof:'#6cc0ee'})}
}

function get(K,L,v){
 const key=K.id+'_'+L+'_'+v,hit=cache.get(key);if(hit)return hit;
 const hc={house:300,shop:260,fact:280,store:220,farm:200,park:170}[K.type]||240;
 const c=document.createElement('canvas');c.width=CW*SC;c.height=hc*SC;
 const g=c.getContext('2d');g.scale(SC,SC);g.translate(CW/2,hc-35);
 let meta={};
 if(K.type==='house')house(g,L,v);
 else if(K.type==='shop')shop(g,L,v,K.name);
 else if(K.type==='fact')meta=factory(g,L,v)||{};
 else if(K.type==='store')store(g,L,v);
 else if(K.type==='farm')(K.name==='Поле'?field:orchard)(g,L,v);
 else if(K.type==='park')park(g,L,v);
 g.setTransform(1,0,0,1,0,0);
 let x0=c.width,x1=0,y0=c.height,y1=0;
 const d=g.getImageData(0,0,c.width,c.height).data;
 for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){if(d[(y*c.width+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(x1<=x0){x0=0;y0=0;x1=c.width;y1=c.height}
 const s={c,ox:-CW/2,oy:-(hc-35),w:CW,h:hc,bx:x0,by:y0,bw:x1-x0+1,bh:y1-y0+1,smoke:meta.smoke||[]};
 cache.set(key,s);
 if(cache.size>70)cache.delete(cache.keys().next().value);
 return s;
}
return {get,SC};
})();
