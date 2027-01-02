# Hry se zvířátky

- **Úvodní stránka:** https://chycek21.github.io/hry/
- **Balónková rvačka:** https://chycek21.github.io/hry/balonky.html
- **Lesní výprava** (skákačka pro 1–4 hráče, kameru vede hráč 1): https://chycek21.github.io/hry/vyprava.html
- **Tanková bitva** (obrana základny, 1 proti 1, 2 proti 2, všichni proti všem): https://chycek21.github.io/hry/tanky.html
- **Bowling** (hází se mávnutím mobilu): https://chycek21.github.io/hry/bowling.html
- **Tenis** (mobil je raketa, švih se pozná bez tlačítka): https://chycek21.github.io/hry/tenis.html
- **Zvířecí závody** (semafor a vajíčko na lžíci, běhá se na místě s mobilem): https://chycek21.github.io/hry/zavody.html
- **Cornhole** (házení pytlíků na desku): https://chycek21.github.io/hry/cornhole.html
- **Lukostřelba** (mobil je šíp na tětivě, terče nebo balónky): https://chycek21.github.io/hry/lukostrelba.html
- **Prak a plechovky** (ovládá se jako luk, 12 sestav): https://chycek21.github.io/hry/prak.html
- **Minigolf** (realistické 3D, 9 jamek, mobil je hůl): https://chycek21.github.io/hry/minigolf.html
- **Petanque** (realistické 3D, 1–4 hráči): https://chycek21.github.io/hry/petanque.html
- **Bowling 3D** (skutečná fyzika kuželek): https://chycek21.github.io/hry/kuzelna.html
- **Cornhole 3D**: https://chycek21.github.io/hry/pytliky.html
- **Lukostřelba 3D**: https://chycek21.github.io/hry/terce.html
- **Prak a plechovky 3D**: https://chycek21.github.io/hry/plechovky.html

Společný základ her je v `lib/jadro.js`, zvířátka v `lib/zviratka.js`.

## Balónková rvačka

Retro hra do prohlížeče pro 1–4 hráče, na střídačku až pro 6: https://chycek21.github.io/hry/

- **Režimy:** 1 hráč, společně, všichni proti všem, týmy 2 proti 2
- **Ovladač:** páčka/křížek do stran, ✕ mávnutí, □ automatické mávání, Options pauza
- **Mobil:** v menu „Mobil jako ovladač“, naskenovat QR kód (spojení přes síť, bez Bluetooth)
- **Ovladače přes mobil:** ovladače spárované s mobilem přes Bluetooth umí mobil přeposílat do hry, každý jako samostatného hráče
- **Jen na mobilech:** jeden mobil hru spustí a zvolí „Připojit mobily“, ostatní naskenují kód; každý vidí celou hru u sebe
- **Klávesnice:** hráč 1 šipky + mezerník, hráč 2 A/D + W (Q automaticky), P pauza, F celá obrazovka

Balónková rvačka je v `balonky.html`, úvodní stránka v `index.html` (seznam her v `lib/hry.js`), ovladač pro mobil v `ovladac.html`. Knihovny v `lib/`: PeerJS a qrcode-generator (MIT). Úvodní spojení mobilu se hrou zprostředkuje veřejný server PeerJS.

## Mobily a statistiky

Mobily se připojí na úvodní stránce (QR kód) a přecházejí samy do každé hry. Každý mobil má stálé id, přezdívku a naposledy zvolené zvířátko. Čas, dohrané hry, výhry a rekordy se ukládají v mobilu a na zařízení, kde hra běží; nikam jinam se neposílají. Kód je v `lib/profil.js` a `lib/spojeni.js`; nová hra dodá jen funkci `vysledek()`.

## Trénink hodů (bowling)

Nastavení → Trénink hodů. Po každém hodu je vidět směr, síla, faleš a stopa koule. Na mobilu jde tlačítkem „Nastavit hod podle mě“ změřit tři hody a přizpůsobit podle nich směr i sílu; nastavení zůstane uložené v mobilu (`rvacka.hod`).

## Tenis

Hráči si k míčku doběhnou sami, hraje se načasováním švihu (`lib/raketa.js`). Ve čtyřhře má každý svoji čtvrtinu kurtu. Síla se počítá vůči obvyklému švihu hráče (`rvacka.svih` v mobilu), směr vůči televizi, který se srovná tlačítkem na začátku.

Minigolf a petanque mají společný 3D základ v `lib/svet3d.js` a používají knihovnu [three.js](https://threejs.org) r152 (licence MIT, `lib/three.min.js`). Textury i zvuky se počítají přímo v prohlížeči. Kuželky v realistickém bowlingu počítá [cannon-es](https://github.com/pmndrs/cannon-es) (licence MIT, `lib/cannon.min.js`). V `lib/hry.js` má realistická hra `styl:'real'`, úvodní stránka podle toho přepíná.
