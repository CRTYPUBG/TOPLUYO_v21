class Medias {
  constructor() {
    this.peers = new Set();     // All connected Peer instances
    this.localTracks = [];      // All active local tracks
    this.onMediaAdd  = null;    // (peer,event)
    this.onMediaEnd  = null;    // (peer,event)
    this.volume = 0;
    this._lastStats  = new Map()
    this.mypeer = {
      metas:{
        "0":"noise",
        "1":"camera",
        "2":"screen",
        "3":"microphone",
        "4":"sound"
      }
    }
    this.mypeer.getMedias=(mid)=>{
      let _medias = {}
      if(this.activeMicrophoneTrack ){  _medias["microphone"] = { track:this.activeMicrophoneTrack} }
      if(this.activeCamera ){  _medias["camera"] = { track:this.active_CameraEvent.track} }
      if(this.activeScreen ){  _medias["screen"] = { track:this.active_ScreenEvent.track} }
      if(this.activeSoundTrack ){  _medias["sound"] = { track:this.activeSoundTrack} }
      if(this.activeNoise ){  _medias["noise"] = { track:this.active_NoiseEvent.track} }

      return _medias
      if(parseInt(mid)==0 && this.activeMicrophoneTrack ){ return { track:this.activeMicrophoneTrack, meta:"microphone"} }
      if(parseInt(mid)==1 && this.activeCamera ){ return { track:this.active_CameraEvent.track, meta:"camera"} }
      if(parseInt(mid)==2 && this.activeScreen ){ return { track:this.active_ScreenEvent.track, meta:"screen"} }
      if(parseInt(mid)==3 && this.activeSoundTrack ){ return { track:this.activeSoundTrack, meta:"sound"} }
      if(parseInt(mid)==4 && this.activeNoise ){ return { track:this.active_NoiseEvent.track, meta:"noise"} }
      return {track:null,meta:null}
    }





    
    this.AudioContext = new (window.AudioContext || window.webkitAudioContext)({
      latencyHint: 'interactive', // 'interactive' = düşük gecikme
      sampleRate: 48000           // WebRTC varsayılan sample rate
    });
    document.addEventListener("click",()=>{
      this.AudioContext.resume()
    },{once:true})

    this.GlobalGain = this.AudioContext.createGain();
    this.GlobalGain.gain.value = 1
    this.GlobalGain.connect(this.AudioContext.destination)
  }




  get $peer(){
    return Array.from(this.peers)
  }  

  addPeer(peer) {
    this.peers.add(peer);
    for (const { track, stream } of this.localTracks) {
      let targets = track.targets
      if( targets.length!=0 && targets.indexOf(peer.user.id)>-1) {
        peer.set(track.meta,track, stream);
      }else if(targets.length==0){
        peer.set(track.meta,track, stream);
      }
    }
    peer.onTrackAdd = (event)=>{this.onMediaAdd(peer,event)}
    peer.onTrackEnd = (event)=>{this.onMediaEnd(peer,event)}
  }

  removePeer(peer) {
    if(peer) peer.close()
    this.peers.delete(peer);
  }

  remotes(){
    return this.$peer.map(e=>e.remotes()).flat()
  }

  addTrack(track, stream, targets=[]) {
    track.targets = targets = targets.map(e=>BigInt(e))
    this.localTracks.push({ track, stream });
    for (const peer of this.peers) {
      if( targets.length!=0 && targets.indexOf(peer.user.id)>-1) {
        peer.set(track.meta,track, stream);
      }else if(targets.length==0){
        peer.set(track.meta,track, stream);
      }
    }
  }

  async removeTrack(track) {
    this.localTracks = this.localTracks.filter(t => t.track !== track);
    for (const peer of this.peers) {
      await peer.del(track.meta);
    }
  }

  removeTrackByIndex(index){
    let track = this.localTracks[index].track
    track.stop()
    this.removeTrack(track)
  }

  removeTrackByID(ID){
    let track = this.localTracks.find(e=>e.track.id==ID).track
    track.stop()
    this.removeTrack(track)
  }

  toggleCamera(options={},targets=[]){
    if(options.video==null) options.video="480p";
    let video = true
    if(options.video=="1080p"){ video = {height: { exact: 1080 }}; }
    if(options.video=="720p") { video = {height: { exact: 720 }};  }
    if(options.video=="480p") { video = {height: { exact: 480 }};  }
    if(options.video=="320p") { video = {height: { exact: 320 }};  }
    if(options.video=="240p") { video = {height: { exact: 240 }};  }

    if(this.activeCamera){
      this.removeTrackByID(this.activeCamera)
      this.activeCamera=null
      $Base.set("#camera",null)
      this.onMediaEnd({metas:{'1':'camera'}},this.active_CameraEvent)
    }else{
      console.log("Video Sharing:", options, targets, video )
      navigator.mediaDevices.getUserMedia({ video: video }).then(stream=>{
        let track = stream.getVideoTracks()[0]
        track.meta = "camera"
        this.activeTrackCamera = track
        if(options.video=="240p"){ track.bitrate = 100_000 }
        if(options.video=="320p"){ track.bitrate = 200_000 }
        if(options.video=="480p"){ track.bitrate = 300_000 }
        if(options.video=="720p"){ track.bitrate = 400_000 }

        this.addTrack(track,stream,targets)
        this.activeCamera = track.id
        $Base.set("#camera",this.activeCamera)
        this.active_CameraEvent = {streams:[stream],track:track,transceiver:{mid:'1'}}
        this.onMediaAdd(this.mypeer,this.active_CameraEvent)
        //@ Tahmin Dışı Kapandığı Zaman
        track.addEventListener('ended', () => {
          this.removeTrackByID(this.activeCamera);
          this.activeCamera = null;
          $Base.set("#camera", null);
          this.onMediaEnd({metas:{'1':'camera'}},this.active_CameraEvent)
        });
      }).catch(e=>{
        Toast(`<div flex-x center gap>
          <space>Camera Görüntüsüne Erişilemedi! Başka bir çözünürlük deneyin.</space>
          <div toast-close over hover padding documenter-icon="close" onclick="this.parentElement.parentElement.close()"></div>
        </div>`)
      })
    }
  }

  toggleFilterMicrophone(){
    if($Base.get("#general#microphone#filter")=="enabled"){
      this.microphoneWorkletNode.disconnect(0)
      this.microphoneGainNode.gain.value = 1
      $Base.set("#general#microphone#filter","null")
    }else{
      this.microphoneWorkletNode.connect(this.microphoneGainNode.gain)
      this.microphoneGainNode.gain.value = 0
      $Base.set("#general#microphone#filter","enabled")
    }
  }


  togglePushToTalk(){
    if($Base.get("#general#microphone#push-to-talk")=="enabled"){
      $Base.set("#general#microphone#push-to-talk","null")
      localStorage.setItem("#general#microphone#push-to-talk","null")
      if(this.activeMicrophoneTrack) this.activeMicrophoneTrack.enabled = true;
      this.pushToTalk(this.lastPushToTalk)
    }else{
      $Base.set("#general#microphone#push-to-talk","enabled")
      localStorage.setItem("#general#microphone#push-to-talk","enabled")
      this.pushToTalk(this.lastPushToTalk)
      if(this.activeMicrophoneTrack) this.activeMicrophoneTrack.enabled = !!this.lastPushToTalk;
    }
  }

  
  pushToTalk(enabled) {
    if (!this.activeMicrophoneTrack) return;
    this.lastPushToTalk = !!enabled;
    $Base.set("#general#microphone#push-to-talk-active",this.lastPushToTalk ? 'enabled' : 'null')
    if(this.lastPushToTalk==false && $Base.get("#general#microphone#push-to-talk")=="enabled"){
      this.activeMicrophoneTrack.enabled = false;
    }else{
      this.activeMicrophoneTrack.enabled = true;
    }
    if(localStorage.getItem("#general#microphone#push-to-talk") == "enabled" && this.lastPushToTalk==false){
      document.body.classList.add("push-to-stop")
    }else{
      document.body.classList.remove("push-to-stop")
    }
  }
    
  async microphoneFilter(rawStream){
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const blob = new Blob([audioWorkletCode], { type: 'application/javascript' });
    const blobURL = URL.createObjectURL(blob);
    await audioContext.audioWorklet.addModule(blobURL);

    const source = audioContext.createMediaStreamSource(rawStream);
    const microphoneWorkletNode = new AudioWorkletNode(audioContext, 'frequency-analyzer');
    const microphoneGainNode = audioContext.createGain();
    microphoneGainNode.gain.value = 0;
    
    this.microphoneWorkletNode = microphoneWorkletNode

    this.microphoneWorkletNode.port.postMessage({ threshold: parseFloat(localStorage.getItem("microphoneWorkletNode.port.threshold") || 0.03) });

    this.microphoneGainNode = microphoneGainNode

    source.connect(microphoneWorkletNode)
    microphoneWorkletNode.connect(microphoneGainNode.gain)

    const destination = audioContext.createMediaStreamDestination();
    source.connect(microphoneGainNode).connect(destination);

    return destination.stream
  }

  async toggleMicrophone() {
    let audioOptions = true;
    /*
    audioOptions ={
      echoCancellation: false,
      autoGainControl: false,
      noiseSuppression: false
    }
    */
    let constraints = {
      audio: audioOptions
    };

    const savedDeviceId = localStorage.getItem("microphoneDeviceId");
    if (savedDeviceId) {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const exists = devices.some(d => d.kind === "audioinput" && d.deviceId === savedDeviceId);
      if (exists) {
        constraints.audio = { deviceId: { exact: savedDeviceId } };
      }
    }

    //- Burası Daha Sonra Değişecek Maymunlar için
    if (this.activeMicrophone) {
      this.removeTrackByID(this.activeMicrophone);
      this.activeMicrophone = null;
      this.activeMicrophoneTrack = null
      $Base.set("#microphone",null)
      this.rawMicrophoneTrack.stop()
    } else {
      navigator.mediaDevices.getUserMedia(constraints).then(stream => {
        stream.getTracks()[0].meta = stream.meta = "microphone";
        let track = stream.getAudioTracks()[0];
        track.bitrate = 4_000
        this.rawMicrophoneTrack = track

        //@ Tahmin Dışı Kapandığı Zaman
        track.addEventListener('ended', () => {
          this.removeTrackByID(this.activeMicrophone);
          this.activeMicrophone = null;
          this.activeMicrophoneTrack = null;
          $Base.set("#microphone", null);
        });

        this.microphoneFilter(stream).then(filteredStream=>{
          let filteredTrack  = filteredStream.getAudioTracks()[0]
          filteredTrack.meta = "microphone";
          this.activeMicrophone = filteredTrack.id;
          this.activeMicrophoneTrack = filteredTrack;
          this.addTrack(filteredTrack, filteredStream);
          $Base.set("#microphone",this.activeMicrophone)
          this.pushToTalk(this.lastPushToTalk)
        })
        
        //this.activeMicrophone = filteredTrack.id;
        //this.addTrack(filteredTrack, filteredStream);

        /*
        this.activeMicrophone = track.id;
        this.addTrack(track, stream);
        $Base.set("#microphone",this.activeMicrophone)
        */
      });
    }
  }

  //! YENİ KOD
  async changeMicrophone(deviceId) {

    localStorage.setItem("microphoneDeviceId", deviceId);

    const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
            deviceId: { exact: deviceId }
        }
    });

    const rawTrack = stream.getAudioTracks()[0];
    rawTrack.meta = "microphone";
    rawTrack.bitrate = 4000;

    const filteredStream = await this.microphoneFilter(stream);
    const filteredTrack = filteredStream.getAudioTracks()[0];

    filteredTrack.meta = "microphone";

    // Bütün peer'larda replaceTrack()
    for (const peer of this.peers) {
      await peer.set("microphone", filteredTrack, filteredStream);
    }

    // Eski trackleri kapat
    this.rawMicrophoneTrack?.stop();
    this.activeMicrophoneTrack?.stop();

    // Referansları güncelle
    this.rawMicrophoneTrack = rawTrack;
    this.activeMicrophoneTrack = filteredTrack;
    this.activeMicrophone = filteredTrack.id;
  }

  toggleScreen(options={},targets=[]) {

    console.log(targets)

    if(options.video==null) options.video=true;
    if(options.audio==null) options.audio=true;

    let video = true
    if(options.video=="1080p"){ video = { height: { ideal: 1080},frameRate: { ideal: 30, max: 60 }}; }
    if(options.video=="720p") { video = { height: { ideal: 720 },frameRate: { ideal: 30, max: 60 }}; }
    if(options.video=="480p") { video = { height: { ideal: 480 },frameRate: { ideal: 30, max: 60 }}; }

    if (this.activeScreen || this.activeSound) {
      if(this.activeScreen){
        this.removeTrackByID(this.activeScreen);
        this.activeScreen = null;
        this.onMediaEnd({metas:{'2':'screen'}},this.active_ScreenEvent)
      }
      if(this.activeSound){
        this.removeTrackByID(this.activeSound);
        this.activeSound = null
        this.activeSoundTrack = null
      }
      this.screenStream.getTracks().map(e=>e.stop())
      $Base.set("#screen",null)
    } else {
      navigator.mediaDevices.getDisplayMedia({ video: video, audio:options.audio?{noiseSuppression: false,autoGainControl: false}:options.audio }).then(stream => {
        this.screenStream = stream
        //@ Ses Kanalı
        if(options.audio!=false){
          if(stream.getAudioTracks().length>0){
            let audioTrack = stream.getAudioTracks()[0];
            audioTrack.meta = "sound";
            this.activeSound = audioTrack.id
            this.activeSoundTrack = audioTrack
            this.addTrack(audioTrack, stream, targets);
            audioTrack.addEventListener('ended', () => {
              this.removeTrackByID(this.activeSound);
              this.activeSound = null;
              $Base.set("#screen",null)
            });
            $Base.set("#screen",this.activeSound)
          }
        }

        //@ Video Kanalı
        if(options.video!=false){
          stream.getVideoTracks()[0].meta = stream.meta = "screen";
          let track = stream.getVideoTracks()[0];
          this.addTrack(track, stream, targets);

          this.activeScreen = track.id;
          $Base.set("#screen",this.activeScreen)
          this.active_ScreenEvent = {streams:[stream],track:track,transceiver:{mid:'2'}}
          this.onMediaAdd(this.mypeer,this.active_ScreenEvent)
          //@ Tahmin Dışı Kapandığı Zaman
          track.addEventListener('ended', () => {
            this.removeTrackByID(this.activeScreen);
            this.activeScreen = null;
            $Base.set("#screen", null);
            this.onMediaEnd({metas:{'2':'screen'}},this.active_ScreenEvent)
          });
        }
      }).catch(err => {
        console.error("Error accessing screen: ", err);
        Toast(`<div flex-x center gap>
          <space>Ekran Görüntüsüne Erişilemedi! ${ err.message }.</space>
          <div toast-close over hover padding documenter-icon="close" onclick="this.parentElement.parentElement.close()"></div>
        </div>`)
      });
    }
  }







  toggleSpeaker(){
    this.AudioContext.resume()
    $Base.set("#speaker",this.volume>0?"1":"null")
    medias.GlobalGain.gain.value=this.volume
    if( $("#please-enable-speaker-hint") ) $("#please-enable-speaker-hint").remove()
  }

  
  showModalTestSound(){
    document.body.classList.add("please-enable-speaker")
  }


  testSound(){
    Audio.Replay(Medias.connectedAudio).then(e=>{
      this.volume = 1;
      this.toggleSpeaker()
      //- GEÇİCİ KOD
      if(this.activeMicrophone==null) this.toggleMicrophone()
      //if(this.activeCamera==null) this.toggleCamera()
    }).catch(e=>{
      this.volume = 0;
      this.toggleSpeaker()
    })
  }

    

  toggleNoise() {
    if (this.activeNoise) {
      // Stop the noise track if it's already active
      this.removeTrackByID(this.activeNoise);
      this.activeNoise = null;
      $Base.set("#noise", null);
      this.onMediaEnd({metas:{'0':'noise'}}, this.active_NoiseEvent);
    } else {
      // Create a canvas to simulate noise
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const width = 64;  // Width of the canvas (can be adjusted)
      const height = 48; // Height of the canvas (can be adjusted)
      canvas.width = width;
      canvas.height = height;

      // Generate noise on the canvas
      const randomRed   = Math.floor(Math.random()*256)
      const randomGreen = Math.floor(Math.random()*256)
      const randomBlue  = Math.floor(Math.random()*256)
      
      function generateNoise() {
        const imageData = ctx.createImageData(width, height);
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
          const randomColor = Math.floor(Math.random() * 256); // Random RGB values
          data[i + 0] = randomRed  ;      // Red
          data[i + 1] = randomGreen;  // Green
          data[i + 2] = randomBlue ;  // Blue
          data[i + 3] = randomColor;          // Alpha (fully opaque)
        }
        ctx.putImageData(imageData, 0, 0);
      }

      // Continuously generate noise every 16ms (60fps)
      const noiseInterval = setInterval(generateNoise, 16*2);

      // Create a media stream from the canvas
      const stream = canvas.captureStream(30); // Capture at 30fps
      const track = stream.getVideoTracks()[0];
      track.meta = stream.meta = "noise";

      medias.addTrack(track, stream);
      this.activeNoise = track.id;
      $Base.set("#noise", this.activeNoise);

      this.active_NoiseEvent = {streams: [stream], track: track, transceiver: {mid: '0'}};
      this.onMediaAdd(this.mypeer, this.active_NoiseEvent);

      // Stop the noise when the track is ended
      track.addEventListener('ended', () => {
        clearInterval(noiseInterval); // Stop generating noise
        this.removeTrackByID(this.activeNoise);
        this.activeNoise = null;
        $Base.set("#noise", null);
        this.onMediaEnd({metas:{'0':'noise'}}, this.active_NoiseEvent);
      });
    }
  }







  async uploadBitrate(peer) {
    const stats = await peer.getStats();
    let totalBitrate = 0;

    stats.forEach(report => {
      if (report.type === "outbound-rtp" && !report.isRemote && (report.kind === "video" || report.kind === "audio")) {
        const prev = this._lastStats.get(report.id);
        if (prev) {
          const bytesSentDiff = report.bytesSent - prev.bytesSent;
          const timeDiff = (report.timestamp - prev.timestamp) / 1000; // saniye
          if (timeDiff > 0) {
            const bitrate = (bytesSentDiff * 8) / timeDiff / 1_000_000; // Mbps
            totalBitrate += bitrate;
          }
        }
        this._lastStats.set(report.id, {
          bytesSent: report.bytesSent,
          timestamp: report.timestamp
        });
      }
    });

    return totalBitrate;
  }

  async downloadBitrate(peer) {
    const stats = await peer.getStats();
    let totalBitrate = 0;

    stats.forEach(report => {
      if (report.type === "inbound-rtp" && !report.isRemote && (report.kind === "video" || report.kind === "audio")) {
        const prev = this._lastStats.get(report.id);
        if (prev) {
          const bytesReceivedDiff = report.bytesReceived - prev.bytesReceived;
          const timeDiff = (report.timestamp - prev.timestamp) / 1000; // saniye
          if (timeDiff > 0) {
            const bitrate = (bytesReceivedDiff * 8) / timeDiff / 1_000_000; // Mbps
            totalBitrate += bitrate;
          }
        }
        this._lastStats.set(report.id, {
          bytesReceived: report.bytesReceived,
          timestamp: report.timestamp
        });
      }
    });

    return totalBitrate;
  }



}




