# PHANTOM DECK
Spicetify mod Windowsra. *created by mateosz*

## Telepítés
1. Telepítsd a Spotifyt a spotify.com-ról (nem a Microsoft Store-ból), és jelentkezz be.
2. A Releases oldalról töltsd le a `PhantomDeck-Ignition.exe`-t, és futtasd (nem rendszergazdaként).

Az `.exe` nincs aláírva, ezért a Windows figyelmeztethet. A forrás az `src` és `installer` mappában van.

## Telefonos távirányító
Node.js kell hozzá. `node remote/phantom-remote.js`, majd a kiírt PIN-t add meg a panel Kapcsolat fülén és a telefonon.
A telefon és a gép legyen ugyanazon az otthoni hálózaton. A kapcsolat titkosítatlan, nyilvános Wi-Fi-n ne használd.

## Új verzió kiadása
1. Módosítsd az `src/zero-panel.js`-t.
2. `node release.js 2.2.0 "Mi változott"`
3. Töltsd fel az `src/zero-panel.js` és a `version.json` fájlt egyszerre. A fájlt utána ne szerkeszd a weben, mert az ellenőrző összeg nem fog egyezni.

A felhasználók a Spotifyban kapnak értesítést. A frissítés ebből a repóból futtat kódot, ezért a GitHub-fiókon legyen kétlépcsős azonosítás.

## Fordítás
NSIS 3, az `installer` mappában: `makensis -INPUTCHARSET UTF8 ign.nsi`

Nem hivatalos projekt, nincs kapcsolatban a Spotifyval.
