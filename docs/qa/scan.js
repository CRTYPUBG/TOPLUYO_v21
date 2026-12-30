async (page) => {
  const CONFIG = { routes: ["/"], themes: ["dark", "light", "contrast"], widths: [320, 360, 600, 768, 1024, 1280, 1440], wait: 900 };
  const BASE = "http://127.0.0.1:8080";
  const results = [];
  const dialogs = [];
  const onDialog = async d => { dialogs.push(d.message()); try { await d.dismiss(); } catch (e) {} };
  page.on("dialog", onDialog);

  const audit = () => {
    const out = {};
    const vw = window.innerWidth;
    out.title = document.title;
    out.lang = document.documentElement.lang;
    out.themeClass = document.documentElement.className;
    out.dataTheme = document.documentElement.getAttribute("data-theme");
    out.colorScheme = getComputedStyle(document.documentElement).colorScheme;
    out.bodyBg = getComputedStyle(document.body).backgroundColor;
    out.bodyColor = getComputedStyle(document.body).color;
    out.h1 = [...document.querySelectorAll("h1")].map(h => h.innerText.trim().replace(/\s+/g, " ").slice(0, 120));
    // heading order
    const hs = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(h => h.getBoundingClientRect().height > 0);
    let prev = 0, skips = [];
    for (const h of hs) { const lvl = +h.tagName[1]; if (prev && lvl > prev + 1) skips.push("h" + prev + "->h" + lvl + ": " + h.innerText.trim().slice(0, 50)); prev = lvl; }
    out.headingSkips = skips;
    // skip link
    const sk = document.querySelector(".skip-link, a[href='#main']");
    out.skipLink = sk ? { href: sk.getAttribute("href"), targetExists: !!document.querySelector("#main"), visibleText: sk.innerText.trim().slice(0, 40) } : null;
    // overflow
    const sw = Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0);
    out.overflow = sw > vw + 1 ? { scrollWidth: sw, innerWidth: vw } : null;
    if (out.overflow) {
      const offenders = [];
      for (const el of document.querySelectorAll("*")) {
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.right <= vw + 1) continue;
        let anc = el.parentElement, clipped = false;
        while (anc && anc !== document.body) {
          const cs = getComputedStyle(anc);
          if (cs.overflowX !== "visible") { clipped = true; break; }
          anc = anc.parentElement;
        }
        if (clipped) continue;
        const cls = (el.className && typeof el.className === "string") ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : "";
        offenders.push({ sel: el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + cls, right: Math.round(r.right), width: Math.round(r.width) });
      }
      offenders.sort((a, b) => b.right - a.right);
      out.overflow.offenders = offenders.slice(0, 8);
    }
    // broken images
    out.brokenImages = [...document.images].filter(i => (i.getAttribute("src") || i.currentSrc) && i.complete && i.naturalWidth === 0).map(i => ({ src: (i.getAttribute("src") || "").slice(0, 160), alt: i.alt, cls: i.className && String(i.className).slice(0, 80) }));
    out.imgNoAlt = [...document.images].filter(i => !i.hasAttribute("alt")).length;
    out.imgSrcCdnProtocol = [...document.images].filter(i => (i.getAttribute("src") || "").toLowerCase().includes("cdn::")).map(i => (i.getAttribute("src") || "").slice(0, 120));
    // form controls
    const controls = [...document.querySelectorAll("input, select, textarea")].filter(el => {
      if (el.type === "hidden") return false;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return false;
      if (el.closest('[aria-hidden="true"]')) return false;
      return true;
    });
    const hasLabel = el => {
      if (el.getAttribute("aria-label")) return true;
      if (el.getAttribute("aria-labelledby")) return true;
      if (el.closest("label")) return true;
      if (el.id && document.querySelector('label[for="' + CSS.escape(el.id) + '"]')) return true;
      if (el.title) return true;
      return false;
    };
    out.controlCount = controls.length;
    out.unlabeledControls = controls.filter(el => !hasLabel(el)).map(el => ({ tag: el.tagName.toLowerCase(), type: el.type, id: el.id, name: el.name, placeholder: el.placeholder, cls: String(el.className).slice(0, 80) }));
    // links
    out.emptyLinks = [...document.querySelectorAll("a")].filter(a => { const h = a.getAttribute("href"); return h === null || h === "" || h === "#"; }).map(a => ({ text: a.innerText.trim().slice(0, 60), href: a.getAttribute("href"), cls: String(a.className).slice(0, 80) }));
    out.relativeLinksSample = [...document.querySelectorAll("a[href]")].map(a => a.getAttribute("href")).filter(h => h && !/^([a-z]+:|\/|#)/i.test(h)).slice(0, 12);
    // ids
    const ids = {}; document.querySelectorAll("[id]").forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1; });
    out.dupIds = Object.entries(ids).filter(([k, v]) => v > 1).map(([k, v]) => k + " x" + v).slice(0, 20);
    // aria references
    const badAria = [];
    for (const el of document.querySelectorAll("[aria-controls],[aria-describedby],[aria-labelledby]")) {
      for (const attr of ["aria-controls", "aria-describedby", "aria-labelledby"]) {
        const v = el.getAttribute(attr);
        if (!v) continue;
        for (const id of v.split(/\s+/)) if (id && !document.getElementById(id)) badAria.push(attr + "=" + id + " <" + el.tagName.toLowerCase() + ">");
      }
    }
    out.badAriaRefs = [...new Set(badAria)].slice(0, 15);
    // clickable non-interactive
    out.divOnclickNoRole = [...document.querySelectorAll("div[onclick], span[onclick], li[onclick]")].filter(e => !e.hasAttribute("role") && !e.hasAttribute("tabindex")).length;
    // unnamed interactives
    const nameOf = el => (el.getAttribute("aria-label") || el.innerText || el.getAttribute("title") || "").trim();
    out.unnamedInteractives = [...document.querySelectorAll('button, a[href], [role="button"], [role="link"]')].filter(el => {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return false;
      if (el.closest('[aria-hidden="true"]')) return false;
      return nameOf(el) === "" && !el.querySelector("img[alt]") && !el.querySelector("svg title");
    }).map(el => ({ tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 80), html: el.outerHTML.slice(0, 120) })).slice(0, 10);
    // landmarks
    out.landmarks = {
      banners: document.querySelectorAll('header,[role="banner"]').length,
      mains: document.querySelectorAll('main,[role="main"]').length,
      contentinfos: document.querySelectorAll('footer,[role="contentinfo"]').length,
      navs: document.querySelectorAll("nav").length
    };
    // small targets
    const small = [];
    for (const el of document.querySelectorAll('button, a[href], [role="button"], input[type="checkbox"], input[type="radio"], [tabindex="0"]')) {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || el.closest('[aria-hidden="true"]')) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.width < 44 || r.height < 44) small.push({ tag: el.tagName.toLowerCase(), w: Math.round(r.width), h: Math.round(r.height), name: nameOf(el).slice(0, 40), cls: String(el.className).slice(0, 60) });
    }
    out.smallTargets = small.length;
    out.smallTargetsSample = small.slice(0, 12);
    // icon system leftovers
    out.documenterIcons = document.querySelectorAll("[documenter-icon]").length;
    out.tablistRoles = document.querySelectorAll('[role="tablist"], [role="tab"]').length;
    // approximate contrast
    const lum = c => { const f = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
    const parse = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(",").map(x => parseFloat(x)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const ratio = (a, b) => { const l1 = lum([a.r, a.g, a.b]), l2 = lum([b.r, b.g, b.b]); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
    const bgOf = el => {
      let e = el;
      while (e && e !== document.documentElement) {
        const cs = getComputedStyle(e);
        if (cs.backgroundImage && cs.backgroundImage !== "none") return null;
        const c = parse(cs.backgroundColor);
        if (c && c.a > 0.5) return c;
        e = e.parentElement;
      }
      const bb = document.body ? parse(getComputedStyle(document.body).backgroundColor) : null;
      return (bb && bb.a > 0.5) ? bb : { r: 255, g: 255, b: 255, a: 1 };
    };
    const seen = new Set(); const low = [];
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.5) continue;
      const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
      if (!hasText) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      const fg = parse(cs.color); const bg = bgOf(el);
      if (!fg || !bg) continue;
      const size = parseFloat(cs.fontSize); const weight = parseInt(cs.fontWeight) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const need = large ? 3 : 4.5;
      const cr = ratio(fg, bg);
      if (cr < need - 0.05) {
        const key = cs.color + "|" + bg.r + "," + bg.g + "," + bg.b + "|" + Math.round(size);
        if (seen.has(key)) continue; seen.add(key);
        low.push({ text: el.innerText.trim().replace(/\s+/g, " ").slice(0, 60), cls: String(el.className).slice(0, 60), tag: el.tagName.toLowerCase(), color: cs.color, bg: "rgb(" + bg.r + "," + bg.g + "," + bg.b + ")", size, weight, ratio: Math.round(cr * 100) / 100, need });
      }
    }
    low.sort((a, b) => a.ratio - b.ratio);
    out.lowContrast = low.slice(0, 15);
    // raw text quality checks
    const bodyText = document.body ? document.body.innerText : "";
    out.unprocessedBinding = (bodyText.match(/\$[a-zA-Z_]\w*|\{\{|\}\}|undefined|NaN/g) || []).slice(0, 10);
    return out;
  };

  for (const route of CONFIG.routes) {
    const url = BASE + route;
    const entry = { route, url, themes: {} };
    const consoleErrors = [], pageErrors = [], reqFailed = [];
    const onConsole = m => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 300)); };
    const onPageError = e => pageErrors.push(String(e).slice(0, 300));
    const onReqFailed = r => reqFailed.push(r.url().slice(0, 200) + " :: " + (r.failure() ? r.failure().errorText : ""));
    page.on("console", onConsole); page.on("pageerror", onPageError); page.on("requestfailed", onReqFailed);
    try {
      for (const theme of CONFIG.themes) {
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto(url, { waitUntil: "domcontentloaded" });
        await page.evaluate(t => { try { localStorage.setItem("_theme", "theme-" + t); } catch (e) {} }, theme);
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.waitForTimeout(CONFIG.wait);
        const themeEntry = { widths: {} };
        for (const w of CONFIG.widths) {
          await page.setViewportSize({ width: w, height: 900 });
          await page.waitForTimeout(160);
          themeEntry.widths[w] = await page.evaluate(audit);
        }
        entry.themes[theme] = themeEntry;
      }
    } catch (e) {
      entry.error = String(e);
    }
    page.off("console", onConsole); page.off("pageerror", onPageError); page.off("requestfailed", onReqFailed);
    const dedupe = arr => [...new Set(arr)];
    entry.consoleErrors = dedupe(consoleErrors).slice(0, 12);
    entry.consoleErrorCount = consoleErrors.length;
    entry.pageErrors = dedupe(pageErrors).slice(0, 8);
    entry.requestFailed = dedupe(reqFailed).slice(0, 12);
    entry.dialogs = dialogs.slice();
    results.push(entry);
  }
  page.off("dialog", onDialog);
  return JSON.stringify(results);
}
