# PHANTOM DECK
Spicetify mod Windowsra. *created by mateosz*

## Telepítés
1. Telepítsd a Spotifyt a spotify.com-ról (nem a Microsoft Store-ból), és jelentkezz be.
2. A Releases oldalról töltsd le a `PhantomDeck-Ignition.exe`-t, és futtasd (nem rendszergazdaként).

Az `.exe` nincs aláírva, ezért a Windows figyelmeztethet. A forrás az `src` és `installer` mappában van.

## Phantom Forge (fejlesztőknek)
Node.js kell: `winget install OpenJS.NodeJS.LTS`, utána nyiss új PowerShellt.

    node forge.mjs doctor
    node forge.mjs keys                      (csak egyszer)
    node forge.mjs release minor "Mi változott"
    node forge.mjs publish

A frissítések ECDSA P-256 aláírással mennek. A titkos kulcs a `.phantom-deck` mappában marad a gépeden.
A `publish` feltölti a taget, a GitHub Actions pedig lefordítja és kiadja az `.exe`-t.

## Git beállítása (egyszer)
    winget install Git.Git
    git clone https://github.com/permaszigetitapolgato-create/phantom-deck.git
Ebbe a mappába másold a projekt fájljait, és itt futtasd a parancsokat.

## Telefonos távirányító
`node forge.mjs remote`, majd a PIN-t add meg a telefonon és a panel Kapcsolat fülén.
Csak otthoni hálózaton használd, a kapcsolat titkosítatlan.

## Fordítás
NSIS 3, az `installer` mappában: `makensis -INPUTCHARSET UTF8 ign.nsi`

Nem hivatalos projekt, nincs kapcsolatban a Spotifyval.
