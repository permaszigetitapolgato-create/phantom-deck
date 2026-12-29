Unicode True
!include "FileFunc.nsh"
Name "PHANTOM DECK frissito"
OutFile "PhantomUpdater.exe"
RequestExecutionLevel user
SilentInstall silent
Icon "phantom-deck.ico"
Section
  ${GetParameters} $0
  StrCpy $2 "$WINDIR\Sysnative\WindowsPowerShell\v1.0\powershell.exe"
  IfFileExists "$2" +2
  StrCpy $2 "$SYSDIR\WindowsPowerShell\v1.0\powershell.exe"
  ExecShellWait "" "$2" '-NoProfile -STA -WindowStyle Hidden -ExecutionPolicy Bypass -File "$EXEDIR\updater.ps1" $0' SW_HIDE
SectionEnd
