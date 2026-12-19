# Mimari Kararlar

Her karar: tarih, karar, neden, elenen alternatifler. AI bu dosyadaki kararlara aykırı öneri yapmamalı.

## 001 – Backend Rust'a kademeli taşınır
- **Karar:** Go backend tek seferde değil, endpoint endpoint Rust'a (axum) taşınır.
- **Neden:** Risk düşük kalır, her adım ölçülebilir, eski sistem çalışmaya devam eder.
- **Elenen:** Big-bang yeniden yazım; arayüzü önce Rust'a (Leptos/Dioxus) çevirmek.
- **Koşul:** Taşımadan önce baseline ölçülür (p95, RSS, açılış).

## 002 – Arayüz şimdilik JS/HTML/CSS kalır
- **Neden:** Mevcut sorunlar CSS/JS kaynaklı; Rust bunları çözmez.

## 003 – Renkler yalnızca CSS değişkenlerinden
- **Neden:** Tema değiştirme özelliği ve tutarlılık.

## 004 – Hatalar tek noktada status koduna çevrilir
- **Neden:** Yetkisiz yanıtın "bulunamadı" gibi görünmesini önlemek.

<!-- Yeni karar şablonu:
## 00X – Başlık
- **Karar:**
- **Neden:**
- **Elenen:**
-->
