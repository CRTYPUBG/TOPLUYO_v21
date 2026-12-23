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
    if(!res.ok) throw new Error("HTTP " + res.status)
    return res.json()
  })
  .then(e=>{
    //console.log("RESPONSE:",e)
    let store = []
    let list = (e && e.data) ? Object.values(e.data) : []
    for(let index in list){
      let d = list[index]
      try{
        if(order.length==0){
          console.error("Route Order Length is ZERO")
        }else{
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
    // Yanit eksik/bos geldiginde bekleyen istekler sonsuza kadar asili kalmasin
    while(order.length){
      let pending = order.shift()
      if(pending && pending[1]!=null){
        let result = {status:"error", message:"no response"}
        pending[1](pending[2]=="array" ? [result] : result)
      }
    }
  })
  .catch(err=>{
    // Gecersiz JSON ("bad gateway") veya ag hatasi: bekleyenleri hata ile sonuclandir
    console.error(err)
    while(order.length){
      let pending = order.shift()
      if(pending && pending[1]!=null){
        let result = {status:"error", message:"connection", reason:String(err && err.message || err)}
        pending[1](pending[2]=="array" ? [result] : result)
      }
    }
  });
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
  


  if(path=="/" || path==""){
    Route.api([
      {"api": "/!api/group/popular"}
    ]).then(response=>{
      let failed = !response || !response[0] || response[0].status=="error"
      if(failed && $Base.get("populars")==null){
        Route.apiErrorView("Ana sayfa içeriği yüklenemedi. Bağlantını kontrol edip yeniden dene.", ()=>Route.route())
        return
      }
      Route.view()
    })

    //@ TO DOWN
    $Base.set("#header.image","/_logo.svg")
    $Base.set("#header.name","Engelsiz Meydan")
    Route.onlineWS.send("0,0")
  }else{
    if(group.startsWith("@")){
      let nick = group.substring(1)
      let cached = Route.userByNick(nick)
      if(cached){
        $Base.set("#user",cached)
      }
      Route.api({"api":"/!api/user/info",data:{nick:nick},setify:"#user"}).then(e=>{
        if(!e || e.status=="error"){
          if(cached) $Base.set("#user",cached)
          if($Base.get("#user")==null){
            Route.apiErrorView("Kullanıcı bilgisi yüklenemedi. Bağlantını kontrol edip yeniden dene.", ()=>Route.route())
            return
          }
        }
        Route.view()
      })
      Route.onlineWS.send("0,0")
    }else if(group.startsWith("~")){
      if(group=="~market"){
        if(action==""){
          Route.api({"api":"/!api/market/list",data:{limit:100,verified:1},"setify":"$market"}).then(e=>{ if(!$Base.get("$market")) $Base.set("$market",{}); Route.view() }).catch(()=>{ $Base.set("$market",{}); Route.view() })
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
          Route.api({"api":"/!api/market/list",data:{limit:100,app_type_ids:type},"setify":"$market"}).then(e=>{ if(!$Base.get("$market")) $Base.set("$market",{}); Route.view() }).catch(()=>{ $Base.set("$market",{}); Route.view() })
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
      }
    }
  }
  Route.view()
}


Route.view = function(hardReset=false){
  const start = performance.now();
  let {path,group,action,value} = Route.parameters(location)


  if ( location.pathname == "/" && location.hash != "") {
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
            history.replaceState(null, '', '/');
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


  if(path=="/" || path==""){//@ main
    if($Base.get("populars")){  
      $(".content").innerHTML = $Rendex["Explore.Index"]($Base.get("populars"))
      $(".left-menu").innerHTML = $Rendex['Favorites']($Base.get('$favorite',{}))
      console.log("Drawing:favorites")
      $(".right-menu").innerHTML = $Rendex['UserRightMenu']()
    }else if(!$(".content [data-api-error]")){
      $(".content").innerHTML = '<div class="loading" role="status" aria-label="Yükleniyor" style="width:100%;height:10em"></div>'
    }
    document.body.attr("page","main")
    Route.header()
  }else if(group.startsWith("@")){  //@ @user
    let user = $Base.get('#user')
    if(user==null){
      if(!$(".content [data-api-error]")){
        $(".content").innerHTML = '<div class="loading" role="status" aria-label="Yükleniyor" style="width:100%;height:10em"></div>'
      }
    }else{
      $(".content").innerHTML = $Rendex['User.Home']( user )
      if(Route.firstParameters.group==null){ 
        $(".left-menu").innerHTML = $Rendex['Favorites']($Base.get('$favorite',{}))
        $(".right-menu").innerHTML = $Rendex['UserRightMenu']()
      }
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


// API/ag hatasinda icerik alaninda gorunur hata + "Tekrar dene" eylemi
Route.apiErrorView = function(message, retry){
  let content = $(".content")
  if(!content) return
  let box = document.createElement("div")
  box.className = "em-empty"
  box.setAttribute("role","alert")
  box.setAttribute("data-api-error","")

  let icon = document.createElementNS("http://www.w3.org/2000/svg","svg")
  icon.setAttribute("class","em-icon em-icon--xl")
  icon.setAttribute("aria-hidden","true")
  let use = document.createElementNS("http://www.w3.org/2000/svg","use")
  use.setAttribute("href","/icons/ui/sprite.svg#i-cloud-off")
  icon.appendChild(use)

  let title = document.createElement("h2")
  title.textContent = "Bağlantı kurulamadı"
  let text = document.createElement("p")
  text.textContent = message || "İnternet bağlantını kontrol edip yeniden dene."
  let button = document.createElement("button")
  button.type = "button"
  button.className = "em-btn em-btn--primary"
  button.textContent = "Tekrar dene"
  if(retry){
    button.addEventListener("click", ()=>{
      button.disabled = true
      button.textContent = "Deneniyor…"
      retry()
    })
  }

  box.append(icon, title, text, button)
  content.textContent = ""
  content.appendChild(box)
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



// Sunucu tarafinda Lang() yok; statik etiketleri istemci tarafinda yerellestir.
App.LocalizeLabels = function(){
  $$('[data-lang-aria-label]').forEach(function(element){
    let label = Lang(element.getAttribute('data-lang-aria-label'))
    if(label) element.setAttribute('aria-label', label)
  })
  // Dile gore yol ureten baglantilar (or. ray Market): /-<dil>/yol
  $$('[data-lang-href]').forEach(function(element){
    let path = element.getAttribute('data-lang-href')
    element.setAttribute('href', "/-" + (Lang.lang || "tr") + "/" + String(path).replace(/^\/+/, ""))
  })
}

documenter.on("ready",function(e){
  Route.firstParameters = Route.parameters()

  setTimeout(e=>{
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
  },1000)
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
  $Base.set("#logined",$Base.get("user") ? true : false)
  if($Base.get("user",false)==false) $Base.set("mygroups",$Base.get("populars"))
  if($Base.get("user",false)!=false) $Base.set("user.address", "/@"+$Base.get('user.nick'))
  // profil resmi yoksa varsayilan logoyu kullan (/null istegini onler)
  if($Base.get("user",false)!=false && !$Base.get("user.image")) $Base.set("user.image","/_logo.svg")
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
Route.parse = function(text){
  try{ return JSON.parse(text) }
  catch(e){ console.warn("Route.set: gecersiz JSON", e); return undefined }
}
Route.set = function(message){

  Route.messages += message + "\n"

  let json = message.split(" ");json.shift();json = json.join(" ");
  
  // Signal broadcast
  if(message.startsWith(">signal/broadcast")){
    let channel_id = message.split(' ',2)[1]
    let parameters = message.substring(">signal/broadcast".length+2+channel_id.length)
    let income = Route.parse(parameters);
    if(!Array.isArray(income)) return
    //income.map(e=>e.user.is_friend=$Base.get('friends.'+e.user.id,false)?true:( $Base.get('user.id',0)==e.user.id ? true: false))
    App.Channel.Iframe.contentWindow.postMessage({action:">signal/broadcast",parameters: income},Components.IframeOrigin(App.Channel.Iframe))
    return
  }

  // Signal room
  if(message.startsWith(">signal/room")){
    let channel_id = message.split(' ',2)[1]  
    let parameters = message.substring(">signal/room".length+2+channel_id.length)
    let income = Route.parse(parameters);
    if(!Array.isArray(income)) return
    income.map(e=>e.user.is_friend=$Base.get('friends.'+e.user.id,false)?true:( $Base.get('user.id',0)==e.user.id ? true: false))
    App.Channel.Iframe.contentWindow.postMessage({action:">signal/room",parameters: income},Components.IframeOrigin(App.Channel.Iframe))
    return
  }

  // Signal Hash
  if(message.startsWith(">signal/hash")){
    let parameters = message.substring(">signal/hash".length).trim()
    Route.signalWS.hash = parameters
    let parsed = Route.parse(parameters)
    if(parsed===undefined) return
    App.Channel.Iframe.contentWindow.postMessage({action:">signal/hash",parameters: parsed},Components.IframeOrigin(App.Channel.Iframe))
    return
  }

  // direct set >user.nick "Delibas"
  if( message.startsWith(">") ){
    let value = Route.parse(json)
    if(value!==undefined) $Base.set(message.substring(1).split(" ")[0],value)
  }

  // direct set >user.nick "Delibas"
  if( message.startsWith("+") ){
    let key = message.substring(1).split(" ")[0]
    const s = Symbol();
    if($Base.get(key,s)===s){
      console.log("Message Error::", key, "is not defined" )
    }else{
      let value = Route.parse(json)
      if(value===undefined) return
      let len = $Base.get( key , [] ).length
      $Base.set(key+"."+len,value)
    }
  }

  // define set =user.nick "Delibas"
  if( message.startsWith("=") ){
    let value = Route.parse(json)
    if(value===undefined) return
    $Base.define(message.substring(1).split(" ")[0],value)
    $Base.set(message.substring(1).split(" ")[0],value)
  }


  // direct remove -blocked.26
  if( message.startsWith("-") ){
    $Base.remove(message.substring(1).split(" ")[0])
  }

  // direct update ?blocked /!api/user/blocked/users {} idfy
  if( message.startsWith("?") ){
    json = Route.parse( message.split(" ")[2] || "{}" ) || {}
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
    let value = Route.parse(json)
    if(value!==undefined) $Base.set(message.split(" ")[0],value)
  }
  
}


//-------------- Direct Socket ---------------//

Route.connectDirect = function(){
  let token = "NONE";


  if(Route.direct) Route.direct.close()

  Route.direct = new WebSocket(DIRECT_SOCKET_END_POINT);

  let send = Route.direct.send.bind(Route.direct)
  let list = []
  Route.direct.send = function(data){
    if(Route.direct.readyState==1){
      send(data)
    }else{
      list.push(data)
    }
  }



  Route.direct.onopen = () => {
    console.log("Connected to /!direct server");
    Route.direct.send(token);
    if(Route.group_id){
      Route.direct.send(Route.group_id+","+0)
    }
    if(list.length){
      for(let data of list){
        send(data)
      }
    }
  };

  Route.direct.onmessage = (event) => {
    
    //documenter.info(event.data)

    let messages = event.data
    for(let message of messages.split("\n") ){
      if(message.trim()=="") continue;
      Route.set(message)
    }//@ END MESSAGES
  };

  Route.direct.onclose = (event) => {
    console.log("Disconnected, retrying in 3s...", event.code, event.reason);
    setTimeout(()=>{
      if(Route.direct) Route.direct.close()
      Route.connectDirect()
    }, 3000);
  };

  Route.direct.onerror = (err) => {
    console.error("WebSocket error:", err);
    Route.direct.close();
  };
}
Route.connectDirect()





Route.connectOnlineWS = function(){
  let token = "NONE";


  if(Route.onlineWS) Route.onlineWS.close()

  Route.onlineWS = new WebSocket(ONLINE_SOCKET_END_POINT);


  let send = Route.onlineWS.send.bind(Route.onlineWS)
  let list = []
  Route.onlineWS.send = function(data){
    if(Route.onlineWS.readyState==1){
      send(data)
    }else{
      list.push(data)
    }
  }

  Route.onlineWS.onopen = () => {
    console.log("Connected to /!online server");
    Route.onlineWS.send(token);
    if(Route.group_id){
      Route.onlineWS.send(Route.group_id+","+0)
    }
    if(list.length){
      for(let data of list){
        send(data)
      }
    }
  };

  Route.onlineWS.onmessage = (event) => {
    let messages = event.data
    for(let message of messages.split("\n") ){
      if(message.trim()=="") continue;
      Route.set(message)
    }//@ END MESSAGES
  };

  Route.onlineWS.onclose = (event) => {
    console.log("Disconnected onlineWS, retrying in 3s...", event.code, event.reason);
    setTimeout(()=>{
      if(Route.onlineWS) Route.onlineWS.close()
      Route.connectOnlineWS()
    }, 3000);
  };

  Route.onlineWS.onerror = (err) => {
    console.error("WebSocket onlineWS error:", err);
    Route.onlineWS.close();
  };
}
Route.connectOnlineWS()



//-------------- Triggers --------------------//
documenter.on("click","a[href]",function(e){
  let raw = this.getAttribute("href")
  if(typeof raw !== "string" || raw.trim()=="") return
  let href = typeof this.href === "string" ? this.href : new URL(raw, window.location.origin).href;
  if(typeof href !== "string") return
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

Components.SafeUrl = function(value, fallback){
  let url = String(value || "").trim()
  if(url.startsWith("/") && !url.startsWith("//")) return url
  if(/^https?:\/\//i.test(url)) return url
  return fallback || ""
}

Components.ServersPanel.SafeImage = function(value){
  return Components.SafeUrl(value, "/_logo.svg")
}

Components.ServersPanel.Filter = function(query){
  let box = $("[server-search-results]")
  if(!box || Components.ServersPanel.loading) return
  box.textContent = ""
  if(Components.ServersPanel.lastError){
    let err = document.createElement("div")
    err.className = "muted"
    err.setAttribute("padding","")
    err.style.fontSize = ".85em"
    err.setAttribute("role","status")
    err.textContent = "Topluluklar yüklenemedi"
    box.appendChild(err)
    return
  }
  query = String(query || "").trim()
  let list = Components.ServersPanel.List(query)
  for(let g of list){
    let a = document.createElement("a")
    a.className = "context-menu-item"
    a.setAttribute("role","menuitem")
    a.href = "/" + encodeURIComponent(String(g.nick || ""))
    a.addEventListener("click", ()=> Components.Book.hide())

    let img = document.createElement("img")
    img.src = Components.ServersPanel.SafeImage(g.image)
    img.alt = ""
    img.style.cssText = "width:1.6em;height:1.6em;border-radius:.4em;object-fit:cover;flex:none"
    img.addEventListener("error", ()=>{ img.src = "/_logo.svg" })

    let texts = document.createElement("div")
    texts.setAttribute("flex-y","")
    texts.style.cssText = "min-width:0;line-height:1.2"

    let name = document.createElement("b")
    name.style.cssText = "white-space:nowrap;overflow:hidden;text-overflow:ellipsis"
    name.textContent = String(g.name || "")

    let meta = document.createElement("span")
    meta.setAttribute("muted","")
    meta.style.fontSize = ".75em"
    meta.textContent = "● " + (g.actives || 0) + " çevrimiçi · " + (g.readonly_member_count || 0) + " üye"

    texts.append(name, meta)
    a.append(img, texts)
    box.appendChild(a)
  }
  if(list.length == 0){
    // Bos arama ile "sonuc yok" durumunu ayir
    let message = query ? "Topluluk bulunamadı" : "Aramak için yazmaya başla"
    let empty = document.createElement("div")
    empty.className = "muted"
    empty.setAttribute("padding","")
    empty.style.fontSize = ".85em"
    empty.setAttribute("role","status")
    empty.textContent = message
    box.appendChild(empty)
  }
}

// Giris yapmis kullaniciya profil/cikis, yapmamisa giris secenegi
Components.ServersPanel.AuthUpdate = function(){
  let area = $("#servers-auth-area")
  if(!area) return
  if($Base.get("#logined")){
    area.innerHTML =
      '<div class="context-menu-item" role="menuitem" tabindex="0" onclick="Components.Book.hide();App.Menu.ShowOwnProfile($(\'#user-profile\'))"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-round"/></svg>Profil</div>'
      + '<div class="context-menu-item" role="menuitem" tabindex="0" onclick="Components.Book.hide();User.logout()"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-power"/></svg>Çıkış Yap</div>'
  } else {
    area.innerHTML = '<div class="context-menu-item" role="menuitem" tabindex="0" onclick="Components.Book.hide();Components.Landing && Components.Landing.ShowAuth ? Components.Landing.ShowAuth() : Components.Auth.Open()"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user"/></svg>Giriş Yap / Kayıt Ol</div>'
  }
}

// ESC: acik olan menu/kitap kapanir
document.addEventListener("keydown", function(e){
  if(e.key == "Escape" && typeof Components.Book != "undefined" && Components.Book.book){
    e.preventDefault()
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
  App.LocalizeLabels()
})





  
