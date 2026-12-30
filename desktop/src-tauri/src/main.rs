// Engelsiz Meydan masaüstü kabuğu (Tauri 2, Rust + WebView2).
// Arayüz App/ klasöründeki statik iskelettir (frontendDist).

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

/// WebView2 Runtime kurulu mu? (makine geneli + kullanıcı başına kayıt defteri anahtarları)
#[cfg(windows)]
fn webview2_installed() -> bool {
    const CLIENT: &str = r"{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}";
    let keys = [
        format!(r"HKLM\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{CLIENT}"),
        format!(r"HKLM\SOFTWARE\Microsoft\EdgeUpdate\Clients\{CLIENT}"),
        format!(r"HKCU\SOFTWARE\Microsoft\EdgeUpdate\Clients\{CLIENT}"),
    ];
    keys.iter().any(|key| {
        std::process::Command::new("reg")
            .args(["query", key, "/v", "pv"])
            .output()
            .map(|o| o.status.success() && !String::from_utf8_lossy(&o.stdout).contains("0.0.0.0"))
            .unwrap_or(false)
    })
}

/// WebView2 yoksa "Yükle" ekranı gösterir; basılınca otomatik indirip kurar.
#[cfg(windows)]
fn ensure_webview2() {
    if webview2_installed() {
        return;
    }
    let ps = r#"
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$form = New-Object System.Windows.Forms.Form
$form.Text = 'Engelsiz Meydan'
$form.ClientSize = New-Object System.Drawing.Size(420, 170)
$form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'FixedDialog'
$form.MaximizeBox = $false
$label = New-Object System.Windows.Forms.Label
$label.Text = 'Microsoft WebView2 bulunamadi.' + [Environment]::NewLine + 'Kurmak icin "Yukle" dugmesine basin.'
$label.SetBounds(20, 20, 380, 60)
$btn = New-Object System.Windows.Forms.Button
$btn.Text = 'Yukle'
$btn.SetBounds(160, 100, 100, 36)
$btn.Add_Click({ $form.Tag = 'install'; $form.Close() })
$form.Controls.Add($label)
$form.Controls.Add($btn)
[void]$form.ShowDialog()
if ($form.Tag -eq 'install') {
    $url = 'https://go.microsoft.com/fwlink/p/?LinkId=2124703'
    $out = Join-Path $env:TEMP 'MicrosoftEdgeWebview2Setup.exe'
    try {
        Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing
        Start-Process -FilePath $out -ArgumentList '/silent','/install' -Wait
    } catch {
        [System.Windows.Forms.MessageBox]::Show('Kurulum indirilemedi: ' + $_.Exception.Message, 'Engelsiz Meydan')
    }
}
"#;
    let _ = std::process::Command::new("powershell")
        .args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", ps])
        .status();
    // Kullanıcı vazgeçtiyse veya kurulum başarısızsa uygulama açılmayacak; sessizce çık.
    if !webview2_installed() {
        std::process::exit(0);
    }
}

fn main() {
    #[cfg(windows)]
    ensure_webview2();

    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("Tauri uygulaması çalıştırılamadı");
}
