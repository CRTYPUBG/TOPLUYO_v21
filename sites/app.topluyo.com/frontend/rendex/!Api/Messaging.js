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

