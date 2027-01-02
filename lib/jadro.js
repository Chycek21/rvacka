// Společný základ her: kreslení, písmo, zvuk, ovladače, mobily, přenos obrazu, menu a smyčka.
// Hra před načtením nastaví HRA a sama dodá: sfx, TUNES, PAGES, step, render, buildSprites, drawBg, snapGame, showGame, toTitle, vysledek.
'use strict';
// ───────── Konstanty ─────────
const W=480,H=270;
const box=document.getElementById('box'),bgC=document.getElementById('bg'),fgC=document.getElementById('fg');
const bg=bgC.getContext('2d'),c=fgC.getContext('2d');
const rnd=(a,b)=>a+Math.random()*(b-a);
const store={get(k,d){try{const v=localStorage.getItem('rvacka.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('rvacka.'+k,JSON.stringify(v))}catch(e){}}};
const opt={smooth:store.get('smooth',true),music:store.get('music',true),ff:store.get('ff',true)};
// #divak = jen zobrazuje hru, která běží na jiném zařízení (vkládá ji ovladac.html)
const viewer=location.hash==='#divak';
// společný stav
let state='menu',sel=0,mode=0,phase='ready',pt=0,banner='',tick=0,players=[],page='main',np=2,npAuto=0;
let MY=132;const MD=15; // MY: kde začíná nabídka; dlouhá se posune nahoru, ať se vejde
const flip=k=>{opt[k]=!opt[k];store.set(k,opt[k]);},an=v=>v?'ano':'ne',goPage=n=>{page=n;sel=0;};
const menu=()=>page==='hry'?HRY():PAGES[page]();
// přechod mezi hrami (společné menu)
const HRY=()=>HRY_SEZNAM.filter((h,i,l)=>h.soubor!==HRA.soubor&&h.styl===(l.find(q=>q.soubor===HRA.soubor)||{}).styl).map(h=>[h.nazev,()=>jinaHra(h.soubor)]).concat([['Úvodní stránka',()=>jinaHra('./')],['Zpět',()=>{goPage('main');sel=menu().length-1;}]]);

// ───────── Sprity ─────────
const grid=s=>s.trim().split('\n').map(r=>[...r]);
// Scale2x: zjemní hrany pixelové kresby pro vysoké rozlišení
function epx(g){
  const h=g.length,w=g[0].length,o=[];
  const at=(x,y)=>y<0||x<0||y>=h||x>=w?'.':g[y][x];
  for(let y=0;y<h;y++){const a=[],b=[];
    for(let x=0;x<w;x++){const p=g[y][x],A=at(x,y-1),B=at(x+1,y),C=at(x-1,y),D=at(x,y+1);
      a.push(C===A&&C!==D&&A!==B?A:p,A===B&&A!==C&&B!==D?B:p);
      b.push(D===C&&D!==B&&C!==A?C:p,B===D&&B!==A&&D!==C?D:p);}
    o.push(a,b);}
  return o;
}
let S=1,SPR={};
function make(src,pal,flip){
  let g=grid(src);const w=g[0].length,h=g.length;
  if(opt.smooth&&S>1)for(let n=2;n<=Math.min(8,S);n*=2)g=epx(g);
  const cv=document.createElement('canvas');cv.width=w*S;cv.height=h*S;
  const x=cv.getContext('2d'),n=g[0].length,k=w*S/n;
  if(flip){x.translate(w*S,0);x.scale(-1,1);}
  g.forEach((r,j)=>{for(let i=0;i<n;){const p=r[i];let e=i+1;while(e<n&&r[e]===p)e++;
    if(pal[p]){x.fillStyle=pal[p];const X=Math.round(i*k),Y=Math.round(j*k);x.fillRect(X,Y,Math.round(e*k)-X,Math.round((j+1)*k)-Y);}
    i=e;}});
  return {cv,w,h};
}
function spr(n,x,y){const s=SPR[n];
  c.drawImage(s.cv,Math.round(x*S),Math.round(y*S));
}
// kreslí i přes okraj (obraz je do stran nekonečný)
function wspr(n,x,y){spr(n,x,y);const w=SPR[n].w;if(x<0)spr(n,x+W,y);else if(x+w>W)spr(n,x-W,y);}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(Math.round(x*S),Math.round(y*S),Math.ceil(w*S),Math.ceil(h*S));}

// ───────── Pixelové písmo s češtinou ─────────
const F={};
('A01110100011000111111100011000110001B11110100011000111110100011000111110C01110100011000010000100001000101110D11110100011000110001100011000111110E11111100001000011110100001000011111F11111100001000011110100001000010000G01110100011000010111100011000101110H10001100011000111111100011000110001I01110001000010000100001000010001110J00111000100001000010000101001001100K10001100101010011000101001001010001L10000100001000010000100001000011111M10001110111010110101100011000110001N10001110011010110011100011000110001O01110100011000110001100011000101110P11110100011000111110100001000010000Q01110100011000110001101011001001101R11110100011000111110101001001010001S01111100001000001110000010000111110T11111001000010000100001000010000100U10001100011000110001100011000101110V10001100011000110001100010101000100W10001100011000110101101011101110001X10001100010101000100010101000110001Y10001100010101000100001000010000100Z11111000010001000100010001000011111').replace(/([A-Z])([01]{35})/g,(m,a,b)=>{F[a]=b;});
Object.assign(F,{'0':'01110100011001110101110011000101110','1':'00100011000010000100001000010001110','2':'01110100010000100110010001000011111','3':'11110000010000101110000010000111110','4':'00010001100101010010111110001000010','5':'11111100001111000001000011000101110','6':'01110100001000011110100011000101110','7':'11111000010001000100010000100001000','8':'01110100011000101110100011000101110','9':'01110100011000101111000010000101110',
'.':'00000000000000000000000000110001100',',':'00000000000000000000001100010001000',':':'00000011000110000000011000110000000','!':'00100001000010000100001000000000100','?':'01110100010000100110001000000000100','-':'00000000000000001110000000000000000','+':'00000001000010011111001000010000000','/':'00001000010001000100010001000010000','(':'00010001000100001000010000010000010',')':'01000001000001000010000100010001000','×':'00000000001000101010001000101010001','>':'01000001000001000001000100010001000','%':'11001110010001000100010001001110011','°':'01100100101001001100000000000000000'});
const ACC={'\u030c':['01010','00100'],'\u0301':['00010','00100'],'\u030a':['01110','01110']};
const glyphs={};
function glyph(ch,col,sz){
  const key=ch+col+sz;if(glyphs[key])return glyphs[key];
  const d=ch.normalize('NFD'),b=F[d[0]]||F['?'],a=ACC[d[1]];
  const cv=document.createElement('canvas'),u=S*sz;cv.width=Math.ceil(6*u);cv.height=Math.ceil(11*u);
  const x=cv.getContext('2d');
  const dot=(i,j)=>{const X=Math.round(i*u),Y=Math.round(j*u);x.fillRect(X,Y,Math.round((i+1)*u)-X,Math.round((j+1)*u)-Y);};
  for(const[o,f]of[[1,'#0a0b22'],[0,col]]){x.fillStyle=f;
    for(let i=0;i<35;i++)if(b[i]==='1')dot(i%5+o*.7,3+(i/5|0)+o*.7);
    if(a)a.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='1')dot(i+o*.7,j+o*.7);});}
  return glyphs[key]=cv;
}
function text(s,x,y,col,sz,al){ // y = horní hrana písmene
  s=String(s).toUpperCase();sz=sz||1;col=col||'#fff';const w=s.length*6*sz-sz;
  if(al==='c')x-=w/2;else if(al==='r')x-=w;
  for(const ch of s){if(ch!==' ')c.drawImage(glyph(ch,col,sz),Math.round(x*S),Math.round((y-3*sz)*S));x+=6*sz;}
}

