# PHANTOM DECK Ignition - created by mateosz
Add-Type -AssemblyName PresentationFramework, PresentationCore, WindowsBase

[xml]$xaml = @'
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
  Title="PHANTOM DECK Ignition" Width="560" Height="760" WindowStyle="None" AllowsTransparency="True" Background="Transparent"
  WindowStartupLocation="CenterScreen" FontFamily="Bahnschrift">
  <Window.Resources>
    <Style TargetType="Button">
      <Setter Property="Foreground" Value="White"/><Setter Property="Background" Value="#141822"/>
      <Setter Property="BorderBrush" Value="#2b3242"/><Setter Property="FontSize" Value="14"/><Setter Property="Cursor" Value="Hand"/>
      <Setter Property="Template"><Setter.Value>
        <ControlTemplate TargetType="Button">
          <Border x:Name="b" Background="{TemplateBinding Background}" BorderBrush="{TemplateBinding BorderBrush}" BorderThickness="1" CornerRadius="3">
            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
          </Border>
          <ControlTemplate.Triggers>
            <Trigger Property="IsMouseOver" Value="True"><Setter TargetName="b" Property="BorderBrush" Value="#35e0ff"/></Trigger>
            <Trigger Property="IsEnabled" Value="False"><Setter TargetName="b" Property="Opacity" Value="0.35"/></Trigger>
          </ControlTemplate.Triggers>
        </ControlTemplate>
      </Setter.Value></Setter>
    </Style>
  </Window.Resources>
  <Border x:Name="Frame" Background="#07080c" BorderBrush="#222838" BorderThickness="1" CornerRadius="10">
    <Grid Margin="28">
      <Path Data="M0,22 V0 H22 M482,0 H504 V22 M504,682 V704 H482 M22,704 H0 V682" Stroke="#66ffffff" StrokeThickness="1.5"/>
      <Button x:Name="Close" Content="X" Width="30" Height="26" HorizontalAlignment="Right" VerticalAlignment="Top" Margin="0,8,8,0"/>
      <StackPanel Margin="24,30,24,20">
        <Canvas Width="300" Height="300">
          <Ellipse x:Name="R1" Canvas.Left="10" Canvas.Top="10" Width="280" Height="280" Stroke="#ff2a45" StrokeThickness="2" StrokeDashArray="60 24 8 24" RenderTransformOrigin="0.5,0.5"><Ellipse.RenderTransform><RotateTransform/></Ellipse.RenderTransform></Ellipse>
          <Ellipse x:Name="R2" Canvas.Left="28" Canvas.Top="28" Width="244" Height="244" Stroke="#3335e0ff" StrokeThickness="6" StrokeDashArray="0.3 1.2" RenderTransformOrigin="0.5,0.5"><Ellipse.RenderTransform><RotateTransform/></Ellipse.RenderTransform></Ellipse>
          <Line X1="0" Y1="150" X2="300" Y2="150" Stroke="#2235e0ff"/><Line X1="150" Y1="0" X2="150" Y2="300" Stroke="#2235e0ff"/>
          <Canvas Canvas.Left="50" Canvas.Top="49" Width="200" Height="200">
            <Path x:Name="L3" Data="M40,128 L100,160 L160,128" Stroke="#35e0ff" StrokeThickness="4" StrokeDashArray="2.5 1.6"><Path.RenderTransform><TranslateTransform/></Path.RenderTransform></Path>
            <Path x:Name="L2" Data="M40,101 L100,133 L160,101 M40,101 V111 M160,101 V111" Stroke="White" StrokeThickness="5"><Path.RenderTransform><TranslateTransform/></Path.RenderTransform></Path>
            <Canvas x:Name="L1"><Canvas.RenderTransform><TranslateTransform/></Canvas.RenderTransform>
              <Path Data="M100,36 L162,69 L150,75.5 M138,82 L100,102 L38,69 L100,36" Stroke="White" StrokeThickness="5"/>
              <Path x:Name="Core" Data="M100,53 L130,69 L100,85 L70,69 Z" Fill="#ff2a45"/>
            </Canvas>
          </Canvas>
        </Canvas>
        <TextBlock Text="P H A N T O M   D E C K" Foreground="White" FontSize="27" FontWeight="Bold" HorizontalAlignment="Center" Margin="0,16,0,2"/>
        <TextBlock Text="created by mateosz" Foreground="#8b94a7" FontSize="13" HorizontalAlignment="Center"/>
        <TextBlock x:Name="Status" Text="Rendszer készen áll" Foreground="#35e0ff" FontFamily="Consolas" FontSize="13" TextAlignment="Center" TextWrapping="Wrap" Height="72" Margin="0,20,0,4"/>
        <Grid Height="4" Width="420">
          <Border Background="#171b26"/>
          <Border x:Name="Bar" Background="#ff2a45" HorizontalAlignment="Left" Width="0"/>
        </Grid>
        <TextBlock x:Name="Pct" Text="0 / 3" Foreground="#596175" FontFamily="Consolas" HorizontalAlignment="Right" Margin="0,6,14,12"/>
        <StackPanel Orientation="Horizontal" HorizontalAlignment="Center" Margin="0,0,0,8">
          <CheckBox x:Name="CExt" Content="Bővítmény" IsChecked="True" Foreground="White" Margin="10,0"/>
          <CheckBox x:Name="CIcon" Content="Ikoncsere" IsChecked="True" Foreground="White" Margin="10,0"/>
          <CheckBox x:Name="CIntro" Content="Intró" IsChecked="True" Foreground="White" Margin="10,0"/>
        </StackPanel>
        <StackPanel Orientation="Horizontal" HorizontalAlignment="Center">
          <Button x:Name="Install" Content="TELEPÍTÉS" Width="160" Height="44" Margin="6" Background="#ff2a45" BorderBrush="#ff2a45"/>
          <Button x:Name="Repair" Content="JAVÍTÁS" Width="110" Height="44" Margin="6"/>
          <Button x:Name="Restore" Content="VISSZAÁLLÍTÁS" Width="140" Height="44" Margin="6"/>
        </StackPanel>
      </StackPanel>
    </Grid>
  </Border>
