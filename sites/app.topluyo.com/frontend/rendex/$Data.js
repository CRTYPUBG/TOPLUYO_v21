
const $Data = {
  "$favorite": {}
}


const $Base = {
  "$$"  : [],
  "$"  : [],
  "set-": [],
  "use-": [],
  //"--"  : [],
  //"-"  : [],
}

documenter.emitter($Base)

$Base.find = function(key,attr,val=null){
  if(attr==null && val!=null){
    return $Base[key].filter(e=>e.val == val)
  }
  if(val){
    return $Base[key].filter(e=>e.attr==attr && e.val == val)
  }
  return $Base[key].filter(e=>e.attr==attr)
}

$Base.starts = function(key,val){
  return $Base[key].filter(e=>e.val.startsWith(val))
}

$Base.like = function(key,val){
  return [...$Base[key].filter(e=>e.val.startsWith(val)), ...$Base[key].filter(e=>val.startsWith(e.val))]
}


$Base.is = function(key,val){
  return $Base[key].filter(e=>e.val==val)
}


$Base.get = function(data,def=null){
  let keys = data.split(".").filter(e=>e.trim()!="");
  data = keys.join(".")
  let _v = $Data
  for(let i =0 ; i<keys.length-1; i++){
    if(_v==null) return def
    _v = _v[keys[i]]
  }
  if(_v==null) return def
  if(_v[keys[keys.length-1]]!=null) return _v[keys[keys.length-1]]
  return def
}


$Base.list = function(path) {
  const keys = path.split(".").filter(e => e.trim() !== "");
  
  function recurse(obj, idx, prefix) {
    if (obj == null) return [];

    const key = keys[idx];
    let results = [];

    if (idx === keys.length - 1) {
      // Last key
      if (key === "_") {
        for (const k in obj) {
          results.push([prefix + k, obj[k]]);
        }
      } else {
        if (obj[key] !== undefined) {
          results.push([prefix + key, obj[key]]);
        }
      }
    } else {
      // Not last, go deeper
      if (key === "_") {
        for (const k in obj) {
          results = results.concat(
            recurse(obj[k], idx + 1, prefix + k + ".")
          );
        }
      } else {
        if (obj[key] !== undefined) {
          results = results.concat(
            recurse(obj[key], idx + 1, prefix + key + ".")
          );
        }
      }
    }
    return results;
  }

  return recurse($Data, 0, "");
}


$Base.define = function(data){
  if($Base.get(data)==null){
    
    let keys = data.split(".").filter(e=>e.trim()!="");
    // Prototype kirletmeyi engelle
    for(let i=0; i<keys.length; i++){ if(keys[i]==="__proto__" || keys[i]==="constructor" || keys[i]==="prototype") return }
    data = keys.join(".")
    let _v = $Data
    for(let i =0 ; i<keys.length-1; i++){
      if(_v[keys[i]] == null) _v[keys[i]] = {}
      _v = _v[keys[i]]
    }
    _v[keys[keys.length-1]] = {}
  }
}

$Base._on = []
$Base.on = function(patterns,func){
  patterns.split(",").map(e=>e.trim()).map(pattern=> $Base._on.push({pattern,func}) )
}

$Base.once = function(patterns,func){
  patterns.split(",").map(e=>e.trim()).map(pattern=> $Base._on.push({pattern,func,once:true}) )
}

$Base._ondel = []
$Base.ondel = function(patterns,func){
  patterns.split(",").map(e=>e.trim()).map(pattern=> $Base._ondel.push({pattern,func}) )
}


// Guvenli URL: goreli (/ , ./ , # , ? , ad) veya http(s).
$Base.isSafeUrl = function(value){
  if(value==null) return true
  let url = String(value).trim()
  if(url=="") return true
  if(!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url)) return true
  return /^https?:/i.test(url)
}

// Beyaz liste: yalnizca metin/gezinme icin guvenli oznitelikler.
$Base.SAFE_HTML_ATTRS = ["href","src","alt","title","class","id","name","role","type","value","placeholder","for","disabled","checked","readonly","required","min","max","step","target","rel","colspan","rowspan","width","height","tabindex","lang","dir","hidden","datetime","cite","start","reversed","download","hreflang","media","sizes","loading","decoding","referrerpolicy","autocomplete","inputmode","minlength","maxlength","pattern","multiple","selected","accept"]

