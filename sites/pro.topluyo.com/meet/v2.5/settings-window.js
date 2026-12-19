function SettingsWindow(){
  let _ = `
    <div flex-y gap>

      <!--<div muted style='font-weight:bold'>SES AYARLARI</div>-->

      <div muted style='font-size:.7em;font-weight:bold;margin-top: 1em;margin-bottom: -.3em;' flex-x center gap>
        <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M192-680q-15-17-23.5-37t-8.5-43q0-50 35-85t85-35q50 0 85 35t35 85q0 23-8.5 43T368-680H192ZM400-80q-66 0-113-47t-47-113h-4q-16 0-27-10.5T196-276l-32-320q-2-18 10-31t30-13h152q18 0 30 13t10 31l-32 320q-2 15-13 25.5T324-240h-4q0 33 23.5 56.5T400-160q33 0 56.5-23.5T480-240v-480q0-66 47-113t113-47q66 0 113 47t47 113v600q0 17-11.5 28.5T760-80q-17 0-28.5-11.5T720-120v-600q0-33-23.5-56.5T640-800q-33 0-56.5 23.5T560-720v480q0 66-47 113T400-80ZM272-320h16l24-240h-64l24 240Zm16-240h-40 64-24Z"/></svg>
        MİKROFON SEÇİMİ
      </div>
      <div flex-x gap center style="font-size:.8em">
        <select w-100 id="microphoneSelect" style="font-family: inherit;padding: .5em;border: none;outline: none;height:2em;box-sizing: content-box;flex:1;background: var(--shadow);font-size:1em;">
          <option value="">Mikrofon Seçiniz</option>
        </select>
      <div r-100 id="microphoneSelect-Volume" base-on="#${MESSAGE.user.id.toString()}#microphone#volume" base-call="this.style.setProperty('--volume',$Base.get('#${MESSAGE.user.id.toString()}#microphone#volume') )">
        <div></div>
      </div>
      
      </div>
      <style>
        #microphoneSelect-Volume div{
          width:100%;
          clip-path: inset(0 calc((1 - var(--volume)) * 100%) 0 0);
          height: 100%;

          background: linear-gradient(to right,
              #22c55e 0%,
              #22c55e 70%,      /* 1-7 Yeşil */

              #eab308 70%,
              #eab308 80%,      /* 8 Sarı */

              #ef4444 80%,
              #ef4444 100%      /* 9-10 Kırmızı */
          );

          /* Çubukları oluştur */
          -webkit-mask: repeating-linear-gradient(
              to right,
              #000 0 calc(10% - 3px),
              transparent calc(10% - 3px) 10%
          );

          mask: repeating-linear-gradient(
              to right,
              #000 0 calc(10% - 3px),
              transparent calc(10% - 3px) 10%
          );
      }

      [w-100]{
        width:calc(100% - 120px - 1em);
        max-width:calc(100% - 120px - 1em);
        min-width:calc(100% - 120px - 1em);
        background:var(--light);
        font-size:.8rem;
        height:2rem;
        padding: .25rem .5em;
        box-sizing: content-box;
        border-radius:.5rem;
      }
      [r-100]{
        width:100px;
        background: var(--shadow);
        height:2rem;
        padding: .25rem .5em;
        box-sizing: content-box;
        border-radius:.5rem;
      }
      </style>

      <div muted style='font-size:.7em;font-weight:bold;margin-top: 1em;margin-bottom: -.3em;' flex-x center gap>
        <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M40-320v-23q0-59 57-78t103-19q46 0 103 19t57 78v23H40Zm160-160q-33 0-56.5-23.5T120-560q0-33 23.5-56.5T200-640q33 0 56.5 23.5T280-560q0 33-23.5 56.5T200-480Zm187 57q-12 0-21-9t-9-21q0-6 9-21 8-10 11-22t3-24q0-12-3-23.5T366-565q-4-5-6.5-10.5T357-587q0-13 8.5-21.5T387-617q8 0 14.5 4.5T413-602q13 18 20 39t7 43q0 22-7 42.5T413-438q-5 6-11.5 10.5T387-423Zm85 86q-13 0-22-8.5t-9-21.5q0-6 2.5-11.5T450-389q25-28 37.5-62t12.5-69q0-35-12.5-68.5T450-650q-4-5-6.5-10t-2.5-11q0-13 8.5-22t21.5-9q7 0 13 3t11 8q33 37 49 81t16 90q0 46-16.5 90.5T495-348q-5 5-10.5 8t-12.5 3Zm128 17v-23q0-59 57-78t103-19q46 0 103 19t57 78v23H600Zm160-160q-33 0-56.5-23.5T680-560q0-33 23.5-56.5T760-640q33 0 56.5 23.5T840-560q0 33-23.5 56.5T760-480Z"/></svg>
        SES FİLTRESİ
      </div>
      <div flex-x center gap>
        <div flex-x w-100 center gap padding down over checkbox active="${$Base.get('#general#microphone#filter')}" \$active="#general#microphone#filter" onclick="medias.toggleFilterMicrophone();UpdateCheckbox(this);">
          <div checkbox-icon></div>
          <div flex-y>
            <div flex-x center gap>
              Ses Filtresi
            </div>
            <div muted>Dip sesi engeller.</div>
          </div>
        </div>
        <div r-100 flex-y style='gap: .4rem;'>
          <div flex-x muted>
            <div muted>Eşik</div>
            <space></space>
            <div muted id="microphoneWorkletNode-port-threshold">${parseFloat(localStorage.getItem('microphoneWorkletNode.port.threshold') || 0.03)}</div>
          </div>
          <input type='range' min='0.01' max='0.09' step='0.01' value="${parseFloat(localStorage.getItem('microphoneWorkletNode.port.threshold') || 0.03)}"
            style="width:100%;"
            oninput="
              localStorage.setItem('microphoneWorkletNode.port.threshold',this.value);
              $('#microphoneWorkletNode-port-threshold').textContent = localStorage.getItem('microphoneWorkletNode.port.threshold',this.value);
              medias.microphoneWorkletNode.port.postMessage({ threshold: parseFloat(localStorage.getItem('microphoneWorkletNode.port.threshold') || 0.03) });
            "
          >
        </div>
      </div>



      <div muted style='font-size:.7em;font-weight:bold;margin-top: 1em;margin-bottom: -.3em;' flex-x center gap ShowElectron>
        <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm0-80h640v-480H160v480Zm0 0v-480 480Zm140-40h360q25 0 42.5-17.5T720-340q0-25-17.5-42.5T660-400H300q-25 0-42.5 17.5T240-340q0 25 17.5 42.5T300-280Z"/></svg>
        BAS-KONUŞ
      </div>
      <div flex-x center gap ShowElectron>
        <div flex-x w-100 center gap padding down over checkbox active="${$Base.get('#general#microphone#push-to-talk')}" \$active="#general#microphone#push-to-talk" onclick="medias.togglePushToTalk();UpdateCheckbox(this);">
          <div checkbox-icon></div>
          <div flex-y>
            <div flex-x center gap>
              Bas-Konuş
            </div>
            <div muted>Değiştirmek için: Ayarlar > Kısayollar</div>
          </div>
        </div>
        <div r-100 flex-cx gap active="${$Base.get('#general#microphone#push-to-talk-active')}" \$active="#general#microphone#push-to-talk-active">
          <div muted>Kısayol:</div>
          <div>${KeyToString(localStorage.getItem('Electron.SetPTTKey.Value') || 71)}</div>
        </div>
      </div>

      <!--
      <div flex-x center gap padding down over checkbox active="${$Base.get('#general#nsfw#filter')}" \$active="#general#nsfw#filter" onclick="ToggleNsfwFilter();UpdateCheckbox(this);">
        <div checkbox-icon></div>
        <div flex-y>
          <div flex-x center gap>
            <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor"><path d="M360-280h240v-80H440v-80h160v-80H440v-80h160v-80H360v400ZM200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm0-560v560-560Z"/></svg>
            NSFW Filtresi:
          </div>
          <div muted>Cinsel içerik tespit ettiği zaman görüntüyü bulanıklaştırır.</div>
        </div>
      </div>
      -->




      <style>  
        /*********** Baseline, reset styles ***********/
input[type="range"] {
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
  width: 25rem;
}

/* Removes default focus */
input[type="range"]:focus {
  outline: none;
}

/******** Chrome, Safari, Opera and Edge Chromium styles ********/
/* slider track */
input[type="range"]::-webkit-slider-runnable-track {
  background-color: #d9d9d9;
  border-radius: 0.5rem;
  height: 0.5rem;
}

/* slider thumb */
input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none; /* Override default look */
  appearance: none;
  margin-top: -4px; /* Centers thumb on the track */
  background-color: #F2B233;
  border-radius: 0.5rem;
  height: 1rem;
  width: 1rem;
}

input[type="range"]:focus::-webkit-slider-thumb {
  x-outline: 3px solid #F2B233;
  x-outline-offset: 0.05rem;
}

/*********** Firefox styles ***********/
/* slider track */
input[type="range"]::-moz-range-track {
  background-color: #d9d9d9;
  border-radius: 0.5rem;
  height: 0.5rem;
}

/* slider thumb */
input[type="range"]::-moz-range-thumb {
  background-color: #F2B233;
  border: none; /*Removes extra border that FF applies*/
  border-radius: 0.5rem;
  height: 1rem;
  width: 1rem;
}

input[type="range"]:focus::-moz-range-thumb{
  x-outline: 3px solid #F2B233;
  x-outline-offset: 0.05rem;
}
      </style>
    </div>



      
  `


  return _
}

$Base.set("#general#microphone#push-to-talk",localStorage.getItem("#general#microphone#push-to-talk"))


function UpdateCheckbox(el){
  let isActive = el.getAttribute("active")=="null" ? false : true;
  let icon = isActive ? documenter.icons["checkbox-true"] : documenter.icons["checkbox-false"]
  el.querySelector("[checkbox-icon]").innerHTML = icon
}



async function loadMicrophones(currentTrack) {
  const devices = await navigator.mediaDevices.enumerateDevices();
  const microphones = devices.filter(d => d.kind === "audioinput");
  const currentDeviceId = currentTrack?.getSettings().deviceId;
  const select = document.getElementById("microphoneSelect");
  select.innerHTML = "";
  microphones.forEach((mic, index) => {
    const option = document.createElement("option");
    option.value = mic.deviceId;
    option.textContent = mic.label || `Mikrofon ${index + 1}`;
    if (mic.deviceId === currentDeviceId) {
      option.selected = true;
    }
    select.appendChild(option);
  });
}


documenter.on("change","#microphoneSelect", async function () {
  console.log("change mic",this.value)
  await medias.changeMicrophone(this.value);
});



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
