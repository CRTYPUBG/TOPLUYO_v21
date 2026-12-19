# DESIGN.md — Animated Hero Entegrasyonu

Bu doküman, `animated-hero` bileşeninin shadcn + Tailwind CSS + TypeScript tabanlı bir projeye nasıl entegre edileceğini adım adım anlatır.

## 1. Gereksinimler

Projede şunlar olmalı:

- **shadcn proje yapısı** (`components.json` dosyası mevcut)
- **Tailwind CSS**
- **TypeScript** (`tsconfig.json` ve `@/*` path alias'ı)

### Eksikse kurulum

**Yeni proje (Next.js örneği):**

```bash
npx create-next-app@latest my-app --typescript --tailwind --eslint
cd my-app
npx shadcn@latest init
```

**Mevcut proje, sadece shadcn eksikse:**

```bash
npx shadcn@latest init
```

**Tailwind eksikse (Vite örneği):**

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

`tailwind.config.js` içinde `content` alanını ayarlayın:

```js
content: ["./index.html", "./src/**/*.{ts,tsx}"],
```

`src/index.css` dosyasının başına ekleyin:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**TypeScript eksikse:**

```bash
npm install -D typescript @types/react @types/react-dom
npx tsc --init
```

`tsconfig.json` içinde alias tanımlayın:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] }
  }
}
```

## 2. Varsayılan yollar

| Ne | Yol |
|---|---|
| Bileşenler | `src/components/ui` (veya `components/ui`) |
| Global stiller | `src/index.css` (Vite) / `app/globals.css` (Next.js) |
| Tailwind config | `tailwind.config.ts` |

### Neden `/components/ui` klasörü önemli?

- shadcn CLI, `button`, `card` gibi bileşenleri varsayılan olarak buraya ekler. Bileşen içindeki `@/components/ui/button` import'u ancak bu klasör varsa çalışır.
- Tüm "temel UI" parçalarını tek yerde toplar; sayfa/özellik bileşenleriyle karışmaz.
- Ekip içinde standart bir yapı sağlar, kod bulmayı ve bakımı kolaylaştırır.

Klasör yoksa oluşturun:

```bash
mkdir -p src/components/ui
```

Eğer projenizin varsayılan yolu farklıysa (örn. `src/components`), `components.json` içindeki `aliases.ui` değerini `@/components/ui` olarak ayarlayın veya klasörü oluşturun.

## 3. Bağımlılıklar

```bash
npm install framer-motion lucide-react
npx shadcn@latest add button
```

- `framer-motion`: kelime geçiş animasyonları
- `lucide-react`: `MoveRight`, `PhoneCall` ikonları
- `button`: shadcn Button bileşeni (bileşen buna bağımlı)

## 4. Dosyalar

### `src/components/ui/animated-hero.tsx`

```tsx
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MoveRight, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";

