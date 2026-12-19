const medias = new Medias()

medias.testSound()

medias.onMediaAdd = function (peer, event) {
  /*
  const mid = event.transceiver.mid;
  if(peer.metas[mid]==null){
    setTimeout(()=>{this.onMediaAdd(peer,event)}, 200)
    return;
  }
  */
  return Refresh()
}

medias.onMediaEnd = function (peer, event) {
  /*
  if(!event.track) return Refresh()
  let trackID = event.track.id
  console.log("onMediaEnd:",trackID)
  let element = document.querySelector("[track-id=\""+trackID+"\"]")
  if(element) element.remove()
  */
  Refresh()
}


//@ medias.ShowMedia
medias.ShowMedia = function (peer, meta, track) {

  let trackID = track.id
  let stream = new MediaStream([track])


  let video = document.createElement("video");
  video.srcObject = stream
  video.setAttribute("autoplay", "autoplay");
  video.setAttribute("muted", "muted")
  video.classList.add("media")

  if ( /*peer.user.hash == MESSAGE.hash && */ meta == "camera") {
    video.style.transform = "scaleX(-1)"
  }

  let parent = document.createElement("div");
  parent.setAttribute("one", trackID)
  parent.setAttribute("track-id", trackID)
  parent.setAttribute("base-state", trackID)
  parent.className = "video"
  parent.setAttribute("type", meta)
  let media_code = "s-" + peer.user.id + " u-" + peer.user.userID + " m-" + meta
  parent.setAttribute("media-code", media_code)


  let metaOrder = { "camera": 0, "screen": 1, "noise": 2 }
  parent.style.order = String(-BigInt(peer.user.id) + BigInt(metaOrder[meta]))

  let info = document.createElement("info");

  let screenInput = `<div padding action="sound-level">
<input type="range" min=0 max=2 step="0.01" input-level="${peer.user.id},${peer.user.userID},sound" value="${localStorage.getItem("#" + peer.user.userID + "#sound#level") || 1}"></input>
</div>`;
  info.innerHTML = `<div flex-x center gap style="flex:1;width:100%;">
<img src='${peer.user.image}'>
<!-- <div media-icon documenter-icon="${meta}">${meta}</div> -->
<div space style="overflow: hidden;">${peer.user.nick ? peer.user.nick : peer.user.hash.substring(0, 3).toUpperCase()}</div>
<div action="" media-size></div>
${meta == "screen" ? screenInput : ""}
<div down over padding abuse-media-code="${media_code}" documenter-icon="report" action='abuse'></div>
<div down over padding documenter-icon='fit-width' action='fit-width'></div>
<div down over padding documenter-icon='panel-to-left' action='focus'></div>
<div down over padding documenter-icon='fullscreen' action='fullscreen'></div>
</div>`

  parent.appendChild(info)
  parent.appendChild(video)


  document.querySelector("#videos").appendChild(parent)
  video.muted = true
  video.play()
  video.user = peer.user

  track.onended = function () {
    medias.onMediaEnd(peer, event);
  };
}
setInterval(e => {
  $$("#videos .video").map(e => {
    let video = $("video", e);
    if (video) {
      let size = video.videoWidth + "x" + video.videoHeight;
      $("[media-size]", e).innerText = size
    }
  })
}, 1000)





documenter.on("click", "[action='fullscreen']", function () {
  let parent = this.closest(".video")
  toggleFullscreen(parent)
})



async function toggleFullscreen(element) {
  if (!document.fullscreenElement) {
    try {
      await element.requestFullscreen();
    } catch (err) {
      console.error("Failed to enter fullscreen:", err);
    }
  } else {
    try {
      await document.exitFullscreen();
    } catch (err) {
      console.error("Failed to exit fullscreen:", err);
    }
  }
}


documenter.on("click", "[action='fit-width']", function () {
  let media = this.closest(".video").querySelector(".media")
  media.style.objectFit = media.style.objectFit == "contain" ? "cover" : "contain"
})