// ───────── Zvuk (vlastní osmibitové efekty a melodie) ─────────
let ac=null,master=null,noiseBuf=null;
function wake(){
  if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    try{ac=new A();}catch(e){return;}
    master=ac.createGain();master.gain.value=.32;master.connect(ac.destination);
    noiseBuf=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=noiseBuf.getChannelData(0);
    let v=0;for(let i=0;i<d.length;i++){if(i%6===0)v=Math.random()*2-1;d[i]=v;}}
  if(ac.state==='suspended'){const p=ac.resume();if(p&&p.catch)p.catch(()=>{});}
}
function tone(f0,f1,len,vol,type,at){
  if(!ac||ac.state!=='running')return;const t=ac.currentTime+(at||0),o=ac.createOscillator(),g=ac.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+len);
  g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+len+.01);
}
function noise(len,vol,rate){
  if(!ac||ac.state!=='running')return;const t=ac.currentTime,s=ac.createBufferSource(),g=ac.createGain();
  s.buffer=noiseBuf;s.playbackRate.value=rate;s.loop=true;g.gain.setValueAtTime(vol,t);g.gain.linearRampToValueAtTime(0,t+len);
  s.connect(g);g.connect(master);s.start(t);s.stop(t+len);
}
const seq=(ns,l,v,ty)=>ns.forEach((n,i)=>n&&tone(n,n,l*.9,v,ty,i*l));
const N=n=>n?440*Math.pow(2,(n-69)/12):0;
let tune=null,tt=0;
function play(n){if(tune!==TUNES[n]){tune=n?TUNES[n]:null;tt=0;}}
function musicTick(){
  if(!tune||!opt.music)return;
  if(tt%tune.sp===0){const i=tt/tune.sp%tune.b.length|0,l=tune.sp/60,a=tune.a[i],b=tune.b[i];
    if(a)tone(N(a),N(a),l*1.2,.1);if(b)tone(N(b),N(b),l*1.1,.2,'triangle');}
  tt++;
}

