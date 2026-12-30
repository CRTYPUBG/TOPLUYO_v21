const Decoder = {}


Decoder.HTML = function(val){
  let textarea = document.createElement("textarea")
  textarea.innerHTML = val
  return textarea.textContent
}

// Ozel tema CSS'i: kullanici onayi olmadan uygulanmaz; uygulanmadan once
// harici stil/script vektorleri temizlenir.
const Theme = {}

Theme.Sanitize = function(css){
  let out = String(css == null ? "" : css)
  out = out.replace(/\u0000/g, "")
  out = out.replace(/\/\*[\s\S]*?\*\//g, "")
  // CSS kacis dizileri (\75rl gibi) regex filtrelerini atlatamaz: ters bolu
  // tamamen kaldirilir, boylece kacisli @import/url/expression olusamaz.
  out = out.replace(/\\/g, "")
  out = out.replace(/@import[^;]*;?/gi, "")
  out = out.replace(/@namespace[^;]*;?/gi, "")
  // Dis kaynaga istek atan url(...) kullanimi engellenir (veri sizintisi/takip).
  out = out.replace(/url\s*\(\s*(['"]?)\s*(?:[a-z][a-z0-9+.-]*:)?\/\/[^)]*\)/gi, "none")
  out = out.replace(/expression\s*\(/gi, "(")
  out = out.replace(/(javascript|vbscript)\s*:/gi, "")
  out = out.replace(/-moz-binding\s*:/gi, "x-binding:")
  out = out.replace(/behavior\s*:/gi, "x-behavior:")
  return out
}

Theme.Apply = function(css){
  let el = $("[my_topluyo_theme]")
  if(!el){
    el = document.createElement("style")
    el.setAttribute("my_topluyo_theme", "my_topluyo_theme")
    document.head.append(el)
  }
  el.textContent = Theme.Sanitize(css)
}

Theme.Save = function(css){
  const clean = Theme.Sanitize(css)
  try { localStorage.setItem("my_topluyo_theme", clean) } catch(_) {}
  Theme.Apply(clean)
}