// Icerik akisi icin HTML temizligi.
// trustedTemplate: yalnizca kendi rendex sablon ciktimiz icin; olay oznitelikleri korunur.
$Base.sanitizeHTML = function(html, options){
  options = options || {}
  let trusted = options.trustedTemplate === true
  let tpl = document.createElement("template")
  tpl.innerHTML = String(html == null ? "" : html)
  tpl.content.querySelectorAll("script,object,embed,link,meta,base").forEach(e=>e.remove())
  tpl.content.querySelectorAll("*").forEach(el=>{
    for(let attr of Array.from(el.attributes)){
      let name = attr.name.toLowerCase()
      let value = String(attr.value || "")
      if(name.startsWith("on")){
        if(!trusted) el.removeAttribute(attr.name)
        continue
      }
      if(name=="style"){
        if(!trusted) el.removeAttribute(attr.name)
        continue
      }
      if(name=="href"||name=="src"||name=="xlink:href"||name=="action"||name=="formaction"||name=="poster"){
        if(!$Base.isSafeUrl(value)) el.removeAttribute(attr.name)
        continue
      }
      if(trusted) continue
      let allowed = $Base.SAFE_HTML_ATTRS.indexOf(name) >= 0 || name.startsWith("aria-") || name.startsWith("data-")
      if(!allowed) el.removeAttribute(attr.name)
    }
    if(!trusted && el.getAttribute("target")=="_blank" && !el.getAttribute("rel")){
      el.setAttribute("rel","noopener noreferrer")
    }
  })
  return tpl.innerHTML
}

$Base.tidySet = function(e){
  var el = e.el, key = e.attr, val = e.val
  if(key=="on-call"){
    (new Function("value", e.call )).call(e.el,$Base.get(val))
  }else if(key=="html"){
    // set-html metin dugumu icin kullanilir; kullanici verisi asla innerHTML'e girmez.
    el.textContent = $Base.get( el.attr("set-"+key) )
  }else{
    el.setAttribute(key,$Base.get( el.attr("set-"+key) ))
  }
}

$Base.tidyUse = function(e){
  var el = e.el, key = e.attr, val = e.val
  if(key=="use-rendex"){
    // Not: ciktinin tamami kendi rendex sablonlarimizdan gelir (guvenilir kaynak).
    // Sablonlar kullanici verisini kacissiz basmamali; burada script ve tehlikeli URL'ler temizlenir.
    let tpl = document.createElement("template")
    tpl.innerHTML = $Base.sanitizeHTML($Rendex[e.call]($Base.get(e.val)), {trustedTemplate:true})
    e.el.replaceChildren(tpl.content.cloneNode(true))
    if(e.order){
      Orderify(e.el,e.order)
    }
  }
}


