# İki Kişilik Çalışma Düzeni

## Her oturumun başında
1. `git pull`
2. AI'a ver: "`docs/PROJECT-STATE.md` ve `docs/DECISIONS.md` oku, durumu özetle."
3. "Kim ne yapıyor" tablosuna adını ve dalını yaz.

## Çalışırken
- Her görev için ayrı dal: `feat/…`, `fix/…`, `chore/…`. `main`'e doğrudan push yok.
- Aynı dosyada ikiniz aynı anda çalışmayın (özellikle ortak CSS ve modal dosyaları).
- Commit mesajı: `tip: kısa açıklama`.
- AI'a büyük görev vermeyin; tek sorun, tek dal, tek PR.

## Her oturumun sonunda
1. AI'a: "`docs/PROJECT-STATE.md` dosyasını güncelle."
2. Karar aldıysanız `docs/DECISIONS.md`'ye ekleyin.
3. Tablo veya endpoint değiştiyse `docs/SCHEMA.md`'yi güncelleyin.
4. PR açın, diğer kişi bakmadan birleştirmeyin.

## Rust tarafı
CI'da: `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo test`, `cargo audit`.
