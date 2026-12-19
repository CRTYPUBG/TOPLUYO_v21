# Bilinen Arayüz Hataları (ekran görüntülerinden tespit)

Kök nedenler **tahmindir**, kodda doğrula.

## A. Header "Katıl" dropdown'u
- [ ] Dropdown üstten kırpılıyor, içerik (arama, "Giriş Yap / Kayıt Ol") görünmüyor veya yarım. Şüphe: ata `overflow`, yanlış `position/top`, stacking context.
- [ ] Sağ paneldeki "ÇEVRİMİÇİ / ÇEVRİMDIŞI / ARKADAŞLIK İSTEKLERİ" başlıklarını kapatıyor, kesiyor.
- [ ] "Sunucu bulunamadı" arama yapılmadan da görünüyor. Boş durum ≠ sonuç yok. Debounce 300 ms + loading. Yetkisiz yanıt 401 olmalı.
- [ ] "Giriş Yap / Kayıt Ol" satırı sıkışık; hover/focus yok. Girişliyse profil/çıkış.
- [ ] aria-expanded, aria-haspopup, role="menu", ESC ve dışarı tıklama.

## B. Sol alt kullanıcı menüsü (profil popup'ı)
- [ ] Banner kart kenarına oturmuyor, radius uyumsuz.
- [ ] Avatar ile isim/kod banner altında karışıyor.
- [ ] Menü öğeleri tutarsız boyutta (Profil/Uygulamalar küçük, Cihaz Bağla/Ayarlar büyük).
- [ ] Popup sol sunucu çubuğunu kesiyor; alttaki kullanıcı barına göre hizalanmalı.

## C. Profil sayfası
- [ ] İçerik ekranın sağında, solda büyük boşluk. Ortalanmış max-width kolon.
- [ ] "Kurucusu Olduğu Sunucular" altında sunucu düz metin; ikonlu, tıklanabilir kart olsun.

## D. Ayarlar modalı ("Bilgi")
- [ ] Başlık "Bilgi" → "Ayarlar" (i18n).
- [ ] "Kaydet" butonu alt kenarda kesiliyor → sticky footer.
- [ ] "Kullanıcı adını değiştirme zamanı: 57 yıl önce" → zaman damgası 0/null = epoch. Frontend + Go API düzelt.
- [ ] ~900px'te formlar dar ve sıkışık (flex: 1, min-width: 0).
- [ ] Banner bölümü üstteki metinle çakışıyor; "HAKKIMDA" etiketi binip duruyor. Negatif margin/sabit yükseklik?
- [ ] ≤644px'te içerik paneli modal dışına taşıyor → tek kolon, liste → detay + Geri.
- [ ] Scrollbar'lar kalın ve temayla uyumsuz.

## E. Ana sayfa içerik kırpılması
- [ ] Profil kartı (544×97.6) ekranda ~244px şerit olarak görünüyor; arkada bulanık sarı/kırmızı lekeler. Şüphe: `backdrop-filter`/`filter: blur`/`will-change` katmanları, `clip-path`, modal kapandıktan sonra kalan class/overlay. Dekoratif katmanlar `position: fixed; inset: 0; pointer-events: none; z-index: -1`.
