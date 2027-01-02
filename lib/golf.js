// Mobil jako golfová hůl: počítá se jen rychlost a směr švihu, dokud je stisknuté tlačítko. Směr je vůči televizi (raketaRef). Potřebuje raketa.js.
'use strict';
let golfDrz=false,golfV=[0,0,0],golfMax=0,golfMaxT=0,golfS=0,golfT=0,golfRana=null;
const golfJe=()=>!!raketaM&&raketaJe();
function golfStart(){golfDrz=true;golfV=[0,0,0];golfMax=0;}
function golfPust(){golfDrz=false;}
addEventListener('devicemotion',e=>{
  const t=performance.now(),dt=Math.min(.05,(t-golfT)/1000);golfT=t;const a=e.acceleration,m=raketaM;
  if(!golfDrz||!m||!a||a.x===null||raketaRef===null)return;
  const w=[m[0]*a.x+m[1]*a.y+m[2]*a.z,m[3]*a.x+m[4]*a.y+m[5]*a.z],u=Math.exp(-dt/.5);
  golfV=[golfV[0]*u+w[0]*dt,golfV[1]*u+w[1]*dt];
  const v=Math.hypot(golfV[0],golfV[1]),s=Math.atan2(golfV[0],golfV[1]),vpred=Math.abs(raketaUhel(s,raketaRef))<1.2; // nápřah dozadu se nepočítá
  if(vpred&&v>.5&&v>golfMax){golfMax=v;golfMaxT=t;golfS=s;}
  if(golfMax&&(v<golfMax*.88||t-golfMaxT>70)){golfDrz=false;const d=raketaUhel(golfS,raketaRef)*180/Math.PI;
    if(golfRana)golfRana({v:Math.round(golfMax*100)/100,d:Math.round(d*10)/10});golfMax=0;}
});