</Window>
'@

$w = [Windows.Markup.XamlReader]::Load((New-Object System.Xml.XmlNodeReader $xaml))
$ui = @{}
foreach ($n in "Frame","Close","R1","R2","L1","L2","L3","Core","Status","Bar","Pct","Install","Restore","Repair","CExt","CIcon","CIntro") { $ui[$n] = $w.FindName($n) }

function Anim($target, $prop, $from, $to, $sec, $delay = 0, [switch]$Loop, [switch]$Swing) {
    $a = New-Object Windows.Media.Animation.DoubleAnimation
    $a.From = $from; $a.To = $to
    $a.Duration = [Windows.Duration][TimeSpan]::FromSeconds($sec)
    $a.BeginTime = [TimeSpan]::FromSeconds($delay)
    if ($Loop -or $Swing) { $a.RepeatBehavior = [Windows.Media.Animation.RepeatBehavior]::Forever }
    if ($Swing) { $a.AutoReverse = $true }
    $ease = New-Object Windows.Media.Animation.CubicEase; $ease.EasingMode = "EaseInOut"
    if (-not $Loop) { $a.EasingFunction = $ease }
    $target.BeginAnimation($prop, $a)
}
$Y = [Windows.Media.TranslateTransform]::YProperty
$ROT = [Windows.Media.RotateTransform]::AngleProperty
$OP = [Windows.UIElement]::OpacityProperty

function Spin($fast) {
    $s = if ($fast) { 1 } else { 6 }
    Anim $ui.R1.RenderTransform $ROT 0 360 (3 * $s) -Loop
    Anim $ui.R2.RenderTransform $ROT 360 0 (5 * $s) -Loop
}
function Assemble {
    $i = 0
    foreach ($p in @(@("L3", 90), @("L2", -90), @("L1", -150))) {
        $el = $ui[$p[0]]
        $el.Opacity = 0; $el.RenderTransform.Y = $p[1]
        Anim $el.RenderTransform $Y $p[1] 0 0.8 (0.2 + $i * 0.25)
        Anim $el $OP 0 1 0.5 (0.2 + $i * 0.25)
        $i++
    }
}
function Working {
    Spin $true
    Anim $ui.L1.RenderTransform $Y 0 -20 0.8 -Swing
    Anim $ui.L3.RenderTransform $Y 0 20 0.8 -Swing
    Anim $ui.Core $OP 1 0.2 0.45 -Swing
}

$sync = [hashtable]::Synchronized(@{ Step = 0; Text = ""; Done = $false; Error = $null })