documenter.on("contextmenu", "info", function (e) {
  let media = this.closest(".video")
  media.classList.toggle("hover")
  e.preventDefault()
  return false;
})




  ; (function () {
    let lastFocus = null;

    documenter.on("click", "[action='focus']", function () {

      const video = this.closest(".video");
      const allVideos = $$(".video");

      // Eğer aynı elemana tekrar tıklandıysa -> tüm focusları kaldır
      if (lastFocus === video) {
        allVideos.forEach(v => v.classList.remove("focus"));
        video.parentElement.setAttribute("focused", "false");
        lastFocus = null;
        Refresh();
        return;
      }

      // Başka bir elemana tıklandıysa -> önce hepsini temizle
      allVideos.forEach(v => v.classList.remove("focus"));

      // Sonra bunu focusla
      video.classList.add("focus");
      video.parentElement.setAttribute("focused", "true");

      lastFocus = video;
      Refresh();
    });

  })();





medias.ShowSound = function (peer, meta, track) {

  if (medias.AudioContext.state == "suspended") {
    medias.showModalTestSound()
    return
  }
  if (track._enabled) return
  track._enabled = true

  let isMySound = peer == medias.mypeer
  let trackID = track.id
  let stream = new MediaStream([track])


  const audio = new Audio();
  audio.srcObject = stream;
  audio.muted = true;
  audio.play();           // Tarayıcıyı tetikler


  const sourceNode = medias.AudioContext.createMediaStreamSource(audio.srcObject);
  const gainNode = medias.AudioContext.createGain();
  gainNode.gain.value = isMySound ? 0 : 2;
  sourceNode.connect(gainNode)
  gainNode.connect(medias.GlobalGain);


  console.log("Connected Sound")
  console.log("AudioContext state:", medias.AudioContext.state); // "suspended"


  $Base.on("#" + peer.user.id + "#" + meta + "#level", function (el, val) {
    let soundVal = $Base.get("#" + peer.user.id + "#" + meta + "#level")
    if (soundVal > 1) {
      soundVal = 1 + (soundVal - 1) * 10
    }
    gainNode.gain.value = soundVal
  })

  if (meta == "microphone") {
    VolumeDetector(stream, function (level) {
      $Base.set("#" + peer.user.id + "#microphone#volume", level)
    })
    let startVolume = localStorage.getItem("#" + peer.user.userID + "#microphone#level") || 1
    if (isMySound) startVolume = 0
    $Base.set("#" + peer.user.id + "#microphone#level", startVolume)
  }





  let canvasVideo = document.createElement("div")
  canvasVideo.className = "video"
  canvasVideo.setAttribute("track-id", trackID)
  canvasVideo.setAttribute("one", trackID)
  canvasVideo.setAttribute("type", meta)


  canvas = Analyser(stream)
  //canvasVideo.appendChild(canvas,audio)
  canvasVideo.appendChild(canvas)
  canvas.classList.add("media")


  let info = document.createElement("info");
  info.innerHTML = `<div flex-x center gap style="flex:1;width:100%;">
<img src='${peer.user.image}'>
<div documenter-icon="${meta}">${meta}</div>
<div space style="overflow: hidden;">${peer.user.nick ? peer.user.nick : peer.user.hash.substring(0, 3).toUpperCase()}</div>
<div down over padding documenter-icon='fit-width' action='fit-width'></div>
<div down over padding documenter-icon='panel-to-left' action='focus'></div>
</div>`

  canvasVideo.appendChild(info)

  $("#videos").append(canvasVideo)


}





medias.ShowApp = function (app) {
  let iframe = document.createElement("iframe")
  iframe.onload = () => {
    //iframe.contentWindow.postMessage({ token: app.token }, "*");
  }
  let close = `<div down over padding action='close' documenter-icon='close' onclick='Apps.close("${app.id}");'></div>`
  let reload = `<div down over padding action='reload' documenter-icon='reload'></div>`
  let src = fixURL(app.link)
  src += location.hash
  iframe.src = src

  iframe.allow = "autoplay; camera https://stream.uyguluyo.com; microphone https://stream.uyguluyo.com; display-capture https://stream.uyguluyo.com;"
  iframe.classList.add("media")


  let parent = document.createElement("div");
  parent.setAttribute("app", app.id)
  parent.className = "video"
  parent.setAttribute("type", "app")

  parent.style.order = 10 //- Burası Değişebilir

  let info = document.createElement("info");

  info.innerHTML = `<div flex-x center gap style="flex:1;width:100%;">
<img src='${fixURL(app.image)}'>
<div space style="overflow: hidden;">${fixURL(app.name)}</div>
${reload}
${close}
<div down over padding documenter-icon='panel-to-left' action='focus'></div>
<div down over padding documenter-icon='fullscreen' action='fullscreen'></div>
</div>`


  parent.appendChild(info)
  parent.appendChild(iframe)

  document.querySelector("#videos").appendChild(parent)
}


