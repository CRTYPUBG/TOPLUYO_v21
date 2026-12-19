# Hero entegrasyonu

1. `Hero/` klasörünü `frontend/` altında diğer bölümlerin yanına koyun (ör. `Main/Hero/`).
2. `Hero.html` bir parçadır (fragment). `rendex.php` hangi dosyaları hangi sırayla birleştiriyorsa
   Hero.html, Hero.css ve Hero.js'i oraya ekleyin. Sıra kuralını `rendex.php` içinden doğrulayın.
3. Kelimeleri değiştirmek için `data-em-words` değerini düzenleyin (virgülle ayrılmış, en az 2 kelime).
4. Derleyin, ardından `frontend/build/` ile `backend/public/` içeriğinin aynı olduğunu kontrol edin.
5. `go build` ile uygulamayı yeniden derleyip yığını yeniden başlatın.
6. 360 / 768 / 1280 genişliklerinde deneyin. Yerel önizleme için `Hero/demo.html` dosyasını tarayıcıda açın.

Not: Bileşen `prefers-reduced-motion` açıkken kelime döndürmez, tarayıcı sekmesi gizliyken durur.
Metinler yer tutucudur, gerçek içeriğe göre değiştirin.
