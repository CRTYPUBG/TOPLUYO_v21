Route.xsignalOnlineWS = function(){
  let token = Cookie.get("auth_session") || "NONE";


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
      Route.signalOnlineWS()
    }, 3000);
  };

  Route.signalWS.onerror = (err) => {
    console.error("WebSocket signalWS error:", err);
    Route.signalWS.close();
  };
}
//Route.signalOnlineWS()

