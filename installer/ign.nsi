Unicode True
Name "PHANTOM DECK Ignition"
OutFile "PhantomDeck-Ignition.exe"
RequestExecutionLevel user
Icon "phantom-deck.ico"
BrandingText "created by mateosz"
SilentInstall silent
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "PHANTOM DECK Ignition"
VIAddVersionKey "CompanyName" "mateosz"
VIAddVersionKey "FileDescription" "PHANTOM DECK telepito - created by mateosz"
VIAddVersionKey "FileVersion" "1.0.0"
VIAddVersionKey "LegalCopyright" "created by mateosz"

Section
  InitPluginsDir
  SetOutPath "$PLUGINSDIR"
  File "setup.ps1"
  File "updater.ps1"
  File "PhantomUpdater.exe"
  File "..\src\zero-panel.js"
  File "phantom-deck.ico"
  StrCpy $2 "$WINDIR\Sysnative\WindowsPowerShell\v1.0\powershell.exe"
  IfFileExists "$2" +2
  StrCpy $2 "$SYSDIR\WindowsPowerShell\v1.0\powershell.exe"
  ExecShellWait "" "$2" '-NoProfile -STA -WindowStyle Hidden -ExecutionPolicy Bypass -File "$PLUGINSDIR\setup.ps1"' SW_HIDE
  SetOutPath "$TEMP"
SectionEnd