// ───────── Ovládání: ovladače, klávesnice/TV dálkáč, dotyk ─────────
const keys={},touch={l:0,r:0,f:0,t:0,d:0},tuk={}; // tuk: krátké ťuknutí, které by mezi snímky zapadlo
let touchOn=false; // hraje se dotykem přímo na tomhle zařízení
let anyGo=false,anyBack=false;
const KP={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'};
const code2={37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',13:'Enter',32:'Space'};
addEventListener('keydown',e=>{
  const k=e.code||code2[e.keyCode]||e.key;wake();
  if(k==='KeyF'&&!e.repeat)full();
  if(/^Arrow|^Enter|^Space|^Backspace/.test(k))e.preventDefault();
  if(e.repeat)return;keys[k]=1;
  if(/^(Enter|Space|NumpadEnter)$/.test(k))anyGo=true;
  if(/^(Escape|Backspace)$/.test(k)||e.keyCode===461||e.keyCode===10009)anyBack=true;
});
addEventListener('keyup',e=>{keys[e.code||code2[e.keyCode]||e.key]=0;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;});
function full(){const d=document,e=d.documentElement;
  try{if(d.fullscreenElement){d.exitFullscreen();return;}
    const p=(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:'hide'});
    if(p&&p.then)p.then(()=>{if(touchOn&&screen.orientation&&screen.orientation.lock)return screen.orientation.lock('landscape');}).catch(()=>{});}catch(x){}}
// tlačítko pro celou obrazovku na dotykových zařízeních; v režimu celé obrazovky zmizí
if(!viewer&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)&&matchMedia('(any-pointer:coarse)').matches){
  const z=document.createElement('button');z.id='tz';z.textContent='⛶';z.setAttribute('aria-label','Celá obrazovka');document.body.appendChild(z);
  z.addEventListener('click',()=>{touchOn=true;document.getElementById('touch').classList.add('on');full();});
  const o=()=>{z.hidden=!!(document.fullscreenElement||document.webkitFullscreenElement);};
  document.addEventListener('fullscreenchange',o);document.addEventListener('webkitfullscreenchange',o);
}
function hold(id,k){const b=document.getElementById(id);
  b.addEventListener('pointerdown',e=>{e.preventDefault();wake();touch[k]=tuk[k]=1;if(k==='f'&&state!=='play'&&state!=='pick')anyGo=true;if(b.setPointerCapture)b.setPointerCapture(e.pointerId);});
  for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>{touch[k]=0;});
  b.addEventListener('contextmenu',e=>e.preventDefault());}
