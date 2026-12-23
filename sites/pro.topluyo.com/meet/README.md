# Meet sürüm kararı

**Karar: `v2.5` tek doğruluk kaynağıdır. `v2.8` silinmez; arşiv adayıdır.**

- Uygulama `v2.5` kullanıyor: `sites/app.topluyo.com/backend/public/_end-points.json`
  içindeki `MEET_END_POINT` değeri `/!pro/meet/v2.5/`.
- `v2.8` uygulamaya bağlı değil (bkz. `docs/PROJECT-STATE.md`, Sesli görüşme maddesi).
- Bu not, depoda ayrı bir Meet raporu bulunmadığından `PROJECT-STATE.md` kaydı ve
  iki dizinin doğrudan karşılaştırmasıyla hazırlandı.

## v2.5 ile v2.8 arasındaki fark (özet)

| Konu | v2.5 (kullanılan) | v2.8 (arşiv adayı) |
| --- | --- | --- |
| Giriş / paketleme | `index.html` (statik) | `index.php`; JS/CSS dosyalarını sunucuda satır içine gömüyor |
| Kötüye kullanım bildirimi | `abuse/index.php` (görsel yükleme ucu) | Yok |
| `postMessage` hedefi | Origin doğrulaması (`originOf`, `iframeOrigin`, `MESSAGE.postToParent`) | Çoğu yerde `"*"` hedefi (güvenlik gerilemesi) |
| Medya / arayüz | Temel akış | `medias.ShowMedia`, `ShowSound`, `ShowApp`; tam ekran, genişliğe sığdır, odak ve yeniden yükleme eylemleri |
| Değişen dosyalar | `$Data.js`, `app.js`, `connect.js`, `medias.js`, `settings-window.js`, `safe.js`, `peer.js`, `index.html`, `documenter.min.js` | `adapter.js` iki sürümde de aynı |

## v2.8 silinmeden önce

1. v2.8'deki arayüz özellikleri (tam ekran, odak, ses göstergesi, uygulama gömme)
   v2.5'e taşınsın veya bilinçli olarak vazgeçildiği yazılsın.
2. Taşıma yapılırsa v2.5'in origin doğrulaması ve abuse ucu korunsun; `"*"`
   hedefli `postMessage` çağrıları geri getirilmesin.
3. QA sonrası karar güncellensin; o zamana kadar `v2.8` yerinde kalsın.
