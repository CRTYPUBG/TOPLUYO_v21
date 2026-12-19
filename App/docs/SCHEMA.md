# Veritabanı ve API Şeması

> Güncel tutun. AI tablo ve endpoint uydurmasın diye tek doğru kaynak burasıdır.

## Tablolar
| Tablo | Alanlar | Not |
|---|---|---|
| users | id, username, code_name, avatar, banner, about, name_changed_at (NULL olabilir) | (doldurulacak) |
| servers | (doldurulacak) | |
| members | (doldurulacak) | |
| messages | (doldurulacak) | |
| friendships | (doldurulacak) | |

## Endpoint'ler
| Metot | Yol | Yetki | Yanıt | Not |
|---|---|---|---|---|
| GET | /api/servers/search?q= | giriş gerekli | 200 liste / 401 | |
| GET | /api/users/:id | | | |
| PATCH | /api/users/me | giriş | | username değişim süresi kontrolü |
| | | | | (doldurulacak) |

## Hata formatı
```json
{ "error": "unauthorized" }
```
