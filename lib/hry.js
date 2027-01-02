// Seznam her – čte ho úvodní stránka i menu „Jiná hra" ve hrách. Nová hra = nový řádek a obrázek v img/.
'use strict';
const HRY_SEZNAM=[
  {soubor:'balonky.html',nazev:'Balónková rvačka',obr:'img/balonky.jpg',rezimy:'Společně, souboj, týmy',
   popis:'Mávej, leť a praskej balónky čertíkům i kamarádům. Pozor na blesky a na vodníka.'},
  {soubor:'vyprava.html',nazev:'Lesní výprava',obr:'img/vyprava.jpg',rezimy:'Společně',
   popis:'Skákačka přes louku, jeskyni i zasněžené hory. Cestu vede hráč 1, ostatní jdou za ním.'},
  {soubor:'tanky.html',nazev:'Tanková bitva',obr:'img/tanky.jpg',rezimy:'Společně, 1 proti 1, týmy, všichni proti všem',
   popis:'Braň soudek medu před roboty, nebo rozstřílej zdi a dobuď základnu soupeře.'},
  {soubor:'bowling.html',max:6,nazev:'Bowling',obr:'img/bowling.jpg',rezimy:'Postupně, nebo týmy na dvou drahách najednou',
   popis:'Mobil v ruce, máchnout a pustit: koule letí podle toho, jak švihneš. Jde to i ovladačem.'},
  {soubor:'tenis.html',nazev:'Tenis',obr:'img/tenis.jpg',rezimy:'Proti počítači, 1 proti 1, čtyřhra',
   popis:'Mobil je raketa. Postavička si k míčku doběhne, ty ve správnou chvíli mávneš: silně, slabě, doleva, doprava.'},
  {soubor:'zavody.html',nazev:'Zvířecí závody',obr:'img/zavody.jpg',rezimy:'Semafor, vajíčko na lžíci',
   popis:'Běž na místě s mobilem v ruce, ale na červenou ani hnout! Nebo dones vajíčko na lžíci do cíle.'},
  {soubor:'cornhole.html',max:6,nazev:'Cornhole',obr:'img/cornhole.jpg',rezimy:'Postupně, nebo týmy',
   popis:'Házej pytlíky na šikmou desku. Na desce je bod, v díře tři.'},
  {soubor:'lukostrelba.html',nazev:'Lukostřelba',obr:'img/lukostrelba.jpg',rezimy:'Terče, nebo balónky',
   popis:'Drž tlačítko, táhni mobil k sobě jako tětivu, zamiř křížkem a pusť.'},
  {soubor:'prak.html',nazev:'Prak a plechovky',obr:'img/prak.jpg',rezimy:'Sestavy, nebo na čas',
   popis:'Natáhni prak a sestřel plechovky. Zlatá je za tři, černá bouchne a vezme i sousedy.'},
  {soubor:'minigolf.html',max:6,nazev:'Minigolf',styl:'real',obr:'img/minigolf.jpg',rezimy:'9 jamek ve 3D',
   popis:'Mobil je hůl. Drž tlačítko a švihni, rozhoduje rychlost a směr.'},
  {soubor:'petanque.html',max:6,nazev:'Petanque',styl:'real',obr:'img/petanque.jpg',rezimy:'Ve 3D, proti počítači, každý za sebe, týmy',
   popis:'Dostaň ocelové koule co nejblíž k prasátku, nebo odpal ty cizí.'},
  {soubor:'kuzelna.html',max:6,nazev:'Bowling',styl:'real',obr:'img/kuzelna.jpg',rezimy:'Ve 3D, skutečná fyzika',
   popis:'Skutečná dráha i kuželky. Hodíš mávnutím mobilu, falší kouli zatočíš.'},
  {soubor:'pytliky.html',max:6,nazev:'Cornhole',styl:'real',obr:'img/pytliky.jpg',rezimy:'Proti počítači, každý za sebe, týmy',
   popis:'Švihni pytlíkem na šikmou desku. Na desce je bod, v díře tři.'},
  {soubor:'terce.html',max:6,nazev:'Lukostřelba',styl:'real',obr:'img/terce.jpg',rezimy:'Terče na 18, 30 a 50 metrů',
   popis:'Natáhni luk, zamiř a pusť. Na delší vzdálenost pozor na vítr a třes ruky.'},
  {soubor:'plechovky.html',max:6,nazev:'Prak a plechovky',styl:'real',obr:'img/plechovky.jpg',rezimy:'12 sestav, skutečná fyzika',
   popis:'Postavené plechovky se sesypou podle toho, kam je trefíš.'}
];
// kolik hráčů stránka pojme (max u hry, jinak 4; úvodní stránka drží všech 6)
const maxH=()=>HRA.soubor?(HRY_SEZNAM.find(h=>h.soubor===HRA.soubor)||{}).max||4:6;