$Base.match = function (code, pattern = "groups._.$crew._") {
  if (!code || !pattern) return null;

  // "/" -> "." normalize
  code = code.replace(/\//g, ".");
  pattern = pattern.replace(/\//g, ".");

  const paramNames = [];

  let regexStr = pattern
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&") // tum regex metakarakterlerini kacir (* haric)
    .replace(/\*/g, "(.*)")               // * -> greedy capture
    .replace(/:([a-zA-Z0-9_]+)/g, (_, name) => {
      paramNames.push(name);
      return "([^\\.]+?)";                // named param
    })
    .replace(/_/g, () => {
      paramNames.push(paramNames.length); // numeric index
      return "([^\\.]+?)";                // single segment
    });

  const regex = new RegExp("^" + regexStr + "$");
  const match = code.match(regex);

  if (!match) return null;

  const result = {};

  match.slice(1).forEach((val, i) => {
    const key = paramNames[i] ?? i;
    result[key] = isNaN(val) ? val : Number(val);
  });

  return result;
};


$Base.set = function(data,value,skip=false){

  let is_temp = data[0]=="#" || data[0]=="="
  let keys = data.split(".").filter(e=>e.trim()!="");
  // Prototype kirletmeyi engelle
  for(let i=0; i<keys.length; i++){ if(keys[i]==="__proto__" || keys[i]==="constructor" || keys[i]==="prototype") return }
  data = keys.join(".")

  let oldValue = $Base.get(data)

  let is_new = true

  if(!skip){
    let _v = $Data
    for(let i =0 ; i<keys.length-1; i++){
      if(!is_temp){
        _v = _v[keys[i]]
      }else{
        _v = _v[keys[i]] = _v[keys[i]] || {}
      }
    }
    if(_v[keys[keys.length-1]]!=null) is_new=false
    _v[keys[keys.length-1]] = value
  }

  for(let i = $Base._on.length-1; i>=0; i-- ){
    let pattern=$Base._on[i].pattern,func=$Base._on[i].func,once=$Base._on[i].once
    let params = $Base.match(data,pattern)
    if(params){
      func(data,params,oldValue,value)
      if(once){
        $Base._on.splice(i, 1);
      }
    }
  }
  /*
  for(let {pattern,func} of $Base._on){
    let params = $Base.match(data,pattern)
    if(params){
      func(data,params,oldValue,value)
    }
  }
  */

  $Base.starts("$$",data).map(e=>{
    e.el.setAttribute(e.attr,e.attr)
  })


  $Base.starts("$",data).map(e=>{
    if(value==null){
      if(e.attr=="del"){
        e.el.remove()
      }
    }
    if(e.attr=="on"){
      (new Function("", e.el.getAttribute("$call") )).call(e.el)
    }else if(e.attr=="on0"){
      (new Function("", e.el.getAttribute("$call0") )).call(e.el)
    }else if(e.attr=="on1"){
      (new Function("", e.el.getAttribute("$call1") )).call(e.el)
    }else if(e.attr=="on2"){
      (new Function("", e.el.getAttribute("$call2") )).call(e.el)
    }else if(e.attr=="on3"){
      (new Function("", e.el.getAttribute("$call3") )).call(e.el)
    }else if(e.attr=="add"){
      let rendex = e.el.getAttribute("$rendex")
      let parameter = e.el.getAttribute("$parameter") || e.val
      if(!e.val.endsWith(".")){
        e.el.innerHTML = $Rendex[rendex].bind(e.el)($Base.get(e.val),parameter)
      }
    }else if(e.attr=="set"){
      let rendex = e.el.getAttribute("$rendex")
      let parameter = e.el.getAttribute("$parameter") || e.val
      e.el.innerHTML = $Rendex[rendex].bind(e.el)($Base.get(e.val),parameter)
    }else if(e.attr=="html"){
      // $html yalnizca metin icerigi icin: kullanici verisi innerHTML'e girmez.
      let deger = $Base.get(e.val)
      e.el.textContent = deger == null ? "" : deger
    }else if(e.attr=="visible"){
      e.el.attr("visible", $Base.get(e.val) ? 'true' : 'false')
    }else if(e.attr=="unvisible"){
      e.el.attr("unvisible", $Base.get(e.val) ? 'false' : 'true')
    }else if(e.attr=="rendex" || e.attr=="id" || e.attr=="parameter" || e.attr=="add" || e.attr=="del" || e.attr=="set"){

    }else{
      // Deger yoksa ozniteligi yazma: img[src] gibi yerlerde yedek deger korunsun
      let deger = $Base.get(e.val)
      if(deger == null) return
      e.el.setAttribute(e.attr,deger)
    }    
  })

  if(is_new){
    let dotadd = data.split(".")
    dotadd.pop()
    dotadd = dotadd.join(".") + "."
    $Base.find("$","add",dotadd).map(e=>{
      let rendex = e.el.getAttribute("$rendex")
      let parameter1 = e.el.getAttribute("$add")
      e.el.append( documenter.render( $Rendex[rendex].bind(e.el)( value, parameter1 )) )
    })
    $Base.find("$","prepend",dotadd).map(e=>{
      let rendex = e.el.getAttribute("$rendex")
      let parameter1 = e.el.getAttribute("$prepend")
      e.el.prepend( documenter.render( $Rendex[rendex].bind(e.el)( value, parameter1 )) )
    })
  }

  
  $Base.starts("set-",data).map(e=>{
    $Base.tidySet(e)
  })

  $Base.like("use-",data).map(e=>{
    $Base.tidyUse(e)
  })


}


$Base.remove = function(data,skip=false){
  let keys = data.split(".").filter(e=>e.trim()!="");
  // Prototype kirletmeyi engelle
  for(let i=0; i<keys.length; i++){ if(keys[i]==="__proto__" || keys[i]==="constructor" || keys[i]==="prototype") return }
  data = keys.join(".")

  let oldValue = $Base.get(data)

  if(!skip){
    let _v = $Data
    for(let i =0 ; i<keys.length-1; i++){
      if(_v==null) break
      _v = _v[keys[i]]
    }
    if(_v!=null)
      delete _v[keys[keys.length-1]] 
  }

  
  for(let {pattern,func} of $Base._ondel){
    let params = $Base.match(data,pattern)
    if(params){
      func(data,params,oldValue)
    }
  }

  $Base.starts("$$",data).map(e=>{
    e.el.removeAttribute(e.attr)
  })
  
  $Base.like("use-",data).map(e=>{
    $Base.tidyUse(e)
  })

  $$("[\\$del='"+data+"']").map(e=>e.remove())
  $$("[\\$del0='"+data+"']").map(e=>e.remove())
  $$("[\\$on='"+data+"']").map(el=>{
    (new Function("", el.getAttribute("$call") )).call(el)
  })


}









documenter.then = function(selector, process){
  if(documenter.then.observer==null){
    documenter.then.triggers = []
    
    documenter.then.check = function(nodes) {
      for (const node of nodes) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          for (const trigger of documenter.then.triggers) {
            let selector = trigger.selector;
            if (node.matches(selector)) trigger.process.apply(node, [node]);
            if (node.querySelectorAll(selector).length > 0) {
              for (const el of node.querySelectorAll(selector)) {
                trigger.process.apply(el, [el]);
              }
            }
          }
        }
      }
    }

    documenter.then.observer = new MutationObserver((mutations) => {
      mutations = mutations.sort((a, b) => {
        return b.type.localeCompare(a.type)
      })
      for (const m of mutations) {
        if (m.type == "childList") {
          documenter.then.check(m.removedNodes);
        }
      }
    });

    documenter.then.observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });

    if(document.readyState=="interactive"){
      documenter.then.check("add",[document.documentElement]);
    }else{
      document.addEventListener("DOMContentLoaded",function(){ documenter.then.check("add",[document.documentElement]); })
    }

  }
  documenter.then.triggers.push({
    selector,
    process
  });
}