for(const[i,k]of[['tl','l'],['tr','r'],['tu','u'],['tf','f'],['tb','t'],['td','d']])if(document.getElementById(i))hold(i,k);
document.getElementById('tm').addEventListener('click',()=>{anyBack=true;});
let tapFull=false;
box.addEventListener('pointerdown',e=>{
  tapFull=false;  wake();if(e.pointerType==='touch'&&!viewer)touchOn=true,document.getElementById('touch').classList.add('on');
  const r=box.getBoundingClientRect(),y=(e.clientY-r.top)/r.height*H;
  if(state==='menu'){const i=Math.floor((y-MY+5)/MD);if(i>=0&&i<menu().length){sel=i;tapFull=menu()[i][1]===full;if(!tapFull)anyGo=true;}}
  else if(state==='pick'){ // klepnutím na kartu se mění zvířátko (svoje, nebo hráče bez ovladače)
    const i=Math.floor(((e.clientX-r.left)/r.width*W-pickX(0))/pickS());if(i>=0&&i<pickN()&&(!pads[i]||pads[i].local||pads[i].off))change(i,1);}
  else if(state!=='play')anyGo=true;
});
// celou obrazovku prohlížeč povolí až po dokončeném klepnutí
box.addEventListener('click',()=>{if(tapFull){tapFull=false;full();}});
let pads=[],wired=0;
function readPads(){
  let l=[];try{l=navigator.getGamepads?navigator.getGamepads():[];}catch(e){}
  const tk=k=>{const v=touch[k]||tuk[k];tuk[k]=0;return !!v;};
  pads=touchOn?[{local:true,g:{mapping:'touch',buttons:[]},l:tk('l'),r:tk('r'),u:tk('u'),d:tk('d'),f:HRA.skok&&tk('f'),t:tk(HRA.skok?'t':'f'),start:false,back:false}]:[];
  for(let i=0;i<l.length;i++){const g=l[i];if(!g||!g.connected)continue;
    pads.push(Object.assign({g},padState(g)));}
  wired=pads.length;const now=performance.now(),run=state==='play'||state==='pause';
  for(const q of phones){if(!q.live){if(run)pads.push({g:{mapping:'phone',buttons:[]},off:true});continue;} // při hře drží místo, ať se hráči neprohodí
    if(now-q.seen>900)q.bits=0;            // výpadek: nic nezůstane zmáčknuté
    if(now-q.seen>6000)q.live=false;
    const m=q.bits|q.latch;q.latch=0;
    pads.push({g:{mapping:'phone',buttons:[]},phone:q,l:!!(m&1),r:!!(m&2),u:!!(m&4),d:!!(m&8),f:!!(m&16),t:!!(m&32),start:!!(m&64),back:!!(m&128)});}
}
const prev={};
// ───────── Mobil jako ovladač (přímé spojení po síti, bez Bluetooth) ─────────
const number=()=>{jmena=pads.map(p=>{const k=profil(p.phone);return k?k.jm||'':p.local&&!hostuje()?Profil.jmeno(Profil.cti('jmeno','')):'';});for(const k of links){const n={};pads.forEach((p,i)=>{if(p.phone&&p.phone.id===k.id)n[p.phone.key]=i+1;});tell(k,{n,full:k.full,g:HRA.soubor,la:HRA.a,lb:HRA.b,kr:HRA.kriz?1:0,mv:HRA.pohyb?HRA.pohyb==='raketa'?2:HRA.pohyb==='telo'?3:HRA.pohyb==='luk'?4:HRA.pohyb==='golf'?5:1:0,na:HRA.pohyb?naRade():-1,tr:HRA.pohyb===true&&mode===3&&state==='play'?1:0});}};
setInterval(()=>{if(!viewer)number();},1000);
// ───────── Statistiky hráčů, kteří mají profil (mobil) ─────────
const hraId=HRA.soubor.replace('.html','');
let ceka={},zapsano=true; // ceka: odehrané sekundy, které se ještě neuložily
const kdoHraje=i=>{const p=mode?pads[i]:HRA.pohyb&&pads.find(x=>x.phone)||pads[0];if(!p||p.off)return null;
  if(p.local)return hostuje()?null:{kdo:Profil.ja()};const k=profil(p.phone);return k&&{kdo:k.kdo,c:k.c,zv:k.zv,k};};
function pripis(h,d){const q=Hraci.pridej(h.kdo,hraId,d);if(q&&h.c)tell(h,{st:q.moje,z:Profil.stroj()});}
function ulozCas(){const o=ceka;ceka={};for(const k in o)pripis(links.find(x=>x.kdo===k)||{kdo:k},{s:o[k]});}
let sek=0;
setInterval(()=>{if(viewer||state!=='play')return;
  players.forEach((p,i)=>{const h=kdoHraje(i);if(h)ceka[h.kdo]=(ceka[h.kdo]||0)+1;});if(++sek%15===0)ulozCas();},1000);
