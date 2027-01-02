// Mobily jako ovladače: spojení po síti. Používají ho hry i úvodní stránka.
// Stránka dodá: store, state, pads, wired, touchOn, HRA, sfx.life, number (a u mávání mavnuti).
'use strict';
let pokusu=0;
let phones=[],links=[],host=null,code='',phoneMsg='',qr=null;
const LINK=location.protocol==='file:'?'https://chycek21.github.io/hry/':location.href.replace(/[#?].*$/,'').replace(/[^/]*$/,'');
function script(src,ok){const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{phoneMsg='Nepodařilo se načíst spojení';};document.head.appendChild(e);}
function openPhones(){
  if(host)return;
  try{sessionStorage.setItem('rvacka.mobily','1');}catch(e){}
  if(!window.RTCPeerConnection){phoneMsg='Tento prohlížeč spojení neumí';return;}
  phoneMsg='Připravuju…';
  if(!window.Peer)return script('lib/peerjs.min.js',openPhones);
  if(!window.qrcode)return script('lib/qrcode.js',openPhones);
  code=code||store.get('code','');
  if(!/^[0-9]{6}$/.test(code))code=String(Math.floor(100000+Math.random()*900000));
  const me=host=new Peer('rvacka-cz-'+code,window.RV_PEER||{});
  me.on('open',()=>{pokusu=0;store.set('code',code);phoneMsg='';qr=window.qrcode(0,'M');qr.addData(LINK+'ovladac.html#'+code+(touchOn?'-hra':''));qr.make();});
  me.on('connection',c=>{
    const m=c.metadata||{},id=String(m.id||c.peer),kdo=Profil.idOk(m.kdo)?m.kdo:'';
    c.on('open',()=>{const old=links.find(x=>x.id===id);links=links.filter(x=>x!==old).concat({id,c,full:[],kdo});if(old)old.c.close();
      const q=kdo&&Hraci.vse()[kdo];if(q)tell({c},{st:q.moje,z:Profil.stroj()});});
    c.on('data',d=>{const k=links.find(x=>x.c===c);if(!k||!d)return;
      if(d.pr){k.jm=Profil.jmeno(d.pr.jm);k.zv=d.pr.zv;
        if(kdo&&Hraci.obsazeno(kdo,k.jm,links.filter(x=>x!==k&&x.kdo&&x.jm).map(x=>({id:x.kdo,jm:x.jm})))){tell(k,{jn:k.jm});k.jm='';}else tell(k,{jn:''});
        if(kdo)Hraci.prijmi(kdo,k.jm,d.pr.st);posliSin();setTimeout(number,0);return;} // přezdívka a statistiky z jiných zařízení
      if(d.te){if(HRA.pohyb==='telo'&&state==='play'){const i=pads.findIndex(p=>p.phone&&p.phone.id===k.id&&p.phone.key==='t');if(i>=0)telo(i,d.te);}return;} // kroky a náklon
      if(d.lu){if(HRA.pohyb==='luk'&&state==='play'){const i=pads.findIndex(p=>p.phone&&p.phone.id===k.id&&p.phone.key==='t');if(i>=0)luk(i,d.lu);}return;} // natažený luk
      if(d.zi!==undefined){if(HRA.pohyb===true&&state==='play'){const i=pads.findIndex(p=>p.phone&&p.phone.id===k.id&&p.phone.key==='t');if(i>=0)zive(i,+d.zi||0);}return;} // síla během švihu
      k.view=!!d.w;accept(k,d.p||{t:d.b|0});
      if(d.h&&(HRA.pohyb===true||HRA.pohyb==='raketa'||HRA.pohyb==='golf')&&state==='play'){const i=pads.findIndex(p=>p.phone&&p.phone.id===k.id&&p.phone.key==='t');if(i>=0)mavnuti(i,d.h);}});
    c.on('close',()=>{const k=links.find(x=>x.c===c);if(!k)return;links=links.filter(x=>x!==k);
      for(const q of phones)if(q.id===k.id){q.live=false;q.bits=0;}});
  });
  me.on('disconnected',()=>setTimeout(()=>{if(host===me&&!me.destroyed)me.reconnect();},2000));
  me.on('error',e=>{
    if(e.type==='unavailable-id'){me.destroy();if(host===me)host=null;qr=null;
      // po obnovení stránky server kód chvíli drží: zkusí to znovu, teprve pak vezme nový
      if(pokusu++<4)setTimeout(openPhones,1500);else{code='';store.set('code','');openPhones();}}
    else if(!qr){phoneMsg='Spojení se nepovedlo. Je TV na internetu?';me.destroy();if(host===me)host=null;}});
}
// Jeden mobil může posílat víc hráčů: klíč „t" je jeho displej, „g0", „g1"… ovladače spárované s mobilem
function accept(k,p){
  let news=false;k.full=[];
  for(const q of phones)if(q.id===k.id&&!(q.key in p)){q.live=false;q.bits=0;}
  for(const key of Object.keys(p).slice(0,5)){
    let q=phones.find(x=>x.id===k.id&&x.key===key);
    if(!q)q=slot(k.id,key);
    if(!q){k.full.push(key);continue;}
    if(!q.live){q.live=true;q.bits=q.latch=0;news=true;}
    const b=p[key]|0;q.c=k.c;q.latch|=b&~q.bits;q.bits=b;q.seen=performance.now();
  }
  if(news){sfx.life();setTimeout(number,60);}
}
function slot(id,key){
  const q={id,key};
  if(state!=='play'&&state!=='pause')phones=phones.filter(x=>x.live);
  // do hry pro 4 mají přednost ti, kdo byli na úvodní stránce první; kdo se nevejde, zkouší to dál
  if(poradiMob.indexOf(id+key)>=maxH()-wired&&performance.now()<9000)return null;
  if(phones.length+wired<maxH())phones.push(q);
  else{const i=phones.findIndex(x=>!x.live);if(i<0)return null;phones[i]=q;}
  if(state!=='play'&&state!=='pause'&&poradiMob.length){const n=x=>{const i=poradiMob.indexOf(x.id+x.key);return i<0?99:i;};phones.sort((a,b)=>n(a)-n(b));} // po přechodu mezi hrami zůstanou čísla hráčů
  return q;
}
function tell(q,m){try{if(q&&q.c&&q.c.open)q.c.send(m);}catch(e){}}
// přechod na jinou stránku (hra, úvodní stránka); připojené mobily přejdou samy a nechají si pořadí
let poradiMob=[];try{poradiMob=JSON.parse(sessionStorage.getItem('rvacka.poradi'))||[];}catch(e){}
function jinaHra(f){
  try{if(touchOn)sessionStorage.setItem('rvacka.dotyk','1');sessionStorage.setItem('rvacka.poradi',JSON.stringify((l=>l.concat(poradiMob.filter(x=>!l.includes(x)&&links.some(k=>x.startsWith(k.id)))))(phones.filter(q=>q.live).map(q=>q.id+q.key))));}catch(e){}
  if(host){const h=host;host=null;h.destroy();}setTimeout(()=>{location.href=f;},250);}
// žebříček všem připojeným mobilům (víc změn naráz se pošle jednou)
let sinT=0;
function posliSin(){clearTimeout(sinT);sinT=setTimeout(()=>{const si=Hraci.sin(),z=Profil.stroj();for(const k of links)tell(k,{si,z});},400);}
// profil mobilu, který posílá hráče q: počítá se displej, a když nehraje, první spárovaný ovladač
function profil(q){
  if(!q)return null;const k=links.find(x=>x.id===q.id);if(!k||!k.kdo)return null;
  const prvni=phones.filter(x=>x.id===q.id&&x.live).map(x=>x.key).sort((a,b)=>(a==='t'?-1:0)-(b==='t'?-1:0)||(a<b?-1:1))[0];
  return prvni===q.key?k:null;
}