documenter.when("*",function(){
  if(this.$$) return
  this.$$ = true
  for (let attr of this.attributes) {
    if (attr.name.startsWith("$$")) {
      let item = {el:this,attr:attr.name.substring(2),val:attr.value}
      $Base.$$.push(item)
      if($Base.get(item.val,null)!=null) item.el.setAttribute(item.attr,item.attr)
    }else if(attr.name.startsWith("$")){
      if(attr.name=="$call" || attr.name=="$rendex") continue;
      let item = {el:this,attr:attr.name.substring(1),val:attr.value}
      $Base.$.push(item)
    }else if(attr.name.startsWith("use-rendex")){
      let splitted = attr.value.split("->")
      let item = {el:this,attr:"use-rendex",val:splitted[0].trim() , call: splitted[1].trim(), order: splitted.length>2 ? splitted[2].trim() : null }
      $Base["use-"].push(item)
      $Base.tidyUse(item)
    }else if(attr.name.startsWith("on-call")){
      let splitted = attr.value.split("->")
      let item = {el:this,attr:"on-call",val:splitted[0].trim() , call: splitted[1].trim() }
      $Base["set-"].push(item)
    }else if(attr.name.startsWith("set-")){
      //if(attr.name=="set-call" || attr.name=="set-rendex") continue;
      let item = {el:this,attr:attr.name.substring(4),val:attr.value}
      $Base["set-"].push(item)
      $Base.tidySet(item)
    }else if( mat = attr.name.match(/\(on([^\)]*)\)/) ){
      let splitted = attr.value.split("->")
      let item = {el:this,attr:"on-call",val:splitted[0].trim() , call: splitted[1].trim() }
      $Base["set-"].push(item)
      $Base.tidySet(item)
    }
  }
})

// Bagli olmayan ogeleri periyodik olarak temizle (dusuk maliyet: 2 sn, bos listede erken cikis)
setInterval(e=>{
  if($Base.$.length==0) return
  for(let i=$Base.$.length-1; i>-1; i--){
    if($Base.$[i].el.isConnected==false){
      $Base.$.splice(i,1)
    }
  }
},2000)





const Orderify = function(parent,attribute){
  sorted = $$("["+attribute+"]",parent).sort((a,b)=>{
    if(a.getAttribute(attribute)<b.getAttribute(attribute)){
      return 1
    }
    return -1
  })
  sorted.map((e,i)=>{ e.style.setProperty("--order",i); })
}