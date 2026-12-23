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