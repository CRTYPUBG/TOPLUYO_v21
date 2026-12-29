
;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/$Data.js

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

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/App.js
const App = {}
const Route = {
  get group_id (){
    return this._group_id
  },
  set group_id(val){
    if(Route.direct.readyState==1) Route.direct.send(val+","+"0")
    if(Route.onlineWS.readyState==1) Route.onlineWS.send(val+","+"0")
    return this._group_id = val
  },
  group_nick : "",
  order : [],
  lastSyncTime : performance.now()-1000,
  firstParameters : {path:null,group:null,action:null},
}

Object.defineProperty(window,"$GROUP",{
  get:()=>{
    return "groups." + Route.group_id
  }
})


Object.defineProperty(window,"$Group",{
  get:()=>{
    return $Base.get($GROUP,{})
  }
})

const Cookie = {
  'get': function (name) {
    let match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : null;
  },
  'set': function(name, value, second) {
    second = second || 60 * 60 * 24 * 365; // varsayılan 1 yıl
    document.cookie = name + "=" + value + "; Path=/; Max-Age=" + second;
  },
  'del': function(name) {
    document.cookie = name +'=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
  }
}


Route.handleAuthError = function(source){
  try{
    const wasLogged = !!($Base.get("user") || $Base.get("#logined") || document.body.classList.contains("logged-in"))
    if(!wasLogged || Route._authHandling) return
    Route._authHandling = true
    console.warn("Auth/session lost:", source || "")
    $Base.set("user", null)
    $Base.set("#logined", false)
    document.body.classList.remove("logged-in")
    document.body.classList.add("logged-out")
    if(typeof Components!=="undefined" && Components.Landing && Components.Landing.ShowAuth){
      Components.Landing.ShowAuth('login')
    }
    setTimeout(()=>{ Route._authHandling=false }, 1500)
  }catch(e){ console.warn(e); Route._authHandling=false }
}

Route.sync = function(){
  let order = [];
  let item;
  while(item = Route.order.shift()){
    order.push(item)
  }
  order = order.filter(e=>e!=null)
  let body = order.map(e=>({api:e[0].api,data:e[0].data}))
  //console.log("SYNC:",Route.order)
  fetch(API_END_POINT+"!apis", {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': Cookie.get("csrf_token") || ''
      //'Authorization': 'Bearer ' + Cookie.get("auth_session")
    },
    body: JSON.stringify( body ),
  })
  .then(res => {
    if(res.status === 401){ Route.handleAuthError('http-401'); }
    return res.json()
  })
  .then(e=>{
    //console.log("RESPONSE:",e)
    let store = []
    for(let index in Object.values(e.data) ){
      let d = e.data[index]
      try{
        if(order.length==0){
          console.error("Route Order Length is ZERO")
        }else{
          const reqApi = (order[0] && order[0][0] && order[0][0].api) || ''
          const msg = (d && (d.message || d.error || '') + '').toLowerCase()
          if(d && d.status === 'error' && (msg.includes('not logined') || msg.includes('not logged') || msg.includes('unauthorized') || msg.includes('session expired') || msg.includes('csrf token invalid'))){
            // Sadece oturum gerektiren tipik akışlarda merkezi auth handling tetikle
            if(reqApi==='/!api/user/info' || reqApi==='/!api/user/logout' || reqApi==='/!api/notification/list' || reqApi==='/!api/message/list/user'){
              Route.handleAuthError(reqApi + ':' + msg)
            }
          }
          if( order[0][0].callify!=null){
            order[0][0].callify(d.data)
          }
          if( order[0][0].idfy!=null){
            let key = order[0][0].idfy
            let id  = "id"
            if(order[0][0].idfy.split("::").length>1){
              key = order[0][0].idfy.split("::")[0]
              id  = order[0][0].idfy.split("::")[1]
            }
            $Base.set(key,idfy(d.data,id))
          }
          if( order[0][0].setify!=null){
            $Base.set(order[0][0].setify,d.data)
          }
          if( order[0][0].definify!=null){
            $Base.define(order[0][0].definify)
            $Base.set(order[0][0].definify,d.data)
          }
          if( order[0][0].adify!=null){
            let list = idfy(d.data)
            $Base.define(order[0][0].adify)
            Object.keys(list).map(i=>{
              $Base.set(order[0][0].adify+"."+i,list[i])
            })
          }
          if( order[0][0].alert!=null ){
            documenter.alert.status(d)
          }
        }
      }catch(e){
        console.warn(e)
      }
      
      store.push(d)
      if( order[0][1]!=null ){
        if( order[0][2]=="array" ){
          order[0][1](store)
        }else{
          order[0][1](store[0])
        }
        store = []
      }
      order.shift()
    }
  })
  .catch(console.error);
}



setInterval(() => {
  const rateLimitSecond = 1000
  if (Route.order.length === 0) return;
  if (Route.lastSyncTime === 0 || (performance.now() - Route.lastSyncTime) > rateLimitSecond) {
    Route.lastSyncTime = performance.now()
    Route.sync();
  }
}, 200);



Route.api = function(body){
  if(body instanceof Array){
    for(let i=0; i<body.length-1;i++){
      Route.order.push([body[i],null,"array"])
    }
    return new Promise(res=>{
      Route.order.push([body[body.length-1],res,"array"])
    })
  }else{
    return new Promise(res=>{
      Route.order.push([body,res,"single"])
    })
  }
}


Route.api.online =function(){
  return {
    "api": "/!api/group/online",
    "data":{"group_nick":Route.group_nick},
    "callify":(res)=>{ 
      var onlines = idfy(res.split(",").map(e=>({id:parseInt(e)})))
      $Base.set("groups."+Route.group_id+".$online",onlines )
      $Base.set("$online",onlines)
      var room = res.split(",").map(e=>{
        let channelID = parseInt( e.split("-")[1] )
        let userID    = parseInt( e.split("-")[0] )
        let user      = {id:userID}
        if($Group.$member[userID]){
          user = {
            id    : userID,
            name  : $Group.$member[userID].name,
            nick  : $Group.$member[userID].nick,
            image : $Group.$member[userID].image,
            channel_id : channelID
          }
        }
        return user
      })
      $Base.set("$room",groupify(room,"channel_id","id"))
    }
  };
}

setInterval(()=>{
  if(Route.group_id){
    Route.api( Route.api.online() )
  }
},10000)


Route.parameters = function(url=location){
  if(typeof(url)=="string") url = new URL(url)
  let path     = url.pathname
  let splitted = path.split("/")
  splitted.shift()
  if(splitted[0].startsWith("-")){
    let language = splitted[0]
    let group    = decodeURIComponent(splitted.length>1 ? splitted[1] : "")
    let action   = decodeURIComponent(splitted.length>2 ? splitted[2] : "")
    let value    = decodeURIComponent(splitted.length>3 ? splitted[3] : "")
    return {language,path,group,action,value}
  }else{
    let language = Lang.lang
    let group    = decodeURIComponent(splitted[0])
    let action   = decodeURIComponent(splitted.length>1 ? splitted[1] : "")
    let value    = decodeURIComponent(splitted.length>2 ? splitted[2] : "")
    return {language,path,group,action,value}
  }
}

$Base.define("groups")
$Base.define("#header")
$Base.define("$post")
$Base.define("$messages")


Route.groupByNick = function(nick){
  let _group = [
    ...Object.values($Base.get("groups",{})).filter(e=>e.nick==nick),
    ...Object.values($Base.get("mygroups",{})).filter(e=>e.nick==nick)
  ]
  if(_group.length>0){
    return _group[0]
  }
  return null
}

Route.userByNick = function(nick){
  _user = [
    ...Object.values($Base.get("$member",{})).filter(e=>e.nick==nick),
    ...Object.values($Base.get("friends",{})).filter(e=>e.nick==nick)
  ]
  if(_user.length>0){
    return _user[0]
  }
  return null
}


Route.userByID = function(id){
  _user = [
    ...Object.values($Base.get("$member",{})).filter(e=>e.id==id),
    ...Object.values($Base.get("friends",{})).filter(e=>e.id==id),
    ...$Base.list("groups._.$member").map(e=>Object.values(e[1])).flat().filter(e=>e.id==id)
  ]
  if(_user.length>0){
    return _user[0]
  }
  return null
}



Route.route = function(url=location){
  let {path,group,action,value} = Route.parameters(url)
  


  const isHomePath = path=="/" || path=="" || path=="/app" || path=="/channels/@me" || path=="/channels/me" || path=="/kanallar/@ben" || path=="/kanallar/@me";
  if(isHomePath){
    Route.api([
      {"api": "/!api/group/popular"}
    ]).then(response=>{
      Route.view()
    })

    //@ TO DOWN
    $Base.set("#header.image","/_logo.svg")
    $Base.set("#header.name","Engelsiz Meydan")
    Route.onlineWS.send("0,0")
  }else{
    if(group=="mesajlar" || group=="dm" || group=="ara"){
      Route.view()
      return
    }
    if(group.startsWith("@")){
      Route.api({"api":"/!api/user/info",data:{nick:group.substring(1)},setify:"#user"}).then(e=>{
        Route.view()
      })
      let _user = Route.userByNick(group.substring(1))
      if(_user){
        $Base.set("#user",_user)
      }
      Route.onlineWS.send("0,0")
    }else if(group.startsWith("~")){
      if(group=="~market"){
        if(action==""){
          Route.api({"api":"/!api/market/list",data:{limit:100,verified:1},"setify":"$market"}).then(e=>{ Route.view() })
        }else if(action=="app"){
          let app_id = parseInt(value)
          Route.api({"api":"/!api/market/get",data:{app_id:app_id},"definify":"$market."+app_id}).then(e=>{ Route.view() })
        }else if(action=="publisher"){
          let publisher_id = parseInt(value)
          Route.api([
            {"api":"/!api/market/list",data:{publisher_id:publisher_id,limit:100},"setify":"$market"},
            {"api":"/!api/market/publisher/get",data:{publisher_id:publisher_id},"setify":"#publisher"}
          ]).then(e=>{ Route.view() })
        }else if(action=="type"){
          let type = value
          Route.api({"api":"/!api/market/list",data:{limit:100,app_type_ids:type},"setify":"$market"}).then(e=>{ Route.view() })
        }
      }
      Route.onlineWS.send("0,0")
    }else if(group){
      if(  Route.group_nick!=group ){
        Route.group_nick  = group
        Route.api([
          {"api": "/!api/group/get","data":{"nick":Route.group_nick},callify:(res)=>{ if(!res || !res.id) return; Route.group_id = res.id; $Base.set("groups."+Route.group_id,res) }},
          {"api": "/!api/channel/list","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".$channel",idfy(res))}},
          {"api": "/!api/member/list","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".$member",idfy(res))}},
          {"api": "/!api/role/list","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".$role",idfy(res))}},
          {"api": "/!api/crew/list","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".$crew",idfy(res))}},
          {"api": "/!api/team/list","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".$team",idfy(res))}},
          {"api": "/!api/permission/power","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".>permission",res)}},
          {"api": "/!api/member/info","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".>member_info",res)}},
          //{"api": "/!api/badge/list","data":{"group_nick":Route.group_nick},callify:(res)=>{ $Base.set("groups."+Route.group_id+".$badge",idfy(res))}},
          {"api": "/!api/badge/list","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res) return; $Base.set("=badge."+Route.group_id,idfy(res))}},
          Route.api.online(),
          {"api": "/!api/group/joinlist","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".$joinlist",idfy(res))}},
          {"api": "/!api/user/info","setify":'user'},
          {"api": "/!api/group/founder","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".>founder",res)}},
        ]).then(response=>{
          console.log("=ready")
          if(response[0] && response[0].data && response[0].data.id) $Base.set("groups."+response[0].data.id+".=ready",response[0].data.id)
          Cookie.set("lang",$Base.get("user.lang"))
          if(!action){
            const gid = Route.group_id || (response[0] && response[0].data && response[0].data.id)
            const channels = gid ? Object.values($Base.get("groups."+gid+".$channel",{})) : []
            const def = channels.filter(c=>c && c.nick).sort((a,b)=> (Number(a.sort)||0)-(Number(b.sort)||0) || (a.id||0)-(b.id||0)).find(c=>c.type==1 || c.type==0) || channels.filter(c=>c && c.nick)[0]
            if(def && def.nick){ Route.go('/'+Route.group_nick+'/'+def.nick); return; }
          }
          Route.view()
        })
      }
      if(action){
        $Base.remove("#show")
        Route.api({"api": "/!api/channel/show","data":{"group_nick": group,"channel_nick":action}}).then(e=>{
          if(e.status=="error"){
            documenter.alert.status(e)
          }else{
            $Base.set("$post."+e.data.channel.id,idfy(e.data.posts))
            $Base.set("#show",e.data)
            Route.view()
          }
        })
      }else{
        $Base.remove("#show")
        const _gid = Route.group_id
        const _channels = _gid ? Object.values($Base.get("groups."+_gid+".$channel",{})) : []
        const _def = _channels.filter(c=>c && c.nick).sort((a,b)=> (Number(a.sort)||0)-(Number(b.sort)||0) || (a.id||0)-(b.id||0)).find(c=>c.type==1 || c.type==0) || _channels.filter(c=>c && c.nick)[0]
        if(_def && _def.nick){ Route.go('/'+group+'/'+_def.nick); return; }
      }
    }
  }
  Route.view()
}


Route.view = function(hardReset=false){
  const start = performance.now();
  let {path,group,action,value} = Route.parameters(location)
  const isHomePath = path=="/" || path=="" || path=="/app" || path=="/channels/@me" || path=="/channels/me" || path=="/kanallar/@ben" || path=="/kanallar/@me";


  if ( isHomePath && location.hash != "") {
    let rawHash = location.hash.substring(1);
    
    try {
      let parsed = JSON.parse(decodeURIComponent(rawHash));
      
      if(parsed.access){
        
        const formData = new URLSearchParams();
        formData.append('access', parsed.access);
        fetch(ACCESS_END_POINT, {method: 'POST',headers: {'Content-Type': 'application/x-www-form-urlencoded'},body: formData,credentials: 'include'})
          .then(response => response.json())
          .then(data => {
            console.log("Success:", data);
            history.replaceState(null, '', '/app');
            location.reload();
          });
        
      }else{
        console.log("#ACTION",parsed)
      }
      
      return;
    } catch (e) {
      var pass = rawHash;
      let channel_id = -App.Channel.Hash(pass);
      App.Channel.Show({ channel: { id: channel_id, type: 2 } });
      return;
    }

    return;
  }


  if(isHomePath){//@ main
    if($Base.get("populars")){  
      $(".content").innerHTML = $Rendex["Explore.Index"]($Base.get("populars"))
      $(".left-menu").innerHTML = ""
      $(".right-menu").innerHTML = ""
    }
    document.body.classList.remove("open-left-menu","open-right-menu")
    document.body.attr("page","main")
    Route.header()
  }else if(group=="mesajlar" || group=="dm"){ //@ DM
    App.Message.Show()
    if(action){
      const nick = action.startsWith("@") ? action.substring(1) : action
      const openById = (id)=>{
        if(!id) return
        setTimeout(()=>App.Message.Open(id), 120)
      }
      let _u = Route.userByNick(nick)
      if(_u && _u.id){ openById(_u.id) }
      else {
        Route.api({"api":"/!api/user/info",data:{nick:nick}}).then(e=>{
          if(e && e.status=="success" && e.data && e.data.id) openById(e.data.id)
        })
      }
    }
    return
  }else if(group=="ara"){ //@ SEARCH
    Route.group_nick = null
    $Base.remove("#show")
    $Base.set("#header.image","/_logo.svg")
    $Base.set("#header.name","Ara")
    Route.onlineWS.send("0,0")
    if(App.Search && App.Search.Show) { App.Search.Show() }
    return
  }else if(group.startsWith("@")){  //@ @user
    $(".content").innerHTML = $Rendex['User.Home']( $Base.get('#user') )
    if(Route.firstParameters.group==null){ 
      $(".left-menu").innerHTML = ""
      $(".right-menu").innerHTML = $Rendex['UserRightMenu']()
    }

    document.body.attr("page","user")
    Route.header()
  }else if(group.startsWith("~")){ //@ static page
    if(group=="~library"){
      $('.content').innerHTML = $Rendex['Apps']()
      document.body.attr("page","static")
    }

    if(group=="~market"){ //@ market
      Fit( $(".left-menu"), $Rendex['LeftMenu_Market']() )
      if( (action=="") || (action == "type")){
        $(".content").innerHTML = $Rendex['Market']()
      }else if(action == "app"){
        $(".content").innerHTML = $Rendex['Market_App']( $Base.get("$market."+value) )
      }else if(action=="publisher"){
        $(".content").innerHTML = $Rendex['Market_Publisher']()
      }
      document.body.attr("page","static")
    }
  }else if(group){ //@ group

    let Group = Route.groupByNick(group)
    
    
    if(Group && (Group.id!=$Base.get("group.id"))){
      $Base.set("group",Group)
      Route.group_id = Group.id
    }
    
    if(Group){
      if(action==""){
        $(".content").innerHTML = $Rendex['Group.Home']( Group )
        if($(`.left-menu  [group="${Route.group_id}"]`)==null || hardReset){
          $(".left-menu").innerHTML  = $Rendex['GroupLeftMenu']( Group )
        }
        if($(`.right-menu [group="${Route.group_id}"]`)==null || hardReset){
          $(".right-menu").innerHTML = $Rendex['GroupRightMenu']( Group )
        }  
      }
      App.Header.update()
      Route.header(Group)
      document.body.attr("page","group")
    }else{
      $(".content").innerHTML = $Rendex['Group.Home']( {} )
      $(".left-menu").innerHTML  = $Rendex['GroupLeftMenu']( {} )
      $(".right-menu").innerHTML = $Rendex['GroupRightMenu']( {} )
    }

    if( action && $Base.get('#show')){ //@ channel
      App.Channel.Show($Base.get('#show'))
    }

    document.body.attr("page","group")
    Route.header()
  }
  //console.log(`Render Performance: ${(performance.now() - start).toFixed(3)} ms`);
}


Route.header = function(group){
  if(group==null){
    $Base.set("#header",{
      image:"/_logo.svg",
      name:"Engelsiz Meydan"
    })
  }else{
    $Base.set("#header",{
      image:group.image,
      name:group.name
    })
  }
}


function Fit(element, html, callback) {
  
  let toggle = Object.fromEntries($$("[save-class]",element).map(e=>([e.getAttribute("save-class"),e.className])))
  let scrollTop = element.firstElementChild?.scrollTop
  element.innerHTML = html
  element.firstElementChild.scrollTop=scrollTop
  for(let i in toggle){
    let el = $("[save-class='"+i+"']",element)
    if(el) el.className=toggle[i]
  }
  
}



documenter.on("ready",function(e){
  Route.firstParameters = Route.parameters()

  Route.api([
    {"api": "/!api/user/info","setify":"user"},
    {"api": "/!api/group/list","idfy":"mygroups"},
    {"api": "/!api/group/popular","idfy":"populars"},
    {"api": "/!api/user/friends","idfy":"friends"},
    {"api": "/!api/user/blocked/users","idfy":"blocked"},
    {"api": "/!api/favorite/list","idfy":"$favorite"},
    {"api": "/!api/market/myapps","idfy":"$myapps"},
    {"api": "/!api/market/library/list","idfy":"$app_library"},
    {"api": "/!api/user/groups", "idfy":"$mygroups"},
    {"api": "/!api/message/list/user", "idfy":"$messages::message_code"},
    {"api": "/!api/notification/list", "idfy":"$notification::id"},
    {"api": "/!api/user/waiting/list", "idfy":"$waiting_list::id"},
    {"api": "/!api/user/notification/info", "setify":"user/notification/info"},
  ]).then(e=>{
    Route.view()
  })
  if(!["","/"].includes(Route.parameters().path)){ 
    Route.route()
  }else{
    $Base.set("#header",{
      image:"/_logo.svg",
      name:"Engelsiz Meydan"
    })
  }
})

//@ ROUTE SET @//

//+ using after: member/role/set
$Base.on("groups/:group_id/$member/:member_id", function(source,parameters,oldValue,newValue){
  let group_id = parameters.group_id, member_id = parameters.member_id
  let $member = newValue
  let $role = $Base.get("groups."+group_id+".$role",{})
  if($member.role_ids!=null){
    $member.role_ids.split(",").map(role_id=>{
      if($role[parseInt(role_id)]){
        $Base.set("groups."+group_id+".$role."+role_id +".$member."+ $member.id,$member)
      }
    })
  }
})

$Base.on("groups/:group_id/:table/:table_id", function(source,parameters,oldValue,newValue){
  let group_id = parameters.group_id,table = parameters.table, table_id = parseInt(parameters.table_id)
  if(table=="$crew"||table=="$role"){
    if(!$Data["groups"][group_id][table][table_id]["$member"]) $Data["groups"][group_id][table][table_id]["$member"] = {}
  }
})

$Base.on("groups/:group_id/$role", function(source,parameters,oldValue,newValue){
  let group_id = parameters.group_id
  let list = $Base.get("groups."+group_id+".$role",{})
  for(let id in list){
    let r = list[id]
    r["$member"] = Object.fromEntries( Object.values($Base.get("groups."+group_id+".$member",{})).filter(e=>e.role_ids.split(",").includes(r.id.toString())).map(e=>([e.id,e])) )
  }
})

$Base.on("groups/:group_id/$crew", function(source,parameters,oldValue,newValue){
  let group_id = parameters.group_id
  let list = $Base.get("groups."+group_id+".$crew",{})
  for(let id in list){
    let r = list[id]
    r["$member"] = Object.fromEntries( Object.values($Base.get("groups."+group_id+".$member",{})).filter(e=>e.crew_ids.split(",").includes(r.id.toString())).map(e=>([e.id,e])) )
  }
})

$Base.on("$room/:channel_id/_",function(source,parameters,oldValue,newValue){
  let channel_id = parameters.channel_id
  $Base.set("$room."+channel_id, $Base.get("$room."+channel_id) )
})

//+ using after: user/set/profile
$Base.on("=member/:user_id/:property", function(source,parameters,oldValue,newValue){
  let user_id = parameters.user_id, property = parameters.property
  let value = newValue
  $Base.list("groups._._._.$member."+user_id+"."+property).map(e=>{
    $Base.set(e[0],value)
  })
  $Base.list("groups._.$member."+user_id+"."+property).map(e=>{
    $Base.set(e[0],value)
  })
})

//+ using user kicked or leave from server
$Base.on("-groups._.$member._",function(source,parameters,oldValue,newValue){
  let group_id = parseInt(parameters[0])
  let user_id  = parseInt(parameters[1])
  $Base.list("groups."+group_id+"._._.$member."+user_id).map(e=>{
    $Base.remove(e[0])
  })
})

$Base.on("user",function(){
  const logged = !!$Base.get("user")
  $Base.set("#logined", logged)
  document.body.classList.toggle("logged-in", logged)
  document.body.classList.toggle("logged-out", !logged)
  // Uygulama yolu: giris yapinca /app
  try {
    const p = location.pathname;
    const isAppHome = p === '/' || p === '/app' || p === '/channels/@me' || p === '/channels/me' || p === '/kanallar/@ben' || p === '/kanallar/@me';
    if (logged) {
      const next = localStorage.getItem('post_next') || sessionStorage.getItem('post_next')
      if(next){ localStorage.removeItem('post_next'); sessionStorage.removeItem('post_next'); if(location.pathname + location.hash !== next) { location.href = next; return; } }
      if (isAppHome || p === '/') history.replaceState({}, '', '/app');
    } else {
      if (p.startsWith('/channels/') || p.startsWith('/kanallar/')) history.replaceState({}, '', '/');
      if (p === '/app') {
        const next = localStorage.getItem('post_next') || sessionStorage.getItem('post_next')
        if(!next){
          history.replaceState({}, '', '/app');
          if (window.Components && Components.Landing && Components.Landing.ShowAuth) Components.Landing.ShowAuth('login');
        }
      }
    }
  } catch(e) {}
  if(!logged) $Base.set("mygroups",$Base.get("populars"))
  if(logged) $Base.set("user.address", "/@"+$Base.get('user.nick'))
  // profil resmi yoksa varsayilan logoyu kullan (/null istegini onler)
  if(logged && !$Base.get("user.image")) $Base.set("user.image","/_logo.svg")
})

//+ using when join group, role setted, leave and kick
$Base.on("groups._.>permission",function(source,parameters,oldValue,newValue){
  let group_id = parseInt(parameters[0])
  let permission = $Base.get("groups."+group_id+".>permission")
  for(let i in permission){
    document.body.attr("permission-"+i.replace("_","-"),permission[i])
  }
})

$Base.ondel("groups._.$member._",function(source,parameters,oldValue){
  let group_id  = parseInt(parameters[0])
  let member_id = parseInt(parameters[1])
  console.log('ondel("groups._.$member._")',parameters)
  $Base.list("groups."+group_id+"._._.$member."+member_id).map(e=>{
    $Base.remove(e[0])
  })
})


//+ using for ui
$Base.on("user",function(){
  document.body.attr("user", ($Base.get("user") != null) ? "1" : "0" ) 
})
$Base.ondel("user",function(){
  document.body.attr("user","0")
})

//+ using after /group/set/profile
$Base.on("groups._.name",function(source,parameters,oldValue,newValue){
  let group_id = parseInt(parameters[0])
  if(group_id==Route.group_id){
    $Base.set("#header.name", $Base.get("groups."+group_id+".name"))
  }
})
$Base.on("groups._.image",function(source,parameters,oldValue,newValue){
  let group_id = parseInt(parameters[0])
  if(group_id==Route.group_id){
    $Base.set("#header.image", $Base.get("groups."+group_id+".image"))
  }
})
//+ using after /group/set/socials
$Base.on("=groups._.socials",function(source,parameters,oldValue,newValue){
  let group_id = parseInt(parameters[0])
  let socials = $Base.get("=groups."+group_id+".socials")
  for(let social in socials){
    $Base.set("groups."+group_id+"."+social, socials[social])
  }
  App.Header.update()
})


//@ Route.set @//
Route.messages = ""
Route.set = function(message){

  Route.messages += message + "\n"

  let json = message.split(" ");json.shift();json = json.join(" ");
  
  // Signal broadcast
  if(message.startsWith(">signal/broadcast")){
    let channel_id = message.split(' ',2)[1]
    let parameters = message.substring(">signal/broadcast".length+2+channel_id.length)
    let income = JSON.parse(parameters);
    //income.map(e=>e.user.is_friend=$Base.get('friends.'+e.user.id,false)?true:( $Base.get('user.id',0)==e.user.id ? true: false))
    App.Channel.Iframe.contentWindow.postMessage({action:">signal/broadcast",parameters: income},App.Channel.Iframe.src)
    return
  }

  // Signal room
  if(message.startsWith(">signal/room")){
    let channel_id = message.split(' ',2)[1]  
    let parameters = message.substring(">signal/room".length+2+channel_id.length)
    let income = JSON.parse(parameters);
    income.map(e=>e.user.is_friend=$Base.get('friends.'+e.user.id,false)?true:( $Base.get('user.id',0)==e.user.id ? true: false))
    App.Channel.Iframe.contentWindow.postMessage({action:">signal/room",parameters: income},App.Channel.Iframe.src)
    return
  }

  // Signal Hash
  if(message.startsWith(">signal/hash")){
    let parameters = message.substring(">signal/hash".length).trim()
    Route.signalWS.hash = parameters
    App.Channel.Iframe.contentWindow.postMessage({action:">signal/hash",parameters: JSON.parse(parameters)},App.Channel.Iframe.src)
    return
  }

  // direct set >user.nick "Delibas"
  if( message.startsWith(">") ){
    $Base.set(message.substring(1).split(" ")[0],JSON.parse(json))
  }

  // direct set >user.nick "Delibas"
  if( message.startsWith("+") ){
    let key = message.substring(1).split(" ")[0]
    const s = Symbol();
    if($Base.get(key,s)===s){
      console.log("Message Error::", key, "is not defined" )
    }else{
      let len = $Base.get( key , [] ).length
      $Base.set(key+"."+len,JSON.parse(json))
    }
  }

  // define set =user.nick "Delibas"
  if( message.startsWith("=") ){
    $Base.define(message.substring(1).split(" ")[0],JSON.parse(json))
    $Base.set(message.substring(1).split(" ")[0],JSON.parse(json))
  }


  // direct remove -blocked.26
  if( message.startsWith("-") ){
    $Base.remove(message.substring(1).split(" ")[0])
  }

  // direct update ?blocked /!api/user/blocked/users {} idfy
  if( message.startsWith("?") ){
    json = JSON.parse( message.split(" ")[2] || "{}" )
    let api = message.split(" ")[1]
    let type = message.split(" ")[3] || "setify"
    let source = message.split(" ")[0].substring(1)
    let data = {api:api,data:json}
    data[type] = source
    console.log(data)
    Route.api(data)
  }

  //!will change from backend
  // #temp set
  if( message.startsWith("#") ){
    $Base.set(message.split(" ")[0],JSON.parse(json))
  }
  
}


//-------------- Direct Socket ---------------//

Route._wsState = Route._wsState || {}
Route._wsReconnect = function(name, connectFn){
  const s = Route._wsState[name] = Route._wsState[name] || {attempt:0,timer:null,manual:false}
  if(s.timer){ clearTimeout(s.timer); s.timer=null }
  if(s.manual) return
  if(typeof navigator !== 'undefined' && navigator.onLine === false) return
  const attempt = Math.min(s.attempt || 0, 6)
  const delay = Math.min(30000, 1000 * Math.pow(2, attempt)) + Math.floor(Math.random()*400)
  s.attempt = attempt + 1
  s.timer = setTimeout(()=>{ s.timer=null; if(!s.manual) connectFn() }, delay)
}
Route._wsOpened = function(name){
  const s = Route._wsState[name] = Route._wsState[name] || {attempt:0,timer:null,manual:false}
  s.attempt = 0
  if(s.timer){ clearTimeout(s.timer); s.timer=null }
}

Route.connectDirect = function(){
  let token = "NONE";
  const state = Route._wsState.direct = Route._wsState.direct || {attempt:0,timer:null,manual:false}
  state.manual = false

  if(Route.direct){
    try{ Route.direct.onclose=null; Route.direct.onerror=null; Route.direct.close() }catch(e){}
  }

  let ws
  try{
    ws = new WebSocket(DIRECT_SOCKET_END_POINT);
  }catch(e){
    console.error("Direct WS create error:", e)
    Route._wsReconnect('direct', Route.connectDirect)
    return
  }
  Route.direct = ws;

  let send = ws.send.bind(ws)
  let list = []
  ws.send = function(data){
    if(ws.readyState==1){
      send(data)
    }else{
      list.push(data)
    }
  }



  ws.onopen = () => {
    console.log("Connected to /!direct server");
    Route._wsOpened('direct')
    ws.send(token);
    if(Route.group_id){
      ws.send(Route.group_id+","+0)
    }
    if(list.length){
      for(let data of list){
        send(data)
      }
    }
  };

  ws.onmessage = (event) => {
    
    //documenter.info(event.data)

    let messages = event.data
    for(let message of messages.split("\n") ){
      if(message.trim()=="") continue;
      Route.set(message)
    }//@ END MESSAGES
  };

  ws.onclose = (event) => {
    console.log("Disconnected, reconnecting...", event.code, event.reason);
    if(!state.manual) Route._wsReconnect('direct', Route.connectDirect)
  };

  ws.onerror = (err) => {
    console.error("WebSocket error:", err);
    try{ ws.close(); }catch(e){}
  };
}
Route.connectDirect()





Route.connectOnlineWS = function(){
  let token = "NONE";
  const state = Route._wsState.online = Route._wsState.online || {attempt:0,timer:null,manual:false}
  state.manual = false

  if(Route.onlineWS){
    try{ Route.onlineWS.onclose=null; Route.onlineWS.onerror=null; Route.onlineWS.close() }catch(e){}
  }

  let ws
  try{
    ws = new WebSocket(ONLINE_SOCKET_END_POINT);
  }catch(e){
    console.error("Online WS create error:", e)
    Route._wsReconnect('online', Route.connectOnlineWS)
    return
  }
  Route.onlineWS = ws;


  let send = ws.send.bind(ws)
  let list = []
  ws.send = function(data){
    if(ws.readyState==1){
      send(data)
    }else{
      list.push(data)
    }
  }

  ws.onopen = () => {
    console.log("Connected to /!online server");
    Route._wsOpened('online')
    ws.send(token);
    if(Route.group_id){
      ws.send(Route.group_id+","+0)
    }
    if(list.length){
      for(let data of list){
        send(data)
      }
    }
  };

  ws.onmessage = (event) => {
    let messages = event.data
    for(let message of messages.split("\n") ){
      if(message.trim()=="") continue;
      Route.set(message)
    }//@ END MESSAGES
  };

  ws.onclose = (event) => {
    console.log("Disconnected onlineWS, reconnecting...", event.code, event.reason);
    if(!state.manual) Route._wsReconnect('online', Route.connectOnlineWS)
  };

  ws.onerror = (err) => {
    console.error("WebSocket onlineWS error:", err);
    try{ ws.close(); }catch(e){}
  };
}
Route.connectOnlineWS()

// Reconnect WS when browser comes back online / tab becomes visible
if(!Route._wsNetworkBound){
  Route._wsNetworkBound = true
  window.addEventListener('online', ()=>{
    if(!Route.direct || Route.direct.readyState > 1) Route.connectDirect()
    if(!Route.onlineWS || Route.onlineWS.readyState > 1) Route.connectOnlineWS()
  })
  document.addEventListener('visibilitychange', ()=>{
    if(document.visibilityState !== 'visible') return
    if(!Route.direct || Route.direct.readyState > 1) Route.connectDirect()
    if(!Route.onlineWS || Route.onlineWS.readyState > 1) Route.connectOnlineWS()
  })
}



//-------------- Triggers --------------------//
documenter.on("click","[href]",function(e){
  let href= this.href || new URL(this.attr("href"), window.location.origin).href;
  let target = this.target
  if(target=="_self") return
  if(target=="_top") return
  if(href && target!="_blank"){
    e.preventDefault()
    Route.go(href)
  }
})

Route.go = function(href){
  href = new URL( href, window.location.origin).href
  window.history.pushState({}, "", href)
  Route.route(href)
  if(window.innerWidth<600){
    document.body.classList.remove("open-left-menu")
    document.body.classList.remove("open-right-menu")
  }
}

Route.refresh = function(){
  //href = new URL( location.pathname, window.location.origin).href
  //Route.route(href)
  Route.view(true)
}


window.addEventListener('popstate', function() {
  Route.route(location.href)
});


// Varsayilan avatarlar: profil resmi olmayan hesaplarda id'ye gore secilir
Components.DefaultAvatars = [
  "<circle cx='50' cy='50' r='50' fill='#F3B335'/><circle cx='36' cy='42' r='6' fill='#241a04'/><circle cx='64' cy='42' r='6' fill='#241a04'/><path d='M32 60 Q50 78 68 60' stroke='#241a04' stroke-width='6' fill='none' stroke-linecap='round'/>",
  "<circle cx='50' cy='50' r='50' fill='#f0708d'/><circle cx='64' cy='42' r='6' fill='#3a1320'/><path d='M28 42 h14' stroke='#3a1320' stroke-width='6' stroke-linecap='round'/><path d='M36 62 Q50 74 64 62' stroke='#3a1320' stroke-width='6' fill='none' stroke-linecap='round'/>",
  "<circle cx='50' cy='50' r='50' fill='#4fd18b'/><circle cx='36' cy='40' r='6' fill='#0f2b1d'/><circle cx='64' cy='40' r='6' fill='#0f2b1d'/><ellipse cx='50' cy='64' rx='13' ry='10' fill='#0f2b1d'/><ellipse cx='50' cy='61' rx='8' ry='4' fill='#e06a7a'/>",
  "<circle cx='50' cy='50' r='50' fill='#5a9fe0'/><circle cx='36' cy='42' r='6' fill='#0d2035'/><circle cx='64' cy='42' r='6' fill='#0d2035'/><path d='M38 64 h24' stroke='#0d2035' stroke-width='6' stroke-linecap='round'/>",
  "<circle cx='50' cy='50' r='50' fill='#b48ce0'/><circle cx='36' cy='42' r='6' fill='#251333'/><circle cx='64' cy='42' r='6' fill='#251333'/><circle cx='28' cy='56' r='5' fill='#e0708d' opacity='.8'/><circle cx='72' cy='56' r='5' fill='#e0708d' opacity='.8'/><path d='M36 60 Q50 76 64 60' stroke='#251333' stroke-width='6' fill='none' stroke-linecap='round'/>"
].map(inner => "data:image/svg+xml," + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>" + inner + "</svg>").replace(/'/g, "%27"))

Components.DefaultAvatar = function(id, image){
  if(image) return Components.CdnUrl ? Components.CdnUrl(image, {w:160,h:160,q:80}) : image
  let n = 0
  if(typeof id == "number"){ n = id }
  else {
    let s = String(id || "")
    for(let i=0;i<s.length;i++){ n = (n*31 + s.charCodeAt(i)) & 0x7fffffff }
  }
  let index = Math.abs(n) % Components.DefaultAvatars.length
  return Components.DefaultAvatars[index]
}

// Sunucular paneli: populer 3 sunucu + arama
Components.ServersPanel = Components.ServersPanel || {}
Components.ServersPanel.filterTimer = null
Components.ServersPanel.lastError = null
Components.ServersPanel.loading = false

Components.ServersPanel.Open = function(button){
  Components.ServersPanel.AuthUpdate()
  Components.ServersPanel.Filter("")
  Components.Book.show(button, $("#servers-panel"))
  let input = $("[server-search-input]")
  if(input) input.focus()
  Components.ServersPanel.Load(button)
}

Components.ServersPanel.Load = function(button){
  let box = $("[server-search-results]")
  Components.ServersPanel.loading = true
  Components.ServersPanel.lastError = null
  if(box) box.innerHTML = '<div muted padding style="font-size:.85em" role="status">Yükleniyor...</div>'
  Route.api({api: "/!api/group/popular", idfy: "populars"}).then(response => {
    Components.ServersPanel.loading = false
    if(response && response.status == "error"){
      Components.ServersPanel.lastError = response.message || "error"
    }
    let input = $("[server-search-input]")
    Components.ServersPanel.Filter(input ? input.value : "")
    // Icerik boyutu degistikten sonra paneli yeniden konumla (erken olcum tasmasini onler)
    let panel = $("#servers-panel")
    if(button && panel && Components.Book.book === panel){
      Components.Book.show(button, panel)
    }
  })
}

// Yazarken her tus vurusunda istek atma, 300ms bekle
Components.ServersPanel.Search = function(value){
  clearTimeout(Components.ServersPanel.filterTimer)
  Components.ServersPanel.filterTimer = setTimeout(() => Components.ServersPanel.Filter(value), 300)
}

Components.ServersPanel.List = function(query){
  let list = Object.values($Base.get("populars") || {})
  query = String(query || "").toLowerCase().trim()
  if(query){
    list = list.filter(g =>
      String(g.name || "").toLowerCase().includes(query) ||
      String(g.description || "").toLowerCase().includes(query))
  }
  list.sort((a, b) => (b.actives || 0) - (a.actives || 0))
  return list.slice(0, 3)
}

Components.ServersPanel.Filter = function(query){
  let box = $("[server-search-results]")
  if(!box || Components.ServersPanel.loading) return
  if(Components.ServersPanel.lastError){
    box.innerHTML = '<div muted padding style="font-size:.85em" role="status">Sunucular yüklenemedi</div>'
    return
  }
  query = String(query || "").trim()
  let list = Components.ServersPanel.List(query)
  box.innerHTML = list.map(g => {
    let img = g.image || "/_logo.svg"
    return '<a class="context-menu-item" role="menuitem" href="/' + g.nick + '" onclick="Components.Book.hide()">'
      + '<img src="' + img + '" onerror="this.src=\'/_logo.svg\'" style="width:1.6em;height:1.6em;border-radius:.4em;object-fit:cover;flex:none">'
      + '<div flex-y style="min-width:0;line-height:1.2">'
      + '<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (g.name || "") + '</b>'
      + '<span muted style="font-size:.75em">● ' + (g.actives || 0) + ' çevrimiçi · ' + (g.readonly_member_count || 0) + ' üye</span>'
      + '</div></a>'
  }).join("")
  if(list.length == 0){
    // Bos arama ile "sonuc yok" durumunu ayir
    let message = query ? "Sunucu bulunamadı" : "Aramak için yazmaya başla"
    box.innerHTML = '<div muted padding style="font-size:.85em" role="status">' + message + '</div>'
  }
}

// Giris yapmis kullaniciya profil/cikis, yapmamisa giris secenegi
Components.ServersPanel.AuthUpdate = function(){
  let area = $("#servers-auth-area")
  if(!area) return
  if($Base.get("#logined")){
    area.innerHTML =
      '<div class="context-menu-item" role="menuitem" tabindex="0" onclick="Components.Book.hide();App.Menu.ShowOwnProfile($(\'#user-profile\'))"><div documenter-icon="profile"></div>Profil</div>'
      + '<div class="context-menu-item" role="menuitem" tabindex="0" onclick="Components.Book.hide();User.logout()"><div documenter-icon="power"></div>Çıkış Yap</div>'
  } else {
    area.innerHTML = '<div class="context-menu-item" role="menuitem" tabindex="0" onclick="Components.Book.hide();Components.Landing && Components.Landing.ShowAuth ? Components.Landing.ShowAuth() : Components.Auth.Open()"><div documenter-icon="user"></div>Giriş Yap / Kayıt Ol</div>'
  }
}

// ESC: acik olan menu/kitap kapanir
document.addEventListener("keydown", function(e){
  if(e.key == "Escape" && typeof Components.Book != "undefined" && Components.Book.book){
    Components.Book.hide()
  }
})

// Auth penceresi: grup/sunucu baglamindan bagimsiz, sadece giris/kayit.
Components.Auth = Components.Auth || {}
Components.Auth.Open = function(){
  Components.Question({
    title: Lang("login or register"),
    text: $Rendex['Login'](),
    button: false
  })
}

documenter.on("click","[event='group/join']",function(){

  if($Base.get("user")==null){
    if(Components.ServersPanel){ Components.ServersPanel.Open(this) } else { Components.Auth.Open() }
    return
  }

  let group_id = Route.group_id
  console.log("group join")
  Button.loader(this, Route.api({api:"/!api/group/join",data:{group_id: group_id }}).then(e=>{
    if(e.message=="you are joined to group"){

      Route.api([
        {"api":"/!api/group/list"},
        {"api": "/!api/channel/list","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".$channel",idfy(res))}},
        {"api": "/!api/member/list","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".$member",idfy(res))}},
        {"api": "/!api/permission/power","data":{"group_nick":Route.group_nick},callify:(res)=>{ if(!res || !Route.group_id) return; $Base.set("groups."+Route.group_id+".>permission",res)}},
      ]);

      /*
      Route.api([
        {"api":"/!api/group/list"},
        {"api": "/!api/channel/list","data":{"group_id":group_id}},
        {"api": "/!api/member/list","data":{"group_id":group_id}},
        {"api": "/!api/permission/power","data":{"group_id":group_id}},
        Route.api.online(),
      ]).then(response=>{
        $Base.set("groups."+group_id+".$channel",response[1].data || {} )
        $Base.set("groups."+group_id+".$member",idfy(response[2].data || {}))
        $Base.set("groups."+group_id+".>permission",response[3].data || {})
        //$Base.set("groups."+group_id+".$online", (response[4].data || ""))
        //$Base.set("group",$Data.groups[group_id])
      })
      */
    }
    documenter.alert.status(e)
  }))
})

documenter.on("click","[event='group/new']",function(){
  if($Base.get("user")==null){
    Components.Auth.Open()
    return
  }
  Components.Question({title:Lang('new group'),text:$Rendex['Form.NewGroup']()})
})

documenter.on("click","[event='group/leave']",function(){
  let group_id = parseInt(Components.Book.book.button.attr("group-id"))
  Button.loader(this,Route.api({api:"/!api/group/leave",data:{group_id: group_id }}).then(e=>{
    documenter.alert.status(e)
    //if(e.status=="success") $Base.remove("mygroups."+group_id)
  }))
})

const User = {
  logout:function(){
    Components.Question.alert(
      {title:Lang('logout'),text:Lang('are you sure for logout?'),"button":Lang('confirm')
    },function(){
      Button.loader(this,Route.api({"api":"/!api/user/logout"}).then(e=>{
        const formData = new URLSearchParams();
        formData.append('access', "EXIT");
        return fetch(ACCESS_END_POINT, {method: 'POST',headers: {'Content-Type': 'application/x-www-form-urlencoded'},body: formData,credentials: 'include'})
          .then(response => response.json())
          .then(data => {
            $Base.set("user",null);
            $Base.remove("user");
            Components.Question.hide()
          });
      }))
    })
  }
}

// Tiklanabilir ogeye klavye destegi: role=button + Enter/Space -> click
Components.KeyActivatable = function(element){
  if(!element || element.nodeType !== Node.ELEMENT_NODE) return
  if(element.hasAttribute("data-key-activatable")) return
  element.setAttribute("data-key-activatable", "")
  if(!element.hasAttribute("role")) element.setAttribute("role", "button")
  if(!element.hasAttribute("tabindex")) element.setAttribute("tabindex", "0")
  element.addEventListener("keydown", function(event){
    if(event.key == "Enter" || event.key == " "){
      event.preventDefault()
      element.click()
    }
  })
}

documenter.on("ready", function(){
  // Deneme kapsami: yalnizca ray (DM ve sunucu ekle)
  $$('#button-message, [event="group/new"]').forEach(Components.KeyActivatable)
  documenter.when('#button-message, [event="group/new"]', Components.KeyActivatable)

  // Sunucu tarafinda Lang() yok; statik etiketleri istemci tarafinda yerellestir.
  $$('[data-lang-aria-label]').forEach(function(element){
    let label = Lang(element.getAttribute('data-lang-aria-label'))
    if(label) element.setAttribute('aria-label', label)
  })
})





  



App.Emoji = App.Emoji || {}
App.Emoji.list = [
  ['😀','gülümse smile happy mutlu'],['😃','gül smile'],['😄','gül smile'],['😁','sırıt grin'],['😆','kahkaha laugh'],['😅','ter gül sweat'],['😂','kahkaha laugh cry'],['🤣','kahkaha lol'],['😊','mutlu blush'],['🙂','smile'],
  ['😉','göz kırp wink'],['😍','aşk love heart'],['🥰','aşk love'],['😘','öpücük kiss'],['😋','lezzet yum'],['😎','havalı cool'],['🤩','yıldız star'],['🥳','parti party'],['🤔','düşün think'],['🤨','şüphe'],
  ['😐','nötr neutral'],['😴','uyku sleep'],['😪','uykulu tired'],['😮','şaşkın wow'],['😲','şaşkın surprised'],['😢','üzgün sad cry'],['😭','ağla cry'],['😡','kızgın angry'],['😤','sinir'],['🤯','şok mindblown'],
  ['😱','korku scream'],['🤗','sarıl hug'],['🤭','giggle'],['🤫','sus shh'],['🤫','sessiz quiet'],['😬','grimace'],['🫡','selam salute'],['😇','melek angel'],['🥺','yalvar please'],['😤','öfke'],
  ['👍','beğen like ok'],['👎','beğenme dislike'],['👏','alkış clap'],['🙏','rica thanks dua'],['🤝','el sıkış handshake'],['💪','güç strong'],['🙌','kutla celebrate'],['👌','tamam ok'],['✌️','zafer peace'],['🤞','şans luck'],
  ['👋','merhaba wave hi'],['🫶','kalp love'],['❤️','kalp heart love'],['🧡','turuncu heart'],['💛','sarı heart'],['💚','yeşil heart'],['💙','mavi heart'],['💜','mor heart'],['🖤','siyah heart'],['🤍','beyaz heart'],
  ['💔','kırık kalp broken'],['💯','yüz hundred'],['✅','tamam check'],['❌','hayır x'],['⚠️','uyarı warning'],['🔥','ateş fire'],['✨','parıltı sparkle'],['⭐','yıldız star'],['🌟','yıldız glow'],['🎉','kutlama party'],
  ['🎊','kutlama confetti'],['🎈','balon balloon'],['🎁','hediye gift'],['🎮','oyun game'],['🎵','müzik music'],['🎶','müzik notes'],['📌','sabitle pin'],['📷','foto photo'],['📎','dosya clip'],['🔗','link'],
  ['💬','mesaj chat'],['👀','göz look'],['🧠','beyin brain'],['💡','fikir idea'],['☕','kahve coffee'],['🍕','pizza'],['🍔','burger'],['🍎','elma apple'],['🌙','ay moon'],['☀️','güneş sun'],
  ['🌈','gökkuşağı rainbow'],['⚡','şimşek lightning'],['❄️','kar snow'],['🌸','çiçek flower'],['🐱','kedi cat'],['🐶','köpek dog'],['🦊','tilki fox'],['🐻','ayı bear'],['🦁','aslan lion'],['🐼','panda'],
  ['🚀','roket rocket'],['✈️','uçak plane'],['🚗','araba car'],['🏠','ev home'],['📱','telefon phone'],['💻','bilgisayar computer'],['⌚','saat watch'],['🔔','zil bell'],['🔒','kilit lock'],['🛠️','ayar tool']
]
App.Emoji.Toggle = function(btn){
  const picker = btn.parentElement.querySelector('.emoji-picker')
  if(!picker) return
  if(!picker.hidden){ picker.hidden = true; return }
  document.querySelectorAll('.emoji-picker').forEach(p=>p.hidden=true)
  picker.hidden = false
  picker.innerHTML = '<input class="emoji-search" type="text" placeholder="Emoji ara..." aria-label="Emoji ara"><div class="emoji-grid"></div>'
  const grid = picker.querySelector('.emoji-grid')
  const render = (q='') => {
    const qq = q.trim().toLowerCase()
    const items = App.Emoji.list.filter(([e,n]) => !qq || e.includes(qq) || n.toLowerCase().includes(qq)).slice(0,120)
    grid.innerHTML = items.map(([e])=>`<button type="button" class="emoji-item" title="${e}">${e}</button>`).join('') || '<div style="padding:.5em;opacity:.7;font-size:.8em;">Bulunamadı</div>'
  }
  render()
  const search = picker.querySelector('.emoji-search')
  search.addEventListener('input', ()=>render(search.value))
  if(!picker.dataset.ready){
    picker.dataset.ready='1'
    picker.addEventListener('click', (ev)=>{
      const b = ev.target.closest('.emoji-item'); if(!b) return
      const root = picker.closest('[flex-x][gap][padding]') || picker.closest('div')
      const ta = root ? root.querySelector('textarea[message-panel-text-input], textarea#post-send-text-area, textarea#post-message-text') : null
      if(ta){
        const start = ta.selectionStart ?? ta.value.length
        const end = ta.selectionEnd ?? ta.value.length
        ta.value = ta.value.slice(0,start) + b.textContent + ta.value.slice(end)
        ta.focus()
        ta.dispatchEvent(new Event('input',{bubbles:true}))
      }
      picker.hidden = true
    })
  }
  setTimeout(()=>search.focus(), 0)
}
document.addEventListener('click', (e)=>{
  if(e.target.closest('.emoji-wrap')) return
  document.querySelectorAll('.emoji-picker').forEach(p=>p.hidden=true)
})



App.Search = App.Search || {}
App.Search._debounce = null
App.Search.Show = function(){
  const content = $('.content'); if(!content) return;
  Components.Book.hide();
  document.body.classList.remove("open-left-menu","open-right-menu");
  document.body.attr("page","main");
  content.innerHTML = `
  <div class="search-page" style="padding:1.2em;max-width:48rem;margin:0 auto;min-height:100%;box-sizing:border-box;">
    <h2 style="margin:0 0 .8em 0;font-family:'Space Grotesk',sans-serif;">Ara</h2>
    <div style="position:relative;">
      <svg class="em-icon" aria-hidden="true" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);opacity:.6;pointer-events:none;"><use href="/icons/ui/sprite.svg#i-search"/></svg>
      <input id="search-page-input" type="search" autocomplete="off" placeholder="Sunucu, kanal veya kullanıcı ara..." aria-label="Ara"
        style="width:100%;padding:.8em 2.6em .8em 2.4em;border-radius:.8em;border:1px solid #8883;background:#8881;color:inherit;font-size:1em;box-sizing:border-box;">
      <button type="button" id="search-page-clear" aria-label="Temizle" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:transparent;border:0;color:inherit;cursor:pointer;opacity:.7;display:none;">✕</button>
    </div>
    <div id="search-page-tabs" style="display:flex;gap:.5em;margin:.9em 0 .6em;flex-wrap:wrap;">
      <button type="button" class="dm-tab active" data-stab="all">Tümü</button>
      <button type="button" class="dm-tab" data-stab="groups">Sunucular</button>
      <button type="button" class="dm-tab" data-stab="users">Kullanıcılar</button>
    </div>
    <div id="search-page-status" muted style="font-size:.85em;opacity:.75;min-height:1.2em;margin:.2em 0 .6em;">Aramak için yazmaya başla.</div>
    <div id="search-page-results" style="display:flex;flex-direction:column;gap:.35em;min-height:4em;"></div>
  </div>`;
  if(!location.pathname.startsWith('/ara')) history.pushState({},'','/ara');

  const input = document.getElementById('search-page-input');
  const clear = document.getElementById('search-page-clear');
  const status = document.getElementById('search-page-status');
  const results = document.getElementById('search-page-results');
  App.Search._tab = 'all';

  const render = (items) => {
    const q = (input.value||'').trim();
    if(!q){ results.innerHTML=''; status.textContent='Aramak için yazmaya başla.'; return; }
    const list = Array.isArray(items) ? items : [];
    if(!list.length){ results.innerHTML=''; status.textContent='Sonuç bulunamadı.'; return; }
    status.textContent = list.length + ' sonuç';
    if(typeof $Rendex!=='undefined' && $Rendex['Footer.Search.Users']){
      results.innerHTML = $Rendex['Footer.Search.Users'](list);
      return;
    }
    results.innerHTML = list.map(u=>`<a href="/@${u.nick||''}" style="display:flex;gap:.6em;align-items:center;padding:.5em;border-radius:.6em;text-decoration:none;color:inherit;background:#8881;"><img src="${(u.image||'').replace(/^CDN::\//,(typeof CDN_END_POINT!=='undefined'?CDN_END_POINT:'')+'/')}" style="width:2em;height:2em;border-radius:50%;object-fit:cover;"><div><div>${u.name||''}</div><div style="opacity:.7;font-size:.85em">@${u.nick||''}</div></div></a>`).join('');
  };

  const run = () => {
    const q = (input.value||'').trim();
    clear.style.display = q ? 'block' : 'none';
    if(!q){ render([]); return; }
    status.textContent = 'Aranıyor...';
    Route.api({api:"/!api/public/search",data:{text:q}}).then(e=>{
      if((input.value||'').trim() !== q) return;
      if(e && e.status=="success") render(e.data||[]);
      else { results.innerHTML=''; status.textContent='Sonuç bulunamadı.'; }
    }).catch(()=>{ status.textContent='Arama sırasında hata oluştu.'; });
  };

  input.addEventListener('input', ()=>{
    clear.style.display = (input.value||'').trim() ? 'block' : 'none';
    clearTimeout(App.Search._debounce);
    App.Search._debounce = setTimeout(run, 280);
  });
  clear.addEventListener('click', ()=>{ input.value=''; clear.style.display='none'; render([]); input.focus(); });
  document.querySelectorAll('[data-stab]').forEach(b=>b.addEventListener('click', ()=>{
    document.querySelectorAll('[data-stab]').forEach(x=>x.classList.toggle('active', x===b));
    App.Search._tab = b.getAttribute('data-stab');
    run();
  }));
  input.focus();
}

window.AppDrawer = window.AppDrawer || {
  toggle(which, trigger){
    const now = Date.now();
    if(this._last && this._last.which===which && (now-this._last.t)<350) return;
    this._last = {which, t: now};
    const left='open-left-menu', right='open-right-menu';
    const cls = which==='right'?right:left;
    const other = which==='right'?left:right;
    const isOpen = document.body.classList.contains(cls);
    if(!isOpen){
      document.body.classList.remove(left);
      document.body.classList.remove(right);
      document.body.classList.add(cls);
      this._trigger = trigger || document.activeElement;
      setTimeout(()=>this.focusFirst(cls),50);
    } else {
      document.body.classList.remove(left);
      document.body.classList.remove(right);
      this.restore();
    }
  },
  closeAll(){ document.body.classList.remove('open-left-menu'); document.body.classList.remove('open-right-menu'); this.restore(); },
  current(){ return document.body.classList.contains('open-right-menu')?'.right-menu':(document.body.classList.contains('open-left-menu')?'.left-menu':null); },
  focusFirst(cls){ const sel = cls==='open-right-menu'?'.main .right-menu':'.main .left-menu'; const c=document.querySelector(sel); if(!c) return; const items=this.items(c); (items[0]||c).focus&& (items[0]||c).focus(); },
  items(c){ return Array.from(c.querySelectorAll('a,button,input,select,textarea,[tabindex]:not([tabindex="-1"]),[role="button"]')).filter(el=>!el.disabled && el.offsetParent!==null && getComputedStyle(el).visibility!=='hidden'); },
  restore(){ const t=this._trigger; this._trigger=null; if(t&&t.focus&&document.contains(t)) try{t.focus();}catch(_){} }
};
document.addEventListener('keydown',function(e){
  const cur = AppDrawer.current(); if(!cur) return;
  if(window.innerWidth>=900) return;
  if(e.key==='Escape'){ e.preventDefault(); AppDrawer.closeAll(); return; }
  if(e.key==='Tab'){
    const c=document.querySelector('.main '+cur); if(!c) return;
    const items=AppDrawer.items(c); if(!items.length){ e.preventDefault(); c.focus&&c.focus(); return; }
    const first=items[0], last=items[items.length-1];
    if(e.shiftKey){ if(document.activeElement===first||!c.contains(document.activeElement)){ e.preventDefault(); last.focus(); } }
    else { if(document.activeElement===last){ e.preventDefault(); first.focus(); } }
  }
});


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/App_Signal.js
Route.xsignalOnlineWS = function(){
  let token = "NONE";


  if(Route.signalWS) Route.signalWS.close()

  Route.signalWS = new WebSocket(SIGNAL_SOCKET_END_POINT);

  let send = Route.signalWS.send.bind(Route.signalWS)
  let list = []
  Route.signalWS.send = function(data){
    if(Route.signalWS.readyState==1){
      send(data)
    }else{
      list.push(data)
    }
  }

  Route.signalWS.onopen = () => {
    console.log("Connected to /!signal server");
    Route.signalWS.send(token);
    if(list.length){
      for(let data of list){
        send(data)
      }
    }
    
    if( $("iframe[channel-id]") && Route.channel_id == parseInt($("iframe[channel-id]").getAttribute("channel-id"))){
      Route.signalWS.send("join>"+Route.channel_id)
    }
    
  };

  Route.signalWS.onmessage = (event) => {
    let messages = event.data
    for(let message of messages.split("\n") ){
      if(message.trim()=="") continue;
      Route.set(message)
    }//@ END MESSAGES
  };

  Route.signalWS.onclose = (event) => {
    console.log("Disconnected signalWS, retrying in 3s...", event.code, event.reason);
    setTimeout(()=>{
      if(Route.signalWS) Route.signalWS.close()
      Route.xsignalOnlineWS()
    }, 3000);
  };

  Route.signalWS.onerror = (err) => {
    console.error("WebSocket signalWS error:", err);
    Route.signalWS.close();
  };
}
//Route.signalOnlineWS()



;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Base.html <script>
 (function(){ let that=$Rendex['Base'];




























}).bind($Rendex['Base'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Decoder.js
const Decoder = {}


Decoder.HTML = function(val){
  let textarea = document.createElement("textarea")
  textarea.innerHTML = val
  return textarea.textContent
}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/FCM.js
function InitNotification() {

  /* ---------- Helpers ---------- */

  function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const rawData = atob(base64);
    return Uint8Array.from([...rawData].map(c => c.charCodeAt(0)));
  }

  function requestPermission() {
    if (Notification.permission === "denied") {
      console.warn("Bildirimler tarayıcıdan engellenmiş.");
      return Promise.reject("permission_denied");
    }

    if (Notification.permission === "default") {
      return Notification.requestPermission();
    }

    return Promise.resolve("granted");
  }

  function unregisterServiceWorkers() {
    return navigator.serviceWorker
      .getRegistrations()
      .then(regs => Promise.all(regs.map(r => r.unregister())));
  }

  function getVapidKey() {
    return Route.api({ api: "/!api/notification/get/push/key" })
      .then(res => {
        if (res.status !== "success" || !res.data) {
          throw "vapid_key_not_found";
        }
        return res.data;
      });
  }

  function registerAndSubscribe(vapidKey) {
    return navigator.serviceWorker
      .register("/~sw-"+SW_VERSION+".js")
      .then(() => {
        return navigator.serviceWorker.ready;
      })
      .then(reg => {
        return reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey)
        });
      });
  }

  function saveSubscription(sub) {
    sub = JSON.parse(JSON.stringify(sub))
    console.log("Push subscription:", sub);
    window.sub = sub
    return Route.api({
      api: "/!api/notification/set/push/endpoint",
      data: {
        endpoint: `${sub.endpoint};;${sub.keys.p256dh};;${sub.keys.auth}`
      }
    }).then(e=>{
      Route.api({"api": "/!api/user/notification/info", "setify":"user/notification/info"})
    })
  }

  /* ---------- Flow ---------- */

  unregisterServiceWorkers()
    .then(() => requestPermission())
    .then(permission => {
      if (permission !== "granted") {
        throw "permission_not_granted";
      }
      return getVapidKey();
    })
    .then(vapidKey => registerAndSubscribe(vapidKey))
    .then(sub => saveSubscription(sub))
    .catch(err => {
      if (err !== "permission_denied") {
        console.error("Notification init error:", err);
      }
    });
}


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Login.js
documenter.on("ready",function(){

  // ref yoksa "null" string'i yazma; varsa yaz, yoksa temizle (number input "null" hatasini onler).
  var ref = (new URLSearchParams(location.search)).get("ref")
  if (ref && ref !== "null") localStorage.setItem("ref", ref)
  else localStorage.removeItem("ref")
  if (localStorage.getItem("ref") === "null") localStorage.removeItem("ref")


  if( (new URLSearchParams(location.search)).get("auth")=="token" ){
    let iframe = documenter.render('<iframe src="https://auth.topluyo.com/token-bridge" style="position:fixed;left:50%;top:50%;width:400px;height:300px;max-width:90%;max-height:90%;transform:translate(-50%,-50%);border-radius:1em;display:none;"></iframe>')
    document.body.append(iframe)
  }

  if( (new URLSearchParams(location.search)).get("action")=="verify-email-code" ){
    let code = (new URLSearchParams(location.search)).get("code")
    Route.api({api:"/!api/user/register/verify",data:{code:code}}).then(e=>{
      if(e.status=="success"){
        //GET TOKEN SAVE
                setTimeout(e=>{
          window.location="/"  
        },1000)
      }else{
        documenter.alert.status(e)
      }
    })
    //window.location="/"
  }

})

window.addEventListener("message", (event) => {
  if (event.origin !== "https://auth.topluyo.com") return;
  if (event.data.type === "AUTH_TOKEN") {
    const token = event.data.token;

    window.location="/"
  }
});

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Sevgi.js
const Renderer = function (html, on) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  let id = 0;
  const declarations = [];
  const appends = [];

  function walk(node, parentVar = null) {
    // ==========================
    // TEXT NODE
    // ==========================
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent;

      if (!text || !text.trim()) return null;

      const name = "t_" + (id++);

      declarations.push(
        `var ${name} = document.createTextNode(${Renderer.variable(text)});`
      );

      if (parentVar) {
        appends.push(`${parentVar}.appendChild(${name});`);
      }

      return name;
    }

    // ==========================
    // ELEMENT NODE
    // ==========================
    if (node.nodeType === Node.ELEMENT_NODE) {

      const name = "el_" + (id++);

      declarations.push(
        `var ${name} = document.createElement("${node.tagName.toLowerCase()}");`
      );

      [...node.attributes].forEach(attr => {

        if (attr.name == "@html") {

          declarations.push(
            `${name}.innerHTML=${Renderer.variable(attr.value)};`
          );

        } else if (
          attr.name.startsWith("(") ||
          attr.name.endsWith(")") ||
          attr.name.startsWith("@")
        ) {

          // ignore

        } else {

          declarations.push(
            `${name}.setAttribute("${attr.name}", ${Renderer.variable(attr.value)});`
          );

        }

      });

      [...node.childNodes].forEach(child => {
        walk(child, name);
      });

      Renderer._on.map(fn => {
        declarations.push(fn(node, name));
      });

      if (on) {
        declarations.push(on(node, name));
      }

      if (parentVar && node.attributes["@parent"]==null) {
        appends.push(`${parentVar}.appendChild(${name});`);
      }

      return name;
    }

    return null;
  }

  const roots = [
    ...doc.body.childNodes,
    ...doc.head.childNodes
  ];

  const rootVars = [];

  roots.forEach(node => {
    const v = walk(node, null);
    if (v) rootVars.push(v);
  });

  let incode = `
    ${declarations.join("\n")}
    ${appends.join("\n")}
    return ${rootVars[0] || "null"};
  `

  console.log(incode)

  return new Function("_", incode);
};

// ==========================
// STRING TEMPLATE
// ==========================
Renderer.variable = function (text) {

  return "`" + text

    .replace(/\{([^{}]+)\}/g, (_, expr) => {
      return "${(" + expr.trim() + ")}";
    })

    .replace(/\$([a-zA-Z0-9_.@]+)/g, (_, v) => {
      return "${_['" + v.split(".").join("']['") + "']}";
    })

    + "`";
};

// ==========================
// EXPRESSION PARSER
// ==========================
Renderer.expression = function (text) {

  text = text.trim();

  const expr = text.match(/^\{([\s\S]+)\}$/);

  if (expr) {
    return expr[1].trim();
  }

  if (text.startsWith("$")) {
    return "_['" + text.slice(1).split(".").join("']['") + "']";
  }

  return text;
};

Renderer.items    = {}
Renderer.forEachs = {}


Renderer._on = []
Renderer.on = function(fn){
  Renderer._on.push(fn)
}

Renderer.on(function(node,name){
  let code = "";
  [...node.attributes].map(attr => {
    if(attr.name=="@item"){
      code += "Renderer.items["+Renderer.variable(attr.value)+"]="+name+";\n"
      code += name+".item="+Renderer.variable(attr.value)+";\n"
      code += "Baser.ondel("+Renderer.variable(attr.value)+",()=>{"+name+".remove();delete(Renderer.items["+Renderer.variable(attr.value)+"]); return false;});\n"
    }else if(attr.name=="@parent"){
      if(node.attributes["@item"]){
        code +="let _parent = document.querySelector("+ Renderer.variable(node.attributes["@parent"].nodeValue)+");\n";
        code +="let _old    = Renderer.items["+ Renderer.variable(node.attributes["@item"].nodeValue)+"];\n";
        code +="if(_parent){\n"; 
        code +="let _replace = Array.from(_parent.children).find(e=>e.item=="+Renderer.variable(node.attributes["@item"].value)+");\n";
        code +="if(_replace){\n"
        code +="_replace.replaceWith("+name+");\n"
        code +="}else{\n"
        code +="if(_old){_old.remove()};\n"
        code +="_parent.appendChild("+name+");"
        code +="};\n"
        code +="};\n"
      }else{
        code +="if(document.querySelector('"+attr.value+"')){document.querySelector('"+attr.value+"').appendChild("+name+");};\n"
      }
    }else if(attr.name.startsWith("(")&&attr.name.endsWith(")")){
      if(attr.name=="(@html)"){
        code += name+".innerHTML = Baser.get("+Renderer.variable(attr.value)+");\n";
        code += "Baser.on("+Renderer.variable(attr.value)+",(s,p,o,v)=>{ "+name+".innerHTML=v; return "+name+".isConnected; });\n"
      }else{
        code += name+".setAttribute( '"+attr.name.slice(1,-1)+"' ,Baser.get("+Renderer.variable(attr.value)+"));\n";
        code += "Baser.on("+Renderer.variable(attr.value)+",(s,p,o,v)=>{ "+name+".setAttribute('"+attr.name.slice(1,-1)+"',v); return "+name+".isConnected; });\n"
      }
    }
  })
  return code;
});







const Emitter = function (obj) {
  let triggers = [];
  obj.any = function (process, order=0) {
    triggers.push({
      event:"",
      process,
      order,
      type: 'any'
    });
  }
  obj.on = function (event, process, order=0) {
    triggers.push({
      event,
      process,
      order,
      type: 'on'
    });
  }
  obj.one = function (event, process, order=0) {
    triggers.push({
      event, 
      process,
      order,
      type: 'once'
    });
  }
  obj.emit = function (event, ...args) {
    for (let i=0; i<triggers.length ; i++) {
      const trigger = triggers[i]
      if (trigger.event == event && trigger.type!="any") {
        trigger.process.apply(obj, args);
        if (trigger.type == 'once') {
          triggers.splice(triggers.indexOf(trigger), 1);
          i--;
        }
      }
      if(trigger.type=="any"){
        trigger.process.apply(obj, [event,...args] );
      }
    }
  }
}


// @Baser
const Baser = {}

//@ Baser.match
/* 
  user.15/name
  user._.name
  user.:id.name
  user.*
*/
Baser.match = function (code, pattern = "*") {
  if (!code || !pattern) return null;
  code = code.replace(/\//g, ".");
  pattern = pattern.replace(/\//g, ".");

  const paramNames = [];
  const regex = new RegExp("^" + pattern.replace(/\./g, "\\.").replace(/\$/g, "\\$").replace(/\*/g, "(.*)")
    .replace(/:([a-zA-Z0-9_]+)/g, (_, name) => {
      paramNames.push(name);
      return "([^\\.]+?)";
    }).replace(/_/g, () => {
      paramNames.push(paramNames.length);
      return "([^\\.]+?)";
    }) + "$");

  const match = code.match(regex);
  if (!match) return null;
  const result = {};
  match.slice(1).forEach((val, i) => {
    const key = paramNames[i] ?? i;
    result[key] = isNaN(val) ? val : Number(val);
  });
  return result;
};


Baser.list = function(path) {
  const keys = path.split(".").filter(e => e.trim() !== "");
  function recurse(obj, idx, prefix) {
    if (obj == null) return [];
    const key = keys[idx];
    let results = [];
    if (idx === keys.length - 1) {
      if (key === "_") {
        for (const k in obj) { results.push([prefix + k, obj[k]]); }
      } else {
        if (obj[key] !== undefined) { results.push([prefix + key, obj[key]]); }
      }
    } else {
      if (key === "_") {
        for (const k in obj) {
          results = results.concat( recurse(obj[k], idx + 1, prefix + k + ".") );
        }
      } else {
        if (obj[key] !== undefined) {
          results = results.concat( recurse(obj[key], idx + 1, prefix + key + ".") );
        }
      }
    }
    return results;
  }
  return recurse(Baser.data, 0, "");
}




Baser.list = function(path){
  const keys = path.split(".").filter(e => e.trim() !== "");

  function matchKey(pattern, key) {
    if (pattern === "_") return true;

    // "da*" -> regex: /^da.*$/
    const regex = new RegExp("^" + pattern.split("*").map(escapeRegex).join(".*") + "$");
    return regex.test(key);
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function recurse(obj, idx, prefix) {
    if (obj == null) return [];

    const key = keys[idx];
    let results = [];

    const isWildcard = key.includes("*") || key === "_";

    const getKeys = (obj) => {
      return isWildcard
        ? Object.keys(obj).filter(k => matchKey(key, k))
        : (obj[key] !== undefined ? [key] : []);
    };

    if (idx === keys.length - 1) {
      for (const k of getKeys(obj)) {
        results.push([prefix + k, obj[k]]);
      }
    } else {
      for (const k of getKeys(obj)) {
        results = results.concat(
          recurse(obj[k], idx + 1, prefix + k + ".")
        );
      }
    }

    return results;
  }

  return recurse(Baser.data, 0, "");


}


Baser.data = {}



Baser._on = []
Baser.on = function(patterns,func){
  return patterns.split(",").map(e=>e.trim()).map(pattern=>Baser._on.push({pattern,func}) )
}

Baser.once = function(patterns,func){
  patterns.split(",").map(e=>e.trim()).map(pattern=> Baser._on.push({pattern,func,once:true}) )
}

Baser._ondel = []
Baser.ondel = function(patterns,func){
  patterns.split(",").map(e=>e.trim()).map(pattern=> Baser._ondel.push({pattern,func}) )
}


Baser.set = function(data,value,skip=false){
  let keys = data.split(".").filter(e=>e.trim()!="");
  // Prototype kirletmeyi engelle ($Data.js ile ayni kural)
  for(const key of keys){ if(key==="__proto__" || key==="constructor" || key==="prototype") return }
  data = keys.join(".")
  let oldValue = Baser.get(data)
  let is_new = true
  if(!skip){
    let _v = Baser.data
    for(let i =0 ; i<keys.length-1; i++){
      _v = _v[keys[i]] = _v[keys[i]] || {}
    }
    if(_v[keys[keys.length-1]]!=null) is_new=false
    _v[keys[keys.length-1]] = value
  }

  for(let i = Baser._on.length-1; i>=0; i-- ){
    let pattern=Baser._on[i].pattern,func=Baser._on[i].func,once=Baser._on[i].once
    let params = Baser.match(data,pattern)
    if(params){
      let response = func(data,params,oldValue,value)
      if(once || response===false){
        Baser._on.splice(i, 1);
      }
    }
  }

  Baser.wemit(data)
  
}




Baser.get = function(data,def=null){
  let keys = data.split(".").filter(e=>e.trim()!="");
  data = keys.join(".")
  let _v = Baser.data
  for(let i =0 ; i<keys.length-1; i++){
    if(_v==null) return def
    _v = _v[keys[i]]
  }
  if(_v==null) return def
  if(_v[keys[keys.length-1]]!=null) return _v[keys[keys.length-1]]
  return def
}




Baser.del = function(data,skip=false){
  let keys = data.split(".").filter(e=>e.trim()!="");
  data = keys.join(".")
  let oldValue = Baser.get(data)
  if(!skip){
    let _v = Baser.data
    for(let i =0 ; i<keys.length-1; i++){
      if(_v==null) break
      _v = _v[keys[i]]
    }
    if(_v!=null)
      delete _v[keys[keys.length-1]] 
  }
  

  for(let i = Baser._ondel.length-1; i>=0; i-- ){

    let pattern = Baser._ondel[i].pattern
    let func    = Baser._ondel[i].func
    let params  = Baser.match(data,pattern)
    if(params){
      let response = func(data,params,oldValue)
      if(response===false){
        Baser._ondel.splice(i, 1);
      }
    }
  }
  Baser.wemit(data)

}


Baser.same = function(path1, path2) {
  const a = path1.split(".").filter(Boolean);
  const b = path2.split(".").filter(Boolean);

  function match(segA, segB) {
    if (segA === "_" || segB === "_") return true;

    // wildcard prefix: "y*" vs "yxxxx"
    if (segA.includes("*") || segB.includes("*")) {
      const [pat, val] = segA.includes("*")
        ? [segA, segB]
        : [segB, segA];

      const prefix = pat.split("*")[0];
      return val.startsWith(prefix);
    }

    return segA === segB;
  }

  function dfs(i, j) {
    if (i === a.length || j === b.length) {
      // biri bittiyse kalan segmentler sadece wildcard ise devam edebilir
      const restA = a.slice(i);
      const restB = b.slice(j);

      const allWildcard = segs =>
        segs.every(s => s === "_" || s.includes("*"));

      return allWildcard(restA) && allWildcard(restB);
    }

    const segA = a[i];
    const segB = b[j];

    if (segA === "_") {
      // A wildcard → B'nin her ihtimali denenir
      return true;
    }
    if (segB === "_") {
      return true;
    }
    if (segA.includes("*") || segB.includes("*") || segA === segB) {
      if (match(segA, segB)) {
        return dfs(i + 1, j + 1);
      }
      return false;
    }
    return false;
  }
  return dfs(0, 0);
};

Baser._whens = []

Baser._wemits = {}

Baser.wemit = function(k){
  for(let when of Baser._whens){
    if(!Baser.same(when.Path,k)){
      continue
    }
    console.log("SEARCH::",when.Path,k)
    // buraya same ise devam et diyecceğiz
    let list = Baser.list(when.Path)
    for( let pair of list ){
      let key = pair[0], val = pair[1]
      if(Baser._wemits[when.Path][key]==null && pair[1]){
        //new
        console.log("ADDING",when.Ons.Add)
        when.Ons.Add(key,val)
        Baser._wemits[when.Path][key] = val
      }else if(Baser._wemits[when.Path][key]!=null && Baser._wemits[when.Path][key]!=val){
        console.log("SETTING")
        when.Ons.Set(key,val)
        Baser._wemits[when.Path][key] = val
      }
    }
    
    for( let key in Baser._wemits[when.Path] ){
      if(Baser.get(key,undefined)==undefined){
        console.log("DELETING")
        when.Ons.Del(key)
        delete( Baser._wemits[when.Path][key] )
      }
    }

  }
}

Baser.when = function(Path,Ons={}){
  if(Ons.Add == null && Ons.add==null){ Ons.Add =()=>{}; }
  if(Ons.Set == null && Ons.set==null){ Ons.Set =()=>{}; }
  if(Ons.Del == null && Ons.del==null){ Ons.Del =()=>{}; }
  
  if(Ons.Add == null && Ons.add!=null){ Ons.Add = Ons.add; }
  if(Ons.Set == null && Ons.set!=null){ Ons.Set = Ons.set; }
  if(Ons.Del == null && Ons.del!=null){ Ons.Del = Ons.del; }
  
  
  Baser._whens.push({Path,Ons})
  Baser._wemits[Path] = {}
}








const Elementer = {};
Elementer.render = function(html){
    var mime = html.indexOf("xmlns=") == -1 ? "text/html" : "image/svg+xml";   
    var parsed= Elementer.render.parser.parseFromString(html, mime);
    return mime=="text/html" ? parsed.body.firstChild : parsed.firstChild;
}
Elementer.render.parser = new DOMParser();
Elementer.when = function(selector, process, order = 0, type = "on") {
  if (!Elementer.when.observer) {
    Elementer.when.triggers = [];
    Elementer.when.check = function(nodes) {
      for (const node of nodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        for (const trigger of [...Elementer.when.triggers]) {
          if (node.matches(trigger.selector)) {
            trigger.process.call(node, node);
            if (trigger.type === "once") {
              Elementer.when.triggers.splice(Elementer.when.triggers.indexOf(trigger),1);
            }
          }
          for (const el of node.querySelectorAll(trigger.selector)) {
            trigger.process.call(el, el);
            if (trigger.type === "once") {
              Elementer.when.triggers.splice(Elementer.when.triggers.indexOf(trigger),1);
            }
          }
        }
      }
    };

    Elementer.when.observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          Elementer.when.check(mutation.addedNodes);
        }
      }
    });

    Elementer.when.observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });

    const init = () => Elementer.when.check([document.documentElement]);

    if ( document.readyState === "interactive" || document.readyState === "complete" ) {
      init();
    } else {
      document.addEventListener("DOMContentLoaded", init);
    }
  }

  Elementer.when.triggers.push({
    selector,
    process,
    order,
    type
  });
};


Elementer.then = function(selector, process, order = 0, type = "on") {
  if (!Elementer.then.observer) {
    Elementer.then.triggers = [];
    Elementer.then.check = function(nodes) {
      for (const node of nodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        for (const trigger of [...Elementer.then.triggers]) {
          if (node.matches(trigger.selector)) {
            trigger.process.call(node, node);
            if (trigger.type === "once") {
              Elementer.then.triggers.splice(Elementer.then.triggers.indexOf(trigger),1);
            }
          }

          for (const el of node.querySelectorAll(trigger.selector)) {
            trigger.process.call(el, el);
            if (trigger.type === "once") {
              Elementer.then.triggers.splice(Elementer.then.triggers.indexOf(trigger),1);
            }
          }
        }
      }
    };

    Elementer.then.observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          Elementer.then.check(mutation.removedNodes);
        }
      }
    });

    Elementer.then.observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  Elementer.then.triggers.push({
    selector,
    process,
    order,
    type
  });
};

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Sorts.js
//@ Sort Text Channels
Sortable(
  ".left-menu [visible-channel-1]",
  ".left-menu [visible-channel-1] [channel-type='1'],.left-menu [visible-channel-1] [channel-type='0']",
  ".left-menu [visible-channel-1] [channel-type='1'],.left-menu [visible-channel-1] [channel-type='0']",
  //"[visible-channel-1] [channel-type='1'] [channel-sort-icon],[visible-channel-1] [channel-type='0'] [channel-sort-icon]",
function(els){
  let channel_ids = els.map(e=>e.getAttribute("channel-id")).join(",")
  let group_id = $Group.id
  Route.api({"api":"/!api/channel/sort",data:{channel_ids,group_id}})
  els.map((e,i)=>{ e.style.setProperty("--order",i) })
},function(e){
  if(window.innerWidth<480) return false
  if(e.composedPath().some(e=> e instanceof HTMLElement && e.matches("[menu-settings]"))) return false
  return document.body.getAttribute("permission-channel")=="1"
})

//@ Sort App Channels
Sortable(
  ".left-menu [visible-channel-10]",
  ".left-menu [visible-channel-10] [channel-type='10'],.left-menu [visible-channel-10] [channel-type='20'],.left-menu [visible-channel-10] [channel-type='-20']",
  ".left-menu [visible-channel-10] [channel-type='10'],.left-menu [visible-channel-10] [channel-type='20'],.left-menu [visible-channel-10] [channel-type='-20']",
  //"[visible-channel-1] [channel-type='1'] [channel-sort-icon],[visible-channel-1] [channel-type='0'] [channel-sort-icon]",
function(els){
  let channel_ids = els.map(e=>e.getAttribute("channel-id")).join(",")
  let group_id = $Group.id
  Route.api({"api":"/!api/channel/sort",data:{channel_ids,group_id}})
  els.map((e,i)=>{ e.style.setProperty("--order",i) })
},function(e){
  if(window.innerWidth<480) return false
  if(e.composedPath().some(e=> e instanceof HTMLElement && e.matches("[menu-settings]"))) return false
  return document.body.getAttribute("permission-channel")=="1"
})


//@ Sort Voice Channels
Sortable(
  ".left-menu [visible-channel-2]",
  ".left-menu [visible-channel-2] [channel-type='2']",
  ".left-menu [visible-channel-2] [channel-type='2']",
  //"[visible-channel-1] [channel-type='1'] [channel-sort-icon],[visible-channel-1] [channel-type='0'] [channel-sort-icon]",
function(els){
  let channel_ids = els.map(e=>e.getAttribute("channel-id")).join(",")
  let group_id = $Group.id
  Route.api({"api":"/!api/channel/sort",data:{channel_ids,group_id}})
  els.map((e,i)=>{ e.style.setProperty("--order",i) })
},function(e){
  if(window.innerWidth<480) return false
  if(e.composedPath().some(e=> e instanceof HTMLElement && e.matches("[menu-settings]"))) return false
  return document.body.getAttribute("permission-channel")=="1"
})





//@ Sort Groups
Sortable(
  ".group-list",
  ".group-list .group",
  ".group-list .group",
  function (els){
    let group_ids = els.map(e=>e.getAttribute("group-id")).join(",")
    Route.api({"api":"/!api/group/sort",data:{group_ids}})
    els.map((e,i)=>{ e.style.setProperty("--order",i) })
  },function(e){
    if(window.innerWidth<480) return false
  }
)



function order(arr,key="order"){
  return arr.sort((a,b)=>a[key]>b[key]?1:-1)
}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Standart.js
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


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Topluyo.js
const Topluyo = {}
window.Topluyo = Topluyo

//@ Electron dan gelen Mikrofon açma isteği
Topluyo.Microphone = function(enabled){
  $$("iframe[channel-id]").forEach(iframe=>{
    iframe.contentWindow.postMessage({action:">topluyo/push-to-talk",parameters: {data:enabled,source:"TOPLUYO"}},Components.IframeOrigin(iframe))
  }) 
}

//@ Electrondan gelen bildirim responsu
Topluyo.NotificationResponse = function(obj){
  console.log("Notification Response")
}

Topluyo.ExitVoiceChannel =  function(){
  $$("iframe[page='meet']").forEach(iframe=>{
    // channel-id iframe kaldirilmadan once okunmali; channel_id burada tanimli degildi.
    const channel_id = iframe.getAttribute("channel-id")
    iframe.src = "about:blank"
    iframe.remove()
    document.body.classList.remove("mobile-attach")
    if(channel_id && Cable.channels[channel_id]){
      Cable.channels[channel_id].close()
    }
  })
}

;(function(){
  let lastState = false;
  setInterval(e=>{
    if(window.Flutter){
      if( $("iframe[page='meet']") && lastState==false ){
        Flutter.EnableInBackgroundMicrophone(lastState=true)
      }
      if( !$("iframe[page='meet']") && lastState==true ){
        Flutter.EnableInBackgroundMicrophone(lastState=false)
      }
    }
  },500)

})();



setTimeout(e=>{
  if(window.Electron){
    let key = localStorage.getItem("Electron.SetPTTKey.Value")
    if(!key){
      localStorage.setItem("Electron.SetPTTKey.Value",71)
      key = 71
    }
    key = parseInt(key)
    Electron.SetPTTKey(key)
  }
},1000)

/*

//! Electron' uygulamasına Mikrofon Açma Kapamatma için kullanılır
Electron.SetPTTKey(code)



//! Sesi arka planda çalıştır
Flutter.EnableInBackgroundMicrophone( bool )



*/

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/App.html <script>
 (function(){ let that=$Rendex['App'];
setTimeout(e=>{
  if(window.IS_APP) document.body.classList("IS_APP");
  if(window.IS_MOBILE_APP) document.body.classList("IS_MOBILE_APP");
},500)

function isMobile(){
  return window.innerWidth <= 600 ? true : false
}


window.addEventListener("resize",function(){
  document.body.style.setProperty("--window-width",window.innerWidth)
  document.body.style.setProperty("--window-height",window.innerHeight)
})
documenter.on("ready",function(){
  document.body.style.setProperty("--window-width",window.innerWidth)
  document.body.style.setProperty("--window-height",window.innerHeight)
})
}).bind($Rendex['App'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/AttachElement.js
function AttachElement(element,parent) {
  if(!parent){
    parent = $(element.attr("attach-target")) || element.attachTarget;
  }
  if(!parent) return
  element.attachTarget = parent

  element.attachTarget.ontransitionend = (event) => { 
    AttachElement.update();
  }

  
  const parentRect = parent.getBoundingClientRect();
  element.style.transition = "all .2s"
  element.style.position = "fixed";
  element.style.left = `${parentRect.left}px`;
  element.style.top = `${parentRect.top}px`;
  element.style.width = `${parentRect.width}px`;
  element.style.height = `${parentRect.height}px`;
  element.style.zIndex = 1;
  element.style.opacity = getComputedStyle(element.attachTarget).opacity

  AttachElement.list.add(element)
}
AttachElement.list = new Set();

AttachElement.update = function(){
  AttachElement.list.forEach(e=>{
    if(e.parent==null){
      AttachElement.list.delete(e)
    }else{
      AttachElement(e)
    }
  })
}

window.addEventListener("resize",function(){
  AttachElement.update()
})



AttachElement.AddApp = function(el){
  if(el.moved) return
  el.moved = true;
  if(el.attr("page")=="meet"){
    if( $$("[page=meet]").filter(e=>e.attr("channel-id")==el.attr("channel-id")).length == 2){
      el.remove()
      el = $$("[page=meet]").find(e=>e.attr("channel-id")==el.attr("channel-id"))
      document.body.classList.remove("mobile-attach")
      return AttachElement(el,$(".content"))
    } 
    $$("[page=meet]").map(e=>{ 
      if(e!=el) e.remove()
    })
    el.attachTarget = $(".content")
    document.body.append(el)
    document.body.classList.remove("mobile-attach")
    AttachElement(el)
  }else if($("[page=meet]")){
    let meet = $("[page=meet]")
    AttachElement(meet,$(".top-area"))
    document.body.classList.add("mobile-attach")
  }
}


documenter.when("[page]",function(el){
  if(el.attr("page")=="meet") return;
  AttachElement.AddApp(el)
})



;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/Color.js
const Color = {
  hexToRgb(hex) {
    hex = hex.replace(/^#/, "");
    if (hex.length === 3) {
      hex = hex.split("").map(c => c + c).join("");
    }
    const num = parseInt(hex, 16);
    return [
      (num >> 16) & 255, 
      (num >> 8) & 255,  
      num & 255          
    ];
  },
  brightness(hex) {
    const [r, g, b] = this.hexToRgb(hex);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  },
  isBlack(hex) {
    return this.brightness(hex) <= 255 * 0.1;
  },
  isWhite(hex) {
    return this.brightness(hex) >= 255 * 0.9;
  },
  nearest(hex, colors = ["#000000","#FF0000","#FF8800","#FFFF00","#00FF00","#0000FF","#FF00FF","#FF0088","#FFFFFF"]) {
    const target = this.hexToRgb(hex);
    let nearestColor = colors[0];
    let minDist = Infinity;

    for (const c of colors) {
      const rgb = this.hexToRgb(c);
      const dist = Math.pow(rgb[0]-target[0],2) + Math.pow(rgb[1]-target[1],2) + Math.pow(rgb[2]-target[2],2);
      if (dist < minDist) {
        minDist = dist;
        nearestColor = c;
      }
    }

    if(nearestColor.toUpperCase()=="#FFFFFF"){
      nearestColor="#000000"
    }

    return nearestColor.toUpperCase();
  }
};

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/Input.js
const Input = {};


Input.toggleVisibility = function(input) {
  if (input.type === 'password') {
    input.type = 'text';
  } else {
    input.type = 'password';
  }
}

Input.copyToClipboard = function(input) {
  input.select();
  input.setSelectionRange(0, 99999);
  navigator.clipboard.writeText(input.value).then(() => {
    documenter.alert.success(Lang("copied"));
  });
}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/Markdown.js
/*
function socialify(text) {
  // Replace YouTube links with iframe
  
  
  text = text.replace(
    /<a href="(https:\/\/(?:www\.youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+))(?:[?&][^"]*)?">.*<\/a>/g,
    '<iframe youtube-iframe height="180" width="270" frameborder="0" allowfullscreen src="https://www.youtube.com/embed/$2"></iframe>'
  );

  text = text.replace(
    /<a href="(https:\/\/(?:www\.youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+))(?:[?&][^"]*)?">.*<\/a>/g,
    '<iframe youtube-iframe height="180" width="270" frameborder="0" allowfullscreen src="https://www.youtube.com/embed/$2"></iframe>'
  );

  text = text.replace(
    /<a href="(https:\/\/player.kick.com\/([a-zA-Z0-9_-]+))">\1<\/a>/g,
    '<iframe kick-iframe src="https://player.kick.com/$2" height="180" width="270" frameborder="0" scrolling="no" allowfullscreen="true"></iframe>'
  )

  text = text.replace(
    /<a href="(https?:\/\/[^\s]+?\.(gif|jpg|jpeg|png|webp))">\1<\/a>/g,
    '<img image-iframe src="$1">'
  )

  text = text.replace(
    /<a href="(https?:\/\/[^\s]+?\.(mp4|webm))">\1<\/a>/g,
    '<video controls kick-iframe src="$1"></video>'
  )

  return text;
}

documenter._markdown = documenter.markdown
documenter.markdown = function(code){
  code = documenter._markdown(code)
  code = socialify(code)
  code = code.split(">\n").join(">")

  code = code.replace(
    /\s(@[^\s]+)/g,
    ' <a href="/$1" in-content>$1</a>'
  )
  code = code.replace(
    /^(@[^\s]+)/g,
    '<a href="/$1" in-content>$1</a>'
  )

  return code
}

Components.markdown = function(el){
  el.innerHTML = documenter.markdown(el.innerHTML)
  $$("a",el).map(e=>{
    if(!(new URL(e.href)).origin.endsWith("topluyo.com")) 
      e.setAttribute("target","_blank")
  })
  $$("code", el).map(e=> hljs.highlightElement(e))
}
*/

documenter.when("[markdown]",function(el){
  if(el.marked == true) return
  el.marked = true
  let marked =  mark(el.innerText)
  el.innerHTML = marked
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/Sortable.js
function Sortable(parentSelector,itemSelector,cursorSelector,callback,enabled){
  if(enabled == null) enabled = function(){return true}; 
  let pointerdown = null;
  let pointerdownY  = 0
  let pointerScrollY = 0;
  let pointerItems = []
  let pointerTopy  = 0;
  let pointerHeight = 0;
  let pointerIndex = 0;
  let pointerEvent = null;
  function repos(items) {
    const itemRectangles = items.map(item => ({ item,rect: item.getBoundingClientRect() }));
    itemRectangles.sort((a, b) => a.rect.top - b.rect.top);
    console.log(itemRectangles.map(e=>e.rect.top))
    const parent = items[0].parentElement;
    //const parent = $(parentSelector);
    itemRectangles.forEach(({ item }) => { parent.appendChild(item); });
    return itemRectangles
  }

  documenter.on("pointerdown",cursorSelector,function(e){
    if(enabled(e)==false) return; 
    pointerEvent=e
    pointerdown = documenter.parent(this,itemSelector)
    if(!pointerdown.matches(itemSelector)) pointerdown=this
    pointerdownY = e.clientY
    pointerScrollY = $(parentSelector).scrollTop
    pointerItems = $$( itemSelector )
    
    pointerIndex = pointerItems.indexOf(pointerdown)
    pointerTopy = pointerdown.getBoundingClientRect().top
    pointerHeight = pointerdown.getBoundingClientRect().height
    pointerdown.setAttribute("selected",true)
    pointerdown.style.zIndex=10000

  })

  documenter.on("pointerup",function(e){
    if(pointerdown==null) return

    // hareket mesafesi
    let moveY = Math.abs(e.clientY - pointerdownY)

    // eğer drag sayılmayacak kadar küçükse click tetikle
    if(moveY < 5){
      pointerEvent?.target?.click()
    }

    pointerdown.removeAttribute("selected")
    let positions = repos(pointerItems).map(e=>e.item)
    pointerItems.map(e=>e.style.top=null);
    pointerItems.map(e=>{
      e.style.transform=null
      delete e.transformY
    });
    pointerdown.style.transform = null
    delete pointerdown.transformY
    pointerdown.style.zIndex = null
    pointerdown = null
    callback(positions)
  })

  documenter.on("pointermove,scroll",function(e){
    if(pointerdown==null) return
    const itemRectangles = pointerItems.map(item =>{
      item.rect = item.getBoundingClientRect()
      if(item.transformY) item.rect.top -= item.transformY
      return {item,rect:item.rect}
    });

    pointerdown.transformY = e.clientY - pointerdownY - pointerScrollY + $(parentSelector).scrollTop
    pointerdown.rect   = pointerdown.getBoundingClientRect()
    //pointerdown.rect.y -= pointerdown.transformY

    itemRectangles.sort((a, b) => a.rect.top - b.rect.top);
    window.pointerIndex = pointerIndex
    var BLOCK = 0;
    pointerItems.map((e,i)=>{
      if(e==pointerdown) return
      let top = 0
      if(e.rect.top>pointerdown.rect.top && i < pointerIndex){
        top = +pointerHeight + BLOCK
      }
      if( e.rect.top<pointerdown.rect.top && i > pointerIndex){
        top = -pointerHeight - BLOCK
      }
      e.style.transform = "translateY(" + top + "px)"
      e.transformY = top
    })
    pointerdown.style.transform = "translateY(" + (pointerdown.transformY) + "px)"
  })
}



//Sortable("[sortable]",".role","[sort-icon]",console.log)

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/Time.js
function time_string(unix_time) {
  const now = Date.now() / 1000; // Current time in Unix timestamp (seconds)
  const diff = now - unix_time; // Time difference in seconds
  // If the time difference is less than a minute
  if (diff < 60) {
    return 'şimdi';
  }
  
  // If the time difference is less than an hour
  if (diff < 3600) {
    const minutes = Math.floor(diff / 60);
    return minutes === 1 ? '1 dakika önce' : `${minutes} dakika önce`;
  }
  
  // If the time difference is less than a day
  if (diff < 86400) { // 24 hours in seconds
    const hours = Math.floor(diff / 3600);
    return hours === 1 ? '1 saat önce' : `${hours} saat önce`;
  }
  
  // If the time difference is less than a week
  if (diff < 604800) { // 7 days in seconds
    const days = Math.floor(diff / 86400);
    return days === 1 ? '1 gün önce' : `${days} gün önce`;
  }
  
  // If the time difference is less than a month
  if (diff < 2592000) { // 30 days in seconds
    const weeks = Math.floor(diff / 604800);
    return weeks === 1 ? '1 hafta önce' : `${weeks} hafta önce`;
  }
  
  // If the time difference is less than a year
  if (diff < 31536000) { // 365 days in seconds
    const months = Math.floor(diff / 2592000);
    return months === 1 ? '1 ay önce' : `${months} ay önce`;
  }
  
  // Otherwise return the specific date
  const date = new Date(unix_time * 1000); // Convert to milliseconds
  const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return date.toLocaleString('tr-TR', options); // Format for Turkish
}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/countdown.js
documenter.when("[countdown-second]",function(el){
  if(el["countdown-second"] == true) return
  el["countdown-second"] = true
  let value = parseInt(el.getAttribute("countdown-second"))
  el.innerHTML = value
  let interval = setInterval(()=>{
    if(value==0){
      if(el.getAttribute("on-countdown-second")){
        eval(el.getAttribute("on-countdown-second"))
      }
      return clearInterval(interval);
    }
    value--;
    el.innerHTML = value
  },1000)
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/icons.js
documenter.icons["email"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm640-480L501-453q-5 3-10.5 4.5T480-447q-5 0-10.5-1.5T459-453L160-640v400h640v-400ZM480-520l320-200H160l320 200ZM160-640v10-59 1-32 32-.5 58.5-10 400-400Z"/></svg>`
documenter.icons["call"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12ZM241-600l66-66-17-94h-89q5 41 14 81t26 79Zm358 358q39 17 79.5 27t81.5 13v-88l-94-19-67 67ZM241-600Zm358 358Z"></path></svg>'
documenter.icons["call-reject"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#F3B335"><path d="M792-52 570-274q-89 72-193.5 113T162-120q-24 0-33-12t-9-30v-162q0-14 9-24.5t23-13.5l138-28q11-2 27.5 3t24.5 13l94 94q18-11 39-25t37-27L56-788l56-56 736 736-56 56ZM360-244l-66-66-94 20v88q41-3 81-14t79-28Zm322-144-56-56q15-17 30.5-39t24.5-41l-97-98q-8-8-11-22.5t-1-23.5l26-140q3-14 13.5-23t24.5-9h162q18 0 30 12t12 30q0 110-42 214.5T682-388Zm36-212q17-39 26-79t14-81h-88l-18 94 66 66Zm0 0ZM360-244Z"/></svg>'
documenter.icons["block"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#F3B335"><path d="M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q54 0 104-17.5t92-50.5L228-676q-33 42-50.5 92T160-480q0 134 93 227t227 93Zm252-124q33-42 50.5-92T800-480q0-134-93-227t-227-93q-54 0-104 17.5T284-732l448 448Z"/></svg>'
documenter.icons["user"] = documenter.icons["profile"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#F3B335"><path d="M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v112H160Zm80-80h480v-32q0-11-5.5-20T700-306q-54-27-109-40.5T480-360q-56 0-111 13.5T260-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T560-640q0-33-23.5-56.5T480-720q-33 0-56.5 23.5T400-640q0 33 23.5 56.5T480-560Zm0-80Zm0 400Z"/></svg>'
documenter.icons["settings"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#FFFFFF"><path d="M433-80q-27 0-46.5-18T363-142l-9-66q-13-5-24.5-12T307-235l-62 26q-25 11-50 2t-39-32l-47-82q-14-23-8-49t27-43l53-40q-1-7-1-13.5v-27q0-6.5 1-13.5l-53-40q-21-17-27-43t8-49l47-82q14-23 39-32t50 2l62 26q11-8 23-15t24-12l9-66q4-26 23.5-44t46.5-18h94q27 0 46.5 18t23.5 44l9 66q13 5 24.5 12t22.5 15l62-26q25-11 50-2t39 32l47 82q14 23 8 49t-27 43l-53 40q1 7 1 13.5v27q0 6.5-2 13.5l53 40q21 17 27 43t-8 49l-48 82q-14 23-39 32t-50-2l-60-26q-11 8-23 15t-24 12l-9 66q-4 26-23.5 44T527-80h-94Zm7-80h79l14-106q31-8 57.5-23.5T639-327l99 41 39-68-86-65q5-14 7-29.5t2-31.5q0-16-2-31.5t-7-29.5l86-65-39-68-99 42q-22-23-48.5-38.5T533-694l-13-106h-79l-14 106q-31 8-57.5 23.5T321-633l-99-41-39 68 86 64q-5 15-7 30t-2 32q0 16 2 31t7 30l-86 65 39 68 99-42q22 23 48.5 38.5T427-266l13 106Zm42-180q58 0 99-41t41-99q0-58-41-99t-99-41q-59 0-99.5 41T342-480q0 58 40.5 99t99.5 41Zm-2-140Z"/></svg>'
documenter.icons["close"] = documenter.icons["times"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M480-424 284-228q-11 11-28 11t-28-11q-11-11-11-28t11-28l196-196-196-196q-11-11-11-28t11-28q11-11 28-11t28 11l196 196 196-196q11-11 28-11t28 11q11 11 11 28t-11 28L536-480l196 196q11 11 11 28t-11 28q-11 11-28 11t-28-11L480-424Z"/></svg>`
documenter.icons["refresh"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#F3B335"><path d="M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z"/></svg>'
documenter.icons["stream"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#F3B335"><path d="m380-340 280-180-280-180v360Zm-60 220v-80H160q-33 0-56.5-23.5T80-280v-480q0-33 23.5-56.5T160-840h640q33 0 56.5 23.5T880-760v480q0 33-23.5 56.5T800-200H640v80H320ZM160-280h640v-480H160v480Zm0 0v-480 480Z"/></svg>'
documenter.icons["qr"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M120-560v-240q0-17 11.5-28.5T160-840h240q17 0 28.5 11.5T440-800v240q0 17-11.5 28.5T400-520H160q-17 0-28.5-11.5T120-560Zm80-40h160v-160H200v160Zm-80 440v-240q0-17 11.5-28.5T160-440h240q17 0 28.5 11.5T440-400v240q0 17-11.5 28.5T400-120H160q-17 0-28.5-11.5T120-160Zm80-40h160v-160H200v160Zm320-360v-240q0-17 11.5-28.5T560-840h240q17 0 28.5 11.5T840-800v240q0 17-11.5 28.5T800-520H560q-17 0-28.5-11.5T520-560Zm80-40h160v-160H600v160Zm160 480v-80h80v80h-80ZM520-360v-80h80v80h-80Zm80 80v-80h80v80h-80Zm-80 80v-80h80v80h-80Zm80 80v-80h80v80h-80Zm80-80v-80h80v80h-80Zm0-160v-80h80v80h-80Zm80 80v-80h80v80h-80Z"/></svg>`
documenter.icons["person-add"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M720-520h-80q-17 0-28.5-11.5T600-560q0-17 11.5-28.5T640-600h80v-80q0-17 11.5-28.5T760-720q17 0 28.5 11.5T800-680v80h80q17 0 28.5 11.5T920-560q0 17-11.5 28.5T880-520h-80v80q0 17-11.5 28.5T760-400q-17 0-28.5-11.5T720-440v-80Zm-360 40q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM40-240v-32q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q66 0 130 15.5T616-378q29 15 46.5 43.5T680-272v32q0 33-23.5 56.5T600-160H120q-33 0-56.5-23.5T40-240Zm80 0h480v-32q0-11-5.5-20T580-306q-54-27-109-40.5T360-360q-56 0-111 13.5T140-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T440-640q0-33-23.5-56.5T360-720q-33 0-56.5 23.5T280-640q0 33 23.5 56.5T360-560Zm0-80Zm0 400Z"/></svg>`
documenter.icons["person-cancel"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="m780-523-56 55q-11 11-27.5 11.5T668-468q-11-11-11-28t11-28l55-56-55-55q-11-11-11-27.5t11-28.5q12-12 28.5-12t28.5 12l55 55 55-56q11-12 27.5-12t28.5 12q12 12 12 28.5T891-635l-55 55 56 56q12 12 11.5 28T891-468q-12 11-28 11.5T835-468l-55-55Zm-420 43q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM40-240v-32q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q66 0 130 15.5T616-378q29 15 46.5 43.5T680-272v32q0 33-23.5 56.5T600-160H120q-33 0-56.5-23.5T40-240Zm80 0h480v-32q0-11-5.5-20T580-306q-54-27-109-40.5T360-360q-56 0-111 13.5T140-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T440-640q0-33-23.5-56.5T360-720q-33 0-56.5 23.5T280-640q0 33 23.5 56.5T360-560Zm0-80Zm0 400Z"/></svg>`
documenter.icons["password"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#000000"><path d="M80-200v-80h800v80H80Zm46-242-52-30 34-60H40v-60h68l-34-58 52-30 34 58 34-58 52 30-34 58h68v60h-68l34 60-52 30-34-60-34 60Zm320 0-52-30 34-60h-68v-60h68l-34-58 52-30 34 58 34-58 52 30-34 58h68v60h-68l34 60-52 30-34-60-34 60Zm320 0-52-30 34-60h-68v-60h68l-34-58 52-30 34 58 34-58 52 30-34 58h68v60h-68l34 60-52 30-34-60-34 60Z"/></svg>'
documenter.icons["eye"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#000000"><path d="M480-320q75 0 127.5-52.5T660-500q0-75-52.5-127.5T480-680q-75 0-127.5 52.5T300-500q0 75 52.5 127.5T480-320Zm0-72q-45 0-76.5-31.5T372-500q0-45 31.5-76.5T480-608q45 0 76.5 31.5T588-500q0 45-31.5 76.5T480-392Zm0 192q-146 0-266-81.5T40-500q54-137 174-218.5T480-800q146 0 266 81.5T920-500q-54 137-174 218.5T480-200Zm0-300Zm0 220q113 0 207.5-59.5T832-500q-50-101-144.5-160.5T480-720q-113 0-207.5 59.5T128-500q50 101 144.5 160.5T480-280Z"/></svg>'
documenter.icons["copy"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#000000"><path d="M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z"/></svg>'
documenter.icons["devices"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#000000"><path d="M480-540ZM80-160v-80h400v80H80Zm120-120q-33 0-56.5-23.5T120-360v-360q0-33 23.5-56.5T200-800h560q33 0 56.5 23.5T840-720H200v360h280v80H200Zm600 40v-320H640v320h160Zm-180 80q-25 0-42.5-17.5T560-220v-360q0-25 17.5-42.5T620-640h200q25 0 42.5 17.5T880-580v360q0 25-17.5 42.5T820-160H620Zm100-300q13 0 21.5-9t8.5-21q0-13-8.5-21.5T720-520q-12 0-21 8.5t-9 21.5q0 12 9 21t21 9Zm0 60Z"/></svg>'
documenter.icons["visibility_lock"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M480-392q-45 0-76.5-31.5T372-500q0-45 31.5-76.5T480-608q45 0 76.5 31.5T588-500q0 45-31.5 76.5T480-392Zm0 192q-146 0-266-81.5T40-500q54-137 174-218.5T480-800q141 0 257.5 76T912-520h-91q-52-93-143-146.5T480-720q-113 0-207.5 59.5T128-500q50 101 144.5 160.5T480-280q20 0 40-2t40-6v81q-20 3-40 5t-40 2Zm0-120q22 0 42.5-5t38.5-14q5-50 31.5-90t67.5-64v-7q0-75-52.5-127.5T480-680q-75 0-127.5 52.5T300-500q0 75 52.5 127.5T480-320Zm-5-180Zm205 380q-17 0-28.5-11.5T640-160v-120q0-17 11.5-28.5T680-320v-40q0-33 23.5-56.5T760-440q33 0 56.5 23.5T840-360v40q17 0 28.5 11.5T880-280v120q0 17-11.5 28.5T840-120H680Zm40-200h80v-40q0-17-11.5-28.5T760-400q-17 0-28.5 11.5T720-360v40Z"/></svg>'
documenter.icons["user_key"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M120-160v-112q0-34 17.5-62.5T184-378q62-31 126-46.5T440-440q20 0 40 1.5t40 4.5q-4 58 21 109.5t73 84.5v80H120ZM760-40l-60-60v-186q-44-13-72-49.5T600-420q0-58 41-99t99-41q58 0 99 41t41 99q0 45-25.5 80T790-290l50 50-60 60 60 60-80 80ZM440-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm300 80q17 0 28.5-11.5T780-440q0-17-11.5-28.5T740-480q-17 0-28.5 11.5T700-440q0 17 11.5 28.5T740-400Z"/></svg>'
documenter.icons["key"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M280-415.39q-26.65 0-45.63-18.98-18.98-18.98-18.98-45.63 0-26.65 18.98-45.63 18.98-18.98 45.63-18.98 26.65 0 45.63 18.98 18.98 18.98 18.98 45.63 0 26.65-18.98 45.63-18.98 18.98-45.63 18.98ZM280-260q-91.67 0-155.83-64.14Q60-388.28 60-479.91q0-91.63 64.17-155.86Q188.33-700 280-700q64.31 0 116.31 33.19 52 33.2 79.38 86.81h345q7.07 0 13.69 2.62 6.62 2.61 12.23 8.23l63.85 63.84q5.62 5.62 7.92 11.9 2.31 6.28 2.31 13.46 0 7.18-2.31 13.41-2.3 6.23-7.92 11.85L804.62-349.23q-4.5 4.65-10.79 7.44-6.29 2.79-12.52 3.4-6.23.62-12.46-1.19T757-345.62l-49.31-37.07-55.84 41.46q-4.62 3.61-9.85 5.23-5.23 1.61-10.85 1.61-5.61 0-11.15-1.8-5.54-1.81-10.15-5.04L553.46-380h-77.77q-27.38 53.23-79.38 86.61Q344.31-260 280-260Zm0-60q57.54 0 99.65-34.77 42.12-34.77 54.97-85.23h137.69l57.61 39.85q-.38 0-.19.3.19.31.19-.3l78.16-57.16L776-405.38v-.2.2L850.62-480h-.31.31l-40-40v-.31.31h-376q-12.85-50.46-54.97-85.23Q337.54-640 280-640q-66 0-113 47t-47 113q0 66 47 113t113 47Z"/></svg>`
documenter.icons["plus"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M440-440H240q-17 0-28.5-11.5T200-480q0-17 11.5-28.5T240-520h200v-200q0-17 11.5-28.5T480-760q17 0 28.5 11.5T520-720v200h200q17 0 28.5 11.5T760-480q0 17-11.5 28.5T720-440H520v200q0 17-11.5 28.5T480-200q-17 0-28.5-11.5T440-240v-200Z"/></svg>`
documenter.icons["speaker"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M560-131v-82q90-26 145-100t55-168q0-94-55-168T560-749v-82q124 28 202 125.5T840-481q0 127-78 224.5T560-131ZM120-360v-240h160l200-200v640L280-360H120Zm440 40v-322q47 22 73.5 66t26.5 96q0 51-26.5 94.5T560-320ZM400-606l-86 86H200v80h114l86 86v-252ZM300-480Z"/></svg>'
documenter.icons["hashtag"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="m240-160 40-160H120l20-80h160l40-160H180l20-80h160l40-160h80l-40 160h160l40-160h80l-40 160h160l-20 80H660l-40 160h160l-20 80H600l-40 160h-80l40-160H360l-40 160h-80Zm140-240h160l40-160H420l-40 160Z"/></svg>'
documenter.icons["computer"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M320-120v-80h80v-80H160q-33 0-56.5-23.5T80-360v-400q0-33 23.5-56.5T160-840h640q33 0 56.5 23.5T880-760v400q0 33-23.5 56.5T800-280H560v80h80v80H320ZM160-360h640v-400H160v400Zm0 0v-400 400Z"/></svg>'
documenter.icons["double_arrow_down"] = '<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M480-200 240-440l56-56 184 183 184-183 56 56-240 240Zm0-240L240-680l56-56 184 183 184-183 56 56-240 240Z"/></svg>'
documenter.icons["share"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M680-80q-50 0-85-35t-35-85q0-6 3-28L282-392q-16 15-37 23.5t-45 8.5q-50 0-85-35t-35-85q0-50 35-85t85-35q24 0 45 8.5t37 23.5l281-164q-2-7-2.5-13.5T560-760q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35q-24 0-45-8.5T598-672L317-508q2 7 2.5 13.5t.5 14.5q0 8-.5 14.5T317-452l281 164q16-15 37-23.5t45-8.5q50 0 85 35t35 85q0 50-35 85t-85 35Zm0-80q17 0 28.5-11.5T720-200q0-17-11.5-28.5T680-240q-17 0-28.5 11.5T640-200q0 17 11.5 28.5T680-160ZM200-440q17 0 28.5-11.5T240-480q0-17-11.5-28.5T200-520q-17 0-28.5 11.5T160-480q0 17 11.5 28.5T200-440Zm480-280q17 0 28.5-11.5T720-760q0-17-11.5-28.5T680-800q-17 0-28.5 11.5T640-760q0 17 11.5 28.5T680-720Zm0 520ZM200-480Zm480-280Z"></path></svg>`
documenter.icons["search"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z"/></svg>`
documenter.icons["build"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M355.38-380q-91.53 0-155.76-64.23-64.24-64.23-64.24-155.77 0-13.08 1.85-26.54 1.85-13.46 5.23-26.08 2.69-8.46 8.27-12.3 5.58-3.85 13.04-5.85 7.46-2 14.65.12 7.2 2.11 12.89 7.8l108.07 106.54 99.7-99.69-105.77-106.54q-5.69-5.69-7.81-13.27-2.12-7.57-.12-15.04 2-7.46 6.24-13.03 4.23-5.58 11.92-8.27 12.61-4.16 25.69-6 13.08-1.85 26.15-1.85 91.54 0 155.77 64.23T575.38-600q0 27.62-5.53 50.81-5.54 23.19-16.62 43.96L786-272.92q21.31 21.3 21.31 51.77 0 30.46-21.31 51.77-21.31 21.3-51.77 21.3-30.46 0-51.77-21.54L450.15-402.15q-22.3 10.3-45.5 16.23-23.19 5.92-49.27 5.92Z"/></svg>`
documenter.icons["favorite"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M479.23-196.23q-11.69 0-23.11-4.23-11.43-4.23-20.12-12.92l-45.92-41.47q-106.77-97-188.43-188.65Q120-535.15 120-634q0-76.31 51.85-128.15Q223.69-814 300-814q43.77 0 91.15 22.12 47.39 22.11 88.85 83.42 41.46-61.31 88.85-83.42Q616.23-814 660-814q76.31 0 128.15 51.85Q840-710.31 840-634q0 101.15-85 194.46T568.92-254.62l-45.69 41.24q-8.69 8.69-20.5 12.92t-23.5 4.23Z"/></svg>`
documenter.icons["more"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M249.23-420q-24.75 0-42.37-17.63-17.63-17.62-17.63-42.37 0-24.75 17.63-42.37Q224.48-540 249.23-540q24.75 0 42.38 17.63 17.62 17.62 17.62 42.37 0 24.75-17.62 42.37Q273.98-420 249.23-420ZM480-420q-24.75 0-42.37-17.63Q420-455.25 420-480q0-24.75 17.63-42.37Q455.25-540 480-540q24.75 0 42.37 17.63Q540-504.75 540-480q0 24.75-17.63 42.37Q504.75-420 480-420Zm230.77 0q-24.75 0-42.38-17.63-17.62-17.62-17.62-42.37 0-24.75 17.62-42.37Q686.02-540 710.77-540q24.75 0 42.37 17.63 17.63 17.62 17.63 42.37 0 24.75-17.63 42.37Q735.52-420 710.77-420Z"/></svg>`
documenter.icons["check"] = documenter.icons["success"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="m382-354 339-339q12-12 28-12t28 12q12 12 12 28.5T777-636L410-268q-12 12-28 12t-28-12L182-440q-12-12-11.5-28.5T183-497q12-12 28.5-12t28.5 12l142 143Z"/></svg>`
documenter.icons["edit"] = documenter.icons["update"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M200-200h57l391-391-57-57-391 391v57Zm-40 80q-17 0-28.5-11.5T120-160v-97q0-16 6-30.5t17-25.5l505-504q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L313-143q-11 11-25.5 17t-30.5 6h-97Zm600-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z"/></svg>`
documenter.icons['remove'] = documenter.icons['delete'] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M280-120q-33 0-56.5-23.5T200-200v-520q-17 0-28.5-11.5T160-760q0-17 11.5-28.5T200-800h160q0-17 11.5-28.5T400-840h160q17 0 28.5 11.5T600-800h160q17 0 28.5 11.5T800-760q0 17-11.5 28.5T760-720v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520Zm-400 0v520-520Zm200 316 76 76q11 11 28 11t28-11q11-11 11-28t-11-28l-76-76 76-76q11-11 11-28t-11-28q-11-11-28-11t-28 11l-76 76-76-76q-11-11-28-11t-28 11q-11 11-11 28t11 28l76 76-76 76q-11 11-11 28t11 28q11 11 28 11t28-11l76-76Z"/></svg>`
documenter.icons['power'] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-73 24.5-138.5T172-736q11-14 26.5-13t26.5 11q11 10 14.5 26T229-679q-32 41-50.5 91.5T160-480q0 134 93 227t227 93q134 0 227-93t93-227q0-57-18.5-107.5T731-679q-14-17-10.5-33t14.5-26q11-10 26.5-11t26.5 13q43 52 67.5 117.5T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-360q-17 0-28.5-11.5T440-480v-360q0-17 11.5-28.5T480-880q17 0 28.5 11.5T520-840v360q0 17-11.5 28.5T480-440Z"/></svg>`
documenter.icons['info'] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M480-280q17 0 28.5-11.5T520-320v-160q0-17-11.5-28.5T480-520q-17 0-28.5 11.5T440-480v160q0 17 11.5 28.5T480-280Zm0-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z"/></svg>`
documenter.icons['help'] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M478-240q21 0 35.5-14.5T528-290q0-21-14.5-35.5T478-340q-21 0-35.5 14.5T428-290q0 21 14.5 35.5T478-240Zm2 160q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Zm4-172q25 0 43.5 16t18.5 40q0 22-13.5 39T502-525q-23 20-40.5 44T444-427q0 14 10.5 23.5T479-394q15 0 25.5-10t13.5-25q4-21 18-37.5t30-31.5q23-22 39.5-48t16.5-58q0-51-41.5-83.5T484-720q-38 0-72.5 16T359-655q-7 12-4.5 25.5T368-609q14 8 29 5t25-17q11-15 27.5-23t34.5-8Z"/></svg>`
documenter.icons["dangerous"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M363-120q-16 0-30.5-6T307-143L143-307q-11-11-17-25.5t-6-30.5v-234q0-16 6-30.5t17-25.5l164-164q11-11 25.5-17t30.5-6h234q16 0 30.5 6t25.5 17l164 164q11 11 17 25.5t6 30.5v234q0 16-6 30.5T817-307L653-143q-11 11-25.5 17t-30.5 6H363Zm1-80h232l164-164v-232L596-760H364L200-596v232l164 164Zm116-224 86 86q11 11 28 11t28-11q11-11 11-28t-11-28l-86-86 86-86q11-11 11-28t-11-28q-11-11-28-11t-28 11l-86 86-86-86q-11-11-28-11t-28 11q-11 11-11 28t11 28l86 86-86 86q-11 11-11 28t11 28q11 11 28 11t28-11l86-86Zm0-56Z"/></svg>`
documenter.icons["waiting"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M320-160h320v-120q0-66-47-113t-113-47q-66 0-113 47t-47 113v120Zm160-360q66 0 113-47t47-113v-120H320v120q0 66 47 113t113 47ZM200-80q-17 0-28.5-11.5T160-120q0-17 11.5-28.5T200-160h40v-120q0-61 28.5-114.5T348-480q-51-32-79.5-85.5T240-680v-120h-40q-17 0-28.5-11.5T160-840q0-17 11.5-28.5T200-880h560q17 0 28.5 11.5T800-840q0 17-11.5 28.5T760-800h-40v120q0 61-28.5 114.5T612-480q51 32 79.5 85.5T720-280v120h40q17 0 28.5 11.5T800-120q0 17-11.5 28.5T760-80H200Z"/></svg>`
documenter.icons["star"]    = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M480-269 314-169q-11 7-23 6t-21-8q-9-7-14-17.5t-2-23.5l44-189-147-127q-10-9-12.5-20.5T140-571q4-11 12-18t22-9l194-17 75-178q5-12 15.5-18t21.5-6q11 0 21.5 6t15.5 18l75 178 194 17q14 2 22 9t12 18q4 11 1.5 22.5T809-528L662-401l44 189q3 13-2 23.5T690-171q-9 7-21 8t-23-6L480-269Z"/></svg>`
documenter.icons["verify"]  = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M480-60q-13 0-25-4t-23-12L192-256q-15-11-23.5-28t-8.5-36v-480q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v480q0 19-8.5 36T768-256L528-76q-11 8-23 12t-25 4Zm0-80 240-180v-480H240v480l240 180Zm-42-334-56-56q-12-12-28-11.5T326-530q-12 12-12.5 28.5T325-473l85 85q12 12 28 12t28-12l170-170q12-12 11.5-28T636-614q-12-12-28.5-12.5T579-615L438-474Zm42-326H240h480-240Z"/></svg>`
documenter.icons["play"]    = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M320-273v-414q0-17 12-28.5t28-11.5q5 0 10.5 1.5T381-721l326 207q9 6 13.5 15t4.5 19q0 10-4.5 19T707-446L381-239q-5 3-10.5 4.5T360-233q-16 0-28-11.5T320-273Z"/></svg>`
documenter.icons["send"]    = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="m480-521.23 102.31 102.31q8.21 8.3 20.53 8.3 12.31 0 21.24-8.3 9.3-8.93 9.11-21.39-.19-12.46-9.11-21.38L505.31-580.46q-10.85-10.85-25.31-10.85-14.46 0-25.31 10.85L335.31-461.08q-8.92 8.93-8.81 21.08.12 12.15 9.42 21.08 8.93 8.3 21.08 8.42 12.15.11 21.08-8.81L480-521.23Zm.07 421.23q-78.84 0-148.21-29.92t-120.68-81.21q-51.31-51.29-81.25-120.63Q100-401.1 100-479.93q0-78.84 29.92-148.21t81.21-120.68q51.29-51.31 120.63-81.25Q401.1-860 479.93-860q78.84 0 148.21 29.92t120.68 81.21q51.31 51.29 81.25 120.63Q860-558.9 860-480.07q0 78.84-29.92 148.21t-81.21 120.68q-51.29 51.31-120.63 81.25Q558.9-100 480.07-100Zm-.07-60q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z"/></svg>`
documenter.icons['send-message'] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M176-183q-20 8-38-3.5T120-220v-180l320-80-320-80v-180q0-22 18-33.5t38-3.5l616 260q25 11 25 37t-25 37L176-183Z"></path></svg>`

documenter.icons['logout']  = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M212.31-140Q182-140 161-161q-21-21-21-51.31v-535.38Q140-778 161-799q21-21 51.31-21h238.08q12.76 0 21.38 8.62 8.61 8.61 8.61 21.38t-8.61 21.38q-8.62 8.62-21.38 8.62H212.31q-4.62 0-8.46 3.85-3.85 3.84-3.85 8.46v535.38q0 4.62 3.85 8.46 3.84 3.85 8.46 3.85h238.08q12.76 0 21.38 8.62 8.61 8.61 8.61 21.38t-8.61 21.38q-8.62 8.62-21.38 8.62H212.31Zm492.38-310H393.85q-12.77 0-21.39-8.62-8.61-8.61-8.61-21.38t8.61-21.38q8.62-8.62 21.39-8.62h310.84l-76.92-76.92q-8.31-8.31-8.5-20.27-.19-11.96 8.5-21.27 8.69-9.31 21.08-9.62 12.38-.3 21.69 9l123.77 123.77q10.84 10.85 10.84 25.31 0 14.46-10.84 25.31L670.54-330.92q-8.92 8.92-21.19 8.8-12.27-.11-21.58-9.42-8.69-9.31-8.38-21.38.3-12.08 9-20.77l76.3-76.31Z"/></svg>`
documenter.icons['download'] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M480-337q-8 0-15-2.5t-13-8.5L308-492q-12-12-11.5-28t11.5-28q12-12 28.5-12.5T365-549l75 75v-286q0-17 11.5-28.5T480-800q17 0 28.5 11.5T520-760v286l75-75q12-12 28.5-11.5T652-548q11 12 11.5 28T652-492L508-348q-6 6-13 8.5t-15 2.5ZM240-160q-33 0-56.5-23.5T160-240v-80q0-17 11.5-28.5T200-360q17 0 28.5 11.5T240-320v80h480v-80q0-17 11.5-28.5T760-360q17 0 28.5 11.5T800-320v80q0 33-23.5 56.5T720-160H240Z"/></svg>`
documenter.icons["notification"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M160-200v-80h80v-280q0-83 50-147.5T420-792v-28q0-25 17.5-42.5T480-880q25 0 42.5 17.5T540-820v28q80 20 130 84.5T720-560v280h80v80H160Zm320-300Zm0 420q-33 0-56.5-23.5T400-160h160q0 33-23.5 56.5T480-80ZM320-280h320v-280q0-66-47-113t-113-47q-66 0-113 47t-47 113v280Z"></path></svg>`
documenter.icons["language"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 31.5-155.5t86-127Q252-817 325-848.5T480-880q83 0 155.5 31.5t127 86q54.5 54.5 86 127T880-480q0 82-31.5 155t-86 127.5q-54.5 54.5-127 86T480-80Zm0-82q26-36 45-75t31-83H404q12 44 31 83t45 75Zm-104-16q-18-33-31.5-68.5T322-320H204q29 50 72.5 87t99.5 55Zm208 0q56-18 99.5-55t72.5-87H638q-9 38-22.5 73.5T584-178ZM170-400h136q-3-20-4.5-39.5T300-480q0-21 1.5-40.5T306-560H170q-5 20-7.5 39.5T160-480q0 21 2.5 40.5T170-400Zm216 0h188q3-20 4.5-39.5T580-480q0-21-1.5-40.5T574-560H386q-3 20-4.5 39.5T380-480q0 21 1.5 40.5T386-400Zm268 0h136q5-20 7.5-39.5T800-480q0-21-2.5-40.5T790-560H654q3 20 4.5 39.5T660-480q0 21-1.5 40.5T654-400Zm-16-240h118q-29-50-72.5-87T584-782q18 33 31.5 68.5T638-640Zm-234 0h152q-12-44-31-83t-45-75q-26 36-45 75t-31 83Zm-200 0h118q9-38 22.5-73.5T376-782q-56 18-99.5 55T204-640Z"/></svg>`
documenter.icons["console"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#8884"><path d="M520-160q-17 0-28.5-11.5T480-200q0-17 11.5-28.5T520-240h240q17 0 28.5 11.5T800-200q0 17-11.5 28.5T760-160H520ZM347-560 192-715q-12-12-12-28.5t12-28.5q12-12 28-12t28 12l184 184q12 12 12 28t-12 28L248-348q-12 12-28 12t-28-12q-12-12-12-28.5t12-28.5l155-155Z"/></svg>`
documenter.icons["shortcuts"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#FFFFFF"><path d="M160-200q-33 0-56.5-23.5T80-280v-400q0-33 23.5-56.5T160-760h640q33 0 56.5 23.5T880-680v400q0 33-23.5 56.5T800-200H160Zm0-80h640v-400H160v400Zm200-40h240q17 0 28.5-11.5T640-360q0-17-11.5-28.5T600-400H360q-17 0-28.5 11.5T320-360q0 17 11.5 28.5T360-320Zm-200 40v-400 400Zm108.5-291.5Q280-583 280-600t-11.5-28.5Q257-640 240-640t-28.5 11.5Q200-617 200-600t11.5 28.5Q223-560 240-560t28.5-11.5Zm120 0Q400-583 400-600t-11.5-28.5Q377-640 360-640t-28.5 11.5Q320-617 320-600t11.5 28.5Q343-560 360-560t28.5-11.5Zm120 0Q520-583 520-600t-11.5-28.5Q497-640 480-640t-28.5 11.5Q440-617 440-600t11.5 28.5Q463-560 480-560t28.5-11.5Zm120 0Q640-583 640-600t-11.5-28.5Q617-640 600-640t-28.5 11.5Q560-617 560-600t11.5 28.5Q583-560 600-560t28.5-11.5Zm120 0Q760-583 760-600t-11.5-28.5Q737-640 720-640t-28.5 11.5Q680-617 680-600t11.5 28.5Q703-560 720-560t28.5-11.5Zm-480 120Q280-463 280-480t-11.5-28.5Q257-520 240-520t-28.5 11.5Q200-497 200-480t11.5 28.5Q223-440 240-440t28.5-11.5Zm120 0Q400-463 400-480t-11.5-28.5Q377-520 360-520t-28.5 11.5Q320-497 320-480t11.5 28.5Q343-440 360-440t28.5-11.5Zm120 0Q520-463 520-480t-11.5-28.5Q497-520 480-520t-28.5 11.5Q440-497 440-480t11.5 28.5Q463-440 480-440t28.5-11.5Zm120 0Q640-463 640-480t-11.5-28.5Q617-520 600-520t-28.5 11.5Q560-497 560-480t11.5 28.5Q583-440 600-440t28.5-11.5Zm120 0Q760-463 760-480t-11.5-28.5Q737-520 720-520t-28.5 11.5Q680-497 680-480t11.5 28.5Q703-440 720-440t28.5-11.5Z"/></svg>`


documenter.icons["socials"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#B7B7B7"><path d="M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480v58q0 59-40.5 100.5T740-280q-35 0-66-15t-52-43q-29 29-65.5 43.5T480-280q-83 0-141.5-58.5T280-480q0-83 58.5-141.5T480-680q83 0 141.5 58.5T680-480v58q0 26 17 44t43 18q26 0 43-18t17-44v-58q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93h160q17 0 28.5 11.5T680-120q0 17-11.5 28.5T640-80H480Zm0-280q50 0 85-35t35-85q0-50-35-85t-85-35q-50 0-85 35t-35 85q0 50 35 85t85 35Z"/></svg>`
documenter.icons["youtube"] = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm4.441 16.892c-2.102.144-6.784.144-8.883 0-2.276-.156-2.541-1.27-2.558-4.892.017-3.629.285-4.736 2.558-4.892 2.099-.144 6.782-.144 8.883 0 2.277.156 2.541 1.27 2.559 4.892-.018 3.629-.285 4.736-2.559 4.892zm-6.441-7.234l4.917 2.338-4.917 2.346v-4.684z"/></svg>'
documenter.icons["steam"] = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M24 12c0 6.627-5.373 12-12 12-5.782 0-10.608-4.091-11.744-9.537l4.764 2.003c.285 1.441 1.56 2.547 3.115 2.534 1.723-.017 3.105-1.414 3.116-3.129l.007-.003 3.602-2.684c2.304.024 4.14-1.833 4.14-4.091 0-2.26-1.834-4.093-4.093-4.093-2.234 0-4.048 1.791-4.09 4.015l-2.64 3.693c-.668-.014-1.269.169-1.791.51l-6.294-2.646c.708-5.953 5.765-10.572 11.908-10.572 6.627 0 12 5.373 12 12zm-16.577 5.477l-1.544-.649c.38.858 1.236 1.461 2.249 1.457 1.346-.012 2.422-1.11 2.41-2.455-.012-1.329-1.104-2.41-2.432-2.41-.287.001-.57.05-.86.16l1.542.648c.898.378 1.319 1.411.941 2.308-.376.896-1.409 1.318-2.306.941zm7.484-5.602c-1.533 0-2.781-1.249-2.781-2.782 0-1.534 1.248-2.782 2.781-2.782 1.534 0 2.781 1.248 2.781 2.782 0 1.533-1.247 2.782-2.781 2.782zm0-.682c1.159 0 2.1-.942 2.1-2.101 0-1.158-.94-2.102-2.1-2.102s-2.102.943-2.102 2.102c.001 1.159.943 2.101 2.102 2.101z"/></svg>'
documenter.icons["instagram"] = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M14.829 6.302c-.738-.034-.96-.04-2.829-.04s-2.09.007-2.828.04c-1.899.087-2.783.986-2.87 2.87-.033.738-.041.959-.041 2.828s.008 2.09.041 2.829c.087 1.879.967 2.783 2.87 2.87.737.033.959.041 2.828.041 1.87 0 2.091-.007 2.829-.041 1.899-.086 2.782-.988 2.87-2.87.033-.738.04-.96.04-2.829s-.007-2.09-.04-2.828c-.088-1.883-.973-2.783-2.87-2.87zm-2.829 9.293c-1.985 0-3.595-1.609-3.595-3.595 0-1.985 1.61-3.594 3.595-3.594s3.595 1.609 3.595 3.594c0 1.985-1.61 3.595-3.595 3.595zm3.737-6.491c-.464 0-.84-.376-.84-.84 0-.464.376-.84.84-.84.464 0 .84.376.84.84 0 .463-.376.84-.84.84zm-1.404 2.896c0 1.289-1.045 2.333-2.333 2.333s-2.333-1.044-2.333-2.333c0-1.289 1.045-2.333 2.333-2.333s2.333 1.044 2.333 2.333zm-2.333-12c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm6.958 14.886c-.115 2.545-1.532 3.955-4.071 4.072-.747.034-.986.042-2.887.042s-2.139-.008-2.886-.042c-2.544-.117-3.955-1.529-4.072-4.072-.034-.746-.042-.985-.042-2.886 0-1.901.008-2.139.042-2.886.117-2.544 1.529-3.955 4.072-4.071.747-.035.985-.043 2.886-.043s2.14.008 2.887.043c2.545.117 3.957 1.532 4.071 4.071.034.747.042.985.042 2.886 0 1.901-.008 2.14-.042 2.886z"/></svg>'
documenter.icons["twitch"] = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M10.224 17.806l1.776-1.776h3.343l2.09-2.09v-6.686h-10.03v8.776h2.821v1.776zm3.866-8.149h1.254v3.653h-1.254v-3.653zm-3.344 0h1.254v3.653h-1.254v-3.653zm1.254-9.657c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm6.687 14.567l-3.657 3.657h-2.716l-1.777 1.776h-1.88v-1.776h-3.344v-9.821l.941-2.403h12.433v8.567z"/></svg>'
documenter.icons["twitter"] = documenter.icons["x"] = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm6.066 9.645c.183 4.04-2.83 8.544-8.164 8.544-1.622 0-3.131-.476-4.402-1.291 1.524.18 3.045-.244 4.252-1.189-1.256-.023-2.317-.854-2.684-1.995.451.086.895.061 1.298-.049-1.381-.278-2.335-1.522-2.304-2.853.388.215.83.344 1.301.359-1.279-.855-1.641-2.544-.889-3.835 1.416 1.738 3.533 2.881 5.92 3.001-.419-1.796.944-3.527 2.799-3.527.825 0 1.572.349 2.096.907.654-.128 1.27-.368 1.824-.697-.215.671-.67 1.233-1.263 1.589.581-.07 1.135-.224 1.649-.453-.384.578-.87 1.084-1.433 1.489z"/></svg>'
documenter.icons["github"] = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm2.218 18.616c-.354.069-.468-.149-.468-.336v-1.921c0-.653-.229-1.079-.481-1.296 1.56-.173 3.198-.765 3.198-3.454 0-.765-.273-1.389-.721-1.879.072-.177.312-.889-.069-1.853 0 0-.587-.188-1.923.717-.561-.154-1.159-.231-1.754-.234-.595.003-1.193.08-1.753.235-1.337-.905-1.925-.717-1.925-.717-.379.964-.14 1.676-.067 1.852-.448.49-.722 1.114-.722 1.879 0 2.682 1.634 3.282 3.189 3.459-.2.175-.381.483-.444.936-.4.179-1.413.488-2.037-.582 0 0-.37-.672-1.073-.722 0 0-.683-.009-.048.426 0 0 .46.215.777 1.024 0 0 .405 1.25 2.353.826v1.303c0 .185-.113.402-.462.337-2.782-.925-4.788-3.549-4.788-6.641 0-3.867 3.135-7 7-7s7 3.133 7 7c0 3.091-2.003 5.715-4.782 6.641z"/></svg>'
documenter.icons["linkedin"] = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm-2 16h-2v-6h2v6zm-1-6.891c-.607 0-1.1-.496-1.1-1.109 0-.612.492-1.109 1.1-1.109s1.1.497 1.1 1.109c0 .613-.493 1.109-1.1 1.109zm8 6.891h-1.998v-2.861c0-1.881-2.002-1.722-2.002 0v2.861h-2v-6h2v1.093c.872-1.616 4-1.736 4 1.548v3.359z"/></svg>'
documenter.icons["facebook"] = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm3 8h-1.35c-.538 0-.65.221-.65.778v1.222h2l-.209 2h-1.791v7h-3v-7h-2v-2h2v-2.308c0-1.769.931-2.692 3.029-2.692h1.971v3z"/></svg>'
documenter.icons["kick"] = '<svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="341.333" height="341.333" viewBox="0 0 256 256"><path d="M109 1.5C9.9 15.15-34.9 138.6 32.3 212.75c79.3 87.5 223.15 32.9 223.15-84.75 0-78.85-67.7-137.35-146.45-126.5zm3 71.5v16h16V73h14.9l.3-7.75.3-7.75 23.25-.25 23.25-.3v46.95l-7.75.3-7.75.3-.3 7.75-.3 7.75H159v16h15v15h16v47h-47v-16h-15v-15h-16v31H65v-69.85c0-38.4.3-70.1.65-70.5.4-.35 10.95-.65 23.5-.65H112v16z"/></svg>'
documenter.icons["tiktok"] = '<svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="341.333" height="341.333" viewBox="0 0 256 256"><path d="M109 1.5C9.9 15.15-34.9 138.6 32.3 212.75c79.3 87.5 223.15 32.9 223.15-84.75 0-78.85-67.7-137.35-146.45-126.5zm47.95 53.05c4.4 13.5 14.45 22.25 29.3 25.5L192 81.3v31.75l-2.75-.65c-7.7-1.7-10.65-2.7-16.7-5.5-3.6-1.7-6.8-3.5-7.1-4-1.85-2.95-2.3 2.25-2.65 30.85-.55 39.25-1.85 44.2-14.75 57.35-39.45 40.05-103.95-6.25-79.4-56.95 8.1-16.75 30.05-29.2 47.1-26.65l4.25.6v25.55l-6.25-.05c-24.2-.2-33.05 31.55-11.9 42.6 13.2 6.9 29.55.1 33.05-13.7.75-2.95 1.1-22.45 1.1-59V48.95l9.65.25 9.65.3 1.65 5.05z"/></svg>'
documenter.icons["website"] = '<svg version="1.0" xmlns="http://www.w3.org/2000/svg" width="341.333" height="341.333" viewBox="0 0 128 128"><g transform="translate(0.000000,128.000000) scale(0.100000,-0.100000)"><path d="M520 1270 c-182 -33 -362 -169 -448 -340 -95 -190 -96 -389 0 -580 105 -210 332 -350 568 -350 348 0 640 292 640 640 0 396 -367 699 -760 630z m-270 -591 l17 -43 12 37 c7 21 19 44 27 52 14 14 44 11 44 -5 0 -4 7 -25 16 -46 l17 -39 14 43 c17 48 44 69 62 48 9 -11 6 -29 -14 -79 -15 -36 -33 -71 -40 -77 -23 -19 -49 -7 -64 28 -18 40 -24 40 -38 2 -13 -33 -38 -48 -60 -34 -17 10 -63 118 -63 145 0 20 19 30 39 19 8 -4 22 -27 31 -51z m320 0 l17 -43 12 37 c7 21 19 44 27 52 14 14 44 11 44 -5 0 -4 7 -25 16 -46 l17 -39 14 43 c17 48 44 69 62 48 9 -11 6 -29 -14 -79 -15 -36 -33 -71 -40 -77 -23 -19 -49 -7 -64 28 -18 40 -24 40 -38 2 -13 -33 -38 -48 -60 -34 -17 10 -63 118 -63 145 0 20 19 30 39 19 8 -4 22 -27 31 -51z m320 0 l17 -43 12 37 c7 21 19 44 27 52 14 14 44 11 44 -5 0 -4 7 -25 16 -46 l17 -39 14 43 c17 48 44 69 62 48 9 -11 6 -29 -14 -79 -15 -36 -33 -71 -40 -77 -23 -19 -49 -7 -64 28 -18 40 -24 40 -38 2 -13 -33 -38 -48 -60 -34 -17 10 -63 118 -63 145 0 20 19 30 39 19 8 -4 22 -27 31 -51z"/></g></svg>'

 

documenter.icons["chrome"] = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 48 48" height="48" width="48"><defs><linearGradient id="a" x1="3.2173" y1="15" x2="44.7812" y2="15" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d93025"/><stop offset="1" stop-color="#ea4335"/></linearGradient><linearGradient id="b" x1="20.7219" y1="47.6791" x2="41.5039" y2="11.6837" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fcc934"/><stop offset="1" stop-color="#fbbc04"/></linearGradient><linearGradient id="c" x1="26.5981" y1="46.5015" x2="5.8161" y2="10.506" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1e8e3e"/><stop offset="1" stop-color="#34a853"/></linearGradient></defs><circle cx="24" cy="23.9947" r="12" style="fill:#fff"/><path d="M3.2154,36A24,24,0,1,0,12,3.2154,24,24,0,0,0,3.2154,36ZM34.3923,18A12,12,0,1,1,18,13.6077,12,12,0,0,1,34.3923,18Z" style="fill:none"/><path d="M24,12H44.7812a23.9939,23.9939,0,0,0-41.5639.0029L13.6079,30l.0093-.0024A11.9852,11.9852,0,0,1,24,12Z" style="fill:url(#a)"/><circle cx="24" cy="24" r="9.5" style="fill:#1a73e8"/><path d="M34.3913,30.0029,24.0007,48A23.994,23.994,0,0,0,44.78,12.0031H23.9989l-.0025.0093A11.985,11.985,0,0,1,34.3913,30.0029Z" style="fill:url(#b)"/><path d="M13.6086,30.0031,3.218,12.006A23.994,23.994,0,0,0,24.0025,48L34.3931,30.0029l-.0067-.0068a11.9852,11.9852,0,0,1-20.7778.007Z" style="fill:url(#c)"/></svg>'
documenter.icons["safari"] = '<svg version="1.2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">	<title>safari</title>	<defs>		<image  width="64" height="64" id="safari-image" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IB2cksfwAAES9JREFUeJzNm3lwVNeVxu1xJTWp2JNJpWaSVKqmav6Zf6gklbHjHQMGDAiCMBbIbALMJjDIJuz7EhZjjIQ3HBYHY2PAgG1sIyUgEGBWCRiEEKsQQmhBUnertbTUEhKcOb/b/Vq9CYRoyVHVV7r33HvP+b7z7r3vvqenh0TkobbEpUuXHrty5cqgnJycBfr7r5cvX96lOK72vIsXL9YAythoo4+37yDGtjW/NnF6/fr1X6uASSooVUXUaV1u3rwpNptNnE6nVFdXi9vtloaGBgPK2GijD30Zw1h84Auf/+wJeASiSjpDcfvGjRtSXl4ut27dkjt37rQKjMUHvvCJb2IQ658qATplB+pUzrl27ZpUVlZKY2NjgJCahjuS6WiUAzcbZNeNW/LJ1XpZfaFOFp31gDI22uhDX8b4+8AnvolBLGL+4AlQEp24KlevXpWKiooAwo6627KvqEFWnquTUUdqZcTh+wNjGIsPfPn7JhYxiQ2Hdk9Abm7uzzQ4m5k4HA65fdtD8LbicEmDLPw/t4z4vkaGh8GEY7W+8pSMWoNwbf7AFz7xfdubBGISGw5wgVO7JECn3/8oLhcWFgZM9SxHg8w96ZbhB2tC4G9fkVkn8Xp1KS/PdBtQxkZbuDHBvojlvzTgAie4tWkCdP29dP78+fKysjJzBcC1ygZ5S0XEHajxYdQhvbrHa331JJ3KIw96ygtPuSXhmKdt2Rm3AWVstFGmL2Os8fjCp38MYhLb4gEnuMGxTRKg0+xNzXAD688K+l1evcSl1ciw/UpKMdxbHqG/V2fV+eoL9aol6BWmPO5Qrbx2wGNfetptQBkbbZTpy5hhXp/4GuH1RZ1YJqaW4WDxgRsc4RrRBKjDv+jtR2pra02guobbskav0NB9NT4gYOWZJtu8DLdM/L7WlN9UQfPS3QH9wRK94iDYTl/GUMYHvqw2YhDLvz9c4AQ3OMIVzhFJgGZ0kG40d+rq6jwbT22jzD+h5Pa6DMboVbDKC9N1UzvS1GZh5D6XLEdokJ2x/uMt0JcxwXZ8EyNcbDjBzVwg5QpnuD9QAnRnfeLChQs1nNJwXFTdKBN1fQ7Z4/JhpU7h8Qc8thGpLklkTe91BfQBQ8PYmkO4vvjENzGoE5PY/n3gBke4whnuaGhVAvLy8n6lDgrtdrvZaavqGmSK3o4G/90VgFGpSkSvmFWfpvfwGXqlgvs9KPCJb6tOTGIH94MjXOEMdzSg5b4SoLvpj3VgelFRkXF0q6FRlunUG5ziMpiim9WCY031uH+4fOUhipF7muqRAj6H+NX9Yy56P03G7Cjw1eEKZ7ijAS1oanECdO3M0qljHlRwsvGcWwbtrg7AXL0i84/WhtjbE2N3FMquSUskadaGkDY4wx0NaEFTixKg0+XfuZ+yhnCQll8vr35XbTCJ25Bm2KrP0Sk5TxNh1dsTq1alyLlXhsqX/UfL4G8qjA1ucLT6wB0NaEET2u6ZAJ0uSfn5+Wagq65Rxui6iv2m2iCeTU9vUWP/0WSbppvR4O+qffW2xpitBXJozEzJjYqWtOe7y8S1Z4wdTnCDo6+vckcDWtCEtrsmQKfKf2mmamtqaszU2XreLbG7qgMwfLdL4klAkL09sOrt3VIS1VvF95ODz3aRdxNW+9rgBLfgMWhAC5rQhsZmE6AdPudczQCb65YM+6ZKBn5VJZM0q5P19hP7tafe3hi9+YZ8P3q6uLp0NFf+4DOdJaVbP3l1pzOkLxzhCmfqaEALmtCGxrAJKCgo+I1OkUYOEXRee7pWBnxZZTBInc7QQ8dbuumNS6722dsDicu+kdJeUQHiM373e3n9w9MhfeEGR7jC2bKjBU1oQyNaQxKgDW/yGoqOpVW3JHZnlcTsCEScTqmF+lAyXY+fwW2RxuhN1+XwyKlGuL/4Ux06yOrXk0L6wwlucAxuQwua0IZGtIYkQKdGGgcHOu2+7JaY7TqldPA8zWa8rq0BWo/xwiRne9shcckuKe3ZK6z45K79ZOC28pAx/pzgCme4owEbmtCGRrQGJICXCefOnavn5STv4RamueSVbVUGw7+qlll64np9d5OtrTDq4+tyZMQUn3BwFfFPe8Rn/Pb3Mv7d0/f0A1c4w92yoQltaESr9QLFOvgM5xUTHZw19TLgi0rpv7V9kbToSynr0TOM+E5GPEgan9hq/2hCGxrRimZfAnRKfF1SUmIaD1x1S//PK2WgDpqcrGd93UljtlQaW1tg1LprcjRucoBwI75XoPiULtES85mjxX7h/JpyRwNasKENjWhFsy8B2dnZRZyWaFx5yCUvb640iNcNZZbeTt7SzWWBbjIjdZ1ZbZHA6vk7Q656OPFM/fhVp1rkE45whTPc0WC1oQ2NaEWzlYCHdU3cstZ/wrfV0u/TyhAM0XU0eGtV2Lb7xaiPcuXY0DdChIOcXnrIeapJPEgcm9hi33CEa7g2tPntA7fQ/pCuh//UitTX1xsM3VYp0ZsqZIhOG9D/swpTjxRWrEgV20s97iL+hQDxyTr1X95ob1UsuFs6qKPN0olmtLMBPq4wxhp3vfTbqIMVE3T9zNGz9Gx9wIj22h4UM/SgYq9ukBvjEloknqk/bsXJVseDOxrQQh1taEQrmtHOBtg3JyfHGIvK66Tv3yraBDF6BQorbgs/5UFJCCfeTP3R70ScBxrRima088IzXh8TjTG7yC1/2lDRJvg6q078fxyahHxNQk5PFf9kqPjkTtESvc4ecR5oRCua0f6QroU5PCpyTj6eWyN91jul7wanLNCnq6WpTZimGwhtrcFUfTS9c0dCfi7mV0nK4PEh4jN++zsZszS91fGW7HXJO/qYbuFtPRFGf+xpQyNa0Yx2lsBY/uCIMbuwVvqsdUYU/TXrBc7GEPGFjjo5mZUjGZmXJO3lIQEJWDVyZcR5WEAjWtGMdmZAH96jYyxyuKX3X50Rxc7MumbF6xQ0MEnoN8Q79ftK3zW2iPOwgEa0ohntzIA/6NORMdbU1knvj5wSpYjXe+ns76plhk7fKK/tfjFZH0VvB039giDx/knY3z9ORi1Ob3W8YMAdDWihjjY0eh+LmQF/4E/c/5GVlWWM4NWPKyTqQ6fErK+QV9ZVSJ81TlO/X0Rrtm+UN7ZIPDiVdUWmbylqVazmAHc0oIU62iydaEa7OQpnZmbWu1wuc0KK31IhvT4oD0CUYuAGnDlD2prDjtPuEPEZzYjfdihPYtbaW+z7boAjXKPCtKENjWhFs+9Z4OzZswX8YZHGpcmV0vM9HaB47dMKmapn68W7q2W6TudXdRel7V5444vAqd+ceK76jC9utshnSwFHuMIZ7mjo5W1DGxrRimb/h6Ht/AGBxtRsl/R4t1x6a8bG6QNE7DqPaGwtQR8dl+9omvoF9vDitx68Lv0/srfY7/0CznBHA1qwoQ2NaEWzLwG6HgbzpQWNjkq9E+AkqXXYluEOFH82UPzJs6z1m63231qgCW1oRCuaxe99wKM6JdzW52szdjjlpUS7wiGxeu+cur1S4j52mvrdMFGfua2pX2B3h4j/PC1PXv7Adk8/Dwq4whnuHpvdaLI+x0MrmsX/neCZM2dSmRq8P/8qo0K6vV0mPVY55I0tlTJQbx/d33H40CvJEVAHUWq7bm8MK56rPmVzcciYSCKYE5zhjga0oAltaESrBL8U1TUxganBDlloc0nPlSXSfaVd4fDhFV1Ls3ZUybhPKgLsYOuJ2rDiN+/Pk+jV9pD+kQac4AbHwDa70YImtKERrSEJ0FPRL0+fPt3A15pkanWKQ7ouK5FuK/TqriqXBN1MZvOG9X2nsfljwibP1C+wNYnP0Kv+503FIX3bEnCDI1zhjA0NaEET2tCI1pAEgFOnTn3CYyLrpMThkt4riqTrcpsM00PNcD1QdHtLHQahh2Y5r6xRbviJ/zT1uvTVdRfctz0AR7jCGe5oQAua0IZGf83BCfj1yZMna3h3znTZsM8unRcVyovL7D78SddUjN5irPrmo7Ue8ZlXJF3x5sbigP7tBTjBzd8GdzSgBU1oQ2OzCQDHjx9/h3Myh4XyyhrptyJfuvylVF5capfY98tl7vYq6ac7K/V4PVpeL/WI37Q3T/qstBl7e+Clt+wyRp80uy7z1OEENzhShzPc0YAWNKEtWG+4r0MePXHihL24uFiqqqok+aRDOs7Nky6Ly2QQB6LlDnWum5oGPnbJJfvScyVhQ7GxtTfG6wWYpJvfi0s8dbjBEa5whjsa0IIm69Z31wSAY8eOTdOzsvkUlenz3rc35fk516TzYpvCbvBeilPWJhdI1PIm2w8BkjBxY4VJgMdmM1zhDHc0oAVN4bQ295HUIzrgKNOGz9Wr1dGUDfny/Kw86bTQJtFv22T82lJTBt00uFXuvMgmPZY21SMFfOI7XMx4Pf8P09sfZTjCFc5wRwNapJlP7Jv9Smz9+vW/1IH5/BkJR3anSwavzNUA+dJpgc2HProWZ+oJ0KqP+LDcwL9PJBDsl5jEtuqdjfh8wxGucIY7GtDSnM5mEwC2b9/+uDqo4v0ZDnMLKiR68WV5bvo1eWGezWCG3nP76H5AubtOwdlKrMsCm6/dQjhbc2huPL6JQZ2YxLba4QQ3OMIVznBHw9003jUBICUlJVY3kEaOkDguLK2UUYk58vSUy9JxTqn00KnYca7NYLzef2MTy311iPG72yK7TNZ1atktdFc7CLbTt5vXbvkA+CaGVTexlQNc4AQ3OMIVznC/l757JkB/Ht6zZ89CdWiyyv3UWVkt8z/Jk6feyJbnZxZLx9ll0l2v0FTdkSmDsWvKpd9yuykP1MPSKF2jVpuFoXp+B8F2+jKGMj7wZbURg1iUiQ0HuMAJbnCEK5zh/sAJ8CbhX5KTkxOOHDlSx2mKT9O5vfzt74XydEKmPPPnXOk4s1Q6z1VSs8rM71mf6fSc7anH64MJQihH6S7ddb7NlIfovRtQxkYbZfoyhjI+8OXvm1jEJDYc4AInuMERrnBukbaWdPIm4ZFNmzb1Onz4cJk+TJg/MfM/PFlX9Fkg6bI8MSFTnp58TZ6bUSZd5tgkRo+klMFMfVZ4YZanPEavbl+9b1MerCc3QBkbbZTpyxhrPL7wSZkYxCImseEAFzjBDY5wbbGulna0lkNiYmKHgwcPZuuR0vw3F5mHxPeZekWXZMsT4zPlqcl58uy0Enl2ugpQDNW1SxkkrNNHa73alAfpYyugjI02qx9jnvOW8YVPfBODWMQkNhzgAie4tWTatzoBFuLi4n6xb9++HZrxRjLP52f8vx9T8dvDxTJyebY8OfakPBGfJU9NuqrTtVienVpm0EM3Nf9ycN0qM4ax+MAXPvFNDGIR03vVG+ECp9ZoaVUCvLPhX/X++mJaWtphXXfmwGElgrN3cWmFbNtXIBOTzssz49Plf8ecksfHndWrmC1/fP2SPDkxR55MyPNAy9hoow99GcNYfOALn5ZwYhGT2HCAS6t1tHagtTkqHt28eXPs/v37Lxw9epQ/NphP0bgVMUV5BneUV8mh0yWyLbVAPth5TRZuuCwTV2XLoAVnDChjo40+9GUMY/GBL3zimxjEIiaxW7rZtUkC/BLxiOLfdu7cOZGroqjXJy/zxwe+1C4oKDD/DltaWmoEcbvifs1VNU+dnDTVRht96MsYxuIDX/jENzGIdT8bXZsnwC8RP4LcgAED/huie/fuTVHSVbpOJT09nbcx5sGEtcsHCty2AGVstNGHvoxhLD7whU+v8B9FlHMknfkl4mHFjxWPdejQ4VdbtmwZtGvXrvm7d+9eo6eznSrqUGpq6kVFmRcXsdFGH/oyhrH48Pq6r939B01AMzPjJ4qfegX9TPFzxS+8+LnX9pi3z08ifaWbw/8DhsChDgi8XfwAAAAASUVORK5CYII="/>	</defs>	<style>	</style>	<use id="Background" href="#safari-image" x="0" y="0"/></svg>'
documenter.icons["brave"] = '<svg height=256px version=1.1 viewBox="0 0 218 256"width=218px xmlns=http://www.w3.org/2000/svg xmlns:xlink=http://www.w3.org/1999/xlink><title>build-icons/Stable Copy 3</title><desc>Created with Sketch.</desc><defs><linearGradient id=linearGradient-1 x1=0% x2=100% y1=50.7055163% y2=50.7055163%><stop offset=0% stop-color=#FF5500></stop><stop offset=40.9877232% stop-color=#FF5500></stop><stop offset=58.1981215% stop-color=#FF2000></stop><stop offset=100% stop-color=#FF2000></stop></linearGradient><linearGradient id=linearGradient-2 x1=2.1484375% x2=100% y1=50.7055163% y2=50.7055163%><stop offset=0% stop-color=#FF452A></stop><stop offset=100% stop-color=#FF2000></stop></linearGradient><path d="M170.272109,25.3359387 L147.968109,0.00010893617 L108.800109,0.00010893617 L69.6321088,0.00010893617 L47.3281088,25.3359387 C47.3281088,25.3359387 27.7441088,19.8891302 18.4961088,29.1487047 C18.4961088,29.1487047 44.6081088,26.7886026 53.5841088,41.4040238 C53.5841088,41.4040238 77.7921088,46.0338111 81.0561088,46.0338111 C84.3201088,46.0338111 91.3921088,43.3104068 97.9201088,41.1316834 C104.448109,38.95296 108.800109,38.9371643 108.800109,38.9371643 C108.800109,38.9371643 113.152109,38.95296 119.680109,41.1316834 C126.208109,43.3104068 133.280109,46.0338111 136.544109,46.0338111 C139.808109,46.0338111 164.016109,41.4040238 164.016109,41.4040238 C172.992109,26.7886026 199.104109,29.1487047 199.104109,29.1487047 C189.856109,19.8891302 170.272109,25.3359387 170.272109,25.3359387"id=path-3></path></defs><g id=starting-collection fill=none fill-rule=evenodd stroke=none stroke-width=1><g id=Build-Icons transform="translate(-70.000000, -350.000000)"><g id=build-icons/Stable transform="translate(50.000000, 350.000000)"><g id=Logo transform="translate(20.114286, 0.000000)"><path d="M209.984109,61.2848749 L215.968109,46.5784919 C215.968109,46.5784919 208.352109,38.4082791 199.104109,29.1487047 C189.856109,19.8891302 170.272109,25.3359387 170.272109,25.3359387 L147.968109,0.00010893617 L108.800109,0.00010893617 L69.6321088,0.00010893617 L47.3281088,25.3359387 C47.3281088,25.3359387 27.7441088,19.8891302 18.4961088,29.1487047 C9.2481088,38.4082791 1.6321088,46.5784919 1.6321088,46.5784919 L7.6161088,61.2848749 L0.0001088,83.0721089 C0.0001088,83.0721089 22.3993088,168.017811 25.0241088,178.391258 C30.1921088,198.81679 33.7281088,206.714662 48.4161088,217.063598 C63.1041088,227.412534 89.7601088,245.387003 94.1121088,248.110407 C98.4641088,250.833811 103.904109,255.472858 108.800109,255.472858 C113.696109,255.472858 119.136109,250.833811 123.488109,248.110407 C127.840109,245.387003 154.496109,227.412534 169.184109,217.063598 C183.872109,206.714662 187.408109,198.81679 192.576109,178.391258 C195.200365,168.017811 217.600109,83.0721089 217.600109,83.0721089 L209.984109,61.2848749 Z"id=Head fill=url(#linearGradient-1)></path><path d="M164.016109,41.4040238 C164.016109,41.4040238 192.704493,76.1274281 192.704493,83.5487047 C192.704493,90.9699813 189.095597,92.9286536 185.467117,96.7866281 C181.838637,100.644603 165.991373,117.49376 163.956269,119.657232 C161.921165,121.821249 157.684493,125.101862 160.176557,131.006747 C162.668621,136.911632 166.344973,144.425505 162.256813,152.046679 C158.168109,159.667854 151.164109,164.754628 146.676109,163.913641 C142.188109,163.072109 131.648109,157.557215 127.772109,155.038066 C123.896109,152.518917 111.611501,142.374781 111.611501,138.493386 C111.611501,134.612534 124.310093,127.643888 126.655821,126.0605 C129.002637,124.477658 139.703117,118.349454 139.922349,115.944143 C140.141037,113.538288 140.057805,112.832926 136.899885,106.889369 C133.741965,100.945266 128.054989,93.0136238 129.001549,87.7362111 C129.948109,82.459343 139.119949,79.7152409 145.665357,77.2402111 C152.209677,74.765726 164.811437,70.0918196 166.385229,69.3652153 C167.960109,68.6380664 167.553197,67.945777 162.783949,67.4931472 C158.015789,67.0405174 144.483245,65.2419813 138.382285,66.9446536 C132.281325,68.647326 121.858285,71.2378281 121.013997,72.6115132 C120.169709,73.9851983 119.424973,74.0314962 120.292109,78.7702196 C121.158701,83.508943 125.622765,106.24719 126.055789,110.285998 C126.489357,114.324807 127.336909,116.994832 122.987629,117.990509 C118.637805,118.986186 111.316109,120.715003 108.800109,120.715003 C106.284109,120.715003 98.9618688,118.986186 94.6125888,117.990509 C90.2627648,116.994832 91.1103168,114.324807 91.5438848,110.285998 C91.9774528,106.24719 96.4409728,83.508943 97.3081088,78.7702196 C98.1747008,74.0314962 97.4299648,73.9851983 96.5862208,72.6115132 C95.7419328,71.2378281 85.3183488,68.647326 79.2173888,66.9446536 C73.1164288,65.2419813 59.5844288,67.0405174 54.8157248,67.4931472 C50.0470208,67.945777 49.6401088,68.6380664 51.2144448,69.3652153 C52.7887808,70.0918196 65.3905408,74.765726 71.9348608,77.2402111 C78.4797248,79.7152409 87.6521088,82.459343 88.5986688,87.7362111 C89.5452288,93.0136238 83.8577088,100.945266 80.7003328,106.889369 C77.5424128,112.832926 77.4586368,113.538288 77.6778688,115.944143 C77.8965568,118.349454 88.5975808,124.477658 90.9438528,126.0605 C93.2901248,127.643888 105.988173,134.612534 105.988173,138.493386 C105.988173,142.374781 93.7041088,152.518917 89.8281088,155.038066 C85.9521088,157.557215 75.4121088,163.072109 70.9241088,163.913641 C66.4361088,164.754628 59.4321088,159.667854 55.3434048,152.046679 C51.2552448,144.425505 54.9315968,136.911632 57.4231168,131.006747 C59.9151808,125.101862 55.6790528,121.821249 53.6434048,119.657232 C51.6088448,117.49376 35.7610368,100.644603 32.1325568,96.7866281 C28.5040768,92.9286536 24.8957248,90.9699813 24.8957248,83.5487047 C24.8957248,76.1274281 53.5841088,41.4040238 53.5841088,41.4040238 C53.5841088,41.4040238 77.7921088,46.0338111 81.0561088,46.0338111 C84.3201088,46.0338111 91.3921088,43.3104068 97.9201088,41.1316834 C104.448109,38.95296 108.800109,38.9371643 108.800109,38.9371643 C108.800109,38.9371643 113.152109,38.95296 119.680109,41.1316834 C126.208109,43.3104068 133.280109,46.0338111 136.544109,46.0338111 C139.808109,46.0338111 164.016109,41.4040238 164.016109,41.4040238 Z M142.509504,174.227935 C144.28512,175.341263 143.202016,177.439918 141.584704,178.584837 C139.966848,179.729757 118.228064,196.584361 116.118432,198.447169 C114.008256,200.310523 110.908,203.387425 108.8,203.387425 C106.692,203.387425 103.5912,200.310523 101.481568,198.447169 C99.371392,196.584361 77.633152,179.729757 76.015296,178.584837 C74.39744,177.439918 73.31488,175.341263 75.090496,174.227935 C76.866656,173.115152 82.422528,170.306233 90.08912,166.333876 C97.754624,162.362063 107.308896,158.985042 108.8,158.985042 C110.291104,158.985042 119.844832,162.362063 127.511424,166.333876 C135.177472,170.306233 140.733344,173.115152 142.509504,174.227935 Z"id=Face fill=#FFFFFF></path><mask fill=white id=mask-4><use xlink:href=#path-3></use></mask><use xlink:href=#path-3 fill=url(#linearGradient-2) id=Top-Head></use></g></g></g></g></svg>'
documenter.icons["firefox"] = `<svg height=512 width=512 viewBox="0 0 512 512" xmlns=http://www.w3.org/2000/svg><defs><radialGradient cx=210% cy=-100% id=firefoxlogo-g r=290%><stop offset=.1 stop-color=#ffe226 /><stop offset=.79 stop-color=#ff7139 /></radialGradient><radialGradient cx=49% cy=40% id=firefoxlogo-c r=128% gradientTransform="matrix(.82 0 0 1 .088 0)"><stop offset=.3 stop-color=#960e18 /><stop offset=.35 stop-color=#b11927 stop-opacity=.74 /><stop offset=.43 stop-color=#db293d stop-opacity=.34 /><stop offset=.5 stop-color=#f5334b stop-opacity=.09 /><stop offset=.53 stop-color=#ff3750 stop-opacity=0 /></radialGradient><radialGradient cx=48% cy=-12% id=firefoxlogo-d r=140%><stop offset=.13 stop-color=#fff44f /><stop offset=.53 stop-color=#ff980e /></radialGradient><radialGradient cx=22.76% cy=110.11% id=firefoxlogo-e r=100%><stop offset=.35 stop-color=#3a8ee6 /><stop offset=.67 stop-color=#9059ff /><stop offset=1 stop-color=#c139e6 /></radialGradient><radialGradient cx=52% cy=33% id=firefoxlogo-f r=59% gradientTransform="scale(.9 1)"><stop offset=.21 stop-color=#9059ff stop-opacity=0 /><stop offset=.97 stop-color=#6e008b stop-opacity=.6 /></radialGradient><radialGradient cx=87.4% cy=-12.9% id=firefoxlogo-b r=128% gradientTransform="matrix(.8 0 0 1 .178 .129)"><stop offset=.13 stop-color=#ffbd4f /><stop offset=.28 stop-color=#ff980e /><stop offset=.47 stop-color=#ff3750 /><stop offset=.78 stop-color=#eb0878 /><stop offset=.86 stop-color=#e50080 /></radialGradient><radialGradient cx=84% cy=-41% id=firefoxlogo-h r=180%><stop offset=.11 stop-color=#fff44f /><stop offset=.46 stop-color=#ff980e /><stop offset=.72 stop-color=#ff3647 /><stop offset=.9 stop-color=#e31587 /></radialGradient><radialGradient cx=16.1% cy=-18.6% id=firefoxlogo-i r=348.8% gradientTransform="scale(1 .47) rotate(84 .279 -.297)"><stop offset=0 stop-color=#fff44f /><stop offset=.3 stop-color=#ff980e /><stop offset=.57 stop-color=#ff3647 /><stop offset=.74 stop-color=#e31587 /></radialGradient><radialGradient cx=18.9% cy=-42.5% id=firefoxlogo-j r=238.4%><stop offset=.14 stop-color=#fff44f /><stop offset=.48 stop-color=#ff980e /><stop offset=.66 stop-color=#ff3647 /><stop offset=.9 stop-color=#e31587 /></radialGradient><radialGradient cx=159.3% cy=-44.72% id=firefoxlogo-k r=313.1%><stop offset=.09 stop-color=#fff44f /><stop offset=.63 stop-color=#ff980e /></radialGradient><linearGradient id=firefoxlogo-a x1=87.25% x2=9.4% y1=15.5% y2=93.1%><stop offset=.05 stop-color=#fff44f /><stop offset=.37 stop-color=#ff980e /><stop offset=.53 stop-color=#ff3647 /><stop offset=.7 stop-color=#e31587 /></linearGradient><linearGradient id=firefoxlogo-l x1=80% x2=18% y1=14% y2=84%><stop offset=.17 stop-color=#fff44f stop-opacity=.8 /><stop offset=.6 stop-color=#fff44f stop-opacity=0 /></linearGradient></defs><path d="M478.711 166.353c-10.445-25.124-31.6-52.248-48.212-60.821 13.52 26.505 21.345 53.093 24.335 72.936 0 .039.015.136.047.4C427.706 111.135 381.627 83.823 344 24.355c-1.9-3.007-3.805-6.022-5.661-9.2a73.716 73.716 0 01-2.646-4.972A43.7 43.7 0 01332.1.677a.626.626 0 00-.546-.644.818.818 0 00-.451 0c-.034.012-.084.051-.12.065-.053.021-.12.069-.176.1.027-.036.083-.117.1-.136-60.37 35.356-80.85 100.761-82.732 133.484a120.249 120.249 0 00-66.142 25.488 71.355 71.355 0 00-6.225-4.7 111.338 111.338 0 01-.674-58.732c-24.688 11.241-43.89 29.01-57.85 44.7h-.111c-9.527-12.067-8.855-51.873-8.312-60.184-.114-.515-7.107 3.63-8.023 4.255a175.073 175.073 0 00-23.486 20.12 210.478 210.478 0 00-22.442 26.913c0 .012-.007.026-.011.038 0-.013.007-.026.011-.038a202.838 202.838 0 00-32.247 72.805c-.115.521-.212 1.061-.324 1.586-.452 2.116-2.08 12.7-2.365 15-.022.177-.032.347-.053.524a229.066 229.066 0 00-3.9 33.157c0 .41-.025.816-.025 1.227C16 388.418 123.6 496 256.324 496c118.865 0 217.56-86.288 236.882-199.63.407-3.076.733-6.168 1.092-9.271 4.777-41.21-.53-84.525-15.587-120.746zM201.716 354.447c1.124.537 2.18 1.124 3.334 1.639.048.033.114.07.163.1a126.191 126.191 0 01-3.497-1.739zm55.053-144.93zm198.131-30.59l-.032-.233c.012.085.027.174.04.259z"fill=url(#firefoxlogo-a) /><path d="M478.711 166.353c-10.445-25.124-31.6-52.248-48.212-60.821 13.52 26.505 21.345 53.093 24.335 72.936 0-.058.011.048.036.226.012.085.027.174.04.259 22.675 61.47 10.322 123.978-7.479 162.175-27.539 59.1-94.215 119.67-198.576 116.716C136.1 454.651 36.766 370.988 18.223 261.41c-3.379-17.28 0-26.054 1.7-40.084-2.071 10.816-2.86 13.94-3.9 33.157 0 .41-.025.816-.025 1.227C16 388.418 123.6 496 256.324 496c118.865 0 217.56-86.288 236.882-199.63.407-3.076.733-6.168 1.092-9.271 4.777-41.21-.53-84.525-15.587-120.746z"fill=url(#firefoxlogo-b) /><path d="M478.711 166.353c-10.445-25.124-31.6-52.248-48.212-60.821 13.52 26.505 21.345 53.093 24.335 72.936 0-.058.011.048.036.226.012.085.027.174.04.259 22.675 61.47 10.322 123.978-7.479 162.175-27.539 59.1-94.215 119.67-198.576 116.716C136.1 454.651 36.766 370.988 18.223 261.41c-3.379-17.28 0-26.054 1.7-40.084-2.071 10.816-2.86 13.94-3.9 33.157 0 .41-.025.816-.025 1.227C16 388.418 123.6 496 256.324 496c118.865 0 217.56-86.288 236.882-199.63.407-3.076.733-6.168 1.092-9.271 4.777-41.21-.53-84.525-15.587-120.746z"fill=url(#firefoxlogo-c) /><path d="M361.922 194.6c.524.368 1 .734 1.493 1.1a130.706 130.706 0 00-22.31-29.112C266.4 91.892 321.516 4.626 330.811.194c.027-.036.083-.117.1-.136-60.37 35.356-80.85 100.761-82.732 133.484 2.8-.194 5.592-.429 8.442-.429 45.051 0 84.289 24.77 105.301 61.487z"fill=url(#firefoxlogo-d) /><path d="M256.772 209.514c-.393 5.978-21.514 26.593-28.9 26.593-68.339 0-79.432 41.335-79.432 41.335 3.027 34.81 27.261 63.475 56.611 78.643 1.339.692 2.694 1.317 4.05 1.935a132.768 132.768 0 007.059 2.886 106.743 106.743 0 0031.271 6.031c119.78 5.618 142.986-143.194 56.545-186.408 22.137-3.85 45.115 5.053 57.947 14.067-21.012-36.714-60.25-61.484-105.3-61.484-2.85 0-5.641.235-8.442.429a120.249 120.249 0 00-66.142 25.488c3.664 3.1 7.8 7.244 16.514 15.828 16.302 16.067 58.13 32.705 58.219 34.657z"fill=url(#firefoxlogo-e) /><path d="M256.772 209.514c-.393 5.978-21.514 26.593-28.9 26.593-68.339 0-79.432 41.335-79.432 41.335 3.027 34.81 27.261 63.475 56.611 78.643 1.339.692 2.694 1.317 4.05 1.935a132.768 132.768 0 007.059 2.886 106.743 106.743 0 0031.271 6.031c119.78 5.618 142.986-143.194 56.545-186.408 22.137-3.85 45.115 5.053 57.947 14.067-21.012-36.714-60.25-61.484-105.3-61.484-2.85 0-5.641.235-8.442.429a120.249 120.249 0 00-66.142 25.488c3.664 3.1 7.8 7.244 16.514 15.828 16.302 16.067 58.13 32.705 58.219 34.657z"fill=url(#firefoxlogo-f) /><path d="M170.829 151.036a244.042 244.042 0 014.981 3.3 111.338 111.338 0 01-.674-58.732c-24.688 11.241-43.89 29.01-57.85 44.7 1.155-.033 36.014-.66 53.543 10.732z"fill=url(#firefoxlogo-g) /><path d="M18.223 261.41C36.766 370.988 136.1 454.651 248.855 457.844c104.361 2.954 171.037-57.62 198.576-116.716 17.8-38.2 30.154-100.7 7.479-162.175l-.008-.026-.032-.233c-.025-.178-.04-.284-.036-.226 0 .039.015.136.047.4 8.524 55.661-19.79 109.584-64.051 146.044l-.133.313c-86.245 70.223-168.774 42.368-185.484 30.966a144.108 144.108 0 01-3.5-1.743c-50.282-24.029-71.054-69.838-66.6-109.124-42.457 0-56.934-35.809-56.934-35.809s38.119-27.179 88.358-3.541c46.53 21.893 90.228 3.543 90.233 3.541-.089-1.952-41.917-18.59-58.223-34.656-8.713-8.584-12.85-12.723-16.514-15.828a71.355 71.355 0 00-6.225-4.7 282.929 282.929 0 00-4.981-3.3c-17.528-11.392-52.388-10.765-53.543-10.735h-.111c-9.527-12.067-8.855-51.873-8.312-60.184-.114-.515-7.107 3.63-8.023 4.255a175.073 175.073 0 00-23.486 20.12 210.478 210.478 0 00-22.442 26.919c0 .012-.007.026-.011.038 0-.013.007-.026.011-.038a202.838 202.838 0 00-32.247 72.805c-.115.521-8.65 37.842-4.44 57.199z"fill=url(#firefoxlogo-h) /><path d="M341.105 166.587a130.706 130.706 0 0122.31 29.112c1.323.994 2.559 1.985 3.608 2.952 54.482 50.2 25.936 121.2 23.807 126.26 44.261-36.46 72.575-90.383 64.051-146.044C427.706 111.135 381.627 83.823 344 24.355c-1.9-3.007-3.805-6.022-5.661-9.2a73.716 73.716 0 01-2.646-4.972A43.7 43.7 0 01332.1.677a.626.626 0 00-.546-.644.818.818 0 00-.451 0c-.034.012-.084.051-.12.065-.053.021-.12.069-.176.1-9.291 4.428-64.407 91.694 10.298 166.389z"fill=url(#firefoxlogo-i) /><path d="M367.023 198.651c-1.049-.967-2.285-1.958-3.608-2.952-.489-.368-.969-.734-1.493-1.1-12.832-9.014-35.81-17.917-57.947-14.067 86.441 43.214 63.235 192.026-56.545 186.408a106.743 106.743 0 01-31.271-6.031 134.51 134.51 0 01-7.059-2.886c-1.356-.618-2.711-1.243-4.05-1.935.048.033.114.07.163.1 16.71 11.4 99.239 39.257 185.484-30.966l.133-.313c2.129-5.054 30.675-76.057-23.807-126.258z"fill=url(#firefoxlogo-j) /><path d="M148.439 277.443s11.093-41.335 79.432-41.335c7.388 0 28.509-20.615 28.9-26.593s-43.7 18.352-90.233-3.541c-50.239-23.638-88.358 3.541-88.358 3.541s14.477 35.809 56.934 35.809c-4.453 39.286 16.319 85.1 66.6 109.124 1.124.537 2.18 1.124 3.334 1.639-29.348-15.169-53.582-43.834-56.609-78.644z"fill=url(#firefoxlogo-k) /><path d="M478.711 166.353c-10.445-25.124-31.6-52.248-48.212-60.821 13.52 26.505 21.345 53.093 24.335 72.936 0 .039.015.136.047.4C427.706 111.135 381.627 83.823 344 24.355c-1.9-3.007-3.805-6.022-5.661-9.2a73.716 73.716 0 01-2.646-4.972A43.7 43.7 0 01332.1.677a.626.626 0 00-.546-.644.818.818 0 00-.451 0c-.034.012-.084.051-.12.065-.053.021-.12.069-.176.1.027-.036.083-.117.1-.136-60.37 35.356-80.85 100.761-82.732 133.484 2.8-.194 5.592-.429 8.442-.429 45.053 0 84.291 24.77 105.3 61.484-12.832-9.014-35.81-17.917-57.947-14.067 86.441 43.214 63.235 192.026-56.545 186.408a106.743 106.743 0 01-31.271-6.031 134.51 134.51 0 01-7.059-2.886c-1.356-.618-2.711-1.243-4.05-1.935.048.033.114.07.163.1a144.108 144.108 0 01-3.5-1.743c1.124.537 2.18 1.124 3.334 1.639-29.35-15.168-53.584-43.833-56.611-78.643 0 0 11.093-41.335 79.432-41.335 7.388 0 28.509-20.615 28.9-26.593-.089-1.952-41.917-18.59-58.223-34.656-8.713-8.584-12.85-12.723-16.514-15.828a71.355 71.355 0 00-6.225-4.7 111.338 111.338 0 01-.674-58.732c-24.688 11.241-43.89 29.01-57.85 44.7h-.111c-9.527-12.067-8.855-51.873-8.312-60.184-.114-.515-7.107 3.63-8.023 4.255a175.073 175.073 0 00-23.486 20.12 210.478 210.478 0 00-22.435 26.916c0 .012-.007.026-.011.038 0-.013.007-.026.011-.038a202.838 202.838 0 00-32.247 72.805c-.115.521-.212 1.061-.324 1.586-.452 2.116-2.486 12.853-2.77 15.156-.022.177.021-.176 0 0a279.565 279.565 0 00-3.544 33.53c0 .41-.025.816-.025 1.227C16 388.418 123.6 496 256.324 496c118.865 0 217.56-86.288 236.882-199.63.407-3.076.733-6.168 1.092-9.271 4.777-41.21-.53-84.525-15.587-120.746zm-23.841 12.341c.012.085.027.174.04.259l-.008-.026-.032-.233z"fill=url(#firefoxlogo-l) /></svg>`
documenter.icons['opera'] = `<svg viewBox="0 0 75.591 75.591"xmlns=http://www.w3.org/2000/svg xmlns:xlink=http://www.w3.org/1999/xlink><linearGradient gradientTransform="matrix(0 -54.944 -54.944 0 23.62 79.474)"gradientUnits=userSpaceOnUse id=operalogo-a x2=1><stop offset=0 stop-color=#ff1b2d /><stop offset=.3 stop-color=#ff1b2d /><stop offset=.614 stop-color=#ff1b2d /><stop offset=1 stop-color=#a70014 /></linearGradient><linearGradient gradientTransform="matrix(0 -48.595 -48.595 0 37.854 76.235)"gradientUnits=userSpaceOnUse id=operalogo-b x2=1><stop offset=0 stop-color=#9c0000 /><stop offset=.7 stop-color=#ff4b4b /><stop offset=1 stop-color=#ff4b4b /></linearGradient><g transform="matrix(1.3333 0 0 -1.3333 0 107.2)"><path d="m28.346 80.398c-15.655 0-28.346-12.691-28.346-28.346 0-15.202 11.968-27.609 26.996-28.313.44848-.02115.89766-.03314 1.3504-.03314 7.2574 0 13.876 2.7289 18.891 7.2137-3.3227-2.2036-7.2074-3.4715-11.359-3.4715-6.7504 0-12.796 3.3488-16.862 8.6297-3.1344 3.6999-5.1645 9.1691-5.3028 15.307v1.3349c.13821 6.1377 2.1683 11.608 5.302 15.307 4.0666 5.2809 10.112 8.6297 16.862 8.6297 4.1526 0 8.038-1.2679 11.361-3.4729-4.9904 4.4643-11.569 7.1876-18.786 7.2144-.03596 0-.07122.0014-.10718.0014z"fill=url(#operalogo-a) /><path d="m19.016 68.025c2.6013 3.0709 5.9607 4.9227 9.631 4.9227 8.2524 0 14.941-9.356 14.941-20.897s-6.6891-20.897-14.941-20.897c-3.6703 0-7.0297 1.851-9.6303 4.922 4.0659-5.2809 10.111-8.6297 16.862-8.6297 4.1519 0 8.0366 1.2679 11.359 3.4715 5.802 5.1906 9.4554 12.735 9.4554 21.133 0 8.397-3.6527 15.941-9.4533 21.131-3.3234 2.205-7.2088 3.4729-11.361 3.4729-6.7504 0-12.796-3.3488-16.862-8.6297"fill=url(#operalogo-b) /></g></svg>`
documenter.icons["edge"] = `<svg viewBox="0 0 256 256"xmlns=http://www.w3.org/2000/svg><defs><radialGradient cx=161.8 cy=68.9 gradientTransform="matrix(1 0 0 -.95 0 248.8)"gradientUnits=userSpaceOnUse id=edgelogo-b r=95.4><stop offset=.7 stop-opacity=0 /><stop offset=.9 stop-opacity=.5 /><stop offset=1 /></radialGradient><radialGradient cx=-340.3 cy=63 gradientTransform="matrix(.15 -.99 -.8 -.12 176.6 -125.4)"gradientUnits=userSpaceOnUse id=edgelogo-d r=143.2><stop offset=.8 stop-opacity=0 /><stop offset=.9 stop-opacity=.5 /><stop offset=1 /></radialGradient><radialGradient cx=113.4 cy=570.2 gradientTransform="matrix(-.04 1 2.13 .08 -1179.5 -106.7)"gradientUnits=userSpaceOnUse id=edgelogo-e r=202.4><stop offset=0 stop-color=#35c1f1 /><stop offset=.1 stop-color=#34c1ed /><stop offset=.2 stop-color=#2fc2df /><stop offset=.3 stop-color=#2bc3d2 /><stop offset=.7 stop-color=#36c752 /></radialGradient><radialGradient cx=376.5 cy=568 gradientTransform="matrix(.28 .96 .78 -.23 -303.8 -148.5)"gradientUnits=userSpaceOnUse id=edgelogo-f r=97.3><stop offset=0 stop-color=#66eb6e /><stop offset=1 stop-color=#66eb6e stop-opacity=0 /></radialGradient><linearGradient gradientTransform="matrix(1 0 0 -1 0 266)"gradientUnits=userSpaceOnUse id=edgelogo-a x1=63.3 x2=241.7 y1=84 y2=84><stop offset=0 stop-color=#0c59a4 /><stop offset=1 stop-color=#114a8b /></linearGradient><linearGradient gradientTransform="matrix(1 0 0 -1 0 266)"gradientUnits=userSpaceOnUse id=edgelogo-c x1=157.3 x2=46 y1=161.4 y2=40.1><stop offset=0 stop-color=#1b9de2 /><stop offset=.2 stop-color=#1595df /><stop offset=.7 stop-color=#0680d7 /><stop offset=1 stop-color=#0078d4 /></linearGradient></defs><path d="M235.7 195.5a93.7 93.7 0 0 1-10.6 4.7 101.9 101.9 0 0 1-35.9 6.4c-47.3 0-88.5-32.5-88.5-74.3a31.5 31.5 0 0 1 16.4-27.3c-42.8 1.8-53.8 46.4-53.8 72.5 0 74 68.1 81.4 82.8 81.4 7.9 0 19.8-2.3 27-4.6l1.3-.4a128.3 128.3 0 0 0 66.6-52.8 4 4 0 0 0-5.3-5.6Z"style=fill:url(#edgelogo-a) transform="translate(-4.6 -5)"/><path d="M235.7 195.5a93.7 93.7 0 0 1-10.6 4.7 101.9 101.9 0 0 1-35.9 6.4c-47.3 0-88.5-32.5-88.5-74.3a31.5 31.5 0 0 1 16.4-27.3c-42.8 1.8-53.8 46.4-53.8 72.5 0 74 68.1 81.4 82.8 81.4 7.9 0 19.8-2.3 27-4.6l1.3-.4a128.3 128.3 0 0 0 66.6-52.8 4 4 0 0 0-5.3-5.6Z"style=isolation:isolate;opacity:.35;fill:url(#edgelogo-b) transform="translate(-4.6 -5)"/><path d="M110.3 246.3A79.2 79.2 0 0 1 87.6 225a80.7 80.7 0 0 1 29.5-120c3.2-1.5 8.5-4.1 15.6-4a32.4 32.4 0 0 1 25.7 13 31.9 31.9 0 0 1 6.3 18.7c0-.2 24.5-79.6-80-79.6-43.9 0-80 41.6-80 78.2a130.2 130.2 0 0 0 12.1 56 128 128 0 0 0 156.4 67 75.5 75.5 0 0 1-62.8-8Z"style=fill:url(#edgelogo-c) transform="translate(-4.6 -5)"/><path d="M110.3 246.3A79.2 79.2 0 0 1 87.6 225a80.7 80.7 0 0 1 29.5-120c3.2-1.5 8.5-4.1 15.6-4a32.4 32.4 0 0 1 25.7 13 31.9 31.9 0 0 1 6.3 18.7c0-.2 24.5-79.6-80-79.6-43.9 0-80 41.6-80 78.2a130.2 130.2 0 0 0 12.1 56 128 128 0 0 0 156.4 67 75.5 75.5 0 0 1-62.8-8Z"style=opacity:.41;fill:url(#edgelogo-d);isolation:isolate transform="translate(-4.6 -5)"/><path d="M157 153.8c-.9 1-3.4 2.5-3.4 5.6 0 2.6 1.7 5.2 4.8 7.3 14.3 10 41.4 8.6 41.5 8.6a59.6 59.6 0 0 0 30.3-8.3 61.4 61.4 0 0 0 30.4-52.9c.3-22.4-8-37.3-11.3-43.9C228 28.8 182.3 5 132.6 5a128 128 0 0 0-128 126.2c.5-36.5 36.8-66 80-66 3.5 0 23.5.3 42 10a72.6 72.6 0 0 1 30.9 29.3c6.1 10.6 7.2 24.1 7.2 29.5s-2.7 13.3-7.8 19.9Z"style=fill:url(#edgelogo-e) transform="translate(-4.6 -5)"/><path d="M157 153.8c-.9 1-3.4 2.5-3.4 5.6 0 2.6 1.7 5.2 4.8 7.3 14.3 10 41.4 8.6 41.5 8.6a59.6 59.6 0 0 0 30.3-8.3 61.4 61.4 0 0 0 30.4-52.9c.3-22.4-8-37.3-11.3-43.9C228 28.8 182.3 5 132.6 5a128 128 0 0 0-128 126.2c.5-36.5 36.8-66 80-66 3.5 0 23.5.3 42 10a72.6 72.6 0 0 1 30.9 29.3c6.1 10.6 7.2 24.1 7.2 29.5s-2.7 13.3-7.8 19.9Z"style=fill:url(#edgelogo-f) transform="translate(-4.6 -5)"/></svg>`

documenter.icons["desktop"] = `<svg version="1.2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96"><defs><image width="512" height="512" id="desktop-image" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAYAAAD0eNT6AAAACXBIWXMAAH37AAB9+wGz7o3gAAAAGXRFWHRTb2Z0d2FyZQB3d3cuaW5rc2NhcGUub3Jnm+48GgAAE75JREFUeJzt3XuQnXV9x/Hv75wNuRECSUS8hBCShdgoKgkIgo5UbUu9TDutWP9oy3Q6jgLasWNrL4Oj0/7RdsZqW7Uz7TB17EVLy3TUOtWpgggIhYB0BA2QBEmQO+RCQnaTPefXP5CO7cCec3bP7rMn39fr7+d59jPA8rz3XCMAAAAAAAAAAAAAAAAAAACAhaI08UNffv6Hlh5sT53RLnV97dY1UcryEnVJE1sAYD7VKBNR66HSKk90arn/+M7YvQ/e/MnD871jXgJg48UfWLx3f/fnopS3RNSLIuKn5utnA8ACVyPi+xFxbYnyjSf2rfla3P2xI3P9Q+f0Jrz6/Cs2Rbt+MGq8OyJWzeXPAoBjxFNRyxdL6fzlEzf99T1z9UPmJABWn3fZK6Jd/igifjEiWnPxMwDgGNctEdfUbvnokzd/evuwLz7UAHjplvcum1y86KNR4rcjYtEwrw0ASR2JiE8snjj6xw/d/jfPDOuiQwuAZ//qb10dUV85rGsCAP9re7dbLtl786e/N4yLDeXh+VUXXH5JtMvtbv4AMGc2tVr1llWvv+yXh3Gx9mwvsPrCyy4rUa6KiOOGsAcAeGGLSinvWnrqOQcO77ntltlcaFYBsPr1l78/onw2vKUPAOZLKVF+dum61+07vPvW/5rpRWYcAKsuuOLdpcRV4eYPAPOuRLx16drX3X14z60/mOH5g1t1weWbS8StEbFsJucDAENxqLZa5z51w199f9ATB34R4It/5sPLS4l/CTd/AGja8tLtXv3y8z+0dNATBw6AqYOHr4warxj0PABgTmw+XI78waAnDfQUwI8/4e/O8Ip/AFhIJkuJs5648TP39nvCYI8APPvxvm7+ALCwLO5GfHyQE/p+BGD1+Vdsila9O3y2PwAsRJ0S3c39foFQ/zfzdv3gQMcDAPOpXaN9Rb8H93dD3/yx46LGJTOeBADMg/qe2Pyxvp6q7ysAVq98/OKIWD2rTQDAXFu9ZuWjb+3nwP4eASjR18UAgIaV1lv6Oazf5/TfNPMlAMB8qSXe3M9xPd8F8PLzP7T0cOvIwfACQAAYBd0Viw4t/+G3Pjcx3UE9b+oH21Nn9HMcALAgtPYfWbKx50G9DmjXzobh7AEA5kOrPTb7AKjROmk4cwCAedHpntjrkN4P7Zc4fihjAIB5Uk7odUTPACjdWDycMQDA/ChLeh3R+xGAVh3oGwMBgIb1ce/26n4ASEgAAEBCAgAAEhIAAJCQAACAhAQAACQ01vSAYWifuCbaK06K1pKlTU8B4BjWnTgcnaf3RmffE01PmbWRDYAytiiWvfrCWPaq86K9cnXTcwBIpLP/yXjmrpvjmTtvijp1tOk5MzKSATC2+iVx0jsudeMHoBHtlatjxQVvj2WvPD/2fuVzMfXkw01PGtjIvQZgbPVLYvUll7v5A9C49srVsepdl8XY6lOanjKwkQqAMrYoTnrHpVGO6/kRxwAwL1qLl8ZJb780or2o6SkDGakAWPbqC/3lD8CC0z5xTSx/zQVNzxjIaAXAq85regIAPK9lrzq/6QkDGZkAaJ+4xl//ACxY7ZWrR+o+NToBsOKkpicAwLTaJ6xqekLfRiYAfMgPAAvdKN2rRiYAAIDhEQAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAmNTADUqammJwDAtEbpXjUyAdA5uL/pCQAwrc7BfU1P6NvoBMCTj0R38nDTMwDgeXUnD0fnyUebntG3kQmA2u3E5I67mp4BAM9rYsf3onY7Tc/o28gEQETEoVv/M6IzOs+vAJBE5+iz96gRMlIBMHXgqdh/3TVNzwCA/2P/t74UnQN7m54xkJEKgIiIw3ffFk/f8OWotdv0FACSq7UbT3/7y3H4rluanjKwsaYHzMShO74dRx7dEye84Z2x6MVrm54DQEJHH9kTT9/w5Tjy0P1NT5mRkQyAiIijP7o/nvziX8TYyS+Nxes2xdiKk6IsWd70LACOYXXiUEwd2BuTu7fH1GMPNT1nVkY2AJ4z9dhDI/8vAQDm28i9BgAAmD0BAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhHoGQKtVynwMAQCGo59791ivA9645cxTfvTYvuEsAgDm3MtOPvGUa749/TE9A+APr3jnw7XWYW0CAOZYKeXhaz75gWmP8RoAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABIqGcA1Fq78zEEABiOfu7dfQRAHBrOHABgPpRSn+51TM8AaJVycDhzAID5UKPMPgA6rXh4OHMAgPlQojzS65ieAdCOzr3DmQMAzId2t31Pr2NKrwNqra07dj1wIGosH84sAGAOPX32hnUrSyl1uoN6PgJQSumWbv3O8HYBAHPoxl43/4g+PwegG3Hd7PcAAPOgr3t2XwFQS/srs9sCAMyH2q593bP7CoBzNp56V0R8d1aLAIA5Vm/bun799n6O7P+jgGtcNeM9AMCcqyX+rt9j+w6AA2P1qojo+b5CAGD+lYhHjxw39rl+j+87AC5av36ilPKpGa0CAOZWjT97/dq1h/s9fKBvA1zRPfKpiOj54QIAwHyq962Io58Z5IyBAmB8fHwyav2tiOj5/kIAYF7UUlrvHx8fnxzkpIECICJiy/j6r9eITw96HgAwfLXEJ8/esO6bg543cABERKysR38not42k3MBgKG5ZenEod+fyYkzCoDx8fHJUqfeViN8URAANGPn0Vb3FzZv3nxkJif3/DKg6Wy7b/eGUrrXR8TLZnMdAKB/NeLBqK03bR0/dedMrzGjRwCes3X81J1lqnVuRP3ebK4DAPTtB1E6F8zm5h8xywCIiDh706kPTR1ddFFEfG221wIApvXVycXtC7du2LB7thea1VMAP6nWWr67a/fv1lo/HhGLh3VdACAmasSVWzas+0Q/X/Xbj6EFwHNu37FnY0TnLyPi4mFfGwASura26+X9fslPv4YeAM/ZtvOBC0u3fiRKvH2ufgYAHKtKxE21lj/dMr6ur6/3ncH159btu3adFd3Wr0bEe8K7BQDgBdWIB0vEF2pp//3WDWvn9AX2cx4AP+nO+x7Y3Cn1ooiyJaJuiojTI2JVRIzN5w4AaNhURDwVETujxvYocUep5dqzx9d9f74GzGsAvJDv7Nmz9Phud0nTOxhtO/c8fF3UeHXTOziGlfjvDWtfclHTMxhtB1utiUG+tW+uLIi/vH/8D6LxfxiMtn+9/judpjdwzOuctW7d3qZHwDDM+nMAAIDRIwAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQkAAAgIQEAAAkJAABISAAAQEICAAASEgAAkJAAAICEBAAAJCQAACAhAQAACQkAAEhIAABAQgIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQAASEgAAEBCAgAAEhIAAJCQAACAhAQAACQ01vQA8rr77seOP7Ls0Joy1VreKbFkttd76PHHl0Wtw5gGz6+UZbfveGDLbC/TrjFRx7qHjntm+RObN598cBjTYFCl6QHksG3nzpWlO/bGKN03R5QtEXFmRLyo6V2wADweUbdHbd0eEdcejSPXnzc+fqDpURz7BABz5upa2xt37HlbLd1fj4i3RcTipjfBCJiMGv9eovX5HRvXfvWSUjpND+LYJAAYum3bti1qrVzza7XUj0SU8ab3wKiqEfeWUv+k7n3yH7Zu3Xq06T0cWwQAQ3X7rt1viG73sxHxyqa3wDHknlLKFWdvWPeNpodw7BAADMV199+/ZOVU+fNa4n3hvyuYCzUiPnNCPfrh8fHxyabHMPr8j5pZu+3eB04v7XpNqfGaprdAAne02vWXXrt+/Q+bHsJoEwDMyp33PbC5U+rXI+JlTW+BRB5pdevFrz1j/Z1ND2F0CQBm7Nn3Q9dvRsTKprdAQvtqjTdvHT/tjqaHMJoEADOy7b7dG1qle1ONeHHTWyCxx7ut7hvOOf30e5oewujxUcAM7Jb77juhlM5/uPlD417U6ra+dOP27SuaHsLoEQAMbFEs+qz398OCcebSsaV/2/QIRo+nABjIHTvu/5Ua5QtN7wD+n1revWV83dVNz2B0CAD6duP27SuWji35QXjFPyxEj9TS2bR1w4b9TQ9hNHgKgL4tHVvye+HmDwvVKVHbH256BKPDIwD0ZdvOnStLbf8wIk5segvwgva32vW0165fv6/pISx8HgGgL60Ye1+4+cNCt7Lbab236RGMBgFAX2q3Xtr0BqAfflfpjwCgp9t27To3SmxqegfQl1fcsXP31qZHsPAJAHpqdcrPN70B6F83qt9ZehIA9Fbip5ueAPSvVetFTW9g4RMATOu66+pYRDm36R1A/2rEeVfX2m56BwubAGBaJ6x98LSIWNz0DmAgS86854FTmx7BwiYAmFa3dM5oegMwuM6YF+4yPQHAtEqtL2p6AzADtaxpegILmwBgWiWKrxmFEdSN6neXaQkAeijLml4ADK6UcnzTG1jYBADTKsX3RcAo8rtLLwIAABISAACQkAAAgIQEAAAkJAAAICEBAAAJCQCmVWvUpjcAg/O7Sy8CgGmV0j3Q9AZgRvY1PYCFTQAwrW6UPU1vAAZXovrdZVoCgGktnVh2fURMNr0DGMjkM1MTNzY9goVNADCtzZtPPhgR/9b0DqB/pcY1F27a9HTTO1jYBAB9aF8ZERNNrwD6crhTy5VNj2DhEwD0tGXj2h1R4jcjvKoYFrhaov7GOWes29X0EBY+AUBftmw47R8j6nsi4pmmtwDPa6JEufTsjeu/2PQQRoMAoG9bNq7/51pbZ9WIL4QXBsJCMVlq/FO3WzafvXHd55sew+jwfdHMyI3bt69YvGjJG9pRT41orWx6D+TT3d+Jsnvy6MQNXvAHAAAAAAAAAAAAAAAAAAAAMNr+B62wH3BJyxm9AAAAAElFTkSuQmCC"/></defs><style></style><use  href="#desktop-image" transform="matrix(.188,0,0,.188,0,0)"/></svg>`
documenter.icons["android"] = `<svg version="1.2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96"><defs><image width="128" height="128" id="android-image" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAACXBIWXMAAA7DAAAOwwHHb6hkAAAAGXRFWHRTb2Z0d2FyZQB3d3cuaW5rc2NhcGUub3Jnm+48GgAAC+FJREFUeJztndtvXMUdxz9zzq7X3rW9vsWOHRtyT0jELUAAUdHCA5c0ohK0tA+taCtVlfrQP6BPrdS+9rV9KFWR2kpVeqMFSgsIUS5RaQgJJSRAQoLjy9rr9d5t79lzZvqwcbwbX+Psue2ej2TJ9p79zezOd37fObMzswIbSaXmRqRu/Qg4CgwBmp3lNRAKGAdeEKb+076+6LhdBQm7AiczxbsV8mUBvXaV0QwoSAm0R7Z0xU7aEd8WAUxMqGg4WvgYGLYjfrMhEJfm87EDIyNivt6xbUnJobb8Nwgav24o1Pa29uLTdsQO2RFUCHG/HXGrKZfLFLI5TNMi0hqhI96JEMsTmrQkCmVbPYQATdNti7+IqawjwHP1jmuPACBu31sOKEU2lUFKC4CFuXmEEHTEO2suy6WzLMzXPWsuoyXSQldvj23xpbQwDfM+O2L7clRuWtbVxl/EKBk1fyulHGn8xbIt07QltgJKJQOllC1t5UsB6Lq+LN2HwrXJTAhBuCXsTH1COrpujw0YhoFS9uVTWyzAboQQdHZ3kc9kkFIRDodp7+xYdl13bw/lctnWNxAhCIfDlcFAnTFN07bMsogvBQAQaY0Q2TqAtCSavkoiE4JwS4uzFasTSkkMo2x7Ob60gGpWbXyfUyqVwMa7l0Ua893zOYZhIKX9jQ+BADyHaZqYNvt+NY6OAf537gKvvf1fJ4v0FZaU7BwZ4tEHDztWpqMCmJtfYGom7WSRvmJyOkVL2Jlb10UCC/AIuUKRdC7veLmBADyAUTaZmE65UnYgAJdRSjGemEZK6Ur5gQBcJpGcZf6azzGcJBCAi7jl+9UEAnAJN32/mkAALqCUYiyRdM33qwkE4AKJmVkWSiW3qwEEAnCcXKFIOuuu71cTCMBBvOL71QQCcAgv+X41gQAcIpH0ju9XEwjAAbxwv78agQBsxou+X00gABvxqu9XEwjARrzq+9UEArAJL/t+NYEAbKBklD3t+9U0lAByfYKJvRpm2IZNGuFK7Fzf2rGVUoxPzXja96vx7caQa0kParz7RAilQXdCce9fy/VbVi/gvaMh0lsFQsLh58t0J1YO7gffr6ZhMkB2i2Bx+2R6qyCxs34vLbFDI7210vOVBtn+lWP7xferaRgB9H8u0aqy7qf36NRjP63S4NPDSxs/NVkp61r85PvVNIwAolnF0MdLDVPsFkzuXvnlyRAYMcFcT+XHiAlkaGVvn9ytUexeemzonCSarU3/fvP9ahpmDACw6z2Lib0a8kqHPX+PzuB5STkqyG8VFLdoFLaA1bJyY4dKEJ2RtCcVHZOK8Lziwl1LvV9I2HXSWva8yWTKV75fTUMJoC2vGP7IYvTWSqNZrYKPHwlhxgRqAzcGZgRy2zRy20DcDqGiwowtPXHkjEVbvrb35wpFMrlCXV+HkzSMBSyy66RF2FD0ZBV9WUW5fWONfy1KQLld0JepxAmXFTvfr+39fvX9ahoqAwDM9woG0tRlALhIxICBBSj1aLQWKz5f8X1vz/NvhIbKAOkdGmOHQ3Vt/EWUBqOHdVK7KsErvu/eev560TAZIHOzxtghfdnRl60ixBNdB4lqEV7KfsS0ubZf94faORI/wJws8bfMGRZU1VZtARN36BiFEpnz/vX9ahpCAEZMMH7n8sYH+MGWB3i4Yw8AD8S28/3RY8hVpgg1BD8bOsJguHLc3HC4i59Pv1F7kYDUfW2IM2FExv4jXOymISxg/JCOXEXKeyP9V38fDHfSrkdWjdOuR642PsC+1v4Vr1NhgXps5cf8hu8FUOwTFAZWH+a/Vfjs6u+n5ifIWQurXpuzFjg1P3H17zfzn616rdoehW2t11lb7+F7C0jfvLaGf5t+jw8XJolpEf4zN7puvB9P/pN7ozdRlKUaMayEvK0TbXx1QfkB3wugMLB+EluvIasxlcXbxYsbulZtj244rlfxtQXIEJTdbIPOELT4+i30fgYotQuS+zRUSNB9yaJ9amkEvxAT5FYf09UFKSVyjZNGe+MhtOTSfIDaEUXd2gmmQjs+C2lv3yl4XgDjd+sUr6zCyQ3p3PJ3C82sNIhQkO+07UtPrrD2GcBSqqU02qIhnxyEcOU/sjuM9rsxe6t3g3g+fxlVKV7qAtPLA++YfrXxAVSXsyd+bQbPCyDAXgIBNDmBAJqcQABNTiCAJicQQJMTCKDJCQTQ5AQCaHICATQ5gQCanEAATY7nBaBXfZoqFOglZ75Na1MsyNot6fPLt5F5Dc8LYOiURWsGInkYPC1rBOE55i2015KQKsNUCf3VpNs1WhfPrweIJRV7XvVyq9ciTmTQT2TcrsaG8XwGCLCXQABNTiCAJicQQJMTCKDJCQTQ5PhbAB44m0F4oA43gq8F0DqnCJXdmxnUShIt69xXvduBrwUgJOw+4V4XjP8rhZAenpreAJ6fCVyP7acsohnF1C6NhaigoJcpDbbUXmQpWj+bv664CzvbQK/ddRSeNNALJnrWJPpBgbYz/j8lxPcCAOi/JOm/JBmfmmFyB5SeGap5XJ+T9P/y+rZojf1kF7K9dltY/JUU0dP+Ogp2PXxtAdVkcgWyef/3SKdpCAGUjDKJGX+f1+cWvheAVIrLiSTS54Mxt/C9ABLJFIbh//P63MLXAsjk8r4+p9cL+FYAFd+fdbsavseXAgh8v374UgCB79cP3wkgkyus6fva3PKpYbGJ1bna3PLnaEXvr/K9XnwlgJJhrHu/33J5gdA1J3NtZvYuerpWZKF0mZbR65tO9gO+mQqWSjE2ub7vayVJ/y/GyD3cjRUP03quSPvx61+lG39lBr1osbAvip4x6Xx9Fs1ovDGHbwSQSKYolTe2PDyUKtNzbPqGyhMWdLyZpuPN9A3F8Tq+sID1fD9g83heABvx/YDN42kBbNT3AzaPpwUwOT2zYd8P2ByeFUA6lyebL7pdjYbHkwIoGQZTwTy/I3hOAIHvO4vnBBD4vrN4SgCB7zuPZwQQ+L47eEIAUga+7xaeEMBkMvB9t3BdAIHvu4urAlgwyoHvu4xrApBSMZ6YDnzfZVwTwGQyRckIfN9tXBFAOpsP9vF5BMcFEPi+t3BUAOWyWfH9Nb6KNcBZHF0TuGfnMD/89lcJ2n91Rob6HS3PMQEoBZ2xKIcO7nWqyIAN4JgADKOE8kjXH52Y4pOLY8xmsgD0dsXZu2OYkaEBl2vmPI4IwDTLWJb7u2pyhSLPv/IWl8YS1zxymXdOfsiO4UG+8sgX6IhFV3x+I2K7AKSUGGX3j1LL5Yv8+thL5ItzRNsiHDq4j8GBXgAmEjO8f+YTLo5N8uwfXuQ7Tx8h3h5zucbOYKsAFFAySrg96lMK/vTyG+SLc9y8bStf+/JDtEWWThLbv/Mm7jt0kGMvvs7oxBR/efnfPPPU4wixRtAGwdbbwLJhoDww1Xv+0hhjiSQdsShPH61t/EWirRG+fvQh2mNtXJ6c5sLn13eqmF+xTQCmaWKa7qd+gHMXRgE4fPt+WluWN/4irZEI99y2H4CzFz53pG5uY4sALMuKGx6a559JV0b7w4Pr32OPDFbuBFLpnK118gq2CMAom7fUfn2WuyhVOTNA19Z/ubpeuUYqn58CvUHssQClPDV86upsB2Ayuf5nEInpyj7E7s4OW+vkFVxfEeQEu7cPA3Dig7NIa/WebUnJux+cA2DPlec0Ok0hgIN7d9Ad7yA5m+WF148j5XIRSEvywmvvkEpn6Yl3cmD3ducr6gK2zAMIIQoeGgKgaxpPPvpFnvvzPzh99jxTM2nuv/MAQ1v7ABhPzHD85BmmZmYJh0I8+diDaLq3+obQhS2nVNvi1eOJ1LOmNL9rR+wbYTyR5I8vv0FulUWo8Y4YTz3+JbYN9Dlcs/UJhUK/2tbf+716x7VFAJcvZ3sIG1NSSs8dQWOaFqc++pRPLl5mNlvpVD3xTvbuHOGOA7sJ6fo6EZxHE5qJ2TIwMhKv+0oa20brE1Oz3zSl9ZxS0lu51GcIIWQoFPnW0Jb4722Jb0fQRSYmMndZmvkbUPu9mA28jKZppkCcbdH0Z/r7u9+3q5z/A5PG0HtVm0QYAAAAAElFTkSuQmCC"/></defs><style></style><use  href="#android-image" transform="matrix(.75,0,0,.75,0,0)"/></svg>`
documenter.icons["iphone"] = documenter.icons["ipad"] = `<svg version="1.2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96"><defs><image width="128" height="128" id="iphone-image" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAACXBIWXMAAA7DAAAOwwHHb6hkAAAAGXRFWHRTb2Z0d2FyZQB3d3cuaW5rc2NhcGUub3Jnm+48GgAACVNJREFUeJztnXtwFdUdxz9nLzcPSEgAJUYUhAQcJm2Q3HuLFhkzrVhLsQ+lTKl1yvBHZ+QftdrH9DHaqaOtdqbWP3zMVJyxdiyC2gKttAVLEYjl3kQejQgJjxaBxEqAhJD3nv6xgATzunD3nLP37GfmDhPu7v6+ufvJ3bPn7J4VaCQWi1UJIe4AyoASwNGZRyEu0CylbHAcZ20ymdyhK4jQUTSRSNwgpXwKuEVHfdMQQrzV19f3QF1d3S7ltVUXjMfji4CXgHzVtQ3njBDinmQy+brKokoFiMViNwshNgI5KusGiB4hxPxkMvlPVQWVHXOrq6vzhBAvE+78oYhKKV8sLy/PVVVwlKpCbW1tS4UQUxSVe1NKud5xnM5MbMx13TwhxOeBL2die8Mwtbi4+FvACwpqqRNACLFIRR0p5Ru1tbV3+rDpp2Ox2EohxGIftn0xi1AkgMrTrpiKIo7jrPdr20KIt/za9kXEFdVRI0B1dXUeUKyilpRyro+bn+Pjti9kgqp2gJJDQEdHh8qG3z3xeLwX2CCl7M3EBoUQo4BqYGkmtjeSkrm5uVGgy+9CytoAChHAMmCZEFr6uQKFLV2vIYMQCmA5oQCWY1wbQEZHIxzjYmUE6fYies7ojtEPYz5pt2gy3fOfxB03TXcUX3FaGsn5+/dxWg/rjgIYdAjoSSzP+p0P4I4vpzdxr+4Y5zFGAFl4te4IynALJ+mOcB5jBAjRQyiA5YQCWE4ogOWEAlhOKIDlhAJYTiiA5YQCWE4ogOWEAlhOKIDlhAJYTiiA5YQCWE4owBCMcrxXNmPMJWGmUDYOllTALZPh6gLo6oPHt8GqPbqT+UMowFnG5sLD8+AL0/pPmpAbgQc+EwqQ1VRcAb+5DUoLBn6/KBeiDvS4anOpwHoBphTBcwtgfN7Qy+VEslOALG/iDE1hDjz/xeF3fksHtPeoyaQaqwW4twquHTv8cu995H8WXVgrwFUFcPenRrbsnxr8zaITawW4berIzvGbTsOGg/7n0YW1Anz2mpEt97Mt0N3nbxadWCvAFSOYpvLFXbD5v/5n0Ym1Arhy6Pdf2g2/ekdNFp1Y2w+w5zhUXPnJ/2/phEe3wF8PqM+kA2sFeKUe5k/1evl6XNh3HP64D9Y2QFu37nTqyGoBHAEFZ+cn6+r1BnbO8f5x+NzvYUI+NLVD3wW9fAIoKYBrC70zhe4+aDgBrb7P2aWerBNg8lhYNBOqSuD6CTA6+vF7ze3wbjNs+g9sOQwnOuFIm/de/ijvzKB6ivcaqHew8QSs2Qer3s8eGbJGgClF8IObYN613l/+QJSMgdunea8+6Z3jn+yCMVGYVOgN+AxF+Tj47hxYNgueSmbHCGFWCLCkAh6aA3lp/DYR4e30SYXp1yvOg0fmQbwUHt4MnRmZjlIPgRfgvgR8Z7ae2gvLvf6E5ev7ty+CRKD7AZbN0rfzz3HjJHi0Wm+GyyGwAswYD/cndKfwWFA2slFFEwmkAAL46c0QMSS9K4M7XmDIR5geN10DVVfpTuEhgV9v904xg0ggG4F3TNedwKO9B360KdjDxYEU4EYDptlzJdz3N6g5ojvJ5RG4Q0BRLkwcrTsF/G538Hc+BFCAaeN0J/B4NQt6ASGAAlxXpDsBfNAKh07pTpEZAidAQXT4Zfwmm4aLAydANKI7Qf8RxqATOAFMuFt3cpF3U0k2YMDHmR6nDBiHF3g3kWYDgROg6bTuBB7LY9lxKAicAKZ0uZaMgWdv964kCjKBE2D/Cegw5AKMeCm88lWYE+CHnQROgB4X3m3SneJjpo+HFQvhsWpzRifTIYCR4V9HdSf4JF+Z4V1rGDQCKcCb+4e/s0cHYwN4ahhIAY60wbYPdKfoT3cfbDykO0X6BFIAgJWGDca8thc+NOuhoCMisAL84xDs/lB3Co9eF1bs0J3i0gisABL4RY33r25e/jccNaSDKl0CKwDAjmZYv19vho/OwLN1ejNcDoEWAODnW/T2Dv6yBk4HeHg48AKc6oLvbfTu9VPN63vhL5q/gS6XwAsAUNsETyfV1mxogce2qq3pB1khAMBvd3iNMRU0t3v3A5oyJnE5ZI0AAE/U+H+N/v/OwLJ1wW31X0zABzP70yfhwY3wk7nw9ZmDL+dKSB3zZgBrbof8qHev4YIyGD/E7GG1TV57w5Qh6UyQVQKA1ynzyNuwrhHurvBuIyvM8b6uD570viHWNMCxAf6Cn3wHbr0OFk6Hyone9DEtnbCrGd7YBxsPmtHvkEmyToBzpI55L/AmjhjJJA69Lqw/4L1sIavaAIMR5Bk8/MYKAUIGJxTAckIBLCcUwHJCASwnFMByQgEsJxTAckIBLCcUwHJCASwnFMByQgEsJxTAckIBLMcYAURrFky7OUKcVnPubDVGgGjyGZyWRt0xfEccbyBa+5zuGOcx5pIwp/Uwea8tQUZHIxxjYmUU6fYiesy6hdi4T9q0DyiTDPIwM60YcwgI0UMogOWEAlhOKIDlGNcIVMRp4M/ArrM/VwJfAgq0JdKEbQL0Ak90dHQ8Xl9f3+/msLlz5xZ2d3f/WEr5EGDApPRqsEmAbtd176qrq1s30Jtbt25tA34Yj8e3AauAAM76lz7WtAGklPcPtvMvJJVKrQEeVBDJCKwQQEq5s7a29vmRLp9KpZ4BdvsYyRisEAB4AXDTWN4FVviUxSisEMBxnLfTXUdKudmPLKZhhQCu6zZfwmrHMh7EQKwQIBKJFKa7jpSy2I8spmGFAK7rVqa7TiQS+bQfWUzDCgGEEIvTXUdKmfY6QUSJAPn5+VonU5VS3hWLxapGunwikUgAX/Mx0nDIrq6uHhWFlAiwadOmTuCkilqD4AghXp09e/aVwy1YWVk5UUr5B/R+O7Y0NjYqeUKiyl8ypbDWQJRFIpGaqqqq2GALJBKJRE5OTg2g++k/yia+VTkWsBq4VWG9gShzHGd7LBZb7TjOStd1d0opheM4s4BvSCnvxIx20WpVhZRdplZRUZGTn5//HlCmqmZAOdDR0TGzvr5eSbtJme1nf6FvAwY8/ddYul3XXapq54Pir7tUKrVVCPFNIHsv/b10TgOL6+rq0u62vhyUX/hw9OjRPaWlpWsdx7kemKq6vqFsEEIsSqVSSnc+aL5UPZFI3OC67kIhxAygBDMaYCpwgWZgr+M467Zv375TV5D/A8uZWLRL+PaBAAAAAElFTkSuQmCC"/></defs><style></style><use  href="#iphone-image" transform="matrix(.75,0,0,.75,0,0)"/></svg>`


documenter.icons["game"] = `<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 -960 960 960" width="1em" fill="currentColor"><path d="M182-200q-51 0-79-35.5T82-322l42-300q9-60 53.5-99T282-760h396q60 0 104.5 39t53.5 99l42 300q7 51-21 86.5T778-200q-21 0-39-7.5T706-230l-90-90H344l-90 90q-15 15-33 22.5t-39 7.5Zm16-86 114-114h336l114 114q2 2 16 6 11 0 17.5-6.5T800-304l-44-308q-4-29-26-48.5T678-680H282q-30 0-52 19.5T204-612l-44 308q-2 11 4.5 17.5T182-280q2 0 16-6Zm482-154q17 0 28.5-11.5T720-480q0-17-11.5-28.5T680-520q-17 0-28.5 11.5T640-480q0 17 11.5 28.5T680-440Zm-80-120q17 0 28.5-11.5T640-600q0-17-11.5-28.5T600-640q-17 0-28.5 11.5T560-600q0 17 11.5 28.5T600-560ZM310-440h60v-70h70v-60h-70v-70h-60v70h-70v60h70v70Zm170-40Z"></path></svg>`
documenter.icons["application"] = `<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 -960 960 960" width="1em" fill="currentColor"><path d="M520-600v-240h320v240H520ZM120-440v-400h320v400H120Zm400 320v-400h320v400H520Zm-400 0v-240h320v240H120Zm80-400h160v-240H200v240Zm400 320h160v-240H600v240Zm0-480h160v-80H600v80ZM200-200h160v-80H200v80Zm160-320Zm240-160Zm0 240ZM360-280Z"></path></svg>`
documenter.icons["education"] = `<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 -960 960 960" width="1em" fill="currentColor"><path d="M480-120 200-272v-240L40-600l440-240 440 240v320h-80v-276l-80 44v240L480-120Zm0-332 274-148-274-148-274 148 274 148Zm0 241 200-108v-151L480-360 280-470v151l200 108Zm0-241Zm0 90Zm0 0Z"></path></svg>`
documenter.icons["business"] = documenter.icons["service"] = `<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 -960 960 960" width="1em" fill="currentColor"><path d="M160-120q-33 0-56.5-23.5T80-200v-440q0-33 23.5-56.5T160-720h160v-80q0-33 23.5-56.5T400-880h160q33 0 56.5 23.5T640-800v80h160q33 0 56.5 23.5T880-640v440q0 33-23.5 56.5T800-120H160Zm240-600h160v-80H400v80Zm400 360H600v80H360v-80H160v160h640v-160Zm-360 0h80v-80h-80v80Zm-280-80h200v-80h240v80h200v-200H160v200Zm320 40Z"></path></svg>`
documenter.icons["demo"] = `<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 -960 960 960" width="1em" fill="currentColor"><path d="m480-400-80-80 80-80 80 80-80 80Zm-85-235L295-735l185-185 185 185-100 100-85-85-85 85ZM225-295 40-480l185-185 100 100-85 85 85 85-100 100Zm510 0L635-395l85-85-85-85 100-100 185 185-185 185ZM480-40 295-225l100-100 85 85 85-85 100 100L480-40Z"></path></svg>`
documenter.icons["theme"] = `<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 -960 960 960" width="1em" fill="currentColor"><path d="M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 32.5-156t88-127Q256-817 330-848.5T488-880q80 0 151 27.5t124.5 76q53.5 48.5 85 115T880-518q0 115-70 176.5T640-280h-74q-9 0-12.5 5t-3.5 11q0 12 15 34.5t15 51.5q0 50-27.5 74T480-80Zm0-400Zm-220 40q26 0 43-17t17-43q0-26-17-43t-43-17q-26 0-43 17t-17 43q0 26 17 43t43 17Zm120-160q26 0 43-17t17-43q0-26-17-43t-43-17q-26 0-43 17t-17 43q0 26 17 43t43 17Zm200 0q26 0 43-17t17-43q0-26-17-43t-43-17q-26 0-43 17t-17 43q0 26 17 43t43 17Zm120 160q26 0 43-17t17-43q0-26-17-43t-43-17q-26 0-43 17t-17 43q0 26 17 43t43 17ZM480-160q9 0 14.5-5t5.5-13q0-14-15-33t-15-57q0-42 29-67t71-25h70q66 0 113-38.5T800-518q0-121-92.5-201.5T488-800q-136 0-232 93t-96 227q0 133 93.5 226.5T480-160Z"></path></svg>`
documenter.icons["bot"] = `<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 -960 960 960" width="1em" fill="currentColor"><path d="M160-120v-200q0-33 23.5-56.5T240-400h480q33 0 56.5 23.5T800-320v200H160Zm200-320q-83 0-141.5-58.5T160-640q0-83 58.5-141.5T360-840h240q83 0 141.5 58.5T800-640q0 83-58.5 141.5T600-440H360ZM240-200h480v-120H240v120Zm120-320h240q50 0 85-35t35-85q0-50-35-85t-85-35H360q-50 0-85 35t-35 85q0 50 35 85t85 35Zm0-80q17 0 28.5-11.5T400-640q0-17-11.5-28.5T360-680q-17 0-28.5 11.5T320-640q0 17 11.5 28.5T360-600Zm240 0q17 0 28.5-11.5T640-640q0-17-11.5-28.5T600-680q-17 0-28.5 11.5T560-640q0 17 11.5 28.5T600-600ZM480-200Zm0-440Z"></path></svg>`
documenter.icons["market"] = documenter.icons["all apps"] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" style="wxth: 100%;height:100%"><path fill="#F3B335" d="M96.96 501.84q-14.688 0-25.704-11.016t-11.016-25.704v-318.24q0-14.688 11.016-25.704t25.704-11.016h67.32v-6.12q0-38.556 26.622-65.178T256.08 12.24q38.556 0 65.178 26.622T347.88 104.04v6.12h67.32q14.688 0 25.704 11.016t11.016 25.704v318.24q0 14.688-11.016 25.704t-25.704 11.016H96.96Zm0-36.72h318.24v-318.24H347.88v55.08q0 7.803-5.3122 13.0784-5.306 5.2816-13.158 5.2816-7.8458 0-13.0478-5.2816-5.202-5.2754-5.202-13.0784v-55.08H201v55.08q0 7.803-5.3122 13.0784-5.306 5.2816-13.158 5.2816-7.8458 0-13.0478-5.2816-5.202-5.2754-5.202-13.0784v-55.08H96.96v318.24Zm104.04-354.96h110.16v-6.12q0-23.256-15.912-39.168t-39.168-15.912q-23.256 0-39.168 15.912t-15.912 39.168v6.12ZM96.96 465.12v-318.24 318.24Z"></path><rect fill="#F3B335" x="91" y="140" width="331" height="355"></rect>    <circle cx="219" cy="239" r="16" fill="#1A1508"></circle><circle cx="293" cy="239" r="16" fill="#1A1508"></circle><path d="M191 318 Q256 382 321 318" stroke="#1A1508" stroke-width="20" stroke-linecap="round" fill="none"></path></svg>`
documenter.icons["friendship"] = documenter.icons["person-add"]
documenter.icons["tools"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="m358.15-505.84 88.7-89.31-69.08-69.7-24.08 24.08q-8.31 8.31-20.58 8.81-12.26.5-21.57-8.81t-9.31-21.38q0-12.08 9.31-21.39L335-707l-61.54-61.54-89.31 89.31 174 173.39Zm320.7 321.3 89.3-89.31-61.54-61.54-24.07 23.47q-8.93 8.92-20.89 9.11-11.96.19-21.27-9.11-9.3-9.31-9.3-21.08 0-11.77 9.3-21.08l23.47-24.07-69.31-68.7-88.7 88.7 173.01 173.61ZM697.46-760l63.16 63.15L697.46-760Zm-521.3 620q-15.47 0-25.81-10.35Q140-160.69 140-176.16V-273q0-7.23 2.62-13.77 2.61-6.54 8.23-12.15l164.54-164.54-181.47-181.85Q120-659.23 120-679.23t13.92-33.92l105.62-105.62q13.92-13.92 33.92-13.61 20 .3 33.92 14.23l182.85 181.84 164.85-165.46q9.31-9.31 20.46-13.77 11.15-4.46 23.31-4.46 12.15 0 23.3 4.46 11.16 4.46 20.46 13.77l59.16 60.93q9.31 9.3 13.57 20.46 4.27 11.15 4.27 23.3 0 12.16-4.27 22.81-4.26 10.65-13.57 19.96L637.69-489.23l181.08 181.85q13.92 13.92 13.92 33.92t-13.92 33.92L713.15-133.92Q699.23-120 679.23-120t-33.92-13.92L463.46-315.39 298.92-150.85q-5.61 5.62-12.15 8.23Q280.23-140 273-140h-96.84ZM200-200h62.54l392.38-391.77-63.15-63.15L200-262.54V-200Zm423.85-423.23-32.08-31.69 63.15 63.15-31.07-31.46Z"/></svg>`
documenter.icons["tuition"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M480-252.31q-59.08 0-113.92 19.04-54.85 19.04-101.47 57.88.77 5.47 4.24 9.81 3.46 4.35 7.69 5.58h406.54q4.23-1.23 7.69-5.58 3.46-4.34 4.23-9.81-45.85-38.84-100.69-57.88-54.85-19.04-114.31-19.04Zm0-60q69 0 129 21t111 59v-555.38q0-4.62-3.85-8.46-3.84-3.85-8.46-3.85H252.31q-4.62 0-8.46 3.85-3.85 3.84-3.85 8.46v555.38q51-38 111-59t129-21Zm0-146.15q-28.85 0-49.42-20.58Q410-499.61 410-528.46t20.58-49.42q20.57-20.58 49.42-20.58t49.42 20.58Q550-557.31 550-528.46t-20.58 49.42q-20.57 20.58-49.42 20.58ZM252.31-100Q222-100 201-121q-21-21-21-51.31v-615.38Q180-818 201-839q21-21 51.31-21h455.38Q738-860 759-839q21 21 21 51.31v615.38Q780-142 759-121q-21 21-51.31 21H252.31ZM480-398.46q54.15 0 92.08-37.92Q610-474.31 610-528.46t-37.92-92.08q-37.93-37.92-92.08-37.92t-92.08 37.92Q350-582.61 350-528.46t37.92 92.08q37.93 37.92 92.08 37.92Zm0-130Z"/></svg>`

documenter.icons["library-add"]= `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M550-410q12.77 0 21.38-8.62Q580-427.23 580-440v-90h90q12.77 0 21.38-8.62Q700-547.23 700-560t-8.62-21.38Q682.77-590 670-590h-90v-90q0-12.77-8.62-21.38Q562.77-710 550-710t-21.38 8.62Q520-692.77 520-680v90h-90q-12.77 0-21.38 8.62Q400-572.77 400-560t8.62 21.38Q417.23-530 430-530h90v90q0 12.77 8.62 21.38Q537.23-410 550-410ZM322.31-260Q292-260 271-281q-21-21-21-51.31v-455.38Q250-818 271-839q21-21 51.31-21h455.38Q808-860 829-839q21 21 21 51.31v455.38Q850-302 829-281q-21 21-51.31 21H322.31Zm0-60h455.38q4.62 0 8.46-3.85 3.85-3.84 3.85-8.46v-455.38q0-4.62-3.85-8.46-3.84-3.85-8.46-3.85H322.31q-4.62 0-8.46 3.85-3.85 3.84-3.85 8.46v455.38q0 4.62 3.85 8.46 3.84 3.85 8.46 3.85Zm-140 200Q152-120 131-141q-21-21-21-51.31v-485.38q0-12.77 8.62-21.39 8.61-8.61 21.38-8.61t21.39 8.61q8.61 8.62 8.61 21.39v485.38q0 4.62 3.85 8.46 3.84 3.85 8.46 3.85h485.38q12.77 0 21.39 8.61 8.61 8.62 8.61 21.39 0 12.77-8.61 21.38-8.62 8.62-21.39 8.62H182.31ZM310-800v480-480Z"/></svg>`

documenter.icons["badge"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#8884"><path d="m363-310 117-71 117 71-31-133 104-90-137-11-53-126-53 126-137 11 104 90-31 133ZM480-28 346-160H160v-186L28-480l132-134v-186h186l134-132 134 132h186v186l132 134-132 134v186H614L480-28Zm0-112 100-100h140v-140l100-100-100-100v-140H580L480-820 380-720H240v140L140-480l100 100v140h140l100 100Zm0-340Z"/></svg>`


documenter.icons["turbostore"] = documenter.icons["turbo"] = `<svg fill="currentColor" style="width:1.5em;height:1.5em" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <circle cx="256" cy="256" r="206" fill="#F3B335"></circle>
  <circle cx="188" cy="204" r="24" fill="#1A1508"></circle>
  <circle cx="324" cy="204" r="24" fill="#1A1508"></circle>
  <path d="M156 300 Q256 396 356 300" stroke="#1A1508" stroke-width="30" stroke-linecap="round" fill="none"></path>
</svg>`


documenter.icons["profile slide"] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#8884"><path d="M120-574v-85l181-181h85L120-574Zm0-196v-70h70l-70 70Zm527 67q-10-11-21.5-21.5T602-743l97-97h85L647-703ZM220-361l77-77q7 11 14.5 20t16.5 17q-28 7-56.5 17.5T220-361Zm480-197v-2q0-19-3-37t-9-35l152-152v86L700-558ZM436-776l65-64h85l-64 64q-11-2-21-3t-21-1q-11 0-22 1t-22 3ZM120-375v-85l144-144q-2 11-3 22t-1 22q0 11 1 21t3 20L120-375Zm709 83q-8-12-18.5-23T788-335l52-52v85l-11 10Zm-116-82q-7-3-14-5.5t-14-4.5q-9-3-17.5-6t-17.5-5l190-191v86L713-374Zm-233-26q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm56.5-103.5Q560-527 560-560t-23.5-56.5Q513-640 480-640t-56.5 23.5Q400-593 400-560t23.5 56.5Q447-480 480-480t56.5-23.5ZM160-160v-31q0-34 17-63t47-44q51-26 115.5-44T480-360q76 0 140.5 18T736-298q30 15 47 44t17 63v31q0 17-11.5 28.5T760-120H200q-17 0-28.5-11.5T160-160Zm81-40h478q-2-9-7-15.5T699-226q-36-18-91.5-36T480-280q-72 0-127.5 18T261-226q-8 4-13 11t-7 15Zm239 0Zm0-360Z"/></svg>`

documenter.icons["event"] = `<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 -960 960 960" width="1em" fill="currentColor"><path d="M438-226 296-368l58-58 84 84 168-168 58 58-226 226ZM200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z"></path></svg>`




documenter.icons['deployed code'] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M440-183v-274L200-596v274l240 139Zm80 0 240-139v-274L520-457v274Zm-40-343 237-137-237-137-237 137 237 137ZM160-252q-19-11-29.5-29T120-321v-318q0-22 10.5-40t29.5-29l280-161q19-11 40-11t40 11l280 161q19 11 29.5 29t10.5 40v318q0 22-10.5 40T800-252L520-91q-19 11-40 11t-40-11L160-252Zm320-228Z"/></svg>`
documenter.icons['minimize'] = `<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#888"><path d="M280-120q-17 0-28.5-11.5T240-160q0-17 11.5-28.5T280-200h400q17 0 28.5 11.5T720-160q0 17-11.5 28.5T680-120H280Z"/></svg>`



//@ FLAGS

documenter.icons["flag-tr"] = `<svg xmlns="http://www.w3.org/2000/svg" id="flag-icons-tr" viewBox="0 0 640 480"><g fill-rule="evenodd"><path fill="#e30a17" d="M0 0h640v480H0z"/>    <path fill="#fff" d="M407 247.5c0 66.2-54.6 119.9-122 119.9s-122-53.7-122-120 54.6-119.8 122-119.8 122 53.7 122 119.9"/>    <path fill="#e30a17" d="M413 247.5c0 53-43.6 95.9-97.5 95.9s-97.6-43-97.6-96 43.7-95.8 97.6-95.8 97.6 42.9 97.6 95.9z"/>    <path fill="#fff" d="m430.7 191.5-1 44.3-41.3 11.2 40.8 14.5-1 40.7 26.5-31.8 40.2 14-23.2-34.1 28.3-33.9-43.5 12-25.8-37z"/>  </g></svg>`
documenter.icons["flag-az"] = `<svg xmlns="http://www.w3.org/2000/svg" id="flag-icons-az" viewBox="0 0 640 480">  <path fill="#3f9c35" d="M.1 0h640v480H.1z"/>  <path fill="#ed2939" d="M.1 0h640v320H.1z"/>  <path fill="#00b9e4" d="M.1 0h640v160H.1z"/>  <circle cx="304" cy="240" r="72" fill="#fff"/>  <circle cx="320" cy="240" r="60" fill="#ed2939"/>  <path fill="#fff" d="m384 200 7.7 21.5 20.6-9.8-9.8 20.7L424 240l-21.5 7.7 9.8 20.6-20.6-9.8L384 280l-7.7-21.5-20.6 9.8 9.8-20.6L344 240l21.5-7.7-9.8-20.6 20.6 9.8z"/></svg>`




documenter.when("[documenter-icon]",function(el){
  if(documenter.icons[el.getAttribute("documenter-icon")]!=null){
    el.innerHTML = documenter.icons[el.getAttribute("documenter-icon")].split("<svg").join('<svg fill="currentColor" style="width:1.5em;height:1.5em" ');
  }else{
    // Bilinmeyen ikon adi HTML olarak yorumlanmaz.
    el.textContent = el.getAttribute("documenter-icon")
  }
})
/*
documenter.when("[documenter-path]",function(el){
  if(documenter.icons[el.getAttribute("documenter-path")]!=null){
    el.innerHTML = documenter.icons[el.getAttribute("documenter-path")].split("<svg").join('<svg fill="currentColor" style="width:1.5em;height:1.5em" ');
  }else{
    el.innerHTML = el.attr("documenter-path")
  }
})
*/

Components.Icon = function(code){
  if(!code || documenter.icons[code] == null) return ""
  return documenter.icons[code].split("<svg").join('<svg fill="currentColor" style="width:1.5em;height:1.5em" ');
}

Components.Icons = function(){
  Components.Modal({text:`<div style='font-size:2em;' grid-4 gap>`+Object.keys(documenter.icons).map((i)=>{
    return `<div flex-cy><div documenter-icon='${i}'></div> <div mute>${i}</div></div>`
  }).join("")+"</div>" })
}
// ---- Yeni ikon seti eslemesi ----
// Kalan eski ikon adlari lucide sprite ikonlarina baglanir (marka ikonlari haric).
;(function(){
  var esleme = {
    "double_arrow_down": "chevron-down",
    "more": "ellipsis",
    "check": "check",
    "times": "x",
    "edit": "pencil",
    "favorite": "star",
    "email": "mail",
    "user": "user-round",
    "search": "search",
    "close": "x",
    "copy": "copy",
    "waiting": "hourglass",
    "plus": "plus",
    "person-cancel": "user-x",
    "star": "star",
    "help": "circle-help",
    "qr": "qr-code",
    "delete": "trash-2",
    "verify": "badge-check",
    "send-message": "send-horizontal",
    "send": "send-horizontal",
    "call": "phone",
    "person-add": "user-plus",
    "profile": "user-round",
    "power": "power",
    "play": "play",
    "minimize": "minus",
    "logout": "log-out",
    "remove": "trash-2"
  }
  for (var ad in esleme) {
    documenter.icons[ad] = '<svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-' + esleme[ad] + '"/></svg>'
  }
})()

// ---- Dinamik ikon eslemesi ----
// Disaridan gelen ad (sosyal ag, tarayici, cihaz) yalnizca bu whitelist ile
// sabit bir sprite id'sine cevrilir; bilinmeyen ad HTML olarak basilamaz.
Components.IconAliases = {
  social: {
    instagram: "i-brand-instagram",
    youtube: "i-brand-youtube",
    x: "i-brand-x",
    twitter: "i-brand-x",
    kick: "i-brand-kick",
    twitch: "i-brand-twitch",
    linkedin: "i-brand-linkedin",
    tiktok: "i-brand-tiktok",
    steam: "i-brand-steam",
    github: "i-brand-github",
    website: "i-globe",
    facebook: "i-globe"
  },
  device: {
    // tarayicilar
    chrome: "i-globe", chromium: "i-globe", edge: "i-globe", firefox: "i-globe",
    opera: "i-globe", brave: "i-globe", vivaldi: "i-globe", safari: "i-compass",
    // cihazlar
    android: "i-smartphone", iphone: "i-smartphone", phone: "i-smartphone", mobile: "i-smartphone",
    ipad: "i-tablet", tablet: "i-tablet",
    desktop: "i-monitor", windows: "i-monitor", mac: "i-laptop", macos: "i-laptop",
    linux: "i-terminal", electron: "i-app-window", tv: "i-tv", watch: "i-watch",
    gamepad: "i-gamepad", console: "i-gamepad-2"
  }
}

Components.IconId = function(kind, name){
  var map = Components.IconAliases[kind] || {}
  var key = String(name == null ? "" : name).trim().toLowerCase()
  if (Object.prototype.hasOwnProperty.call(map, key)) return map[key]
  return kind === "device" ? "i-monitor-smartphone" : "i-globe"
}

Components.SocialIcon = function(name){ return Components.IconId("social", name) }
Components.DeviceIcon = function(name){ return Components.IconId("device", name) }

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!Api/Api.html <script>
 (function(){ let that=$Rendex['Api'];

































}).bind($Rendex['Api'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!Api/Cable.js
function Cable(url, payload) {
  let base = {}
  let ws = null;
  let queue = [];
  let retry = 1000;
  const maxRetry = 16000;
  const listeners = {};
  let reconnectTimer = null;

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const CODES = {
    "ping":0,
    "connected":1,
    "disconnected":2,
    "user":3,
    "room":4,
    "broadcast":5,
    "direct":6,
    "info":7,
    "kick":8,
    "kicked":9,
    "message":10,
  }

  const REVERSE_CODES = Object.entries(CODES).reduce((acc, [key, value]) => {
    acc[value] = key;
    return acc;
  }, {});

  // =====================
  // BINARY ENCODE
  // =====================

  function encodeMessage(type, target, message) {
    const jsonString = JSON.stringify(message);
    const jsonBytes = encoder.encode(jsonString);

    const buffer = new ArrayBuffer(1 + 8 + jsonBytes.length);
    const view = new DataView(buffer);

    view.setUint8(0, type);

    let bigTarget = BigInt(target);
    view.setBigUint64(1, bigTarget, false);

    const byteArray = new Uint8Array(buffer, 9);
    byteArray.set(jsonBytes);

    return buffer;
  }

  function decodeMessage(buffer) {
    const view = new DataView(buffer);

    const type = view.getUint8(0);
    const source = view.getBigUint64(1, false);

    const messageBytes = new Uint8Array(buffer, 9);
    const messageString = decoder.decode(messageBytes);
    const message = JSON.parse(messageString);

    return { type, source, message };
  }

  // =====================
  // CONNECT
  // =====================

  function connect() {
    if (base.stop === true) return; // HARD STOP CHECK

    ws = new WebSocket(url);
    ws.binaryType = "arraybuffer";

    ws.onopen = () => {
      retry = 1000;

      ws.send(
        encoder.encode(JSON.stringify(payload)).buffer
      );

      flush();
    };

    ws.onmessage = (e) => {
      handleBinaryMessage(e.data); 
    };

    ws.onclose = (event) => {



      console.log("Code:", event.code);        // Close code (e.g. 1000, 1006, etc.)
      console.log("Reason:", event.reason);    // Reason string (if provided by server)
      console.log("Was clean:", event.wasClean);
      
      emit("*",{type:"closed",data:event,source:0})
      emit("closed",event,0)

      if (base.stop !== true) {
        reconnectTimer = setTimeout(connect, retry);
        retry = Math.min(retry * 2, maxRetry);
      }
    };

    ws.onerror = () => {
      // force close to trigger reconnect logic properly
      ws.close();
    };
  }

  // =====================
  // HARD CLOSE
  // =====================

  function close() {
    base.stop = true;

    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }

    queue = [];

    if (ws) {
      ws.onclose = null; // prevent reconnect logic
      ws.close();
      ws = null;
    }
  }

  // =====================
  // SEND
  // =====================

  function up(type, target, data) {
    if (base.stop === true) return;

    if(CODES[type]==null){
      console.warn("Cable::Unknown message type:", type);
      return;
    }

    let buffer = encodeMessage(CODES[type],target,data)
    
    if (ws && ws.readyState === 1) {
      ws.send(buffer);
    } else {
      if (queue.length > 100) queue.shift();
      queue.push(buffer);
    }
  }

  function flush() {
    while (queue.length && ws && ws.readyState === 1) {
      ws.send(queue.shift());
    }
  }

  // =====================
  // RECEIVE
  // =====================

  function handleBinaryMessage(buffer) {
    let response = decodeMessage(buffer)
    response.type = REVERSE_CODES[response.type]

    if(response.type=="connected" || response.type=="disconnected"  || response.type=="user" ){
      response.message.id = BigInt(response.message.id)
    }

    if(response.type=="room"){
      for(let i=0;i<response.message.length;i++){
        response.message[i].id = BigInt(response.message[i].id)
      }
    }

    if(response.type=="user"){
      base.user = response.message
    }
    
    if(response.type=="kicked" && base.user && response.source==base.user.id){
      base.stop = true
    }

    emit(response.type,response.message,response.source)
    emit("*",response)
  }

  function handleTextMessage(data) {
    console.warn("Text fallback:", data);
  }

  // =====================
  // EVENTS
  // =====================

  function on(type, callback) {
    if (!listeners[type]) listeners[type] = [];
    listeners[type].push(callback);
  }

  function emit(type, payload, source) {
    if (listeners[type]) {
      listeners[type].forEach(fn => fn(payload, source));
    }
  }

  // =====================
  // INIT
  // =====================

  connect();

  base.up = up
  base.on = on
  base.close = close

  return base
}


Cable.channels = {}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!Api/Messaging.js
Components.IframeMessaging = Components.IframeMessaging || {}

Components.IframeMessaging.FindIframe = function(event){
  const iframes = document.getElementsByTagName('iframe');
  for (let iframe of iframes) {
    try {
      // Yalnizca gercek kaynak pencere eslesmesi; event.data.url guvenilmez.
      if (iframe.contentWindow === event.source) {
        return iframe;
      }
    } catch (error) {
      return null
    }
  }
  return null
}
window.addEventListener('message', function(event) {
  if(!Components.IsTrustedMessage(event)) return
  let data = event.data
  if(!data || typeof data !== "object") return
  let iframe = Components.IframeMessaging.FindIframe(event)
  //console.log(data,iframe)
  console.log(data)
  if(data.action=="<debugger"){
    debugger
  }

  if(iframe){
    var channel_id = parseInt(iframe.getAttribute("channel-id"));
    let AppAccess = (iframe.getAttribute("app-access")||"").split(",").map(e=>e.trim()).filter(e=>e)
    if(data.action=="<auth" && AppAccess.includes("auth") ){
      debugger
      event.source.postMessage( {">auth":iframe.getAttribute("auth")},Components.IframeOrigin(iframe));
    }

    //! Add access 
    //+ POST API
    if( data.action=="<post/list" ){
      data.parameters = data.parameters||{}; data.parameters.group_nick=Route.parameters().group; data.parameters.channel_nick=Route.parameters().action;
      Route.api({api:'/!api/post/list',data:data.parameters}).then(e=>{
        //event.source.postMessage({action:">post/list",parameters:e.data || []}, Components.IframeOrigin(iframe))
        if(e.data){
          for(let post of e.data){
            iframe.contentWindow.postMessage({action:">post/list+",parameters: {data:post, source:"TOPLUYO"}  } , Components.IframeOrigin(iframe))
          }
        }

        iframe.contentWindow.postMessage({action:">post/list",parameters: {data:e.data,source:"TOPLUYO"}},Components.IframeOrigin(iframe))
      })
    }
    if( data.action=="<post/add" ){
      data.parameters = data.parameters||{}; 
      data.parameters.channel_id = channel_id;
      Route.api({api:'/!api/post/add',data:data.parameters})
    }
    if( data.action=="<post/set" ){
      data.parameters = data.parameters||{}; data.parameters.group_nick=Route.parameters().group; data.parameters.channel_nick=Route.parameters().action;
      Route.api({api:'/!api/post/set',data:data.parameters})
    }
    if( data.action=="<post/del" ){
      data.parameters = data.parameters||{}; data.parameters.group_nick=Route.parameters().group; data.parameters.channel_nick=Route.parameters().action;
      Route.api({api:'/!api/post/del',data:data.parameters})
    }

    //+ Park API
    if( data.action=="<park/list" ){
      data.parameters = data.parameters||{}; 
      data.parameters.channel_id = channel_id;
      Route.api({api:'/!api/park/list',data:data.parameters}).then(e=>{
        //event.source.postMessage({action:">post/list",parameters:e.data || []}, Components.IframeOrigin(iframe))
        let mycsv = ParseMyCSV(e.data)
        for(let index in mycsv){
          let park = mycsv[index]
          $Base.define("$park."+channel_id+"."+park.id, park)
          $Base.set("$park."+channel_id+"."+park.id, park)
        }
        //$Data["$park"][channel_id]=idfy(mycsv)
        //iframe.contentWindow.postMessage({action:">park/list",parameters: {data:mycsv,source:"TOPLUYO"}},Components.IframeOrigin(iframe))
      })
    }
    if( data.action=="<park/set" ){
      data.parameters = data.parameters||{};
      data.parameters.channel_id = channel_id;
      Route.api({api:'/!api/park/set',data:data.parameters})
    }
    if( data.action=="<park/del" ){
      data.parameters = data.parameters||{};
      data.parameters.channel_id = channel_id;
      Route.api({api:'/!api/park/del',data:data.parameters})
    }

    //+ Pass API
    if( data.action=="<pass/get" ){
      Route.api({api:'/!api/pass/get',data:{}}).then(e=>{
        iframe.contentWindow.postMessage({action:">pass/get",parameters: {data:e.data,source:"TOPLUYO"}},Components.IframeOrigin(iframe))
      })
    }

    //------------------------------------------------------
    //+ SIGNAL API
    if( data.action=="<signal/join" ){
      Route.channel_id = channel_id
      if(Cable.channels[channel_id]!=null){
        Cable.channels[channel_id].close()
      }

      if(Route.channel_id>0){
        Cable.channels[channel_id] = Cable(SIGNAL_SOCKET_END_POINT+"/!private/"+channel_id,
          channel_id+";;NONE;;"+$Base.get("user.name","Guest")+";;"+$Base.get("user.image","") )
      }else{
        Cable.channels[channel_id] = Cable(SIGNAL_SOCKET_END_POINT+"/!public/"+channel_id,
          $Base.get("user.name","Guest")+";;"+$Base.get("user.image","") )
      }




      //!! HERE WILL UPDATE
      // Signal broadcast
      Cable.channels[channel_id].on("message",function(data,source){
        iframe.contentWindow.postMessage({action:">signal/message",parameters: {data,source}},Components.IframeOrigin(iframe))
      })

      Cable.channels[channel_id].on("room",function(data,source){
        data.map(e=>e.image=MARKTOP.fixurl(e.image))
        iframe.contentWindow.postMessage({action:">signal/room",parameters: {data,source}},Components.IframeOrigin(iframe))
      })

      Cable.channels[channel_id].on("user",function(data,source){
        data.image=MARKTOP.fixurl(data.image)
        iframe.contentWindow.postMessage({action:">signal/user",parameters: {data,source}},Components.IframeOrigin(iframe))
      })
      
      Cable.channels[channel_id].on("user",function(data,source){
        data.image=MARKTOP.fixurl(data.image)
        iframe.contentWindow.postMessage({action:">signal/user",parameters: {data,source}},Components.IframeOrigin(iframe))
      })
      
      Cable.channels[channel_id].on("connected",function(data,source){
        data.image=MARKTOP.fixurl(data.image)
        iframe.contentWindow.postMessage({action:">signal/connected",parameters: {data,source}},Components.IframeOrigin(iframe))
      })

      Cable.channels[channel_id].on("disconnected",function(data,source){
        data.image=MARKTOP.fixurl(data.image)
        iframe.contentWindow.postMessage({action:">signal/disconnected",parameters: {data,source}},Components.IframeOrigin(iframe))
      })
      
      Cable.channels[channel_id].on("kicked",function(data,source){
        data.image=MARKTOP.fixurl(data.image)
        iframe.contentWindow.postMessage({action:">signal/kicked",parameters: {data,source}},Components.IframeOrigin(iframe))
      })
      

/*
  // Signal room
  if(message.startsWith(">signal/room")){
    let channel_id = message.split(' ',2)[1]  
    let parameters = message.substring(">signal/room".length+2+channel_id.length)
    let income = JSON.parse(parameters);
    income.map(e=>e.user.is_friend=$Base.get('friends.'+e.user.id,false)?true:( $Base.get('user.id',0)==e.user.id ? true: false))
    App.Channel.Iframe.contentWindow.postMessage({action:">signal/room",parameters: income},App.Channel.Iframe.src)
    return
  }

  // Signal Hash
  if(message.startsWith(">signal/hash")){
    let parameters = message.substring(">signal/hash".length).trim()
    Route.signalWS.hash = parameters
    App.Channel.Iframe.contentWindow.postMessage({action:">signal/hash",parameters: JSON.parse(parameters)},App.Channel.Iframe.src)
    return
  }

*/

      
    }
    
    if( data.action=="<signal/room" ){
      Cable.channels[channel_id].up("room",0,"")
    }
    if( data.action=="<signal/broadcast" ){
      Cable.channels[channel_id].up("broadcast",BigInt(0),data.parameters.data)
    }
    if( data.action=="<signal/direct" ){
      Cable.channels[channel_id].up("direct",BigInt(data.parameters.source),data.parameters.data)
    }
    if( data.action=="<signal/kick" ){
      Route.api({api:"/!api/channel/options/set",data:{channel_id,"add_read_minus_user_id":data.parameters.data}}).then(e=>{
        Cable.channels[channel_id].up("kick",BigInt(data.parameters.source),data.parameters.data)
      })
    }
    //------------------------------------------------------


    if(data.kick && AppAccess.includes("kick")){
      documenter.post(base("!api/room/kick",Parameters.group_nick,Parameters.channel_nick),{member_nick:data.kick}).then(e=>e.json()).then(e=>{
        event.source.postMessage( {kick:data.kick,response:e.data} , Components.IframeOrigin(iframe) );
      })
    }
    if(data.del && AppAccess.includes("del")){
      documenter.post(base("!api/room/del",Parameters.group_nick,Parameters.channel_nick),{member_nick:data.kick}).then(e=>e.text()).then(e=>{
        Render.UpdateMembers()
        Render.GO(data.post)
      })
    }
    if(data.action=="exit" /*&& AppAccess.includes("exit")*/){
      iframe.src = "about:blank"
      iframe.remove()
      document.body.classList.remove("mobile-attach")
      let channel_id = iframe.getAttribute("channel-id")
      Cable.channels[channel_id].close()
      //document.body.classList.remove("room-connect-view")
      //Render.UpdateActiveLink()
    }
    if(data.action=="resize"){
      App.Channel.Show($Base.get("#last-voice-channel"))
    }
    if(data.go && AppAccess.includes("go")){
      //Render.GO(data.go)
    }
  }
  if(data.action=="update:turbo"){
    Components.Turbo.updateHeader()
  }


});



documenter.when("iframe[channel-id]", function (iframe) {
  iframe.addEventListener("load", function () {
    iframe.contentWindow.postMessage({action:">topluyo/browser",parameters: {data:{
      "Electron": window.Electron != null,
      "Flutter": window.Flutter != null,
      "Browser": !window.Electron && window.Flutter,
    },source:"TOPLUYO"}},Components.IframeOrigin(iframe))
  }, { once: true });
});


documenter.then("iframe[channel-id]",function(el){
  
  setTimeout(e=>{
    if(el.parentElement==null){
      if(Cable.channels[el.getAttribute("channel-id")]){
        Cable.channels[el.getAttribute("channel-id")].close()
      }
    }
  },1000)

  
    

})



//+ using new post income
$Base.on("$post._._",function(source,parameters,oldValue,newValue){
  let channel_id = parseInt(parameters[0])
  let post_id    = parseInt(parameters[1])
  let iframe     = $("iframe[channel-id='"+channel_id+"']")
  if(iframe){
    iframe.contentWindow.postMessage({action:">post/list+",parameters: {data:$Base.get('$post.'+channel_id+'.'+post_id), source:"TOPLUYO"}  } , Components.IframeOrigin(iframe))
  }
})
$Base.ondel("$post._._",function(source,parameters,oldValue){
  let channel_id = parseInt(parameters[0])
  let post_id    = parseInt(parameters[1])
  let iframe     = $("iframe[channel-id='"+channel_id+"']")
  if(iframe){
    iframe.contentWindow.postMessage({action:">post/list-",parameters: {data:post_id,source:"TOPLUYO"}} , Components.IframeOrigin(iframe))
  }
})



//+ using new park income
$Base.on("$park._._",function(source,parameters,oldValue,newValue){
  let channel_id = parseInt(parameters[0])
  let post_id    = parseInt(parameters[1])
  let iframe     = $("iframe[channel-id='"+channel_id+"']")
  let mycsv      = newValue
  if(typeof(newValue)=="string"){
    mycsv      = ParseMyCSV($Base.get('$park.'+channel_id+'.'+post_id))[0]
    $Data["$park"][channel_id][post_id] = mycsv
  }
  
  if(iframe){
    iframe.contentWindow.postMessage({action:">park/list+",parameters: {data:mycsv, source:"TOPLUYO"}  } , Components.IframeOrigin(iframe))
  }
})
$Base.ondel("$park._._",function(source,parameters,oldValue){
  let channel_id = parseInt(parameters[0])
  let park_id    = parseInt(parameters[1])
  let iframe     = $("iframe[channel-id='"+channel_id+"']")
  if(iframe){
    let val = oldValue || {id:park_id}
    
    iframe.contentWindow.postMessage({action:">park/list-",parameters: {data:val,source:"TOPLUYO"}} , Components.IframeOrigin(iframe))
  }
})



function ParseMyCSV(text){
	if(!text) return [];
	const rows = text.split("\n");
	if(rows.length < 2) return [];
	const headers = rows[0].split(",");
	const result = [];
	for(let r=1;r<rows.length;r++){
		const row = rows[r];
		if(!row) continue;
		const values = row.split(",");
		const obj = {};
		for(let i=0;i<headers.length;i++){
			let value = values[i] || "";
			value = value
				.replaceAll("&#44;", ",")
				.replaceAll("&#10;", "\n");
			obj[headers[i]] = value;
		}
		result.push(obj);
	}
	return result;
}



;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!Language/LanguageSelector.html <script>
 (function(){ let that=$Rendex['LanguageSelector'];


  documenter.on("click","[button-language-selector]",function(){
    Components.Modal({
      title:Lang("select language"),
      text:$Rendex['LanguageSelector'](),
      button:false
    })
  })

  documenter.on("click","[data-set-lang]",function(){
    Lang.lang = this.attr("data-set-lang")
    document.documentElement.attr("lang",Lang.lang)
    if(typeof App !== "undefined" && App.LocalizeLabels) App.LocalizeLabels()
    Route.api({api:"/!api/user/lang/set",data:{lang:Lang.lang}}).then(e=>{documenter.alert.status(e)})
    Components.Modal.hide()
  })

  $Base.on("user.lang",function(){
    Lang.lang = $Base.get("user.lang")
    document.documentElement.attr("lang",Lang.lang)
    if(typeof App !== "undefined" && App.LocalizeLabels) App.LocalizeLabels()
    Route.refresh()
    ContextMenu["#Refresh"]()
    $Rendex['Footer.Notification.Panel']["#Refresh"]()
    Cookie.set("lang",Lang.lang)
  })
}).bind($Rendex['LanguageSelector'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!Language/_.js
const Lang = function (data, ...args) {
  let responses = []
  for(let key of data.split(";;").filter(e=>e.trim())){
    let text = Lang[Lang.lang]?.[key];
    if (!text) {
      responses.push(`{{Lang(${Lang.escape(key)})}}`);
      continue
    }
    text = text.replace(/\$(\d+)/g, (match, index) => {
      let arg = args[parseInt(index)]
      return typeof arg !== "undefined" ? Lang.escape(arg) : match;
    });
    responses.push(text);
  }
  return responses.join("\n")
};

// Kullanici/API verisi ceviri metnine gomulurken kacislanir.
Lang.escape = function(value){
  return String(value==null ? "" : value)
    .split("&").join("&amp;")
    .split("<").join("&lt;")
    .split(">").join("&gt;")
    .split('"').join("&quot;")
    .split("'").join("&#39;")
}

Lang.lang = (typeof Cookie !== "undefined" && Cookie.get) ? Cookie.get("lang") || "tr" : "tr";
if(Lang.lang=="null") Lang.lang = "tr";


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!Language/az.js
Lang.az = {
  "mention everyone helper":"Bütün server üzvlərinə bildiriş göndərir",
  "group not found": "Server tapılmadı.",
  "api not found": "API tapılmadı!",
  "rate limit error": "Sürət limiti xətası, bu IP ünvanından çox sayda əməliyyat aparılır.",
  "your membership not found": "Üzvlüyünüz tapılmadı!",

  "__TEAM__": "__TEAM__",
  "team not found": "Komanda tapılmadı.",
  "member accepted to the team": "Üzv komandaya qəbul edildi.",
  "user not found in team join list": "İstifadəçi komandanın qoşulma siyahısında tapılmadı.",
  "the team founder cannot leave the team": "Komanda qurucusu komandadan ayrıla bilməz.",
  "you left the team": "Komandadan ayrıldınız.",
  "you are already member of this team": "Siz artıq bu komandanın üzvüsünüz.",
  "member was kicked out of the team": "Üzv komandadan çıxarıldı.",
  "group level has not access team actions": "Server səviyyəsi komanda əməliyyatları üçün kifayət deyil.",
  "team data changed": "Komanda məlumatları dəyişdirildi.",
  "you are already a member of another team": "Bu server daxilində artıq başqa bir komandanın üzvüsünüz.",
  "your request to join has been notified": "Komandaya qoşulma istəyiniz bildirildi.",
  "your request to join the team has been cancelled": "Komandaya qoşulma istəyiniz ləğv edildi.",
  "request to join the team was rejected": "İstifadəçinin komandaya qoşulma istəyi rədd edildi.",
  "all requests to join the team were rejected": "Komandaya qoşulma ilə bağlı bütün istəklər rədd edildi.",

  "user not found": "İstifadəçi tapılmadı!",
  "channel not found": "Kanal tapılmadı!",
  "role not found": "Rol tapılmadı!",
  "message can not be empty": "Mesaj məzmunu boş ola bilməz.",

  "__GROUP__": "__GROUP__",
  "group name length must be at least 3 characters": "Qrup adının uzunluğu ən azı 3 simvol olmalıdır.",
  "group description length must be at least 3 characters": "Qrup təsvirinin uzunluğu ən azı 3 simvol olmalıdır.",
  "you are joined to group": "Serverə qoşuldunuz.",
  "user already member or user blocked": "İstifadəçi artıq üzvdür və ya bloklanıb.",
  "group join request sended": "Serverə qoşulma istəyiniz göndərildi.",
  "you already join request sended": "Serverə qoşulma istəyiniz artıq göndərilib!",
  "user has not sent a request to join the group": "İstifadəçi serverə qoşulma istəyi göndərməyib!",
  "member accepted": "Üzv qəbul edildi.",
  "member rejected": "Üzv rədd edildi.",
  "user kicked": "İstifadəçi serverdən çıxarıldı!",
  "you left the group": "Qrupdan ayrıldınız.",
  "leave from group": "Serverdən ayrıl",
  "kick member": "Serverdən çıxart",
  "member kicked": "Üzv serverdən çıxarıldı.",
  "the group founder cannot leave the group": "Server qurucusu serverdən ayrıla bilməz!",
  "you are already member": "Siz artıq bu serverin üzvüsünüz.",
  "are you sure leave from $0 group?": "$0 serverindən ayrılmaq istədiyinizə əminsiniz?",
  "you have already zero model group": "Yeni server yaratmaq üçün,\n sahib olduğunuz digər serverlər ən azı 2-ci səviyyə və ya daha yuxarı olmalıdır.",

  "__MESSAGE__": "__MESSAGE__",
  "request limit out": "Çox sayda istək göndərildi. İstək limiti aşıldı.",
  "message target not found": "Mesaj göndərmək üçün hədəf tapılmadı.",
  "user accept only friends message": "İstifadəçi yalnız dostlarından gələn mesajları qəbul edir.",
  "write your message": "Mesajınızı yazın...",
  "user message blocked": "İstifadəçi bloklandı, artıq sizə yaza bilməz.",
  "user message already blocked": "İstifadəçi artıq bloklanıb.",
  "user message unblocked": "İstifadəçi blokdan çıxarıldı.",
  "you are blocked message": "İstifadəçi sizi blokladığı üçün mesaj yaza bilməzsiniz.",
  "write your message...": "mesajınızı yaz...",
  "user accept message only friends": "İstifadəçi yalnız dostlarının mesajlarını qəbul edir.",
  "message seen": "Görüldü",
  "send message": "Mesaj göndər",
  "send turbo": "Turbo göndər",

  
  "__NOTIFICATIONS__": "__NOTIFICATIONS__",
  "all": "Hamısı",
  "notifications": "Bildirişlər",
  "$0 mentioned you in $1": "$0 sizi $1 kanalında qeyd etdi",
  "$0 earned you turbo": "$0 sizə turbo qazandırdı =)",
  "your friend $0 joined": "Dostunuz $0 Engelsiz Meydan'a qoşuldu",
  "$0 send you $1 TURBO": "$0 sizə $1 TURBO göndərdi",
  "enable notifications": "Bildirişləri aktiv et",
  "enable notifications message": "Mesaj bildirişlərini aktiv et",
  "enable notifications turbo": "TURBO əməliyyatları üçün bildirişləri aktiv et",
  "enable notifications mention": "Qeyd olunma bildirişlərini aktiv et",
  "enable notifications friendship": "Dostlarla bağlı bildirişləri aktiv et",
  "enable notifications news": "Yeni yeniləmələr üçün bildirişləri aktiv et",
  "enable notification when offline": "Tətbiqdən kənardaykən bildiriş almaq üçün bildirişləri aktiv edin.",
  "notification settings updated": "Bildiriş ayarları yeniləndi",
  "if you not get notification": "Bildirişlər düzgün gəlmirsə, yanındakı düymə ilə yenidən aktiv edin.",
  "reactive notifications": "Bildirişi Yenilə",

  "__TURBO__": "__TURBO__",
  "2FA already created": "2FA qurulumu artıq tamamlanıb",
  "2fa verify code is not correct": "2FA kodu düzgün deyil",
  "turbo transfer success": "Turbo köçürülməsi uğurla tamamlandı",
  "turbo transfer fail": "Turbo köçürülməsi baş tutmadı.",
  "this api using post method": "Bu API POST metodundan istifadə edir.",
  "quantity must great then 0": "Miqdar 0-dan böyük olmalıdır",
  "you have not balance": "Kifayət qədər balansınız yoxdur",
  "you can not send turbo yourself": "Özünüzə turbo göndərə bilməzsiniz",
  "nick property length must be great then 3 char": "Nick ən azı 3 simvoldan uzun olmalıdır",
  "nick property length must be less then 32 char": "Nick 32 simvoldan qısa olmalıdır",
  "server level 0 can have only 9 channel": "Server səviyyəsi 1 olduqda yalnız 9 kanal yarada bilərsiniz.",
  "your friend joined": "Dəvət etdiyiniz dostunuz artıq qoşuldu =)",
  "your friend earned turbo to you": "Dostunuz sizə turbo qazandırdı",
  "your friend transfered turbo to you": "Dostunuz sizə turbo göndərdi.",

  "___LOGIN___": "",
  "you are logined already": "Siz artıq daxil olmusunuz",
  "this is not a valid email address": "Bu etibarlı e-poçt ünvanı deyil",
  "email": "E-Poçt",
  "password": "Şifrə",
  "register": "Qeydiyyat",
  "this mail address not accept": "Bu e-poçt domeni qəbul edilmir. E-poçt domeniniz bunlardan biri ola bilər: gmail.com, yahoo.com, outlook.com, hotmail.com, icloud.com, mail.yandex.com, mail.ru, gmx.com, topluyo.com, proton.me",
  "another user has registered with this IP address": "Bu IP ünvanı ilə son 24 saat ərzində başqa bir istifadəçi qeydiyyatdan keçib. Qeydiyyat üçün 24 saat gözləyin və ya Google ilə daxil olun",
  "password must be at least 8 characters long": "Şifrə minimum 8 simvol olmalıdır",
  "the password must have at least one character": "Şifrədə ən azı bir böyük hərf olmalıdır. (A-Z)",
  "the password must contain at least one special character": "Şifrədə ən azı bir xüsusi simvol olmalıdır. (,!*-~)",
  "this email address is being used by another user": "Bu e-poçt ünvanı başqa bir istifadəçi tərəfindən istifadə olunur",
  "verify code is not working": "Təsdiqləmə kodu etibarsızdır.",
  "your email not verified": "E-poçt ünvanınız hələ təsdiqlənməyib, zəhmət olmasa gələnlər qutusunu yoxlayın.",
  "login success": "Uğurla daxil olundu",
  "incorrect password": "Şifrə yanlışdır",
  "logged out of the device": "Cihazdan çıxış edildi",
  "login with google": "Google ilə daxil ol",
  "login with kick": "Kick ilə daxil ol",
  "login with email": "E-poçt ilə daxil ol",
  "login with qr": "QR ilə daxil ol",
  "login with topluyo": "Engelsiz Meydan Web ilə daxil ol",
  "show qr code": "QR kodunu göstər",
  "scan with camera": "Kamera ilə skan et",
  "connect a device with qr": "QR ilə cihaz bağla",


  "___USER___": "",
  "add friend": "Dost əlavə et",
  "cancel add request": "İstəyi geri götür",
  "remove friend": "Dostluqdan çıxar",
  "accept friend": "Dostluğu qəbul et",
  "friend request sended": "Dostluq istəyi göndərildi",
  "friend request already sended": "Dostluq istəyi artıq daha əvvəl göndərilib.\nBir az səbirli ol =)",
  "friend request accepted": "Dostluq istəyi qəbul edildi",
  "maximum waiting list": "10-dan çox gözləyən dostluq istəyiniz var, daha çox istək göndərə bilməzsiniz!",
  "user has blocked you": "İstifadəçi sizi bloklayıb, dostluq istəyi göndərə bilməzsiniz =(",
  "you has blocked user": "Blokladığınız istifadəçiyə dostluq istəyi göndərə bilməzsiniz =(",
  "friend want list": "Dostluq istəkləri",
  "we are happy you are friend with you": "Özünüzlə dost olmağınıza çox sevindik =)",

  "popular groups": "Populyar qruplar",

  "success": "Uğurlu!",
  "error": "Xəta!",
  "save": "Yadda saxla",
  "edit": "Redaktə et",
  "copied": "Kopyalandı",
  "live": "Canlı",
  "member": "Üzv",
  "visitor": "Ziyarətçi",
  "online": "Onlayn",
  "offline": "Oflayn",
  "invite": "Dəvət et",
  "founder": "Qurucu",
  "teams": "Komandalar",
  "cancel": "Ləğv et",
  "warning": "Xəbərdarlıq",
  "confirm": "Təsdiqlə",
  "info": "Məlumat",
  "create": "Yarat",
  "update": "Yenilə",
  "delete": "Sil",
  "are you sure?": "Əminsiniz?",

  "group settings": "Qrup ayarları",
  "join": "Qoşul",
  "join group": "Serverə qoşul",
  "join topluyo": "Engelsiz Meydan'a qoşul",
  "group join list": "Qoşulma istəkləri",
  "problem": "Problem yarandı",
  "a problem occurred": "Problem yarandı",
  "permission problem": "Səlahiyyət problemi",
  "permission denied": "İcazə rədd edildi",
  "permission error": "İcazə xətası",

  "___HOME___": "___HOME___",
  "$0 user joined": "$0 istifadəçi qoşuldu",
  "edit home page": "Ana səhifəni redaktə et",

  "___CONTEXT_MENU_ROLE___": "___CONTEXT_MENU_ROLE___",
  "delete role": "Rolu sil",
  "edit role": "Rolu redaktə et",

  "___ROLE___": "___ROLE___",
  "roles": "Rollar",
  "create new role": "Yeni rol yarat",
  "role created": "Rol yaradıldı",
  "role name...": "rol adı...",
  "roles setted": "Rollar təyin edildi",
  "update role": "Rolu yenilə",
  "role edited": "Rol yeniləndi",
  "change group settings": "Qrup ayarlarını dəyişmə",
  "role add set del": "Rol yaratma/dəyişmə/silmə",
  "channel add set del": "Kanal yaratma/dəyişmə/silmə",
  "member accept block kick role": "Üzv qəbul etmə/bloklama/çıxarma/rol vermə",
  "post set del": "Paylaşımı dəyişmə/silmə",
  "room accept kick": "Otağa qəbul etmə/çıxarma",
  "team create manage": "Komanda yaratma/idarəetmə",
  "are you sure delete $0 role?": "$0 rolunu silmək istədiyinizə əminsiniz?",
  "role deleted": "Rol silindi",
  "role name length must be at least 3 characters": "Rol adının uzunluğu ən azı 3 simvol olmalıdır",
  "role count can be max 19": "Maksimum 19 rol yarada bilərsiniz",

  
  "___CREW___": "___CREW___",
  "crew": "Komanda",
  "crews": "Komandalar",
  "create new crew": "Yeni komanda yarat",
  "crew created": "Komanda yaradıldı",
  "edit crew": "Komandanı redaktə et",
  "update crew": "Komandanı yenilə",
  "crew updated": "Komanda yeniləndi",
  "delete crew": "Komandanı sil",
  "crew deleted": "Komanda silindi",
  "crew name...": "komanda adı...",
  "are you sure delete $0 crew?": "$0 komandasını silmək istədiyinizə əminsiniz?",
  "crew name length must be at least 3 characters": "Komanda adının uzunluğu ən azı 3 simvol olmalıdır",
  "crew count can be max 32": "Maksimum 32 komanda yarada bilərsiniz",

  "___IMAGE___": "___IMAGE___",
  "file size great than $0kb": "Fayl ölçüsü $0kb-dan böyükdür. Zəhmət olmasa daha kiçik bir şəkil seçin",
  "file too large": "Fayl ölçüsü icazə veriləndən böyükdür!",
  "file upload error": "Fayl yükləmə xətası!",
  "file format problem": "Fayl formatı uyğun deyil!",
  "system error": "Sistem xətası: Sistem tərəfindən yaranan bir xəta baş verdi.",

  "___PROFILE___": "___PROFILE___",
  "user name": "İstifadəçi adı",
  "user nick": "Ləqəb",
  "user about": "Haqqımda",
  "usernick length must be at least 4 characters": "İstifadəçi ləqəbinin uzunluğu ən azı 4 simvol olmalıdır",
  "username length must be at least 4 characters": "İstifadəçi adının uzunluğu ən azı 4 simvol olmalıdır",
  "about me length max 1024 characters": "Haqqımda mətni maksimum 1024 simvol ola bilər",
  "ip address": "IP ünvanı",
  "this device": "Bu cihaz",
  "client key": "CLIENT KEY",
  "logout other devices": "Digər cihazlardan çıxış et",
  "profile updated": "Profil məlumatları yeniləndi",
  "are you sure block $0?": "$0 istifadəçisini bloklamaq istədiyinizə əminsiniz?",
  "block": "Blokla",
  "block this user": "Bu istifadəçini blokla",
  "user blocked": "İstifadəçi bloklandı!",
  "are you sure unblock $0?": "$0 istifadəçisinin blokunu açmaq istədiyinizə əminsiniz?",
  "unblock": "Bloku aç",
  "unblock this user": "Bloku aç",
  "user unblocked": "İstifadəçinin bloku açıldı!",
  "user groups": "Qurucusu olduğu serverlər",
  "user not logined": "Əməliyyat aparmaq üçün daxil olun",

  "___HEADER___": "",
  "logout": "Çıxış et",
  "settings": "Ayarlar",
  "are you sure for logout?": "Çıxış etmək istədiyinizə əminsiniz?",
  "are you sure exit from this device": "Bu cihazdan çıxış etmək istədiyinizə əminsiniz?",
  "change theme": "Temanı dəyiş",

  "__SETTINGS__": "",
  "my profile": "Profilim",
  "image,name,nick,about_me": "Profil şəkli, istifadəçi adı, haqqımda",
  "accounts": "Hesablar",
  "social accounts": "Sosial media hesabları",
  "security": "Təhlükəsizlik",
  "email,2fa,password": "E-poçt, 2FA, şifrə ayarları",
  "email address": "E-poçt ünvanı",
  "permissions": "İcazələr",
  "blocked users": "Bloklanmış istifadəçilər",
  "devices": "Cihazlar",
  "your account has not 2fa": "Hesabınızda 2FA (İki faktorlu doğrulama) aktiv deyil!",
  "download authy": "Authy tətbiqini yüklə",
  "install 2fa": "2FA (İki faktorlu doğrulama) qur",
  "your account have 2fa": "Hesabınızda 2FA (İki faktorlu doğrulama) quraşdırılıb",
  "code": "Kod",
  "select language": "Dili dəyiş",



  "__NEW_GROUP__": "",
  "new group": "Yeni server",
  "group name": "Server adı",
  "group description": "Server açıqlaması",
  "create new group": "Yeni qrup yarat",
  "group created": "Server yaradıldı! Yönləndirilirsiniz =)",
  "homepage text must be at least 140 characters": "Ana səhifə mətni ən azı 140 simvol olmalıdır",
  "homepage text must be at most 1024 characters": "Ana səhifə mətni maksimum 1024 simvol ola bilər",
  "homepage changed": "Ana səhifə mətni dəyişdirildi",

  "__GROUP_SETTINGS__": "",
  "group profile": "Server profili",
  "group image,name,nick,about_me": "Server loqosu, adı, haqqında",
  "group nick": "Server kod adı",
  "share topluyo": "Ana səhifəni paylaş",
  "share group": "Serveri paylaş",
  "group name must min 4 char": "Server adı minimum 4 simvol olmalıdır",
  "group updated": "Server yeniləndi",
  "image not found": "Şəkil tapılmadı",
  "group social accounts updated": "Serverin sosial media hesabları yeniləndi",
  "group permissions": "Server icazələri",
  "discovery,join,abuse,monatization": "kəşf, qoşulma, filtrlər, monetizasiya",
  "discover me": "Kəşfə çıxar",
  "yes": "Bəli",
  "no": "Xeyr",
  "membership method": "Üzvlük üsulu",
  "controlled membership (request, acceptance)": "Nəzarətli üzvlük (istək, qəbul)",
  "anyone can become a member": "Hər kəs üzv ola bilər",
  "abuse filter": "Söyüş filtri",
  "active": "Aktiv",
  "passive": "Passiv",
  "enable monetization": "Monetizasiyanı aktiv et",
  "enable monetization info": "Monetizasiyanı aktiv etdikdə səhifənizin sağ yuxarı hissəsində reklamlar göstəriləcək və hər baxışda TURBO qazanacaqsınız.",

  "___CHANNEL___": "",
  "new channel": "Yeni kanal",
  "channel nick must min 3 char": "Kanal adının uzunluğu minimum 3 simvol olmalıdır",
  "channel name...": "Kanal qısa adı...",
  "channel description": "Kanal açıqlaması",
  "channel read roles": "Kanalı oxuya bilənlər",
  "channel write roles": "Kanala yaza bilənlər",
  "channel control roles": "Kanalı idarə edə bilənlər",
  "role everyone": "Hər kəs",
  "role members": "Üzvlər",
  "channel type:": "Kanal növü",
  "channel type:message": "Mesaj",
  "channel type:voice": "Səs",
  "channel type:website application": "Veb-sayt tətbiqi",
  "channel type:application": "Tətbiq",
  "source url": "Mənbə URL",
  "channel type:page": "Səhifə",
  "channel created": "Kanal yaradıldı",
  "channel updated": "Kanal yeniləndi",
  "channel deleted": "Kanal silindi",
  "edit channel": "Kanalı redaktə et",
  "remove channel": "Kanalı sil",
  "remove channel?": "Kanal silinsin?",
  "are you sure remove $0 channel": "#$0 kanalını silmək istədiyinizə əminsiniz?",
  "same channel error": "Eyni adda başqa bir kanal mövcuddur",
  "add my favorite": "Seçilmişlərə əlavə et",
  "remove my favorite": "Seçilmişlərdən çıxar",
  "favorite added": "Seçilmişlərə əlavə edildi",
  "favorite removed": "Seçilmişlərdən çıxarıldı",
  "application channels": "Tətbiq kanalları",
  "text channels": "Mətn kanalları",
  "voice channels": "Səs kanalları",

  
  "__MARKET__": "",
  "comments": "Şərhlər",
  "comment": "Şərh yaz",
  "comment added": "Şərh əlavə edildi",
  "run app": "İşə sal",
  "publisher about": "Yayımçı haqqında",
  "publisher apps": "Yayımçının tətbiqləri",
  "my apps": "Tətbiqlərim",
  "market": "Market",
  "home": "Ana səhifə",
  "app about": "Haqqında",
  "all apps": "Hamısı",
  "theme": "Tema",
  "education": "Təhsil",
  "service": "Xidmət",
  "game": "Oyun",
  "business": "Biznes",
  "friendship": "Dostluq",
  "tools": "Alətlər",
  "tuition": "Fərdi dərs",
  "application": "Tətbiq",
  "demo": "Demo",
  "bot": "Bot",
  "turbostore": "Turbo Store",
  "upload application": "Tətbiq yüklə",
  "update application": "Tətbiqi yenilə",
  "app name...": "Tətbiq adı",
  "app type": "Tətbiq növü",
  "app link...": "Tətbiq linki",
  "app icon": "Tətbiq ikonu",
  "app preview image": "Tətbiqdaxili görüntü",
  "app description...": "Tətbiq açıqlaması",
  "application name, description, image": "Tətbiq adı, açıqlaması, şəkilləri",
  "css code...": "CSS kodu",
  "you have already a draft application": "Hələ təsdiqlənməmiş tətbiqiniz var. Tətbiq təsdiqlənmədən ikinci tətbiq əlavə edilə bilməz.",
  "app created": "Tətbiq yaradıldı",
  "app updated": "Tətbiq yeniləndi",
  "add app into library": "Kitabxanama əlavə et",
  "add app into group": "Serverə quraşdır",
  "app added into library": "Tətbiq kitabxanaya əlavə edildi",
  "my library": "Kitabxanam",
  "application removed from library": "Tətbiq kitabxanadan silindi",
  "are you sure delete application from library": "Tətbiqi kitabxanadan silmək istədiyinizə əminsiniz?",
  "publish": "Yayımla",
  "api keys": "API açarları",
  "publish request": "Yayımlama təsdiqi göndər",
  "plase wait accept or reject your verify request": "Təsdiq üçün gözləyən bir yoxlamanız var",
  "revision updated": "Tətbiq reviziya edildi",
  "app link not verified": "Tətbiq linki uyğun deyil, https:// formatında olmalıdır.",
  "webhook link not verified": "Tətbiqin Webhook ünvanı uyğun deyil, https:// formatında olmalıdır.",
  "you can publish request": "Yeni versiyanı yayımlamaq üçün sorğu göndərə bilərsiniz",
  "you have not a revision": "Hələ reviziya yaratmamısınız. Tətbiqin şəkillərini əlavə edin",
  "request sended": "Sorğu göndərildi",
  "request sended, please wait": "Sorğu göndərildi, zəhmət olmasa gözləyin.",
  "request sended at $0": "$0 tarixində yayımlama sorğusu göndərildi. Moderator komandası ən qısa zamanda cavab verəcək.",
  "install app": "Tətbiqi quraşdır",
  "app installed into group": "Tətbiq serverə quraşdırıldı",
  "app already installed into group": "Tətbiq artıq bu serverə quraşdırılıb",
  "write your post...": "mesajınızı yazın...",

  "copy post": "Mətni kopyala",
  "delete post": "Paylaşımı sil",
  "are you sure remove this post?": "Bu paylaşımı silmək istədiyinizə əminsiniz?",
  "post removed": "Paylaşım silindi",
  "edit post": "Paylaşımı redaktə et",
  "info post": "Paylaşım haqqında",
  "post updated": "Paylaşım yeniləndi",
  "post edited by $0 user": "[@$0 tərəfindən redaktə edildi ✎]",

  "messages": "Mesajlar",
  "select a chat": "Söhbət seçin",
  "profile": "Profil",
  "mention": "Qeyd et",
  "note": "Qeyd əlavə et",
  "note is only visible to you": "Bu qeyd yalnız sizə görünür",
  "apps": "Tətbiqlər",
  "invite to server": "Serverə dəvət et",
  "invite message": "$0 serverinə dəvətlisiniz: $1",
  "copy user id": "İstifadəçi ID-ni kopyala",
  "no app installed": "Quraşdırılmış tətbiq yoxdur",
  "no role": "Rol yoxdur",
  "ignore": "Nəzərə alma",
  "stop ignoring": "Nəzərə almamağı dayandır",
  "saved": "Yadda saxlanıldı",
  "reply": "Cavab ver",
  "add reaction": "Reaksiya əlavə et",
  "copy message link": "Mesaj linkini kopyala",
  "share link": "Linki paylaş",
  "report message": "Mesajı şikayət et",
  "copy message id": "Mesaj ID-ni kopyala",
  "report reason": "Şikayət səbəbi",
  "send report": "Şikayəti göndər",

  "#### TIME ####": "#### TIME ####",
  "now": "indi",
  "$0 second ago": "$0 saniyə əvvəl",
  "$0 minute ago": "$0 dəqiqə əvvəl",
  "$0 hour ago": "$0 saat əvvəl",
  "$0 day ago": "$0 gün əvvəl",
  "$0 week ago": "$0 həftə əvvəl",
  "$0 month ago": "$0 ay əvvəl",
  "$0 year ago": "$0 il əvvəl",

  "quantity too large": "Miqdar çox böyükdür.",
  "turbo limit exceeded": "Turbo yuxarı həddi aşıldı.",
  "turbo load success": "Turbo uğurla yükləndi.",
  "audit failed": "Audit qeydi yazıla bilmədi."
}


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!Language/tr.js
Lang.tr = {
  "group not found" : "Sunucu bulunamadı.",
  "api not found": "Api Bulunamadı!",
  "rate limit error": "Hız sınırı hatası, bu IP adresi ile çok sayıda işlem yapıyorsunuz.",
  "your membership not found": "Üyeliğiniz bulunamadı!",

  "__MEET__": "__MEET__",
  "connect with meet code": "Toplantı kodu ile bağlan",
  "meet code":"toplantı kodu...",
  "connect meet":"Bağlan",

  "__TEAM__" : "__TEAM__",
  "team not found": "Takım bulunamadı.",
  "member accepted to the team": "Üye takıma kabul edildi.",
  "user not found in team join list": "Kullanıcı takımın üyelik listesinde bulunamadı.",
  "the team founder cannot leave the team": "Takım kaptanı takımdan ayrılamaz.",
  "you left the team": "Takımdan ayrıldınız.",
  "you are already member of this team": "Siz zaten bu takıma üyesiniz.",
  "member was kicked out of the team": "Üye takımdan çıkarıldı.",
  "group level has not access team actions": "Sunucu seviyesi takım işlemleri için yeterli değil.",
  "team data changed": "Takım verisi değiştirildi.",
  "you are already a member of another team": "Bu sunucu içerisinde zaten başka bir takıma üyesiniz.",
  "your request to join has been notified": "Takıma katılma isteğiniz bildirildi.",
  "your request to join the team has been cancelled": "Takıma katılma isteğiniz iptal edildil.",
  "request to join the team was rejected": "Kullanıcının takıma katılma isteği reddedildi.",
  "all requests to join the team were rejected": "Tüm takıma katılma istekleri reddedildi.",
  
  "user not found": "Kullanıcı bulunamadı!",
  "channel not found": "Kanal bulunamadı!",
  "role not found" : "Rol bulunamadı!",
  "message can not be empty" : "Mesaj içeriği boş olamaz.",


  "__GROUP__" : "__GROUP__",
  "group name length must be at least 3 characters": "Grup ismi uzunluğu en az 3 karakter olmalıdır.",
  "group description length must be at least 3 characters": "Grup açıklaması uzunluğu en az 3 karakter olmalıdır.",
  "you are joined to group" : "Sunucuya katıldınız",
  "user already member or user blocked": "Kullanıcı halihazırda üye yada engellenmiş",
  "group join request sended" : "Sunucuya katılma isteğiniz gönderildi",
  "you already join request sended": "Sunucuya katılma isteğiniz zaten gönderilmiş!",
  "user has not sent a request to join the group" : "Kullanıcı sunucuya katılma isteği göndermemiş!",
  "member accepted": "Üye kabul edildi",
  "member rejected": "Üye reddedildi",
  "user kicked": "Kullanıcı sunucudan atıldı!",
  "you left the group": "Gruptan ayrıldınız",
  "leave from group": "Sunucudan Ayrıl",
  "kick member": "Sunucudan At",
  "member kicked": "Üye sunucudan çıkartıldı",
  "the group founder cannot leave the group": "Sunucu kurucusu, sunucudan ayrılamaz!",
  "you are already member":"Siz zaten bu sunucuya katıldınız",
  "are you sure leave from $0 group?": "$0 Sunucusundan ayrılmak istediğinize emin misiniz?",
  "you have already zero model group": "Yeni sunucu oluşturmak için,\n sahip olduğunuz diğer sunucuların 2. seviye yada daha üzeri olmalıdır.",

  "__MESSAGE__" : "__MESSAGE__",
  "request limit out": "Çok fazla kez istek atıldı. İstek sınırı aşıldı.",
  "message target not found": "Mesaj göndermek için hedef bulunamadı.",
  "user accept only friends message" : "Kullanıcı sadece arkadaşlarından gelen mesajları kabul ediyor",
  "write your message": "Mesajınızı yazınız...",
  "user message blocked": "Kullanıcı engellendi, artık size yazamaz.",
  "user message already blocked": "Kullanıcı zaten engellendi.",
  "user message unblocked": "Kullanıcı engeli kaldırıldı.",
  "you are blocked message": "Kullanıcı sizi engellediği için mesaj yazamazsınız.",
  "write your message..." : "mesajınızı yaz...",
  "user accept message only friends": "Kullanıcı Sadece arkadaşlarının mesajlarını kabul ediyor",
  "message seen": "Görüldü",
  "send message": "Mesaj gönder",
  "send turbo": "Turbo gönder",
  "get turbo": "Turbo edin",

  "__NOTIFICATIONS__" : "__NOTIFICATIONS__",
  "all": "Tümü",
  "read all notifications":"Tümünü Oku",
  "notifications": "Bildirimler",
  "$0 mentioned you in $1":"$0 senden bahsetti $1 kanalında",
  "$0 earned you turbo": "$0 sana turbo kazandırdı =)",
  "your friend $0 joined": "Arkadaşın $0 Engelsiz Meydan'a katıldı",
  "$0 send you $1 TURBO": "$0 sana $1 TURBO gönderdi",
  "$0 joined your $1 group": "$0, senin $1 grubuna katıldı =)",
  "your membership to group $0 has been accepted": "$0 grubuna üyeliğiniz kabul edildi.",

  "enable notifications": "Bildirimleri Aç",
  "enable notifications message": "Mesaj bilidirimlerini aç",
  "enable notifications turbo": "TURBO işlemlerinde bildirimleri aç",
  "enable notifications mention": "Etiketlenme bilidirimlerini aç",
  "enable notifications friendship": "Arkadaşlarımla ilgili bilidirimlerini aç",
  "enable notifications news": "Yeni güncellemelerin bilidirimlerini aç",
  "enable notification when offline": "Uygulama dışındayken bildirimleri almak için, bildirimleri açınız.",
  "notification settings updated": "Bildirim ayarları güncellendi",
  "if you not get notification": "Bildirimler sağlıklı gelmiyorsa, yandaki buton ile tekrar aktif hale getirin.",
  "reactive notifications": "Bildirimi Güncelle",

  "__TURBO__" : "__TURBO__",
  "2FA already created": "2FA kurulumu zaten tamamlanmış",
  "2fa verify code is not correct": "2FA Kodu doğru değil",
  "turbo transfer success": "Turbo transferi gerçekleştirildi",
  "turbo transfer fail": "Turbo transferi gerçekleş-me-di.",
  "this api using post method": "Bu api post metodunu kullanır.",
  "quantity must great then 0": "Miktar 0 dan büyük olmalıdır",
  "you have not turbo balance": "Yeterli miktarda TURBO'nuz yok!",
  "you have not balance": "Yeterli miktarınız yok",
  "you can not send turbo yourself": "Kendinize turbo gönderemezsiniz",
  "nick property length must be great then 3 char": "Nick 3 karakterden uzun olmalıdır",
  "nick property length must be less then 32 char" : "Nick 32 karakterden kısa olmalıdır",
  "server level 0 can have only 9 channel" : "Sunucu seviyesi 1 iken sadece 9 tane kanal oluşturabilirsiniz.",
  "your friend joined" : "Davetiye attığın arkadaşın artık geldi =)",
  "your friend earned turbo to you" : "Kullanıcı sana turbo kazandırdı",
  "your friend transfered turbo to you" : "Arkadaşın sana turbo gönderdi.",
  

  "___LOGIN___":"",
  "you are logined already": "Zaten oturum açmışsınız",
  "this is not a valid email address": "Bu kabul edilebilir bir email değil",
  "email": "E-Posta",
  "password": "Parola",
  "register": "Katıl",
  "login or register": "Giriş Yap / Kayıt Ol",
  "this mail address not accept":"Bu eposta domaini kabul edilmiyor. Eposta adresininizin domain adresi: gmail.com, yahoo.com, outlook.com, hotmail.com, icloud.com, mail.yandex.com, mail.ru, gmx.com, topluyo.com, proton.me adreslerinden biri olabilir",
  "another user has registered with this IP address":"Bu IP adresi ile başka bir kullanıcı son 24 saate kayıt olmuş, kayıt olmak için 24 saat bekleyin yada Google ile giriş yapın",
  "password must be at least 8 characters long": "Parola minimum 8 karakterli olmalıdır",
  "the password must have at least one character": "Parolada en az bir karakter olmalıdır. (A-Z)",
  "the password must contain at least one special character": "Parolada en az bir özel karakter olmalıdır. (,!*-~)",
  "this email address is being used by another user": "Bu eposta adresi başka bir kullanıcı tarafından kullanılmaktadır",
  "verify code is not working": "Doğrulama kodu geçersiz.",
  "your email not verified": "E-Posta adresiniz henüz doğrulanmadı, lütfen gelen kutunuzu kontrol ediniz.",
  "login success": "Oturum Açıldı",
  "incorrect password": "Parola hatalı",
  "logged out of the device": "Cihazdan çıkış yapıldı",
  "login with google": "Google ile Oturum Aç",
  "login with kick": "Kick ile Oturum Aç",
  "login with email": "E-Posta ile Oturum Aç",
  "login with qr": "QR ile Oturum Aç",
  "login with topluyo": "Engelsiz Meydan Web ile Oturum Aç",
  "show qr code":"QR Kodunu Göster",
  "scan with camera":"Kamera ile Tara",
  "connect a device with qr":"Cihaz Bağla",

  "___USER___":"",
  "add friend": "Arkadaş Ekle",
  "cancel add request": "İsteği Geri Al",
  "remove friend":"Arkadaşlıktan Çıkar",
  "accept friend": "Arkadaşlığı Kabul Et",
  "friend request sended": "Arkadaşlık isteği gönderildi",
  "friend request already sended": "Arkadaşlık isteği daha önceden zaten gönderildi.\nBiraz sabırlı ol =)",
  "friend request accepted": "Arkadaşlık isteği kabul edildi",
  "maximum waiting list": "10 dan fazla bekleyen arkadaşlığın var, daha fazla arkadaşlık isteği gönderemezsin!",
  "user has blocked you":"Kullanıcı sizi engellemiş, arkadaşlık isteği gönderemezsiniz =(",
  "you has blocked user":"Engellediğiniz kullanıcıya arkadaşlık isteği gönderemezsiniz =(",
  "friend want list": "Arkadaşlık İstekleri",
  "we are happy you are friend with you":"Kendinle arkadaş olmana çok sevindik =)",
  "user profile changed":"Profil güncellendi",
  "usernick length must be at least 4 characters": "Kullanıcı adı uzunluğu minimum 4 karakter olmalıdır!",
  "usernick can not starts with or ends with topluyo": "Kullanıcı adı 'topluyo' ile başlayamaz, 'topluyo' ile bitemez!",
  "nick name change error": "Kullanıcı adı değiştirirken bir hata oluştu =(",
  "nick name already taken from another user": "Bu kullanıcı adı daha önce başka bir kullanıcı tarafından alınmış!",
  "nick name change time error": "Kullanıcı adını değiştirmek için 30 gün beklemelisiniz!",
  "about me change error": "Hakkımda kısmını güncelleyemedik =(",
  "image upload error": "Resim yükleme hatası =(",
  "image change error": "Resim değiştirme hatası =(",
  
  "popular groups": "Popüler Gruplar",

  "success":"Başarılı!",
  "error": "Hata!",
  "search":"Ara",
  "find":"Bul",
  "save":"Kaydet",
  "edit":"Düzenle",
  "copied":"Kopyalandı",
  "live":"Canlı",
  "member": "Üye",
  "visitor": "Ziyaretçi",
  "online":"Çevrimiçi",
  "offline":"Çevrimdışı",
  "invite": "Davet Et",
  "founder":"Kurucu",
  "teams": "Takımlar",
  "cancel": "Vazgeç",
  "warning": "Uyarı",
  "confirm": "Onayla",
  "info": "Bilgi",
  "create": "Oluştur",
  "update": "Güncelle",
  "delete": "Sil",
  "install": "Kur",
  "accept": "Kabul Et",
  "are you sure?": "Emin misiniz?",

  "group settings": "Grup Ayarları",
  "join": "Katıl",
  "join group": "Sunucuya Katıl",
  "join topluyo":"Engelsiz Meydan'a Katıl",
  "group join list": "Katılma İstekleri",
  "problem": "Bir problem oluştu",
  "a problem occurred": "Bir problem oluştu",
  "permission problem": "Yetkisiz İşlem",
  "permission denied": "Yetkisiz İşlem",
  "permission error": "Yetkisiz İşlem",
  "you have not permission enter this room": "Bu odaya katılmak için yetkiniz yoktur.",

  "___HOME___": "___HOME___",
  "$0 user joined": "$0 kullanıcı",
  "edit home page": "Ana Sayfayı Düzenle",

  "___CONTEXT_MENU_ROLE___":"___CONTEXT_MENU_ROLE___",
  "delete role":"Rolü Sil",
  "edit role":"Rolü Düzenle",
  

  "___ROLE___": "___ROLE___",
  "roles": "Roller",
  "create new role": "Yeni Rol Oluştur",
  "role created": "Rol Oluşturuldu",
  "role name...": "rol adı...",
  "roles setted": "Roller atandı",
  "update role": "Rolü Güncelle",
  "role edited": "Rol Güncellendi",
  "change group settings":"Grup Ayarlarını Değiştirme",
  "role add set del":"Rol Oluşturma/Değiştirme/Silme",
  "channel add set del":"Kanal Oluşturma/Değiştirme/Silme",
  "member accept block kick role":"Üyeleri Kabul/Engelleme/Çıkarma/Rol Verme",
  "post set del": "Gönderi Değiştirme/Silme",
  "room accept kick":"Odaya Alma/Çıkarma",
  "team create manage":"Takım Oluşturma/Yönetme",
  "mention permission role":"Herkesi etiketleme yetkisi (@millet)",
  "are you sure delete $0 role?": "$0 rolünü silmek istediğinizden emin misiniz?",
  "role deleted": "Rol silindi",
  "role name length must be at least 3 characters":"Rol adı uzunluğu en az 3 karakter olmalıdır",
  "role count can be max 19":"En fazla 19 tane rol oluşturabilirsiniz",

  "___CREW___": "___CREW___",
  "crew" : "Ekip",
  "crews": "Ekipler",
  "create new crew": "Yeni Ekip Oluştur",
  "crew created": "Ekip Oluşturuldu",
  "edit crew": "Ekibi Düzenle",
  "update crew": "Ekibi Güncelle",
  "crew updated": "Ekip Güncellendi",
  "delete crew": "Ekibi Kaldır",
  "crew deleted": "Ekip Kalıdırıldı",
  "crew name...": "ekip adı...",
  "are you sure delete $0 crew?": "$0 ekibini kaldırmak istediğinizden emin misiniz?",
  "crew name length must be at least 3 characters": "Ekip ismi uzunluğu en az 3 karakter olmalıdır.",
  "crew count can be max 32":"En fazla 32 tane ekip oluşturabilirsiniz",

  "___IMAGE___":"___IMAGE___",
  "file size great than $0kb": "Dosya boyutu $0kb'dan büyük. Lütfen daha küçük bir resim deneyin",
  "file too large": "Dosya boyutu kabul edilenden büyük!",
  "file upload error": "Dosya yükeleme hatası!",
  "file format problem": "Dosya formatı uygun değil!",
  "system error": "Sistem Hatası: Sistemden kaynaklı bir hata gerçekleşti.",


  "___PROFILE___":"___PROFILE___",
  "user name": "Kullanıcı Adı",
  "user nick": "Kod Adı",
  "last nick name change":"Kullanıcı adını değiştirme zamanı",
  "you can change your username":"Kullanıcı adınızı değiştirebilirsiniz",
  "you can change your username on $0": "Kullanıcı adınızı $0 değiştirebilirsiniz.",
  "user about": "Hakkımda",
  "usernick length must be at least 4 characters": "Kullanıcı rumuz uzunluğu en az 4 karakter olmalıdır",
  "username length must be at least 4 characters": "Kullanıcı adı uzunluğu en az 4 karakter olmalıdır",
  "about me length max 1024 characters": "Hakkımızda metni en fazla 1024 karakter olabilir",
  "ip address": "IP Adresi",
  "this device": "Bu cihaz",
  "client key": "CLIENT KEY",
  "logout other devices": "Diğer Cihazlardan Çıkış Yap",
  "profile updated": "Profil bilgileri güncellendi",
  "are you sure block $0?": "$0 Kullanıcısını engellemek istediğinizden emin misiniz?",
  "block":"Engelle",
  "block this user":"Bu kullanıcıyı engelle",
  "user blocked": "Kullanıcı Engellendi!",
  "are you sure unblock $0?": "$0 Kullanıcısını engelini kaldırmak istediğinizden emin misiniz?",
  "unblock":"Engeli Kaldır",
  "unblock this user":"Engeli Kaldır",
  "user unblocked": "Kullanıcının engeli kaldırıldı!",
  "user groups": "Kurucusu Olduğu Sunucular",
  "user not logined": "İşlem yapmak için oturum açın",

  "___HEADER___":"",
  "logout": "Çıkış Yap",
  "settings": "Ayarlar",
  "are you sure for logout?": "Oturumu kapatmak istediğinizden emin misiniz?",
  "are you sure exit from this device": "Bu cihazdan çıkış yapmak istediğinize emin misiniz?",
  "change theme": "Temayı Değiştir",


  "__SETTINGS__":"",
  "my profile": "Profilim",
  "image,name,nick,about_me":"Profil fotoğrafı, kullanıcı adı, hakkımda",
  "accounts": "Hesaplar",
  "social accounts":"Sosyal medya hesapları",
  "security": "Güvenlik",
  "email,2fa,password":"E-posta, 2FA, parola ayarları",
  "email address": "E-Posta Adresi",
  "permissions": "İzinler",
  "blocked users":"Engellenen Kullanıclar",
  "devices":"Cihazlar",
  "shortcuts":"Kısayollar",
  "in app toggle microphone":"Bas-Konuş",
  "its working in only Win,Mac,Linux": "Bu sadece Engelsiz Meydan uygulamalarında çalışır.",
  "click a key": "Klavyeden bir tuşa basın",
  "developer console":"Geliştirici Konsolu",
  "your account has not 2fa": "Hesabınızda 2FA (İki Faktörlü Doğrulama) aktif değil!",
  "download authy": "Authy Uygulamasını İndir",
  "install 2fa":"2FA (İki Faktörlü Doğrulama) Kur",
  "your account have 2fa":"Hesabınızda 2FA (İki Faktörlü Doğrulama) Kurulu",
  "code":"Kod",
  "select language":"Dili Değiştir",


  "__NEW_GROUP__":"",
  "new group": "Yeni Sunucu",
  "group name": "Sunucu Adı",
  "group description": "Sunucu Açıklaması",
  "create new group": "Yeni Grup Oluştur",
  "group created": "Sunucu Oluşturuldu! Yönlendiriliyosunuz =)",
  "homepage text must be at least 140 characters": "Anasayfa metni en az 140 karakter olmalıdır",
  "homepage text must be at most 1024 characters": "Anasayfa metni en fazla 1024 karakter olmalıdır",
  "homepage changed":"Anasayfa Metni Değiştirildi",


  "__GROUP_SETTINGS__":"",
  "group profile":"Sunucu Profili",
  "group image,name,nick,about_me": "Sunucu logosu, adı, hakkında",
  "group nick": "Sunucu Kod Adı",
  "share topluyo": "Anasayfayı Paylaş",
  "share group": "Sunucuyu Paylaş",
  "group name must min 4 char": "Sunucu adı minimum 4 karakter olmalıdır",
  "group updated": "Sunucu Güncellendi",
  "image not found": "Resim bulunamadı",
  "group social accounts updated": "Sunucunun sosyal medya hesapları güncellendi",
  "group permissions": "Sunucu İzinleri",
  "discovery,join,abuse,monatization":"keşfet, katılım, filtreler, monatizasyon",
  "discover me":"Keşfete Düşür",
  "yes":"Evet",
  "no":"Hayır",
  "membership method": "Üye Olma Biçimi",
  "controlled membership (request, acceptance)":"Kontrollü Üyelik (istek, kabul)",
  "anyone can become a member": "Herkes Üye Olabilir",
  "abuse filter":"Küfür Filtresi",
  "active":"Aktif",
  "passive":"Pasif",
  "enable monetization":"Monatizasyon",
  "enable monetization info":"Monatizasyonu açarak sayfanızın sağ üst tarafında reklamlar görüntülenir, her görüntülenmede TURBO kazanırsınız.",


  "___CHANNEL___":"",
  "new channel": "Yeni Kanal",
  "channel nick must min 3 char": "Kanal uzunluğu minimum 3 karakter olmalıdır",
  "channel name...": "Kanal kısa adı...",
  "channel description": "Kanal açıklaması",
  "channel read roles": "Kanalı okuyabilenler",
  "channel write roles": "Kanala yazabilenler",
  "channel control roles": "Kanalı kontrol edebilenler",

  "channel readeable users": "Kanalda (okuma/sese girme) izinli kullanıcılar",
  "channel blocked users": "Kanalda (okuma/sese girme) yasaklı kullanıcılar",

  "role everyone": "Herkes",
  "role members": "Üyeler",
  "channel type:" : "Kanal tipi",
  "channel type:message" : "Mesaj",
  "channel type:voice" : "Ses",
  "channel type:website application" : "WebSite Uygulaması",
  "channel type:application" : "Uygulama",
  "source url": "Kaynak Url",
  "channel type:page" : "Sayfa",
  "channel created": "Kanal oluşturuldu",
  "channel updated": "Kanal güncellendi",
  "channel deleted": "Kanal silindi",
  "edit channel":"Kanalı Düzenle",
  "remove channel":"Kanalı Sil",
  "remove channel?":"Kanalı Sil?",
  "are you sure remove $0 channel": "#$0 Kanalını silmek istediğinizden emin misiniz?",
  "same channel error": "Aynı isimde başka bir kanal var",
  "add my favorite":"Favorilerime Ekle",
  "remove my favorite": "Favorilerimden Çıkar",
  "favorite added":"Favorilere Eklendi",
  "favorite removed":"Favorilerden Çıkarıldı",
  "application channels":"Uygulama Kanalları",
  "text channels":"Metin Kanalları",
  "voice channels":"Ses Kanalları",
  "autoplay":"Otomatik Oynat",


  "__MARKET__":"",
  "comments": "Yorumlar",
  "comment": "Yorum Yap",
  "comment added": "Yorum eklendi",
  "run app": "Çalıştır",
  "publisher about":"Yayıncı Hakkında",
  "publisher apps":"Yayıncı Uygulamaları",
  "my apps":"Uygulamalarım",
  "market":"Market",
  "home":"Ana sayfa",
  "app about":"Hakkında",
  "all apps":"Tümü",
  "theme":"Tema",
  "education":"Eğitim",
  "service":"Hizmet",
  "game":"Oyun",
  "business":"İşletme",
  "friendship":"Arkadaşlık",
  "tools":"Araçlar",
  "tuition":"Özel Ders",
  "application":"Uygulama",
  "demo":"Demo",
  "bot":"Bot",
  "turbostore":"Turbo Store",
  "profile slide":"Profil Arkaplanı",
  "upload application":"Uygulama Yükle",
  "update application":"Uygulamayı Güncelle",
  "app name...":"Uygulama Adı",
  "app type":"Uygulama Türü",
  "app link...":"Uygulama Linki",
  "app icon":"Uygulama Simgesi",
  "app preview image":"Uygulama içi Görüntü",
  "app description...":"Uygulama Açıklaması",
  "application name, description, image":"Uygulama adı, açıklaması, görselleri",
  "css code...": "CSS Kodu",
  "you have already a draft application":"Henüz onaylanmamış uygulamanız var. Uygulama onaylanmadan ikinci bir uygulama eklenemez.",
  "app created":"Uygulama Oluşturuldu",
  "app updated":"Uygulama Güncellendi",
  "add app into library":"Kütüphaneme Ekle",
  "add app into group": "Sunucuya Kur",
  "app added into library":"Uygulama kütüphaneye eklendi",
  "my library":"Kütüphanem",
  "application removed from library": "Uygulama kütüphaneden kaldırıldı",
  "are you sure delete application from library": "Uygulamayı kaldırmak istediğinizden emin misiniz?",
  "publish":"Yayınla",
  "api keys":"API Anahtarları",
  "publish request": "Yayınlama Onayı Gönder",
  "plase wait accept or reject your verify request":"Doğrulama için bekleyen bir revizyonunuz var",
  "revision updated":"Uygulama Revize Edildi",
  "app link not verified":"Uygulama linki uygun değil, https:// formatında olmalıdır.",
  "webhook link not verified":"Uygulama Webhook adresi uygun değil, https:// formatında olmalıdır.",
  "you can publish request":"Yeni versiyonu yayınlama isteğinde bulunabilirsiniz",
  "you have not a revision":"Henüz bir revizyon oluşturmadınız. Uygulamanızın görsellerini ekleyiniz",
  "request sended":"İstek gönderildi",
  "request sended, please wait":"İstek gönderildi, lütfen bekleyiniz.",
  "request sended at $0":"$0 tarihinde yayınlama isteği gönderildi. Moderatör ekibi en kısa sürede geri dönüş yapacaktır.",
  "install app":"Uygulamayı Kur",
  "install theme":"Temayı Kur",
  "install bot":"Botu Kur",
  "add bot into group":"Botu sunucuya kur",
  "delete my app":"Uygulamamı kaldır",
  "app installed into group":"Uygulama Sunucuya Kuruldu",
  "bot is already installed":"Bot zaten bu gurupta kurulu",
  "bot is joined to group":"Bot sunucuya kuruldu",
  "bot is in waiting list on this group":"Bot zaten bu sunucunun bekleme listesinde. Sunucu yetkililerinin onaylanması bekleniyor.",
  "bot group join request sended":"Botun sunucuya katılma isteği gönderildi. Sunucu yetkililerinin onaylanması bekleniyor.",
  "app already installed into group":"Uygulama zaten bu sunucuya kurulmuş",
  "write your post...":"mesajınızı yazınız...",

  "copy post":"Metni Kopyala",
  "delete post":"Gönderiyi Sil",
  "are you sure remove this post?":"Bu gönderiyi silmek istediğinizden emin misiniz?",
  "post removed":"Gönderi silindi",
  "edit post":"Gönderiyi Düzenle",
  "info post":"Gönderi Hakkında",
  "post updated":"Gönderi güncellendi",
  "post edited by $0 user": "[@$0 tarafından düzenlendi ✎]",
  "you have not permission for write this channel": "Bu kanala yazma yetkiniz yoktur",

  "messages": "Mesajlar",
  "you": "(siz)",
  "select a chat": "Sohbet seçin",
  "profile": "Profil",
  "mention": "Bahset",
  "note": "Not Ekle",
  "note is only visible to you": "Bu not sadece sana görünür",
  "apps": "Uygulamalar",
  "invite to server": "Sunucuya Davet Et",
  "invite message": "$0 sunucusuna davetlisin: $1",
  "copy user id": "Kullanıcı ID'sini Kopyala",
  "no app installed": "Yüklü uygulama yok",
  "no role": "Rol yok",
  "ignore": "Yok Say",
  "stop ignoring": "Yok Saymayı Bırak",
  "saved": "Kaydedildi",
  "reply": "Yanıtla",
  "add reaction": "Tepki Ekle",
  "copy message link": "Mesaj Bağlantısını Kopyala",
  "share link": "Bağlantıyı Paylaş",
  "report message": "Mesajı Bildir",
  "copy message id": "Mesaj ID'sini Kopyala",
  "report reason": "Bildirme sebebi",
  "send report": "Bildirimi Gönder",


  "#### TIME ####":"#### TIME ####",
  "now": "şimdi",
  "$0 second ago": "$0 saniye önce",
  "$0 minute ago": "$0 dakika önce",
  "$0 hour ago": "$0 saat önce",
  "$0 day ago": "$0 gün önce",
  "$0 week ago": "$0 hafta önce",
  "$0 month ago": "$0 ay önce",
  "$0 year ago": "$0 yıl önce",
  "$0 second after": "$0 saniye sonra",
  "$0 minute after": "$0 dakika sonra",
  "$0 hour after": "$0 saat sonra",
  "$0 day after": "$0 gün sonra",
  "$0 week after": "$0 hafta sonra",
  "$0 month after": "$0 ay sonra",
  "$0 year after": "$0 yıl sonra",
  
  

  "__BADGE__":"__BADGE__",
  "badges":"Rozetler",
  "badge": "rozet",
  "create badge":"Rozet Oluştur",
  "badge name...":"rozet adı...",
  "badge nick...":"rozet kodu...",
  "badge description...":"rozet açıklaması...",
  "badge give":"Rozet Ver",
  "please fill in the required information":"Lütfen gerekli bilgileri doldurun.",
  "user is not group member": "Kullanıcı bu sunucuya üye değil",
  "badge balance not enough":"Tüm rozetler dağıtıldı",
  "user already has badge":"Üye bu rozete zaten sahip",
  "badge not found":"Rozet bulunamadı",

  "background show ground": "Arkaplan önizlemesi",
  "setup slide": "Arkaplanı Kur",

  "quantity too large": "Miktar çok büyük.",
  "turbo limit exceeded": "Turbo üst sınırı aşıldı.",
  "turbo load success": "Turbo başarıyla yüklendi.",
  "audit failed": "Denetim kaydı yazılamadı."
}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!Libs/lazysizes.min.js
/*! lazysizes - v5.3.2 */

!function(e){var t=function(u,D,f){"use strict";var k,H;if(function(){var e;var t={lazyClass:"lazyload",loadedClass:"lazyloaded",loadingClass:"lazyloading",preloadClass:"lazypreload",errorClass:"lazyerror",autosizesClass:"lazyautosizes",fastLoadedClass:"ls-is-cached",iframeLoadMode:0,srcAttr:"data-src",srcsetAttr:"data-srcset",sizesAttr:"data-sizes",minSize:40,customMedia:{},init:true,expFactor:1.5,hFac:.8,loadMode:2,loadHidden:true,ricTimeout:0,throttleDelay:125};H=u.lazySizesConfig||u.lazysizesConfig||{};for(e in t){if(!(e in H)){H[e]=t[e]}}}(),!D||!D.getElementsByClassName){return{init:function(){},cfg:H,noSupport:true}}var O=D.documentElement,i=u.HTMLPictureElement,P="addEventListener",$="getAttribute",q=u[P].bind(u),I=u.setTimeout,U=u.requestAnimationFrame||I,o=u.requestIdleCallback,j=/^picture$/i,r=["load","error","lazyincluded","_lazyloaded"],a={},G=Array.prototype.forEach,J=function(e,t){if(!a[t]){a[t]=new RegExp("(\\s|^)"+t+"(\\s|$)")}return a[t].test(e[$]("class")||"")&&a[t]},K=function(e,t){if(!J(e,t)){e.setAttribute("class",(e[$]("class")||"").trim()+" "+t)}},Q=function(e,t){var a;if(a=J(e,t)){e.setAttribute("class",(e[$]("class")||"").replace(a," "))}},V=function(t,a,e){var i=e?P:"removeEventListener";if(e){V(t,a)}r.forEach(function(e){t[i](e,a)})},X=function(e,t,a,i,r){var n=D.createEvent("Event");if(!a){a={}}a.instance=k;n.initEvent(t,!i,!r);n.detail=a;e.dispatchEvent(n);return n},Y=function(e,t){var a;if(!i&&(a=u.picturefill||H.pf)){if(t&&t.src&&!e[$]("srcset")){e.setAttribute("srcset",t.src)}a({reevaluate:true,elements:[e]})}else if(t&&t.src){e.src=t.src}},Z=function(e,t){return(getComputedStyle(e,null)||{})[t]},s=function(e,t,a){a=a||e.offsetWidth;while(a<H.minSize&&t&&!e._lazysizesWidth){a=t.offsetWidth;t=t.parentNode}return a},ee=function(){var a,i;var t=[];var r=[];var n=t;var s=function(){var e=n;n=t.length?r:t;a=true;i=false;while(e.length){e.shift()()}a=false};var e=function(e,t){if(a&&!t){e.apply(this,arguments)}else{n.push(e);if(!i){i=true;(D.hidden?I:U)(s)}}};e._lsFlush=s;return e}(),te=function(a,e){return e?function(){ee(a)}:function(){var e=this;var t=arguments;ee(function(){a.apply(e,t)})}},ae=function(e){var a;var i=0;var r=H.throttleDelay;var n=H.ricTimeout;var t=function(){a=false;i=f.now();e()};var s=o&&n>49?function(){o(t,{timeout:n});if(n!==H.ricTimeout){n=H.ricTimeout}}:te(function(){I(t)},true);return function(e){var t;if(e=e===true){n=33}if(a){return}a=true;t=r-(f.now()-i);if(t<0){t=0}if(e||t<9){s()}else{I(s,t)}}},ie=function(e){var t,a;var i=99;var r=function(){t=null;e()};var n=function(){var e=f.now()-a;if(e<i){I(n,i-e)}else{(o||r)(r)}};return function(){a=f.now();if(!t){t=I(n,i)}}},e=function(){var v,m,c,h,e;var y,z,g,p,C,b,A;var n=/^img$/i;var d=/^iframe$/i;var E="onscroll"in u&&!/(gle|ing)bot/.test(navigator.userAgent);var _=0;var w=0;var M=0;var N=-1;var L=function(e){M--;if(!e||M<0||!e.target){M=0}};var x=function(e){if(A==null){A=Z(D.body,"visibility")=="hidden"}return A||!(Z(e.parentNode,"visibility")=="hidden"&&Z(e,"visibility")=="hidden")};var W=function(e,t){var a;var i=e;var r=x(e);g-=t;b+=t;p-=t;C+=t;while(r&&(i=i.offsetParent)&&i!=D.body&&i!=O){r=(Z(i,"opacity")||1)>0;if(r&&Z(i,"overflow")!="visible"){a=i.getBoundingClientRect();r=C>a.left&&p<a.right&&b>a.top-1&&g<a.bottom+1}}return r};var t=function(){var e,t,a,i,r,n,s,o,l,u,f,c;var d=k.elements;if((h=H.loadMode)&&M<8&&(e=d.length)){t=0;N++;for(;t<e;t++){if(!d[t]||d[t]._lazyRace){continue}if(!E||k.prematureUnveil&&k.prematureUnveil(d[t])){R(d[t]);continue}if(!(o=d[t][$]("data-expand"))||!(n=o*1)){n=w}if(!u){u=!H.expand||H.expand<1?O.clientHeight>500&&O.clientWidth>500?500:370:H.expand;k._defEx=u;f=u*H.expFactor;c=H.hFac;A=null;if(w<f&&M<1&&N>2&&h>2&&!D.hidden){w=f;N=0}else if(h>1&&N>1&&M<6){w=u}else{w=_}}if(l!==n){y=innerWidth+n*c;z=innerHeight+n;s=n*-1;l=n}a=d[t].getBoundingClientRect();if((b=a.bottom)>=s&&(g=a.top)<=z&&(C=a.right)>=s*c&&(p=a.left)<=y&&(b||C||p||g)&&(H.loadHidden||x(d[t]))&&(m&&M<3&&!o&&(h<3||N<4)||W(d[t],n))){R(d[t]);r=true;if(M>9){break}}else if(!r&&m&&!i&&M<4&&N<4&&h>2&&(v[0]||H.preloadAfterLoad)&&(v[0]||!o&&(b||C||p||g||d[t][$](H.sizesAttr)!="auto"))){i=v[0]||d[t]}}if(i&&!r){R(i)}}};var a=ae(t);var S=function(e){var t=e.target;if(t._lazyCache){delete t._lazyCache;return}L(e);K(t,H.loadedClass);Q(t,H.loadingClass);V(t,B);X(t,"lazyloaded")};var i=te(S);var B=function(e){i({target:e.target})};var T=function(e,t){var a=e.getAttribute("data-load-mode")||H.iframeLoadMode;if(a==0){e.contentWindow.location.replace(t)}else if(a==1){e.src=t}};var F=function(e){var t;var a=e[$](H.srcsetAttr);if(t=H.customMedia[e[$]("data-media")||e[$]("media")]){e.setAttribute("media",t)}if(a){e.setAttribute("srcset",a)}};var s=te(function(t,e,a,i,r){var n,s,o,l,u,f;if(!(u=X(t,"lazybeforeunveil",e)).defaultPrevented){if(i){if(a){K(t,H.autosizesClass)}else{t.setAttribute("sizes",i)}}s=t[$](H.srcsetAttr);n=t[$](H.srcAttr);if(r){o=t.parentNode;l=o&&j.test(o.nodeName||"")}f=e.firesLoad||"src"in t&&(s||n||l);u={target:t};K(t,H.loadingClass);if(f){clearTimeout(c);c=I(L,2500);V(t,B,true)}if(l){G.call(o.getElementsByTagName("source"),F)}if(s){t.setAttribute("srcset",s)}else if(n&&!l){if(d.test(t.nodeName)){T(t,n)}else{t.src=n}}if(r&&(s||l)){Y(t,{src:n})}}if(t._lazyRace){delete t._lazyRace}Q(t,H.lazyClass);ee(function(){var e=t.complete&&t.naturalWidth>1;if(!f||e){if(e){K(t,H.fastLoadedClass)}S(u);t._lazyCache=true;I(function(){if("_lazyCache"in t){delete t._lazyCache}},9)}if(t.loading=="lazy"){M--}},true)});var R=function(e){if(e._lazyRace){return}var t;var a=n.test(e.nodeName);var i=a&&(e[$](H.sizesAttr)||e[$]("sizes"));var r=i=="auto";if((r||!m)&&a&&(e[$]("src")||e.srcset)&&!e.complete&&!J(e,H.errorClass)&&J(e,H.lazyClass)){return}t=X(e,"lazyunveilread").detail;if(r){re.updateElem(e,true,e.offsetWidth)}e._lazyRace=true;M++;s(e,t,r,i,a)};var r=ie(function(){H.loadMode=3;a()});var o=function(){if(H.loadMode==3){H.loadMode=2}r()};var l=function(){if(m){return}if(f.now()-e<999){I(l,999);return}m=true;H.loadMode=3;a();q("scroll",o,true)};return{_:function(){e=f.now();k.elements=D.getElementsByClassName(H.lazyClass);v=D.getElementsByClassName(H.lazyClass+" "+H.preloadClass);q("scroll",a,true);q("resize",a,true);q("pageshow",function(e){if(e.persisted){var t=D.querySelectorAll("."+H.loadingClass);if(t.length&&t.forEach){U(function(){t.forEach(function(e){if(e.complete){R(e)}})})}}});if(u.MutationObserver){new MutationObserver(a).observe(O,{childList:true,subtree:true,attributes:true})}else{O[P]("DOMNodeInserted",a,true);O[P]("DOMAttrModified",a,true);setInterval(a,999)}q("hashchange",a,true);["focus","mouseover","click","load","transitionend","animationend"].forEach(function(e){D[P](e,a,true)});if(/d$|^c/.test(D.readyState)){l()}else{q("load",l);D[P]("DOMContentLoaded",a);I(l,2e4)}if(k.elements.length){t();ee._lsFlush()}else{a()}},checkElems:a,unveil:R,_aLSL:o}}(),re=function(){var a;var n=te(function(e,t,a,i){var r,n,s;e._lazysizesWidth=i;i+="px";e.setAttribute("sizes",i);if(j.test(t.nodeName||"")){r=t.getElementsByTagName("source");for(n=0,s=r.length;n<s;n++){r[n].setAttribute("sizes",i)}}if(!a.detail.dataAttr){Y(e,a.detail)}});var i=function(e,t,a){var i;var r=e.parentNode;if(r){a=s(e,r,a);i=X(e,"lazybeforesizes",{width:a,dataAttr:!!t});if(!i.defaultPrevented){a=i.detail.width;if(a&&a!==e._lazysizesWidth){n(e,r,i,a)}}}};var e=function(){var e;var t=a.length;if(t){e=0;for(;e<t;e++){i(a[e])}}};var t=ie(e);return{_:function(){a=D.getElementsByClassName(H.autosizesClass);q("resize",t)},checkElems:t,updateElem:i}}(),t=function(){if(!t.i&&D.getElementsByClassName){t.i=true;re._();e._()}};return I(function(){H.init&&t()}),k={cfg:H,autoSizer:re,loader:e,init:t,uP:Y,aC:K,rC:Q,hC:J,fire:X,gW:s,rAF:ee}}(e,e.document,Date);e.lazySizes=t,"object"==typeof module&&module.exports&&(module.exports=t)}("undefined"!=typeof window?window:{});

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!Libs/qr-creator.min.js
/*
 jquery-qrcode v0.14.0 - https://larsjung.de/jquery-qrcode/ */
'use strict';let G=null;class H{}H.render=function(w,B){G(w,B)};self.QrCreator=H;
(function(w){function B(t,c,a,e){var b={},h=w(a,c);h.u(t);h.J();e=e||0;var r=h.h(),d=h.h()+2*e;b.text=t;b.level=c;b.version=a;b.O=d;b.a=function(b,a){b-=e;a-=e;return 0>b||b>=r||0>a||a>=r?!1:h.a(b,a)};return b}function C(t,c,a,e,b,h,r,d,g,x){function u(b,a,f,c,d,r,g){b?(t.lineTo(a+r,f+g),t.arcTo(a,f,c,d,h)):t.lineTo(a,f)}r?t.moveTo(c+h,a):t.moveTo(c,a);u(d,e,a,e,b,-h,0);u(g,e,b,c,b,0,-h);u(x,c,b,c,a,h,0);u(r,c,a,e,a,0,h)}function z(t,c,a,e,b,h,r,d,g,x){function u(b,a,c,d){t.moveTo(b+c,a);t.lineTo(b,
a);t.lineTo(b,a+d);t.arcTo(b,a,b+c,a,h)}r&&u(c,a,h,h);d&&u(e,a,-h,h);g&&u(e,b,-h,-h);x&&u(c,b,h,-h)}function A(t,c){var a=c.fill;if("string"===typeof a)t.fillStyle=a;else{var e=a.type,b=a.colorStops;a=a.position.map((b)=>Math.round(b*c.size));if("linear-gradient"===e)var h=t.createLinearGradient.apply(t,a);else if("radial-gradient"===e)h=t.createRadialGradient.apply(t,a);else throw Error("Unsupported fill");b.forEach(([b,a])=>{h.addColorStop(b,a)});t.fillStyle=h}}function y(t,c){a:{var a=c.text,e=
c.v,b=c.N,h=c.K,r=c.P;b=Math.max(1,b||1);for(h=Math.min(40,h||40);b<=h;b+=1)try{var d=B(a,e,b,r);break a}catch(J){}d=void 0}if(!d)return null;a=t.getContext("2d");c.background&&(a.fillStyle=c.background,a.fillRect(c.left,c.top,c.size,c.size));e=d.O;h=c.size/e;a.beginPath();for(r=0;r<e;r+=1)for(b=0;b<e;b+=1){var g=a,x=c.left+b*h,u=c.top+r*h,p=r,q=b,f=d.a,k=x+h,m=u+h,D=p-1,E=p+1,n=q-1,l=q+1,y=Math.floor(Math.min(.5,Math.max(0,c.R))*h),v=f(p,q),I=f(D,n),w=f(D,q);D=f(D,l);var F=f(p,l);l=f(E,l);q=f(E,
q);E=f(E,n);p=f(p,n);x=Math.round(x);u=Math.round(u);k=Math.round(k);m=Math.round(m);v?C(g,x,u,k,m,y,!w&&!p,!w&&!F,!q&&!F,!q&&!p):z(g,x,u,k,m,y,w&&p&&I,w&&F&&D,q&&F&&l,q&&p&&E)}A(a,c);a.fill();return t}var v={minVersion:1,maxVersion:40,ecLevel:"L",left:0,top:0,size:200,fill:"#000",background:null,text:"no text",radius:.5,quiet:0};G=function(t,c){var a={};Object.assign(a,v,t);a.N=a.minVersion;a.K=a.maxVersion;a.v=a.ecLevel;a.left=a.left;a.top=a.top;a.size=a.size;a.fill=a.fill;a.background=a.background;
a.text=a.text;a.R=a.radius;a.P=a.quiet;if(c instanceof HTMLCanvasElement){if(c.width!==a.size||c.height!==a.size)c.width=a.size,c.height=a.size;c.getContext("2d").clearRect(0,0,c.width,c.height);y(c,a)}else t=document.createElement("canvas"),t.width=a.size,t.height=a.size,a=y(t,a),c.appendChild(a)}})(function(){function w(c){var a=C.s(c);return{S:function(){return 4},b:function(){return a.length},write:function(c){for(var b=0;b<a.length;b+=1)c.put(a[b],8)}}}function B(){var c=[],a=0,e={B:function(){return c},
c:function(b){return 1==(c[Math.floor(b/8)]>>>7-b%8&1)},put:function(b,h){for(var a=0;a<h;a+=1)e.m(1==(b>>>h-a-1&1))},f:function(){return a},m:function(b){var h=Math.floor(a/8);c.length<=h&&c.push(0);b&&(c[h]|=128>>>a%8);a+=1}};return e}function C(c,a){function e(b,h){for(var a=-1;7>=a;a+=1)if(!(-1>=b+a||d<=b+a))for(var c=-1;7>=c;c+=1)-1>=h+c||d<=h+c||(r[b+a][h+c]=0<=a&&6>=a&&(0==c||6==c)||0<=c&&6>=c&&(0==a||6==a)||2<=a&&4>=a&&2<=c&&4>=c?!0:!1)}function b(b,a){for(var f=d=4*c+17,k=Array(f),m=0;m<
f;m+=1){k[m]=Array(f);for(var p=0;p<f;p+=1)k[m][p]=null}r=k;e(0,0);e(d-7,0);e(0,d-7);f=y.G(c);for(k=0;k<f.length;k+=1)for(m=0;m<f.length;m+=1){p=f[k];var q=f[m];if(null==r[p][q])for(var n=-2;2>=n;n+=1)for(var l=-2;2>=l;l+=1)r[p+n][q+l]=-2==n||2==n||-2==l||2==l||0==n&&0==l}for(f=8;f<d-8;f+=1)null==r[f][6]&&(r[f][6]=0==f%2);for(f=8;f<d-8;f+=1)null==r[6][f]&&(r[6][f]=0==f%2);f=y.w(h<<3|a);for(k=0;15>k;k+=1)m=!b&&1==(f>>k&1),r[6>k?k:8>k?k+1:d-15+k][8]=m,r[8][8>k?d-k-1:9>k?15-k:14-k]=m;r[d-8][8]=!b;if(7<=
c){f=y.A(c);for(k=0;18>k;k+=1)m=!b&&1==(f>>k&1),r[Math.floor(k/3)][k%3+d-8-3]=m;for(k=0;18>k;k+=1)m=!b&&1==(f>>k&1),r[k%3+d-8-3][Math.floor(k/3)]=m}if(null==g){b=t.I(c,h);f=B();for(k=0;k<x.length;k+=1)m=x[k],f.put(4,4),f.put(m.b(),y.f(4,c)),m.write(f);for(k=m=0;k<b.length;k+=1)m+=b[k].j;if(f.f()>8*m)throw Error("code length overflow. ("+f.f()+">"+8*m+")");for(f.f()+4<=8*m&&f.put(0,4);0!=f.f()%8;)f.m(!1);for(;!(f.f()>=8*m);){f.put(236,8);if(f.f()>=8*m)break;f.put(17,8)}var u=0;m=k=0;p=Array(b.length);
q=Array(b.length);for(n=0;n<b.length;n+=1){var v=b[n].j,w=b[n].o-v;k=Math.max(k,v);m=Math.max(m,w);p[n]=Array(v);for(l=0;l<p[n].length;l+=1)p[n][l]=255&f.B()[l+u];u+=v;l=y.C(w);v=z(p[n],l.b()-1).l(l);q[n]=Array(l.b()-1);for(l=0;l<q[n].length;l+=1)w=l+v.b()-q[n].length,q[n][l]=0<=w?v.c(w):0}for(l=f=0;l<b.length;l+=1)f+=b[l].o;f=Array(f);for(l=u=0;l<k;l+=1)for(n=0;n<b.length;n+=1)l<p[n].length&&(f[u]=p[n][l],u+=1);for(l=0;l<m;l+=1)for(n=0;n<b.length;n+=1)l<q[n].length&&(f[u]=q[n][l],u+=1);g=f}b=g;f=
-1;k=d-1;m=7;p=0;a=y.F(a);for(q=d-1;0<q;q-=2)for(6==q&&--q;;){for(n=0;2>n;n+=1)null==r[k][q-n]&&(l=!1,p<b.length&&(l=1==(b[p]>>>m&1)),a(k,q-n)&&(l=!l),r[k][q-n]=l,--m,-1==m&&(p+=1,m=7));k+=f;if(0>k||d<=k){k-=f;f=-f;break}}}var h=A[a],r=null,d=0,g=null,x=[],u={u:function(b){b=w(b);x.push(b);g=null},a:function(b,a){if(0>b||d<=b||0>a||d<=a)throw Error(b+","+a);return r[b][a]},h:function(){return d},J:function(){for(var a=0,h=0,c=0;8>c;c+=1){b(!0,c);var d=y.D(u);if(0==c||a>d)a=d,h=c}b(!1,h)}};return u}
function z(c,a){if("undefined"==typeof c.length)throw Error(c.length+"/"+a);var e=function(){for(var b=0;b<c.length&&0==c[b];)b+=1;for(var r=Array(c.length-b+a),d=0;d<c.length-b;d+=1)r[d]=c[d+b];return r}(),b={c:function(b){return e[b]},b:function(){return e.length},multiply:function(a){for(var h=Array(b.b()+a.b()-1),c=0;c<b.b();c+=1)for(var g=0;g<a.b();g+=1)h[c+g]^=v.i(v.g(b.c(c))+v.g(a.c(g)));return z(h,0)},l:function(a){if(0>b.b()-a.b())return b;for(var c=v.g(b.c(0))-v.g(a.c(0)),h=Array(b.b()),
g=0;g<b.b();g+=1)h[g]=b.c(g);for(g=0;g<a.b();g+=1)h[g]^=v.i(v.g(a.c(g))+c);return z(h,0).l(a)}};return b}C.s=function(c){for(var a=[],e=0;e<c.length;e++){var b=c.charCodeAt(e);128>b?a.push(b):2048>b?a.push(192|b>>6,128|b&63):55296>b||57344<=b?a.push(224|b>>12,128|b>>6&63,128|b&63):(e++,b=65536+((b&1023)<<10|c.charCodeAt(e)&1023),a.push(240|b>>18,128|b>>12&63,128|b>>6&63,128|b&63))}return a};var A={L:1,M:0,Q:3,H:2},y=function(){function c(b){for(var a=0;0!=b;)a+=1,b>>>=1;return a}var a=[[],[6,18],
[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],
[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e={w:function(b){for(var a=b<<10;0<=c(a)-c(1335);)a^=1335<<c(a)-c(1335);return(b<<10|a)^21522},A:function(b){for(var a=b<<12;0<=c(a)-c(7973);)a^=7973<<c(a)-c(7973);return b<<12|a},G:function(b){return a[b-1]},F:function(b){switch(b){case 0:return function(b,a){return 0==(b+a)%2};case 1:return function(b){return 0==b%2};case 2:return function(b,a){return 0==a%3};case 3:return function(b,a){return 0==
(b+a)%3};case 4:return function(b,a){return 0==(Math.floor(b/2)+Math.floor(a/3))%2};case 5:return function(b,a){return 0==b*a%2+b*a%3};case 6:return function(b,a){return 0==(b*a%2+b*a%3)%2};case 7:return function(b,a){return 0==(b*a%3+(b+a)%2)%2};default:throw Error("bad maskPattern:"+b);}},C:function(b){for(var a=z([1],0),c=0;c<b;c+=1)a=a.multiply(z([1,v.i(c)],0));return a},f:function(b,a){if(4!=b||1>a||40<a)throw Error("mode: "+b+"; type: "+a);return 10>a?8:16},D:function(b){for(var a=b.h(),c=0,
d=0;d<a;d+=1)for(var g=0;g<a;g+=1){for(var e=0,t=b.a(d,g),p=-1;1>=p;p+=1)if(!(0>d+p||a<=d+p))for(var q=-1;1>=q;q+=1)0>g+q||a<=g+q||(0!=p||0!=q)&&t==b.a(d+p,g+q)&&(e+=1);5<e&&(c+=3+e-5)}for(d=0;d<a-1;d+=1)for(g=0;g<a-1;g+=1)if(e=0,b.a(d,g)&&(e+=1),b.a(d+1,g)&&(e+=1),b.a(d,g+1)&&(e+=1),b.a(d+1,g+1)&&(e+=1),0==e||4==e)c+=3;for(d=0;d<a;d+=1)for(g=0;g<a-6;g+=1)b.a(d,g)&&!b.a(d,g+1)&&b.a(d,g+2)&&b.a(d,g+3)&&b.a(d,g+4)&&!b.a(d,g+5)&&b.a(d,g+6)&&(c+=40);for(g=0;g<a;g+=1)for(d=0;d<a-6;d+=1)b.a(d,g)&&!b.a(d+
1,g)&&b.a(d+2,g)&&b.a(d+3,g)&&b.a(d+4,g)&&!b.a(d+5,g)&&b.a(d+6,g)&&(c+=40);for(g=e=0;g<a;g+=1)for(d=0;d<a;d+=1)b.a(d,g)&&(e+=1);return c+=Math.abs(100*e/a/a-50)/5*10}};return e}(),v=function(){for(var c=Array(256),a=Array(256),e=0;8>e;e+=1)c[e]=1<<e;for(e=8;256>e;e+=1)c[e]=c[e-4]^c[e-5]^c[e-6]^c[e-8];for(e=0;255>e;e+=1)a[c[e]]=e;return{g:function(b){if(1>b)throw Error("glog("+b+")");return a[b]},i:function(b){for(;0>b;)b+=255;for(;256<=b;)b-=255;return c[b]}}}(),t=function(){function c(b,c){switch(c){case A.L:return a[4*
(b-1)];case A.M:return a[4*(b-1)+1];case A.Q:return a[4*(b-1)+2];case A.H:return a[4*(b-1)+3]}}var a=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,
2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,
45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,
151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],
[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],
[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],e={I:function(b,a){var e=c(b,a);if("undefined"==
typeof e)throw Error("bad rs block @ typeNumber:"+b+"/errorCorrectLevel:"+a);b=e.length/3;a=[];for(var d=0;d<b;d+=1)for(var g=e[3*d],h=e[3*d+1],t=e[3*d+2],p=0;p<g;p+=1){var q=t,f={};f.o=h;f.j=q;a.push(f)}return a}};return e}();return C}());



;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!Libs/qr-scanner.umd.min.js
'use strict';(function(d,a){"object"===typeof exports&&"undefined"!==typeof module?module.exports=a():"function"===typeof define&&define.amd?define(a):(d=d||self,d.QrScanner=a())})(this,function(){class d{static hasCamera(){return navigator.mediaDevices?navigator.mediaDevices.enumerateDevices().then(a=>a.some(a=>"videoinput"===a.kind)).catch(()=>!1):Promise.resolve(!1)}constructor(a,b,c=this._onDecodeError.bind(this),e=d.DEFAULT_CANVAS_SIZE,g="environment"){this.$video=a;this.$canvas=document.createElement("canvas");
this._onDecode=b;this._preferredFacingMode=g;this._flashOn=this._paused=this._active=!1;"number"===typeof c?(e=c,console.warn("You're using a deprecated version of the QrScanner constructor which will be removed in the future")):this._onDecodeError=c;this.$canvas.width=e;this.$canvas.height=e;this._sourceRect={x:0,y:0,width:e,height:e};this._updateSourceRect=this._updateSourceRect.bind(this);this._onPlay=this._onPlay.bind(this);this._onVisibilityChange=this._onVisibilityChange.bind(this);this.$video.playsInline=
!0;this.$video.muted=!0;this.$video.disablePictureInPicture=!0;this.$video.addEventListener("loadedmetadata",this._updateSourceRect);this.$video.addEventListener("play",this._onPlay);document.addEventListener("visibilitychange",this._onVisibilityChange);this._qrEnginePromise=d.createQrEngine()}hasFlash(){if(!("ImageCapture"in window))return Promise.resolve(!1);let a=this.$video.srcObject?this.$video.srcObject.getVideoTracks()[0]:null;return a?(new ImageCapture(a)).getPhotoCapabilities().then(a=>a.fillLightMode.includes("flash")).catch(a=>
{console.warn(a);return!1}):Promise.reject("Camera not started or not available")}isFlashOn(){return this._flashOn}toggleFlash(){return this._setFlash(!this._flashOn)}turnFlashOff(){return this._setFlash(!1)}turnFlashOn(){return this._setFlash(!0)}destroy(){this.$video.removeEventListener("loadedmetadata",this._updateSourceRect);this.$video.removeEventListener("play",this._onPlay);document.removeEventListener("visibilitychange",this._onVisibilityChange);this.stop();d._postWorkerMessage(this._qrEnginePromise,
"close")}start(){if(this._active&&!this._paused)return Promise.resolve();"https:"!==window.location.protocol&&console.warn("The camera stream is only accessible if the page is transferred via https.");this._active=!0;this._paused=!1;if(document.hidden)return Promise.resolve();clearTimeout(this._offTimeout);this._offTimeout=null;if(this.$video.srcObject)return this.$video.play(),Promise.resolve();let a=this._preferredFacingMode;return this._getCameraStream(a,!0).catch(()=>{a="environment"===a?"user":
"environment";return this._getCameraStream()}).then(b=>{a=this._getFacingMode(b)||a;this.$video.srcObject=b;this.$video.play();this._setVideoMirror(a)}).catch(a=>{this._active=!1;throw a;})}stop(){this.pause();this._active=!1}pause(){this._paused=!0;this._active&&(this.$video.pause(),this._offTimeout||(this._offTimeout=setTimeout(()=>{let a=this.$video.srcObject?this.$video.srcObject.getTracks():[];for(let b of a)b.stop();this._offTimeout=this.$video.srcObject=null},300)))}static scanImage(a,b=null,
c=null,e=null,g=!1,k=!1){let f=c instanceof Worker,h=Promise.all([c||d.createQrEngine(),d._loadImage(a)]).then(([a,h])=>{c=a;let k;[e,k]=this._drawToCanvas(h,b,e,g);return c instanceof Worker?(f||c.postMessage({type:"inversionMode",data:"both"}),new Promise((a,b)=>{let g,l,f;l=e=>{"qrResult"===e.data.type&&(c.removeEventListener("message",l),c.removeEventListener("error",f),clearTimeout(g),null!==e.data.data?a(e.data.data):b(d.NO_QR_CODE_FOUND))};f=a=>{c.removeEventListener("message",l);c.removeEventListener("error",
f);clearTimeout(g);b("Scanner error: "+(a?a.message||a:"Unknown Error"))};c.addEventListener("message",l);c.addEventListener("error",f);g=setTimeout(()=>f("timeout"),1E4);let h=k.getImageData(0,0,e.width,e.height);c.postMessage({type:"decode",data:h},[h.data.buffer])})):new Promise((a,b)=>{let g=setTimeout(()=>b("Scanner error: timeout"),1E4);c.detect(e).then(c=>{c.length?a(c[0].rawValue):b(d.NO_QR_CODE_FOUND)}).catch(a=>b("Scanner error: "+(a.message||a))).finally(()=>clearTimeout(g))})});b&&k&&
(h=h.catch(()=>d.scanImage(a,null,c,e,g)));return h=h.finally(()=>{f||d._postWorkerMessage(c,"close")})}setGrayscaleWeights(a,b,c,e=!0){d._postWorkerMessage(this._qrEnginePromise,"grayscaleWeights",{red:a,green:b,blue:c,useIntegerApproximation:e})}setInversionMode(a){d._postWorkerMessage(this._qrEnginePromise,"inversionMode",a)}static createQrEngine(a=d.WORKER_PATH){return("BarcodeDetector"in window?BarcodeDetector.getSupportedFormats():Promise.resolve([])).then(b=>-1!==b.indexOf("qr_code")?new BarcodeDetector({formats:["qr_code"]}):
new Worker(a))}_onPlay(){this._updateSourceRect();this._scanFrame()}_onVisibilityChange(){document.hidden?this.pause():this._active&&this.start()}_updateSourceRect(){let a=Math.round(2/3*Math.min(this.$video.videoWidth,this.$video.videoHeight));this._sourceRect.width=this._sourceRect.height=a;this._sourceRect.x=(this.$video.videoWidth-a)/2;this._sourceRect.y=(this.$video.videoHeight-a)/2}_scanFrame(){if(!this._active||this.$video.paused||this.$video.ended)return!1;requestAnimationFrame(()=>{1>=this.$video.readyState?
this._scanFrame():this._qrEnginePromise.then(a=>d.scanImage(this.$video,this._sourceRect,a,this.$canvas,!0)).then(this._onDecode,a=>{this._active&&(-1!==(a.message||a).indexOf("service unavailable")&&(this._qrEnginePromise=d.createQrEngine()),this._onDecodeError(a))}).then(()=>this._scanFrame())})}_onDecodeError(a){a!==d.NO_QR_CODE_FOUND&&console.log(a)}_getCameraStream(a,b=!1){let c=[{width:{min:1024}},{width:{min:768}},{}];a&&(b&&(a={exact:a}),c.forEach(b=>b.facingMode=a));return this._getMatchingCameraStream(c)}_getMatchingCameraStream(a){return navigator.mediaDevices&&
0!==a.length?navigator.mediaDevices.getUserMedia({video:a.shift()}).catch(()=>this._getMatchingCameraStream(a)):Promise.reject("Camera not found.")}_setFlash(a){return this.hasFlash().then(b=>b?this.$video.srcObject.getVideoTracks()[0].applyConstraints({advanced:[{torch:a}]}):Promise.reject("No flash available")).then(()=>this._flashOn=a)}_setVideoMirror(a){this.$video.style.transform="scaleX("+("user"===a?-1:1)+")"}_getFacingMode(a){return(a=a.getVideoTracks()[0])?/rear|back|environment/i.test(a.label)?
"environment":/front|user|face/i.test(a.label)?"user":null:null}static _drawToCanvas(a,b=null,c=null,e=!1){c=c||document.createElement("canvas");let d=b&&b.x?b.x:0,k=b&&b.y?b.y:0,f=b&&b.width?b.width:a.width||a.videoWidth;b=b&&b.height?b.height:a.height||a.videoHeight;e||c.width===f&&c.height===b||(c.width=f,c.height=b);e=c.getContext("2d",{alpha:!1});e.imageSmoothingEnabled=!1;e.drawImage(a,d,k,f,b,0,0,c.width,c.height);return[c,e]}static _loadImage(a){if(a instanceof HTMLCanvasElement||a instanceof
HTMLVideoElement||window.ImageBitmap&&a instanceof window.ImageBitmap||window.OffscreenCanvas&&a instanceof window.OffscreenCanvas)return Promise.resolve(a);if(a instanceof Image)return d._awaitImageLoad(a).then(()=>a);if(a instanceof File||a instanceof Blob||a instanceof URL||"string"===typeof a){let b=new Image;b.src=a instanceof File||a instanceof Blob?URL.createObjectURL(a):a;return d._awaitImageLoad(b).then(()=>{(a instanceof File||a instanceof Blob)&&URL.revokeObjectURL(b.src);return b})}return Promise.reject("Unsupported image type.")}static _awaitImageLoad(a){return new Promise((b,
c)=>{if(a.complete&&0!==a.naturalWidth)b();else{let e,d;e=()=>{a.removeEventListener("load",e);a.removeEventListener("error",d);b()};d=()=>{a.removeEventListener("load",e);a.removeEventListener("error",d);c("Image load error")};a.addEventListener("load",e);a.addEventListener("error",d)}})}static _postWorkerMessage(a,b,c){return Promise.resolve(a).then(a=>{a instanceof Worker&&a.postMessage({type:b,data:c})})}}d.DEFAULT_CANVAS_SIZE=400;d.NO_QR_CODE_FOUND="No QR code found";d.WORKER_PATH="/qr-scanner-worker.js";
return d})


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!MARKTOP/#marktop.js
(function(){
  let style = document.createElement("style");
  style.innerHTML = `
  .marktop-flex-x{
    display:flex;
    flex-direction:row;
    gap:.5em;
  }
  .marktop-flex-y{
    display:flex;
    flex-direction:column;
    gap:.5em;
  }
  .marktop-flex-cx{
    display:flex;
    flex-direction:row;
    gap:.5em;
    align-items:center;
  }
  .marktop-flex-center{
    display:flex;
    flex-direction:row;
    align-items:center;
    justify-content:center;
    gap:.5em;
  }
  .marktop-space{
    flex:1;
  }
  .marktop-bumote{
    background:#8882;
    padding:.25em .5em;
    cursor:pointer;
    user-select:none;
    transition:all .2s;
    border-radius:.25em;
  }
  .marktop-bumote:hover{
    background:#8884;
  }
  .marktop-bumote:active{
    transform:scale(.9);
  }
  .marktop-input{
    outline: 1px solid #8884;
    padding: .25em .5em;
    outline-offset: -1px;
    border-radius: .25em;
  }
  .marktop-input[contenteditable]:empty::before {
    content: attr(placeholder);
    pointer-events: none;
    opacity:.6;
  }
  .marktop-box{
    padding:.5em;
    border:1px solid #8882;
    border-radius:.25em;
  }

  .marktop-muted{
    opacity:.8;
    font-size:.8em;
  }
  .marktop-icon,.marktop-logo{
    width: 2em;
    height: 2em;
    background-repeat: no-repeat;
    background-size: contain;
    background-position: center;
  }
  
  
  .marktop-size-1{width: 1em;height: 1em;}
  .marktop-size-2{width: 2em;height: 2em;}
  .marktop-size-3{width: 3em;height: 3em;}
  .marktop-size-4{width: 4em;height: 4em;}
  .marktop-size-5{width: 5em;height: 5em;}
  .marktop-size-6{width: 6em;height: 6em;}
  .marktop-size-7{width: 7em;height: 7em;}
  .marktop-size-8{width: 8em;height: 8em;}
  
  
  .marktop-grid{
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
    gap: .5em;
  }

  .marktop-progress{
    padding:.25em;
    position:relative;
    overflow:hidden;
  }

  .marktop-progress::before{
    content:"";
    position:absolute;
    z-index:0;
    left:0;
    top:0;
    height:100%;
    width:var(--progress-percent);
    background:var(--progress-background,var(--primary));
    border-radius:.5em;
  }
  .marktop-progress > * {
    position: relative;
  }


  .marktop-frame{
    border-radius:.5em;
  }

  
  
  .marktop-frame.marktop-size-1,.marktop-window.marktop-size-1{width: 100%;height: 2em;}
  .marktop-frame.marktop-size-2,.marktop-window.marktop-size-2{width: 100%;height: 4em;}
  .marktop-frame.marktop-size-3,.marktop-window.marktop-size-3{width: 100%;height: 6em;}
  .marktop-frame.marktop-size-4,.marktop-window.marktop-size-4{width: 100%;height: 8em;}
  .marktop-frame.marktop-size-5,.marktop-window.marktop-size-5{width: 100%;height: 10em;}
  .marktop-frame.marktop-size-6,.marktop-window.marktop-size-6{width: 100%;height: 12em;}
  .marktop-frame.marktop-size-7,.marktop-window.marktop-size-7{width: 100%;height: 14em;}
  .marktop-frame.marktop-size-8,.marktop-window.marktop-size-8{width: 100%;height: 16em;}
  

  .marktop-youtube,.marktop-kick,.marktop-image,.marktop-video{
    border: none;
    border-radius: .5em;
    height: 12em;
    width: 21em;
    max-width: 100%;
    object-fit:cover;
  }
  .marktop-video{
    object-fit:contain;
  }
  

  .marktop-window{
    display:flex;
    flex-direction:column;
    width:100%;
  }
  .marktop-window-bar{
    height:2em;
    background:#8882;
    border-radius: .5em .4em 0 0;
    display: flex;
    align-items: center;
    overflow:hidden;
  }
  .marktop-window-bar-title{
    padding:0 .5em;
    flex:1;
  }
  .marktop-window-bar-close,.marktop-window-bar-fullscreen{
    width: 2em;
    height: 2em;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #8882;
    cursor: pointer;
    font-size:1.2em;
    transition:all .2s;
  }
  .marktop-window-bar-close:hover,.marktop-window-bar-fullscreen:hover{
    background:#8884;
  }
  .marktop-window-bar-close:active,.marktop-window-bar-fullscreen:active{
    transform:scale(.9);
  }
  .marktop-window-bar-close::after{
    content:"⏻";
  }
  .marktop-window-bar-fullscreen::after{
    content:"⛶";
  }
  .marktop-window-iframe {
    height: calc(100% - 2em);
    border-radius: 0 0 .5em .5em;
    width:100%;
  }

  .marktop-window.marktop-window-fullscreen{
    position: fixed;
    left: 0;
    top: 3em;
    z-index: 100080;
    background: #0D0;
    color: white;
    height: calc(100% - 6em);
  }



  li[marktop-list="-"], li[marktop-list="+"], li[marktop-list="*"]{
    list-style:none;
    position:relative;
  }

  li[marktop-list="-"]:before, li[marktop-list="+"]:before, li[marktop-list="*"]:before{
    content: "";
    font-size:1em;
    display: inline-block;
    width: 1em;
    height: 1em;
    border: .1em solid;
    line-height: 0;
    vertical-align: top;
    transform: translate(0, 0.25em);
    margin-right:0.5em;
    border-radius:.2em;
  }
  li[marktop-list="+"]:before{
    color: var(--primary);
    background: var(--primary);
  }
  li[marktop-list="+"]:after{
    content: "";
    color: var(--primary-text);
    border-right: .15em solid;
    border-bottom: .15em solid;
    display: inline-block;
    width: 0.3em;
    height: 0.8em;
    position: absolute;
    left: 0.38em;
    top: 0.3em;
    transform: rotate(45deg);
  }

  li[marktop-list="*"]:before{
    border-radius: 100%;
    padding: 0;
    width : 0.25em;
    height: 0.25em;
    margin: 0.38em;
    margin-right:0.86em;
    background: var(--front);
  }


  .marktop-link{
    text-decoration:underline;
  }





  .marktop-alert,
  .marktop-success,
  .marktop-info{
    font-family: monospace;
    border-radius: .25em;
    padding: .25em;
    border: 1px solid currentColor;
  }

  /* ALERT */
  .marktop-alert{
    color: #b00020;
    background: color-mix(in srgb, currentColor 15%, transparent);
  }

  /* SUCCESS */
  .marktop-success{
    color: #0a7a0a;
    background: color-mix(in srgb, currentColor 15%, transparent);
  }

  /* INFO */
  .marktop-info{
    color: #0056b3;
    background: color-mix(in srgb, currentColor 15%, transparent);
  }

  /* Dark mode düzeltmesi */
  @media (prefers-color-scheme: dark) {
    .marktop-alert{
      color: #ff6b6b;
    }
    .marktop-success{
      color: #4cd964;
    }
    .marktop-info{
      color: #4da3ff;
    }
  }





  .marktop-code-multiline{
    background: #8882;
    border-left: .4em solid var(--primary);
    padding: .5em;
    border-radius: .5em;
    font-size:.85em;
    user-select:text;
    cursor:text;
    overflow-x: scroll;
  }
  
  .marktop-code-singleline{
    background:#8882;
    padding: .15em .25em;
    border-radius: .5em;
  }

  .marktop-mention {
    text-decoration: underline;
    padding: .1em .25em;
    border-radius: .25em;
  }

  .marktop-mention:hover{
    background:#8881;
  }

  .marktop-button{
    background: #8882;
    padding: .25em .5em;
    cursor: pointer;
    user-select: none;
    transition: all .2s;
    border-radius: .25em;
  }

  .marktop-button:hover{
    background:#8884;
  }
  .marktop-button:active{
    background:#8886;
  }

  .markdown-strong{
    color:var(--primary);
  }

  /* BR OPTIMIZATION */
  h1+br,h2+br,h3+br,h4+br,h5+br,h6+br,pre+br,code+br,li+br{
    display:none;
  }

  ` 
  document.head.append(style)
})();

const MARKTOP = function(code){
  if (typeof code === "string" && code.indexOf("CDN::/") !== -1) {
    const _cdn = (typeof CDN_END_POINT !== "undefined" ? CDN_END_POINT : "");
    code = code.replace(/CDN::\//g, _cdn + "/");
  }
  let parts = MARKTOP.PARSE(code)

  for(let i in parts){
    let part = parts[i]
    if (part.type == "JTML") {
      try {
        const parsed = JSON.parse("{" + part.text + "}");
        parts[i] = MARKTOP.JTML(parsed);
      } catch (err) {
        console.error("JTML Parse Error:", err);
        const errorBox = document.createElement("div");
        errorBox.className = "marktop-box";
        errorBox.style.background = "#ff000022";
        errorBox.style.border = "1px solid #ff000055";
        errorBox.style.color = "#900";
        errorBox.style.fontFamily = "monospace";
        errorBox.textContent = "JTML Parse Error: " + err.message;
        parts[i] = errorBox;
      }
    }
    if(part.type=="CODE"){
      try{
        parts[i] = MARKTOP.CODE( part.text )
      }catch(err){
        const errorBox = document.createElement("div");
        errorBox.className = "marktop-box";
        errorBox.style.background = "#ff000022";
        errorBox.style.border = "1px solid #ff000055";
        errorBox.style.color = "#900";
        errorBox.style.fontFamily = "monospace";
        errorBox.textContent = "CODE Parse Error: " + err.message;
        parts[i] = errorBox;
      }
    }
    if(part.type=="MARK"){
      parts[i] = MARKTOP.MARK( MARKTOP.escapeHtml(part.text) )
    }
  }

  
  let joined = parts.map(e=>{
    if(e instanceof Element){
      return e.outerHTML
    }else{
      return e
    }
  })
  return joined.join("")
}

MARKTOP.DEFAULT_IFRAME_SANDBOX = "allow-scripts allow-presentation allow-popups";

MARKTOP.escapeHtml = function(code) {
  return code
    .split("&").join("&amp;")
    .split("<").join("&lt;")
    .split(">").join("&gt;")
    .split('"').join("&quot;")
    .split("'").join("&#39;")
    //.split("`").join("&#96;");
}

MARKTOP.unescapeHtml = function(code) {
  if(!code) code = ""
  const map = {
    "&lt;": "<",
    "&gt;": ">",
    "&amp;": "&",
    "&quot;": '"',
    "&#39;": "'",
    "&#96;": "`"
  };
  return code.replace(/&(lt|gt|amp|quot|#39|#96);/g, m => map[m]);
}

MARKTOP.PARSE = function(input) {
  const result = [];
  let i = 0;
  const len = input.length;

  while (i < len) {

    // =========================
    // CUSTOM BLOCK (NESTED SAFE)
    // =========================
    if (input.startsWith("~{", i)) {
      i += 2;

      let braceCount = 1;
      let start = i;

      while (i < len && braceCount > 0) {
        if (input[i] === "{") braceCount++;
        else if (input[i] === "}") braceCount--;
        i++;
      }

      let content = input.slice(start, i - 1);
      result.push({ type: "JTML", text: content });
      continue;
    }

    // =========================
    // CODE BLOCK
    // =========================
    if (input.startsWith("```", i)) {
      i += 3;
      let end = input.indexOf("```", i);

      if (end === -1) {
        result.push({
          type: "MARK",
          text: input.slice(i - 3)
        });
        break;
      }
      
      let content = input.slice(i, end);
      result.push({ type: "CODE", text: content });
      i = end + 3;
      continue;
    }

    // =========================
    // TEXT (WHITESPACE PRESERVED)
    // =========================
    let nextSpecial = MARKTOP.findNextSpecial(input, i);

    // Güvenlik: özel blok yoksa sonuna kadar al
    if (nextSpecial === -1) nextSpecial = len;

    // Eğer özel blok burada başlıyorsa ilerle
    if (nextSpecial === i) {
      i++;
      continue;
    }

    let content = input.slice(i, nextSpecial);

    result.push({ type: "MARK", text: content });

    i = nextSpecial;
  }

  return result;
};

//! OLD
MARKTOP.findNextSpecial = function(str, start) {
  const customIndex = str.indexOf("~{", start);
  const codeIndex = str.indexOf("```", start);

  const indexes = [customIndex, codeIndex].filter(i => i !== -1);
  if (indexes.length === 0) return -1;

  return Math.min(...indexes);
};

MARKTOP.findNextSpecial = function(str, start) {
  const customIndex = str.indexOf("~{", start);

  const codeMatch = str.slice(start).match(/(^|\n)```/);
  const codeIndex = codeMatch
    ? start + codeMatch.index + (codeMatch[1] ? codeMatch[1].length : 0)
    : -1;

  const indexes = [customIndex, codeIndex].filter(i => i !== -1);
  if (indexes.length === 0) return -1;

  return Math.min(...indexes);
};


MARKTOP.fixurl = function(input) {
  if (typeof input !== "string") return null;

  input = input.trim();

  // Control characters engelle (CRLF vs)
  if (/[\u0000-\u001F\u007F]/.test(input)) return null;

  input = input.replace(/CDN::\//g, `${CDN_END_POINT}/`);

  try {
    const url = new URL(input, window.location.origin);

    // Sadece http / https
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    // Username / password yasak
    if (url.username || url.password) {
      return null;
    }

    // Host zorunlu
    if (!url.hostname) {
      return null;
    }

    // javascript: encoded bypass kontrolü
    const decoded = decodeURIComponent(input).toLowerCase();
    if (
      decoded.includes("javascript:") ||
      decoded.includes("data:") ||
      decoded.includes("vbscript:")
    ) {
      return null;
    }

    return url.href; // normalized & safe
  } catch {
    return "";
  }
}






MARKTOP.JTML = function (node) {

  
  if (!node || typeof node !== "object") return document.createTextNode("");


  let element = document.createElement("div");

  if(node.type=="frame"){
    element = document.createElement("iframe")  
    element.src = MARKTOP.fixurl(node.src)
    element.setAttribute("sandbox", MARKTOP.DEFAULT_IFRAME_SANDBOX)
    element.setAttribute("referrerpolicy","no-referrer")
    element.setAttribute("loading","lazy")
  }

  if(node.type=="window"){
    let bar     = document.createElement("div")
    bar.classList.add("marktop-window-bar")
    let title   = document.createElement("div")
    title.classList.add("marktop-window-bar-title")
    title.textContent = node.title || ""

    let close   = document.createElement("div")
    close.classList.add("marktop-window-bar-close")
    
    let fullscreen   = document.createElement("div")
    fullscreen.classList.add("marktop-window-bar-fullscreen")
    fullscreen.setAttribute("onclick","this.parentElement.parentElement.classList.toggle('marktop-window-fullscreen')")

    bar.append(title,close,fullscreen)
    element.appendChild(bar)

    let inframe = document.createElement("iframe")  
    inframe.classList.add("marktop-window-iframe")
    inframe.src = MARKTOP.fixurl(node.src.split("&amp;").join("&"))
    inframe.setAttribute("sandbox", MARKTOP.DEFAULT_IFRAME_SANDBOX)
    inframe.setAttribute("referrerpolicy","no-referrer")
    inframe.setAttribute("loading","lazy")
    element.appendChild(inframe)
  }


  if(node.type=="input"){
    element.setAttribute("contenteditable","true")
    element.setAttribute("spellcheck","false")
  }
  

  if(node.type=="icon" || node.type=="logo"){
    element = document.createElement("img")
    element.src = MARKTOP.fixurl(node.src)
  }

  element.className = "marktop-"+node.type;

  if(node.ui){
    node.ui.split(",").map(e=>element.classList.add("marktop-"+e))
  }

  if(node.text){
    element.textContent = node.text
  }

  if(node.color){
    element.style.color = node.color
  }

  if(node.background){
    element.style.background = node.background
  }

  if(node.gap){
    let gap = parseFloat(node.gap)
    gap = Math.max(gap,0)
    gap = Math.min(1,gap)
    element.style.gap = gap + "em"
  }

  if(node.size){
    let size = parseFloat(node.size)
    size = Math.max(size,.5)
    size = Math.min(2,size)
    element.style.fontSize = size + "em"
  }
  

  if(node.progress){
    element.classList.add("marktop-progress")
    let val = node.progress.split(";")
    let percent = val[0]
    let background   = val.length>1 ? val[1] : ""
    
    element.style.setProperty("--progress-percent",percent)
    if(background){
      element.style.setProperty("--progress-background",background)
    }
  }

  for( let type of ["name","value","placeholder"]){
    if(node[type]){
      element.setAttribute(type,node[type])
    }
  }

  (node.children || []).forEach((child) => {
    element.appendChild(MARKTOP.JTML(child));
  });

  return element
}


MARKTOP.CODE = function (text){
  let language = text.split("\n")[0].trim()
  if(language=="js") language="javascript";
  let className="language-"+language
  
  let code = text.split("\n").slice(1).join("\n")
  //code = code.split("<").join("&lt;").split(">").join("&gt;")
  
  let preElement = document.createElement("pre")
  preElement.classList.add("marktop-code-multiline")
  let codeElement = document.createElement("code")
  codeElement.classList.add(className)
  codeElement.textContent = code
  preElement.append(codeElement)
  return preElement
}



MARKTOP.RULES = {
  "butonify":{
    pattern: /\[([^\]]+)\]\(([^)]+)\)/g,
    replacement: function(matched, text, url) {
      let el = document.createElement("a")
      let fixedUrl = MARKTOP.fixurl(url)
      el.href = fixedUrl
      el.classList.add("marktop-button")
      el.textContent = text

      try {
        let linkHost = new URL(fixedUrl, location.origin).hostname
        if (linkHost !== location.hostname) {
          el.target = "_blank"
          el.rel = "noopener noreferrer"
        }
      } catch (e) {}

      return el.outerHTML
    }
  },
  // 2️⃣ Curly link {text}(url)
  "underline":{
    pattern: /\{([^\}]+)\}\(([^)]+)\)/g,
    replacement: function(matched, text, url) {
      let el = document.createElement("a")
      let fixedUrl = MARKTOP.fixurl(url)
      el.href = fixedUrl
      el.textContent = text
      el.classList.add("marktop-link")

      try {
        let linkHost = new URL(fixedUrl, location.origin).hostname
        if (linkHost !== location.hostname) {
          el.target = "_blank"
          el.rel = "noopener noreferrer"
        }
      } catch (e) {}

      return el.outerHTML
    }
  },
  // 3️⃣ Direkt URL (http / https)
  "urlify":{
    // Satır başı, boşluk veya metin içindeki URL’leri yakalar
    pattern: /(^|\s)(https?:\/\/[^\s]+)/gm,
    replacement: function(matched, before, url) {
      url = MARKTOP.fixurl(url)

      let type = null
      let element = "a"
      let attribute = "href"
      let match = null

      // YouTube (watch, shorts, youtu.be)
      if ((match = url.match(/https:\/\/(?:www\.youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/))) {
        type = "youtube"
        element = "iframe"
        attribute = "src"
        url = `https://www.youtube.com/embed/${match[1]}`
      } 

      if ((match = url.match(/https:\/\/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/))) {
        type = "youtube"
        element = "iframe"
        attribute = "src"
        url = `https://www.youtube.com/embed/${match[1]}`
      } 
      // Kick
      else if ((match = url.match(/https:\/\/player\.kick\.com\/([a-zA-Z0-9_-]+)/))) {
        type = "kick"
        element = "iframe"
        attribute = "src"
        url = `https://player.kick.com/${match[1]}`
      } 
      // Görseller
      else if (url.match(/\.(gif|jpg|jpeg|png|webp)$/i)) {
        type = "image"
        element = "img"
        attribute = "src"
      } 
      // Videolar
      else if (url.match(/\.(mp4|webm)$/i)) {
        type = "video"
        element = "video"
        attribute = "src"
      }

      let el = document.createElement(element)
      el[attribute] = url
      if(element === "iframe"){
        el.setAttribute("sandbox", MARKTOP.DEFAULT_IFRAME_SANDBOX)
        el.setAttribute("referrerpolicy", "no-referrer")
        el.setAttribute("loading", "lazy")
      }

      if(type) el.classList.add("marktop-" + type)
      if(attribute === "href"){
        el.classList.add("marktop-link")
        el.textContent = url  
        try {
          let linkHost = new URL(url, location.origin).hostname
          if (linkHost !== location.hostname) {
            el.target = "_blank"
            el.rel = "noopener noreferrer"
          }
        } catch (e) {}
      }
      if(type === "video") el.controls = true
      if(type=="youtube"){
        el.setAttribute("allow","autoplay; encrypted-media")
        el.setAttribute("allowfullscreen","allowfullscreen")
        el.src = el.src + "?enablejsapi=1"
      }

      return before + el.outerHTML
    }
  },
    // 1️⃣ Başlık # … → <h1>
  "h1":{
    pattern: /^# (.+)$/gm,
    replacement: (_, text) => `<h1>${text}</h1>`
  },
  // 2️⃣ Alt Başlık ## … → <h2>
  "h2":{
    pattern: /^## (.+)$/gm,
    replacement: (_, text) => `<h2>${text}</h2>`
  },
  // 3️⃣ Üçüncü Başlık ### … → <h3>
  "h3":{
    pattern: /^### (.+)$/gm,
    replacement: (_, text) => `<h3>${text}</h3>`
  },
  // 4️⃣ Dördüncü Başlık #### … → <h4>
  "h4":{
    pattern: /^#### (.+)$/gm,
    replacement: (_, text) => `<h4>${text}</h4>`
  },
  // 5️⃣ Beşinci Başlık ##### … → <h5>
  "h5":{
    pattern: /^##### (.+)$/gm,
    replacement: (_, text) => `<h5>${text}</h5>`
  },
  // 6️⃣ Altıncı Başlık ###### … → <h6>
  "h6":{
    pattern: /^###### (.+)$/gm,
    replacement: (_, text) => `<h6>${text}</h6>`
  },
  // 1️⃣ Kalın: **text** veya __text__
  "1)**": {
    pattern: /(^|\s)\*\*(.+?)\*\*(?=\s|$)/g,
    replacement: (_, prefix, text) => `${prefix}<strong class="markdown-strong">${text}</strong>`
  },
  "1)__": {
    pattern: /(^|\s)__(.+?)__(?=\s|$)/g,
    replacement: (_, prefix, text) => `${prefix}<strong>${text}</strong>`
  },

  // 2️⃣ İtalik: *text* veya _text_
  "2)*": {
    pattern: /(^|\s)\*(.+?)\*(?=\s|$)/g,
    replacement: (_, prefix, text) => `${prefix}<em>${text}</em>`
  },
  "2)_": {
    pattern: /(^|\s)_(.+?)_(?=\s|$)/g,
    replacement: (_, prefix, text) => `${prefix}<em>${text}</em>`
  },
  "---":{
    pattern: /^-{3,}$/gm,
    replacement: () => `<hr>`
  },
  "1_``":{
  pattern: /(^|\s|\n)``([^`]+)``(?=\s|\n|$)|(^|\s|\n)`([^`]+)`(?=\s|\n|$)/g,
    replacement: (_, p1, doubleCode, p2, singleCode) => {
      const prefix = p1 || p2 || "";
      const code = doubleCode ?? singleCode;

      return `${prefix}<code class="marktop-code-singleline">${code}</code>`;
    }
  },
  /*
  "2_`":{
    pattern: /`([^`]+)`/g,
    replacement: (_, code) => `<code class="marktop-code-singleline">${code}</code>`
  },
  */
  "list+":{
    pattern: /^\s*\+ (.+)$/gm,
    replacement: (_, text) => `<li marktop-list="+">${text}</li>`
  },
  "list-":{
    pattern: /^\s*- (.+)$/gm,
    replacement: (_, text) => `<li marktop-list="-">${text}</li>`
  },
  "list*":{
    pattern: /^\s*\* (.+)$/gm,
    replacement: (_, text) => `<li marktop-list="*">${text}</li>`
  },

  // Satır başı veya boşluktan sonra @username yakalar
  "@":{
    pattern: /(^|\s)@([a-zA-Z0-9_\-]+)/gm,
    replacement: function(matched, before, username) {

      let element = "a"
      let attribute = "href"

      let url = `/@${username}`

      let el = document.createElement(element)
      el[attribute] = url
      el.textContent = "@" + username
      el.classList.add("marktop-mention")

      return before + el.outerHTML
    }
  },

  "~\n":{
    pattern: /\n/g,
    replacement:"<br>"
  }
}

MARKTOP.MARK = function(text) {
  for(let key of Object.keys(MARKTOP.RULES).sort()){
    let replace = MARKTOP.RULES[key]
    text = text.replace(replace.pattern, replace.replacement)
  }
  return text
}


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!MARKTOP/JTML.html <script>
 (function(){ let that=$Rendex['JTML'];
  documenter.on("click",".marktop-bumote", function(){
    let code = this.getAttribute("value")
    if(!code){
      code = this.textContent
    }
    let parent = this.closest("[post-id]")
    let post_id = parseInt(parent.getAttribute("post-id"))
    let request = {}
    request.form   = Object.fromEntries( $$("[name]",parent).map(e=>[e.attr("name"),e.textContent]) )
    request.submit = code
    if($Base.get("user.nick")){
      Button.loader(this)
      Route.api({"api":"/!api/post/bumote",data:{code:JSON.stringify(request),post_id:post_id}}).then(e=>{ 
        Button.loaded(this)
        if(e.status=="success"){
          //Button.success(this)
        }else{
          //Button.error(this)
          documenter.alert.status(e)
        }
      })
    }
  })

  documenter.on("click",".marktop-image",function(){
    let image = documenter.render(`<img src="" style="width: 100%;height: 100%;object-fit: contain;">`)
    image.src = this.src
    Components.Modal({
      text: image.outerHTML,
      button:""
    }) 
  })


  MARKTOP.RULES["_channel"] = {
    pattern: /(^|\s)#([a-zA-Z0-9_\-]+)/gm,
    replacement: function(matched, before, channel) {
      let element = "a"
      let attribute = "href"

      // Geçici olarak sabit /kanal linki
      let url = "/" + Route.parameters().group + `/` + channel

      let el = document.createElement(element)
      el[attribute] = url
      el.textContent = "#" + channel
      el.classList.add("marktop-mention")

      return before + el.outerHTML
    }
  }

}).bind($Rendex['JTML'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Apps/Apps.html <script>
 (function(){ let that=$Rendex['Apps'];


}).bind($Rendex['Apps'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Audio/Audio.js
const AudioManager = {
  audios: {},
  initialized: false,
  init(code, url) {
    this.audios[code] = (new Audio(url));
  },
  play(code) {
    const audio = this.audios[code];
    if (!audio) {
      console.warn(`Audio "${code}" not found`);
      return;
    }
    audio.currentTime = 0;
    audio.play().catch(err => {
      console.warn('Audio play failed:', err);
    });
  }
};
(function(){
  let audioInited = false
  documenter.on("pointerdown",function(el){
    if(audioInited) return
    Object.values(AudioManager.audios).map(e=>e.load())
    audioInited = true
  })
})();

/// Init Sounds
AudioManager.init("turbo_income","/_sounds/turbo_transfer_income_1.mp3")
AudioManager.init("message_income","/_sounds/message_income_1.mpeg")
AudioManager.init("mention_income","/_sounds/mention_income_1.mp3")



/// Call Times
$Base.on("$notification.*",function(){
  Object.values( $Base.get("$notification",{}) ).map(e=>{
    if(TimeDiff(e.created_at) == Lang("now") )  {
      if(e.type=="turbo_transfer" && e.readed==0){
        AudioManager.play("turbo_income")
      }
      if(e.type=="mention" && e.readed==0){
        AudioManager.play("mention_income")
      }
    }
  })
})

$Base.on("$messages._",function(source,params,oldValue,newValue){
  let message = $Base.get("$messages."+params[0])
  if(message.message_is_mine==0 && message.message_unread>0){
    AudioManager.play("message_income")
  }
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Basic/ImageUserText.html <script>
 (function(){ let that=$Rendex['ImageUserText'];

}).bind($Rendex['ImageUserText'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Components/Book.js
Object.defineProperty(PointerEvent.prototype, "elements", {
  get: function () {
    return this.composedPath().filter(el => el instanceof HTMLElement);
  }
});



documenter.on("pointerdown","body",function(e){
  let response = e.elements.some(e=>{
    if(e.isBook) return true
    if(e.book && Components.Book.book!=e.book){
      if(Components.Book.book instanceof HTMLElement){
        //Components.Book.book.remove()
        Components.Book.book.style.display="none"
      }
      e.book.show(e,e.book)
      return true
    }
  })
  if(!response && Components.Book.book instanceof HTMLElement){
    Components.Book.hide()
  }
})

window.addEventListener('blur', () => {
  //Components.Book.hide()
});

window.addEventListener("resize",function(){
  if(Components.Book.book && Components.Book.book.button) Components.Book.show(Components.Book.book.button, Components.Book.book)
});


Components.Book = function(button,book,direction){
  if(!button || !book) return
  button.book = book
  book.show = function(_button=button,_book=book){
    Components.Book.show(_button,_book)
  }
}


Components.Book.isDisconnected = function(nodeA, nodeB) {
  const DISCONNECTED = Node.DOCUMENT_POSITION_DISCONNECTED;
  return (nodeA.compareDocumentPosition(nodeB) & DISCONNECTED) !== 0;
};


Components.Book.show = function(button,book,direction){
  // Ayni tiklamada "kapat + yeniden ac" olmasin: az once kapanan menunun
  // butonuna gelen tiklama yoksayilir
  if(button && Components.Book.lastHide
     && Components.Book.lastHide.button === button
     && Date.now() - Components.Book.lastHide.time < 300){
    Components.Book.lastHide = null
    return
  }
  Components.Book.book = book
  book.isBook = true

  // aria-expanded destegi
  if(button && button.setAttribute && button.hasAttribute("aria-haspopup")){
    button.setAttribute("aria-expanded","true")
  }

  //if( Components.Book.isDisconnected(book, document.body) )  document.body.append(book);
  if(book.parent!=document.body) document.body.append(book);
  book.style.setProperty('position','fixed','important')
  book.style.setProperty('z-index','9999','important')
  book.style.setProperty('transform','none','important')
  book.style.setProperty('margin','0','important')
  book.style.display = 'block'
  
  Components.Book.book.button = button

  const MARGIN = 8
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

  let bound = button.getBoundingClientRect()
  if(!bound || [bound.top,bound.left,bound.width,bound.height,bound.bottom,bound.right].some(v=>typeof v!=='number' || Number.isNaN(v))){
    book.style.display = "none"
    return
  }

  // Yatay boyut sınırı: dar ekranlarda menü taşmasın
  book.style.maxWidth = "min(" + (window.innerWidth - 2 * MARGIN) + "px, calc(100vw - 24px))"
  let bookBound = book.getBoundingClientRect()

  if (direction == null) {
    direction = bound.y > window.innerHeight / 2 ? "up" : "down"
  }

  let spaceUp    = bound.top - MARGIN
  let spaceDown  = window.innerHeight - bound.bottom - MARGIN
  let spaceLeft  = bound.left - MARGIN
  let spaceRight = window.innerWidth - bound.right - MARGIN

  // Seçilen yönde yer yoksa daha geniş tarafa çevir
  if (direction == "up"    && bookBound.height > spaceUp    && spaceDown  > spaceUp)    direction = "down"
  if (direction == "down"  && bookBound.height > spaceDown  && spaceUp    > spaceDown)  direction = "up"
  if (direction == "left"  && bookBound.width  > spaceLeft  && spaceRight > spaceLeft)  direction = "right"
  if (direction == "right" && bookBound.width  > spaceRight && spaceLeft  > spaceRight) direction = "left"

  // Dikey alan sınırı: taşan menü içeride kaydırılır
  let availableY = window.innerHeight - 2 * MARGIN
  if (direction == "up")   availableY = Math.min(availableY, Math.max(96, spaceUp))
  if (direction == "down") availableY = Math.min(availableY, Math.max(96, spaceDown))
  book.style.maxHeight = availableY + "px"
  book.style.overflowY = "auto"
  bookBound = book.getBoundingClientRect()

  if (direction == "up") {
    const topPos = Math.max(MARGIN, bound.top - bookBound.height)
    let x = (bound.left + bound.width / 2) - bookBound.width / 2
    x = clamp(x, MARGIN, Math.max(MARGIN, window.innerWidth - bookBound.width - MARGIN))
    book.style.setProperty('top', topPos + 'px', 'important')
    book.style.setProperty('left', x + 'px', 'important')
    book.style.setProperty('bottom', 'auto', 'important')
    book.style.setProperty('right', 'auto', 'important')
  }

  if (direction == "down") {
    const topPos = Math.min(window.innerHeight - bookBound.height - MARGIN, bound.bottom)
    let x = (bound.left + bound.width / 2) - bookBound.width / 2
    x = clamp(x, MARGIN, Math.max(MARGIN, window.innerWidth - bookBound.width - MARGIN))
    book.style.setProperty('top', topPos + 'px', 'important')
    book.style.setProperty('left', x + 'px', 'important')
    book.style.setProperty('bottom', 'auto', 'important')
    book.style.setProperty('right', 'auto', 'important')
  }

  if (direction == "left") {
    const leftPos = Math.max(MARGIN, bound.left - bookBound.width)
    let y = (bound.top + bound.height / 2) - bookBound.height / 2
    y = clamp(y, MARGIN, Math.max(MARGIN, window.innerHeight - bookBound.height - MARGIN))
    book.style.setProperty('top', y + 'px', 'important')
    book.style.setProperty('left', leftPos + 'px', 'important')
    book.style.setProperty('bottom', 'auto', 'important')
    book.style.setProperty('right', 'auto', 'important')
  }

  if (direction == "right") {
    const leftPos = Math.min(window.innerWidth - bookBound.width - MARGIN, bound.right)
    let y = (bound.top + bound.height / 2) - bookBound.height / 2
    y = clamp(y, MARGIN, Math.max(MARGIN, window.innerHeight - bookBound.height - MARGIN))
    book.style.setProperty('top', y + 'px', 'important')
    book.style.setProperty('left', leftPos + 'px', 'important')
    book.style.setProperty('bottom', 'auto', 'important')
    book.style.setProperty('right', 'auto', 'important')
  }

}

Components.Book._onRelayout = function(){
  if(Components.Book.book && Components.Book.book.style && Components.Book.book.style.display !== "none"){
    Components.Book.hide()
  }
}
window.addEventListener('resize', ()=>Components.Book._onRelayout())
window.addEventListener('scroll', ()=>Components.Book._onRelayout(), true)
document.addEventListener('keydown', (e)=>{ if(e.key==='Escape') Components.Book.hide() })

Components.Book.hide = function(){
  if(Components.Book.book){
    //Components.Book.book.remove()
    let button = Components.Book.book.button
    Components.Book.lastHide = { button: button, time: Date.now() }
    if(button && button.setAttribute && button.hasAttribute("aria-haspopup")){
      button.setAttribute("aria-expanded","false")
    }
    Components.Book.book.style.display="none"
    Components.Book.book = null
  }
}



documenter.when("[book-target]",function(el){
  if(el.__is_when_called) return
  el.__is_when_called = true
  
  let target = $(el.attr("book-target"))
  Components.Book(el,target)
  //target.remove()
  target.style.display="none"
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Components/ContextMenu.js
const ContextMenu = {}
ContextMenu["#Refresh"] = function(){
  Object.keys($Rendex).filter(e=>e.startsWith("ContextMenu")).map(e=>{
    let key = e.replace("ContextMenu","")
    ContextMenu[key] = document.createElement("div")
    ContextMenu[key].innerHTML = $Rendex[e]()
    window[e] = ContextMenu[key]
    ContextMenu[key].style.display="none"
    document.body.appendChild(ContextMenu[key])
  })
}
documenter.on("ready",function(){
  ContextMenu["#Refresh"]()
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Components/DocumenterAlert.js
documenter.alert = function(text, options){
  options = options || {}
  let div = documenter.alert.element
  if(!div) div = documenter.alert.element = documenter.render("<div documenter-alert flex-x gap center role='status'></div>")
  div.remove()

  div.textContent = ""
  if(options.icon){
    let svg = document.createElementNS("http://www.w3.org/2000/svg","svg")
    svg.setAttribute("class","em-icon " + (options.iconClass || ""))
    svg.setAttribute("aria-hidden","true")
    let use = document.createElementNS("http://www.w3.org/2000/svg","use")
    use.setAttribute("href","/icons/ui/sprite.svg#i-" + options.icon)
    svg.appendChild(use)
    div.appendChild(svg)
  }
  let span = document.createElement("span")
  span.textContent = String(text == null ? "" : text)
  div.appendChild(span)

  div.style.opacity = 1
  if(documenter.alert.timeout){ clearTimeout(documenter.alert.timeout) }
  documenter.alert.timeout = setTimeout(e=>{
    documenter.alert.timeout = setTimeout(e=>div.remove(),1000)
    div.style.opacity = "0";
  },6000)
  document.body.appendChild(div)
  return div;
}

documenter.alert.success = function(text){
  documenter.alert(text, {icon:"circle-check", iconClass:"em-icon--success"})
}

documenter.alert.error = function(text){
  documenter.alert(text, {icon:"circle-x", iconClass:"em-icon--danger"})
}

documenter.alert.status = function(data){
  if(data.status=="success"){
    let message = data.message ? Lang(data.message) : Lang('success')
    documenter.alert.success(message)
  }else{
    let message = data.message ? Lang(data.message) : Lang('error')
    documenter.alert.error(message)
  }
}


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Components/tab-panel.js
documenter.on("click","[tab-menu]",function(){
  $$("[tab-menu]", this.parent.parent).map(e=>{
    if(this.index==e.index) e.classList.add("active"); else e.classList.remove("active");
  })
  $$("[tab-area]", this.parent.parent).map(e=>{
    e.style.display = this.index==e.index ? "block" : "none";
  })
  this.parent.parent.setAttribute("tab-panel-position","right")
  $("[tab-title]",this.parent.parent).innerHTML = "<button type='button' class='em-icon-btn' aria-label='Geri' tab-back><svg class='em-icon' aria-hidden='true'><use href='/icons/ui/sprite.svg#i-arrow-left'/></svg></button> " + this.innerHTML
})
documenter.on("click","[tab-title] [tab-back]",function(){
  this.parent.parent.setAttribute("tab-panel-position","left")
})

documenter.when("[tab-panel]",function(el){
  $("[tab-area]",el).style.display="block"
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Footer/Badge.html <script>
 (function(){ let that=$Rendex['Badge'];

  Components.Badge  = Components.Badge || {}
  Components.Badge.Fix = function(number){
    if(number.toString().trim()=="") number = 0
    number = parseInt(number)
    if(number==0){
      number = ""
    }else{
      if(number>9) number = "9+";  
    }
    return number
  }
}).bind($Rendex['Badge'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Footer/Main.Footer.html <script>
 (function(){ let that=$Rendex['Main.Footer'];
}).bind($Rendex['Main.Footer'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Forms/Modal.html <script>
 (function(){ let that=$Rendex['Modal'];
}).bind($Rendex['Modal'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Forms/Modal.js
Components.Modal = function(data={}, onConfirm = () => {}) {
  if (data.button==null) data.button = "Kapat";
  if (data.title==null) data.title = "Bilgi";
  if (data.text==null) data.text = "Bilgi";
  if (data.fullscreen==null) data.fullscreen = false;
  if (data.id==null) data.id = "";

  // onceki odagi sakla
  Components.Modal._lastFocus = document.activeElement;

  $$(".topluyo-window").map(e=>e.remove())

  const modalHTML = $Rendex["Modal"](data)
  const modal = documenter.render(modalHTML);
  document.body.appendChild(modal)
  $(".topluyo-modal-content",modal).innerHTML = data.text

  // focus trap + esc
  const getFocusables = () => Array.from(modal.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )).filter(el => !el.disabled && el.offsetParent !== null);

  const focusFirst = () => {
    const items = getFocusables();
    (items[0] || modal).focus && (items[0] || modal).focus();
  };

  modal._keyHandler = function(e){
    if(e.key === 'Escape' || e.key === 'Esc'){
      e.preventDefault();
      Components.Modal.hide();
      return;
    }
    if(e.key === 'Tab'){
      const items = getFocusables();
      if(items.length === 0){ e.preventDefault(); return; }
      const first = items[0];
      const last = items[items.length - 1];
      if(e.shiftKey){
        if(document.activeElement === first || document.activeElement === modal){ e.preventDefault(); last.focus(); }
      } else {
        if(document.activeElement === last){ e.preventDefault(); first.focus(); }
      }
    }
    // Enter/Space on role=button divs
    if((e.key === 'Enter' || e.key === ' ') && e.target && e.target.getAttribute && e.target.getAttribute('role') === 'button'){
      if(e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A'){
        e.preventDefault();
        e.target.click();
      }
    }
  };
  modal.addEventListener('keydown', modal._keyHandler);
  // backdrop click closes? keep existing behavior (none) - do not add.
  setTimeout(focusFirst, 0);
};


Components.Modal.hide = function(){
  const modals = $$(".topluyo-window");
  modals.map(e=>{
    if(e._keyHandler) e.removeEventListener('keydown', e._keyHandler);
    e.remove();
  });
  const last = Components.Modal._lastFocus;
  Components.Modal._lastFocus = null;
  if(last && last.focus && document.contains(last)){
    try{ last.focus(); }catch(_){ }
  }
}


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Forms/Question.html <script>
 (function(){ let that=$Rendex['Question'];
}).bind($Rendex['Question'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Forms/Question.js
let questionReturnFocus = null
Components.Question = function(data={},onConfirm= ()=>{},onClose=()=>{}){
  if (!data.button) data.button = Lang("confirm");
  if (!data.title) data.title = Lang("info");
  if (!data.text) data.text = Lang("info");
  if (!data.id) data.id = "topluyo-modal";
  if (data.footer===undefined) data.footer=true
  
  Components.Question.hide()
  questionReturnFocus = document.activeElement
  modal = documenter.render( $Rendex["Question"](data) )
  $(".topluyo-modal-content",modal).innerHTML = $Base.sanitizeHTML(data.text, {trustedTemplate:true})
  confirm_button = $("[topluyo-modal-confirm-button]",modal)
  if(confirm_button) confirm_button.onclick = onConfirm
  $$("[topluyo-modal-close-button]",modal).map(e=>e.onclick=onClose)
  document.body.appendChild(modal);
  let first = $("[topluyo-modal-confirm-button]",modal) || $("button",modal)
  if(first) first.focus()
  modal.addEventListener("keydown", function(e){
    if(e.key !== "Tab") return
    let items = $$("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])", modal).filter(el=>!el.disabled && el.offsetParent!==null)
    if(!items.length) return
    let ilk = items[0], son = items[items.length-1]
    if(e.shiftKey && document.activeElement === ilk){ e.preventDefault(); son.focus() }
    else if(!e.shiftKey && document.activeElement === son){ e.preventDefault(); ilk.focus() }
  })
}

Components.Question.info = function(data={},onConfirm=()=>{}){
  if (!data.button) data.button = Lang("confirm");
  if (!data.title) data.title = Lang("info");
  if (!data.text) data.text = Lang("info");
  if (!data.id) data.id = "topluyo-modal";
  Components.Question(data,onConfirm)
}
Components.Question.alert = function(data={},onConfirm=()=>{}){
  if (!data.button) data.button = Lang("confirm");
  if (!data.title) data.title = Lang("warning");
  if (!data.text) data.text = Lang("warning");
  if (!data.id) data.id = "topluyo-modal";
  if (!data.tone) data.tone = "danger";
  Components.Question(data,onConfirm)
}

Components.Question.hide = function(){
  let open = $$(".topluyo-question")
  open.map(e=>e.remove())
  if(open.length && questionReturnFocus && document.contains(questionReturnFocus)){
    questionReturnFocus.focus()
  }
  questionReturnFocus = null
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    Components.Question.hide()
  }
});
documenter.on("click","[topluyo-modal-close-button]",()=>{
  Components.Question.hide()
})



Components.Question.action = function(data){
  Components.Question(data, function(){
    if( typeof(data.data)=="function" ){
      data.data = data.data()
    }
    Button.loader(this,Route.api({'api':data.api,'data':data.data}).then(response=>{
      if(response.status=="success"){
        documenter.alert.success(Lang(response.message))
      }else{
        documenter.alert.error(Lang(response.message))
      }
      setTimeout(e=>Components.Question.hide(),500)
    }))
  })
} 

Components.Question.alert.action = function(data){
  Components.Question.alert(data, function(){
    if( typeof(data.data)=="function" ){
      data.data = data.data()
    }
    Button.loader(this,Route.api({'api':data.api,'data':data.data}).then(response=>{
      if(response.status=="success"){
        documenter.alert.success(Lang(response.message))
      }else{
        documenter.alert.error(Lang(response.message))
      }
      setTimeout(e=>Components.Question.hide(),500)
    }))
  })
}



/*
      USAGE
=================

Components.Question.alert({title:"Başlık",text:"Metin içeriği","button":"Onayla"},console.log)


Components.Question.alert({title:"Kanalı Sil",text:"Kanalı silmek istediğinizden emin misiniz?","button":"Onayla"},console.log)

 */

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Forms/TopluyoForm.js
documenter.when("[checkbox-group]",function(el){
  var random = (Math.random() * 100000).toString(16)
  $("label",el).setAttribute("for","checkbox-"+random)
  $("input",el).setAttribute("id","checkbox-"+random)
})

documenter.when("select[value]",function(){
  this.value=this.getAttribute("value")
})


documenter.when("[topluyo-form-color]",function(){
  $$("[value]",this).map(el=>{
    if(el.attr("value").toLowerCase()==this.attr("value").toLowerCase()){
      el.classList.add("topluyo-form-color-active")
    }else{
      el.classList.remove("topluyo-form-color-active")
    }
  })
  if($("[value].topluyo-form-color-active",this)==null){
    $("[value='#000000']",this).classList.add("topluyo-form-color-active")
  }
  $("input[name=color]",this.parent).value = this.attr("value")
})


documenter.when("input[type=checkbox][value='1']",function(){
  this.checked=1
})


documenter.on("click","[topluyo-form-color] [value]",function(){
  $$("[value]",this.parent).map(e=>{e.classList.remove("topluyo-form-color-active")})
  this.classList.add("topluyo-form-color-active")
  $("input[name=color]",this.parent.parent).value = this.attr("value")
})


const TopluyoForm = function(element){
  return Object.fromEntries( $$("input[name], textarea[name], select[name]",element).map(e=>{
    if(e.attr("type")=="checkbox")
      return [e.name,e.checked?1:0]
    if(e.attr("type")=="number")
      return [e.name,parseFloat(e.value)]
    return [e.name,e.value]
  }))
}


/*
<topluyo-form api="/!api/turbo/transfer">

</topluyo-form>
*/

documenter.on("click",".topluyo-modal [topluyo-modal-confirm-button], [topluyo-form-confirm-button]",function(e){  
  e.preventDefault();

  let topluyo_modal = documenter.parent(this,".topluyo-modal")
  let topluyo_form  = documenter.parent(this,"topluyo-form")
  if(topluyo_form instanceof HTMLHtmlElement) topluyo_form = documenter.parent(this,"[topluyo-form]")
  if(topluyo_form instanceof HTMLHtmlElement) topluyo_form = $("topluyo-form",topluyo_modal)
  
  if(topluyo_form instanceof HTMLHtmlElement) documenter.alert.error("UI ERROR : Form Not Found")
  if(topluyo_form==null) return

  // api tanimli degilse istek atma (orn. baska bir modal'in onay butonu)
  let topluyo_form_api = topluyo_form.attr("api")
  if(!topluyo_form_api) return

  Button.loader( this, Route.api({'api':topluyo_form_api,'data':TopluyoForm(topluyo_form)}).then(e=>{
    //Route.api({'api':'/!api/role/list','data':{}})
    
    if(e.status=="error"){
      documenter.alert.error(Lang(e.message))
    }else{
      let message = Lang(e.message)
      if(!message) message = topluyo_form.attr("success-message")
      if(!message) message = Lang('success')
      documenter.alert.success(message)
      setTimeout(e=>{
        Components.Question.hide()
      },500)
    }

    let response = e;
    const ondone = topluyo_form.getAttribute("ondone")
    if(ondone){
      try{
        new Function("response", "topluyo_form", ondone).call(this, response, topluyo_form)
      }catch(error){
        console.error("Failed to execute topluyo-form ondone handler:", error)
      }
    }
  }))
})





documenter.on("input","[slugify]",function(){    
  var input = this
  let value = input.value;
  let target = $(this.attr('slugify'), this.closest("topluyo-form,form") ) 
  value = value.replace(/\s+/g, '-');
  value = value.replace(/\//g, '-');
  value = slugify(value)
  target.value = value;
})

function slugify(str) {
  const charMap = {
    // Turkish
    'İ': 'I', 'ı': 'i', 'Ş': 'S', 'ş': 's', 'Ç': 'C', 'ç': 'c',
    'Ö': 'O', 'ö': 'o', 'Ü': 'U', 'ü': 'u', 'Ğ': 'G', 'ğ': 'g',
    // extras
    'ß': 'ss', 'Æ': 'AE', 'æ': 'ae', 'Œ': 'OE', 'œ': 'oe',
    'Þ': 'th', 'þ': 'th', 'Ł': 'L', 'ł': 'l'
  };

  // build safe regex to replace only mapped chars
  const chars = Object.keys(charMap).map(c => c.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')).join('');
  const reMap = new RegExp('[' + chars + ']', 'g');

  // 1) apply explicit mapping (fixes 'ı' etc.)
  let s = str.replace(reMap, ch => charMap[ch]);

  // 2) decompose accents (NFD) and strip diacritics
  s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  // 3) lowercase, replace non-alnum with '-', trim
  s = s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  return s;
}


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Groups/ContextMenuGroup.html <script>
 (function(){ let that=$Rendex['ContextMenuGroup'];
}).bind($Rendex['ContextMenuGroup'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Groups/Form.NewGroup.html <script>
 (function(){ let that=$Rendex['Form.NewGroup'];





}).bind($Rendex['Form.NewGroup'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Groups/MyGroupsList.html <script>
 (function(){ let that=$Rendex['MyGroupsList'];


}).bind($Rendex['MyGroupsList'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/Header.js
App.Header = {}
App.Header.socialLinkStarts = {
  "instagram" : "https://instagram.com/",
  "x"         : "https://x.com/",
  "youtube"   : "https://youtube.com/@",
  "tiktok"    : "https://tiktok.com/@",
  "kick"      : "https://kick.com/",
  "twitch"    : "https://twitch.tv/",
  "steam"     : "",
  "github"    : "https://github.com/",
  "linkedin"  : "",
  "website"   : "",
}

// Mobil/tablet drawer ac/kapa; tetikleyicinin aria-expanded durumunu gunceller.
App.Header.ToggleDrawer = function(button, side){
  let cls = side=="left" ? "open-left-menu" : "open-right-menu"
  let other = side=="left" ? "open-right-menu" : "open-left-menu"
  let open = !document.body.classList.contains(cls)
  if(open && window.innerWidth<1024) document.body.classList.remove(other)
  document.body.classList.toggle(cls, open)
  if(button && button.setAttribute) button.setAttribute("aria-expanded", open ? "true" : "false")
  if(open){
    let panel = side=="left" ? $("#left-menu") : $("#right-menu")
    if(panel && panel.focus) panel.focus()
  }
}

document.addEventListener("keydown", function(e){
  if(e.key !== "Escape" || window.innerWidth >= 1024) return
  let cls = document.body.classList.contains("open-right-menu") ? "open-right-menu"
    : (document.body.classList.contains("open-left-menu") ? "open-left-menu" : null)
  if(!cls) return
  document.body.classList.remove(cls)
  let trigger = $(cls=="open-left-menu" ? "#button-menu" : "#footer-button-members") || $(cls=="open-left-menu" ? "#button-menu" : "#button-members")
  if(trigger){
    trigger.setAttribute("aria-expanded","false")
    trigger.focus()
  }
})

App.Header.update = function(){  for(let social of ["instagram","youtube","x","twitch","kick","linkedin","tiktok","steam","github"]){
    let src = App.Header.socialLinkStarts
    let el = $("[\\$data-source=\"group."+social+"\"]")
    if(el==null) continue;
    let data = $Base.get("groups."+Route.group_id+".social_"+social)
    if(data){
      el.style.display = null
      el.href = src[social] + data
    }else{
      el.style.display = "none"
    }
  }

  if($("#header-join-button")){
    $("#header-join-button").innerHTML = Lang('join') + '<svg class="em-icon em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg>'
  }
  /*
  if($Base.get("user")==null){
    $("#header-join-button").innerHTML = "<a button href='https://auth.topluyo.com/'>"+Lang("join")+"</a>";
  }else if($Base.get("group.>permission.is_member",-1)==0){
    $("#header-join-button").innerHTML = "<div button event-data='"+$Base.get("group.id")+"' event='group/join'>"+Lang("join")+"</div>";
  }
  */
}




    
documenter.on("click","[share-link]",function(){
  function AddParameterCurrentLink(param,value){const url=new URL(window.location);url.searchParams.set(param,value);return url.toString();}
  let ref = $Data.user ? $Data.user.id : "0"
  Copier(AddParameterCurrentLink("ref",ref))
  this.parentElement.setAttribute("tooltip-bottom",Lang("copied"));
  setTimeout(e=>{
    this.parentElement.setAttribute("tooltip-bottom",Lang("invite"));
  },2500)
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/toggle-next.js
function ToggleNext(el){
  el.parent.classList.toggle("toggle-next");
  el.setAttribute("aria-expanded", el.parent.classList.contains("toggle-next") ? "true" : "false");
}
documenter.on("click","[toggle-next-button]",function(){
  ToggleNext(this)
})
documenter.on("keydown","[toggle-next-button]",function(e){
  if(e.key === "Enter" || e.key === " "){
    e.preventDefault();
    ToggleNext(this)
  }
})
documenter.when("[toggle-next-button]",function(){
  this.setAttribute("role","button");
  if(!this.hasAttribute("tabindex")) this.setAttribute("tabindex","0");
  this.setAttribute("aria-expanded", this.parent.classList.contains("toggle-next") ? "true" : "false");
})


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/GlobalBadge.html <script>
 (function(){ let that=$Rendex['GlobalBadge'];

  App.Badges = {}

  Route.api({api:"/!api/badge/all"}).then(e=>App.Badges=idfy(e.data))

  documenter.when("[tp-badge]",function(el){
    if(el.getAttribute("tp-badge")==null) return
    let _badges = el.getAttribute("tp-badge")
    if(_badges=="undefined") return
    _badges = _badges.split(",").map(e=>e.trim()).filter(e=>e!="")

    el.innerHTML = _badges.filter(e=>App.Badges[e]).map(e=>`<div style="display:flex;" tooltip-bottom='${App.Badges[e].name}'><img src='${App.Badges[e].image}'></div>`).join("")
  })}).bind($Rendex['GlobalBadge'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Market/Form.Publish.html <script>
 (function(){ let that=$Rendex['Form.Publish'];












}).bind($Rendex['Form.Publish'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Market/Form.PublishEdit.html <script>
 (function(){ let that=$Rendex['Form.PublishEdit'];













































}).bind($Rendex['Form.PublishEdit'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Market/LeftMenu_Market.html <script>
 (function(){ let that=$Rendex['LeftMenu_Market'];












}).bind($Rendex['LeftMenu_Market'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Market/Market.html <script>
 (function(){ let that=$Rendex['Market'];






  App.Market = App.Market || {}
  App.Market.Types = ["all apps","theme","education","service","game","business","friendship","tools","tuition","application","demo","bot","turbostore","profile slide"]
  App.Market.TypeIcons = {
    "all apps":"layout-grid",
    "theme":"palette",
    "education":"graduation-cap",
    "service":"headset",
    "game":"gamepad-2",
    "business":"briefcase",
    "friendship":"users",
    "tools":"wrench",
    "tuition":"school",
    "application":"app-window",
    "demo":"flask-conical",
    "bot":"bot",
    "turbostore":"zap",
    "profile slide":"id-card"
  }
}).bind($Rendex['Market'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Market/Market_App.html <script>
 (function(){ let that=$Rendex['Market_App'];





























  App.Market = App.Market || {}

  App.Market.show = function(item){
    console.log(item)
    var link = item.link;
    $(".content").innerHTML = "<iframe src='"+link+"'></iframe>"
  }
}).bind($Rendex['Market_App'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Market/Market_App_Comment.html <script>
 (function(){ let that=$Rendex['Market_App_Comment'];
}).bind($Rendex['Market_App_Comment'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Market/Market_App_Comment_Item.html <script>
 (function(){ let that=$Rendex['Market_App_Comment_Item'];
}).bind($Rendex['Market_App_Comment_Item'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Market/Market_Item.html <script>
 (function(){ let that=$Rendex['Market_Item'];

}).bind($Rendex['Market_Item'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Market/Market_Publisher.html <script>
 (function(){ let that=$Rendex['Market_Publisher'];




}).bind($Rendex['Market_Publisher'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Post/Image.js
window.addEventListener('message', function(event) {
  if(!Components.IsTrustedMessage(event)) return
  if(!event.data || event.data.action!="<share") return
  $("[send-post-textarea]").value += event.data.data
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Post/Post.Posts.html <script>
 (function(){ let that=$Rendex['Post.Posts'];
}).bind($Rendex['Post.Posts'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Profile/Profile.Share.html <script>
 (function(){ let that=$Rendex['Profile.Share'];













}).bind($Rendex['Profile.Share'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Test/Alfa.Info.html <script>
 (function(){ let that=$Rendex['Alfa.Info'];

  documenter.on("ready",function(){
    if(location.host=="alfa.topluyo.com"){
      Components.Question({
        title:"Uyarı",
        text:"Şuanda alfa versiyonu yani (test sürümünü) kullanıyorsunuz,<br> stabil versiyonu kullanmak için <a href='topluyo.com' underline onclick='window.location = \"https://topluyo.com/\"'>topluyo.com</a> kullanın.",
        button:"topluyo.com' a geç"
      },function(){
        window.location = "https://topluyo.com/"
      })
    }
  })
}).bind($Rendex['Alfa.Info'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Test/Debug.html <script>
 (function(){ let that=$Rendex['Debug'];
  documenter.on("contextmenu","footer",function(e){
    if(e.ctrlKey && e.shiftKey){
      document.body.attr("debug",document.body.attr("debug")=="enabled"?"disabled":"enabled")
      localStorage.setItem("debug-mode",document.body.attr("debug"))
    }
    if(document.body.attr("debug")=="enabled"){
      document.body.classList.toggle("test")
      e.preventDefault()
    }
  })
  documenter.on("ready",function(){
    document.body.attr("debug",localStorage.getItem("debug-mode") || "disabled" )
  })}).bind($Rendex['Debug'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Turbo/Turbo.Iframe.html <script>
 (function(){ let that=$Rendex['Turbo.Iframe'];



    window.parent.postMessage(JSON.stringify({action:"update:turbo"}), location.origin);}).bind($Rendex['Turbo.Iframe'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Turbo/Turbo.Send.html <script>
 (function(){ let that=$Rendex['Turbo.Send'];
}).bind($Rendex['Turbo.Send'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Turbo/Turbo.js
Components.Turbo = Components.Turbo || {}

Components.Turbo.Send = function(data){
  Components.Question.info({ 
    title:"Turbo Transferi", 
    text:$Rendex['Turbo.Send'](data),button:false
  });
}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/UIVisible/UI.js
documenter.on("ready",function(){
  if(window.innerWidth>=1024){
    document.body.classList.add("open-left-menu")
  }
  if(window.innerWidth>=1280){
    document.body.classList.add("open-right-menu")
  }
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/Button/Button.js
const Button = {}


Button.loader = function(el,action){
  Button.loading(el)
  if(action){
    action.then(e=>{
      Button.success(el)
    })
  }
}

Button.loading = function(button){
  if(button._innerHTML==null) button._innerHTML = button.innerHTML
  button.classList.add("loading")
}

Button.loaded = function(button){
  if(button._innerHTML==null) button.innerHTML = button._innerHTML
  button.classList.remove("loading")
}

Button.success = function(el){
  if(!el._innerHTML) el._innerHTML = el.innerHTML;
  el.style.width = el.offsetWidth + "px";
  el.style.height = el.offsetHeight + "px";
  el._textAlign = el.style.textAlign
  el.style.textAlign = "center"
  el.innerHTML = "✔"
  el.classList.remove("loading")
  setTimeout(e=>{
    el.innerHTML = el._innerHTML
    el.style.width = null;
    el.style.height = null;
    el.style.textAlign = el._textAlign
  },1000)
}

Button.error = function(el){
  if(!el._innerHTML) el._innerHTML = el.innerHTML;
  el.style.width = el.offsetWidth + "px";
  el.style.height = el.offsetHeight + "px";
  el._textAlign = el.style.textAlign
  el.style.textAlign = "center"
  el.innerHTML = "✕"
  el.classList.remove("loading")
  setTimeout(e=>{
    el.innerHTML = el._innerHTML
    el.style.width = null;
    el.style.height = null;
    el.style.textAlign = el._textAlign
  },1000)
}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/Copier/Copier.js
function Copier(text) { 
  const t = document.createElement('textarea'); 
  t.value = text; 
  document.body.appendChild(t); 
  t.select(); 
  t.setSelectionRange(0, 99999); 
  try { 
    document.execCommand('copy'); 
    console.log('Text copied to clipboard!'); 
  } catch (e) { 
    console.error('Failed to copy text:', e); 
  } 
  document.body.removeChild(t); 
}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/Image/image-not-found.js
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


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/Image/image-selector.js
documenter.when("img[image-selector][src='']",function(){
  this.src='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjODg4Ij48cGF0aCBkPSJNNDgwLTI2MHE3NSAwIDEyNy41LTUyLjVUNjYwLTQ0MHEwLTc1LTUyLjUtMTI3LjVUNDgwLTYyMHEtNzUgMC0xMjcuNSA1Mi41VDMwMC00NDBxMCA3NSA1Mi41IDEyNy41VDQ4MC0yNjBabTAtODBxLTQyIDAtNzEtMjl0LTI5LTcxcTAtNDIgMjktNzF0NzEtMjlxNDIgMCA3MSAyOXQyOSA3MXEwIDQyLTI5IDcxdC03MSAyOVpNMTYwLTEyMHEtMzMgMC01Ni41LTIzLjVUODAtMjAwdi00ODBxMC0zMyAyMy41LTU2LjVUMTYwLTc2MGgxMjZsNzQtODBoMjQwbDc0IDgwaDEyNnEzMyAwIDU2LjUgMjMuNVQ4ODAtNjgwdjQ4MHEwIDMzLTIzLjUgNTYuNVQ4MDAtMTIwSDE2MFptMC04MGg2NDB2LTQ4MEg2MzhsLTczLTgwSDM5NWwtNzMgODBIMTYwdjQ4MFptMzIwLTI0MFoiLz48L3N2Zz4='
})

documenter.on("click","[image-selector]",function(){
  let el = this
  let type = el.attr("image-selector")
  let size = type.split(",")[1]
  let max = type.split(",")[2]
  type = type.split(",")[0]

  function upload(base64){
    if( base64.length/1024 > max ){
      el.parent.classList.remove("loading")
      return documenter.alert.error(Lang("file size great than $0kb",max))
    }
    //this.src = e
    Components.Image.fetch({group_id:Route.group_id,type:type}, Components.Image.base64ToBlob(base64) ).then(e=>{
      el.parent.classList.remove("loading")
      if(e.status=="success"){
        el.next.value = e.data
        let preview = (type == "banner")
          ? Components.CdnUrl(e.data, {w:960,h:339,q:80})
          : Components.CdnUrl(e.data, {w:parseInt(size, 10) || 128,h:parseInt(size, 10) || 128,q:80})
        el.src  = preview
      }else{
        documenter.alert.error(Lang(e.message))
      }
    })
  }

  documenter.readImage().then(src=>{
    el.parent.classList.add("loading")

    if(type == "banner"){
      // Banner: 17:6 oranina getir; oran uymuyorsa kullanici onayi ile kirp
      Components.Image.bannerCrop(src, 1360, 480, max).then(result=>{
        el.parent.classList.remove("loading")
        if(result.correct){
          upload(result.data)
        }else{
          Components.Question({
            title: "Afişi kırp",
            text: '<div flex-y gap style="max-width:26em;"><img src="'+result.data+'" style="width:100%;border-radius:.5em;"/><div muted style="font-size:.85em;">Yüklediğin görsel 17:6 oranına uymuyor. Onaylarsan kırpılıp 1360×480 olarak yüklenecek.</div></div>',
            button: "Onayla"
          }, function(){
            Components.Question.hide()
            el.parent.classList.add("loading")
            upload(result.data)
          })
        }
      }).catch(error=>{
        el.parent.classList.remove("loading")
        if(error && error.message == "min-size"){
          documenter.alert.error("Afiş için en az 680×240 piksel görsel seç")
        }
      })
    }else{
      Components.Image.resizeBase64Image(src,size).then(e=>{
        el.parent.classList.remove("loading")
        upload(e)
      })
    }
  })
})


Components.Image = {}

// Banner gorselini 17:6 oranina getirir (1360x480).
// Oran zaten uygunsa correct=true doner (dogrudan yuklenebilir).
// maxKb verilirse kaliteyi otomatik dusurerek limitin altina inmeye calisir.
Components.Image.bannerCrop = function(base64, targetWidth, targetHeight, maxKb) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (img.width < 680 || img.height < 240) {
        reject(new Error("min-size"));
        return;
      }
      const ratio = targetWidth / targetHeight;
      const imgRatio = img.width / img.height;
      const correct = Math.abs(imgRatio - ratio) / ratio < 0.02;

      let sw = img.width;
      let sh = img.height;
      if (sw / sh > ratio) {
        sw = Math.round(sh * ratio);
      } else {
        sh = Math.round(sw / ratio);
      }
      const sx = Math.round((img.width - sw) / 2);
      const sy = Math.round((img.height - sh) / 2);

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      canvas.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);

      const qualities = [0.85, 0.7, 0.55, 0.4];
      let out = canvas.toDataURL("image/webp", qualities[0]);
      for (let i = 1; maxKb && out.length / 1024 > maxKb && i < qualities.length; i++) {
        out = canvas.toDataURL("image/webp", qualities[i]);
      }
      resolve({ data: out, correct: correct });
    };
    img.onerror = reject;
    img.src = base64;
  });
}

Components.Image.resizeBase64Image = function(base64, maxSize) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;

      // Keep aspect ratio
      if (width > height) {
        if (width > maxSize) {
          height *= maxSize / width;
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width *= maxSize / height;
          height = maxSize;
        }
      }

      // Draw to canvas
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      // Return base64
      resolve(canvas.toDataURL("image/webp", 0.85));
    };
    img.onerror = reject;
    img.src = base64;
  });
}

Components.Image.base64ToBlob = function(base64, contentType = "image/webp") {
  const byteString = atob(base64.split(",")[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: contentType });
}


Components.Image.fetch = function(data,blob) {
  const formData = new FormData();
  formData.append("file", blob, "file.webp");
  for(let key in data){
    formData.append(key,data[key])
  }

  return fetch(API_END_POINT+"!upload", {
    method: "POST",
    headers: {
      'X-CSRF-Token': Cookie.get("csrf_token") || ''
    },
    body: formData,
  }).then(e=>e.json())
}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/!/Tooltip/Tooltip.js
function Tooltip(text,element){
  const t=document.createElement('div');
  t.setAttribute("tooltip-ui-up","tooltip-ui-up");
  t.textContent=text;
  
  const r=element.getBoundingClientRect();
  t.style.left=`${r.left+(r.width-t.offsetWidth)/2}px`;
  t.style.transform="translate(-50%)";
  t.style.top=`${r.bottom+window.scrollY+5}px`;
  document.body.appendChild(t);
  setTimeout(()=>{t.remove();},2000);

}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Footer/Messages/Footer.Message.Panel.html <script>
 (function(){ let that=$Rendex['Footer.Message.Panel'];








  documenter.when("[footer-message-panel-messages]",function(el){
    let list = $$("[message-direction]").reverse();
    let last = null
    let ltime = null;
    list.map(e=>{
      let curr = e.attr("message-direction")
      let ctime = e.attr("message-time-diff")
      if(curr==last && ctime==ltime){
        $("[message-user]",e).style.display="none"
      }
      last = curr
      ltime = ctime
    })
  })















$Rendex['Footer.Message.Panel.Preview'].Update = function(){
  $("[footer-message-panel-container]").innerHTML = $Rendex['Footer.Message.Panel.Preview']($Base.get('$messages'))
  $("#footer-messages-right-menu").innerHTML = "<input placeholder='"+Lang("search")+"' style='font-size:.8em;'/>"
  Orderify( $("[Footer-Message-Panel-Preview]"), "message-created-at")
}

documenter.when("[Footer-Message-Panel-Preview]",function(el){
  Orderify( el, "message-created-at")
})

documenter.on("click","#button-message",function(){
  Route.go('/mesajlar')
})

// Ana DM girişi klavyeyle de açılabilsin (Enter / Space)
documenter.on("keydown","#button-message",function(event){
  if(event.key == "Enter" || event.key == " "){
    event.preventDefault()
    Route.go('/mesajlar')
  }
})


$Rendex['Footer.Message.Panel.Preview'].Search = function(){
  let input = $("#footer-messages-right-menu input")
  let val   = input.value.trim().toLowerCase()
  let items = $$("[Footer-Message-Panel-Preview] > div")
  items.map(e=>{
    if (e.innerText.toLowerCase().includes(val)) {
      e.style.display=null
    }else{
      e.style.display="none"
    }
  })

}


$Base.on("$messages,$messages.*",function(){
  let unread_messages = Object.values($Base.get("$messages")).filter(e=>e.message_unread>0).length
  $("[badge=messages]").innerHTML = Components.Badge.Fix(unread_messages)
})

//@ Old Messages
$Rendex['Footer.Message.Panel.Preview'].Show = function(id){
  // Açılır pencere yerine ana DM sayfası açılır ve ilgili sohbet seçilir.
  if(typeof App == "undefined" || !App.Message) return
  if(!App.Message.isOpen()) App.Message.Show()
  App.Message.Open(id)
}

$Base.on("messages._.messages._",function(source,params,oldValue,newValue){
  let founded = $("[message-code=\"messages."+params[0]+"\"]")
  if( founded ){
    founded = founded.attr("message-code")
    Route.api({api:"/!api/message/read",data:{user_id:founded.replace("messages.u","")}})
  }
})


/*

$Rendex["Posts"].send = function(channel_id,textarea,imageInput,button){
    textarea = $("#post-send-text-area")
    imageInput = $("#post-send-image-input")
    let text = textarea.value
    if(text.trim().length==0 && imageInput.value.trim()=="") return
    if(imageInput.value.trim()!=""){
      text = imageInput.value.trim() + "\n" + text
      imageInput.value=""
      imageInput.prev.src=Components.Image_empty
    }
    Button.loader(button,Route.api({api:"/!api/post/add",data:{channel_id,text}}))
    textarea.value = ""
  }
*/

$Rendex['Footer.Message.Panel.Preview'].Send = function(id, source){
  let scope = (source && source.closest && source.closest('[footer-message-panel-messages]')) || document
  let input = $("[message-panel-text-input]", scope) || $("[message-panel-text-input]")
  let message = input.value.trim()

  let imageInput = $("#message-send-image-input", scope)
  if(imageInput && imageInput.value.trim()!=""){
    message = imageInput.value.trim() + "\n" + message
    imageInput.value=""
    imageInput.prev.src=Components.Image_empty
  }

  if(message==""){
    return documenter.alert.error(Lang('message can not be empty'))
  }
  input.value = ""
  $$("[message-seen]", scope).forEach(e=>e.attr("message-seen",0))
  Button.loading($("[message-panel-send-button]", scope))
  let reply_to = $Base.get('#dm-reply.id',0)
  Route.api({api:"/!api/message/send",data:{
    "user_id": id,
    "message": message,
    "reply_to": reply_to
  }}).then(e=>{
    if(e.status=="success") $Base.set('#dm-reply',null)
    if(e.status=="error"){
      documenter.alert.status(e)
    }
  }).finally(e=>{
    Button.success($("[message-panel-send-button]", scope))
  })
}


setInterval(e=>{
  Route.api({"api": "/!api/message/list/user", "idfy":"$messages::message_code"})
},1000*60)

App.DMReply = App.DMReply || {}
App.DMReply.Set = function(msg){
  $Base.set('#dm-reply', msg)
  let input = $("[message-panel-text-input]")
  if(input) input.focus()
}
App.DMReply.Scroll = function(id){
  let el = document.querySelector('[message-id="'+id+'"]')
  if(el){ el.scrollIntoView({block:'center'}); el.style.outline='2px solid var(--primary)'; setTimeout(()=>el.style.outline='',1200); }
}
App.DMMenu = App.DMMenu || {}
App.DMMenu.Open = function(button, msg){
  App.DMMenu.msg = msg || {}
  if(!Components.Book || !Components.Book.show) return
  const html = $Rendex['DM.Message.Menu'](App.DMMenu.msg)
  const el = (typeof documenter !== 'undefined' && documenter.render) ? documenter.render(html) : (()=>{ const d=document.createElement('div'); d.innerHTML=html; return d.firstElementChild; })()
  Components.Book.show(button, el)
}


window.TimeDiff = function(time){
  /*
  "$0 second ago": "$0 saniye önce",
  "$0 minute ago": "$0 dakika önce",
  "$0 hour ago": "$0 saat önce",
  "$0 day ago": "$0 gün önce",
  "$0 week ago": "$0 hafta önce",
  "$0 month ago": "$0 ay önce",
  "$0 year ago": "$0 yıl önce",

  "in $0 seconds": "$0 saniye sonra",
  "in $0 minutes": "$0 dakika sonra",
  "in $0 hours": "$0 saat sonra",
  "in $0 days": "$0 gün sonra",
  "in $0 weeks": "$0 hafta sonra",
  "in $0 months": "$0 ay sonra",
  "in $0 years": "$0 yıl sonra"
  */

  if(!isNaN(time)){
    let now = +(new Date())/1000
    let diff = now - time; 

    // Gelecek zaman kontrolü
    if(diff < 0){
      diff = Math.abs(diff)

      if (diff < 60) return Lang("$0 second after", Math.floor(diff))
      if (diff < 3600) return Lang("$0 minute after", Math.floor(diff / 60))
      if (diff < 86400) return Lang("$0 hour after", Math.floor(diff / 3600))
      if (diff < 604800) return Lang("$0 day after", Math.floor(diff / 86400))
      if (diff < 2592000) return Lang("$0 week after", Math.floor(diff / 604800))
      if (diff < 31536000) return Lang("$0 month after", Math.floor(diff / 2592000))
      return Lang("in $0 years", Math.floor(diff / 31536000))
    }

    // Geçmiş zaman
    if (diff < 60) return Lang('now');
    if (diff < 3600) return Lang("$0 minute ago",Math.floor(diff / 60))
    if (diff < 86400) return Lang("$0 hour ago",Math.floor(diff / 3600))
    if (diff < 604800) return Lang("$0 day ago",Math.floor(diff / 86400))
    if (diff < 2592000) return Lang("$0 week ago",Math.floor(diff / 604800))
    if (diff < 31536000) return Lang("$0 month ago",Math.floor(diff / 2592000))
    return Lang("$0 year ago",Math.floor(diff / 31536000))
  }

  return time;
}

setInterval(e=>{
  $$("[time-diff]").forEach(e=>e.textContent=TimeDiff(e.getAttribute('time-diff')))
},1000)

}).bind($Rendex['Footer.Message.Panel'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Footer/Notification/Footer.Notification.Panel.html <script>
 (function(){ let that=$Rendex['Footer.Notification.Panel'];









App.Inbox = App.Inbox || {}
App.Inbox.Tab = function(tab){
  document.querySelectorAll('[data-ntab]').forEach(b=>b.classList.toggle('active', b.getAttribute('data-ntab')===tab))
  document.querySelectorAll('[data-npanel]').forEach(p=>p.style.display = p.getAttribute('data-npanel')===tab ? null : 'none')
}

$Rendex['Footer.Notification.Panel']["#Refresh"] = function(){
  $('[view="Footer.Notification.Panel"]')?.remove()
  _=documenter.render($Rendex['Footer.Notification.Panel']())
  $Rendex['Footer.Notification.Panel'].Panel = _
  Components.Book($("#button-notification"),_)
  const btn = document.getElementById('button-notification')
  const panel = _ && _.nodeType ? _ : document.querySelector('[view="Footer.Notification.Panel"]')
  if(btn && panel){
    const r = btn.getBoundingClientRect()
    panel.style.position = 'fixed'
    panel.style.top = (r.bottom + 8) + 'px'
    panel.style.right = Math.max(12, window.innerWidth - r.right) + 'px'
    panel.style.left = 'auto'
    panel.style.bottom = 'auto'
    panel.style.maxWidth = 'calc(100vw - 24px)'
  }
}
documenter.on("ready",function(){
  $Rendex['Footer.Notification.Panel']["#Refresh"]()
})

$Rendex['Footer.Notification.Panel.Preview'] = $Rendex['Footer.Notification.Panel.Preview'] || {}
$Rendex['Footer.Notification.Panel.Preview'].Update = function(){
  //$("[footer-notification-panel-container]").innerHTML = $Rendex['Footer.Notification.Panel.Preview']($Base.get('$notification'))
  //Orderify( $("[Footer-Notification-Panel-Preview]"), "created-at")
}

documenter.when("[Footer-Notification-Panel-Preview]",function(el){
  Orderify( el, "created-at")
})

documenter.on("click","#button-notification",function(){
  $Rendex['Footer.Notification.Panel.Preview'].Update()
})

document.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape'){
    const p = document.querySelector('[view="Footer.Notification.Panel"]')
    if(p) p.remove()
  }
})

function UpdateBadges(){
  let notificationCount = Object.values($Base.get("$notification",{})).filter(e=>e.readed==0).length
  let friendWantCount = Object.values($Base.get("$waiting_list",{})).filter(e=>e.direction==-1).length
  if($('[notification-list-badge]')) $('[notification-list-badge]').innerHTML = Components.Badge.Fix( notificationCount )
  if($('[inbox-unread-badge]')) $('[inbox-unread-badge]').innerHTML = Components.Badge.Fix( notificationCount )
  if($('[friend-want-list-badge]')) $('[friend-want-list-badge]').innerHTML = Components.Badge.Fix( friendWantCount )
  if($('[badge="notifications"]')) $('[badge="notifications"]').innerHTML = Components.Badge.Fix( friendWantCount + notificationCount )
}
$Base.on("$notification*,$waiting_list*", function(){
  UpdateBadges()
})
$Base.ondel("$notification*,$waiting_list*", function(){
  UpdateBadges()
})

$Base.on("all_notification_readed",function(){
  $Base.list("$notification._").map((e)=>$Base.set(e[0]+".readed",1))
})
}).bind($Rendex['Footer.Notification.Panel'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Footer/Search/Footer.Search.Panel.html <script>
 (function(){ let that=$Rendex['Footer.Search.Panel'];
}).bind($Rendex['Footer.Search.Panel'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Footer/Search/Footer.Search.Panel.js

documenter.on("ready",function(){
  _=documenter.render($Rendex['Footer.Search.Panel']())
  Components.Book($("#button-search"),_)
})

Components.Footer = Components.Footer || {}

Components.Footer.searchDebounce = documenter.debounce(function(){
  let search = $("[footer-search-panel-search-input]").value
  if(search.trim()==""){
    $("[footer-search-panel-hint]").innerHTML = ""
    $('[view="Footer.Search.Panel"] [data-search-icon]').classList.remove("loading")
  }else{
    
    Route.api({api:"/!api/public/search",data:{text:search}},).then(e=>{
      if(e.status=="success"){
        $("[footer-search-panel-hint]").innerHTML = $Rendex['Footer.Search.Users'](e.data)
      }else{
        $("[footer-search-panel-hint]").innerHTML = "<div padding muted flex-cx>"+Lang("user not found")+"</div>"
      }
      $('[view="Footer.Search.Panel"] [data-search-icon]').classList.remove("loading")
    })
  }

},1000)

documenter.on("keyup","[footer-search-panel-search-input]",function(){
  Components.Footer.searchDebounce.bind(this)()
  $('[view="Footer.Search.Panel"] [data-search-icon]').classList.add("loading")
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Footer/Search/Footer.Search.Users.html <script>
 (function(){ let that=$Rendex['Footer.Search.Users'];
}).bind($Rendex['Footer.Search.Users'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Footer/Widget/Widget.html <script>
 (function(){ let that=$Rendex['Widget'];






  $Rendex.Widget.Random = function(){ return "w_" + parseInt(Math.random()*2**32).toString(16); }


  window.addEventListener('message', function(event) {
    let data = event.data
    let iframe = Components.IframeMessaging.FindIframe(event)
    console.log(data)
    if(iframe && iframe.hasAttribute('widget-iframe')){
      let icon = $("[widget='"+iframe.attr('widget-iframe') +"']")
      let panel  = $("[widget-panel='"+iframe.attr('widget-iframe') +"']")
      if (icon){
        if(data.action=="<widget/title"){
          $("[widget-title]",panel ).textContent = data.data
        }
        if(data.action=="<widget/icon"){


          const container = $("[widget-icon]", icon);
          container.innerHTML = ""
          const img = document.createElement("img");
          img.style.width = "2em";
          img.style.height = "2em";
          const url = data.data;



          if (typeof url === "string") {
              const isHttpUrl = /^https?:\/\//i.test(url);
              const isBase64Image = /^data:image\/(?:png|jpeg|gif|webp|bmp|avif);base64,[a-zA-Z0-9+/]*={0,2}$/i.test(url);

              if (isHttpUrl) {
                  try {
                      const parsedUrl = new URL(url);
                      if (["http:", "https:"].includes(parsedUrl.protocol)) {
                          const img = document.createElement("img");
                          img.style.width = "2em";
                          img.style.height = "2em";
                          img.src = parsedUrl.href;
                          container.appendChild(img);
                      }
                  } catch {
                      // Geçersiz URL
                  }
              } else if (isBase64Image) {
                  // Ekstra Güvenlik: Base64'ü Blob'a çevirip tarayıcının güvenli alanında işleme
                  try {
                      const [header, base64Data] = url.split(',');
                      const mimeMatch = header.match(/:(.*?);/);
                      const mimeType = mimeMatch ? mimeMatch[1] : 'image/png';

                      // SVG gibi istenmeyen türleri kesin olarak engelle
                      const allowedTypes = ["image/png", "image/jpeg", "image/gif", "image/webp", "image/bmp", "image/avif"];
                      if (!allowedTypes.includes(mimeType)) {
                          throw new Error("Yasaklı görsel formatı!");
                      }

                      // Base64'ü binary veriye çevir
                      const byteCharacters = atob(base64Data);
                      const byteNumbers = new Array(byteCharacters.length);
                      for (let i = 0; i < byteCharacters.length; i++) {
                          byteNumbers[i] = byteCharacters.charCodeAt(i);
                      }
                      const byteArray = new Uint8Array(byteNumbers);
                      const blob = new Blob([byteArray], { type: mimeType });
                      const blobUrl = URL.createObjectURL(blob);

                      const img = document.createElement("img");
                      img.style.width = "2em";
                      img.style.height = "2em";

                      // Görselin gerçekten decode edilebilir (bozuk veya script içermeyen geçerli bir resim) olduğunu doğrula
                      img.onload = () => {
                          container.appendChild(img);
                      };
                      img.onerror = () => {
                          URL.revokeObjectURL(blobUrl);
                          console.error("Görsel yüklenemedi veya geçersiz format.");
                      };

                      img.src = blobUrl;
                  } catch (e) {
                      console.error("Güvenli olmayan veya hatalı görsel verisi:", e);
                  }
              }
          }


        }
        if(data.action=="<widget/badge"){
          $("[widget-badge]",icon).textContent = data.data
        }
      }
    }
  })

  documenter.on("click","[widget]",function(){
    let code = this.attr("widget")
    let panel = $('[widget-panel='+code+']')
    toggle(panel)
  })


  window.widgets = JSON.parse( localStorage.getItem("widgets") || "{}" )



// URL'nin yalnızca http: veya https: protokolü içerdiğini doğrulayan güvenlik kontrolü
  function isValidHttpUrl(string) {
    try {
      const parsedUrl = new URL(string, window.location.origin);
      return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
    } catch (_) {
      return false; 
    }
  }

  function CreateWidget(data){
    //! URL Güvenlik Kontrolü
    if (!data || !data.url || !isValidHttpUrl(data.url)) {
      console.error("Geçersiz veya güvensiz Widget URL'si:", data?.url);
      return;
    }

    let widget = documenter.render($Rendex['Widget'](data))
    let panel  = $("[widget-panel]",widget)
    document.body.appendChild( panel )
    if(data.pos){
      panel.style.left   = data.pos.left
      panel.style.right  = data.pos.right
      panel.style.top    = data.pos.top 
      panel.style.bottom = data.pos.bottom
    }else{
      panel.style.left   = 0;
      panel.style.bottom = "3em"
    }
    $(".widgets").appendChild( widget )
    Move($("[widget-title]",panel) ,panel ,document.body, function(){
      widgets[data.code].pos = {left:panel.style.left,top:panel.style.top,right:panel.style.right,bottom:panel.style.bottom}
      SaveWidget()
    })
  }

  $Rendex.Widget.Remove = function(code){
    delete(widgets[code])
    SaveWidget();
  }

  $Rendex.Widget.Add = function(url){
    if(!url){
      url = prompt("?","https://mixedchat.netlify.app/?font=Nunito&kick=topluyo&twitch=topluyo")
    }
    if(!url) return

    // Temizleme ve Protokol Kontrolü
    url = url.trim();
    if (!isValidHttpUrl(url)) {
      alert("Güvenlik Uyarısı: Sadece http:// veya https:// ile başlayan geçerli bağlantılar ekleyebilirsiniz.");
      return;
    }

    let code = $Rendex.Widget.Random()
    widgets[code] = {code,url}
    SaveWidget()
    CreateWidget(widgets[code])
  }

  function SaveWidget(){
    localStorage.setItem( "widgets", JSON.stringify(widgets) )
  }

  $Rendex.Widget.OpenMenu = function(button){
    Components.Book.show(button,documenter.render($Rendex["AddWidgetMenu"]()))
  }

  documenter.on("click","#button-widget",function(){
    $Rendex.Widget.OpenMenu(this)
  })

  documenter.on("ready",function(){
    for( let [url,widget] of Object.entries(widgets)){
      CreateWidget(widget)
    }
  })


  function Move(title, panel, deck, callback) {
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    title.style.touchAction = "none";

    title.addEventListener("pointerdown", (e) => {
      console.log("widget move")
      dragging = true;

      const rect = panel.getBoundingClientRect();

      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;

      title.setPointerCapture(e.pointerId);
    });

    title.addEventListener("pointermove", (e) => {
      if (!dragging) return;

      const deckRect = deck.getBoundingClientRect();

      let x = e.clientX - deckRect.left - offsetX;
      let y = e.clientY - deckRect.top - offsetY;

      // sınırlar (taşmayı engelle)
      x = Math.max(0, Math.min(x, deckRect.width - panel.offsetWidth));
      y = Math.max(0, Math.min(y, deckRect.height - panel.offsetHeight));

      panel.style.left = x + "px";
      panel.style.top = y + "px";
      panel.style.right = "auto";
      panel.style.bottom = "auto";
    });

    function snapToEdges() {
      const deckRect = deck.getBoundingClientRect();
      const rect = panel.getBoundingClientRect();

      const leftDist = rect.left - deckRect.left;
      const rightDist = deckRect.right - rect.right;
      const topDist = rect.top - deckRect.top;
      const bottomDist = deckRect.bottom - rect.bottom;

      const minX = leftDist < rightDist ? "left" : "right";
      const minY = topDist < bottomDist ? "top" : "bottom";

      if (minX === "left") {
        const percent = (leftDist / deckRect.width) * 100;
        panel.style.left = percent + "%";
        panel.style.right = "auto";
      } else {
        const percent = (rightDist / deckRect.width) * 100;
        panel.style.right = percent + "%";
        panel.style.left = "auto";
      }

      if (minY === "top") {
        const percent = (topDist / deckRect.height) * 100;
        panel.style.top = percent + "%";
        panel.style.bottom = "auto";
      } else {
        const percent = (bottomDist / deckRect.height) * 100;
        panel.style.bottom = percent + "%";
        panel.style.top = "auto";
      }
    }

    function stop(e) {
      if (!dragging) return;
      dragging = false;
      title.releasePointerCapture(e.pointerId);
      snapToEdges();
      if(typeof callback == "function") callback()
    }

    title.addEventListener("pointerup", stop);
    title.addEventListener("pointercancel", stop);
  }
  window.Move = Move

  window.toggle = function(el){
    if(el.style.display=="none"){
      el.style.display=null
    }else{
      el.style.display="none"
    }
  }}).bind($Rendex['Widget'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuGroupProfile/ContextMenuGroupProfile.html <script>
 (function(){ let that=$Rendex['ContextMenuGroupProfile'];












  documenter.on("click","#share-topluyo",function(){
    navigator.share({
      title: "Topluyo",
      text: "İnsanları bir araya topluyo!",
      url: "https://topluyo.com?ref="+$Base.get('user.id',0),
    })
  })

  documenter.on("click","#share-group",function(){
    navigator.share({
      title: $Base.get($GROUP+".name"),
      text: $Base.get($GROUP+".description"),
      url: "https://topluyo.com/"+$Base.get($GROUP+".nick")+"?ref="+$Base.get('user.id',0),
    })
  })
}).bind($Rendex['ContextMenuGroupProfile'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuGroupProfile/Form.Group.html <script>
 (function(){ let that=$Rendex['Form.Group'];
































  Components.GroupPartner = {}
  Components.GroupPartner.Apply = function(button){
    Button.loader(button, Route.api({api: '/!api/group/partner/apply', data: { group_id: Route.group_id }}).then(e => {
      documenter.alert.status(e)
      if(e.status == 'success'){
        $Base.set('groups.' + Route.group_id + '.partner_status', e.data)
      }
    }))
  }}).bind($Rendex['Form.Group'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/2FAInstall.html <script>
 (function(){ let that=$Rendex['2FAInstall'];






function TOTPUrl(secretCode, accountName, issuer) {
  const params = new URLSearchParams({
    secret: secretCode,
    issuer: issuer,
    algorithm: "SHA1",
    digits: "6",
    period: "30"
  });
  return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}?${params.toString()}`;
}

documenter.when("#install-2fa",function(){
  let code = this.getAttribute('code')
  let url = TOTPUrl(code,$Base.get('user.email'),"Engelsiz Meydan")
  let container = $("#install-2fa-image-container",this)

  QrCreator.render({
    text: url,
    radius: 0,
    ecLevel: 'H',
    //fill: "#F3B335",
    background: null,
    size: 256,
    minVersion: 1,
    maxVersion: 40,
    padding: 0
  }, container);
})
}).bind($Rendex['2FAInstall'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/ContextMenuUserProfile.html <script>
 (function(){ let that=$Rendex['ContextMenuUserProfile'];





}).bind($Rendex['ContextMenuUserProfile'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/Form.Profile.html <script>
 (function(){ let that=$Rendex['Form.Profile'];





































  let theme = document.createElement("style")
  theme.setAttribute('my_topluyo_theme','my_topluyo_theme')
  theme.textContent = localStorage.getItem("my_topluyo_theme") || ""
  document.head.append(theme)










let save_notification = documenter.debounce(function(){
  Route.api({api:"/!api/user/notification/set", data: TopluyoForm( $('[view="Form.Profile.Notification"]') )}).then(e=>{
    documenter.alert.status(e)
  })  
},2000)

documenter.on("input", '[view="Form.Profile.Notification"]',function(){
  save_notification()
})











}).bind($Rendex['Form.Profile'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/Form.Profile.js
let user_nick_name_debounce = documenter.debounce(function(){
  let el = $("label[name='nick'] input[name='nick']")
  let value = el.value;
  console.log(value)
  Route.api({api:"/!api/public/usernickavailable",data:{nick:value}}).then(response=>{
    el.parent.attr("status",response.status)
  })
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/Form.ProfileDevices.html <script>
 (function(){ let that=$Rendex['Form.ProfileDevices'];
}).bind($Rendex['Form.ProfileDevices'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/Form.Profile_BlockedUsers.html <script>
 (function(){ let that=$Rendex['Form.Profile_BlockedUsers'];
}).bind($Rendex['Form.Profile_BlockedUsers'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/KeyCodeMap.js
;(function(){
  const KEY_CODE_MAP = {
    // Control keys
    8: "Backspace",9: "Tab",13: "Enter",16: "Shift",17: "Control",18: "Alt",19: "Pause",20: "CapsLock",27: "Escape",32: " ",33: "PageUp",34: "PageDown",35: "End",36: "Home",37: "ArrowLeft",38: "ArrowUp",39: "ArrowRight",40: "ArrowDown",44: "PrintScreen",45: "Insert",46: "Delete",
    // Numbers
    48: "0",49: "1",50: "2",51: "3",52: "4",53: "5",54: "6",55: "7",56: "8",57: "9",
    // Letters
    65: "A",66: "B",67: "C",68: "D",69: "E",70: "F",71: "G",72: "H",73: "I",74: "J",75: "K",76: "L",77: "M",78: "N",79: "O",80: "P",81: "Q",82: "R",83: "S",84: "T",85: "U",86: "V",87: "W",88: "X",89: "Y",90: "Z",
    // Windows / Meta
    91: "Meta",92: "Meta",93: "ContextMenu",
    // Numpad
    96: "0",97: "1",98: "2",99: "3",100: "4",101: "5",102: "6",103: "7",104: "8",105: "9",106: "*",107: "+",109: "-",110: ".",111: "/",
    // Function keys
    112: "F1",113: "F2",114: "F3",115: "F4",116: "F5",117: "F6",118: "F7",119: "F8",120: "F9",121: "F10",122: "F11",123: "F12",
    // Lock keys
    144: "NumLock",145: "ScrollLock",
    // Symbols
    186: ";",187: "=",188: ",",189: "-",190: ".",191: "/",192: "`",219: "[",220: "\\",221: "]",222: "'"
  };

  window.KeyToString = function(keyCode){
    return KEY_CODE_MAP[keyCode] ?? String.fromCharCode(keyCode);
  }
})();


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/Login/Login.html <script>
 (function(){ let that=$Rendex['Login'];







}).bind($Rendex['Login'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/Login/Login_WithEmail.html <script>
 (function(){ let that=$Rendex['Login_WithEmail'];















  documenter.on("ready",function(){
    if(location.pathname=="/~pass" && location.hash  ){
      var pass = location.hash
      Route.api({api:"/!api/user/pass",data:{"code":pass.substring(1)}}).then(response=>{
        if(response.message=='login success'){
          Components.Modal.hide();
                    Route.api({api:'/!api/user/info',setify:'user'});
          history.pushState({}, 'Engelsiz Meydan');
          Route.connectDirect();
        }
      })
    }
  })
}).bind($Rendex['Login_WithEmail'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/Login/Login_WithQR.html <script>
 (function(){ let that=$Rendex['Login_WithQR'];





let base = this

function random_hex(digit) {
  let result = "";
  for (let i = 0; i < digit; i++) {
    result += Math.floor(Math.random() * 16).toString(16);
  }
  return result;
}

base.interval = null

documenter.when("[login-with-qr]",function(){
  base.private_key = random_hex(128)
  $Base.set("#login_qr/private_key",base.private_key)
  Route.api({api:"/!api/user/qr/get",data:{private_key:base.private_key},"setify":"#login_qr/public_key"})
  base.interval = setInterval( e=>{
    Route.api({api:"/!api/user/qr/get",data:{private_key:base.private_key},"setify":"#login_qr/public_key"})
  },5000)
})

documenter.then("[login-with-qr]",function(){
  clearInterval( base.interval )
})

function RefreshQR( code ){
  let container = $("[login-with-qr-container]")
  container.innerHTML = ""
  container.parent.classList.remove("loading")
  QrCreator.render({
    text: code,
    radius: 0,
    ecLevel: 'H',
    fill: "#000",
    background: null,
    size: 256,
    minVersion: 1,
    maxVersion: 40,
    padding: 0
  }, container);
}

$Base.on("#login_qr/public_key",function(){
  if(  $Base.get("#login_qr/public_key.public_key") ){
    RefreshQR(  $Base.get("#login_qr/public_key.public_key") )
  }else if( $Base.get("#login_qr/public_key.client_key") ){
    let response = $Base.get("#login_qr/public_key.client_key")
    Components.Question.hide();
    navigator.vibrate(100);
        Route.api({api:'/!api/user/info',setify:'user'});
    history.pushState({}, 'Topluyo');
    Route.connectDirect();
    clearInterval( base.interval )
    //documenter.alert.success(JSON.stringify( $Base.get("#login_qr/public_key") ))
  }

})
}).bind($Rendex['Login_WithQR'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Header/Login/Login_WithQR_Camera.html <script>
 (function(){ let that=$Rendex['Login_WithQR_Camera'];




let base = this

documenter.when("#login-camera-qr-video",function(el){
  base.scanner().start()
})

documenter.then("#login-camera-qr-video",function(){
  if( base._scanner ){
    base._scanner.stop()
  } 
})



base.scanner = function(){
  if( base._scanner ){
    base._scanner.stop()
  } 
  base._scanner = new QrScanner(
    $("#login-camera-qr-video"), 
    (result) => {
      if(base.readed!=result){
        base.readed = result
        Route.api({api:"/!api/user/qr/set",data:{public_key:result}}).then(res=>{
          if(res.message=="will login"){
            Components.Question.hide()
            navigator.vibrate(100);
          }else if(res.message=="login success"){
            Components.Question.hide();
            navigator.vibrate(100);
                        Route.api({api:'/!api/user/info',setify:'user'});
            Route.connectDirect();
          }else{
            //
          }
          //documenter.alert.success(JSON.stringify(res))
        })
      }
    },
    (error)=>{
      console.log(error)
    }
  );
  return base._scanner
} }).bind($Rendex['Login_WithQR_Camera'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Home/Friend.Item.html <script>
 (function(){ let that=$Rendex['Friend.Item'];
}).bind($Rendex['Friend.Item'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Home/UserRightMenu.html <script>
 (function(){ let that=$Rendex['UserRightMenu'];










}).bind($Rendex['UserRightMenu'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Admin/Admin.html <script>
 (function(){ let that=$Rendex['Admin'];






}).bind($Rendex['Admin'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Admin/Admin.js
(function () {
  "use strict";

  App.Admin = App.Admin || {};
  App.Admin.tab = "summary";
  App.Admin.page = 1;
  App.Admin.search = "";
  App.Admin.last = {};

  function body() {
    return document.querySelector("[admin-body]");
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  App.Admin.Open = function () {
    Components.Modal({ title: "Yönetim", text: $Rendex["Admin.Panel"](), button: false });
    App.Admin.Tab("summary");
  };

  App.Admin.Tab = function (tab) {
    App.Admin.tab = tab;
    App.Admin.page = 1;
    document.querySelectorAll("[admin-tabs] [role=tab]").forEach(function (element) {
      element.setAttribute("aria-selected", String((element.getAttribute("onclick") || "").includes("'" + tab + "'")));
    });
    App.Admin.Load();
  };

  App.Admin.Load = function (page) {
    const container = body();
    if (!container) return;
    if (page) App.Admin.page = page;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    let request;
    if (App.Admin.tab === "summary") {
      request = Route.api({ api: "/!api/admin/summary", data: {} });
    } else if (App.Admin.tab === "users") {
      request = Route.api({ api: "/!api/admin/users/list", data: { q: App.Admin.search, page: App.Admin.page, limit: 20 } });
    } else {
      request = Route.api({ api: "/!api/admin/roles/audit", data: { page: App.Admin.page, limit: 20 } });
    }

    request.then(function (response) {
      const target = body();
      if (!target) return;
      if (!response || response.status !== "success") {
        target.innerHTML = '<div role="alert" admin-error>Yüklenemedi: ' + esc((response && response.message) || "hata") + "</div>";
        return;
      }
      App.Admin.last = response.data || {};
      App.Admin.Render(response.data || {});
    }).catch(function () {
      const target = body();
      if (target) target.innerHTML = '<div role="alert" admin-error>Yüklenemedi.</div>';
    });
  };

  App.Admin.Render = function (data) {
    const container = body();
    if (!container) return;

    if (App.Admin.tab === "summary") {
      container.innerHTML = $Rendex["Admin.Summary"](data);
    } else if (App.Admin.tab === "users") {
      const items = data.items || [];
      container.innerHTML =
        '<div flex-x center gap wrap admin-search">' +
        '<label flex-y gap style="flex:1;min-width:12em">' +
        '<span style="font-size:.8em">Kullanıcı ara</span>' +
        '<input admin-search-input type="search" placeholder="ad, @nick veya id" aria-label="Kullanıcı ara" value="' + esc(App.Admin.search) + '">' +
        "</label>" +
        '<button type="button" class="em-btn em-btn--primary em-btn--sm" onclick="App.Admin.DoSearch()">Ara</button>' +
        "</div>" +
        (items.length ? items.map(function (item) { return $Rendex["Admin.User"](item); }).join("") : '<div admin-empty role="status">Kullanıcı bulunamadı.</div>');
      const input = container.querySelector("[admin-search-input]");
      if (input) input.addEventListener("keydown", function (event) { if (event.key === "Enter") App.Admin.DoSearch(); });
    } else {
      const items = data.items || [];
      container.innerHTML = items.length
        ? items.map(function (item) { return $Rendex["Admin.Audit"](item); }).join("")
        : '<div admin-empty role="status">Denetim kaydı yok.</div>';
    }

    App.Admin.UpdatePager(data);
  };

  App.Admin.UpdatePager = function (data) {
    const pageElement = document.querySelector("[admin-page]");
    const pager = document.querySelector("[admin-pager]");
    if (pager) pager.style.display = App.Admin.tab === "summary" ? "none" : null;
    if (!pageElement) return;
    const limit = data.limit || 20;
    const pages = Math.max(1, Math.ceil((data.total || 0) / limit));
    pageElement.textContent = "Sayfa " + (data.page || 1) + " / " + pages + " · " + (data.total || 0) + " kayıt";
    const prev = document.querySelector("[admin-prev]");
    if (prev) prev.disabled = (data.page || 1) <= 1;
    const next = document.querySelector("[admin-next]");
    if (next) next.disabled = !data.has_more;
  };

  App.Admin.DoSearch = function () {
    const input = document.querySelector("[admin-search-input]");
    App.Admin.search = input ? input.value.trim() : "";
    App.Admin.Load(1);
  };

  App.Admin.Prev = function () { if (App.Admin.page > 1) App.Admin.Load(App.Admin.page - 1); };
  App.Admin.Next = function () { if (App.Admin.last && App.Admin.last.has_more) App.Admin.Load(App.Admin.page + 1); };

  App.Admin.Turbo = function (userId) {
    const text =
      '<div flex-y gap>' +
      '<div>#' + esc(userId) + ' kullanıcısına <b>Turbo</b> yüklenecek.</div>' +
      '<label flex-y gap><span style="font-size:.8em">Miktar (TURBO)</span>' +
      '<input admin-turbo-quantity type="number" min="0.01" max="9999.99" step="0.01" inputmode="decimal" placeholder="örn. 100" aria-label="Turbo miktarı"></label>' +
      '<label flex-y gap><span style="font-size:.8em">Gerekçe (opsiyonel)</span><textarea admin-reason maxlength="255" style="min-height:4em"></textarea></label>' +
      "</div>";

    Components.Question({ title: "Turbo yükleme", text: text, button: "Yükle" }, function () {
      const quantityBox = document.querySelector("[admin-turbo-quantity]");
      const reasonBox = document.querySelector("[admin-reason]");
      const quantity = quantityBox ? parseFloat(String(quantityBox.value).replace(",", ".")) : NaN;
      if (!isFinite(quantity) || quantity < 0.01) {
        documenter.alert.error("Geçerli bir turbo miktarı girin.");
        return;
      }
      const reason = reasonBox ? reasonBox.value : "";
      Button.loader(this, Route.api({
        api: "/!api/admin/turbo/load",
        data: { user_id: userId, quantity: quantity, reason: reason }
      }).then(function (response) {
        documenter.alert.status(response);
        if (response && response.status === "success") {
          Components.Question.hide();
          App.Admin.Load();
        }
      }));
    });
  };

  App.Admin.Role = function (userId, role, assign) {
    const roleNames = { moderator: "Moderatör", admin: "Admin" };
    const text =
      '<div flex-y gap>' +
      '<div>#' + esc(userId) + ' kullanıcısı için <b>' + esc(roleNames[role] || role) + "</b> rolü " + (assign ? "verilecek" : "kaldırılacak") + ".</div>" +
      '<label flex-y gap><span style="font-size:.8em">Gerekçe (opsiyonel)</span><textarea admin-reason maxlength="255" style="min-height:4em"></textarea></label>' +
      "</div>";

    Components.Question({ title: "Rol değişikliği", text: text, button: "Onayla" }, function () {
      const reasonBox = document.querySelector("[admin-reason]");
      const reason = reasonBox ? reasonBox.value : "";
      Button.loader(this, Route.api({
        api: assign ? "/!api/admin/roles/assign" : "/!api/admin/roles/revoke",
        data: { user_id: userId, role: role, reason: reason }
      }).then(function (response) {
        documenter.alert.status(response);
        if (response && response.status === "success") {
          Components.Question.hide();
          App.Admin.Load();
        }
      }));
    });
  };
})();


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/BotHelper.html <script>
 (function(){ let that=$Rendex['BotHelper'];

  Components.Post = Components.Post || {}



  Components.Post.getCommands = function(){
    let bots = Object.values( $Group.$member ).filter(e=>e.nick).filter(e=>e.nick.startsWith("bot") || e.nick.endsWith("bot"))
    let commands = []
    bots.map(e=>{
      let lines = e.about_me.split("\n")
      for(let line of lines){
        if(line.startsWith("!")){
          let command  = line.split("-")[0]
          let description = line.substr(command.length + 1)
          let image  = e.image
          commands.push({
            image,command,description,
            nick:e.nick
          })
        }
      }
    })
    return commands
  }



}).bind($Rendex['BotHelper'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Channel.js
App.Channel = {}

App.Channel.Hash = function (text) {
  const MOD = 2 ** 24; // 4096
  let h = 2166136261; // FNV offset basis
  for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619); // FNV prime
  }
  // unsigned 32-bit'e çevir ve 0–4095 aralığına indir
  return (h >>> 0) % MOD;
}


App.Channel.Show = function(show){

  $Base.set('#post-reply',null)
  $("#channel-code-input").value = show.channel.id

  if(show.channel.type==-20 || show.channel.type==10 || show.channel.type==20){
    //Route.signalWS.send("<signal/leave")
    //1d791c42d8af96d5b5428453a186c2cf.kodluyo.com
    $(".content").innerHTML = `<iframe page="app" app="app" channel-id="${show.channel.id}" src="${ documenter.fixurl(show.link) }" 
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads"
      allow="autoplay; camera ${ AllowURL(MEET_END_POINT) } https://topluyo.com https://alfa.topluyo.com https://app.topluyo.com; microphone ${ AllowURL(MEET_END_POINT) } https://topluyo.com https://alfa.topluyo.com https://app.topluyo.com; display-capture ${ AllowURL(MEET_END_POINT) } https://topluyo.com https://alfa.topluyo.com https://app.topluyo.com;"
    ></iframe>`
    App.Channel.Iframe = $("[channel-id='"+show.channel.id+"']")
    Route.direct.send(Route.group_id+","+show.channel.id)
    Route.onlineWS.send(Route.group_id+","+show.channel.id)
  }

  if(show.channel.type==0 || show.channel.type==1){
    Route.direct.send(Route.group_id+","+show.channel.id)
    Route.onlineWS.send(Route.group_id+","+show.channel.id)
    $(".content").innerHTML = $Rendex["Posts"](show)
    if(show.channel.type==1){
      $(".posts").scrollTop = $(".posts").scrollHeight + 100;
      $Rendex["Posts"].SameUserFix()
    }
  }

  if(show.channel.type==2){
    show.link =  MEET_END_POINT 
    

    if($("iframe[page='meet']") && $("iframe[page='meet']").getAttribute("channel-id")!=$Base.get("#last-voice-channel.channel.id","NONE") ){
      Cable.channels[$("iframe[page='meet']").getAttribute('channel-id')].close()
    }
    $(".content").innerHTML=""
    let iframe = $("iframe[channel-id='"+show.channel.id+"']")
    if(iframe==null){
      iframe = documenter.render(`<iframe page="meet" app="meet" channel-id="${show.channel.id}" src="${show.link}" 
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        allow="autoplay; camera ${ AllowURL(MEET_END_POINT) } https://topluyo.com https://alfa.topluyo.com https://app.topluyo.com; microphone ${ AllowURL(MEET_END_POINT) } https://topluyo.com https://alfa.topluyo.com https://app.topluyo.com; display-capture ${ AllowURL(MEET_END_POINT) } https://topluyo.com https://alfa.topluyo.com https://app.topluyo.com;"
      ></iframe>`)
    }
    AttachElement.AddApp(iframe)
    document.body.classList.remove("mobile-attach")
    AttachElement(iframe,$(".content"))
    App.Channel.Iframe = $("[channel-id='"+show.channel.id+"']")
    Route.direct.send(Route.group_id+","+show.channel.id)
    Route.onlineWS.send(Route.group_id+","+show.channel.id)
    $Base.set("#last-voice-channel",show)
  }
  

}




function AllowURL(urlString) {
  if (typeof urlString !== "string" || !urlString.trim()) {
    return "";
  }

  try {
    const parsed = new URL(urlString.trim());

    // Yalnızca http ve https origin'lerine izin ver
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }

    return parsed.origin;
  } catch {
    return "";
  }
}

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/ChannelHelper.html <script>
 (function(){ let that=$Rendex['ChannelHelper'];

  Components.Post = Components.Post || {}
  Components.Post.getChannels = function(){
    return Object.values($Group.$channel)
  }
}).bind($Rendex['ChannelHelper'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/MentionHelper.html <script>
 (function(){ let that=$Rendex['MentionHelper'];





Components.Post = Components.Post || {}

Object.defineProperty(Components.Post,"searchHintElement",{
  get:()=>{ return $("[post-mention-helper]") }
})

//Components.Post.searchHintElement = $("[post-mention-helper]")

Components.Post.searchingText = "";
Components.Post.searchDebounce = documenter.debounce(function(){
  let search = Components.Post.searchingText
  if(search.trim()==""){
    Components.Post.searchHintElement.innerHTML = ""
  }else{
    Route.api({api:"/!api/public/search",data:{ text : search}}).then(e=>{   
      let html = ""
      // @millet: Discord'daki @everyone gibi tum sunucu uyelerine bildirim
      if("millet".startsWith(search.trim().toLowerCase())){
        html += '<div padding in-content flex-x center gap hover>'
          + '<svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-users-round"/></svg>'
          + '<div flex-y><b post-helper-replace>@millet</b><div muted>'+Lang("mention everyone helper")+'</div></div>'
          + '</div>'
      }
      if(e.status=="success"){
        html += $Rendex['Post.MentionHelper'](e.data)
      }else if(!html){
        html = "<div padding>"+Lang("user not found")+"</div>"
      }
      Components.Post.searchHintElement.innerHTML = html
    })
  }
},1000)


Components.Post.onEnter = function(event){

  if(Components.Post.searchHintElement.style.display=="none"){
    if(event.ctrlKey==false && event.shiftKey==false && event.keyCode==13){
      $('[button-channel-id]',event.target.parent).click()
      event.preventDefault()
      return 
    }
  }

  if(Components.Post.searchHintElement.style.display=="none") return

  if(event.keyCode==40){
    let el = $("[post-mention-helper] [focus]")
    if(el.next){
      el.removeAttribute("focus")
      el.next.setAttribute("focus","focus")
      el.next.scrollIntoViewIfNeeded(el.parent)
    }
    event.preventDefault()
  }

  if(event.keyCode==38){
    let el = $("[post-mention-helper] [focus]")
    if(el.prev){
      el.removeAttribute("focus")
      el.prev.setAttribute("focus","focus")
      el.prev.scrollIntoViewIfNeeded(el.parent)
    }
    event.preventDefault()
  }


  if(event.keyCode==13){
    if(Components.Post.searchHintElement.style.display!="none"){
      let el = $("[post-mention-helper] [focus] [post-helper-replace]")
      if(el){
        event.preventDefault()
        event.stopPropagation()
        Components.Post.MentionFix(el.innerText.trim(), $("[text-area-channel-id]"))
        Components.Post.searchHintElement.style.display="none"
        return false;
      }
    }
  }
}



documenter.on("input","[text-area-channel-id]",function(event){

  this.onkeydown = Components.Post.onEnter

  const textarea = this
  const cursorPos = textarea.selectionStart;
  textarea.lastSelectionStart = textarea.selectionStart
  Components.Post.currentCursorPosition = cursorPos
  const text = textarea.value.substring(0, cursorPos);
  //const match = text.match(/@([\w]*)$/); // Detects "@word"
  const match = text.match(/@([\p{L}\p{N}_]*)$/u);


  if(textarea.value.startsWith("!") && textarea.word.startsWith("!") ){ // !bot 
    Components.Post.searchHintElement.style.display=null 
    Components.Post.searchingText = textarea.value.split(" ")[0]
    Components.Post.searchHintElement.innerHTML = $Rendex['Post.BotHelper'](Components.Post.getCommands().filter(e=>e.command.startsWith(textarea.value.split(" ")[0])))
  }else if(textarea.word.startsWith("#") ){ // !channel
    Components.Post.searchHintElement.style.display=null 
    Components.Post.searchingText = textarea.word.trim().substring(1)
    Components.Post.searchHintElement.innerHTML = $Rendex['Post.ChannelHelper'](Components.Post.getChannels().filter(e=>{
      return e.nick.startsWith(Components.Post.searchingText)
    }))
  }else if (match) {
    const mention = match[1]; // "x" from "@x"
    Components.Post.searchingText = mention
    Components.Post.searchDebounce()
    console.log("mention:",mention)
    Components.Post.searchHintElement.style.display=null
    //showMentionHelper(mention);
  } else {
    Components.Post.searchHintElement.style.display="none"
    //hideMentionHelper();
  }
})


documenter.on("pointerdown","[post-mention-helper] > div",function(event){
  event.preventDefault()
  Components.Post.MentionFix($("[post-helper-replace]",this).innerText.trim(),  $("[text-area-channel-id]"))
  Components.Post.searchHintElement.style.display="none"
})


Components.Post.MentionFix = function(mention, textarea) {
  const cursorPos = textarea.selectionStart;
  const text = textarea.value;
  let start = cursorPos;
  while (start > 0 && !/\s/.test(text[start - 1])) { start--; }
  let end = cursorPos;
  while (end < text.length && !/\s/.test(text[end])) {  end++; }
  const currentWord = text.substring(start, end);

  if(mention.startsWith(mention)){
    const before = text.substring(0, start);
    const after = text.substring(end);
    const newText = before + mention + " " + after;
    textarea.value = newText;
    textarea.focus();
    const newCursorPos = start + mention.length + 1;
    textarea.setSelectionRange(newCursorPos, newCursorPos);

  }

}



Object.defineProperty(HTMLTextAreaElement.prototype,"word",{
  get:function(){
    let textarea = this
    const cursorPos = textarea.selectionStart;
    const text = textarea.value;
    let start = cursorPos;
    while (start > 0 && !/\s/.test(text[start - 1])) { start--; }
    let end = cursorPos;
    while (end < text.length && !/\s/.test(text[end])) {  end++; }
    const currentWord = text.substring(start, end);
    return currentWord
  }
})

}).bind($Rendex['MentionHelper'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html <script>
 (function(){ let that=$Rendex['Posts'];










  $Rendex["Posts"].SameUserFix = function(){
    let lastNick = "";
    $$(".posts").map(posts=>{
      $$(".post",posts).sort((a,b)=>parseInt(a.getAttribute('post-id'))>parseInt(b.getAttribute('post-id'))?1:-1).map(e=>{
        e.attr("same-user",lastNick==e.attr("user-nick") ? 'true' : 'false' )
        lastNick = e.attr("user-nick")
      })
    })
  }
  $Rendex["Posts"].sameUserFix = documenter.debounce($Rendex["Posts"].SameUserFix) 
  $Rendex["Posts"].scrollBottom = documenter.debounce(function(){
    $(".posts").scrollTop = $(".posts").scrollHeight;
  })

  setInterval(function(){
    $$(".posts").map(posts=>{
      if(!$(".post",posts)) return
      if(posts.scrollTop<10){
        let before = Math.min(99999999999, ...$$(".post",posts).map(e=>parseInt(e.getAttribute("post-id"))) )

        if(posts.hasAttribute("process")) return 
        posts.setAttribute("process","pending")
        Route.api({api:"/!api/post/list",data:{
          "group_nick": Route.parameters().group,
          "channel_nick":Route.parameters().action,
          before:before
        }}).then(e=>{
          let scrollHeight = posts.scrollHeight
          for(let p of (e.data||[])){
            $Base.set("$post."+posts.getAttribute("channel-id")+"."+p.id, p )
          }
          $Rendex["Posts"].SameUserFix();
          posts.style.scrollBehavior= "unset";
          posts.scrollTop += posts.scrollHeight - scrollHeight;
          (e.data||[]).length!=0 ? posts.removeAttribute("process") : posts.setAttribute("process","finish")
        })
      }
    })
  },250)

  $Rendex["Posts"].send = function(channel_id,textarea,imageInput,button){
    textarea = $("#post-send-text-area")
    imageInput = $("#post-send-image-input")
    let text = textarea.value
    if(text.trim().length==0 && imageInput.value.trim()=="") return
    if(imageInput.value.trim()!=""){
      text = imageInput.value.trim() + "\n" + text
      imageInput.value=""
      imageInput.prev.src=Components.Image_empty
    }
    let reply_to = $Base.get('#post-reply.id',0)
    Button.loader(button,Route.api({api:"/!api/post/add",data:{channel_id,text,reply_to}}).then(e=>{
      if(e.status=="success") $Base.set('#post-reply',null)
    }))
    textarea.value = ""
  }
  App.PostMenu = App.PostMenu || {}
  App.PostMenu.Open = function(button, path){
    if(!path) return
    Components.Book.show(button, ContextMenu.PostEdit)
    $Base.set('#post', path)
    let post = $Base.get(path) || {}
    let power = ($Base.get('#show.power') & 4)
    let isMine = ($Base.get('user.id') == post.user_id)
    $Base.set('#post_can_edit', power || isMine)
    $Base.set('#post_can_delete', power || isMine)
    $Base.set('#post_is_other', !isMine)
  }

  App.PostMenu.Current = function(){
    let path = $Base.get('#post')
    return path ? ($Base.get(path) || {}) : {}
  }
  App.PostMenu.Link = function(id){
    return location.origin + location.pathname + '#post-' + id
  }
  App.PostMenu.CopyLink = function(){
    Copier(App.PostMenu.Link(App.PostMenu.Current().id))
    documenter.alert(Lang('copied'))
    Components.Book.hide()
  }
  App.PostMenu.Share = function(){
    let url = App.PostMenu.Link(App.PostMenu.Current().id)
    if(navigator.share){
      navigator.share({url}).catch(e=>{})
    }else{
      Copier(url)
      documenter.alert(Lang('copied'))
    }
    Components.Book.hide()
  }
  App.PostMenu.Report = function(){
    let id = App.PostMenu.Current().id
    Components.Modal({
      title: Lang('report message'),
      text: '<div flex-y gap style="min-width:18em;">'
        + '<div muted>' + Lang('report reason') + '</div>'
        + '<label flex-x gap center><input type="radio" name="report_reason_pick" value="Taciz veya zorbalama"> <span>Taciz veya zorbalama</span></label>'
        + '<label flex-x gap center><input type="radio" name="report_reason_pick" value="Nefret söylemi"> <span>Nefret söylemi</span></label>'
        + '<label flex-x gap center><input type="radio" name="report_reason_pick" value="Spam"> <span>Spam</span></label>'
        + '<label flex-x gap center><input type="radio" name="report_reason_pick" value="Uygunsuz içerik"> <span>Uygunsuz içerik</span></label>'
        + '<label flex-x gap center><input type="radio" name="report_reason_pick" value="Diğer"> <span>Diğer</span></label>'
        + '<textarea report-reason style="min-height:5em;" placeholder="Ek açıklama (isteğe bağlı)"></textarea>'
        + '<div flex-x><space></space><button down onclick="App.PostMenu.ReportSend(' + id + ', this)">' + Lang('send report') + '</button></div>'
        + '</div>',
      button: false
    })
  }
  App.PostMenu.ReportSend = function(id, button){
    let pick = document.querySelector('[name="report_reason_pick"]:checked')
    let extra = $('[report-reason]') ? $('[report-reason]').value.trim() : ''
    let reason = (pick ? pick.value : '') + (extra ? (pick ? ' - ' : '') + extra : '')
    if(!reason){ documenter.alert.error('Lütfen bir neden seçin veya açıklama yazın.'); return; }
    Button.loader(button, Route.api({api:'/!api/abuse/post', data:{post_id:id, reason_text:reason}}).then(e=>{
      documenter.alert.status(e)
      if(e && (e.status=='success' || e.status=='ok')) Components.Modal.hide()
    }))
  }

  App.PostReply = App.PostReply || {}
  App.PostReply.Set = function(post){
    if(!post) return
    $Base.set('#post-reply', post)
    let ta = $('#post-send-text-area')
    if(ta) ta.focus()
  }
  App.PostReply.Scroll = function(id){
    let scope = $('.posts') || document
    let el = $('[post-id="'+id+'"]', scope)
    if(el) el.scrollIntoView({behavior:'smooth', block:'center'})
  }

  App.PostReaction = App.PostReaction || {}
  App.PostReaction.Toggle = function(post_id, emoji){
    let channel_id = $('.posts') ? $('.posts').getAttribute('channel-id') : null
    Route.api({api:'/!api/post/reaction/set', data:{post_id: post_id, emoji: emoji}}).then(e=>{
      if(e.status=='error'){ documenter.alert.status(e); return }
      if(channel_id) $Base.set('$post.'+channel_id+'.'+post_id+'.reactions', e.data || {})
    })
  }
  App.PostReaction.ToggleFromContext = function(emoji){
    let post = App.PostMenu.Current()
    if(!post || !post.id) return
    App.PostReaction.Toggle(post.id, emoji)
  }

  documenter.when(".post",function(){
    $Rendex["Posts"].sameUserFix()
  })

  documenter.on("ready", function(){
    let match = location.hash.match(/^#post-(\d+)$/)
    if(!match) return
    let tries = 0
    let timer = setInterval(function(){
      let el = $('[post-id="'+match[1]+'"]')
      tries++
      if(el){
        clearInterval(timer)
        el.scrollIntoView({block:'center'})
        el.setAttribute('post-target','')
      }else if(tries>20){
        clearInterval(timer)
      }
    },500)
  })
  App.PostHash = App.PostHash || {}
  App.PostHash.Apply = function(){
    const m = (location.hash||'').match(/^#post-(\d+)$/)
    if(!m) return
    const id = m[1]
    let tries = 0
    const t = setInterval(()=>{
      tries++
      const el = document.querySelector('[post-id="'+id+'"]')
      if(el){
        clearInterval(t)
        el.scrollIntoView({block:'center'})
        el.classList.add('post-highlight')
        setTimeout(()=>el.classList.remove('post-highlight'), 1800)
      } else if(tries>20){ clearInterval(t) }
    }, 250)
  }
  setTimeout(()=>App.PostHash.Apply(), 100)





  $Rendex["Posts"].DecodeHTML = function(code){
    let textarea = document.createElement("textarea")
    textarea.innerHTML = code
    return textarea.value
  };



  let post_edit_box = documenter.render( $Rendex['Post_Edit_Button']() );
  $Rendex['Posts'].EditButton = post_edit_box
  post_edit_box.remove()
  post_edit_box.style.display = null
  let hover_id = 0;
  let hover_target = null;
  let post_id = 0;
  let post_target= null;
  documenter.on("pointerdown,pointermove",".posts",function(e){
    let hide = true
    let target 
    for( let el of e.composedPath()){
      if(el.tagName == "HTML") break;
      if(el.matches("[post-text]")){
        hide=false;
        target = el
        break;
      }
    }


    if(hide && post_edit_box.parentElement) post_edit_box.remove()
    if(target && post_edit_box.parentElement==null || (target && hover_target!=target)) {
      target.appendChild(post_edit_box)
      hover_target = target
      hover_id     = hover_target.getAttribute("post-text")
      post_edit_box.setAttribute("target-post",'$post.'+(this.getAttribute("channel-id"))+"."+hover_id)
    }
  })


  Element.prototype.inScrollPosition = function(parent){
    let bottom = parent.offsetHeight - (this.offsetTop - parent.scrollTop + this.offsetHeight)
    let top    = this.offsetTop - parent.scrollTop
    return {top,bottom}
  }

  function findLowestVisibleElement() {
    const container = document.querySelector(".posts");
    if (!container) return null;
    const elements = $$("video, .marktop-youtube",container);
    let minBottom = 1000000
    let lowest = null
    elements.forEach(el => {
      let pos = el.closest(".post").inScrollPosition(container)
      console.log(el,pos)
      if (pos.bottom>0 && pos.top>0) {
        if ( pos.bottom < minBottom ) {
          minBottom = pos.bottom;
          lowest = el;
        }
      }
    });
    return lowest; // Eğer görünür element yoksa null döner
  }

  $Rendex['AutoPlayScroll'] = function(){
   if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const s = document.createElement('script');
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    }
    window.autoPlayVideo = findLowestVisibleElement()

    if(autoPlayVideo){
      if(autoPlayVideo.matches("video")){
        autoPlayVideo.play(0)
      }
      if(autoPlayVideo.matches("iframe.marktop-youtube")){
        if(!autoPlayVideo.youtube){
          autoPlayVideo.id = "youtube-"+(Math.random()*900000+100000)
          autoPlayVideo.youtube = new YT.Player(autoPlayVideo.id, {
            events: {
              'onReady': function () {
                autoPlayVideo.youtube.playVideo();
              }
            }
          }); 
        }
        autoPlayVideo.youtube.playVideo();
      }
    }
    $$(".posts video").map(e=>{if(e!=autoPlayVideo){e.pause() } })
    $$(".posts iframe.marktop-youtube").map(e=>{if(e!=autoPlayVideo && e.youtube){e.youtube.pauseVideo();} })

  }

  //@ Otomatik Aşağı İnme
  documenter.when(".posts .post",function(el){
    let inBottom = $(".posts")._ScrollBottom < 100 
    if(inBottom){
      $(".posts")._ScrollBottomLock = true
      $(".posts").scrollTo({
        top: $(".posts").scrollHeight,
        behavior: "smooth"
      });
    }
    //! Burada Arama Yapılcak


    if(localStorage.getItem("autoplay")===true){




      /*
      $$(".posts video,.posts .marktop-youtube").map(e=>{
        if(e.tagName.toLowerCase()=="video"){
          e.stop()
        }
        if(e.tagName.toLowerCase()=="iframe"){
          (new YT.Player(e)).stop()
        }
      })

      let list = $$("video,.marktop-youtube",el)
      if(list.length>0){
        let last = list.pop()
        if(last.tagName.toLowerCase()=="video"){
          last.play()
        }
        if(last.tagName.toLowerCase()=="iframe"){

        }
      }
      */
    }

  })






























}).bind($Rendex['Posts'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/CommunityAdmin/CommunityAdmin.html <script>
 (function(){ let that=$Rendex['CommunityAdmin'];






}).bind($Rendex['CommunityAdmin'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/CommunityAdmin/CommunityAdmin.js
(function () {
  "use strict";

  App.CommunityAdmin = App.CommunityAdmin || {};
  App.CommunityAdmin.membersPage = 1;
  App.CommunityAdmin.membersSearch = "";
  App.CommunityAdmin.membersHasMore = false;
  App.CommunityAdmin.myRole = "";

  const roleNames = { owner: "Sahip", admin: "Yönetici", moderator: "Moderatör", member: "Üye" };
  const rank = { owner: 4, admin: 3, moderator: 2, member: 1 };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function groupId() {
    return Route.group_id;
  }

  function box(selector) {
    return document.querySelector(selector);
  }

  function fail(container, response) {
    container.innerHTML = '<div role="alert" community-error>Yüklenemedi: ' +
      esc((response && response.message) || "hata") + "</div>";
  }

  App.CommunityAdmin.LoadSection = function (section) {
    if (section === "members") App.CommunityAdmin.LoadMembers(App.CommunityAdmin.membersPage || 1);
    else if (section === "roles") App.CommunityAdmin.LoadRoles();
    else if (section === "channels") App.CommunityAdmin.LoadChannels();
    else if (section === "moderation") App.CommunityAdmin.LoadModeration();
    else if (section === "audit") App.CommunityAdmin.LoadAudit();
  };

  // ── Üyeler ──────────────────────────────────────────────────────

  App.CommunityAdmin.LoadMembers = function (page) {
    const container = box("[community-members-body]");
    if (!container) return;
    App.CommunityAdmin.membersPage = page || 1;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({
      api: "/!api/community/members/list",
      data: { group_id: groupId(), q: App.CommunityAdmin.membersSearch, page: App.CommunityAdmin.membersPage, limit: 20 }
    }).then(function (response) {
      const target = box("[community-members-body]");
      if (!target) return;
      if (!response || response.status !== "success") { fail(target, response); return; }

      const data = response.data || {};
      App.CommunityAdmin.myRole = data.my_role || "";
      App.CommunityAdmin.membersHasMore = !!data.has_more;
      const items = data.items || [];
      target.innerHTML = items.length
        ? items.map(function (item) { return $Rendex["CommunityAdmin.MemberRow"](item); }).join("")
        : '<div community-empty role="status">Üye bulunamadı.</div>';

      App.CommunityAdmin.AdjustMemberRows(target);
      App.CommunityAdmin.UpdateMembersPager(data);
    }).catch(function () {
      const target = box("[community-members-body]");
      if (target) target.innerHTML = '<div role="alert" community-error>Yüklenemedi.</div>';
    });
  };

  App.CommunityAdmin.UpdateMembersPager = function (data) {
    const pageElement = box("[community-members-page]");
    if (pageElement) {
      const limit = data.limit || 20;
      const pages = Math.max(1, Math.ceil((data.total || 0) / limit));
      pageElement.textContent = "Sayfa " + (data.page || 1) + " / " + pages + " · " + (data.total || 0) + " üye";
    }
    const prev = box("[community-members-prev]");
    if (prev) prev.disabled = (data.page || 1) <= 1;
    const next = box("[community-members-next]");
    if (next) next.disabled = !data.has_more;
  };

  App.CommunityAdmin.DoSearch = function () {
    const input = box("[community-search-input]");
    App.CommunityAdmin.membersSearch = input ? input.value.trim() : "";
    App.CommunityAdmin.LoadMembers(1);
  };

  App.CommunityAdmin.MembersPage = function (delta) {
    const next = App.CommunityAdmin.membersPage + delta;
    if (next < 1) return;
    if (delta > 0 && !App.CommunityAdmin.membersHasMore) return;
    App.CommunityAdmin.LoadMembers(next);
  };

  // Satir dugmeleri sunucudaki hiyerarsiyi birebir yansitir; son karar
  // her zaman API'dedir (buton gizleme yetki yerine gecmez).
  App.CommunityAdmin.AdjustMemberRows = function (container) {
    const myRole = App.CommunityAdmin.myRole || "";
    const myRank = rank[myRole] || 0;

    container.querySelectorAll("[community-member]").forEach(function (row) {
      const targetRole = row.getAttribute("data-role") || "member";
      const targetRank = rank[targetRole] || 0;
      const blocked = row.getAttribute("data-block") === "1";

      const badge = row.querySelector("[community-role-badge]");
      if (badge) badge.textContent = roleNames[targetRole] || targetRole;
      const note = row.querySelector("[community-restricted-note]");
      if (note) note.style.display = blocked ? "" : "none";

      const show = function (act, visible) {
        const button = row.querySelector('[community-act="' + act + '"]');
        if (button) button.style.display = visible ? "" : "none";
      };

      show("assign-admin", myRole === "owner" && targetRole !== "owner" && targetRole !== "admin");
      show("assign-moderator", (myRole === "owner" || myRole === "admin") && targetRole !== "owner" && targetRole !== "moderator" && targetRole !== "admin");
      show("revoke", (myRole === "owner" && (targetRole === "admin" || targetRole === "moderator")) ||
        (myRole === "admin" && targetRole === "moderator"));
      show("transfer", myRole === "owner" && targetRole !== "owner");

      const restrictButton = row.querySelector('[community-act="restrict"]');
      if (restrictButton) {
        const visible = myRank >= 2 && targetRank < myRank && targetRole !== "owner";
        restrictButton.style.display = visible ? "" : "none";
        restrictButton.textContent = blocked ? "Kısıtlamayı kaldır" : "Kısıtla";
        restrictButton.setAttribute("data-restrict", blocked ? "0" : "1");
      }
    });
  };

  function confirmWithReason(title, text, actionLabel, callback) {
    const body =
      '<div flex-y gap>' +
      '<div>' + text + "</div>" +
      '<label flex-y gap><span style="font-size:.8em">Gerekçe (opsiyonel)</span><textarea community-reason maxlength="255" style="min-height:4em"></textarea></label>' +
      "</div>";
    Components.Question({ title: title, text: body, button: actionLabel }, function () {
      const reasonBox = document.querySelector("[community-reason]");
      callback.call(this, reasonBox ? reasonBox.value : "");
    });
  }

  App.CommunityAdmin.Role = function (userId, role, assign) {
    const label = role === "member" ? "rol kaldırma" : ((roleNames[role] || role) + " rolü " + (assign ? "atama" : "kaldırma"));
    confirmWithReason("Topluluk rolü", "#" + esc(userId) + " kullanıcısı için <b>" + esc(label) + "</b> uygulanacak.", "Onayla", function (reason) {
      Button.loader(this, Route.api({
        api: assign ? "/!api/community/roles/assign" : "/!api/community/roles/revoke",
        data: { group_id: groupId(), user_id: userId, role: role === "member" ? "moderator" : role, reason: reason }
      }).then(function (response) {
        documenter.alert.status(response);
        if (response && response.status === "success") {
          Components.Question.hide();
          App.CommunityAdmin.LoadMembers(App.CommunityAdmin.membersPage);
          App.CommunityAdmin.LoadRoles();
        }
      }));
    });
  };

  App.CommunityAdmin.Transfer = function (userId) {
    const text = "#" + esc(userId) + " kullanıcısı topluluk sahibi olacak. <b>Bu işlemle birlikte sen normal üye olacaksın.</b> Emin misin?";
    confirmWithReason("Sahiplik devri", text, "Devret", function (reason) {
      Button.loader(this, Route.api({
        api: "/!api/community/ownership/transfer",
        data: { group_id: groupId(), user_id: userId, reason: reason }
      }).then(function (response) {
        documenter.alert.status(response);
        if (response && response.status === "success") {
          Components.Question.hide();
          App.CommunityAdmin.LoadMembers(App.CommunityAdmin.membersPage);
          App.CommunityAdmin.LoadRoles();
        }
      }));
    });
  };

  App.CommunityAdmin.RestrictToggle = function (button) {
    const row = button.closest("[community-member]");
    if (!row) return;
    const userId = parseInt(row.getAttribute("data-user-id"), 10);
    const restrict = button.getAttribute("data-restrict") === "1";
    const text = restrict
      ? "#" + esc(userId) + " kullanıcısının topluluk erişimi geçici olarak kısıtlanacak."
      : "#" + esc(userId) + " kullanıcısının kısıtlaması kaldırılacak.";
    confirmWithReason(restrict ? "Erişimi kısıtla" : "Kısıtlamayı kaldır", text, "Onayla", function (reason) {
      Button.loader(this, Route.api({
        api: "/!api/community/members/restrict",
        data: { group_id: groupId(), user_id: userId, restrict: restrict ? 1 : 0, reason: reason }
      }).then(function (response) {
        documenter.alert.status(response);
        if (response && response.status === "success") {
          Components.Question.hide();
          App.CommunityAdmin.LoadMembers(App.CommunityAdmin.membersPage);
        }
      }));
    });
  };

  // ── Roller özeti ────────────────────────────────────────────────

  App.CommunityAdmin.LoadRoles = function () {
    const container = box("[community-roles-body]");
    if (!container) return;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({ api: "/!api/community/roles/list", data: { group_id: groupId() } })
      .then(function (response) {
        const target = box("[community-roles-body]");
        if (!target) return;
        if (!response || response.status !== "success") { fail(target, response); return; }

        const data = response.data || {};
        App.CommunityAdmin.myRole = data.my_role || App.CommunityAdmin.myRole;
        const one = function (u) {
          return '<div flex-x center gap wrap>' +
            '<img community-member-avatar src="' + esc((window.Components && Components.DefaultAvatar) ? Components.DefaultAvatar(u.user_id, u.image) : "") + '" onerror="this.src=\'/_logo.svg\'" alt=""/>' +
            "<span><b>" + esc(u.name) + "</b> <span muted>@" + esc(u.nick) + " · #" + esc(u.user_id) + "</span></span></div>";
        };
        const group = function (title, users) {
          return '<div flex-y gap><h3 style="margin:0;font-size:1em">' + title + "</h3>" +
            (users && users.length ? users.map(one).join("") : '<span muted>Yok</span>') + "</div>";
        };
        target.innerHTML = '<div flex-y gap>' +
          group("Sahip", data.owner ? [data.owner] : []) +
          group("Yöneticiler", data.admins || []) +
          group("Moderatörler", data.moderators || []) +
          '<span muted>Normal üyeler sabit rol kaydı taşımaz. Sahip yalnızca sahiplik devriyle değişir.</span>' +
          "</div>";
      })
      .catch(function () {
        const target = box("[community-roles-body]");
        if (target) target.innerHTML = '<div role="alert" community-error>Yüklenemedi.</div>';
      });
  };

  // ── Kanallar ────────────────────────────────────────────────────

  App.CommunityAdmin.LoadChannels = function () {
    const container = box("[community-channels-body]");
    if (!container) return;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({ api: "/!api/channel/list", data: { group_id: groupId() } })
      .then(function (response) {
        const target = box("[community-channels-body]");
        if (!target) return;
        if (!response || response.status !== "success") { fail(target, response); return; }

        const items = response.data || [];
        target.innerHTML = items.length
          ? '<div flex-y gap>' + items.map(function (item) { return $Rendex["CommunityAdmin.ChannelRow"](item); }).join("") + "</div>"
          : '<div community-empty role="status">Kanal bulunamadı.</div>';
      })
      .catch(function () {
        const target = box("[community-channels-body]");
        if (target) target.innerHTML = '<div role="alert" community-error>Yüklenemedi.</div>';
      });
  };

  // ── Moderasyon ──────────────────────────────────────────────────

  App.CommunityAdmin.LoadModeration = function () {
    const container = box("[community-moderation-body]");
    if (!container) return;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({ api: "/!api/community/moderation/abuse/list", data: { group_id: groupId(), page: 1, limit: 20 } })
      .then(function (response) {
        const target = box("[community-moderation-body]");
        if (!target) return;
        if (!response || response.status !== "success") { fail(target, response); return; }

        const items = (response.data || {}).items || [];
        target.innerHTML = items.length
          ? '<div flex-y gap>' + items.map(function (item) { return $Rendex["CommunityAdmin.AbuseRow"](item); }).join("") + "</div>"
          : '<div community-empty role="status">Bu toplulukta açık şikâyet yok.</div>';
      })
      .catch(function () {
        const target = box("[community-moderation-body]");
        if (target) target.innerHTML = '<div role="alert" community-error>Yüklenemedi.</div>';
      });
  };

  App.CommunityAdmin.SetAbuse = function (select, id) {
    Button.loader(select, Route.api({
      api: "/!api/moderation/abuse/set",
      data: { id: id, status: select.value }
    }).then(function (response) {
      documenter.alert.status(response);
      if (!response || response.status !== "success") App.CommunityAdmin.LoadModeration();
    }));
  };

  // ── Denetim geçmişi ─────────────────────────────────────────────

  App.CommunityAdmin.LoadAudit = function () {
    const container = box("[community-audit-body]");
    if (!container) return;
    container.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({ api: "/!api/community/audit/list", data: { group_id: groupId(), page: 1, limit: 20 } })
      .then(function (response) {
        const target = box("[community-audit-body]");
        if (!target) return;
        if (!response || response.status !== "success") { fail(target, response); return; }

        const items = (response.data || {}).items || [];
        target.innerHTML = items.length
          ? '<div flex-y gap>' + items.map(function (item) { return $Rendex["CommunityAdmin.AuditRow"](item); }).join("") + "</div>"
          : '<div community-empty role="status">Denetim kaydı yok.</div>';
      })
      .catch(function () {
        const target = box("[community-audit-body]");
        if (target) target.innerHTML = '<div role="alert" community-error>Yüklenemedi.</div>';
      });
  };
})();


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Explore/Explore.Index.html <script>
 (function(){ let that=$Rendex['Explore.Index'];

















































    documenter.on("click","[connect-with-meet-code-button]",function(){
      let val = $("[connect-with-meet-code-input]").value
      let channel_id = -App.Channel.Hash(val)
       window.history.pushState({}, "", "/#"+val)
      App.Channel.Show({channel:{id:channel_id,type:2}})
    })
    documenter.when("[random-input-value]", function () {

      const input = this;

      function randomHexChar() {
        const chars = "0123456789ABCDEF";
        return chars[Math.floor(Math.random() * chars.length)];
      }

      function animateHexInput(element) {
        const pattern = [3, 4, 3];
        const totalChars = pattern.reduce((a, b) => a + b, 0);

        let raw = "";
        element.value = "";

        function formatWithDashes(str) {
          let result = "";
          let index = 0;

          pattern.forEach((group, i) => {
            result += str.slice(index, index + group);
            index += group;
            if (i < pattern.length - 1 && str.length > index - group) {
              result += "-";
            }
          });

          return result;
        }

        function step() {
          if (raw.length < totalChars) {
            raw += randomHexChar();
            element.value = formatWithDashes(raw);
            requestAnimationFrame(step);
          }
        }

        requestAnimationFrame(step);
      }

      animateHexInput(input);
      input.focus();
    });











  Components.Explore = {}

  Components.Explore.searchDebounce = documenter.debounce(function(){
    let search = $("[api-search] input").value
    if(search.trim()==""){
      $("[api-search-hint]").innerHTML = ""
    }else{
      documenter.post("/!api/public/search",{ text : search}).then(e=>e.json()).then(e=>{

        if(e.data.length>0){
          $("[api-search-hint]").innerHTML = $Rendex['Explore.Users'](e.data)
        }else{
          $("[api-search-hint]").innerHTML = "<div padding>"+Lang("user not found")+"</div>"
        }
      })
    }

  },1000)

  documenter.on("keyup","[api-search] input",function(){
    Components.Explore.searchDebounce()
  })

  Components.Landing = {}
  Components.Landing.closed = false

  Components.Landing.Update = function(){
    let logged = !!$Base.get("#logined") || document.body.classList.contains("logged-in")
    let show = !logged && !Components.Landing.closed
    let landing = $("#landing-page")
    let explore = $("#explore-home")
    if(landing) landing.style.display = show ? null : "none"
    if(explore) explore.style.display = show ? "none" : null
  }

  Components.Landing.ShowAuth = function(mode){
    let auth = $("#landing-auth")
    let marketing = $("#landing-marketing")
    let show = function(){
      let a = $("#landing-auth")
      let m = $("#landing-marketing")
      if(!a || !m) return
      m.style.display = "none"
      a.style.display = null
      if(mode && Components.Landing.AuthMode) Components.Landing.AuthMode(mode)
      window.scrollTo(0,0)
    }
    if(!auth || !marketing){
      // Ana sayfa kabuğunda değiliz: önce ana sayfaya dön, sonra giriş/kayıt bölümünü göster
      Route.go("/")
      setTimeout(show, 350)
      return
    }
    show()
  }

  Components.Landing.OpenBrowser = function(){
    Components.Landing.ShowAuth()
  }

  Components.Landing.ShowMarketing = function(){
    $("#landing-marketing").style.display = null
    $("#landing-auth").style.display = "none"
    window.scrollTo(0,0)
  }

  Components.Landing.AuthMode = function(mode){
    let form = $("[login-form]")
    if(!form) return
    if(mode=="register"){
      form.setAttribute("api","/!api/user/register")
      $("[login-submit]").textContent = "Kayıt Ol"
      $("#la-title").textContent = "Hesap oluştur"
      $("#la-sub").textContent = "Meydana katıl, topluluğa karış!"
      $$("[login-register-only]").map(e=>e.style.display="flex")
      $("#la-switch").innerHTML = "Zaten bir hesabın var mı? <a onclick=\"Components.Landing.AuthMode('login')\">Giriş yap</a>"
    } else {
      form.setAttribute("api","/!api/user/login")
      $("[login-submit]").textContent = "Giriş Yap"
      $("#la-title").textContent = "Tekrar hoş geldin!"
      $("#la-sub").textContent = "Seni tekrar gördüğümüze sevindik!"
      $$("[login-register-only]").map(e=>e.style.display="none")
      $("#la-switch").innerHTML = "Bir hesaba mı ihtiyacın var? <a onclick=\"Components.Landing.AuthMode('register')\">Kaydol</a>"
    }
  }

  Components.Landing.Login = function(){
    Components.Question({
      title: Lang("register"),
      text: $Rendex['Login'](),
      button: false
    })
  }

  Components.Landing.Update()

  documenter.when("#landing-page", function(){
    Components.Landing.Update()
  })

  // Ana sayfa (ev) butonuna basinca tanitim gorunumune don
  documenter.on("click", ".groups a.group[href='/']", function(){
    if(!$Base.get("#logined") && $("#landing-page")){
      Components.Landing.ShowMarketing()
    }
  })}).bind($Rendex['Explore.Index'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Group.Home/Group.Home.html <script>
 (function(){ let that=$Rendex['Group.Home'];







  // Topluluk anasayfa icerigi h1 uretirse sayfadaki tek h1 (topluluk adi) korunsun
  documenter.when("[group-home-content]", function(el){
    el.querySelectorAll("h1").forEach(function(h){
      let h2 = document.createElement("h2")
      h2.innerHTML = h.innerHTML
      h.replaceWith(h2)
    })
  })


}).bind($Rendex['Group.Home'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Group.Home/Group_EditHomePage.html <script>
 (function(){ let that=$Rendex['Group_EditHomePage'];
}).bind($Rendex['Group_EditHomePage'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/GroupsRail/GroupsRail.html <script>
 (function(){ let that=$Rendex['GroupsRail'];


  // $set ilk cizimi yalnizca veri degisince yapar; veri hazir geldiyse bir kez elle ciz
  documenter.when('.group-list', function(){
    const el = this
    if (!el.innerHTML.trim()) {
      el.innerHTML = $Rendex['MyGroupsList']($Base.get('mygroups'))
    }
  })
}).bind($Rendex['GroupsRail'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Hero/Hero.html <script>
 (function(){ let that=$Rendex['Hero'];



}).bind($Rendex['Hero'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Hero/Hero.js
(function () {
  "use strict";

  var INTERVAL_MS = 2000;

  function initHero(root) {
    if (!root || root.getAttribute("data-em-hero-ready")) return;
    root.setAttribute("data-em-hero-ready", "1");

    var rotator = root.querySelector("[data-em-words]");
    if (!rotator) return;

    var words = (rotator.getAttribute("data-em-words") || "")
      .split(",").map(function (w) { return w.trim(); }).filter(Boolean);
    if (words.length < 2) return;

    var first = rotator.querySelector(".em-hero__word");
    var nodes = words.map(function (text, i) {
      if (i === 0 && first) { first.textContent = text; return first; }
      var el = document.createElement("span");
      el.className = "em-hero__word";
      el.textContent = text;
      rotator.appendChild(el);
      return el;
    });

    var current = 0;
    var timer = null;

    function show(next) {
      nodes.forEach(function (el, i) {
        el.classList.toggle("is-active", i === next);
        el.classList.toggle("is-before", i !== next && next > i);
      });
      current = next;
    }
    function tick() { show((current + 1) % nodes.length); }
    function start() { if (!timer) timer = setInterval(tick, INTERVAL_MS); }
    function stop() { clearInterval(timer); timer = null; }

    // İlk kelime her durumda görünür kalsın (azaltılmış harekette de)
    show(0);

    var reduce = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
    start();
  }

  function boot(root) {
    root = root || document;
    var list = root.querySelectorAll ? root.querySelectorAll("[data-em-hero]") : [];
    Array.prototype.forEach.call(list, initHero);
    if (root.matches && root.matches("[data-em-hero]")) initHero(root);
  }

  if (typeof documenter != "undefined" && documenter.when) {
    documenter.when("[data-em-hero]", function () { initHero(this); });
    documenter.on("ready", function () { boot(document); });
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { boot(document); });
  } else {
    boot(document);
  }
})();


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Lightbox/Lightbox.js
(function () {
  "use strict";

  App.Lightbox = App.Lightbox || {};

  var lastFocus = null;

  function overlayEl() {
    return document.querySelector("[app-lightbox]");
  }

  function onKey(event) {
    var box = overlayEl();
    if (!box) return;
    if (event.key === "Escape") {
      event.preventDefault();
      // Alttaki Book/menü Esc kapatmasını tetiklemesin (odak avatara dönsün)
      event.stopPropagation();
      App.Lightbox.close();
      return;
    }
    if (event.key === "Tab") {
      // Odak tuzağı: tek odaklanabilir öğe kapat düğmesi
      event.preventDefault();
      var close = box.querySelector("[lightbox-close]");
      if (close) close.focus();
    }
  }

  App.Lightbox.close = function () {
    var box = overlayEl();
    if (!box) return;
    box.classList.remove("open");
    document.removeEventListener("keydown", onKey, true);
    var remove = function () { if (box.parentNode) box.remove(); };
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) remove(); else setTimeout(remove, 200);
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
    lastFocus = null;
  };

  function resolveSource(source) {
    if (!source) return { url: "", alt: "" };
    if (typeof source === "string") return { url: source, alt: "" };
    var img = source.tagName === "IMG" ? source : source.querySelector("img");
    if (!img) return { url: "", alt: "" };
    return { url: img.getAttribute("src") || "", alt: img.getAttribute("alt") || "" };
  }

  App.Lightbox.open = function (source, options) {
    options = options || {};
    var from = resolveSource(source);
    var url = options.url || from.url;
    var alt = options.alt || from.alt;
    if (!url) return;

    if (overlayEl()) {
      overlayEl().remove();
    }
    if (source && source.nodeType === 1) {
      lastFocus = source;
    }

    var resolved = url;
    if (typeof Components !== "undefined" && Components.CdnUrl) {
      resolved = Components.CdnUrl(url, { w: 512, h: 512, q: 85 });
    }

    var overlay = document.createElement("div");
    overlay.className = "app-lightbox";
    overlay.setAttribute("app-lightbox", "");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", (alt ? alt + " " : "") + "profil fotoğrafı");
    // Components.Book dışarı tıklamada açık kitabı kapatmasın
    overlay.isBook = true;

    var close = document.createElement("button");
    close.type = "button";
    close.className = "em-popup-kapat app-lightbox__close";
    close.setAttribute("lightbox-close", "");
    close.setAttribute("aria-label", "Kapat");
    close.innerHTML = '<svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-x"/></svg>';

    var img = document.createElement("img");
    img.className = "app-lightbox__img";
    img.alt = alt;
    img.src = resolved;
    img.addEventListener("error", function () { img.src = "/_logo.svg"; });

    overlay.appendChild(close);
    overlay.appendChild(img);

    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) App.Lightbox.close();
    });
    close.addEventListener("click", function () { App.Lightbox.close(); });

    document.body.appendChild(overlay);
    requestAnimationFrame(function () { overlay.classList.add("open"); });
    document.addEventListener("keydown", onKey, true);
    setTimeout(function () { close.focus(); }, 30);
  };

  // Avatarı erişilebilir bir büyütme tetikleyicisi yapar
  App.Lightbox.bindAvatar = function (el) {
    if (!el || el.getAttribute("data-lightbox-bound")) return;
    el.setAttribute("data-lightbox-bound", "1");
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", "Profil fotoğrafını büyüt");
    el.style.cursor = "zoom-in";
    var open = function (event) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      App.Lightbox.open(el);
    };
    el.addEventListener("click", open);
    el.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") open(event);
    });
  };

  function boot(root) {
    root = root || document;
    var list = root.querySelectorAll ? root.querySelectorAll("[user-profile-avatar], [member-card-avatar], [user-page-avatar]") : [];
    Array.prototype.forEach.call(list, App.Lightbox.bindAvatar);
  }

  if (typeof documenter !== "undefined" && documenter.on) {
    documenter.when("[user-profile-avatar], [member-card-avatar], [user-page-avatar]", function () {
      App.Lightbox.bindAvatar(this);
    });
    documenter.on("ready", function () { boot(document); });
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { boot(document); });
  } else {
    boot(document);
  }
})();


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Message.Home/Message.Home.html <script>
 (function(){ let that=$Rendex['Message.Home'];





  App.Message = App.Message || {}

  App.Message.isOpen = function(){
    return $("[message-home]") != null
  }

  App.Message.SwitchTab = function(tab){
    App.Message.tab = tab
    $$("[data-dm-tab]").forEach(b=>b.classList.toggle("active", b.getAttribute("data-dm-tab")==tab))
    $$("[data-dm-panel]").forEach(p=>p.style.display = p.getAttribute("data-dm-panel")==tab ? null : "none")
    if(tab=="friends" || tab=="requests") App.Message.RefreshFriends()
  }

  App.Message.RefreshFriends = function(){
    let f = $Base.get('friends') || {}
    let friendsEl = $("[data-dm-panel='friends']")
    let reqEl = $("[data-dm-panel='requests']")
    if(friendsEl) friendsEl.innerHTML = $Rendex['Message.FriendsPanel'](f)
    if(reqEl) reqEl.innerHTML = $Rendex['Message.RequestsPanel'](f)
  }

  App.Message.Show = function(){
    let content = $(".content")
    if(!content) return
    Components.Book.hide()
    content.innerHTML = $Rendex['Message.Home']()
    document.body.classList.remove("open-left-menu","open-right-menu")
    document.body.attr("page","main")
    Route.header()
    App.Message.active = null
    App.Message.search = ""
    App.Message.UpdateList()
    if(!location.pathname.startsWith('/mesajlar')) history.pushState({}, '', '/mesajlar')
  }

  App.Message.UpdateList = function(){
    let container = $("[message-home-list-items]")
    if(!container) return
    container.innerHTML = $Rendex['Footer.Message.Panel.Preview']($Base.get('$messages') || {})
    if(App.Message.search) App.Message.Search(App.Message.search,false)
    if(App.Message.active) App.Message.MarkActive(App.Message.active)
  }

  App.Message.Search = function(value, save=true){
    if(save) App.Message.search = value || ""
    let val = (value||"").trim().toLowerCase()
    $$("[message-home-list-items] [Footer-Message-Panel-Preview] > div").forEach(e=>{
      e.style.display = (val=="" || e.innerText.toLowerCase().includes(val)) ? null : "none"
    })
  }

  App.Message.MarkActive = function(id){
    $$("[message-home-list-items] [Footer-Message-Panel-Preview] > div").forEach(e=>{
      if(id!=null && e.getAttribute("user-id")==String(id)){
        e.setAttribute("message-selected","")
      }else{
        e.removeAttribute("message-selected")
      }
    })
  }

  App.Message.Back = function(){
    let home = $("[message-home]")
    if(!home) return
    home.removeAttribute("chat-open")
    App.Message.active = null
    App.Message.MarkActive(null)
  }

  App.Message.Header = function(user){
    let header = $("[message-home-chat-user]")
    if(!header || !user) return
    let image = user.user_image || user.image || ""
    let name  = user.user_name  || user.name  || ""
    let nick  = user.user_nick  || user.nick  || ""
    let isMe  = String(user.user_id || user.id || '') == String(($Data.user && $Data.user.id) || '')
    let you   = isMe ? " <span muted style='font-size:.85em;'>" + Lang('you') + "</span>" : ""
    header.innerHTML =
      "<a href='/@"+nick+"' flex-x center gap style='min-width:0;'>"+
        "<img src='"+image+"'>"+
        "<b style='overflow:hidden;text-overflow:ellipsis;white-space:nowrap;'>"+name+you+"</b>"+
        "<span muted style='font-size:.8em;'>@"+nick+"</span>"+
      "</a>"
  }

  App.Message.Open = function(id){
    let home = $("[message-home]")
    if(!home){ App.Message.Show(); home = $("[message-home]"); }
    if(!home) return
    id = parseInt(id)
    App.Message.active = id
    home.setAttribute("chat-open","")
    App.Message.MarkActive(id)

    let preview = Object.values($Base.get('$messages',{})).find(e=>parseInt(e.user_id)==id)
    if(preview) App.Message.Header(preview)

    $Base.define("messages.u"+id)
    Route.api({api:"/!api/message/get",data:{user_id:id},setify:"messages.u"+id}).then(e=>{
      $Base.define("messages.u"+id+".messages",[])
      if(e.status=="success"){
        let conversation = $("[message-home-conversation]")
        if(conversation){
          conversation.innerHTML = $Rendex["Footer.Message.Panel.Messages"](e.data,id)
        }
        let remoteUSER = e.data && e.data.users ? idfy(e.data.users)[id] : null
        if(remoteUSER){
          App.Message.Header(remoteUSER)
          if(remoteUSER.nick) history.replaceState({}, '', '/mesajlar/@' + remoteUSER.nick)
        } else if(preview && preview.user_nick){
          history.replaceState({}, '', '/mesajlar/@' + preview.user_nick)
        }
      }
      let input = $("[message-home] [message-panel-text-input]")
      if(input) input.focus()
    })
  }

  $Base.on("$messages,$messages._", function(){
    if(App.Message.isOpen()) App.Message.UpdateList()
  })
  $Base.on("friends,friends._", function(){
    if(App.Message.isOpen()) App.Message.RefreshFriends()
  })
}).bind($Rendex['Message.Home'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Moderation/Moderation.html <script>
 (function(){ let that=$Rendex['Moderation'];


}).bind($Rendex['Moderation'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/Moderation/Moderation.js
(function () {
  "use strict";

  App.Moderation = App.Moderation || {};
  App.Moderation.page = 1;

  function body() {
    return document.querySelector("[moderation-body]");
  }

  App.Moderation.Open = function () {
    Components.Modal({
      title: "Moderasyon",
      text: $Rendex["Moderation.Queue"](),
      button: false,
    });
    App.Moderation.Load(1);
  };

  App.Moderation.Load = function (page) {
    const target = body();
    if (!target) return;
    App.Moderation.page = Math.max(1, parseInt(page, 10) || 1);

    const statusEl = document.querySelector("[moderation-status]");
    const typeEl = document.querySelector("[moderation-type]");
    const status = statusEl ? statusEl.value : "open";
    const type = typeEl ? typeEl.value : "";

    target.innerHTML = '<div class="loading-box" role="status">Yükleniyor…</div>';

    Route.api({
      api: "/!api/moderation/abuse/list",
      data: { status: status, type: type, page: App.Moderation.page, limit: 20 },
    }).then((response) => {
      const container = body();
      if (!container) return;
      if (!response || response.status !== "success") {
        const message = (response && response.message) || "hata";
        container.innerHTML = '<div role="alert" class="moderation-error">Liste yüklenemedi: ' + message + "</div>";
        return;
      }
      const data = response.data || {};
      App.Moderation.last = data;
      const items = data.items || [];
      container.innerHTML = items.length
        ? items.map((item) => $Rendex["Moderation.Item"](item)).join("")
        : '<div class="moderation-empty" role="status">Bekleyen şikâyet yok.</div>';

      const count = document.querySelector("[moderation-count]");
      if (count) count.textContent = (data.total || 0) + " kayıt";
      const pageEl = document.querySelector("[moderation-page]");
      const pages = Math.max(1, Math.ceil((data.total || 0) / (data.limit || 20)));
      if (pageEl) pageEl.textContent = "Sayfa " + (data.page || 1) + " / " + pages;
      const prev = document.querySelector("[moderation-prev]");
      if (prev) prev.disabled = (data.page || 1) <= 1;
      const next = document.querySelector("[moderation-next]");
      if (next) next.disabled = !data.has_more;
    }).catch(() => {
      const container = body();
      if (container) container.innerHTML = '<div role="alert" class="moderation-error">Liste yüklenemedi.</div>';
    });
  };

  App.Moderation.Prev = function () {
    if (App.Moderation.page > 1) App.Moderation.Load(App.Moderation.page - 1);
  };

  App.Moderation.Next = function () {
    const last = App.Moderation.last || {};
    if (last.has_more) App.Moderation.Load(App.Moderation.page + 1);
  };

  App.Moderation.Set = function (id, status) {
    Route.api({ api: "/!api/moderation/abuse/set", data: { id: id, status: status } }).then((response) => {
      if (response && response.status === "success") {
        App.Moderation.Load(App.Moderation.page);
      } else {
        documenter.alert.status(response);
      }
    });
  };
})();


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/NotFound/NotFound.html <script>
 (function(){ let that=$Rendex['NotFound'];

}).bind($Rendex['NotFound'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/User.Home/User.Home.html <script>
 (function(){ let that=$Rendex['User.Home'];




















































}).bind($Rendex['User.Home'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/User.Home/xContextMenuUserAction.html <script>
 (function(){ let that=$Rendex['xContextMenuUserAction'];

}).bind($Rendex['xContextMenuUserAction'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/User.Home/xContextMenuUserAction_Content.html <script>
 (function(){ let that=$Rendex['xContextMenuUserAction_Content'];






}).bind($Rendex['xContextMenuUserAction_Content'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/User.Home/xUser.Home_Groups.html <script>
 (function(){ let that=$Rendex['xUser.Home_Groups'];
}).bind($Rendex['xUser.Home_Groups'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/Main/User.Menu/User.Menu.html <script>
 (function(){ let that=$Rendex['User.Menu'];


























App.Menu = App.Menu || {}

// CDN::/ ile saklanan gorsel adreslerini gercek CDN adresine cevirir
// ImageKit adreslerine optimize donusum parametreleri ekler (webp/avif + kalite + boyut).
Components.ImageKitURL = function(src, options){
  if(!src || typeof src !== 'string') return src || ''
  let endpoint = (typeof IMAGEKIT_URL_ENDPOINT !== 'undefined' && IMAGEKIT_URL_ENDPOINT) ? String(IMAGEKIT_URL_ENDPOINT) : 'https://ik.imagekit.io/8je6i9yay'
  endpoint = endpoint.replace(/\/+$/, '')
  if(src.indexOf(endpoint + '/') !== 0) return src
  if(/[?&]tr=/.test(src)) return src
  options = options || {}
  let width = parseInt(options.w, 10)
  let height = parseInt(options.h, 10)
  let quality = parseInt(options.q, 10)
  let tr = []
  if(width > 0) tr.push('w-' + width)
  if(height > 0) tr.push('h-' + height)
  if(width > 0 && height > 0) tr.push('c-maintain_ratio')
  tr.push('q-' + (quality > 0 && quality <= 100 ? quality : 80))
  tr.push('f-auto')
  if(options.fo) tr.push(String(options.fo))
  return src + (src.indexOf('?') === -1 ? '?' : '&') + 'tr=' + tr.join(',')
}

Components.CdnUrl = function(src, options){
  if(!src) return ''
  // Yerel CDN'de eski 404 onbelleglerini atlatmak icin surum parametresi ekle
  if(/^cdn::\//i.test(src)){
    let url = CDN_END_POINT + '/' + src.replace(/^cdn::\//i, '')
    return url + (url.indexOf('?') === -1 ? '?' : '&') + 'v=20261226'
  }
  return Components.ImageKitURL(src, options)
}

App.Menu.Target = null

App.Menu.ShowUser = function(button, user){
  let box = (typeof ContextMenu != 'undefined') ? ContextMenu.Member : null
  if(!box || !user) return
  box.classList.add('context-menu-member-box')
  box.innerHTML = '<div class="context-menu" role="menu">' + $Rendex['User.Menu.Header'](user) + $Rendex['User.Menu'](user) + '</div>'
  Components.Book.show(button, box, "left")
}

App.Menu.ShowUserCard = function(button, user){
  if(!user) return
  let card = (typeof ContextMenu != 'undefined') ? ContextMenu.MemberInfo : null
  if(!card) return
  let actions = card.querySelector('[user-menu-actions]')
  if(actions) actions.innerHTML = $Rendex['User.Menu'](user)
  Components.Book.show(button, card)
  $Base.set('#member', user)
}

App.Menu.ShowOwnProfile = function(button){
  let user = $Base.get('user') || {}
  let book = (typeof ContextMenu != 'undefined') ? ContextMenu.UserProfile : null
  if(!book) return
  let header = book.querySelector('[user-profile-header]')
  if(header) header.innerHTML = $Rendex['User.Profile.Card'](user)
  let actions = book.querySelector('[user-profile-actions]')
  if(actions) actions.innerHTML = $Rendex['User.Menu'](user)
  Components.Book.show(button, book, "right")
}

App.Menu.Toggle = function(el){
  let box = el.nextElementSibling
  if(!box || !box.classList || !box.classList.contains('context-menu-submenu')) return
  let willOpen = box.hidden
  box.hidden = !willOpen
  if(willOpen){
    el.setAttribute('menu-open','')
    let name = el.getAttribute('menu-rendex')
    if(name && box.getAttribute('menu-filled')!='1'){
      box.innerHTML = $Rendex[name](el.getAttribute('menu-param') || '')
      box.setAttribute('menu-filled','1')
    }
  }else{
    el.removeAttribute('menu-open')
  }
}

App.Mention = function(nick){
  nick = nick || ''
  let input = $("[message-home] [message-panel-text-input]") || $("#post-send-text-area") || $("[message-panel-text-input]")
  if(input){
    let mention = '@' + nick + ' '
    let start = input.value.length
    let end   = input.value.length
    if(document.activeElement == input && typeof input.selectionStart == 'number'){
      start = input.selectionStart
      end   = input.selectionEnd
    }
    let before = input.value.substring(0, start)
    let after  = input.value.substring(end)
    let prefix = (before.length && !/\s$/.test(before)) ? ' ' : ''
    input.value = before + prefix + mention + after
    let pos = (before + prefix + mention).length
    input.focus()
    try { input.setSelectionRange(pos, pos) } catch(e) {}
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }else{
    Copier('@' + nick)
    documenter.alert(Lang('copied'))
  }
}

App.Menu.Invite = function(user_id, group_id){
  let group = $Base.get('mygroups.' + group_id, {})
  if(!group || !group.nick) return
  let link = location.origin + '/' + group.nick
  Route.api({api:'/!api/message/send',data:{
    user_id: user_id,
    message: Lang('invite message', group.name || group.nick, link)
  }}).then(e=>{
    documenter.alert.status(e)
  })
  Components.Book.hide()
}

App.Menu.NoteKey = function(id){ return 'user-note.' + id }

App.Menu.NoteGet = function(id){
  return localStorage.getItem(App.Menu.NoteKey(id)) || ''
}

App.Menu.Note = function(id){
  let current = App.Menu.NoteGet(id)
  Components.Modal({
    text: '<div flex-y gap style="min-width:16em;"><b>' + Lang('note') + '</b>'
      + '<div muted style="font-size:.8em;">' + Lang('note is only visible to you') + '</div>'
      + '<textarea user-note-input style="min-height:6em;">' + current.replace(/&/g,'&amp;').replace(/</g,'&lt;') + '</textarea>'
      + '<div flex-x gap><space></space><button down onclick="App.Menu.NoteSave(' + id + ', this)">' + Lang('save') + '</button></div></div>',
    button: false
  })
}

App.Menu.NoteSave = function(id, button){
  let input = $('[user-note-input]')
  let value = input ? input.value.trim() : ''
  if(value){
    localStorage.setItem(App.Menu.NoteKey(id), value)
  }else{
    localStorage.removeItem(App.Menu.NoteKey(id))
  }
  Components.Modal.hide && Components.Modal.hide()
  documenter.alert(Lang('saved'))
}

App.Menu.IgnoreKey = function(){ return 'ignored-users' }

App.Menu.IgnoreList = function(){
  try{
    let list = JSON.parse(localStorage.getItem(App.Menu.IgnoreKey()) || '[]')
    return Array.isArray(list) ? list : []
  }catch(e){ return [] }
}

App.Menu.Ignored = function(id){
  return App.Menu.IgnoreList().map(String).includes(String(id))
}

App.Menu.Ignore = function(id){
  let list = App.Menu.IgnoreList().map(String)
  if(list.includes(String(id))){
    list = list.filter(e=>e != String(id))
  }else{
    list.push(String(id))
  }
  localStorage.setItem(App.Menu.IgnoreKey(), JSON.stringify(list))
  App.Menu.RefreshIgnoreStyle()
}

App.Menu.RefreshIgnoreStyle = function(){
  let id = 'user-ignore-style'
  let style = document.getElementById(id)
  if(!style){
    style = document.createElement('style')
    style.id = id
    document.head.appendChild(style)
  }
  let list = App.Menu.IgnoreList()
  style.textContent = list.length ? list.map(e=>'[message-user-id="'+e+'"]').join(',') + '{ display:none !important; }' : ''
}

documenter.on("ready", function(){
  App.Menu.RefreshIgnoreStyle()
})




}).bind($Rendex['User.Menu'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/Channel.Item.html <script>
 (function(){ let that=$Rendex['Channel.Item'];













}).bind($Rendex['Channel.Item'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/ContextMenuChannel.html <script>
 (function(){ let that=$Rendex['ContextMenuChannel'];









}).bind($Rendex['ContextMenuChannel'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/Form.Channel.html <script>
 (function(){ let that=$Rendex['Form.Channel'];








    documenter.on("click","[channel-type-box] [value]",function(){
      this.parent.parent.parent.attr("channel-type",this.attr('value'))
    })



































class BaseSearch extends HTMLElement {
  constructor() {
    super();
    this._list = []
    this._index = 0
  }

  connectedCallback() {
    this.innerHTML = "";
    this.input = document.createElement("input");
    this.input.contentEditable="true"
    this.input.setAttribute("spellcheck","false")
    this.input.style.outline="none"
    this.appendChild(this.input);

    this.image = document.createElement("img")
    this.searchICON = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjODg4NCI+PHBhdGggZD0iTTM4MC0zMjBxLTEwOSAwLTE4NC41LTc1LjVUMTIwLTU4MHEwLTEwOSA3NS41LTE4NC41VDM4MC04NDBxMTA5IDAgMTg0LjUgNzUuNVQ2NDAtNTgwcTAgNDQtMTQgODN0LTM4IDY5bDIyNCAyMjRxMTEgMTEgMTEgMjh0LTExIDI4cS0xMSAxMS0yOCAxMXQtMjgtMTFMNTMyLTM3MnEtMzAgMjQtNjkgMzh0LTgzIDE0Wm0wLTgwcTc1IDAgMTI3LjUtNTIuNVQ1NjAtNTgwcTAtNzUtNTIuNS0xMjcuNVQzODAtNzYwcS03NSAwLTEyNy41IDUyLjVUMjAwLTU4MHEwIDc1IDUyLjUgMTI3LjVUMzgwLTQwMFoiLz48L3N2Zz4="
    this.image.src = this.searchICON
    this.appendChild(this.image)
    this.image.setAttribute("base-search-selected-image","base-search-selected-image")

    this.input.onpointerdown = (event)=>{
      this.setAttribute("focus","true")
      this.input.oninput()
      this.renderFocus()
    }
    this.input.onblur = ()=>{
      this.setAttribute("focus","false")
      this.setAttribute("position","none")  
    }
    this.input.onfocus = ()=>{
      this.setAttribute("focus","true")
    }
    this.input.oninput = (event)=>{
      if(this.oninput) {
        this.oninput(event)
      }
      //this.input.textContent
      if(this.input.value.trim()==""){
        this.setAttribute("position","none")  
      }else{
        this.setAttribute("position","up")
      }
    }
    this.input.onkeydown = (event)=>{
      if(this.input.value.trim()!="") this.setAttribute("position","up")
      if(event.keyCode==40){
        this._index++;
        this.renderFocus()
        event.preventDefault()
      }

      if(event.keyCode==38){
        this._index--;
        this.renderFocus()
        event.preventDefault()
      }


      if(event.keyCode==13){
        if(this.value){
          this.renderSelect()
        }
        this.setAttribute("position","none")
        event.preventDefault()
      }
    }

    this.container = document.createElement("base-search-container")
    this.appendChild(this.container)
    this.setAttribute("position","none")

    this.renderItems()

    this.input.placeholder = this.getAttribute("placeholder") || "";
  }

  renderItems(){
    this.container.innerHTML = ""
    this.list.map((item,i)=>{
      let element;
      if(this.onitem){
        element = this.onitem(item,i)
      }else{
        element = document.createElement("base-search-item")
        element.setAttribute("search-id", item.id)
        let img = document.createElement("img")
        img.src = item.image
        let name = document.createElement("base-search-item-name")
        name.textContent = item.nick
        element.append(img,name)
      }

      element.onpointermove = ()=>{
        this._index = i
        this.renderFocus()
      }
      element.onpointerdown = ()=>{
        this._index = i
        this.renderSelect()
        this.setAttribute("position","none")
      }
      this.container.appendChild(element)
    })
  }
  renderFocus(){
    Array.from(this.container.children).map(e=>{
      e.removeAttribute("base-search-item-over")
    })
    if(this._index<0) this._index=0
    if(this._index>this.container.children.length-1) this._index=this.container.children.length-1;
    if(this.list.length==0) return
    if(this._index==-1) return
    this.container.children[this._index].setAttribute("base-search-item-over","base-search-item-over")
    this.container.children[this._index].scrollIntoViewIfNeeded(this.container)
  }

  renderSelect(){

    if(this.value){
      this.input.value = this.value.name
      this.image.src = this.value.image || this.searchICON
    }else{
      this.input.value = ""
      this.image.src = this.searchICON
    }

    if(this.onselected){
      this.onselected(this.value)
    }
  }


  set list(val){
    this.__list = val
    this._list = val
    this._index = 0
    this.renderItems()
    this.renderFocus()
  }
  get list(){
    return this._list
  }

  get value(){
    if(this._index==-1) return null
    if(this._index<0) {
      this._index=0;
    }
    if(this._index>this.list.length-1){
      this._index=this.list.length-1;
    }
    if(this.list.length==0) return null
    return this.list[this._index]
  }

  clear(){
    this._index=-1
    this.input.value = ""
    this.image.src = this.searchICON
  }

  reset(){
    this._index=-1
  }
}
customElements.define("base-search", BaseSearch);







//  /!api/public/search

  documenter.when("base-search[user-search]",function(el){
    el.debounce = documenter.debounce(function(){
      if(el.input.value.trim()==""){
        return el.list=[]
      }
      Route.api({api:"/!api/public/search",data:{text: el.input.value}}).then(data=>{
        if(data.status!="error"){
          el.list = data.data.map(user=>{
            user.id = user.user_id
            return user
          })
        }else{
          el.list = []
        }
      })
    },500)

    el.oninput = (val)=>{ 
      el.debounce() 
    }
  })

  documenter.when("base-search[user-search-add-next]",function(el){

    el.onselected = function(val){
      if(val==null) return
      el.parent.append(documenter.render($Rendex["Components.UserList.Item"](el.value)))
      el.clear()
      Components.UserList.Update(el.parent)
    }

  })



  that.Details = function(){
    $Base.once("#channel-details",function(s,p,o,n){
      for(let i in n){
        userList = $("[user-list='"+i+"']")
        if(userList){
          let name = userList.getAttribute("name")
          userList.innerHTML = $Rendex["Components.UserList"]({name,users:n[i]})
        }
      }
    })
  }

  Components.UserList = function(name,users){
    $("[user-list='"+name+"']").innerHTML = $Rendex['Components.UserList'](users)
  }

  Components.UserList.Update = function(el){
    let closest = el.closest("[user-list-component]")
    $("input[name]",closest).value = $$("[user-id]",closest).map(e=>e.getAttribute("user-id")).join(",")
  }

  documenter.when("[topluyo-form-multiple-select]",function(el){
    let input = $("input",this)
    let value = input.value
    let values= value.split(",").map(e=>e.trim()).filter(e=>e!="")
    $$("[topluyo-form-multiple-option]",this).map(e=>{
      let val = e.attr("topluyo-form-multiple-option")
      e.className = values.includes(val) ? "selected" : ""
    })
  })

  documenter.on("click", "[topluyo-form-multiple-option]", function(){
    this.classList.toggle("selected")
    let input = $("input",this.parent)
    input.value = $$("[topluyo-form-multiple-option]",this.parent).filter(e=>e.classList.contains("selected")).map(e=>e.attr("topluyo-form-multiple-option"))
  })

}).bind($Rendex['Form.Channel'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/GroupLeftMenu.html <script>
 (function(){ let that=$Rendex['GroupLeftMenu'];
}).bind($Rendex['GroupLeftMenu'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/GroupLeftMenu_Content.html <script>
 (function(){ let that=$Rendex['GroupLeftMenu_Content'];




























function Distance(a, b) {
    const dr = a.r - b.r;
    const dg = a.g - b.g;
    const db = a.b - b.b;

    return Math.sqrt(dr * dr + dg * dg + db * db);
}

App.Image = {} 

function GetPalette(img){
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, 32, 32);

  const data = ctx.getImageData(0, 0, 32, 32).data;

  const colors = new Map();

  for (let i = 0; i < data.length; i += 4) {

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      if (a < 128) continue;

      const hsl = RGBtoHSL(r, g, b);

      // Gri, siyah, beyaz at
      if (hsl.s < 0.25) continue;
      if (hsl.l < 0.12) continue;
      if (hsl.l > 0.90) continue;

      // Quantize
      const qr = r >> 4;
      const qg = g >> 4;
      const qb = b >> 4;

      const key = `${qr}-${qg}-${qb}`;

      if (!colors.has(key))
          colors.set(key, {
              count: 0,
              r,
              g,
              b,
              s: hsl.s
          });

      colors.get(key).count++;
  }

  const palette = [...colors.values()]
      .sort((a, b) =>
          b.count * b.s - a.count * a.s
      );

  let primary = palette[0];
  const secondary =
      palette.find(c => Distance(primary, c) > 90) || palette[1];

  const text = App.Image.BestTextColor(primary);


  if(primary==null){
    primary={r:222,g:17,b:186}
  }

  return {
      primary: RGB(primary),
      secondary: RGB(secondary),
      text
  };
}

function RGB(c) {
  if(c==null){
    return "transparent"
  }
  return `rgb(${c.r}, ${c.g}, ${c.b})`;
}

function RGBtoHSL(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);

    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;

        s = l > 0.5
            ? d / (2 - max - min)
            : d / (max + min);

        switch (max) {
            case r:
                h = (g - b) / d + (g < b ? 6 : 0);
                break;

            case g:
                h = (b - r) / d + 2;
                break;

            case b:
                h = (r - g) / d + 4;
                break;
        }

        h *= 60;
    }

    return {
        h,          // 0 - 360
        s,          // 0 - 1
        l           // 0 - 1
    };
}

App.Image.GetPalette = function(url) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src =  url;

  return new Promise((res)=>{
    img.onload = () => {
      res(GetPalette(img));
    };
  })
}

documenter.when("[app_image_get_palette]",function(el){
  App.Image.GetPalette(el.getAttribute("app_image_get_palette")).then((e)=>{
    for(let k in e){
      el.style.setProperty("--"+k,e[k])
    }
  })
})

App.Image.BestTextColor = function(c) {
    if(c==null){
      return "var(--front)"
    }
    const l =
        (0.299 * c.r +
         0.587 * c.g +
         0.114 * c.b) / 255;

    return l > 0.55
        ? "#111"
        : "#fff";
}}).bind($Rendex['GroupLeftMenu_Content'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuCrew.html <script>
 (function(){ let that=$Rendex['ContextMenuCrew'];
}).bind($Rendex['ContextMenuCrew'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMember.html <script>
 (function(){ let that=$Rendex['ContextMenuMember'];
}).bind($Rendex['ContextMenuMember'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMemberCard.html <script>
 (function(){ let that=$Rendex['ContextMenuMemberCard'];
}).bind($Rendex['ContextMenuMemberCard'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMemberInfo.html <script>
 (function(){ let that=$Rendex['ContextMenuMemberInfo'];










}).bind($Rendex['ContextMenuMemberInfo'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMemberInfo.js
documenter.on("click","[context-menu-member-info-roles] [context-menu-member-info-role]",function(){
  if($Base.get("groups."+Route.group_id+".>permission.member",0)==0) return
  this.classList.toggle("selected")
  $("[context-menu-member-info-roles]").next.style.display=null
})

documenter.on("ready",function(){
  ContextMenuMemberInfo.SetRole = function(el){
    Button.loader(el,Route.api({api:'/!api/member/role/set',data:{
      group_id:Route.group_id,
      user_id:$Base.get('#member.id'),
      role_ids:$$('[context-menu-member-info-roles] [context-menu-member-info-role].selected').map(e=>e.attr('context-menu-member-info-role')).join(',')
    }}).then(e=>{
      setTimeout(e=>{
        this.style.display="none"
      },500)
      if(e.status=="error") documenter.alert.error(Lang(e.message))
      if(e.status=="success") documenter.alert.success(Lang(e.message))
    }))
  }
})

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMemberInfo_Crews.html <script>
 (function(){ let that=$Rendex['ContextMenuMemberInfo_Crews'];
}).bind($Rendex['ContextMenuMemberInfo_Crews'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMemberInfo_Roles.html <script>
 (function(){ let that=$Rendex['ContextMenuMemberInfo_Roles'];
}).bind($Rendex['ContextMenuMemberInfo_Roles'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuRole.html <script>
 (function(){ let that=$Rendex['ContextMenuRole'];
}).bind($Rendex['ContextMenuRole'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Crew.Item.html <script>
 (function(){ let that=$Rendex['Crew.Item'];



}).bind($Rendex['Crew.Item'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Form.Crew.html <script>
 (function(){ let that=$Rendex['Form.Crew'];
}).bind($Rendex['Form.Crew'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Form.Role.Edit.html <script>
 (function(){ let that=$Rendex['Form.Role.Edit'];










}).bind($Rendex['Form.Role.Edit'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Form.Role.New.html <script>
 (function(){ let that=$Rendex['Form.Role.New'];









}).bind($Rendex['Form.Role.New'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/GroupRightMenu.html <script>
 (function(){ let that=$Rendex['GroupRightMenu'];





}).bind($Rendex['GroupRightMenu'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/GroupRightMenu_Content.html <script>
 (function(){ let that=$Rendex['GroupRightMenu_Content'];









}).bind($Rendex['GroupRightMenu_Content'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Member.Item.html <script>
 (function(){ let that=$Rendex['Member.Item'];
}).bind($Rendex['Member.Item'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/MemberCard.html <script>
 (function(){ let that=$Rendex['MemberCard'];


}).bind($Rendex['MemberCard'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/MemberCard.js
(function () {
  "use strict";

  App.MemberCard = App.MemberCard || {};

  var SELECTOR = ".right-menu [menu-item][user][one]";
  var HOVER_QUERY = "(hover: hover) and (pointer: fine)";
  var OPEN_DELAY = 300;
  var SWITCH_DELAY = 120;
  var CLOSE_DELAY = 250;

  var currentRow = null;
  var pinned = false;
  var openTimer = null;
  var closeTimer = null;

  function cardBox() {
    return typeof ContextMenu !== "undefined" && ContextMenu ? ContextMenu.MemberCard : null;
  }

  function cardShell() {
    var box = cardBox();
    if (!box) return null;
    return box.querySelector("#context-menu-member-card") || box;
  }

  function clearTimers() {
    if (openTimer) { clearTimeout(openTimer); openTimer = null; }
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
  }

  function setExpanded(row, value) {
    var openRows = document.querySelectorAll(SELECTOR + '[aria-expanded="true"]');
    Array.prototype.forEach.call(openRows, function (r) {
      if (r !== row) r.setAttribute("aria-expanded", "false");
    });
    if (row) row.setAttribute("aria-expanded", value ? "true" : "false");
  }

  function hideAll() {
    clearTimers();
    if (typeof Components !== "undefined" && Components.Book && Components.Book.book) {
      Components.Book.hide();
    }
    var box = cardBox();
    if (box) box.style.display = "none";
    if (currentRow) setExpanded(currentRow, false);
    currentRow = null;
    pinned = false;
  }

  function showCard(row, options) {
    options = options || {};
    var box = cardBox();
    var shell = cardShell();
    if (!box || !shell || !row) return;

    bindCard();

    var user = {};
    try {
      user = Object.assign({}, $Base.get(row.getAttribute("one")) || {});
    } catch (e) {
      user = {};
    }
    var online = row.getAttribute("online");
    user.online = !!online && online !== "null" && online !== "0";

    if (currentRow && currentRow !== row) setExpanded(currentRow, false);

    shell.innerHTML = $Rendex["Member.Card"](user);
    box.__user = user;
    box.__row = row;
    box.style.margin = "0 8px";
    box.style.display = null;

    currentRow = row;
    pinned = !!options.pinned;

    Components.Book.lastHide = null;
    setExpanded(row, true);
    Components.Book.show(row, box, "left");

    if (options.focus) {
      setTimeout(function () {
        var first = shell.querySelector("button, [tabindex]");
        if (first) first.focus();
      }, 30);
    }
  }

  function openTimerFor(row, delay) {
    clearTimers();
    openTimer = setTimeout(function () {
      openTimer = null;
      showCard(row, { pinned: false });
    }, delay);
  }

  function closeTimerFor() {
    clearTimers();
    closeTimer = setTimeout(function () {
      closeTimer = null;
      if (!pinned) hideAll();
    }, CLOSE_DELAY);
  }

  function bindRow(row) {
    if (!row || row.__memberCardBound) return;
    row.__memberCardBound = true;
    row.setAttribute("tabindex", "0");
    row.setAttribute("role", "button");
    row.setAttribute("aria-haspopup", "dialog");
    if (!row.hasAttribute("aria-expanded")) row.setAttribute("aria-expanded", "false");

    row.addEventListener("click", function (event) {
      if (event.target.closest && event.target.closest("[menu-settings]")) return;
      if (currentRow === row) {
        pinned = true;
        return;
      }
      showCard(row, { pinned: true });
    });

    row.addEventListener("contextmenu", function (event) {
      event.preventDefault();
      showCard(row, { pinned: true });
    });

    row.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        showCard(row, { pinned: true, focus: true });
      }
    });
  }

  function bindCard() {
    var box = cardBox();
    if (!box || box.__memberCardBound) return;
    box.__memberCardBound = true;

    box.addEventListener("mouseenter", clearTimers);
    box.addEventListener("mouseleave", function () {
      if (!pinned) closeTimerFor();
    });
    box.addEventListener("click", function (event) {
      var actionEl = event.target.closest ? event.target.closest("[member-card-action]") : null;
      if (actionEl) {
        var action = actionEl.getAttribute("member-card-action");
        var user = box.__user || {};
        if (action === "message") {
          hideAll();
          if (typeof $Rendex !== "undefined" && $Rendex["Footer.Message.Panel.Preview"]) {
            $Rendex["Footer.Message.Panel.Preview"].Show(user.id);
          }
        } else if (action === "profile") {
          if (typeof Components !== "undefined" && Components.Modal) {
            Components.Modal({ title: Lang("profile"), text: $Rendex["Member.Profile"](user), button: false });
          }
        } else if (action === "copy-id") {
          if (typeof Copier === "function") Copier(String(user.id));
          if (typeof documenter !== "undefined" && documenter.alert) documenter.alert(Lang("copied"));
        }
        return;
      }
      pinned = true;
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!currentRow && !(Components.Book && Components.Book.book)) return;
    event.preventDefault();
    event.stopPropagation();
    var row = currentRow;
    hideAll();
    if (row && row.focus) row.focus();
  }, true);

  document.addEventListener("pointerdown", function (event) {
    if (!currentRow) return;
    var box = cardBox();
    var target = event.target;
    if (box && box.contains(target)) return;
    if (currentRow.contains(target)) return;
    if (target.closest && target.closest(".context-menu")) return;
    hideAll();
  }, true);

  function boot(root) {
    root = root || document;
    var rows = root.querySelectorAll ? root.querySelectorAll(SELECTOR) : [];
    Array.prototype.forEach.call(rows, bindRow);
    bindCard();
  }

  if (typeof documenter !== "undefined" && documenter.when) {
    documenter.when(SELECTOR, function () { bindRow(this); });
    documenter.on("ready", function () { boot(document); });
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { boot(document); });
  } else {
    boot(document);
  }
})();


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Move.Member.js
(function(){
  return
  let started = false
  let clone = null
  let user = null
  let x=null,y=null 
  documenter.on("pointerdown","[view=members] [user]",function(e){
    x = e.pageX
    y = e.pageY
    user = this
    console.log(x,y,user)
  })

  documenter.on("pointermove",function(e){
    if(e.buttons>0){
      if( user && started==false && Math.abs(e.pageX-x) + Math.abs(e.pageY-y)>10){
        started = true
        console.log("user moving")
        clone = user.cloneNode(true)
        clone.style.position="fixed"
        clone.style.zIndex=9999
        clone.style.transform="translate(-50% , -50%)"
        document.body.append(clone)
      }
      if(started){
        clone.style.left = e.pageX + "px"
        clone.style.top  = e.pageY + "px"
      }
    }
  })
})();


;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Role.Item.html <script>
 (function(){ let that=$Rendex['Role.Item'];

}).bind($Rendex['Role.Item'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Team.Item.html <script>
 (function(){ let that=$Rendex['Team.Item'];
}).bind($Rendex['Team.Item'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Waiter.Item.html <script>
 (function(){ let that=$Rendex['Waiter.Item'];

}).bind($Rendex['Waiter.Item'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Home/LeftMenu/Favorites.html <script>
 (function(){ let that=$Rendex['Favorites'];
}).bind($Rendex['Favorites'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Home/LeftMenu/Favorites_Channel.Item.html <script>
 (function(){ let that=$Rendex['Favorites_Channel.Item'];








}).bind($Rendex['Favorites_Channel.Item'])()

;// D:\TOPLUYO_v21-ajan-duzeltmeler\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Home/LeftMenu/Favorites_Content.html <script>
 (function(){ let that=$Rendex['Favorites_Content'];





}).bind($Rendex['Favorites_Content'])()
