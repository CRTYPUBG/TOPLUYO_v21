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


Route.safeNext = function(next){
  try{
    if(typeof next !== 'string') return null
    next = next.trim()
    if(!next) return null
    // allow only same-origin relative paths
    if(!next.startsWith('/')) return null
    if(next.startsWith('//')) return null
    if(next.includes('\\')) return null
    // block protocol-ish / javascript:
    if(/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(next)) return null
    // normalize via URL
    const u = new URL(next, window.location.origin)
    if(u.origin !== window.location.origin) return null
    return u.pathname + u.search + u.hash
  }catch(e){ return null }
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
          // HTTP 401 is handled above; JSON-level session/auth errors handled centrally.
          const isSessionError = (
            msg.includes('not logined') || msg.includes('not logged in') || msg.includes('not logged') ||
            msg.includes('session expired') || msg.includes('session not found') ||
            msg.includes('csrf token invalid') || msg.includes('invalid session') ||
            msg.includes('giriş yapılmadı') || msg.includes('giris yapilmadi') || msg.includes('oturum bulunamad')
          )
          const isPermissionError = (
            msg.includes('permission') || msg.includes('forbidden') || msg.includes('yetki')
          )
          if(d && d.status === 'error' && isSessionError && !isPermissionError){
            Route.handleAuthError(reqApi + ':' + msg)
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
      const next = Route.safeNext(localStorage.getItem('post_next') || sessionStorage.getItem('post_next'))
      localStorage.removeItem('post_next'); sessionStorage.removeItem('post_next')
      if(next){ if(location.pathname + location.hash !== next) { location.href = next; return; } }
      if (isAppHome || p === '/') history.replaceState({}, '', '/app');
    } else {
      if (p.startsWith('/channels/') || p.startsWith('/kanallar/')) history.replaceState({}, '', '/');
      if (p === '/app') {
        const next = Route.safeNext(localStorage.getItem('post_next') || sessionStorage.getItem('post_next'))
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
Route._wsStatus = function(name, status){
  const s = Route._wsState[name] = Route._wsState[name] || {attempt:0,timer:null,manual:false}
  s.status = status
  try{
    document.body.dataset['ws'+name.charAt(0).toUpperCase()+name.slice(1)] = status
  }catch(e){}
  try{
    let el = document.getElementById('ws-status-bar')
    if(!el){
      el = document.createElement('div')
      el.id = 'ws-status-bar'
      el.setAttribute('role','status')
      el.setAttribute('aria-live','polite')
      el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:99999;padding:8px 12px;border-radius:10px;font-size:12px;line-height:1.2;background:#1f1f1f;color:#fff;box-shadow:0 4px 16px rgba(0,0,0,.25);display:none;max-width:calc(100vw - 24px);text-align:center;'
      document.body.appendChild(el)
    }
    const states = Route._wsState
    const vals = ['direct','online'].map(k => (states[k]&&states[k].status) || 'unknown')
    const bad = vals.some(v => v==='connecting' || v==='reconnecting' || v==='closed' || v==='error')
    if(bad){
      const reconnecting = vals.some(v=>v==='reconnecting' || v==='connecting')
      el.textContent = reconnecting ? 'Bağlantı kopuk, yeniden bağlanıyor…' : 'Bağlantı koptu.'
      el.style.display = 'block'
    } else {
      if(el.dataset.showConnected === '1'){
        el.textContent = 'Bağlantı yeniden kuruldu.'
        el.style.display = 'block'
        clearTimeout(el._hideT)
        el._hideT = setTimeout(()=>{ el.style.display='none'; el.dataset.showConnected='0' }, 2000)
      } else {
        el.style.display = 'none'
      }
    }
  }catch(e){}
}
Route._wsResync = function(name){
  try{
    if(name === 'direct' && Route.group_id){
      if(Route.direct && Route.direct.readyState===1){
        Route.direct.send(Route.group_id+","+0)
      }
    }
    if(name === 'online' && Route.group_id){
      if(Route.onlineWS && Route.onlineWS.readyState===1){
        Route.onlineWS.send(Route.group_id+","+0)
      }
    }
  }catch(e){ console.warn('ws resubscribe failed', name, e) }
  // soft state refresh (debounced)
  try{
    clearTimeout(Route._wsResyncTimer)
    Route._wsResyncTimer = setTimeout(()=>{
      try{
        if(document.visibilityState !== 'visible') return
        if(typeof Route.refresh === 'function') Route.refresh()
      }catch(e){ console.warn('ws resync refresh failed', e) }
    }, 800)
  }catch(e){}
}
Route._wsReconnect = function(name, connectFn){
  const s = Route._wsState[name] = Route._wsState[name] || {attempt:0,timer:null,manual:false}
  if(s.timer){ clearTimeout(s.timer); s.timer=null }
  if(s.manual) return
  if(typeof navigator !== 'undefined' && navigator.onLine === false){ Route._wsStatus(name,'closed'); return }
  const attempt = Math.min(s.attempt || 0, 6)
  const delay = Math.min(30000, 1000 * Math.pow(2, attempt)) + Math.floor(Math.random()*400)
  s.attempt = attempt + 1
  Route._wsStatus(name,'reconnecting')
  s.timer = setTimeout(()=>{ s.timer=null; if(!s.manual) { Route._wsStatus(name,'connecting'); connectFn() } }, delay)
}
Route._wsOpened = function(name){
  const s = Route._wsState[name] = Route._wsState[name] || {attempt:0,timer:null,manual:false}
  const wasReconnect = (s.attempt||0) > 0
  s.attempt = 0
  if(s.timer){ clearTimeout(s.timer); s.timer=null }
  // mark connected; show brief "reconnected" when this was a reconnect
  try{
    const el = document.getElementById('ws-status-bar')
    if(wasReconnect && el) el.dataset.showConnected = '1'
  }catch(e){}
  Route._wsStatus(name,'connected')
  if(wasReconnect){
    Route._wsResync(name)
  }
}

Route.connectDirect = function(){
  let token = "NONE";
  const state = Route._wsState.direct = Route._wsState.direct || {attempt:0,timer:null,manual:false}
  state.manual = false
  Route._wsStatus('direct','connecting')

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
    if(!state.manual) { Route._wsStatus('direct','reconnecting'); Route._wsReconnect('direct', Route.connectDirect) }
    else { Route._wsStatus('direct','closed') }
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
  Route._wsStatus('online','connecting')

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
    if(!state.manual) { Route._wsStatus('online','reconnecting'); Route._wsReconnect('online', Route.connectOnlineWS) }
    else { Route._wsStatus('online','closed') }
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
