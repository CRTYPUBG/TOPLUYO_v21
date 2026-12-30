<?php
// Guvenlik notu (7. dilim): bu uc bir abuse (istismar kaniti) gorseli alir.
// Kimlik dogrulama bu PHP katmaninda mevcut degildir (oturum sistemi yok);
// bu nedenle icerik dogrulamasi, rastgele adlandirma ve script-calistirma
// engeli ile sinirli, savunmaci bir yukleme uygulanir.

ini_set('display_errors', '0');

function IP() {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    // Cloudflare arkasinda CF-Connecting-IP gercek istemciyi tasir; ancak
    // dogrudan erisimde sahte olabilir. Yalnizca gecerli bir IP ise kullan.
    if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
        $cf = trim($_SERVER['HTTP_CF_CONNECTING_IP']);
        if (filter_var($cf, FILTER_VALIDATE_IP)) {
            $ip = $cf;
        }
    }
    return filter_var($ip, FILTER_VALIDATE_IP) ? $ip : 'unknown';
}

function cleanId($value) {
    // Yol ayracı ve ozel karakterler dosya adina giremez (traversal korumasi).
    $v = preg_replace('/[^A-Za-z0-9_-]/', '', (string)($value ?? ''));
    return $v !== '' ? substr($v, 0, 64) : 'NONE';
}

function sessionID() {
    return isset($_POST['sessionID']) ? cleanId($_POST['sessionID']) : 'NONE';
}

function userID() {
    return isset($_POST['userID']) ? cleanId($_POST['userID']) : 'NONE';
}

function roomID() {
    return isset($_POST['roomID']) ? cleanId($_POST['roomID']) : 'NONE';
}

$targetDir = "/web/sites/abuse.topluyo.com/meet/";

if (!file_exists($targetDir)) {
    mkdir($targetDir, 0755, true);
}

$ok = isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK;
if ($ok) {
    $fileTmp = $_FILES['image']['tmp_name'];
    $size = $_FILES['image']['size'] ?? 0;
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($fileTmp);
    $allowed = ['image/jpeg' => '.jpg', 'image/png' => '.png'];
    if ($size <= 0 || $size > 5 * 1024 * 1024 || !isset($allowed[$mime]) || !is_uploaded_file($fileTmp)) {
        $ok = false;
    } else {
        $random = bin2hex(random_bytes(16));
        $fileName = "abuse-time=" . time()
            . "-ip=" . IP()
            . "-userID=" . userID()
            . "-sessionID=" . sessionID()
            . "-roomID=" . roomID()
            . "-random=" . $random . $allowed[$mime];
        $targetFile = $targetDir . $fileName;
        if (move_uploaded_file($fileTmp, $targetFile)) {
            echo "Kaydedildi: " . htmlspecialchars($fileName, ENT_QUOTES, 'UTF-8');
        } else {
            echo "Kaydetme hatası!";
        }
        exit;
    }
}
echo "Yükleme hatası!";
