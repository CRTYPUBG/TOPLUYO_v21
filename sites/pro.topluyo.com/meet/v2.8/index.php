<!--
<script src="https://cdn.jsdelivr.net/npm/adapterjs@0.15.5/publish/adapter.min.js"></script>
-->

<!-- TEST --->

<meta name="color-scheme" content="light dark">

<meta name="color-scheme" content="light dark">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0">
<style> 
@import url('https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&display=swap');
body{
  font-family: "Nunito", system-ui;
  font-optical-sizing: auto;
  font-weight:500;
}
@media (prefers-color-scheme: light) {
  body {
    background: transparent;
    --back:#F6F3EC;
    color: #333;
    --front:#1A1815;
    --sun:#FFFA;
    --shadow:#EEE;
  }
}
@media (prefers-color-scheme: dark) {
  body {
    background: transparent;
    --back:#131210;
    color: #FFF;
    --front:#FFF;
    --sun:#000A;
    --shadow:#333;
  }
}
body{
  --primary:#F2B233;
  --primary-text:#1A1508;
}
</style>


<script source="/documenter.min.js">
<?= file_get_contents(__DIR__.'/documenter.min.js'); ?>
</script>

<script source="/Lang.js">
<?= file_get_contents(__DIR__.'/Lang.js'); ?>
</script>

<script source="/$Data.js">
<?= file_get_contents(__DIR__.'/$Data.js'); ?>
</script>

<script source="/app.js">
<?= file_get_contents(__DIR__.'/app.js'); ?>
</script>

<!--
<script src="https://cdn.topluyo.com/code/topluyo/nsfw-filter/v3/filter.min.js"></script>
-->
<!--<script src="https://topluyo.github.io/nsfw-filter/filter.js"></script>-->
<script source="/safe.js">
<?= file_get_contents(__DIR__.'/safe.js');  ?>
</script>
<style source="/safe.css">
<?= file_get_contents(__DIR__.'/safe.css'); ?>
</style>

<?php 
/*
<script source="/ping.js">
<?= file_get_contents(__DIR__.'/ping.js'); ?>
</script>
*/
?>

<script source="/peer.js">
<?= file_get_contents(__DIR__.'/peer.js'); ?>

<?php
// TURN yapilandirmasi JSON olarak cozulup kacislanmis sekilde gomulur;
// ham dosya icerigi </script> veya JS enjeksiyonuna yol acamaz.
$__turnRaw = @file_get_contents('/web/config/public.turn.json');
$__turnData = is_string($__turnRaw) ? json_decode($__turnRaw, true) : null;
$__turnJson = is_array($__turnData)
    ? json_encode($__turnData, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT)
    : 'null';
if (!is_string($__turnJson)) { $__turnJson = 'null'; }
?>
;Peer.SERVER = <?= $__turnJson ?>;


//Peer.SERVER.iceTransportPolicy="relay";
</script>


<script source="/medias.js">
<?= file_get_contents(__DIR__.'/medias.js'); ?>
</script>


<script>
const audioWorkletCode = `<?= file_get_contents(__DIR__."/audioWorklet.js"); ?>`
</script>

<script source="/connect.js">
<?= file_get_contents(__DIR__.'/connect.js'); ?>
</script>

<script source="/users.js">
<?= file_get_contents(__DIR__.'/users.js'); ?>
</script>
<script source="/users-window.js">
<?= file_get_contents(__DIR__.'/users-window.js'); ?>
</script>
<style source="/users-window.css">
<?= file_get_contents(__DIR__.'/users-window.css'); ?>
</style>
<script source="/settings-window.js">
<?= file_get_contents(__DIR__.'/settings-window.js'); ?>
</script>
<style source="/settings-window.css">
<?= file_get_contents(__DIR__.'/settings-window.css'); ?>
</style>

<script source="/modal.js">
<?= file_get_contents(__DIR__.'/modal.js'); ?>
</script>
<script source="/book.js">
<?= file_get_contents(__DIR__.'/book.js'); ?>
</script>
<style source="/book.css">
<?= file_get_contents(__DIR__.'/book.css') ?>
</style>
<script source="/apps.js">
<?= file_get_contents(__DIR__.'/apps.js'); ?>
</script>
<style source="/apps.css">
<?= file_get_contents(__DIR__.'/apps.css'); ?>
</style>