// konec hry: dohrané se počítá i s výhrou, z nedohrané zůstane čas a skóre
function zapis(konec){
  if(zapsano||viewer||!players.length)return;zapsano=true;ulozCas();
  const v=vysledek(konec);if(!v)return;players.forEach((p,i)=>{const h=kdoHraje(i);if(h)pripis(h,{h:konec?1:0,v:konec&&v[i].v?1:0,n:v[i].n||0});});posliSin();
}
addEventListener('pagehide',()=>{if(!viewer)ulozCas();});
// zavibruje mobilem hráče i (jen když hraje mobilem)
function buzz(i,v){const q=pads[mode?i:0];if(q&&q.phone)tell(q.phone,{v,k:q.phone.key});else if(q&&q.local){if(navigator.vibrate)navigator.vibrate(v);}else if(q&&!q.off)padRumble(q.g,v);}
// ───────── Přenos obrazu: hostitel posílá stav hry, ostatní si ho sami vykreslí ─────────
let fx=[],lastSnap=0,mine=[],gotAt=0,snapTick=0;
const R1=v=>Math.round(v*10)/10,B1=v=>v?1:0;
function wrapSfx(){for(const n in sfx){const f=sfx[n];sfx[n]=a=>{if(fx.length<20)fx.push([n,a]);f(a);};}}
const padKinds=()=>pads.map(p=>p.off?'-':p.phone?p.phone.key:p.local?'l':'o');
function snapshot(){
  const s=Object.assign({k:tick,s:state,h:phase,q:pt,b:banner,m:mode,e:sel,a:page,c:np,z:picks,J:jmena,y:ready.map(B1),o:[B1(opt.music),B1(opt.smooth)],D:padKinds(),x:fx},state==='play'||state==='pause'?snapGame():{});
  return s;
}
function broadcast(t){
  const to=links.filter(k=>k.view&&k.c.open);
  if(!to.length){fx=[];return;}
  if(t-lastSnap<30)return;lastSnap=t;const s=snapshot();fx=[];
  for(const k of to){const ch=k.c.dataChannel;if(ch&&ch.bufferedAmount>60000)continue;tell(k,{s});} // pomalý příjemce snímek vynechá
}
function show(s,me,loud){
  if(loud)for(const[n,a]of s.x)if(sfx[n])sfx[n](a);
  if(s.k<snapTick&&snapTick-s.k<600)return; // opožděný snímek
  const al=Math.min(1,(performance.now()-gotAt)/34);
  const glide=(o,e)=>{e.px=e.x;e.py=e.y;if(o){e.px=o.px+(o.x-o.px)*al;e.py=o.py+(o.y-o.py)*al;if(HRA.dokola){if(e.x-e.px>W/2)e.px+=W;else if(e.px-e.x>W/2)e.px-=W;}if(Math.abs(e.x-e.px)+Math.abs(e.y-e.py)>60){e.px=e.x;e.py=e.y;}}return e;};
  gotAt=performance.now();snapTick=s.k;mine=me;
  state=s.s;phase=s.h;pt=s.q;banner=s.b;mode=s.m;sel=s.e;page=s.a;np=s.c;picks=s.z;jmena=s.J||[];ready=s.y;opt.music=!!s.o[0];
  if(opt.smooth!==!!s.o[1]){opt.smooth=!!s.o[1];resize(true);}
  pads=s.D.map(k=>k==='-'?{off:true}:k==='l'?{local:true}:k==='o'?{}:{phone:{key:k}});
  if(state==='play'||state==='pause')showGame(s,glide);
}
const edge=(k,v)=>{const p=prev[k];prev[k]=v;return v&&!p;};
let inp=[{},{},{},{},{},{}],nav={};
function readInput(){
  readPads();
  const P=i=>pads[i]||{},K=k=>!!keys[k],two=mode!==0,o=(a,b)=>!!(a||b);
  const all=k=>pads.some(p=>p[k]);
  const p1=two?k=>P(0)[k]:all;
  // druhý hráč: druhý ovladač; bez něj klávesy A/D + W
  inp[0]={l:K('ArrowLeft')||p1('l'),r:K('ArrowRight')||p1('r'),u:K('ArrowUp')||p1('u'),f:!HRA.kriz&&K('ArrowUp')||K('Enter')||HRA.skok&&K('Space')||p1('f'),t:o(HRA.skok?K('ShiftLeft')||K('ShiftRight')||K('KeyX'):K('Space'),p1('t')),d:K('ArrowDown')||p1('d')};
  inp[1]={l:K('KeyA')||P(1).l,r:K('KeyD')||P(1).r,u:K('KeyW')||P(1).u,f:!HRA.kriz&&K('KeyW')||P(1).f,t:K('KeyQ')||P(1).t,d:K('KeyS')||P(1).d};
  for(const i of[2,3])inp[i]={l:P(i).l,r:P(i).r,u:P(i).u,f:P(i).f,t:P(i).t,d:P(i).d};
  const go=edge('go',all('f')),st=edge('st',all('start'));
  if(go||st)wake();
  nav={u:edge('u',K('ArrowUp')||all('u')||state==='menu'&&all('l')),d:edge('d',K('ArrowDown')||all('d')||state==='menu'&&all('r')),go:go||st||anyGo,start:st||edge('ps',K('KeyP')),back:edge('bk',all('back'))||anyBack};
  anyGo=anyBack=false;
}


