# AI Kural Paketi – Kurulum

Bu klasörün **içindekileri** projenin kök dizinine kopyalayın (üzerine yazarken mevcut dosyalarınız varsa birleştirin).

| Dosya / klasör | Hangi araç okur |
|---|---|
| `CLAUDE.md`, `.claude/settings.json` | Claude Code |
| `AGENTS.md`, `.opencode/opencode.json`, `.opencode/` | OpenCode (ve Codex gibi AGENTS.md okuyanlar) |
| `.cursor/rules/*.mdc`, `.cursorignore` | Cursor |
| `.github/copilot-instructions.md` | GitHub Copilot |
| `.windsurfrules` | Windsurf |
| `.clinerules` | Cline |
| `.gemini/` | Gemini Code Assist |
| `.aiignore`, `.claudeignore` | AI'ın okumayacağı dosyalar |
| `.env.example` | Ortam değişkeni şablonu |
| `.gitignore.ekle` | Kendi `.gitignore` dosyanızın sonuna ekleyin, sonra silin |
| `docs/` | Ortak hafıza (mimari, karar, durum, şema, hata listesi, Rust planı) |
| `CONTRIBUTING.md` | İki kişilik çalışma düzeni |

## Önce doldurun
`docs/ARCHITECTURE.md` ve `docs/SCHEMA.md` içindeki "(doldurulacak)" yerleri gerçek bilgiyle doldurun.
Hazır prompt: *"Projeyi tara ve docs/ARCHITECTURE.md ile docs/SCHEMA.md dosyalarındaki (doldurulacak) alanları kodda gördüklerinle doldur. Bilmediğini uydurma, 'bilinmiyor' yaz."*

## Not
Aynı kural metni her araç için kopyalanmıştır. Kuralı değiştirirseniz hepsini birlikte güncelleyin
(en kolayı: `AGENTS.md`'yi düzenleyip diğerlerine kopyalamak).