function Hero() {
  const [titleNumber, setTitleNumber] = useState(0);
  const titles = useMemo(
    () => ["amazing", "new", "wonderful", "beautiful", "smart"],
    []
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (titleNumber === titles.length - 1) {
        setTitleNumber(0);
      } else {
        setTitleNumber(titleNumber + 1);
      }
    }, 2000);
    return () => clearTimeout(timeoutId);
  }, [titleNumber, titles]);

  return (
    <div className="w-full">
      <div className="container mx-auto">
        <div className="flex gap-8 py-20 lg:py-40 items-center justify-center flex-col">
          <div>
            <Button variant="secondary" size="sm" className="gap-4">
              Read our launch article <MoveRight className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex gap-4 flex-col">
            <h1 className="text-5xl md:text-7xl max-w-2xl tracking-tighter text-center font-regular">
              <span className="text-spektr-cyan-50">This is something</span>
              <span className="relative flex w-full justify-center overflow-hidden text-center md:pb-4 md:pt-1">
                &nbsp;
                {titles.map((title, index) => (
                  <motion.span
                    key={index}
                    className="absolute font-semibold"
                    initial={{ opacity: 0, y: "-100" }}
                    transition={{ type: "spring", stiffness: 50 }}
                    animate={
                      titleNumber === index
                        ? {
                            y: 0,
                            opacity: 1,
                          }
                        : {
                            y: titleNumber > index ? -150 : 150,
                            opacity: 0,
                          }
                    }
                  >
                    {title}
                  </motion.span>
                ))}
              </span>
            </h1>

            <p className="text-lg md:text-xl leading-relaxed tracking-tight text-muted-foreground max-w-2xl text-center">
              Managing a small business today is already tough. Avoid further
              complications by ditching outdated, tedious trade methods. Our
              goal is to streamline SMB trade, making it easier and faster than
              ever.
            </p>
          </div>
          <div className="flex flex-row gap-3">
            <Button size="lg" className="gap-4" variant="outline">
              Jump on a call <PhoneCall className="w-4 h-4" />
            </Button>
            <Button size="lg" className="gap-4">
              Sign up here <MoveRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { Hero };
```

### `src/components/ui/demo.tsx`

```tsx
import { Hero } from "@/components/ui/animated-hero"

function HeroDemo() {
  return (
    <div className="block">
      <Hero />
    </div>
  );
}

export { HeroDemo };
```

## 5. Bileşen analizi

**Props:** Yok. Metinler ve başlık kelimeleri bileşen içinde sabit. Yeniden kullanılabilirlik için ileride `titles`, `description` ve buton etiketlerini prop'a çevirmeniz önerilir.

**State:** `titleNumber` — dönen kelimenin indeksi. `useEffect` içindeki `setTimeout` her 2 saniyede bir indeksi ilerletir; cleanup ile temizlenir.

**Context / provider:** Gerekmez. Ek hook veya provider kurulumu yok.

**Asset:** Görsel yok. İkonlar `lucide-react`'ten gelir; Unsplash görseli gerekmez.

**Responsive davranış:**
- Başlık: `text-5xl` → `md:text-7xl`
- Dikey boşluk: `py-20` → `lg:py-40`
- İçerik `container mx-auto` ile ortalanır, `max-w-2xl` ile genişlik sınırlanır

**Kullanım yeri:** Ana sayfanın (landing) en üstü, hero bölümü olarak.

## 6. Bilinen sorunlar ve düzeltmeler

1. **`text-spektr-cyan-50` tanımlı değil.** Tailwind'de bu renk yoktur, sınıf sessizce etkisiz kalır. Şunlardan birini yapın:
   - Sınıfı kaldırın veya `text-foreground` ile değiştirin, ya da
   - `tailwind.config.ts` içine renk ekleyin:
     ```ts
     theme: { extend: { colors: { "spektr-cyan": { 50: "#e6fbff" } } } }
     ```
2. **`font-regular` Tailwind'de yoktur.** `font-normal` kullanın.
3. **`initial={{ y: "-100" }}`** string olarak veriliyor; sayı (`-100`) olarak vermek daha güvenlidir.
4. **Next.js App Router** kullanıyorsanız dosyanın en üstüne `"use client";` ekleyin (hook ve framer-motion kullanıldığı için).

## 7. Entegrasyon adımları

0. `animated-hero.tsx` ve `demo.tsx` dosyalarını `src/components/ui/` altına kopyalayın.
1. Bağımlılıkları kurun: `npm install framer-motion lucide-react` ve `npx shadcn@latest add button`.
2. Görsel asset gerekmez, atlayın.
3. İkonlar zaten `lucide-react`'ten geliyor, ek SVG gerekmez.
4. Bölüm 6'daki düzeltmeleri uygulayın.
5. Sayfada kullanın:

```tsx
import { HeroDemo } from "@/components/ui/demo";

export default function Page() {
  return <HeroDemo />;
}
```

6. Geliştirme sunucusunu çalıştırıp (`npm run dev`) kelimelerin 2 saniyede bir yukarıdan aşağı geçtiğini doğrulayın.

## 8. Kontrol listesi

- [ ] `components.json` mevcut
- [ ] Tailwind çalışıyor
- [ ] `@/*` alias'ı çözülüyor
- [ ] `src/components/ui/button.tsx` mevcut
- [ ] `framer-motion` ve `lucide-react` kurulu
- [ ] `spektr-cyan` ve `font-regular` düzeltildi
- [ ] Hero sayfada render oluyor