// ───────── Menu a společné obrazovky ─────────
let testT=0;const anyExit=()=>testT>45||nav.back&&!pads.length;
function toMenu(){zapis(false);state='menu';page='main';sel=Math.min(mode,menu().length-1);mode=0;players=[];toTitle();}
// vrací true, když běží něco jiného než samotná hra
function commonStep(){
  tick++;readInput();musicTick();
  if(state==='menu'){play('title');
    const m=menu();if(nav.u){sel=(sel+m.length-1)%m.length;sfx.move();}if(nav.d){sel=(sel+1)%m.length;sfx.move();}
    const n=Math.min(maxH(),pads.length);if(n!==npAuto){if(n>1)np=n;npAuto=n;} // počet hráčů podle připojených ovladačů
    if(nav.go){sfx.ok();m[sel][1]();}
    else if(nav.back&&page!=='main'){goPage('main');sel=menu().findIndex(x=>x[0]==='Nastavení');}
    return true;}
  if(state==='phone'){if(nav.go||nav.back){state='menu';page='main';sel=pads.length>1?HRA.vic:0;}return true;}
  if(state==='test'){testT=nav.back||pads.some(p=>p.start)||keys.Enter?testT+1:0;if(anyExit())state='menu';return true;}
  if(state==='pick'){pickStep();return true;}
  if(state==='pause'){if(nav.back)toMenu();else if(nav.go||nav.start)state='play';return true;}
  if(nav.start&&phase!=='end'){state='pause';sfx.move();return true;}
  if(nav.back){if(phase==='end')toMenu();else{state='pause';sfx.move();}return true;}
  return false;
}
function commonRender(){
  c.clearRect(0,0,fgC.width,fgC.height);c.imageSmoothingEnabled=false;
  MY=Math.min(132,258-menu().length*MD);
  if(state==='menu')drawMenu();else if(state==='test')drawTest();else if(state==='phone')drawPhone();else if(state==='pick')drawPick();else return false;
  return true;
}
function drawItems(){
  c.globalAlpha=.72;rect(W/2-86,MY-12,172,menu().length*MD+12,'#0b0d2e');c.globalAlpha=1;
  menu().forEach(([m],i)=>{const on=i===sel;text(m,W/2-58,MY+i*MD,on?'#ffe45c':'#fff');if(on)spr(zvir(picks[0],0,(tick>>3)%2?'w':'a'),W/2-78,MY-6+i*MD);});
}
function drawFoot(y){
  const ext=pads.length;
  text(viewer?'Vybírá se A nebo Start':touchOn&&ext<2?'Klepni na položku':ext?(touchOn?'Hráčů: ':'Ovladače: ')+ext:'Stiskni tlačítko na ovladači',W/2,y,ext?'#8be36b':'#ffb02e',1,'c');
}
function drawPause(){
  c.globalAlpha=.6;rect(0,0,W,H,'#05060f');c.globalAlpha=1;text('Pauza',W/2,104,'#ffe45c',3,'c');
  text('Křížek / Enter: pokračovat',W/2,146,'#fff',1,'c');text('Share / Esc: do menu',W/2,162,'#fff',1,'c');
}

