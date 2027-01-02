// Společný základ realistických her: hladké písmo, obloha, světlo, povrchy, stromy a pomůcky pro stavbu. Načítá se až po jadro.js (nahrazuje z něj text a nabídku).
'use strict';
// ───────── Písmo: místo pixelového hladké, ať ladí se 3D vzhledem (nahrazuje text() z jádra) ─────────
function text(s,x,y,col,sz,al){
  sz=sz||1;c.font=(sz>1.5?'800 ':'600 ')+9*sz*S+'px system-ui,"Segoe UI",Roboto,sans-serif';c.textBaseline='alphabetic';c.textAlign=al==='c'?'center':al==='r'?'right':'left';
  c.fillStyle='#00000090';c.fillText(s,(x+.5)*S,(y+7.6*sz+.6)*S);c.fillStyle=col||'#fff';c.fillText(s,x*S,(y+7.6*sz)*S);c.textAlign='left';
}
function panel(x,y,w,h,a){c.fillStyle='rgba(12,18,16,'+(a||.72)+')';c.beginPath();if(c.roundRect)c.roundRect(x*S,y*S,w*S,h*S,6*S);else c.rect(x*S,y*S,w*S,h*S);c.fill();}
function drawItems(){ // nabídka bez zvířátek
  const m=menu(),h=m.length*MD+14,y=MY-10;panel(W/2-98,y,196,h,.78);m.forEach(([q],i)=>{const on=i===sel;if(on){c.fillStyle='#3f9d55';c.beginPath();if(c.roundRect)c.roundRect((W/2-92)*S,(MY-4+i*MD)*S,184*S,(MD-1)*S,4*S);else c.rect((W/2-92)*S,(MY-4+i*MD)*S,184*S,(MD-1)*S);c.fill();}text(q,W/2-82,MY+i*MD,on?'#fff':'#e4ece6');});
}
const hl=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u);};
const kvadr=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]].map((p,i,l)=>({a:p,b:l[(i+1)%4]}));
function geo(P,I,U,N){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(U)g.setAttribute('uv',new T.Float32BufferAttribute(U,2));if(N)g.setAttribute('normal',new T.Float32BufferAttribute(N,3));if(I)g.setIndex(I);if(!N)g.computeVertexNormals();return g;}
function hranol(body,y0,y1,f){ // svislý hranol nad mnohoúhelníkem; f = výška podlahy
  const P=[],U=[],n=body.length,q=(a,b,c0,d,u,v)=>{for(const[p,s,w]of[[a,0,0],[b,u,0],[c0,u,v],[a,0,0],[c0,u,v],[d,0,v]]){P.push(...p);U.push(s,w);}};
  const ob=body.reduce((s,p,i)=>{const r=body[(i+1)%n];return s+p[0]*r[1]-r[0]*p[1];},0);const b=ob>0?body.slice().reverse():body;
  for(let i=0;i<n;i++){const a=b[i],d=b[(i+1)%n],l=Math.hypot(d[0]-a[0],d[1]-a[1]),h1=f(...a),h2=f(...d);q([a[0],h1+y0,a[1]],[d[0],h2+y0,d[1]],[d[0],h2+y1,d[1]],[a[0],h1+y1,a[1]],l,Math.abs(y1-y0));}
  for(let i=1;i<n-1;i++)for(const p of[b[0],b[i],b[i+1]]){P.push(p[0],f(...p)+y1,p[1]);U.push(p[0],p[1]);}
  return geo(P,null,U);
}
// ───────── Svět ─────────
const T=window.THREE,glC=document.getElementById('gl');
cap=Math.min(cap,4); // víc než Full HD by 3D zbytečně brzdilo
const nah=(()=>{let s=7;return(a=0,b=1)=>{s=(s*16807)%2147483647;return a+(b-a)*s/2147483647;};})(); // stálá náhoda, ať je zahrada pořád stejná
function platno(w,h,f){const o=document.createElement('canvas');o.width=w;o.height=h;f(o.getContext('2d'),w,h);return o;}
function tex(o,rx,ry,barva=true){const q=new T.CanvasTexture(o);q.wrapS=q.wrapT=T.RepeatWrapping;q.repeat.set(rx||1,ry||1);if(barva)q.colorSpace=T.SRGBColorSpace;q.anisotropy=8;return q;}
function sum(w,h,zr,okt){ // hladký šum s navazujícími okraji, 0–1
  const o=new Float32Array(w*h);let amp=1,cel=0;for(let k=0;k<okt;k++){const n=zr<<k,m=Math.max(1,Math.round(n*h/w)),g=Array.from({length:n*m},()=>nah());cel+=amp;
    for(let y=0;y<h;y++){const v=y/h*m,y0=v|0,fy=v-y0,sy=fy*fy*(3-2*fy);for(let x=0;x<w;x++){const u=x/w*n,x0=u|0,fx=u-x0,sx=fx*fx*(3-2*fx),a=g[y0%m*n+x0%n],b=g[y0%m*n+(x0+1)%n],c0=g[(y0+1)%m*n+x0%n],d=g[(y0+1)%m*n+(x0+1)%n];o[y*w+x]+=amp*((a+(b-a)*sx)*(1-sy)+(c0+(d-c0)*sx)*sy);}}amp*=.5;}
  for(let i=0;i<o.length;i++)o[i]/=cel;return o;
}
// postaví zahradu: n.stromy [x,z,velikost,druh], n.kere [x,z], n.kameny(x,z) → smí tam ležet kámen
function svet(n){
  const r=new T.WebGLRenderer({canvas:glC,antialias:true,powerPreference:'high-performance'});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.02;
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(46,W/H,.05,260);
  // obloha s mraky a sluncem; osvětluje i celou scénu
  const ow=768,oh=384,sm=sum(ow,oh,4,6),nebe=platno(ow,oh,(x,w,h)=>{const d=x.createImageData(w,h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const e=1-j/(h/2),k=(j*w+i)*4;let R,g,b;if(e<0){R=92;g=112;b=72;}else{const q=Math.pow(Math.max(0,1-e),2.6);R=62+q*142;g=122+q*96;b=196+q*42;
      const m=Math.max(0,Math.min(1,(sm[j*w+i]-.5)*4.6))*Math.min(1,e*5)*(1-e*.35),st=238-Math.max(0,sm[Math.min(h-1,j+5)*w+i]-.52)*210;R+=(st-R)*m;g+=(st+3-g)*m;b+=(st+8-b)*m;
      const sx=(i/w-.62)*2*w/h,sy=j/h-.24,sl=Math.exp(-(sx*sx+sy*sy)*1400)*260+Math.exp(-(sx*sx+sy*sy)*70)*46;R+=sl;g+=sl*.96;b+=sl*.85;}
      d.data[k]=R;d.data[k+1]=g;d.data[k+2]=b;d.data[k+3]=255;}x.putImageData(d,0,0);});
  const nt=new T.CanvasTexture(nebe);nt.mapping=T.EquirectangularReflectionMapping;nt.colorSpace=T.SRGBColorSpace;sc.background=nt;const pm=new T.PMREMGenerator(r);sc.environment=pm.fromEquirectangular(nt).texture;pm.dispose();
  sc.fog=new T.Fog('#b9cfd6',22,95);
  const sl=new T.DirectionalLight('#ffeccc',2.7);sl.castShadow=true;sl.shadow.mapSize.set(2048,2048);sl.shadow.bias=-.0006;sl.shadow.normalBias=.012;sl.shadow.radius=3;const sk=sl.shadow.camera;sk.left=sk.bottom=-6;sk.right=sk.top=6;sk.near=1;sk.far=30;sc.add(sl,sl.target,new T.HemisphereLight('#cfe0f2','#6d7a4c',.75));
  // ── povrchy ──
  const vlakna=(z,s,n,dl,tm)=>platno(512,512,(x,w,h)=>{x.fillStyle=`hsl(${z},${s}%,${tm}%)`;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){const a=nah(0,w),b=nah(0,h),u=nah(0,6.28),l=nah(dl*.5,dl);x.strokeStyle=`hsla(${z+nah(-9,9)},${s+nah(-10,10)}%,${tm+nah(-9,11)}%,.7)`;x.lineWidth=nah(.6,1.5);for(const[ox,oy]of[[0,0],[w,0],[0,h],[-w,0],[0,-h]]){if(ox&&(a+ox<-20||a+ox>w+20))continue;if(oy&&(b+oy<-20||b+oy>h+20))continue;x.beginPath();x.moveTo(a+ox,b+oy);x.lineTo(a+ox+Math.cos(u)*l,b+oy+Math.sin(u)*l);x.stroke();}}});
  const kob=vlakna(134,36,17000,6,19),trav=platno(1024,1024,(x,w,h)=>{const v=vlakna(95,36,15000,9,24);for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]])x.drawImage(v,i*512,j*512);x.globalCompositeOperation='overlay';for(let i=0;i<4;i++){x.fillStyle=i%2?'rgba(255,255,225,.09)':'rgba(0,20,0,.12)';x.fillRect(i*256,0,256,h);}x.globalCompositeOperation='source-over';}),pisek=platno(256,256,(x,w,h)=>{const d=x.createImageData(w,h);for(let i=0;i<w*h;i++){const v=nah(-20,20);d.data.set([186+v,156+v,108+v,255],i*4);}x.putImageData(d,0,0);});
  const drevo=platno(512,128,(x,w,h)=>{x.fillStyle='#6f4a2f';x.fillRect(0,0,w,h);for(let i=0;i<150;i++){const y=nah(0,h),q=nah(-3,3);x.strokeStyle=`rgba(${nah()<.5?'60,32,14':'146,106,72'},${nah(.1,.38)})`;x.lineWidth=nah(.5,2);x.beginPath();x.moveTo(0,y);for(let k=0;k<=w;k+=32)x.lineTo(k,y+Math.sin(k/w*6.283*2+i)*q);x.stroke();}for(let i=0;i<3;i++){const a=nah(30,w-30),b=nah(20,h-20);for(let k=9;k>0;k-=2){x.strokeStyle='rgba(52,26,12,.5)';x.beginPath();x.ellipse(a,b,k*1.8,k,0,0,7);x.stroke();}}});
  const kamen=platno(512,512,(x,w,h)=>{x.fillStyle='#6b675f';x.fillRect(0,0,w,h);const q=sum(256,256,8,4);for(let j=0;j<8;j++)for(let i=-1;i<5;i++){const a=i*128+(j%2)*64,t0=nah(-14,14);x.fillStyle=`rgb(${150+t0},${143+t0},${130+t0})`;if(x.roundRect){x.beginPath();x.roundRect(a+3,j*64+3,122,58,7);x.fill();}else x.fillRect(a+3,j*64+3,122,58);}const d=x.getImageData(0,0,w,h);for(let y=0;y<h;y++)for(let i=0;i<w;i++){const v=(q[(y>>1)*256+(i>>1)]-.5)*90+nah(-9,9),k=(y*w+i)*4;d.data[k]+=v;d.data[k+1]+=v;d.data[k+2]+=v;}x.putImageData(d,0,0);});
  const omit=platno(256,256,(x,w,h)=>{const q=sum(256,256,8,5),d=x.createImageData(w,h);for(let i=0;i<w*h;i++){const v=232+(q[i]-.5)*46+nah(-5,5);d.data.set([v,v-4,v-13,255],i*4);}x.putImageData(d,0,0);});
  const list=(z0,z1,sv)=>platno(256,256,(x,w,h)=>{for(let i=0;i<300;i++){const u=nah(0,6.28),q=Math.pow(nah(),.62)*112,a=128+Math.cos(u)*q,b=128+Math.sin(u)*q;x.save();x.translate(a,b);x.rotate(nah(0,6.28));const l=sv+nah(-9,13)-(b-128)*.05;x.fillStyle=`hsl(${nah(z0,z1)},${nah(32,52)}%,${l}%)`;x.beginPath();x.ellipse(0,0,nah(7,12),nah(3.4,5.6),0,0,7);x.fill();x.strokeStyle=`hsla(80,40%,${l+12}%,.5)`;x.lineWidth=.8;x.beginPath();x.moveTo(-8,0);x.lineTo(8,0);x.stroke();x.restore();}});
  const M=(o)=>new T.MeshStandardMaterial(o),mt={
    kob:M({map:tex(kob),bumpMap:tex(kob,1,1,false),bumpScale:.007,roughness:1,envMapIntensity:.6}),
    trav:M({map:tex(trav,65,65),roughness:1,envMapIntensity:.9}),
    drevo:M({map:tex(drevo),bumpMap:tex(drevo,1,1,false),bumpScale:.004,roughness:.62,envMapIntensity:.8}),
    kamen:M({map:tex(kamen),bumpMap:tex(kamen,1,1,false),bumpScale:.012,roughness:.9,envMapIntensity:.7}),
    omit:M({map:tex(omit,2,2),roughness:.92,envMapIntensity:.8}),
    pis:M({map:tex(pisek,2,2),bumpMap:tex(pisek,2,2,false),bumpScale:.006,roughness:1}),
    voda:M({color:'#1d5a63',roughness:.06,metalness:.1,transparent:true,opacity:.86,bumpMap:tex(platno(256,256,(x,w,h)=>{const q=sum(256,256,8,4),d=x.createImageData(w,h);for(let i=0;i<w*h;i++){const v=q[i]*255;d.data.set([v,v,v,255],i*4);}x.putImageData(d,0,0);}),2,2,false),bumpScale:.03}),
    kov:M({color:'#c9ced2',roughness:.25,metalness:1}),cerv:M({color:'#b3241c',roughness:.45,side:T.DoubleSide}),strecha:M({color:'#7a3324',roughness:.8,bumpMap:tex(kamen,3,3,false),bumpScale:.02}),
    kmen:M({color:'#5a4534',roughness:1,bumpMap:tex(drevo,1,3,false),bumpScale:.03}),cerna:M({color:'#0c0d0c',roughness:1,envMapIntensity:.1})};
  const li=[list(84,112,24),list(74,98,26),list(100,130,19)].map(o=>{const t0=tex(o);return new T.MeshStandardMaterial({map:t0,alphaTest:.45,vertexColors:true,roughness:.85,envMapIntensity:1.1});});
  // ── zahrada kolem ──
  const zem=new T.Mesh(new T.CircleGeometry(130,48),mt.trav);zem.rotation.x=-Math.PI/2;zem.position.y=-.1;zem.receiveShadow=true;sc.add(zem);
  // koruny: shluky natočených listových ploch; normály míří od středu (stínují se jako objem), uvnitř a dole jsou tmavší
  const karty=[[],[],[]],kv=new T.Quaternion(),po=new T.Vector3(),nv=new T.Vector3(),eu=new T.Euler();
  const koruna=(x,y,z,rx,ry,n,v,d,tm=1)=>{for(let i=0;i<n;i++){const u=nah(0,6.283),w=Math.acos(nah(-.9,1)),q=Math.pow(nah(.05,1),.45),nx=Math.sin(w)*Math.cos(u),ny=Math.cos(w),nz=Math.sin(w)*Math.sin(u);
    karty[d].push([x+nx*rx*q,y+ny*ry*q,z+nz*rx*q,nx,ny*.75+.45,nz,v*nah(.75,1.3),tm*(.34+.4*q+.26*(ny*q+1)/2)*nah(.88,1.1)]);}};
  const kmeny=new T.Group(),vetev=(a,b,r1,r2)=>{const s=new T.Vector3(...a),e=new T.Vector3(...b),l=s.distanceTo(e),m=new T.Mesh(new T.CylinderGeometry(r2,r1,l,8),mt.kmen);m.position.copy(s).lerp(e,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),e.sub(s).normalize());m.castShadow=true;kmeny.add(m);};
  const strom=(x,z,v,d)=>{const nk=nah(-.12,.12)*v,hk=1.25*v;vetev([x,-.15,z],[x+nk,hk,z],.1*v,.065*v);koruna(x+nk,2.35*v,z,.62*v,.7*v,34,.5*v,d);
    for(let i=0;i<5;i++){const u=i/5*6.283+nah(-.4,.4),q=nah(.5,.78)*v,y=nah(1.75,2.5)*v,bx=x+nk+Math.cos(u)*q,bz=z+Math.sin(u)*q;vetev([x+nk,hk*.96,z],[bx,y-.1*v,bz],.05*v,.018*v);koruna(bx,y,bz,nah(.42,.6)*v,nah(.34,.46)*v,24,.46*v,d);}};
  for(const[x,z,v,d]of n.stromy)strom(x,z,v,d);
  for(let i=0;i<30;i++){const u=i/30*6.283,q=nah(20,34),x=Math.cos(u)*q,z=Math.sin(u)*q-3,y=nah(2.6,4.2);koruna(x,y,z,nah(2.2,3.4),nah(1.9,3),30,nah(1.9,2.7),i%3,.92);koruna(x,1,z,nah(2.6,3.6),1.2,16,1.9,(i+1)%3,.75);}
  for(const[x,z]of n.kere){koruna(x,.1,z,.4,.3,44,.25,(x>0?1:2));koruna(x+.35,.04,z+.2,.26,.2,22,.2,0);}
  const os=new T.Vector3(0,0,1);
  karty.forEach((l,d)=>{ // jedna velká síť na druh listí
    const P=[],N=[],U=[],C=[],I=[];l.forEach(([x,y,z,nx,ny,nz,v,t0],i)=>{nv.set(nx,ny,nz).normalize();kv.setFromEuler(eu.set(nah(0,6.28),nah(0,6.28),nah(0,6.28)));for(const[a,b]of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){po.set(a*v,b*v,0).applyQuaternion(kv);P.push(x+po.x,y+po.y,z+po.z);N.push(nv.x,nv.y,nv.z);U.push(a+.5,b+.5);C.push(t0,t0,t0*.96);}const k=i*4;I.push(k,k+1,k+2,k,k+2,k+3,k,k+2,k+1,k,k+3,k+2);}); // obě strany zvlášť, ať rub listu nezčerná
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);const m=new T.Mesh(g,li[d]);m.castShadow=true;m.receiveShadow=true;m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:li[d].map,alphaTest:.45});sc.add(m);});
  sc.add(kmeny);
  // kameny
  for(let i=0;i<22;i++){const g=new T.IcosahedronGeometry(nah(.07,.2),1),p=g.attributes.position;for(let k=0;k<p.count;k++){const q=.8+.35*Math.abs(Math.sin(p.getX(k)*31+p.getY(k)*47+p.getZ(k)*23));p.setXYZ(k,p.getX(k)*q,p.getY(k)*q*.65,p.getZ(k)*q);}g.computeVertexNormals();const m=new T.Mesh(g,M({color:new T.Color().setHSL(.1,.06,nah(.3,.46)),roughness:1,envMapIntensity:.35}));const s=i%2?1:-1;m.position.set(s*nah(1.5,4.4),-.06,nah(-9,1.5));m.castShadow=m.receiveShadow=true;if(n.kameny(m.position.x,m.position.z))sc.add(m);}
  return{r,sc,cam,sl,mt,M};
}