$work = {
    param($sync, $dir, $mode, $opt)
    try {
        $ErrorActionPreference = "Stop"
        $restore = $mode -eq "restore"
        $admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
        if ($admin) { throw "Ne rendszergazdaként indítsd." }
        $cli = (Get-Command spicetify -ErrorAction SilentlyContinue).Source
        if (-not $cli) { $p = Join-Path $env:LOCALAPPDATA "spicetify\spicetify.exe"; if (Test-Path $p) { $cli = $p } }
        if (-not $cli) { throw "A Spicetify nem található. Előbb azt telepítsd (spicetify.app)." }
        $root = Join-Path $env:APPDATA "spicetify"
        $ico = Join-Path $root "phantom-deck.ico"
        $log = Join-Path $root "phantom-deck-install.log"

        $sync.Step = 1; $sync.Text = "Modulok beépítése..."
        Stop-Process -Name Spotify -Force -ErrorAction SilentlyContinue
        New-Item -ItemType Directory -Force (Join-Path $root "Extensions") | Out-Null
        $upd = Join-Path $root "phantom-deck"
        $external = $false
        if ($restore) { schtasks.exe /Delete /F /TN "PhantomDeckUpdate" 2>$null | Out-Null }
        elseif ($opt.Ext) {
            try {
                New-Item -ItemType Directory -Force $upd | Out-Null
                Copy-Item (Join-Path $dir "updater.ps1"), (Join-Path $dir "PhantomUpdater.exe") $upd -Force
                $pub = [regex]::Match([IO.File]::ReadAllText((Join-Path $dir "zero-panel.js")), 'const PUBKEY = "([^"]+)"').Groups[1].Value
                if ($pub) {
                    Set-Content (Join-Path $upd "pubkey.txt") $pub
                    $exe = Join-Path $upd "PhantomUpdater.exe"
                    schtasks.exe /Create /F /TN "PhantomDeckUpdate" /SC MINUTE /MO 30 /TR ('\"' + $exe + '\"') | Out-Null
                    $external = ($LASTEXITCODE -eq 0)
                    $link = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath("Programs")) "Phantom Deck frissítés.lnk"))
                    $link.TargetPath = $exe; $link.Arguments = "-Manual"; $link.Save()
                }
            } catch { $external = $false }
        }
        if (-not $restore -and $opt.Ext) {
            $js = [IO.File]::ReadAllText((Join-Path $dir "zero-panel.js"))
            if ($external) { $js = $js.Replace("const EXTERNAL_UPDATER = false;", "const EXTERNAL_UPDATER = true;") }
            if (-not $opt.Intro) { $js = $js.Replace("const INSTALL_SPLASH = true;", "const INSTALL_SPLASH = false;") }
            [IO.File]::WriteAllText((Join-Path $root "Extensions\zero-panel.js"), $js)
        }
        if (-not $restore -and $opt.Icon) { Copy-Item (Join-Path $dir "phantom-deck.ico") $ico -Force }
        Start-Sleep -Milliseconds 900

        $sync.Step = 2; $sync.Text = "Ikonok átírása..."
        $shell = New-Object -ComObject WScript.Shell
        $folders = @([Environment]::GetFolderPath("Desktop"), [Environment]::GetFolderPath("Programs"),
            (Join-Path $env:APPDATA "Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar"))
        if (-not ($restore -or $opt.Icon)) { $folders = @() }
        foreach ($folder in $folders) {
            if (-not (Test-Path $folder)) { continue }
            foreach ($file in Get-ChildItem $folder -Filter *.lnk -Recurse) {
                $link = $shell.CreateShortcut($file.FullName)
                if ($link.TargetPath -notlike "*\Spotify.exe") { continue }
                $link.IconLocation = if ($restore) { "$($link.TargetPath),0" } else { "$ico,0" }
                $link.Save()
            }
        }
        $refresh = Join-Path $env:WINDIR "System32\ie4uinit.exe"
        if (Test-Path $refresh) { try { & $refresh -show } catch {} }
        Start-Sleep -Milliseconds 900

        $sync.Step = 3; $sync.Text = "Spicetify alkalmazása, ez eltarthat egy percig..."
        function Run($line) {
            $p = Start-Process $cli -ArgumentList $line -WindowStyle Hidden -PassThru -RedirectStandardOutput $log -RedirectStandardError "$log.err"
            $null = $p.Handle
            if (-not $p.WaitForExit(180000)) { $p.Kill(); throw "A Spicetify nem válaszolt 3 percig." }
            $p.ExitCode
        }
        if ($restore) { $null = Run "config extensions zero-panel.js-" }
        elseif ($opt.Ext) { $null = Run "config extensions zero-panel.js" }
        $line = if ($mode -eq "repair") { "restore backup apply --no-restart" } else { "apply --no-restart" }
        $code = Run $line
        if ($code -ne 0) { $code = Run "backup apply --no-restart" }
        if ($code -ne 0) { throw "A spicetify apply hibázott. Napló: $log" }
        $spotify = Join-Path $env:APPDATA "Spotify\Spotify.exe"
        if (Test-Path $spotify) { Start-Process $spotify }
    } catch {
        $sync.Error = $_.Exception.Message
    } finally {
        $sync.Done = $true
    }
}