<style>
  [round]{width:1em;height:1em;object-fit:cover;border-radius:.25em;}
</style>


<script>


const UI = {
  toggle: {
    camera:function(){
      if(medias.activeCamera){
        medias.toggleCamera()
      }else{
        if($('#camera-options').style.display){
          $$('#options > *').map(function(e){e.style.display='none'});
          $('#camera-options').style.display=null;
        }else{
          $('#camera-options').style.display='none';
        }
      }
    },
    screen:function(){
      if(medias.activeScreen || medias.activeSound){
        medias.toggleScreen()
      }else{
        if($('#screen-options').style.display){
          $$('#options > *').map(function(e){e.style.display='none'});
          $('#screen-options').style.display=null;
        }else{
          $('#screen-options').style.display='none';
        }
      }
    },
    settings:function(){
      let modal = Modal("Ayarlar",SettingsWindow())
      Array.from(modal.querySelectorAll("[checkbox][active]")).map(e=>UpdateCheckbox(e))
      loadMicrophones(medias.rawMicrophoneTrack)
      //let content = modal.querySelector(".modal-content")
      //content.style.width = "calc(100% - 6em)";
      //content.style.maxWidth = "unset";
      //content.style.height = "calc(100% - 6em)";

      /*
      if($('#general-options').style.display){
        $$('#options > *').map(function(e){e.style.display='none'});
        $('#general-options').style.display=null;
      }else{
        $('#general-options').style.display='none';
      }
      */
    },
    users:function(){
      let modal = Modal("Odadakiler",UsersWindow())
      let content = modal.querySelector(".modal-content")
      content.style.width = "calc(100% - 6em)";
      content.style.maxWidth = "unset";
      content.style.height = "calc(100% - 6em)";
    }
  }
}


// Create a beep sound using the Web Audio API
function beep() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.type = 'square';  // Beep sound type
  oscillator.frequency.setValueAtTime(440, audioContext.currentTime);  // Frequency in Hz
  gainNode.gain.setValueAtTime(0.005, audioContext.currentTime);
  
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 2); // Stop after 2 seconds
}

</script>



<script>
function test(){
  if(medias.localTracks.length==0){
    navigator.mediaDevices.getUserMedia({ video: true }).then(stream=>{
      window.stream = stream
      window.track = stream.getVideoTracks()[0]
      medias.addTrack(track,stream)
    })
  }else{
    medias.removeTrackByIndex(0)
  }
}
</script>

<style>

  body:not(.show-camera-box) #videos .video:not(.minimize)[type='camera']{
    display:none;
  }
  body:not(.show-screen-box) #videos .video:not(.minimize)[type='screen']{
    display:none;
  }
  body:not(.show-microphone-box) #videos .video:not(.minimize)[type='microphone']{
    display:none;
  }
  body:not(.show-sound-box) #videos .video:not(.minimize)[type='sound']{
    display:none;
  }
  body:not(.show-app-box) #videos .video:not(.minimize)[type='app']{
    display:none;
  }
  body:not(.show-noise-box) #videos .video:not(.minimize)[type='noise']{
    display:none;
  }
</style>

<style source="/style.css">
<?= file_get_contents(__DIR__.'/style.css') ?>
</style>

<style source="/view.css">
<?= file_get_contents(__DIR__.'/view.css') ?>
</style>

<style source="/soundbar.css">
<?= file_get_contents(__DIR__.'/soundbar.css') ?>
</style>

<script source="/view.js">
<?= file_get_contents(__DIR__.'/view.js') ?>
</script>