// ───────── Výběr zvířátek ─────────
let jmena=[];
let picks=store.get('zvirata',[0,1,2,3,4,5]),ready=[],pickDone=null,pickWait=0;
if(!Array.isArray(picks)||picks.some(v=>!ZVIRATA[v]))picks=[];for(let i=picks.length;i<6;i++)picks.push(i);
const pickN=()=>mode?np:1,pickS=()=>Math.min(112,(W-8)/pickN()),pickX=i=>W/2-pickN()*pickS()/2+i*pickS(),zname=i=>jmena[mode?i:0]||ZVIRATA[picks[i]].n;
// každému se nabídne jeho poslední zvířátko
function nabidni(n){for(let i=0;i<n;i++){const h=kdoHraje(i),v=h&&(h.c?h.zv:Profil.cti('zvire',-1));if(ZVIRATA[v])picks[i]=v;}}
function startPick(m,done){
  mode=m;pickDone=done;pickWait=0;state='pick';ready=[];
  nabidni(pickN());
  for(let i=0;i<6;i++){ready.push(i>0&&!(pads[i]&&!pads[i].off));prev['pl'+i]=prev['pr'+i]=prev['pf'+i]=true;} // kdo nemá ovladač, na toho se nečeká
}
function change(i,d){const n=ZVIRATA.length;picks[i]=(picks[i]+d+n)%n;if(pads[i]&&!pads[i].off||!i)ready[i]=false;sfx.move();}
function pickStep(){
  const n=pickN();
  for(let i=0;i<n;i++){const q=inp[i];
    if(edge('pl'+i,!!q.l))change(i,-1);if(edge('pr'+i,!!q.r))change(i,1);
    if(edge('pf'+i,!!(q.f||q.t))){ready[i]=!ready[i];sfx.ok();}}
  if(nav.back){state='menu';sel=Math.min(mode,menu().length-1);return;}
  pickWait=ready.slice(0,n).every(Boolean)?pickWait+1:0;
  if(pickWait>25||nav.start){store.set('zvirata',picks);
    for(let i=0;i<n;i++){const h=kdoHraje(i);if(h&&h.c){h.k.zv=picks[i];tell(h,{zv:picks[i]});}else if(h)Profil.pis('zvire',picks[i]);}
    prev.f0=prev.f1=prev.f2=prev.f3=true;pickDone();}
}
function drawPick(){
  c.globalAlpha=.82;rect(0,0,W,H,'#0b0d2e');c.globalAlpha=1;
  text('Vyber si zvířátko',W/2,24,'#ffe45c',2,'c');
  for(let i=0;i<pickN();i++){const x=pickX(i)+4,ok=ready[i],b=pickS()-8,v=Math.min(64,b-8),m=x+b/2,y=62;
    rect(x,y,b,146,ok?'#2f7d46':'#2c2768');rect(x,y,b,3,TRICKA[i]);
    text(jmena[i]||'Hráč '+(i+1),m,y+13,PC[i],1,'c');
    const s=SPR[zvir(picks[i],i,ok?(tick>>3)%2?'b':'a':'a')];c.drawImage(s.cv,Math.round((m-v/2)*S),Math.round((y+94-v+(ok?Math.abs(Math.sin(tick/8))*-4:0))*S),Math.round(v*S),Math.round(v*S));
    for(const d of[-1,1])for(let k=0;k<5;k++)rect(m+d*(b/2-6-k)-.5,y+62-k,1.2,1+2*k,'#ffe45c');
    text(ZVIRATA[picks[i]].n,m,y+108,'#fff',1,'c');text(ok?'Připraven':'Vybírá',m,y+126,ok?'#8be36b':'#b9c4ff',1,'c');}
  text('Vlevo / vpravo: změnit     '+(touchOn||viewer?HRA.a:'Křížek')+': potvrdit',W/2,226,'#fff',1,'c');
}
function drawPhone(){
  c.globalAlpha=.88;rect(0,0,W,H,'#0b0d2e');c.globalAlpha=1;
  text('Připojit mobily',W/2,16,'#ffe45c',2,'c');
  const n=pads.length;
  if(viewer)text('Čekáme na další hráče',118,100,'#fff',1,'c');
  else if(phoneMsg||!qr)text(phoneMsg||'Připravuju…',W/2,120,'#ffb02e',1,'c');
  else{
    const m=qr.getModuleCount(),u=Math.max(1,Math.floor(160*S/(m+8))),z=u*(m+8),X=Math.round(30*S),Y=Math.round(52*S);
    c.fillStyle='#fff';c.fillRect(X,Y,z,z);c.fillStyle='#000';
    for(let i=0;i<m;i++)for(let j=0;j<m;j++)if(qr.isDark(i,j))c.fillRect(X+(j+4)*u,Y+(i+4)*u,u,u);
    const x=214;text('1. Namiř foťák mobilu na kód',x,62);text('2. Klepni na Připojit',x,82);text('3. Další hráči udělají totéž',x,102);
    text('Kód: '+code,x,128,'#7fd8ff',2);
  }
  { const x=214;
    for(let i=0;i<maxH();i++){const q=pads[i],X=x+i%2*126,Y=(maxH()>4?146:158)+(i>>1)*(maxH()>4?21:24);rect(X,Y,120,18,q?'#3f9c4b':'#2c2768');text((jmena[i]||'Hráč '+(i+1))+': '+(q?q.local?viewer?'hostitel':'tady':q.phone?q.phone.key==='t'?'mobil':'přes mobil':'ovladač':'čekám'),X+7,Y+6,q?PC[i]:'#b9c4ff');}
  }
  text('Ovladače jde spárovat i s mobilem',214,212,'#b9c4ff');
  text(n?touchOn?'Všichni připojeni? Klepni sem':'Všichni připojeni? Stiskni A':'Zpět: Enter nebo Křížek',W/2,240,'#fff',1,'c');
}
function drawTest(){
  c.globalAlpha=.8;rect(0,0,W,H,'#0b0d2e');c.globalAlpha=1;
  text('Test ovladačů',W/2,18,'#ffe45c',2,'c');
  if(!navigator.getGamepads&&!pads.length)text('Prohlížeč ovladače nepodporuje',W/2,110,'#ff7a5c',1,'c');
  else if(!pads.length){text('Žádný ovladač. Spáruj ho v nastavení',W/2,104,'#fff',1,'c');text('televize a stiskni libovolné tlačítko.',W/2,120,'#fff',1,'c');}
  pads.slice(0,4).forEach((p,i)=>{const X=10+i*117;
    text('Hráč '+(i+1),X,56,PC[i],2);text(p.phone?'Mobil':p.g.mapping==='standard'?'Standardní':'Jiné mapování',X,80,'#fff');
    const b=(n,on,x,y)=>{rect(X+x,y,52,18,on?'#3f9c4b':'#2c2768');text(n,X+x+26,y+6,'#fff',1,'c');};
    b('Vlevo',p.l,0,100);b('Vpravo',p.r,55,100);b('Nahoru',p.u,0,122);b('Dolů',p.d,55,122);b(HRA.a,p.f,0,144);b(HRA.b,p.t,55,144);b('Options',p.start,0,166);b('Share',p.back,55,166);
    const on=[];for(let k=0;k<p.g.buttons.length;k++)if(p.g.buttons[k].pressed)on.push(k);text('Tlačítka: '+on.join(' '),X,192,'#b9c4ff');});
  text('Zpět: podrž Options nebo Enter',W/2,240,'#fff',1,'c');
}

