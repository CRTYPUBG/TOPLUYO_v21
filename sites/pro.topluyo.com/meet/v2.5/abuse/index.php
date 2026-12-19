<?php 


function IP() {
    if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
        return $_SERVER['HTTP_CF_CONNECTING_IP'];
    }

    return $_SERVER['REMOTE_ADDR'];
}

function sessionID(){
    if(isset($_POST['sessionID'])){
        return $_POST['sessionID'];
    }
    return "NONE";
}

function userID(){
    if(isset($_POST['userID'])){
        return $_POST['userID'];
    }
    return "NONE";
}

function roomID(){
    if(isset($_POST['roomID'])){
        return $_POST['roomID'];
    }
    return "NONE";
}

$random = bin2hex(random_bytes(8));

$targetDir = "/web/sites/abuse.topluyo.com/meet/";

if (!file_exists($targetDir)) {
    mkdir($targetDir, 0777, true);
}

if ($_FILES['image']['error'] === UPLOAD_ERR_OK) {
    $fileTmp = $_FILES['image']['tmp_name'];
    $fileName = "abuse-time=" . time() . "-ip=" . IP() . "-userID=" . userID() . "-sessionID=". sessionID(). "-random=". $random . ".jpg";
    $targetFile = $targetDir . $fileName;
    if (move_uploaded_file($fileTmp, $targetFile)) {
        echo "Kaydedildi: " . $fileName;
    } else {
        echo "Kaydetme hatası!";
    }
} else {
    echo "Yükleme hatası!";
}