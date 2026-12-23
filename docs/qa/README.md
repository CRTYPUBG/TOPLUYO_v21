# QA taramasi

`scan.js`, Playwright sayfasinda calisan bir erisilebilirlik/UI tarama fonksiyonudur
(`async (page) => JSON.stringify(results)`). Her rota icin tema ve genislik kombinasyonlarinda
tasma, kontrast, etiketsiz form kontrolu, kirik gorsel, baslik sirasi, ARIA referanslari,
kucuk dokunma hedefleri ve konsol hatalarini toplar.

## Gereksinimler

- Calisan yerel sunucu: depo kokunde `local_server.bat` (arayuz `http://127.0.0.1:8080/`).
- Node.js ve Playwright (`npm i playwright`, tarayicilar icin `npx playwright install chromium`).

## Calistirma

1. Sunucuyu baslatin: `local_server.bat`
2. Tarama hedefini `scan.js` basindaki `CONFIG` ile ayarlayin:
   - `BASE`: varsayilan `http://127.0.0.1:8080`
   - `routes`: taranacak yollar (varsayilan yalnizca `/`)
   - `themes` / `widths` / `wait`
3. Kucuk bir calistirici ile tarayin (scan.js modul degil, ifade dondurur):

```js
// docs/qa/run-scan.js
const fs = require("fs");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const scan = eval(fs.readFileSync(__dirname + "/scan.js", "utf8"));
  const result = await scan(page);
  fs.writeFileSync(__dirname + "/scan-result.json", result);
  await browser.close();
})();
```

```bash
node docs/qa/run-scan.js
```

Sonuc `docs/qa/scan-result.json` dosyasina yazilir; rota -> tema -> genislik altinda
denetim alanlari ve `consoleErrors`, `pageErrors`, `requestFailed` listeleri bulunur.

Not: `scan-result.json` uretilmis bir ciktidir; repoya eklemek yerine gerektiginde
yeniden uretin. Bu makinede Playwright tarayicilari `D:\xdg\cache\ms-playwright`
altinda tutulur (`PLAYWRIGHT_BROWSERS_PATH`).
