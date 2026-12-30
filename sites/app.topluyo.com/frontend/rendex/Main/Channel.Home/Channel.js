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
    // Ucuncu taraf uygulama iframe'i sandbox'lanir: ust pencereye gezinme ve
    // ebeveyn DOM'a erisim engellenir; uygulama calismasi icin gerekli izinler acik.
    $(".content").innerHTML = `<iframe page="app" app="app" channel-id="${show.channel.id}" src="${ documenter.fixurl(show.link) }"
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads allow-presentation"
      referrerpolicy="origin"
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