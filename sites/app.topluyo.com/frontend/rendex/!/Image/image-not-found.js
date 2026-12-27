Components.Image_empty = 'data:image/svg+xml;base64,CjxzdmcgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB2aWV3Qm94PSIwIDAgNTEyIDUxMiIgc3R5bGU9IndpZHRoOiAxMDAlO2hlaWdodDoxMDAlIj4KICA8cGF0aCBpZD0ibGVmdC1leWUtdXAiICAgY2xhc3M9ImV5ZSIgZD0ibTIxMCwxNzggbCAwLC02OCIgc3Ryb2tlLXdpZHRoPSIxOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2U9IiM4ODgiIGZpbGw9InRyYW5zcGFyZW50Ij48L3BhdGg+CiAgPHBhdGggaWQ9ImxlZnQtZXllLWRvd24iIGNsYXNzPSJleWUiIGQ9Im0yMTAsMTc4IGwgMCw2OCIgc3Ryb2tlLXdpZHRoPSIxOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2U9IiM4ODgiIGZpbGw9InRyYW5zcGFyZW50Ij48L3BhdGg+CgogIDxwYXRoIGlkPSJyaWdodC1leWUtdXAiICAgY2xhc3M9ImV5ZSIgZD0ibTMwMiwxNzggbCAwLC02OCIgc3Ryb2tlLXdpZHRoPSIxOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2U9IiM4ODgiIGZpbGw9InRyYW5zcGFyZW50Ij48L3BhdGg+CiAgPHBhdGggaWQ9InJpZ2h0LWV5ZS1kb3duIiBjbGFzcz0iZXllIiBkPSJtMzAyLDE3OCBsIDAsNjgiIHN0cm9rZS13aWR0aD0iMTgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlPSIjODg4IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9wYXRoPgoKICA8cGF0aCBjbGFzcz0ibW91bnRoIiBpZD0ibW91bnRoLXJpZ2h0IiBkPSJNIDI1NS4yOSA0MTEuOTI0NSBDIDI3Ni43NzMgNDExLjkyNDUgMjkzLjQzODYgNDA2LjYwNDkgMjk5Ljg1NTYgNDA0LjIwNTUgQyAzNDkuNzU5NCAzODUuNTEyNSAzODQuNjA2NSAzMzQuNjQxNSAzODguNjQyNyAyNzQuNjEiIHN0cm9rZS13aWR0aD0iMTgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlPSIjODg4IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9wYXRoPgogIDxwYXRoIGNsYXNzPSJtb3VudGgiIGlkPSJtb3VudGgtbGVmdCIgZD0iTTI1Ni42MTA2IDQxMS45MjQ1QzIzNS4xMjc2IDQxMS45MjQ1IDIxOC40NjIgNDA2LjYwNDkgMjEyLjA0NSA0MDQuMjA1NSAxNjIuMTQxMiAzODUuNTEyNSAxMjcuMjk0MSAzMzQuNjQxNSAxMjMuMjU3OSAyNzQuNjEiIHN0cm9rZS13aWR0aD0iMTgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlPSIjODg4IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9wYXRoPgo8L3N2Zz4KCgo='
/*
documenter.when("img",function(){
  let src = this.getAttribute("src");
  console.log("img src",src)
  if(src.startsWith("CDN::/")){
    this.setAttribute("src", src.replace("CDN::/",CDN_END_POINT+"/"))
  }
})
*/

function watchAllImageSrcChanges(root = document.body, onSrcChange) {
  if (!root || typeof onSrcChange !== 'function') {
    return () => {};
  }

  // Aynı img için aynı newSrc değerini tekrar tekrar işlememek için son işlenen değeri tutar
  const lastHandledSrc = new WeakMap();

  const notifyIfChanged = (img, oldSrc, mutation = null) => {
    if (!(img instanceof HTMLImageElement)) return;

    const newSrc = img.getAttribute('src');
    const prevKnownSrc = lastHandledSrc.get(img);

    // Daha önce işlenmiş aynı değerle tekrar tetiklenmeyi engeller
    if (prevKnownSrc === newSrc) return;

    lastHandledSrc.set(img, newSrc);
    onSrcChange({ img, oldSrc, newSrc, mutation });
  };

  // 1. Gözlemci başlamadan önce DOM'da mevcut olan tüm <img> elemanlarını işle
  if (root instanceof HTMLImageElement) {
    notifyIfChanged(root, null);
  }
  root.querySelectorAll?.('img').forEach((img) => {
    notifyIfChanged(img, null);
  });

  // 2. Sonradan eklenen elemanları ve src öznitelik değişikliklerini izle
  const observer = new MutationObserver((mutationsList) => {
    for (const mutation of mutationsList) {
      if (mutation.type === 'attributes' && mutation.attributeName === 'src') {
        notifyIfChanged(mutation.target, mutation.oldValue, mutation);
      } else if (mutation.type === 'childList') {
        for (const node of mutation.addedNodes) {
          if (node instanceof HTMLImageElement) {
            notifyIfChanged(node, null, mutation);
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            node.querySelectorAll('img').forEach((img) => {
              notifyIfChanged(img, null, mutation);
            });
          }
        }
      }
    }
  });

  observer.observe(root, {
    subtree: true,
    childList: true,       // Yeni eklenen düğümleri yakala
    attributes: true,
    attributeFilter: ['src'],
    attributeOldValue: true
  });

  return () => observer.disconnect();
}


documenter.on("ready", function() {

  watchAllImageSrcChanges(document.body, ({ img, oldSrc, newSrc }) => {
    let src = newSrc
    if(!src) return

    // lazysizes'in yukledigi adresi tekrar isleme sokma
    if(img.dataset.lazySrc && src === img.dataset.lazySrc) return
    if(img.dataset.lazySrc){
      // Uygulama gorseli sonradan degistirdi; eski lazy kaydini temizle
      delete img.dataset.lazySrc
      img.removeAttribute("data-src")
      img.classList.remove("lazyload")
    }

    let optimized = src
    if(/^cdn::\//i.test(src)){
      optimized = Components.CdnUrl ? Components.CdnUrl(src) : CDN_END_POINT + '/' + src.replace(/^cdn::\//i,'')
    } else if(typeof Components !== "undefined" && Components.ImageKitURL){
      optimized = Components.ImageKitURL(src)
    }

    let finalSrc = src
    if(optimized && optimized !== src){
      let safe = MARKTOP.fixurl(optimized)
      if(!safe) return
      finalSrc = safe
    }

    // Gorsel ekranin epey disindaysa gercek yuklemeyi lazysizes'e birak.
    // Gorunur alandakiler eskisi gibi hemen yuklenir.
    if(typeof lazySizes === "object" && /^https?:\/\//.test(finalSrc)){
      let rect = img.getBoundingClientRect()
      let near = rect.bottom > -400 && rect.top < (window.innerHeight || 800) + 400
      if(!near){
        img.dataset.lazySrc = finalSrc
        img.setAttribute("data-src", finalSrc)
        img.classList.add("lazyload")
        img.removeAttribute("src")
        return
      }
    }

    if(finalSrc !== src) img.setAttribute("src", finalSrc)
  });
})