function Ensure-Spicetify {
    if ((Get-Command spicetify -ErrorAction SilentlyContinue) -or (Test-Path (Join-Path $env:LOCALAPPDATA "spicetify\spicetify.exe"))) { return $true }
    $answer = [Windows.MessageBox]::Show("A Spicetify nincs telepítve. Letöltsem és futtassam a hivatalos telepítőjét? (github.com/spicetify/cli)", "PHANTOM DECK", "YesNo", "Question")
    if ($answer -ne "Yes") { return $false }
    $ui.Status.Text = "Spicetify telepítése: válaszolj a megnyíló ablakban..."
    $p = Start-Process powershell.exe -PassThru -ArgumentList '-NoProfile -ExecutionPolicy Bypass -Command "iwr -useb https://raw.githubusercontent.com/spicetify/cli/main/install.ps1 | iex; Read-Host Enter"'
    $p.WaitForExit()
    return $true
}

function Begin-Work($mode) {
    if ($mode -ne "restore" -and -not (Ensure-Spicetify)) { $ui.Status.Text = "Spicetify nélkül nem telepíthető."; return }
    $opt = @{ Ext = [bool]$ui.CExt.IsChecked; Icon = [bool]$ui.CIcon.IsChecked; Intro = [bool]$ui.CIntro.IsChecked }
    $ui.Repair.IsEnabled = $false
    $ui.Status.Foreground = "#35e0ff"
    $ui.Install.IsEnabled = $false; $ui.Restore.IsEnabled = $false; $ui.Close.IsEnabled = $false
    $sync.Step = 0; $sync.Text = "Indítás..."; $sync.Done = $false; $sync.Error = $null
    Working
    $script:ps = [PowerShell]::Create()
    $null = $script:ps.AddScript($work).AddArgument($sync).AddArgument($PSScriptRoot).AddArgument($mode).AddArgument($opt)
    $null = $script:ps.BeginInvoke()
    $script:shown = -1
    $timer.Start()
}

$timer = New-Object Windows.Threading.DispatcherTimer
$timer.Interval = [TimeSpan]::FromMilliseconds(100)
$timer.Add_Tick({
    if ($sync.Step -ne $script:shown) {
        $script:shown = $sync.Step
        $ui.Status.Text = $sync.Text
        $ui.Pct.Text = "$($sync.Step) / 3"
        Anim $ui.Bar ([Windows.FrameworkElement]::WidthProperty) $ui.Bar.ActualWidth (130 * $sync.Step) 0.7
    }
    if (-not $sync.Done) { return }
    $timer.Stop()
    $ui.Close.IsEnabled = $true
    $ui.Repair.IsEnabled = $true
    Spin $false
    foreach ($n in "L1", "L3") { Anim $ui[$n].RenderTransform $Y $ui[$n].RenderTransform.Y 0 0.6 }
    Anim $ui.Core $OP 0.2 1 0.4
    if ($sync.Error) {
        $ui.Status.Foreground = "#ff2a45"; $ui.Status.Text = "HIBA: $($sync.Error)"
        $ui.Install.IsEnabled = $true; $ui.Restore.IsEnabled = $true
    } else {
        $ui.Status.Foreground = "#4dffa6"; $ui.Status.Text = "KÉSZ. A rendszer élesítve."
        $ui.Core.Fill = "#4dffa6"; $ui.R1.Stroke = "#4dffa6"; $ui.Bar.Background = "#4dffa6"
        Anim $ui.Bar ([Windows.FrameworkElement]::WidthProperty) $ui.Bar.ActualWidth 420 0.5
    }
})

$ui.Install.Add_Click({ Begin-Work "install" })
$ui.Repair.Add_Click({ Begin-Work "repair" })
$ui.Restore.Add_Click({ Begin-Work "restore" })
$ui.Close.Add_Click({ $w.Close() })
$ui.Frame.Add_MouseLeftButtonDown({ $w.DragMove() })
$w.Add_Loaded({ Assemble; Spin $false; Anim $w $OP 0 1 0.4 })
$null = $w.ShowDialog()
