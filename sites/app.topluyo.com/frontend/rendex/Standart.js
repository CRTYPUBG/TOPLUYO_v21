function base(...url) {
  const host = String(location.hostname || "").toLowerCase()
  const topluyoServer = host === "topluyo.com" || host.endsWith(".topluyo.com")
  let urlStr = url.join("");  
  urlStr = trimSpecial(urlStr, "/");
  const domainName = location.host; 
  if (topluyoServer) {
    return location.protocol + "//" + domainName + "/" + urlStr;
  } else {
    return location.protocol + "//" + domainName + "/" + urlStr.replace(/\/\//g, "/").replace(new RegExp("^" + domainName), "");
  }
}

function trimSpecial(url, char) {
  while(url.startsWith(char)) url = url.slice(1);
  while(url.endsWith(char)) url = url.slice(0, -1);
  return url;
}

function attr(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function mark(str){
  return MARKTOP(MARKTOP.unescapeHtml(str))
}

function marktext(str){
  let div = document.createElement("div")
  div.innerHTML = mark(str)
  return div.innerText
}

function idfy(array,id="id") {
  if(array==null) return {}
  if (!Array.isArray(array)) {
    return array;
  }
  let objs = {}
  for(let i=0;i<array.length;i++){
    objs[array[i][id]] = array[i]
  }
  return objs
}

function groupify(data, group_key,id_key=null) {
  if(id_key==null){
    return data.reduce((acc, item) => {
      const key = item[group_key];
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(item);
      return acc;
    }, {});
  }else{
    return data.reduce((acc, item) => {
      const key = item[group_key];
      if (!acc[key]) {
        acc[key] = {};
      }
      acc[key][item[id_key]]=item;
      return acc;
    }, {});
  }
}

/*
function adify(base,add){
  for(let i in add){
    $Base.set(base+"."+i,add)
  }
}
*/
function uppercase(str){
  return str.toLocaleUpperCase(document.documentElement.lang)
}

function slugify(text, lower = true) {
  const find = ['Ç', 'Ş', 'Ğ', 'Ü', 'İ', 'Ö', 'ç', 'ş', 'ş', 'ğ', 'ü', 'ö', 'ı', '+', '#'];
  const replace = ['c', 's', 'g', 'u', 'i', 'o', 'c', 's', 's', 'g', 'u', 'o', 'i', 'plus', '-'];
  for (let i = 0; i < find.length; i++) {
    text = text.split(find[i]).join(replace[i]);
  }
  if (lower) text = text.toLowerCase();
  text = text.replace(/[^A-Za-z0-9\-_.+]/g, ' ');
  text = text.trim().replace(/\s+/g, ' ');
  text = text.replace(/ /g, '-');
  text = text.replace(/\./g, '');
  return text;
}

Object.defineProperty(window,"$group_nick",function(){
  get:()=>{
    return Route.group_nick
  }
})

function emoji_emoji(string) {
  if(!string) return ""
  const regex = /^\p{Emoji}/u;
  const match = string.match(regex);
  if (match) {
    let emoji = match[0];
    if (!emoji.includes("\uFE0F")) {
      emoji += "\uFE0F";
    }
    return emoji;
  }
  return "";
}

function emoji_text(string){
  if(!string) return ""
  return string.replace(/^\p{Emoji}\uFE0F?[-\s]?/u, "");
}


documenter.when("[one]",function(){
  if($$("[one='"+this.getAttribute("one")+"']").filter(e=>e.parent==this.parent).length>1){
    this.remove()
  }
})

/* Tema tercihi: tek kaynak. localStorage._theme + html data-theme.
   Kullanim: Theme.apply('theme-dark'|'theme-light'|'theme-contrast') */
var Theme = {
  values: ['theme-dark', 'theme-light', 'theme-contrast'],
  get: function(){ return localStorage._theme || 'theme-dark' },
  apply: function(value){
    var v = Theme.values.indexOf(value) >= 0 ? value : 'theme-dark';
    localStorage._theme = v;
    var root = document.documentElement;
    root.classList.toggle('theme-dark', v != 'theme-light');
    root.classList.toggle('theme-light', v == 'theme-light');
    root.classList.toggle('theme-contrast', v == 'theme-contrast');
    root.setAttribute('data-theme', v == 'theme-light' ? 'light' : (v == 'theme-contrast' ? 'contrast' : 'dark'));
    var choices = document.querySelectorAll('[theme-choice]');
    for (var i = 0; i < choices.length; i++) {
      choices[i].setAttribute('aria-checked', choices[i].getAttribute('theme-choice') == v ? 'true' : 'false');
    }
  }
};

// --- iframe mesaj guvenligi: origin + source dogrulamasi ---
Components.MessageOrigin = function(iframe){
  try{
    if(!iframe || !iframe.src) return null
    let url = new URL(iframe.src, location.href)
    if(url.protocol !== "http:" && url.protocol !== "https:") return null
    return url.origin
  }catch(e){ return null }
}

Components.IsTrustedMessage = function(event){
  if(!event || !event.source) return false
  if(event.origin === location.origin) return true
  let iframes = document.getElementsByTagName("iframe")
  for(let iframe of iframes){
    try{
      if(iframe.contentWindow === event.source){
        let origin = Components.MessageOrigin(iframe)
        return origin != null && event.origin === origin
      }
    }catch(e){}
  }
  return false
}

Components.IframeOrigin = function(iframe){
  return Components.MessageOrigin(iframe) || location.origin
}