<script>
documenter.when("img",function(){
  if(this.hasAttribute("onerror")) return
  this.onerror = ()=>{
    this.src='data:image/svg+xml;base64,CjxzdmcgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB2aWV3Qm94PSIwIDAgNTEyIDUxMiIgc3R5bGU9IndpZHRoOiAxMDAlO2hlaWdodDoxMDAlIj4KICA8cGF0aCBpZD0ibGVmdC1leWUtdXAiICAgY2xhc3M9ImV5ZSIgZD0ibTIxMCwxNzggbCAwLC02OCIgc3Ryb2tlLXdpZHRoPSIxOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2U9IiM4ODgiIGZpbGw9InRyYW5zcGFyZW50Ij48L3BhdGg+CiAgPHBhdGggaWQ9ImxlZnQtZXllLWRvd24iIGNsYXNzPSJleWUiIGQ9Im0yMTAsMTc4IGwgMCw2OCIgc3Ryb2tlLXdpZHRoPSIxOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2U9IiM4ODgiIGZpbGw9InRyYW5zcGFyZW50Ij48L3BhdGg+CgogIDxwYXRoIGlkPSJyaWdodC1leWUtdXAiICAgY2xhc3M9ImV5ZSIgZD0ibTMwMiwxNzggbCAwLC02OCIgc3Ryb2tlLXdpZHRoPSIxOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2U9IiM4ODgiIGZpbGw9InRyYW5zcGFyZW50Ij48L3BhdGg+CiAgPHBhdGggaWQ9InJpZ2h0LWV5ZS1kb3duIiBjbGFzcz0iZXllIiBkPSJtMzAyLDE3OCBsIDAsNjgiIHN0cm9rZS13aWR0aD0iMTgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlPSIjODg4IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9wYXRoPgoKICA8cGF0aCBjbGFzcz0ibW91bnRoIiBpZD0ibW91bnRoLXJpZ2h0IiBkPSJNIDI1NS4yOSA0MTEuOTI0NSBDIDI3Ni43NzMgNDExLjkyNDUgMjkzLjQzODYgNDA2LjYwNDkgMjk5Ljg1NTYgNDA0LjIwNTUgQyAzNDkuNzU5NCAzODUuNTEyNSAzODQuNjA2NSAzMzQuNjQxNSAzODguNjQyNyAyNzQuNjEiIHN0cm9rZS13aWR0aD0iMTgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlPSIjODg4IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9wYXRoPgogIDxwYXRoIGNsYXNzPSJtb3VudGgiIGlkPSJtb3VudGgtbGVmdCIgZD0iTTI1Ni42MTA2IDQxMS45MjQ1QzIzNS4xMjc2IDQxMS45MjQ1IDIxOC40NjIgNDA2LjYwNDkgMjEyLjA0NSA0MDQuMjA1NSAxNjIuMTQxMiAzODUuNTEyNSAxMjcuMjk0MSAzMzQuNjQxNSAxMjMuMjU3OSAyNzQuNjEiIHN0cm9rZS13aWR0aD0iMTgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlPSIjODg4IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9wYXRoPgo8L3N2Zz4KCgo=';
  }
})

documenter.when("[one]",function(){
  $$("[one='"+this.getAttribute("one")+"']").filter(e=>e!=this).map(e=>e.remove())
})
</script>


<script>
$Base.set("#general#microphone#filter","enabled");
</script>



<script>
window.addEventListener("message",function(event){
  if(event.data.theme){
    document.documentElement.classList = event.data.theme
  }
})
</script>







<body flex-y $safe-mode="#general#nsfw#filter" class="show-camera-box show-screen-box x-show-microphone-box x-show-sound-box show-app-box show-noise-box">
  <div id="users" hide-top flex-cx center gap></div>
  <div id="videos"></div>
  <div id="messages" style="white-spaces:pre"></div>
  <div id="bitrates" flex-x center gap muted padding>
    <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M440-647 244-451q-12 12-28 11.5T188-452q-11-12-11.5-28t11.5-28l264-264q6-6 13-8.5t15-2.5q8 0 15 2.5t13 8.5l264 264q11 11 11 27.5T772-452q-12 12-28.5 12T715-452L520-647v447q0 17-11.5 28.5T480-160q-17 0-28.5-11.5T440-200v-447Z"/></svg> 
    <b base-html='#upload-bitrate'></b>
    <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M440-313v-447q0-17 11.5-28.5T480-800q17 0 28.5 11.5T520-760v447l196-196q12-12 28-11.5t28 12.5q11 12 11.5 28T772-452L508-188q-6 6-13 8.5t-15 2.5q-8 0-15-2.5t-13-8.5L188-452q-11-11-11-27.5t11-28.5q12-12 28.5-12t28.5 12l195 195Z"/></svg>
    <b base-html='#download-bitrate'></b>
  </div>
</body>