Medias.connectedAudio = new Audio("/!pro/meet/sounds/i-am-here.mp3");
Medias.disconnectedAudio = new Audio("/!pro/meet/sounds/i-am-out.mp3");
Audio.Replay = function(audio) {
  audio.pause();
  audio.currentTime = 0;
  return audio.play().catch(e=>{
    medias.showModalTestSound()
  })
}




function summarizeAudioContext(audioCtx) {
    console.log("=== AudioContext Özeti ===");
    
    // 1️⃣ Genel durum
    console.log("Durum (state):", audioCtx.state);
    console.log("Sample Rate:", audioCtx.sampleRate);
    console.log("Current Time:", audioCtx.currentTime.toFixed(2), "s");
    console.log("Output Latency:", audioCtx.outputLatency);
    console.log("Number of Destination Channels:", audioCtx.destination.channelCount);
    
    // 2️⃣ Destination Node
    console.log("Destination Node:", audioCtx.destination);
    console.log("  Channel Count:", audioCtx.destination.channelCount);
    console.log("  Max Channel Count:", audioCtx.destination.maxChannelCount);
    
    // 3️⃣ Bağlı Node'ları tarama (basit)
    // AudioContext kendi içinde tüm node'ları listelemiyor,
    // ama manuel oluşturduğumuz node'ları bir array'de saklayabiliriz
    if(audioCtx._customNodes && audioCtx._customNodes.length > 0){
        console.log("Bağlı Node'lar:");
        audioCtx._customNodes.forEach((node, idx) => {
            console.log(`  [${idx}] Type: ${node.constructor.name}`, node);
        });
    } else {
        console.log("Bağlı node listesi yok veya _customNodes kullanılmamış.");
    }

    console.log("===========================");
}