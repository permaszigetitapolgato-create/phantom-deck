# PHANTOM DECK frissito - created by mateosz
param([switch]$Setup, [switch]$Manual)
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
if (-not $env:PD_BASE) { Add-Type -AssemblyName PresentationFramework }

$base = if ($env:PD_BASE) { $env:PD_BASE } else { "https://raw.githubusercontent.com/permaszigetitapolgato-create/phantom-deck/main" }
$root = Join-Path $env:APPDATA "spicetify"
$home_ = Join-Path $root "phantom-deck"
$file = Join-Path $root "Extensions/zero-panel.js"
$keyFile = Join-Path $home_ "pubkey.txt"
$declined = Join-Path $home_ "declined.txt"

function Ask($text, $buttons = "OK") { if ($env:PD_BASE) { Write-Host $text; return "Yes" }; [Windows.MessageBox]::Show($text, "PHANTOM DECK", $buttons) }
function Get-Field($code, $name) { [regex]::Match($code, "const $name = `"([^`"]*)`"").Groups[1].Value }

try {
    New-Item -ItemType Directory -Force $home_ | Out-Null
    if (-not (Test-Path $file)) { throw "A mod nincs telepítve. Előbb futtasd a PhantomDeck-Ignition.exe-t." }
    $old = [IO.File]::ReadAllText($file)
    if ($Setup) {
        $pub = Get-Field $old "PUBKEY"
        if (-not $pub) { throw "A telepített modban nincs aláíró kulcs. Telepítsd a legfrissebb kiadást a Releases oldalról." }
        Set-Content $keyFile $pub
    }
    $pub = (Get-Content $keyFile -TotalCount 1).Trim()

    $web = New-Object Net.WebClient
    $web.Encoding = [Text.Encoding]::UTF8
    $info = $web.DownloadString("$base/version.json") | ConvertFrom-Json
    $current = Get-Field $old "VERSION"
    if ([version]$info.version -le [version]$current) {
        if ($Manual -or $Setup) { Ask "Naprakész: $current" | Out-Null }
        exit 0
    }

    $running = [bool](Get-Process Spotify -ErrorAction SilentlyContinue)
    if ($running -and -not $Manual -and (Test-Path $declined) -and ((Get-Content $declined -TotalCount 1) -eq $info.version)) { exit 0 }

    $bytes = $web.DownloadData("$base/src/zero-panel.js")
    $der = [Convert]::FromBase64String($pub)
    $point = New-Object Security.Cryptography.ECPoint
    $point.X = [byte[]]$der[($der.Length - 64)..($der.Length - 33)]
    $point.Y = [byte[]]$der[($der.Length - 32)..($der.Length - 1)]
    $p = New-Object Security.Cryptography.ECParameters
    $p.Curve = [Security.Cryptography.ECCurve]::CreateFromFriendlyName("nistP256")
    $p.Q = $point
    $ecdsa = [Security.Cryptography.ECDsa]::Create($p)
    $data = [byte[]]([Text.Encoding]::UTF8.GetBytes("$($info.version)`n") + $bytes)
    if (-not $ecdsa.VerifyData($data, [Convert]::FromBase64String($info.signature), [Security.Cryptography.HashAlgorithmName]::SHA256)) {
        throw "Érvénytelen aláírás, a frissítést nem telepítem."
    }

    if ($running) {
        $answer = Ask "Új verzió: $($info.version)`n$($info.notes)`n`nTelepítsem, és indítsam újra a Spotifyt?" "YesNo"
        if ($answer -ne "Yes") { Set-Content $declined $info.version; exit 0 }
    }

    $code = [Text.Encoding]::UTF8.GetString($bytes)
    if ($old.Contains("const INSTALL_SPLASH = false;")) { $code = $code.Replace("const INSTALL_SPLASH = true;", "const INSTALL_SPLASH = false;") }
    $code = $code.Replace("const EXTERNAL_UPDATER = false;", "const EXTERNAL_UPDATER = true;")
    $backup = Join-Path $home_ "previous.js"
    Copy-Item $file $backup -Force
    [IO.File]::WriteAllText($file, $code)

    $cli = (Get-Command spicetify -ErrorAction SilentlyContinue).Source
    if (-not $cli) { $cli = Join-Path $env:LOCALAPPDATA "spicetify/spicetify.exe" }
    $ErrorActionPreference = "Continue"
    if ($running) { & $cli apply | Out-Null } else { & $cli apply --no-restart | Out-Null }
    if ($LASTEXITCODE -ne 0) {
        Copy-Item $backup $file -Force
        throw "A spicetify apply hibázott, visszaállítottam az előző verziót."
    }
    if ($Manual -or $Setup) { Ask "Frissítve: $($info.version)" | Out-Null }
    exit 0
} catch {
    if ($Manual -or $Setup) { Ask "HIBA: $($_.Exception.Message)" | Out-Null }
    Add-Content (Join-Path $home_ "updater.log") "$(Get-Date -Format s) $($_.Exception.Message)" -ErrorAction SilentlyContinue
    exit 1
}