<div id="buttons" hide-bottom>
  <div id="options" style="font-size:.8em;">
    <div id="screen-options" options-panel style="display:none;" padding>
      <div flex-x center gap>


        <style>
          [share-screen-video]:not([active])+div{display:none}
          [share-screen-audio]:not([active]) + [share-screen-video]:not([active]) + div + div + div{
            display:none;
          }
        </style>

        <div id="ContextMenuScreenSize" style="display:none;width:8em;padding-bottom:.5em;">
          <div class="context-menu" style="min-width:unset;width:100%;margin:0">
            <div class="context-menu-item" onclick="Components.Book.hide();$('[screen-size-value]').innerHTML='4K'">
              <div documenter-icon='4k'></div>
              4K
            </div>
            <div class="context-menu-item" onclick="Components.Book.hide();$('[screen-size-value]').innerHTML='1080p'">
              <div documenter-icon='fhd'></div>
              1080p
            </div>
            <div class="context-menu-item" onclick="Components.Book.hide();$('[screen-size-value]').innerHTML='720p'">
              <div documenter-icon='hd'></div>
              720p
            </div>
            <div class="context-menu-item" onclick="Components.Book.hide();$('[screen-size-value]').innerHTML='480p'">
              <div documenter-icon='sd'></div>
              480p
            </div>
          </div>
        </div>

        <div padding down over select active share-screen-audio documenter-icon="speaker" onclick="this.toggleAttribute('active')"></div>
        +
        <div padding down over select active share-screen-video documenter-icon="screen"  onclick="this.toggleAttribute('active')"></div>
        <div down over select style="width:8em;" flex-x gap padding onclick="Components.Book.show(this,$('#ContextMenuScreenSize'))">
          <div documenter-icon="aspect ratio"></div>
          <div space screen-size-value>1080p</div>
          <div documenter-icon="down"></div>
        </div>




        <div id="ContextMenuScreenTargets" style="display:none;width:8em;padding-bottom:.5em;">
          <div class="context-menu" style="min-width:unset;width:100%;margin:0">
            <div class="context-menu-item" onclick="Components.Book.hide();$('[screen-targets]').innerHTML=this.innerHTML;$('[screen-targets]').targets=''">
              <div documenter-icon="group"></div>
              Herkes
            </div>
          </div>
        </div> 
        <script>
          MESSAGE.on(">signal/room", function(data){
            let html = `<div class="context-menu-item" onclick="Components.Book.hide();$('[screen-targets]').innerHTML=this.innerHTML;$('[screen-targets]').targets=''">
              <div documenter-icon="group"></div>
              ${Lang("everyone")}
            </div>`
            html += Object.values(MESSAGE.$$users).map(e=>{
              return `<div class="context-menu-item" style="overflow: hidden;text-overflow: ellipsis;gap: .5em;padding: .5em;" 
                onclick="Components.Book.hide();$('[screen-targets]').innerHTML=this.innerHTML;$('[screen-targets]').targets = ${e.id}">
                <img round src='${e.image}'> 
                <div style="white-space: pre;">${e.name || Lang('guest')}</div>
              </div>`
            }).join("")
            $("#ContextMenuScreenTargets .context-menu").innerHTML = html
          })
        </script>
        <div down over select style="width:8em;" flex-x gap padding onclick="Components.Book.show(this,$('#ContextMenuScreenTargets'))">
          <div space screen-targets flex-x center gap style="overflow:hidden">
            <div documenter-icon="group"></div>
            Herkes
          </div>
          <div documenter-icon="down"></div>
        </div>

        <div space></div>
        <div padding down over select documenter-icon="play arrow" onclick="
          medias.toggleScreen({
            video:$('[share-screen-video]').hasAttribute('active') ? $('[screen-size-value]').innerText : false, 
            audio:$('[share-screen-audio]').hasAttribute('active')
          },($('[screen-targets]').targets || '').toString().split(',').filter(e=>e.trim()).map(e=>parseInt(e)) );
          $('#screen-options').style.display='none';
        "></div>
        
      </div>
    </div> <!-- screen-options -->

    <div id="camera-options" options-panel style="display:none;" padding>
      <div flex-x center gap>

        <div id="ContextMenuCameraSize" style="display:none;width:8em;padding-bottom:.5em;">
          <div class="context-menu" style="min-width:unset;width:100%;margin:0">
            <div class="context-menu-item" onclick="Components.Book.hide();$('[camera-size-value]').innerHTML='4K'"><div documenter-icon='4k'></div>4K</div>
            <div class="context-menu-item" onclick="Components.Book.hide();$('[camera-size-value]').innerHTML='1080p'"><div documenter-icon='fhd'></div>1080p</div>
            <div class="context-menu-item" onclick="Components.Book.hide();$('[camera-size-value]').innerHTML='720p'"><div documenter-icon='hd'></div>720p</div>
            <div class="context-menu-item" onclick="Components.Book.hide();$('[camera-size-value]').innerHTML='480p'"><div documenter-icon='sd'></div>480p</div>
            <div class="context-menu-item" onclick="Components.Book.hide();$('[camera-size-value]').innerHTML='320p'"><div documenter-icon='sd'></div>320p</div>
            <div class="context-menu-item" onclick="Components.Book.hide();$('[camera-size-value]').innerHTML='240p'"><div documenter-icon='sd'></div>240p</div>
          </div>
        </div>

        <div down over select style="width:8em;" flex-x gap padding onclick="Components.Book.show(this,$('#ContextMenuCameraSize'))">
          <div documenter-icon="aspect ratio"></div>
          <div space camera-size-value>240p</div>
          <div documenter-icon="down"></div>
        </div>


        <div id="ContextMenuCameraTargets" style="display:none;width:8em;padding-bottom:.5em;">
          <div class="context-menu" style="min-width:unset;width:100%;margin:0">
            <div class="context-menu-item" onclick="Components.Book.hide();$('[camera-targets]').innerHTML=this.innerHTML;$('[camera-targets]').targets=''">
              <div documenter-icon="group"></div>
              Herkes
            </div>
          </div>
        </div> 
        
        <script>
          MESSAGE.on(">signal/room", function(data){
            let html = `<div class="context-menu-item" onclick="Components.Book.hide();$('[camera-targets]').innerHTML=this.innerHTML;$('[camera-targets]').targets=''">
              <div documenter-icon="group"></div>
              ${Lang("everyone")}
            </div>`
            html += Object.values(MESSAGE.$$users).map(e=>{
              return `<div class="context-menu-item" style="overflow: hidden;text-overflow: ellipsis;gap: .5em;padding: .5em;" 
                onclick="Components.Book.hide();$('[camera-targets]').innerHTML=this.innerHTML;$('[camera-targets]').targets = ${e.id}">
                <img round src='${e.image}'> 
                <div style="white-space: pre;">${e.name || Lang('guest')}</div>
              </div>`
            }).join("")
            $("#ContextMenuCameraTargets .context-menu").innerHTML = html
          })
        </script>

        <div down over select style="width:8em;" flex-x gap padding onclick="Components.Book.show(this,$('#ContextMenuCameraTargets'))">
          <div space camera-targets flex-x center gap style="overflow:hidden">
            <div documenter-icon="group"></div>
            Herkes
          </div>
          <div documenter-icon="down"></div>
        </div>


        <div space></div>
        <div padding down over select documenter-icon="play arrow" onclick="
          medias.toggleCamera({ video: $('[camera-size-value]').innerText }, [parseInt($('[camera-targets]').targets)].filter(e=>!isNaN(e)) );
          $('#camera-options').style.display='none';
        "></div>
        
      </div>
    </div> <!-- camera-options -->

    <div id="general-options" options-panel style="display:none;" padding>
      
    </div> <!-- general-options -->
  </div>

  
  <div id="mini-buttons" flex-cx gap>

    <div resize-button down over padding onclick="MESSAGE.up('resize')" style="position: fixed;left: .5em;top: .25em;">
      <div documenter-icon="resize"></div>
    </div>

    <div screen-button $active="#screen" down over padding onclick="UI.toggle.screen()">
      <div documenter-icon="screen"></div>
    </div>

    <div camera-button $active="#camera" down over padding shortcut-toggle="shortcut.camera.toggle" onclick="UI.toggle.camera()">


      <!--<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M880-260 720-420v67l-80-80v-287H353l-80-80h367q33 0 56.5 23.5T720-720v180l160-160v440ZM822-26 26-822l56-56L878-82l-56 56ZM498-575ZM382-464ZM160-800l80 80h-80v480h480v-80l80 80q0 33-23.5 56.5T640-160H160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800Z"></path></svg>-->
      <!--<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h480q33 0 56.5 23.5T720-720v180l160-160v440L720-420v180q0 33-23.5 56.5T640-160H160Zm0-80h480v-480H160v480Zm0 0v-480 480Z"></path></svg>-->
      <div documenter-icon="camera"></div>
    </div>

    <div microphone-button $active="#microphone" down over padding onclick="medias.toggleMicrophone()" shortcut-toggle="shortcut.microphone.toggle">
      <!--<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="m710-362-58-58q14-23 21-48t7-52h80q0 44-13 83.5T710-362ZM480-594Zm112 112-72-72v-206q0-17-11.5-28.5T480-800q-17 0-28.5 11.5T440-760v126l-80-80v-46q0-50 35-85t85-35q50 0 85 35t35 85v240q0 11-2.5 20t-5.5 18ZM440-120v-123q-104-14-172-93t-68-184h80q0 83 57.5 141.5T480-320q34 0 64.5-10.5T600-360l57 57q-29 23-63.5 39T520-243v123h-80Zm352 64L56-792l56-56 736 736-56 56Z"></path></svg>-->
      <!--<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M480-400q-50 0-85-35t-35-85v-240q0-50 35-85t85-35q50 0 85 35t35 85v240q0 50-35 85t-85 35Zm0-240Zm-40 520v-123q-104-14-172-93t-68-184h80q0 83 58.5 141.5T480-320q83 0 141.5-58.5T680-520h80q0 105-68 184t-172 93v123h-80Zm40-360q17 0 28.5-11.5T520-520v-240q0-17-11.5-28.5T480-800q-17 0-28.5 11.5T440-760v240q0 17 11.5 28.5T480-480Z"></path></svg>-->
      <div documenter-icon="microphone"></div>
    </div>
    <div speaker-button $active="#speaker" down over padding onclick="medias.volume = medias.volume==0 ? 1 : 0; medias.toggleSpeaker()" shortcut-toggle="shortcut.speaker.toggle">
      <!--<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M792-56 671-177q-25 16-53 27.5T560-131v-82q14-5 27.5-10t25.5-12L480-368v208L280-360H120v-240h128L56-792l56-56 736 736-56 56Zm-8-232-58-58q17-31 25.5-65t8.5-70q0-94-55-168T560-749v-82q124 28 202 125.5T840-481q0 53-14.5 102T784-288ZM650-422l-90-90v-130q47 22 73.5 66t26.5 96q0 15-2.5 29.5T650-422ZM480-592 376-696l104-104v208Zm-80 238v-94l-72-72H200v80h114l86 86Zm-36-130Z"></path></svg>-->
      <!--<svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M560-131v-82q90-26 145-100t55-168q0-94-55-168T560-749v-82q124 28 202 125.5T840-481q0 127-78 224.5T560-131ZM120-360v-240h160l200-200v640L280-360H120Zm440 40v-322q47 22 73.5 66t26.5 96q0 51-26.5 94.5T560-320ZM400-606l-86 86H200v80h114l86 86v-252ZM300-480Z"></path></svg>-->
      <div documenter-icon="speaker"></div>
      <div id="please-enable-speaker-hint" onclick="this.remove()"> Sesi Buradan Açabilirsiniz </div>
    </div>


    
    <div id="ContextMenuApplication" style="display:none;width:8em;padding-bottom:.5em;">
      <div class="context-menu" style="min-width:unset;width:100%;margin:0">
        
        <div class="context-menu-item" onclick="Components.Book.hide();Apps.create.link('https://apps.topluyo.com/812')">
          <img src="https://cdn.topluyo.com/posts/1-009c236a41c7.webp" style="width:24px;height:24px;object-fit:cover;">
          Futbolluyo
        </div>
        <div class="context-menu-item" onclick="Components.Book.hide();Apps.create.link('https://apps.topluyo.com/811')">
          <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/TRT_1_logo_%282012-2021%29.png/330px-TRT_1_logo_%282012-2021%29.png" style="width:24px;height:24px;object-fit:contain;">
          TV
        </div>
        
        <div class="context-menu-item" onclick="Components.Book.hide();Apps.create.link('https://topluyo.github.io/TopluyoAPP/examples/izletiyo/index.html')">
          <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#EA3323"><path d="M491-600h285q-27-69-82.5-118.5T566-788l-92 158q-6 10 0 20t17 10Zm-144 50q6 10 17 10t17-10l143-246q-11-2-22-3t-22-1q-66 0-123 25t-101 67l91 158ZM170-400h183q11 0 17.5-10t.5-20L228-676q-32 41-50 90.5T160-480q0 21 2.5 40.5T170-400Zm224 228 91-158q6-10-.5-20T467-360H184q27 69 82.5 118.5T394-172Zm86 12q66 0 123-25t101-67l-91-158q-6-10-17-10t-17 10L436-164q11 2 21.5 3t22.5 1Zm252-124q32-41 50-90.5T800-480q0-21-2.5-40.5T790-560H607q-11 0-17.5 10t-.5 20l143 246ZM480-480Zm0 400q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 31.5-155.5t86-127Q252-817 325-848.5T480-880q83 0 155.5 31.5t127 86q54.5 54.5 86 127T880-480q0 82-31.5 155t-86 127.5q-54.5 54.5-127 86T480-80Z"/></svg>
          İzletiyo
        </div>
        <div class="context-menu-item" onclick="Components.Book.hide();Apps.create.link('https://topluyo.github.io/TopluyoAPP/examples/TopluyoRadyo')">
          <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#97F"><path d="M160-80q-33 0-56.5-23.5T80-160v-480q0-25 13.5-45t36.5-29l473-193q14-5 27.5.5T649-887q5 14-.5 27.5T629-841L332-720h468q33 0 56.5 23.5T880-640v480q0 33-23.5 56.5T800-80H160Zm0-80h640v-280H160v280Zm231-69q29-29 29-71t-29-71q-29-29-71-29t-71 29q-29 29-29 71t29 71q29 29 71 29t71-29ZM160-520h480v-40q0-17 11.5-28.5T680-600q17 0 28.5 11.5T720-560v40h80v-120H160v120Zm0 360v-280 280Z"/></svg>
          Ses Efektleri
        </div>
        <!--
        <div class="context-menu-item" onclick="Components.Book.hide();Apps.create.link('youtube-video')">
          <div documenter-icon="youtube"></div> Music
        </div>
        <div class="context-menu-item" onclick="Components.Book.hide();Apps.create.link('youtube-video')">
          <div documenter-icon="youtube"></div> TV
        </div>
        -->
        <div class="context-menu-item" onclick="Components.Book.hide();Apps.create.link(prompt('link?'))">
          <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M280-280q-83 0-141.5-58.5T80-480q0-83 58.5-141.5T280-680h120q17 0 28.5 11.5T440-640q0 17-11.5 28.5T400-600H280q-50 0-85 35t-35 85q0 50 35 85t85 35h120q17 0 28.5 11.5T440-320q0 17-11.5 28.5T400-280H280Zm80-160q-17 0-28.5-11.5T320-480q0-17 11.5-28.5T360-520h240q17 0 28.5 11.5T640-480q0 17-11.5 28.5T600-440H360Zm200 160q-17 0-28.5-11.5T520-320q0-17 11.5-28.5T560-360h120q50 0 85-35t35-85q0-50-35-85t-85-35H560q-17 0-28.5-11.5T520-640q0-17 11.5-28.5T560-680h120q83 0 141.5 58.5T880-480q0 83-58.5 141.5T680-280H560Z"/></svg>
          Link
        </div>
      </div>
    </div>
    
    <div plus-button down over padding onclick="Components.Book.show(this,$('#ContextMenuApplication'))" style="background: radial-gradient(circle at top left, #F2B233 0%, transparent 80%), radial-gradient(circle at bottom right, #D99A1B 0%, transparent 80%);color:#1A1508;">
      <div documenter-icon="plus"></div>
    </div>

    <div group-button down over padding onclick="UI.toggle.users()">
      <div documenter-icon="group"></div>
    </div>

    <div settings-button down over padding onclick="UI.toggle.settings()">
      <div documenter-icon="settings"></div>
    </div>

    <div exit-button down over padding onclick="MESSAGE.up('exit')" style="background:#F44;color:#FFF;">
      <div documenter-icon="exit"></div>
    </div>

  </div>
</div>
</body>

<script>
let lastHideTimeout = null
window.addEventListener("pointermove",function(){
  document.body.classList.remove("hide-panels")
  if(lastHideTimeout) clearInterval(lastHideTimeout)
  lastHideTimeout = setTimeout(e=>{ document.body.classList.add("hide-panels") },5400)
})
window.addEventListener("pointerdown",function(){
  document.body.classList.remove("hide-panels")
  if(lastHideTimeout) clearInterval(lastHideTimeout)
  lastHideTimeout = setTimeout(e=>{ document.body.classList.add("hide-panels") },5400)
})
</script>
