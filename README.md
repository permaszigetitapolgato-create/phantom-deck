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
Írd át a `VERSION` értékét az `src/zero-panel.js`-ben és a `version.json`-ban, majd készíts új Release-t.

## Fordítás
NSIS 3, az `installer` mappában: `makensis -INPUTCHARSET UTF8 ign.nsi`

Nem hivatalos projekt, nincs kapcsolatban a Spotifyval.