documenter.on("click", "[action='reload']", function () {
  let iframe = this.closest(".video").querySelector("iframe")
  const src = iframe.src;
  iframe.src = "";
  iframe.src = src;
})




function Refresh() {

  //+ Yeni Medya Eklemeleri
  let ids = [];
  let allUsers = [...medias.$peer];
  if (medias.mypeer.user) allUsers.push(medias.mypeer)
  allUsers.map(peer => {
    let remote_medias = peer.getMedias()
    for (meta in remote_medias) {
      let track = remote_medias[meta].track
      if (track) { ids.push(track.id) }
      let element = $$("[track-id]").filter(e => e.getAttribute('track-id') == track.id)
      if (element.length == 1) element = element[0]; else element = null;
      if (!element) {
        if (track != null && (meta == "noise" || meta == "screen" || meta == "camera")) {
          medias.ShowMedia(peer, meta, track)
        }
        if (track != null && (meta == "microphone" || meta == "sound")) {
          medias.ShowSound(peer, meta, track)
        }
      }
    }
  })

  //+ Yeni App Eklemeleri
  for (let i in medias.apps) {
    let app = medias.apps[i]
    if (app.hide != true && $("[app='" + app.id + "']") == null) medias.ShowApp(app)
  }
  $$("[app]").map(app => {
    let appInMedia = medias.apps[app.getAttribute('app')]
    if (appInMedia == null || appInMedia.hide == true) {
      //debugger
      app.remove()
    }
  })

  //+ Silinmiş Nesnelerin Silinmesi
  $$("[track-id]").map(item => {
    if (ids.indexOf(item.getAttribute('track-id')) == -1) {
      item.remove()
    }
  })

  //+ Sayıların yenilenmesi
  let count = 0;
  count += $$("body.show-camera-box #videos .video:not(.focus)[type='camera']").length;
  count += $$("body.show-screen-box #videos .video:not(.focus)[type='screen']").length;
  count += $$("body.show-microphone-box #videos .video:not(.focus)[type='microphone']").length;
  count += $$("body.show-sound-box #videos .video:not(.focus)[type='sound']").length;
  count += $$("body.show-app-box #videos .video:not(.focus)[type='app']").length;
  count += $$("body.show-noise-box #videos .video:not(.focus)[type='noise']").length;
  document.querySelector("#videos").setAttribute("video-count", count);
  if ($(".video.focus") == null) $("#videos").setAttribute("focused", "false")
}
setInterval(e => { Refresh() }, 1000)



//@ Kullanıcı Yönetimi
MESSAGE.$$users = {}
MESSAGE.on(">signal/connected", function (data) {
  console.log(data)
  Audio.Replay(Medias.connectedAudio)
})
MESSAGE.on(">signal/disconnected", function () {
  Audio.Replay(Medias.disconnectedAudio)
})
MESSAGE.on(">signal/room", function (users) {
  users.map(user => {
    if (MESSAGE.$$users[user.id] == null) {
      MESSAGE.$$users[user.id] = user
      //MESSAGE.log.push({type:"state",data: user.hash + "("+user.name+")" + " joined"})
    }
  })
  Object.values(MESSAGE.$$users).map(e => {
    if (users.find(u => u.id == e.id) == null) {
      medias.removePeer(MESSAGE.$$users[e.id].peer)
      delete MESSAGE.$$users[e.id]
      //MESSAGE.log.push({type:"state",data: e.id + "("+e.name+")" + " leaved"})
    }
  })
})


function stringify(data) {
  return JSON.stringify(data, (_, v) => typeof v === "bigint" ? v.toString() : v, 2)
}