// ───────── Rozlišení a smyčka ─────────
let cap=8,lastS=0; // cap: nejvyšší rozlišení, které zařízení zvládá plynule; pamatuje se i pro další hru
try{cap=Math.max(2,Math.min(8,+sessionStorage.getItem('rvacka.cap')||8));}catch(e){}
let bezi=false; // hra už je celá načtená
function resize(force){
  if(!bezi)return;
  const w=innerWidth,h=innerHeight,k=Math.min(w/W,h/H),d=window.devicePixelRatio||1;
  box.style.width=W*k+'px';box.style.height=H*k+'px';box.style.left=(w-W*k)/2+'px';box.style.top=(h>w?Math.min(60,(h-H*k)/2):(h-H*k)/2)+'px';
  const s=Math.max(1,Math.min(cap,Math.ceil(k*d-.05)));
  if(s===lastS&&force!==true)return;
  S=lastS=s;for(const v of[bgC,fgC]){v.width=W*S;v.height=H*S;}
  for(const g in glyphs)delete glyphs[g];buildSprites();drawBg();
}
addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(!viewer&&document.hidden&&state==='play'&&phase!=='end')state='pause';});
// displej hostitele nesmí za hry zhasnout
let lock=null;
setInterval(async()=>{try{if(!viewer&&!lock&&!document.hidden&&(state==='play'||links.length)&&navigator.wakeLock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null;});}}catch(e){}},3000);
const touchBox=document.getElementById('touch');
let last=0,acc=0,slow=0,cnt=0;const DT=1000/60;
function frame(t){
  requestAnimationFrame(frame);
  let d=t-last;last=t;if(d>250){d=DT;}
  // když televize nestíhá, sníží se rozlišení
  cnt++;if(d>25)slow++;if(cnt>=90){if(slow>45&&S>2&&!document.hidden){cap=Math.max(2,S>5?S-2:S-1);try{if(!viewer)sessionStorage.setItem('rvacka.cap',cap);}catch(e){}resize();}cnt=slow=0;}
  acc+=d;if(Math.abs(d-DT)<1.2)acc=Math.round(acc/DT)*DT;
  touchBox.classList.toggle('hid',state==='phone');
  if(viewer){const e=t-gotAt;tick=snapTick+Math.max(0,Math.min(3,e/DT|0));render(Math.max(0,Math.min(1,e/34)));return;}
  let n=0;while(acc>=DT-.01&&n<5){step();acc-=DT;n++;if(state==='play'){if(phase==='end')zapis(true);else zapsano=false;}}if(n===5)acc=0;
  mine=links.some(k=>k.view)?pads.map((p,i)=>p.local?i:-1).filter(i=>i>=0):[];broadcast(t);
  render(state==='play'?Math.max(0,Math.min(1,n&&acc<1?1:acc/DT)):1);
}
function startHra(){
  bezi=true;wrapSfx();resize(true);requestAnimationFrame(frame);
  let m=null;try{m=sessionStorage.getItem('rvacka.mobily');}catch(e){}
  try{if(!viewer&&sessionStorage.getItem('rvacka.dotyk')){sessionStorage.removeItem('rvacka.dotyk');touchOn=true;touchBox.classList.add('on');}}catch(e){}
  if(!viewer&&m)openPhones(); // po obnovení stránky nebo přechodu z druhé hry se mobily připojí samy
}
