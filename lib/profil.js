// Profily hráčů a statistiky. Používá je úvodní stránka, hry i stránka ovladače.
// Každý mobil má stálé id a přezdívku. Každé zařízení, kde hra běží (televize, notebook…), má také id a vede si
// u hráče jen svoji část statistik; mobil si pamatuje části ze všech zařízení, takže se nic neztratí ani nepočítá dvakrát.
// Část = {bowling:{s:sekundy,h:hry,v:výhry,n:nejlepší skóre},…}
'use strict';
const Profil=(()=>{
  const cti=(k,d)=>{try{const v=localStorage.getItem('rvacka.'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}};
  const pis=(k,v)=>{try{localStorage.setItem('rvacka.'+k,JSON.stringify(v));}catch(e){}};
  const nove=()=>{let s='';while(s.length<10)s+=Math.random().toString(36).slice(2);return s.slice(0,10);};
  const idOk=i=>typeof i==='string'&&/^[a-z0-9]{6,16}$/.test(i);
  const staly=k=>{let v=cti(k,'');if(!idOk(v)){v=nove();pis(k,v);}return v;};
  const jmeno=t=>String(t||'').replace(/[^\p{L}\p{N} .-]/gu,'').replace(/\s+/g,' ').trim().slice(0,10);
  const cislo=v=>Number.isFinite(v)&&v>0?Math.min(Math.round(v),1e9):0;
  const HRY_ID=()=>HRY_SEZNAM.map(h=>h.soubor.replace('.html',''));
  // data z druhého zařízení se vždy projdou a ořežou
  const cast=o=>{const r={};if(o&&typeof o==='object')for(const h of HRY_ID()){const q=o[h];if(q&&typeof q==='object')r[h]={s:cislo(q.s),h:cislo(q.h),v:cislo(q.v),n:cislo(q.n)};}return r;};
  const secti=(...l)=>{const r={};for(const o of l)for(const h in cast(o)){const q=cast(o)[h],a=r[h]=r[h]||{s:0,h:0,v:0,n:0};a.s+=q.s;a.h+=q.h;a.v+=q.v;a.n=Math.max(a.n,q.n);}return r;};
  const souhrn=o=>{const r={s:0,h:0,v:0};for(const h in o)for(const k in r)r[k]+=o[h][k];return r;};
  const cas=s=>s<60?(s?'pod minutu':'0 min'):s<3600?Math.floor(s/60)+' min':Math.floor(s/3600)+' h '+Math.floor(s%3600/60)+' min';
  return{cti,pis,idOk,jmeno,cast,secti,souhrn,cas,ja:()=>staly('kdo'),stroj:()=>staly('stroj')};
})();
// Hráči, kteří hráli na tomhle zařízení: {id:{jm,moje:část odsud,jinde:část z ostatních zařízení,t}}
const Hraci={
  vse(){const v=Profil.cti('hraci',{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{};},
  uprav(id,f){if(!Profil.idOk(id))return null;const v=this.vse(),q=v[id]=v[id]||{jm:'',moje:{},jinde:{},t:0};f(q);q.t=Date.now();Profil.pis('hraci',v);return q;},
  pridej(id,hra,d){const q=this.uprav(id,q=>{const a=q.moje[hra]=q.moje[hra]||{s:0,h:0,v:0,n:0};a.s+=d.s||0;a.h+=d.h||0;a.v+=d.v||0;a.n=Math.max(a.n,d.n||0);});
    if(q&&id===Profil.ja())this.sobe(q.moje);return q;},
  // mobil poslal části ze všech zařízení; ta zdejší platí podle nás, jen když ji nemáme, vezme se od něj
  prijmi(id,jm,st){const tady=Profil.stroj(),jine=[];st=st&&typeof st==='object'?st:{};for(const k of Object.keys(st).slice(0,40))if(k!==tady)jine.push(st[k]);
    this.uprav(id,q=>{q.jm=jm;q.jinde=Profil.secti(...jine);if(!Object.keys(q.moje).length)q.moje=Profil.cast(st[tady]);});},
  // jméno patří jen jednomu hráči; když ho mají dva, nechá si ho ten, kdo má odehráno víc. zive = id právě připojených se stejným jménem
  obsazeno(id,jm,zive=[]){if(!jm)return false;const n=s=>String(s).toLocaleLowerCase('cs'),t=this.tabulka(),ja=t.find(r=>r.id===id),moje=ja&&n(ja.jm)===n(jm)?ja.celkem.s:-1;
    return t.some(r=>r.id!==id&&n(r.jm)===n(jm)&&r.celkem.s>=moje)||moje<0&&zive.some(x=>x.id!==id&&n(x.jm)===n(jm));},
  // hraje se přímo na mobilu: svoje části vidí i jeho stránka ovladače
  sobe(moje){const s=Profil.cti('stat',{});s[Profil.stroj()]=moje;Profil.pis('stat',s);},
  // celý žebříček tohohle zařízení pro připojené mobily
  sin(){const v=this.vse(),r={};for(const id of Object.keys(v).sort((a,b)=>v[b].t-v[a].t).slice(0,40))r[id]={jm:this.popis(id,v[id]),po:Profil.secti(v[id].moje,v[id].jinde)};return r;},
  // mobil si uloží žebříček z televize z; vždy celý znovu, takže zmizí i hráči, které tam někdo odebral
  ulozSin(z,o){if(!Profil.idOk(z)||!o||typeof o!=='object')return;const a=Profil.cti('sin',{}),r={};for(const id of Object.keys(o).slice(0,40))if(Profil.idOk(id)&&o[id])r[id]={jm:Profil.jmeno(o[id].jm),po:Profil.cast(o[id].po)};a[z]=r;Profil.pis('sin',a);},
  popis:(id,q)=>q.jm||'Hráč '+id.slice(0,3).toUpperCase(),
  tabulka(){const v=this.vse(),ja=Profil.ja(),st=Profil.cti('stat',{}),tady=Profil.stroj();
    // majitel tohohle mobilu: jméno a hraní na televizi zná jeho profil, ať hraje přímo tady, nebo jako ovladač
    if(v[ja]||Object.keys(st).length){const q=v[ja]||{moje:st[tady]||{}};v[ja]={...q,jm:Profil.jmeno(Profil.cti('jmeno','')),jinde:Profil.secti(...Object.keys(st).filter(k=>k!==tady).map(k=>st[k]))};}
    const l={};for(const id in v){const po=Profil.secti(v[id].moje,v[id].jinde);l[id]={id,jm:this.popis(id,v[id]),po,celkem:Profil.souhrn(po)};}
    // ostatní hráči z televizí, kam se mobil připojil; části se nesčítají, platí ten záznam, kde je odehráno víc
    const sl=Profil.cti('sin',{});for(const z in sl)if(z!==tady)for(const id in sl[z]){if(id===ja)continue;const q=sl[z][id],c=Profil.souhrn(q.po);if(!l[id]||c.s>l[id].celkem.s)l[id]={id,jm:this.popis(id,q),po:q.po,celkem:c};}
    return Object.values(l)
    .filter(r=>r.celkem.s||r.celkem.h).sort((a,b)=>b.celkem.v-a.celkem.v||b.celkem.s-a.celkem.s);},
  smaz(id){const v=this.vse();delete v[id];Profil.pis('hraci',v);const a=Profil.cti('sin',{});for(const z in a)delete a[z][id];Profil.pis('sin',a);}
};