MESSAGE.on(">signal/room", function (users) {
  medias.mypeer.user = MESSAGE.user
  Object.values(MESSAGE.$$users).map(e => {
    if (e.peer == null && e.id != MESSAGE.id) {
      if (e.nick == "") e.nick = e.id.substring(0, 3).toUpperCase()
      e.peer = new Peer(MESSAGE.id, e.id, (data) => {
        MESSAGE.up("<signal/direct", JSON.parse(stringify({ source: e.id, data: { webrtc: data } })))
      }, e)
      medias.addPeer(e.peer)
    }
  })
})
MESSAGE.on(">signal/message", function (data, source) {
  let id = source
  if (data.webrtc) {
    if (MESSAGE.$$users[id]) MESSAGE.$$users[id].peer.signalCome(data.webrtc)
  }
})


MESSAGE.on(">topluyo/push-to-talk", function (data) {
  medias.pushToTalk(data)
})

MESSAGE.on(">topluyo/browser", function (data) {
  document.body.setAttribute("Electron", data.Electron)
  document.body.setAttribute("Flutter", data.Flutter)
  document.body.setAttribute("Browser", data.Browser)
})




setInterval(async () => {
  let upload = 0;
  let download = 0;
  for (let peer of medias.$peer) {
    upload += await medias.uploadBitrate(peer.pc);
    download += await medias.downloadBitrate(peer.pc);
  }
  $Base.set('#upload-bitrate', upload.toFixed(2))
  $Base.set('#download-bitrate', download.toFixed(2))
}, 1000);









function Analyser(stream) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;


  const ctx = canvas.getContext('2d');

  // Tanımlar dışarıda, start() çağrıldığında oluşturulacak
  let audioCtx = null;
  let analyser = null;
  let byteDataArray = null;
  let timeDataArray = null;
  let bufferLength = 0;
  let source = null;
  let animationFrameId = null;
  let gainNode = null;
  let currentGainState = 0;


  function drawBar() {
    //+ Bar Style
    analyser.getByteFrequencyData(byteDataArray);
    const barWidth = (canvas.width / bufferLength) - 1;
    let x = 0;
    for (let i = 0; i < bufferLength; i++) {
      const barHeight = (byteDataArray[i] / 255) * canvas.height;
      ctx.fillStyle = `rgb(${barHeight + 50}, 50, 200)`;
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
      x += barWidth + 1;
    }
  }

  function drawLine() {
    //+ Line Style
    analyser.getByteTimeDomainData(timeDataArray);
    const sliceWidth = (canvas.width) / (bufferLength - 1);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#0f0";
    ctx.beginPath();
    let x = 0;
    for (let i = 0; i < bufferLength; i++) {
      const v = timeDataArray[i] / 128.0;
      const y = (v * canvas.height) / 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      x += sliceWidth;
    }
    ctx.stroke()
  }

  function draw() {
    if (!analyser || !byteDataArray) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);


    drawBar()
    drawLine()



    animationFrameId = requestAnimationFrame(draw);
  }

  async function start() {
    if (audioCtx) return; // Zaten başlatılmış

    try {
      canvas.audioCtx = audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      canvas.analyser = analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      bufferLength = analyser.frequencyBinCount;
      byteDataArray = new Uint8Array(bufferLength);
      timeDataArray = new Uint8Array(bufferLength);

      draw(); // Çizim başlasın
    } catch (err) {
      console.error("Analyser başlatılamadı:", err);
    }
  }

  // Dışarıya erişim için metotları canvas üzerine tanımla
  canvas.start = start;
  canvas.draw = draw;

  let started = false
  canvas.start()

  return canvas;
}



function VolumeDetector(stream, callback) {
  let audioContext = null
  let analyser = null
  let bufferLength;
  let byteDataArray;
  let animationFrameId;

  function loop() {
    if (!analyser || !byteDataArray) return;
    analyser.getByteFrequencyData(byteDataArray);
    const firstBar = (byteDataArray[0] / 255);
    callback(firstBar)
    animationFrameId = requestAnimationFrame(loop);
  }

  async function start() {
    if (audioContext) return; // Zaten başlatılmış

    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      bufferLength = analyser.frequencyBinCount;
      byteDataArray = new Uint8Array(bufferLength);
      loop()
    } catch (e) {

    }
  }
  start()
  let started = false

}