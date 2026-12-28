function substr(str,start,end=null){return str.substr(start,end);};function concat(...s){ return s.join("");};function length($_){return $_.length;}; $Rendex = {}; $String={}
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Base.html
$Rendex["Base"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Base"];
let _ = "";
_ += `<div markdown padding-1>\n`;
_ += `# $Base  \n`;
_ += `\`\`\`md\n`;
_ += `$Base.list  (pattern)   ->   [ [key,value], ... ]\n`;
_ += `$Base.on    (pattern, function(source,parameters,oldValue,newValue))\n`;
_ += `$Base.ondel (pattern, function(source,parameters,oldValue))\n`;
_ += `\`\`\`\n`;

_ += `# $Base.list(pattern)\n`;
_ += `List key and values\n`;
_ += `\`\`\`js\n`;
_ += `$Base.list("path._").map(e=>{\n`;
_ += `  console.log(e[0],"is",e[1])\n`;
_ += `})\n`;
_ += `\`\`\`\n`;

_ += `# $Base.ondel(pattern, function(source,parameters,oldValue))\n`;
_ += `\`\`\`\n`;
_ += `$Base.ondel("path._", function(source,parameters,oldValue){\n`;
_ += `  console.log(parameters[0])\n`;
_ += `})\n`;
_ += `\`\`\`\n`;
_ += `# $Base.on(pattern, function(source,parameters,oldValue,newValue))\n`;

_ += `Belirtilen \`pattern\` ile eşleşen event’leri dinler ve eşleşme olduğunda \`handler\` fonksiyonunu çalıştırır.\n`;

_ += `## Handler Parametreleri\n`;

_ += `+ **source** → Event’i tetikleyen kaynak (socket, client, service vb.)\n`;
_ += `+ **parameters** → Pattern’den parse edilen parametreler\n`;
_ += `+ **oldValue** → Önceki değer\n`;
_ += `+ **newValue** → Yeni değer\n`;

_ += `## Kullanım\n`;

_ += `## \`.\` ve \`/\` Aynıdır\n`;
_ += `Aşağıdaki iki kullanım eşdeğerdir:\n`;
_ += `\`\`\`js\n`;
_ += `$Base.on("system.user.1", handler)\n`;
_ += `$Base.on("system/user/1", handler)\n`;
_ += `\`\`\`\n`;

_ += `## \`\`_\`\` Bölümü Yakala\n`;
_ += `\`\`\`\n`;
_ += `$Base.on("user._.profile", function(source, params, oldValue, newValue) {\n`;
_ += `  console.log(params[0])\n`;
_ += `})\n`;
_ += `\`\`\`\n`;

_ += `## \`:key\` Bölümü isimle ve yakala\n`;
_ += `\`\`\`js\n`;
_ += `$Base.on("group/:group_id/user/:user_id", function(source, params, oldValue, newValue) {\n`;
_ += `  console.log(source, "değeri değişti", oldValue, newValue)\n`;
_ += `  console.log(params.group_id)\n`;
_ += `  console.log(params.user_id)\n`;
_ += `})\n`;
_ += `\`\`\`\n`;

_ += `## \`\`*\`\` Geriye Kalanı Yakalara\n`;
_ += `\`\`\`js\n`;
_ += `$Base.on("files.*", function(source, params, oldValue, newValue) {\n`;
_ += `  console.log(params[0])\n`;
_ += `})\n`;
_ += `\`\`\`\n`;



_ += `# [on-call-xxx="SOURCE -> ACTION"]\n`;
_ += `\`\`\`\n`;
_ += `<div on-call="member.background -> this.style.setProperty('-image',value)"></div>\n`;
_ += `\`\`\`\n`;


_ += `# HTML Özellikleri\n`;

_ += `## (on)="path -> event"\n`;
_ += `Bu özellik başlangıçta ve değişiklik olduğunda tetiklenir.\n`;

_ += `\`\`\`\n`;
_ += `&lt;div (on)="member.background -> this.style.setProperty('-image',value)">&lt;/div>\n`;
_ += `\`\`\`\n`;


_ += `# Gereklilikler Düşünceler\n`;

_ += `\`\`\`md\n`;
_ += `Değişiklik olduktan sonra\n`;
_ += `div (on)     = "groups.1.style -> this.innerText=d('groups.1.style') " \n`;
_ += `Balangıçta ve değişiklik olduktan sonra\n`;
_ += `div ((on))     = "groups.1.style -> this.innerText=d('groups.1.style') " \n`;
_ += `İçerik değişirse html'yi değiştir\n`;
_ += `div [html]   = "groups.1.id"\n`;
_ += `Başlangıçta ve içerik değişirse html'yi değiştir\n`;
_ += `div [[html]]   = "groups.1.id"\n`;


_ += `Burası düşünülecek\n`;
_ += `div [style]  = "groups.1.style"\n`;
_ += `div (rendex) = "groups -> Groups -> id"\n`;
_ += `\`\`\`\n`;



_ += `</div>\n`;



;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/!/App.html
$Rendex["App"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["App"];
let _ = "";



;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/!Api/Api.html
$Rendex["Api"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Api"];
let _ = "";
_ += `<div padding markdown>\n`;
_ += `  ${ $String['App_API'] }\n`;
_ += `</div>\n`;

































;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/!Api/Api.html -> App_API 
$String["App_API"] = `# Application API
**&gt;** char is using for sending message to iframe
**&lt;** char is using for sending up to topluyo 
\`\`\`js
const APP = {}
APP._events = [];
APP.on = function(action,event){ APP._events.push({action,event}) }
window.addEventListener('message', (event)=>{
  if (!event.origin.endsWith("topluyo.com")) return;
  let data = (event.data)
  if(data.action){
    APP._events.filter(e=&gt; e.action==data.action ).map(e=&gt;e.event(data.parameters))
  }
})
APP.up = function(action,parameters){
  let data = {action,parameters,url:location.href}
  window.parent.postMessage(data,"https://topluyo.com")
  window.parent.postMessage(data,"https://alfa.topluyo.com")
  window.parent.postMessage(data,"https://app.topluyo.com")
}
\`\`\`
## &lt;post/list
\`\`\`
APP.up("&lt;post/list")  // sending up post list
\`\`\`
## &gt;post/list
\`\`\`
APP.on("&gt;post/list", function(posts){
  console.log(posts)
})  // getting list
\`\`\`
## &lt;post/add
\`\`\`js
APP.up("&lt;post/add",{text:"Hello!"})  // sending up post add
\`\`\`
## &gt;post/list-
Removed a item in realtime
\`\`\`js
APP.on("&lt;post/list-",function(id){
  console.log(id,"item removed")
})
\`\`\`
## &gt;post/list+
Added a item in realtime
\`\`\`js
APP.on("&lt;post/list+",function(post){
  console.log("new item", post)
})
\`\`\`
## &lt;signal/join
Join Signal Server
\`\`\`js
  APP.up("&lt;signal/join")
\`\`\`
## &gt;signal/hash
You are joined signal and your hash code
\`\`\`js
APP.on("&gt;signal/hash",function(hash){
  console.log(hash)
})
\`\`\`
## &lt;signal/room
Request room users
\`\`\`js
APP.up("&lt;signal/join")
\`\`\`
## &gt;signal/room
Response users in room
\`\`\`js
APP.on("&gt;signal/hash",function(users){
  users.map(user=>{
    let user_image = user.image
    let user_id    = user.id
    let user_name  = user.name
    let user_nick  = user.nick
    let user_hash  = user.hash
  })
})
\`\`\`
## &lt;signal/broadcast
Send broadcast to message
\`\`\`js
APP.up("&lt;signal/broadcast", "hello")
\`\`\`
## &gt;signal/broadcast
On income broadcast message
\`\`\`js
APP.on("&gt;signal/broadcast", function(message){
  console.log(message)
})
\`\`\`
## &lt;signal/direct [HASH]
Send direct to message
\`\`\`js
APP.up("&lt;signal/direct/ XXXXXXXXXXXXXXXXXXXXXXX", "hello")
\`\`\`
## &gt;signal/direct
On income direct message
\`\`\`js
APP.on("&gt;signal/direct", function(message){
  console.log(message)
})
\`\`\`
# Standart CSS 
\`\`\`css
@import url('https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&display=swap');
body{
  font-family: "Nunito", system-ui;
  font-optical-sizing: auto;
  font-weight:500;
}
@media (prefers-color-scheme: light) {
  body {
    background: #F8F8F8;
    --back:#F8F8F8;
    color: #333;
    --front:#333;
  }
}
@media (prefers-color-scheme: dark) {
  body {
    background: #171819;
    --back:#171819;
    color: #FFF;
    --front:#FFF;
  }
}
\`\`\`
`;

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/!Language/LanguageSelector.html
$Rendex["LanguageSelector"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["LanguageSelector"];
let _ = "";
_ += `<div>\n`;
_ += `  <div flex-x center gap hover down data-set-lang="tr" style="padding:.5em 1em;"><div documenter-icon="flag-tr"></div>Türkçe</div>\n`;
_ += `  <div flex-x center gap hover down data-set-lang="az" style="padding:.5em 1em;"><div documenter-icon="flag-az"></div>Azərbaycanca</div>\n`;
_ += `</div>\n`;



;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/!MARKTOP/JTML.html
$Rendex["JTML"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["JTML"];
let _ = "";







;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Apps/Apps.html
$Rendex["Apps"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Apps"];
let _ = "";
 Route.api([{"api": "/!api/market/library/list","idfy":"$app_library"}]).then(e=>{$("#Apps").innerHTML = $Rendex["Apps.List"]();$("#Apps").classList.remove('loading')})
_ += `<div id="Apps" class="loading" style="width:100%;height:100%"></div>\n`;

;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Apps/Apps.html -> Apps.List 
$Rendex["Apps.List"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Apps.List"];
let _ = "";
_ += `  <div style="display: flex;flex-direction: row;flex-wrap: wrap;gap: 1em;" padding-1>\n`;
for (let [$i , $app] of Object.entries($Base.get("$app_library") )) {
_ += `      <div flex-y gap down pointer center style="width:5em;height:7em;" onclick="App.Market.show($Base.get('$app_library.${ $app.id }'));Components.Modal.hide()">\n`;
_ += `        <div favicon style="font-size:5em"><img src="${ $app['image'] }"></div>\n`;
_ += `        <div muted style="text-align:center;height:2em;overflow:hidden;width: 100%;text-overflow: ellipsis;white-space: pre;">${ $app['name'] }</div>\n`;
_ += `      </div>\n`;
}
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Basic/ImageUserText.html
$Rendex["ImageUserText"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ImageUserText"];
let _ = "";
_ += `<div flex-x center info>\n`;
_ += `  <img info-image src="${ $_['image'] }" style="font-size:2.4em" icon>\n`;
_ += `  <div>\n`;
_ += `    <div info-title>${ $_['title'] }</div>\n`;
_ += `    <div info-text>${ $_['text'] }</div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;

;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Badge.html
$Rendex["Badge"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Badge"];
let _ = "";
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Main.Footer.html
$Rendex["Main.Footer"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Main.Footer"];
let _ = "";
_ += `<hr>\n`;
_ += `<div startup-footer grid-2 gap mobile-style="display:flex;flex-direction:column;" style="opacity:.8" box>\n`;
_ += `  <style>\n`;
_ += `  [startup-footer] b{\n`;
_ += `    border-bottom:2px solid var(--light);\n`;
_ += `    margin-bottom:.5em;\n`;
_ += `    font-weight:bold;\n`;
_ += `    width:100%;\n`;
_ += `    display:block;\n`;
_ += `  }\n`;
_ += `  [startup-footer] a:hover{\n`;
_ += `    text-decoration:underline;\n`;
_ += `  }\n`;
_ += `  </style>\n`;
_ += `  <div grid-2 gap>\n`;
_ += `    <div flex-y gap>\n`;
_ += `      <b>Kurumsal</b>\n`;
_ += `      <a href="/privacy-policy.html">Gizlilik Politikası</a>\n`;
_ += `      <a href="/~library">Uygulama Kütüphanesi</a>\n`;
_ += `      <br>\n`;
_ += `      <b>Uygulama</b>\n`;
_ += `      <a target="_blank" rel="noopener noreferrer" href="https://engelsizforum.com">engelsizforum.com</a>\n`;
_ += `    </div>\n`;
_ += `    <div flex-y gap>\n`;
_ += `      <b>Geliştirici</b>\n`;
_ += `      <a target="_blank" rel="noopener noreferrer" href="/!api">Api Dökümantasyonu</a>\n`;
_ += `      <a href="#" onclick="(()=>{ \n`;
_ += `        if (typeof ossOpen === 'function') ossOpen(); \n`;
_ += `        if (window.electronAPI && typeof window.electronAPI.ossOpen === 'function') window.electronAPI.ossOpen(); \n`;
_ += `      })()">3. Taraf Lisanslar</a>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `  <div>\n`;
_ += `    <b>Hakkımızda</b>\n`;
_ += `    <div markdown>**Engelsiz Meydan**, herkes için erişilebilir bir topluluk ve sohbet platformudur. Engelsiz yaşam için geliştirilir; kanallar, gruplar, market ve mesajlaşma tek yerde. Topluluğun parçası olduğun için teşekkürler!</div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Messages/Footer.Message.Panel.html
$Rendex["Footer.Message.Panel"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Message.Panel"];
let _ = "";




















































;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Messages/Footer.Message.Panel.html -> Footer.Message.Panel.Preview 
$Rendex["Footer.Message.Panel.Preview"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Message.Panel.Preview"];
let _ = "";
_ += `  <div Footer-Message-Panel-Preview flex-y>\n`;
for (let [$_id , $preview] of Object.entries($_ )) {
_ += `      <div flex-x center down info gap \n`;
_ += `        style="order:var(--order);"\n`;
_ += `        user-id="${ $preview['user_id'] }"\n`;
_ += `        onclick="$Rendex['Footer.Message.Panel.Preview'].Show(${ $preview['user_id'] })" \n`;
_ += `        set-message-is-mine="$messages.${ $_id }.message_is_mine"\n`;
_ += `        set-message-seen="$messages.${ $_id }.message_seen"\n`;
_ += `        set-message-unread="$messages.${ $_id }.message_unread"\n`;
_ += `        set-message-created-at="$messages.${ $_id }.message_created_at"\n`;
_ += `        on-call-1="$messages.${ $_id }.message_created_at -> Orderify( $('[Footer-Message-Panel-Preview]'), 'message-created-at') "\n`;
_ += `        on-call-2="#test -> alert(1) "\n`;
_ += `      >\n`;
_ += `        <img info-image src="${ $preview['user_image'] }" style="font-size:2.4em" icon $primary-outline="$online.${ $preview['user_id'] }.id"\n`;
_ += `          set-primary-outline="$online.${ $preview['user_id'] }.id"\n`;
_ += `        >\n`;
_ += `        <div info-texts space>\n`;
_ += `          <div info-title>${ $preview['user_name'] }${ String($preview['user_id']) == String($Data['user'].id || '') ? ' <span muted style="font-size:.85em;">' + Lang('you') + '</span>' : '' }</div>\n`;
_ += `          <div info-text \n`;
_ += `            $message-unread="$messages.${ $preview['message_code'] }.message_unread" \n`;
_ += `            message-unread="${ $preview['message_unread'] }"\n`;
_ += `            on-call="$messages.${ $preview['message_code'] }.message_text -> this.innerHTML=MARKTOP(MARKTOP.unescapeHtml(value))"\n`;
_ += `          >${ MARKTOP(MARKTOP.unescapeHtml($preview['message_text'])) }</div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
}
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Messages/Footer.Message.Panel.html -> Footer.Message.Panel.Messages 
$Rendex["Footer.Message.Panel.Messages"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Message.Panel.Messages"];
let _ = "";
 el = { users : idfy($_.users) }
_ += `  <div footer-message-panel-messages flex-y style="height:100%;font-size:.7em;">\n`;
_ += `    <div space style="display:flex;flex-direction: column-reverse;overflow-y:auto;" \n`;
_ += `      $prepend="messages.u${ $_1 }.messages." \n`;
_ += `      $rendex="Footer.Message.Panel.Messages.Item" \n`;
_ += `      message-code="messages.u${ $_1 }"\n`;
_ += `      $message-seen="$messages.u${ $_1 }.message_seen"\n`;
_ += `      message-seen="${ $Base.get('$messages.u'+$_1+'.message_seen') }"\n`;
_ += `      $last-message-is-mine="$messages.u${ $_1 }.message_is_mine"\n`;
_ += `      last-message-is-mine="${ $Base.get('$messages.u'+$_1+'.message_is_mine') }"\n`;
_ += `    >\n`;
 let diff = Date.now() - new Date($Base.get('$messages.u'+$_1+".message_created_at"))
_ += `      <div message-unseen style="display:none!important;">${ diff > (1000*3600*24)  ? ' bir gün oldu hala 😔'  : "" }</div>\n`;
_ += `      <div message-seen-text>${ Lang('message seen') }</div>\n`;
for (let [$i , $message] of Object.entries($_.messages)) {
_ += `        ${ $Rendex["Footer.Message.Panel.Messages.Item"].bind(el)($message) }\n`;
}
_ += `    </div>\n`;
_ += `    <div flex-x gap padding style="position:relative;flex-wrap:wrap;">\n`;
_ += `      <div post-mention-helper></div>\n`;
_ += `      <div dm-reply-preview flex-x center gap $visible="#dm-reply.id" visible="false" style="width:100%;padding:.2em .4em;border-left:3px solid var(--primary);background:#8881;border-radius:.4em;">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-reply"/></svg>\n`;
_ += `        <b $on="#dm-reply.nick" $call="this.textContent=$Base.get('#dm-reply.nick')||''" style="font-size:.85em;">•••</b>\n`;
_ += `        <span single muted style="font-size:.8em;min-width:0;overflow:hidden;text-overflow:ellipsis;" $on="#dm-reply.text" $call="this.textContent=$Base.get('#dm-reply.text')||''"></span>\n`;
_ += `        <space></space>\n`;
_ += `        <div icon-button down aria-label="Kapat" onclick="$Base.set('#dm-reply',null)"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-x"/></svg></div>\n`;
_ += `      </div>\n`;
_ += `      <textarea id="post-send-text-area" space \n`;
_ += `          message-panel-text-input\n`;
_ += `          oninput="$('#hidden-message-send-text-area').value = this.value; this.style.setProperty('--height',$('#hidden-message-send-text-area').scrollHeight+'px');"\n`;
_ += `          onkeyup="if(event.keyCode==13 && event.ctrlKey==false && event.shiftKey==false) $Rendex['Footer.Message.Panel.Preview'].Send(${ $_1 }, this);$('#hidden-message-send-text-area').value = this.value; this.style.setProperty('--height',$('#hidden-message-send-text-area').scrollHeight+'px');" style="--line:1;border-radius: 1.25rem;resize:none;height: min( var(--height, 2.5em), 8.5em);box-shadow:none;background: #8882;padding-right:4em;" placeholder="${ Lang('write your message...') }"></textarea>\n`;
_ += `      <textarea id="hidden-message-send-text-area" space style="position: absolute;left: .5em;width: calc(100% - 4em);visibility: hidden;border-radius: 1.25rem;resize: none;box-shadow: none;background: #8882;padding-right: 4em;height: 2.5em;" placeholder="${ Lang('write your post...') }"></textarea>\n`;
_ += `      <div class="emoji-wrap" style="position:absolute;right:6.2em;bottom:.5em;">\n`;
_ += `        <button type="button" class="emoji-btn" down aria-label="Emoji" onclick="App.Emoji.Toggle(this)" style="width:2.5em;height:2.5em;border-radius:1.25rem;background:transparent;border:0;cursor:pointer;font-size:1em;">😀</button>\n`;
_ += `        <div class="emoji-picker" hidden></div>\n`;
_ += `      </div>\n`;
_ += `      <img ui="textarea-inside-image-selector" over hover id="message-image-selector" image-selector="posts,1080,100" favicon down src="">\n`;
_ += `      <input id="message-send-image-input" style="display:none" type="text" name="image" value="">\n`;
_ += `      <button onclick="$Rendex['Footer.Message.Panel.Preview'].Send(${ $_1 }, this)" id="post-send-button" message-panel-send-button down documenter-icon="send-message"></button>\n`;
_ += `    </div>\n`;
_ += `    <!--\n`;
_ += `    <div style="padding: .25em;gap: .25em;" flex-cx>\n`;
_ += `      <input  onkeydown="if(event.keyCode==13) $Rendex['Footer.Message.Panel.Preview'].Send(${ $_1 })" placeholder="${ Lang("write your message...") }" message-panel-text-input class="space" style="font-size:1.2em;user-select:text;cursor:text;">\n`;
_ += `      <button onclick="$Rendex['Footer.Message.Panel.Preview'].Send(${ $_1 })" style="font-size:1.2em;" message-panel-send-button documenter-icon="send"></button>\n`;
_ += `    </div>\n`;
_ += `    -->\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Messages/Footer.Message.Panel.html -> Footer.Message.Panel.Messages.Item 
$Rendex["Footer.Message.Panel.Messages.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Message.Panel.Messages.Item"];
let _ = "";
 let _mc2 = (this && this.getAttribute) ? this.getAttribute("message-code") : null
 this.users = this.users ? this.users : (_mc2 ? idfy($Base.get(_mc2).users) : {})
_ += `  <div class="msg-row" message-direction="${ $_['source_user_id']==$Data['user'].id ? 'to' : 'me' }"\n`;
_ += `    message-user-id="${ $_['source_user_id'] }"\n`;
_ += `    message-time-diff="${ TimeDiff($_['created_time']) }"\n`;
_ += `    message-id="${ $_['id'] }"\n`;
_ += `  >\n`;
_ += `    <div class="msg-toolbar" aria-label="Mesaj işlemleri">\n`;
_ += `      <button type="button" class="msg-toolbar-btn" aria-label="Yanıtla" onclick="event.stopPropagation(); App.DMReply.Set({id:${ $_['id'] },nick:'${ (this.users && this.users[$_[\"source_user_id\"]] ? this.users[$_[\"source_user_id\"]].name : '') }',text:\`${ ($_['text']||'').replace(/\`/g,'').replace(/\\/g,'').slice(0,200) }\`})"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-reply"/></svg></button>\n`;
_ += `      <button type="button" class="msg-toolbar-btn" aria-label="Daha fazla" onclick="event.stopPropagation(); App.DMMenu.Open(this, {id:${ $_['id'] },nick:'${ (this.users && this.users[$_[\"source_user_id\"]] ? this.users[$_[\"source_user_id\"]].name : '') }',text:\`${ ($_['text']||'').replace(/\`/g,'').replace(/\\/g,'').slice(0,200) }\`})"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-ellipsis"/></svg></button>\n`;
_ += `    </div>\n`;
if ($_['reply_to']) {
 let _mc = (this && this.getAttribute) ? this.getAttribute("message-code") : null
 let _r = (_mc ? ($Base.get(_mc+".messages")||[]) : []).find(m=>m.id==$_['reply_to']) || {}
_ += `      <div dm-reply-line flex-x center gap onclick="App.DMReply.Scroll(${ $_['reply_to'] })">\n`;
_ += `        <div dm-reply-stick></div>\n`;
_ += `        <b style="font-size:.85em;">${ (this.users && this.users[_r.source_user_id]) ? this.users[_r.source_user_id].name : 'Yanıt' }</b>\n`;
_ += `        <span single muted style="font-size:.8em;min-width:0;overflow:hidden;text-overflow:ellipsis;">${ (_r.text||'').replace(/<[^>]*>/g,'').slice(0,80) }</span>\n`;
_ += `      </div>\n`;
}
_ += `    <div message-user>\n`;
_ += `      <img favicon src="${ this.users[$_["source_user_id"]].image }">\n`;
_ += `      <b>${ this.users[$_["source_user_id"]].name }${ String($_['source_user_id']) == String($Data['user'].id || '') ? ' <span muted style="font-size:.85em;">' + Lang('you') + '</span>' : '' }</b>\n`;
_ += `      <space></space>\n`;
_ += `      <div muted time-diff="${ $_.created_time }">${ TimeDiff($_['created_time']) }</div>\n`;
_ += `    </div>\n`;
_ += `    <div message-text>${ MARKTOP(MARKTOP.unescapeHtml($_['text'])) }</div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Messages/Footer.Message.Panel.html -> DM.Message.Menu 
$Rendex["DM.Message.Menu"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["DM.Message.Menu"];
let _ = "";
 let m = $_ || {}
_ += `  <div id="dm-message-menu" padding>\n`;
_ += `    <div book flex-y style="padding:.4em 0;font-size:0.9em;overflow:hidden;min-width:180px;max-width:calc(100vw - 1em);">\n`;
_ += `      <div class="context-menu-item" onclick="App.DMReply.Set(App.DMMenu.msg);Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-reply"/></svg>\n`;
_ += `        Yanıtla\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="Copier((App.DMMenu.msg && App.DMMenu.msg.text) || '');Components.Book.hide();documenter.alert.success(Lang('copied'))">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg>\n`;
_ += `        Mesajı Kopyala\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Notification/Footer.Notification.Panel.html
$Rendex["Footer.Notification.Panel"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Notification.Panel"];
let _ = "";
_ += `<div view="Footer.Notification.Panel" Footer-Notification-Panel style="padding:0;width:min(420px, calc(100vw - 24px));height:min(520px, calc(100vh - 5em));max-width:calc(100vw - 24px);max-height:calc(100vh - 5em);">\n`;
_ += `  <div book flex-y style="height:100%;padding:0;overflow:hidden;">\n`;
_ += `    <div style="padding:.8em .9em .5em;border-bottom:1px solid #8883;">\n`;
_ += `      <div flex-x center gap>\n`;
_ += `        <div flex-x center gap>\n`;
_ += `          <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-bell"/></svg>\n`;
_ += `          <b style="font-size:1.05em;">Gelen Kutusu</b>\n`;
_ += `        </div>\n`;
_ += `        <space></space>\n`;
_ += `        <div down soft-button muted onclick="Route.api({api:'/!api/notification/read/all',data:{}})" title="Tümünü okundu işaretle">Tümünü oku</div>\n`;
_ += `      </div>\n`;
_ += `      <div flex-x gap style="margin-top:.7em;flex-wrap:wrap;">\n`;
_ += `        <button type="button" class="dm-tab active" data-ntab="unread" onclick="App.Inbox.Tab('unread')">Okunmamışlar <span inbox-unread-badge></span></button>\n`;
_ += `        <button type="button" class="dm-tab" data-ntab="mentions" onclick="App.Inbox.Tab('mentions')">Bahsedilmeler</button>\n`;
_ += `        <button type="button" class="dm-tab" data-ntab="all" onclick="App.Inbox.Tab('all')">Tümü</button>\n`;
_ += `        <button type="button" class="dm-tab" data-ntab="requests" onclick="App.Inbox.Tab('requests')">İstekler <span friend-want-list-badge circle></span></button>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div use-rendex="user/notification/info -> Footer.EnableNotificationRequest"></div>\n`;

_ += `    <div showing-tab-panel="0" space style="overflow:auto;min-height:0;">\n`;
_ += `      <div space data-npanel="unread" use-rendex="$notification -> Footer.Notification.Panel.Preview.Unread -> created-at"></div>\n`;
_ += `      <div space data-npanel="mentions" style="display:none" use-rendex="$notification -> Footer.Notification.Panel.Preview.Mentions -> created-at"></div>\n`;
_ += `      <div space data-npanel="all" style="display:none" use-rendex="$notification -> Footer.Notification.Panel.Preview.All -> created-at"></div>\n`;
_ += `      <div space data-npanel="requests" style="display:none" use-rendex="$waiting_list -> Footer-Notification-FriendAcceptList -> created-at"></div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;















;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Notification/Footer.Notification.Panel.html -> Footer.EnableNotificationRequest 
$Rendex["Footer.EnableNotificationRequest"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.EnableNotificationRequest"];
let _ = "";
if ($Base.get("user/notification/info.notification","off")=="off") {
_ += `  <div id="notification-info" style="border-bottom: 1px solid #8884;font-size: .8em;display: flex;align-items: center;justify-content: space-between;padding: .5em 1em;gap:.5em;">\n`;
_ += `    <b muted>${ Lang('enable notification when offline') }</b>\n`;
_ += `    <button down onclick="InitNotification()">${ Lang('enable notifications') }</button>\n`;
_ += `  </div>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Notification/Footer.Notification.Panel.html -> Footer.Notification.Panel.Preview.Unread 
$Rendex["Footer.Notification.Panel.Preview.Unread"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Notification.Panel.Preview.Unread"];
let _ = "";
 let items = Object.values($_||{}).filter(e=>e.readed==0)
_ += `  <div Footer-Notification-Panel-Preview flex-y>\n`;
 let notificationCount = Object.values($Base.get("$notification",{})).filter(e=>e.readed==0).length
 $('[notification-list-badge]').innerHTML = Components.Badge.Fix( notificationCount )
 $('[inbox-unread-badge]').innerHTML = Components.Badge.Fix( notificationCount )
if (items.length==0) {
_ += `      <div muted style="padding:2em 1em;text-align:center;">Okunmamış bildirim yok.</div>\n`;
}
for (let [$_id , $preview] of Object.entries(items )) {
_ += `      ${ $Rendex['Footer.Notification.Panel.Preview.Item']($preview) }\n`;
}
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Notification/Footer.Notification.Panel.html -> Footer.Notification.Panel.Preview.Mentions 
$Rendex["Footer.Notification.Panel.Preview.Mentions"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Notification.Panel.Preview.Mentions"];
let _ = "";
 let items = Object.values($_||{}).filter(e=>e.type=='mention')
_ += `  <div Footer-Notification-Panel-Preview flex-y>\n`;
if (items.length==0) {
_ += `      <div muted style="padding:2em 1em;text-align:center;">Bahsetme yok.</div>\n`;
}
for (let [$_id , $preview] of Object.entries(items )) {
_ += `      ${ $Rendex['Footer.Notification.Panel.Preview.Item']($preview) }\n`;
}
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Notification/Footer.Notification.Panel.html -> Footer.Notification.Panel.Preview.All 
$Rendex["Footer.Notification.Panel.Preview.All"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Notification.Panel.Preview.All"];
let _ = "";
_ += `  <div Footer-Notification-Panel-Preview flex-y>\n`;
 let notificationCount = Object.values($Base.get("$notification",{})).filter(e=>e.readed==0).length
 $('[notification-list-badge]').innerHTML = Components.Badge.Fix( notificationCount )
for (let [$_id , $preview] of Object.entries($_ )) {
_ += `      ${ $Rendex['Footer.Notification.Panel.Preview.Item']($preview) }\n`;
}
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Notification/Footer.Notification.Panel.html -> Footer.Notification.Panel.Preview.Item 
$Rendex["Footer.Notification.Panel.Preview.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Notification.Panel.Preview.Item"];
let _ = "";
 let $preview = $_
_ += `      <div flex-x center down info gap\n`;
_ += `        ${ $preview['readed']==1 ? 'notification-readed' : '' }\n`;
_ += `        href="${ $preview['link'] }"\n`;
_ += `        style="order:var(--order);"\n`;
_ += `        set-created-at="$notification.${ $preview['id'] }.created_at"\n`;
_ += `        json="${ attr(JSON.stringify($preview)) }"\n`;
if ($preview["readed"]==0) {
_ += `        onclick="Route.api({api:'/!api/notification/read',data:{id:${ $preview['id'] } }})"\n`;
}
_ += `      >\n`;
_ += `        <img info-image src="${ $preview['image'] }" style="font-size:2.4em" icon>\n`;
_ += `        <div info-texts space>\n`;
if ($preview['type']=="mention") {
 let parameters = JSON.parse( $preview['parameters'] || '[]')
_ += `            <div single info-title>${ marktext(($preview['text']||'').split("\n")[0]) }</div>\n`;
_ += `            <div single info-text>${ mark(Lang('$0 mentioned you in $1',parameters[0],parameters[1])) }</div>\n`;
_ += `            <div info-text>${ TimeDiff($preview['created_at']) }</div>\n`;
}
if ($preview['type']=="turbo_gift") {
 let parameters = JSON.parse( $preview['parameters'] || '[]')
_ += `            <div single info-title>${ mark(Lang('$0 earned you turbo',parameters[0])) }</div>\n`;
_ += `            <div info-text>${ TimeDiff($preview['created_at']) }</div>\n`;
}
if ($preview['type']=="friend_join") {
 let parameters = JSON.parse( $preview['parameters'] || '[]')
_ += `            <div single info-title>${ mark(Lang('your friend $0 joined',parameters[0])) }</div>\n`;
_ += `            <div info-text>${ TimeDiff($preview['created_at']) }</div>\n`;
}
if ($preview['type']=="member_joined") {
 let parameters = JSON.parse( $preview['parameters'] || '[]')
_ += `            <div single info-title>${ mark(Lang('$0 joined your $1 group',parameters[0],parameters[1])) }</div>\n`;
_ += `            <div info-text>${ TimeDiff($preview['created_at']) }</div>\n`;
}
if ($preview['type']=="turbo_transfer") {
 let parameters = JSON.parse( $preview['parameters'] || '[]')
_ += `            <div single info-title>${ mark($preview['text']) }</div>\n`;
_ += `            <div single info-text>${ mark(Lang('$0 send you $1 TURBO',parameters[0],parameters[1])) }</div>\n`;
_ += `            <div info-text>${ TimeDiff($preview['created_at']) }</div>\n`;
}
if ($preview['type']=="member_accept") {
 let parameters = JSON.parse( $preview['parameters'] || '[]')
_ += `            <div single info-title>${ mark(parameters[0]) }</div>\n`;
_ += `            <div single info-text>${ mark(Lang('your membership to group $0 has been accepted',parameters[0])) }</div>\n`;
_ += `            <div info-text>${ TimeDiff($preview['created_at']) }</div>\n`;
}
_ += `        </div>\n`;
_ += `      </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Notification/Footer.Notification.Panel.html -> Footer-Notification-FriendAcceptList 
$Rendex["Footer-Notification-FriendAcceptList"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer-Notification-FriendAcceptList"];
let _ = "";
_ += `  <div flex-y>\n`;
 let friendWantCount = Object.values($Base.get("$waiting_list",{})).filter(e=>e.direction==-1).length
 $('[friend-want-list-badge]').innerHTML = Components.Badge.Fix( friendWantCount )
if (friendWantCount==0) {
_ += `      <div muted style="padding:2em 1em;text-align:center;">İstek yok.</div>\n`;
}
for (let [$key , $user] of Object.entries($Base.get("$waiting_list",{}))) {
_ += `      <div flex-x center info gap style="cursor:default;background:transparent;order:var(--order);" created-at="${ $user['created_at'] }">\n`;
_ += `        <img info-image src="${ $user['image'] }" style="font-size:2.4em" icon\n`;
_ += `          set-primary-outline="${ $user['online'] }">\n`;
_ += `        <div info-texts space>\n`;
_ += `          <div underline single href="/@${ $user['nick'] }" info-title>${ $user['name'] } @${ $user['nick'] } #${ $user['id'] }</div>\n`;
_ += `          <div info-text>${ TimeDiff($user['created_at']) }</div>\n`;
_ += `        </div>\n`;
_ += `        <div flex-sx>\n`;
if ($user['direction']==-1) {
_ += `            <div menu-settings over documenter-icon="times" onclick="Button.loader(this,Route.api({api:'/!api/friend/del',data:{user_id: ${ $user['id'] } }}))"></div>\n`;
_ += `            <div menu-settings over documenter-icon="check" onclick="Button.loader(this,Route.api({api:'/!api/friend/add',data:{user_id: ${ $user['id'] } }}))"></div>\n`;
} else {
_ += `            <div menu-settings over documenter-icon="times" onclick="Button.loader(this,Route.api({api:'/!api/friend/del',data:{user_id: ${ $user['id'] } }}))"></div>\n`;
}
_ += `        </div>\n`;
_ += `      </div>\n`;
}
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Search/Footer.Search.Panel.html
$Rendex["Footer.Search.Panel"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Search.Panel"];
let _ = "";
_ += `<div view="Footer.Search.Panel" style="padding: 0.4em;width: calc(0.4em + 320px);height: 400px;max-width: 100%;max-height: calc(-4em + 100vh);">\n`;
_ += `  <div book flex-y style="height:100%;padding:0;overflow:hidden;">\n`;
_ += `    <div flex-x center gap style="padding:0 .4em;border-bottom: 1px solid #8883;height: 3.2em;">\n`;
_ += `      <div documenter-icon="search" style="position:absolute;right:1.5em;opacity:.5;z-index:-1;"></div>\n`;
_ += `      <input space footer-search-panel-search-input>\n`;
_ += `    </div>\n`;
_ += `    <div space style="overflow:auto;" footer-search-panel-hint></div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Search/Footer.Search.Users.html
$Rendex["Footer.Search.Users"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Footer.Search.Users"];
let _ = "";
for (let [$key , $user] of Object.entries($_ )) {
_ += `  <a href="/@${ $user['nick'] }" flex-x center gap hover style="line-height:1.2em;">\n`;
_ += `    <img src="${ $user['image'] }">\n`;
_ += `    <div flex-y>\n`;
_ += `      <div>${ $user['name'] } <b muted>#${ $user['user_id'] }</b></div>\n`;
_ += `      <b muted>@${ $user['nick'] }</b>\n`;
_ += `    </div>\n`;
_ += `  </a>\n`;
}
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Widget/Widget.html
$Rendex["Widget"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Widget"];
let _ = "";
 let code = $_.code
_ += `<div widget="${ code }" icon-button xonclick="Components.Book.show(this,$('[widget-panel=${ code }]'));Components.Book.book = null">\n`;
_ += `  <div widget-icon flex-cx>\n`;
_ += `    <div class="loading" style="width:1em;height:1em;"></div>\n`;
_ += `  </div>\n`;
_ += `  <div widget-badge=""></div>\n`;
_ += `  <div widget-panel="${ code }" style="display:none;padding:.5em;width:320px;height:280px;">\n`;
_ += `    <div book bam flex-y style="overflow: hidden;padding: 0;width: 100%;height: 100%;">\n`;
_ += `      <div style="padding: .25em;gap: .25em;" flex-x gap>\n`;
_ += `        <div widget-title space></div> \n`;
_ += `        <div over hover onclick="this.parent.parent.parent.style.display='none'"  documenter-icon="minimize"></div>\n`;
_ += `        <div over hover onclick="this.parent.parent.parent.remove();$('[widget=${ code }]').remove();$Rendex.Widget.Remove('${ code }');" documenter-icon="close"></div>\n`;
_ += `      </div>\n`;
_ += `      <div widget-container space flex-x>\n`;
_ += `        <iframe widget-iframe="${ code }" src="${ $_.url }" \n`;
_ += `          style="width: 100%;height: 100%;background: transparent;"\n`;
_ += `          allowtransparency="true"\n`;
_ += `          frameborder="0"></iframe>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;























































;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Footer/Widget/Widget.html -> AddWidgetMenu 
$Rendex["AddWidgetMenu"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["AddWidgetMenu"];
let _ = "";
_ += `  <div>\n`;
_ += `    <div class="context-menu">\n`;
_ += `      <div class="context-menu-item" onclick="$Rendex.Widget.Add()"> Link </div>\n`;
_ += `      <div class="context-menu-item" onclick="$Rendex.Widget.Add('https://rapor.topluyo.com/')"> Rapor </div>\n`;
_ += `      <div class="context-menu-item" onclick="$Rendex.Widget.Add('https://app.kodluyo.com/85aee418366eea141af9d922cf741e51/chat/')"> Kick Chat </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;
_ += `</div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Forms/Modal.html
$Rendex["Modal"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Modal"];
let _ = "";
_ += `<div class="topluyo-modal topluyo-window ${ $_.fullscreen ? "fullscreen-modal" : "w-80-modal" }" id="${ $_.id }">\n`;
_ += `  <div class="topluyo-modal-container">\n`;
_ += `    <div class="topluyo-modal-header">\n`;
_ += `      <div class="topluyo-modal-title">${ $_.title }</div>\n`;
_ += `      <div down over topluyo-modal-close-button  onclick="Components.Modal.hide()" documenter-icon="close" style="padding:.53em 1.4em"></div>\n`;
_ += `    </div>\n`;
_ += `    <div class="topluyo-modal-content"></div>\n`;
if ($_.button!=false) {
_ += `      <div class="topluyo-modal-footer">\n`;
_ += `        <div down over topluyo-modal-confirm-button style="padding:.33em .66em;background:var(--primary);color:var(--primary-text);--front:var(--primary-text);">${ $_.button }</div>\n`;
_ += `      </div>\n`;
}
_ += `  </div>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Forms/Question.html
$Rendex["Question"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Question"];
let _ = "";
_ += `<div class="topluyo-modal topluyo-question" id="${ $_.id ? $_.id : 'topluyo-modal' }">\n`;
_ += `  <div class="topluyo-modal-container" bam>\n`;
_ += `    <div class="topluyo-modal-header" padding-1>\n`;
_ += `      <div class="topluyo-modal-title">${ $_.title }</div>\n`;
_ += `      <div down over topluyo-modal-close-button documenter-icon="close" style="padding:.53em 1.4em"></div>\n`;
_ += `    </div>\n`;
_ += `    <div class="topluyo-modal-content" style="padding:0 1em"></div>\n`;
if ($_.footer===true) {
_ += `    <div class="topluyo-modal-footer" padding-1>\n`;
_ += `      <div down light over topluyo-modal-close-button style="min-width: 5em;text-align: center;padding:.33em .66em;">${ Lang("cancel") }</div>\n`;
_ += `      <div down over topluyo-modal-confirm-button style="min-width: 5em;text-align: center;padding:.33em .66em;background:${ $_.back };color:${ $_.front };--front:var(--primary-text);">${ $_.button }</div>\n`;
_ += `    </div>\n`;
} else {
_ += `     ${ $_.footer }\n`;
}
_ += `  </div>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Groups/ContextMenuGroup.html
$Rendex["ContextMenuGroup"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuGroup"];
let _ = "";
_ += `<div id="context-menu-group" class="context-menu">\n`;
_ += `  <div class="context-menu-item" event="group/leave" auto-color="#FF0000" style="color:var(--color)">\n`;
_ += `    <div documenter-icon="logout"></div>\n`;
_ += `    ${ Lang('leave from group') }\n`;
_ += `  </div>\n`;
_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Groups/Form.NewGroup.html
$Rendex["Form.NewGroup"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.NewGroup"];
let _ = "";
_ += `<topluyo-form flex-y gap-1\n`;
_ += `  style="padding:2em;padding-top:1em;"\n`;
_ += `  topluyo-form method="post"\n`;
_ += `  api="/!api/group/add" \n`;
_ += `  ondone="\n`;
_ += `    if(response.message=='group created'){\n`;
_ += `      Components.Question.hide();\n`;
_ += `      Route.go('/'+response.data)\n`;
_ += `      Route.api({'api': '/!api/group/list','idfy':'mygroups'})\n`;
_ += `    }\n`;
_ += `    if(response.status=='error' && response.message=='user not found'){\n`;
_ += `      Components.Question.hide();\n`;
_ += `      Components.Question({title:Lang('register'),text:$Rendex['Login'](),button:false})\n`;
_ += `    }\n`;
_ += `  " \n`;
_ += `>\n`;
_ += `  <style>\n`;
_ += `    .topluyo-modal-footer{\n`;
_ += `      display:none;\n`;
_ += `    }\n`;
_ += `    .topluyo-modal-title{\n`;
_ += `      padding-left:2em;\n`;
_ += `    }\n`;

_ += `  </style>\n`;
_ += `  <div input-placeholder>\n`;
_ += `    <label aria-label="${ Lang('group name') }">\n`;
_ += `      <input name="name" placeholder="${ Lang('group name') }">\n`;
_ += `    </label>\n`;
_ += `  </div>\n`;

_ += `  <div input-placeholder>\n`;
_ += `    <label aria-label="${ Lang('group description') }">\n`;
_ += `      <input name="description" placeholder="${ Lang('group description') }">\n`;
_ += `    </label>\n`;
_ += `  </div>\n`;


_ += `  <button button down topluyo-modal-confirm-button>${ Lang('create new group') }</button>\n`;


_ += `</topluyo-form>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Groups/MyGroupsList.html
$Rendex["MyGroupsList"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["MyGroupsList"];
let _ = "";
 let $groups = $_ || {}
for (let [__ , $gr] of Object.entries(order(Object.values($groups)) )) {
_ += `  <a down href="${ base($gr['nick']) }"  class="group"\n`;
_ += `    $del="mygroups.${ $gr['id'] }"\n`;
_ += `    href-path="group"\n`;
_ += `    title="${ $gr["name"] }" \n`;
_ += `    style="--order:${ $gr['order'] }"\n`;
_ += `    group-id="${ $gr['id'] }"\n`;
_ += `    oncontextmenu="Components.Book.show(this,ContextMenuGroup,'right');event.preventDefault();"\n`;
_ += `  >\n`;
_ += `    <img src="${ $gr["image"] }" alt="${ $gr["name"] }">\n`;
_ += `  </a>\n`;
}

;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuGroupProfile/ContextMenuGroupProfile.html
$Rendex["ContextMenuGroupProfile"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuGroupProfile"];
let _ = "";
_ += `<div padding>\n`;
_ += `  <div book flex-y role="menu" aria-label="Sunucu menüsü" style="padding:1em 0;font-size:0.9em;overflow:hidden;min-width:200px">\n`;

_ += `    <a hide-page-user hide-page-main flex-x center gap hover padding aria-label="${ Lang('group profile') }" onclick="Components.Book.hide();"\n`;
_ += `      $on="group"\n`;
_ += `      $call="this.href=base($Base.get('group.nick'))"\n`;
_ += `    >\n`;
_ += `      <img favicon alt="" style="font-size:1.5em"\n`;
_ += `        $on="group.image"\n`;
_ += `        $call="this.src = Components.CdnUrl($Base.get('group.image') || '') || '/_logo.svg'"\n`;
_ += `        onerror="this.src='/_logo.svg'"\n`;
_ += `        src="/_logo.svg"\n`;
_ += `      >\n`;
_ += `      <div $html="group.name"></div>\n`;
_ += `    </a>\n`;


_ += `    <div id="share-topluyo" hide-page-user hide-page-group flex-x center gap hover padding onclick="Components.Book.hide();">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-share-2"/></svg> \n`;
_ += `      ${ Lang('share topluyo') }\n`;
_ += `    </div>\n`;

_ += `    <div id="share-group" hide-page-main hide-page-user flex-x center gap hover padding onclick="Components.Book.hide();">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-share-2"/></svg> \n`;
_ += `      ${ Lang('share group') }\n`;
_ += `    </div>\n`;

_ += `    <div hide-page-main hide-page-user hide-permission-group-0 flex-x center gap hover padding onclick="Components.Book.hide();Components.Modal({text:$Rendex['Form.Group'](),button:false})">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-settings"/></svg> \n`;
_ += `      ${ Lang('group settings') }\n`;
_ += `    </div>\n`;

_ += `    <div hide-page-main hide-page-user hide-community-moderator flex-x center gap hover padding onclick="Components.Book.hide();Components.Modal({text:$Rendex['Form.Group'](),button:false})">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-shield"/></svg> \n`;
_ += `      Topluluk yönetimi\n`;
_ += `    </div>\n`;

_ += `    <div hide-page-main hide-page-user hide-permission-is-member-0 flex-x center gap hover padding auto-color="#FF0000" style="color:var(--color)" onclick="\n`;
_ += `      Components.Book.hide();\n`;
_ += `      Components.Question.alert.action({\n`;
_ += `        title:Lang('leave from group'),\n`;
_ += `        text:Lang('are you sure leave from $0 group?',$Group.name),\n`;
_ += `        api:'/!api/group/leave',\n`;
_ += `        data:{group_id: $Group.id}\n`;
_ += `      })\n`;
_ += `    ">\n`;
_ += `      <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-power"/></svg>\n`;
_ += `      ${ Lang('leave from group') }\n`;
_ += `    </div>\n`;


_ += `    <div hide-page-main hide-page-user hide-permission-is-member-1 flex-x center gap hover padding event="group/join" onclick="Components.Book.hide();">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-plus"/></svg>\n`;
_ += `      ${ Lang('join group') }\n`;
_ += `    </div>\n`;

_ += `  </div>\n`;
_ += `</div>\n`;



;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuGroupProfile/Form.Group.html
$Rendex["Form.Group"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.Group"];
let _ = "";
_ += `<div tab-panel style="border-top: 1.5px solid var(--light);">\n`;
_ += `  <div tab-title></div>\n`;
_ += `  <div tab-menus>\n`;
_ += `    <div tab-menu>\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-round"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>${ Lang('group profile') }</div>\n`;
_ += `        <div muted>${ Lang('group image,name,nick,about_me') }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu>\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-at-sign"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>${ Lang('accounts') }</div>\n`;
_ += `        <div muted>${ Lang('social accounts') }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu>\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-eye-lock"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>${ Lang('group permissions') }</div>\n`;
_ += `        <div muted>${ Lang('discovery,join,abuse,monatization') }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-badge"/></svg>${ Lang('badges') }</div>\n`;
_ += `    <div tab-menu>\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-handshake"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>Partnerlik</div>\n`;
_ += `        <div muted>Partner programı başvurusu</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu onclick="App.CommunityAdmin.LoadSection('members')">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-users-round"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>Üyeler</div>\n`;
_ += `        <div muted>Roller ve erişim kısıtlaması</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu onclick="App.CommunityAdmin.LoadSection('roles')">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-key-round"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>Roller</div>\n`;
_ += `        <div muted>Sahip, yönetici ve moderatörler</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu onclick="App.CommunityAdmin.LoadSection('channels')">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-messages-square"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>Kanallar</div>\n`;
_ += `        <div muted>Görünürlük özeti</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu onclick="App.CommunityAdmin.LoadSection('moderation')">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-shield"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>Moderasyon</div>\n`;
_ += `        <div muted>Bu topluluğun şikâyetleri</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu onclick="App.CommunityAdmin.LoadSection('audit')">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-scroll-text"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>Denetim Geçmişi</div>\n`;
_ += `        <div muted>Rol değişiklikleri</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `  <div tab-areas>\n`;
_ += `    <div tab-area>\n`;
_ += `      <topluyo-form \n`;
_ += `        api="/!api/group/set/profile" \n`;
_ += `        ondone="\n`;
_ += `          //$Base.set('user.image',response.data.image);\n`;
_ += `          //$Base.set('user.name',response.data.name);\n`;
_ += `          //$Base.set('user.nick',response.data.nick);\n`;
_ += `          //$Base.set('user.about_us',response.data.about_us);\n`;
_ += `        " \n`;
_ += `        x-success-message="${ Lang('group profile updated' ) }" \n`;
_ += `        style="font-size:1.125em;"\n`;
_ += `      >\n`;
_ += `        <input type="number" name="group_id" value="${ Route.group_id }" style="display:none">\n`;
_ += `        <div flex-x center gap-1>\n`;
_ += `          <div flex-cx favicon down style="font-size:6em;">\n`;
_ += `            <img image-selector="group,256,40" src="${ Components.CdnUrl($Base.get($GROUP+'.image') || '') }" onerror="this.removeAttribute('src')" style="min-width: unset;">\n`;
_ += `            <input style="display:none" type="text" aria-label="Sunucu görseli" name="image" value="${ $Base.get($GROUP+'.image') }">\n`;
_ += `          </div>\n`;
_ += `          <div flex-y space gap-1>\n`;
_ += `            <div input-placeholder>\n`;
_ += `              <label aria-label="${ Lang('group name') }">\n`;
_ += `                <input name="name" placeholder="${ Lang('group name') }" value="${ $Base.get($GROUP+'.name') }">\n`;
_ += `              </label>\n`;
_ += `            </div>\n`;

_ += `            <div input-placeholder>\n`;
_ += `              <label disabled name="nick" aria-label="${ Lang('group nick') }">\n`;
_ += `                <input disabled name="nick" placeholder="${ Lang('group nick') }" value="${ $Base.get($GROUP+'.nick') }">\n`;
_ += `              </label>\n`;
_ += `            </div>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
_ += `        <br>\n`;
_ += `        <div input-placeholder>\n`;
_ += `          <label aria-label="${ Lang('group description') }">\n`;
_ += `            <textarea name="description" placeholder="${ Lang('group description') }" style="padding-top:1em;height: 7em;">${ $Base.get($GROUP+'.description') }</textarea>\n`;
_ += `          </label>\n`;
_ += `        </div>\n`;
_ += `        <div flex-x style="font-size:.9em">\n`;
_ += `          <space></space>\n`;
_ += `          <div button down topluyo-modal-confirm-button>${ Lang('save') }</div>\n`;
_ += `        </div>\n`;
_ += `      </topluyo-form>    \n`;
_ += `    </div>\n`;


_ += `    <div tab-area>\n`;
_ += `      <topluyo-form flex-y gap\n`;
_ += `        api="/!api/user/set/socials" \n`;
_ += `        ondone="Route.api({api:'/!api/user/info','setify':'user'})"\n`;
_ += `      >\n`;
 let socials = ["social_instagram","social_x","social_youtube","social_tiktok","social_kick","social_twitch","social_steam","social_github","social_linkedin","social_website"]
for (let [$i , $social ] of Object.entries(socials )) {
_ += `          <div flex-x center gap>\n`;
_ += `            <div documenter-icon="${ $social.split('_')[1] }"></div>\n`;
_ += `            <div muted>${ App.Header.socialLinkStarts[$social.split('_')[1]] }</div>\n`;
_ += `            <input space type="text" aria-label="${ $social.split('_')[1] }" name="${ $social }" value="${ $Base.get('user.'+$social) }" style="min-width: 100px;" placeholder="${ $social.split('_')[1] }">\n`;
_ += `          </div>\n`;
}
_ += `        <div flex-x style="font-size:.9em">\n`;
_ += `          <space></space>\n`;
_ += `          <div button down topluyo-modal-confirm-button>${ Lang('save') }</div>\n`;
_ += `        </div>\n`;
_ += `      </topluyo-form>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area>\n`;
_ += `      <topluyo-form api="/!api/group/set/permissions" grid-form style="align-items:center;">\n`;
_ += `        <input type="number" name="group_id" value="${ Route.group_id }" style="display:none">\n`;


_ += `        <label>${ Lang('discover me') }:</label>\n`;
_ += `        <select type="number" name="discover_me" value="${ $Base.get($GROUP+'.discover_me') }">\n`;
_ += `          <option value="1">${ Lang('yes') }</option>\n`;
_ += `          <option value="0">${ Lang('no') }</option>\n`;
_ += `        </select>\n`;

_ += `        <label>${ Lang('membership method') }:</label>\n`;
_ += `        <select type="number" name="everyone_member" value="${ $Base.get($GROUP+'.everyone_member') }">\n`;
_ += `          <option value="0">${ Lang('controlled membership (request, acceptance)') }</option>\n`;
_ += `          <option value="1">${ Lang('anyone can become a member') }</option>\n`;
_ += `        </select>\n`;

_ += `        <label>${ Lang('abuse filter') }:</label>\n`;
_ += `        <select type="number" name="abuse_filter" value="${ $Base.get($GROUP+'.abuse_filter') }">\n`;
_ += `          <option value="0">${ Lang('passive') }</option>\n`;
_ += `          <option value="1">${ Lang('active') }</option>\n`;
_ += `        </select>\n`;


_ += `        <label>${ Lang('enable monetization') }:</label>\n`;
_ += `        <div>\n`;
_ += `          <select type="number" name="enable_ads" value="${ $Base.get($GROUP+'.enable_ads') }">\n`;
_ += `            <option value="0">${ Lang('passive') }</option>\n`;
_ += `            <option value="1">${ Lang('active') }</option>\n`;
_ += `          </select>\n`;
_ += `          <div mute>${ Lang('enable monetization info') }</div>\n`;
_ += `        </div>\n`;

_ += `        <label></label>\n`;
_ += `        <div flex-x>\n`;
_ += `          <space></space>\n`;
_ += `          <div button down topluyo-modal-confirm-button>${ Lang('save') }</div>\n`;
_ += `        </div>\n`;

_ += `      </topluyo-form>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area>\n`;

_ += `      <topluyo-group class="hide">\n`;
_ += `        <topluyo-group-title>${ Lang('create badge') }</topluyo-group-title>\n`;
_ += `        <topluyo-form api="/!api/badge/add" onsubmit="console.log('WRITE HERE')" success-message="${ Lang('badge created') }" flex-y gap>\n`;
_ += `          <input style="display:none" type="number" name="group_id" value="${ $Base.get('group.id') }">\n`;
_ += `          <div flex-x gap-1>\n`;
_ += `            <div flex-cx>\n`;
_ += `              <img image-selector="badge,128,20" favicon down src="">\n`;
_ += `              <input style="display:none" type="text" name="image" value="">\n`;
_ += `            </div>\n`;
_ += `            <div flex-y space gap>\n`;
_ += `              <div flex-x gap>\n`;
_ += `                <input space style="font-size:.8em;" name="name" placeholder="${ Lang('badge name...') }" slugify="[name=nick]">\n`;
_ += `                <input space style="font-size:.8em;" name="nick" placeholder="${ Lang('badge nick...') }">\n`;
_ += `              </div>\n`;
_ += `              <div flex-x gap>\n`;
_ += `                <input space style="font-size:.8em;" name="description" placeholder="${ Lang('badge description...') }">\n`;
_ += `              </div>\n`;
_ += `            </div>\n`;
_ += `          </div>\n`;
_ += `          <div space flex-x center gap>\n`;
_ += `            <select name="level" style="font-size:.8em;">\n`;
_ += `              <option value="1/5">1 ${ Lang('badge') }/5 TURBO</option>\n`;
_ += `              <option value="3/10">3 ${ Lang('badge') }/10 TURBO</option>\n`;
_ += `              <option value="7/20">7 ${ Lang('badge') }/20 TURBO</option>\n`;
_ += `              <option value="16/40">16 ${ Lang('badge') }/40 TURBO</option>\n`;
_ += `              <option value="40/80">40 ${ Lang('badge') }/80 TURBO</option>\n`;
_ += `            </select>\n`;
_ += `            <button style="font-size:.8em;" topluyo-form-confirm-button>${ Lang("create") }</button>\n`;
_ += `          </div>\n`;
_ += `        </topluyo-form>\n`;
_ += `      </topluyo-group>\n`;


_ += `      <div flex-x center gap>\n`;
_ += `        <h2 style="margin: 0;" space>Rozetler</h2>\n`;
_ += `        <div icon-button aria-label="Ekle" onclick="this.parent.prev.classList.toggle('hide')"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-plus"/></svg></div>\n`;
_ += `      </div>\n`;


_ += `      <div flex-y gap>\n`;
for (let [$key , $val ] of Object.entries($Base.get("=badge."+Route.group_id,[]) )) {
_ += `          <div class="marktop-box" style="order:${ $val['total'] }">\n`;
_ += `            <div flex-x gap >\n`;
_ += `              <img src="${ MARKTOP.fixurl($val['image']) }" style="width: 3em;height: 3em;object-fit: contain;">\n`;
_ += `              <div flex-y space>\n`;
_ += `                <div flex-x gap center>\n`;
_ += `                  <div>${ $val['name'] }</div>\n`;
_ += `                  <!-- <div muted>[${ Route.group_nick }:${ $val['nick'] }]</div> -->\n`;
_ += `                </div>\n`;
_ += `                <div muted>${ $val['description'] }</div>\n`;
_ += `                <div flex-x gap style="font-size:.8em;margin-top:.5em;">\n`;
_ += `                  <base-search space user-search list="" placeholder="arama" style="--border-radius:.7em;"></base-search>\n`;
_ += `                  <button style="font-size:.8em;" onclick="if(this.prev.value){ Button.loader(this,Route.api({api:'/!api/badge/give',data:{user_id:this.prev.value.user_id,badge_id:${ $val['id'] }  }}).then(documenter.alert.status)) }">${ Lang('badge give') }</button>\n`;
_ += `                  <div style="align-self:center;">${ $val["used"] }/${ $val["total"] }</div>\n`;
_ += `                </div>\n`;
_ += `                <div muted style="word-break: break-all;">\n`;
_ += `                  #${ $val['user_ids'] }\n`;
_ += `                </div>\n`;
_ += `              </div>\n`;
_ += `            </div>\n`;
_ += `          </div>\n`;
}
_ += `      </div>\n`;


_ += `    </div>\n`;

_ += `    <div tab-area>\n`;
_ += `      <div $set="groups.${ Route.group_id }.partner_status" $rendex="Group.Partner.Area">${ $Rendex['Group.Partner.Area']() }</div>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area>\n`;
_ += `      <div flex-y gap>\n`;
_ += `        <div community-search flex-x gap wrap>\n`;
_ += `          <label flex-y gap style="flex:1;min-width:12em">\n`;
_ += `            <span style="font-size:.85em">Üye ara</span>\n`;
_ += `            <input community-search-input type="search" placeholder="ad, @nick veya id" aria-label="Üye ara">\n`;
_ += `          </label>\n`;
_ += `          <button type="button" class="em-btn em-btn--primary em-btn--sm" onclick="App.CommunityAdmin.DoSearch()">Ara</button>\n`;
_ += `        </div>\n`;
_ += `        <div community-members-body flex-y gap>\n`;
_ += `          <div class="loading-box" role="status">Yükleniyor…</div>\n`;
_ += `        </div>\n`;
_ += `        <div community-pager flex-x center gap>\n`;
_ += `          <button type="button" class="em-btn em-btn--ghost em-btn--sm" community-members-prev onclick="App.CommunityAdmin.MembersPage(-1)">Önceki</button>\n`;
_ += `          <span muted community-members-page></span>\n`;
_ += `          <button type="button" class="em-btn em-btn--ghost em-btn--sm" community-members-next onclick="App.CommunityAdmin.MembersPage(1)">Sonraki</button>\n`;
_ += `        </div>\n`;
_ += `        <span muted>Rol değişiklikleri gerekçeyle denetim geçmişine yazılır. Sahip yalnızca sahiplik devriyle değişir.</span>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area>\n`;
_ += `      <div community-roles-body flex-y gap>\n`;
_ += `        <div class="loading-box" role="status">Yükleniyor…</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area>\n`;
_ += `      <div flex-y gap>\n`;
_ += `        <span muted>Kanal görünürlükleri: <b>Herkese açık</b> herkes, <b>Topluluk</b> üyeler, <b>Özel</b> yalnızca açıkça yetkili üyeler. Kanal ekleme/düzenleme kenar çubuğundaki kanal menülerinden yapılır.</span>\n`;
_ += `        <div community-channels-body flex-y gap>\n`;
_ += `          <div class="loading-box" role="status">Yükleniyor…</div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area>\n`;
_ += `      <div community-moderation-body flex-y gap>\n`;
_ += `        <div class="loading-box" role="status">Yükleniyor…</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area>\n`;
_ += `      <div community-audit-body flex-y gap>\n`;
_ += `        <div class="loading-box" role="status">Yükleniyor…</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `  </div>\n`;
_ += `</div>\n`;




;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuGroupProfile/Form.Group.html -> Group.Partner.Area 
$Rendex["Group.Partner.Area"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Group.Partner.Area"];
let _ = "";
 let partnerStatus = $_ || $Base.get('groups.' + Route.group_id + '.partner_status') || 0
_ += `  <h2>Partnerlik</h2>\n`;
_ += `  <div muted style="margin-bottom:1em;">Partner sunucular rozet ve öne çıkma avantajı kazanır. Başvuru için aşağıdaki şartların tamamı gerekir.</div>\n`;
if (partnerStatus==2) {
_ += `    <div padding flex-x center gap style="color:var(--primary);"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-badge"/></svg><b>Bu sunucu partner!</b></div>\n`;
} else if (partnerStatus==1) {
_ += `    <div padding flex-x center gap><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-hourglass"/></svg><b>Başvurun inceleniyor.</b></div>\n`;
} else {
 let partnerMemberCount = $Base.get('groups.' + Route.group_id + '.readonly_member_count') || 0
 let partnerCreatedDays = (Date.now() - new Date($Base.get('groups.' + Route.group_id + '.created_at')).getTime()) / 86400000
 let partnerChecks = [["En az 10 üye", partnerMemberCount >= 10], ["En az 3 günlük sunucu", partnerCreatedDays >= 3], ["Sunucu açıklaması dolu", !!$Base.get('groups.' + Route.group_id + '.description')], ["Sunucu ikonu yüklenmiş", !!$Base.get('groups.' + Route.group_id + '.image')], ["Keşfet listesinde görünür", ($Base.get('groups.' + Route.group_id + '.discover_me') || 0) > 0]]
 let partnerMissing = partnerChecks.filter(e => !e[1]).length
_ += `    <div flex-y gap>\n`;
for (let [$i , $sart] of Object.entries(partnerChecks )) {
_ += `        <div flex-x center gap>\n`;
if ($sart[1]) {
_ += `            <svg class="em-icon em-icon--success" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-check"/></svg>\n`;
} else {
_ += `            <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-x"/></svg>\n`;
}
_ += `          <div>${ $sart[0] }</div>\n`;
_ += `        </div>\n`;
}
_ += `    </div>\n`;
_ += `    <div style="margin-top:1em;">\n`;
_ += `      <div button down partner-apply-button style="${ partnerMissing > 0 ? 'opacity:.5;pointer-events:none;' : '' }" onclick="Components.GroupPartner.Apply(this)">Başvuru Yap</div>\n`;
if (partnerMissing>0) {
_ += `        <div muted style="font-size:.8em;margin-top:.4em;">${ partnerMissing } şart eksik - başvuru kapalı.</div>\n`;
}
_ += `    </div>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/2FAInstall.html
$Rendex["2FAInstall"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["2FAInstall"];
let _ = "";
_ += `<div id="install-2fa" code="${ $_ }" flex-y center gap>\n`;
_ += `  <style>\n`;
_ += `    #install-2fa-image-container{\n`;
_ += `      padding: 3em;\n`;
_ += `      background: white;\n`;
_ += `      border-radius: .5em;\n`;
_ += `      width: 100%;\n`;
_ += `      display: flex;\n`;
_ += `      align-items: center;\n`;
_ += `      justify-content: center;\n`;
_ += `    }\n`;

_ += `  </style>\n`;
_ += `  <div id="install-2fa-image-container"></div>\n`;

_ += `  <br>\n`;
_ += `  <div input-placeholder style="width:100%;font-size:1.5em;">\n`;
_ += `    <label aria-label="${ Lang('code') }">\n`;
_ += `      <input space type="number" value="" onkeyup="if(this.value.length==6){\n`;
_ += `        Route.api({api:'/!api/user/2fa/verify',data:{code:this.value}}).then(e=>{\n`;
_ += `          if(e.status=='success'){\n`;
_ += `            Components.Question.hide()\n`;
_ += `            documenter.alert.success(Lang('success'));\n`;
_ += `            //$Base.set('#2faVerified',1);\n`;
_ += `          }else{\n`;
_ += `            documenter.alert.error(Lang('error'));\n`;
_ += `          }\n`;
_ += `        })\n`;
_ += `      }">\n`;
_ += `    </label>\n`;
_ += `  </div>\n`;
_ += `  <br>\n`;
_ += `  <div muted style="width:100%;font-size:.9em;text-align:center;">\n`;
_ += `    QR okutamıyorsan gizli anahtarı uygulamana elle gir:\n`;
_ += `    <code style="user-select:text;cursor:copy;word-break:break-all;" onclick="Copier('${ $_ }');documenter.alert.success(Lang('copied'))" title="Kopyala">${ $_ }</code>\n`;
_ += `  </div>\n`;
_ += `  <br>\n`;
_ += `</div>\n`;






;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/ContextMenuUserProfile.html
$Rendex["ContextMenuUserProfile"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuUserProfile"];
let _ = "";
_ += `<div id="user-profile-book">\n`;
_ += `  <div book flex-y user-profile-book-inner role="menu" aria-label="Kullanıcı menüsü">\n`;
_ += `    <div user-profile-header></div>\n`;

_ += `    <div user-profile-box>\n`;
_ += `      <div user-profile-actions></div>\n`;
_ += `    </div>\n`;

_ += `    <div user-profile-box>\n`;
_ += `      <div out-content flex-x center gap hover padding onclick="\n`;
_ += `        Components.Book.hide()\n`;
_ += `        Components.Question({title:Lang('register'),text:$Rendex['Login_WithQR_Camera'](),button:false})\n`;
_ += `      ">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-scan-qr-code"/></svg>\n`;
_ += `        ${ Lang('connect a device with qr') }\n`;
_ += `      </div>\n`;

_ += `      <div flex-x center gap hover padding onclick="\n`;
_ += `        document.documentElement.classList.toggle('theme-dark');\n`;
_ += `        document.documentElement.classList.toggle('theme-light');\n`;
_ += `        localStorage._theme=document.documentElement.classList.contains('theme-dark')?'theme-dark':'theme-light';\n`;
_ += `      ">\n`;
_ += `        <div flex-x>\n`;
_ += `          <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-sun"/></svg>\n`;
_ += `        </div>\n`;
_ += `        ${ Lang('change theme') }\n`;
_ += `      </div>\n`;

_ += `      <div flex-x center gap hover padding onclick="Components.Book.hide();Components.Modal({title:Lang('settings'),text:$Rendex['Form.Profile'](),button:false})">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-settings"/></svg>\n`;
_ += `        ${ Lang('settings') }\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `    <div user-profile-box user-profile-box-danger>\n`;
_ += `      <div flex-x center gap hover padding onclick='User.logout()'>\n`;
_ += `        <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-power"/></svg>\n`;
_ += `        ${ Lang('logout') }\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/Form.Profile.html
$Rendex["Form.Profile"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.Profile"];
let _ = "";
_ += `<div tab-panel style="border-top: 1.5px solid var(--light);">\n`;
_ += `  <div tab-title></div>\n`;
_ += `  <div tab-menus>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-round"/></svg>\n`;

_ += `      <div flex-y>\n`;
_ += `        <div>${ Lang('my profile') }</div>\n`;
_ += `        <div muted>${ Lang('image,name,nick,about_me') }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-at-sign"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>${ Lang('accounts') }</div>\n`;
_ += `        <div muted>${ Lang('social accounts') }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-round-key"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>${ Lang('security') }</div>\n`;
_ += `        <div muted>${ Lang('email,2fa,password') }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-eye-lock"/></svg>${ Lang('permissions') }</div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-circle-x"/></svg>${ Lang('blocked users') }</div>\n`;
_ += `    <div tab-menu onclick="Route.api({'api':'/!api/user/devices',idfy:'#devices'})"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-monitor-smartphone"/></svg>${ Lang('devices' ) }</div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-bell"/></svg>${ Lang('notifications') }</div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-keyboard"/></svg>${ Lang('shortcuts') }</div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-palette"/></svg>${ Lang('theme') }</div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-puzzle"/></svg>Widgetlar</div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-globe"/></svg>Diller</div>\n`;
_ += `  </div>\n`;
_ += `  <div tab-areas>\n`;
_ += `    <div tab-area>\n`;
_ += `      <topluyo-form \n`;
_ += `        api="/!api/user/set/profile" \n`;
_ += `        ondone="$Base.set('user.image',response.data.image);$Base.set('user.name',response.data.name);$Base.set('user.nick',response.data.nick);$Base.set('user.about_us',response.data.about_us);$Base.set('user.background',response.data.background);" \n`;
_ += `        success-message="${ Lang('profile updated' ) }" \n`;
_ += `        style="font-size:1em;"\n`;
_ += `      >\n`;
_ += `        <div flex-x center gap-1 flex-y-on-mobile>\n`;
_ += `          <div flex-cx favicon down style="font-size:6em;">\n`;
_ += `            <img image-selector="profile,256,20" src="${ Components.CdnUrl($Base.get('user.image') || '', {w:256,h:256,q:80}) }" style="min-width: unset;">\n`;
_ += `            <input style="display:none" type="text" aria-label="Profil görseli" name="image" value="${ $Base.get('user.image') }">\n`;
_ += `          </div>\n`;
_ += `          <div flex-y space gap-1 style="width:100%;">\n`;
_ += `            <div input-placeholder>\n`;
_ += `              <label aria-label="${ Lang('user name') }">\n`;
_ += `                <input name="name" placeholder="${ Lang('user name') }" value="${ $Base.get('user.name') }">\n`;
_ += `              </label>\n`;
_ += `            </div>\n`;

_ += `            <div input-placeholder>\n`;
_ += `              <label name="nick" aria-label="${ Lang('user nick') }">\n`;
_ += `                <input name="nick" placeholder="${ Lang('user nick') }" value="${ $Base.get('user.nick') }" oninput="user_nick_name_debounce();this.parent.removeAttribute('status')">\n`;
_ += `              </label>\n`;
_ += `            </div>\n`;

 let nickChangeTime = ($Data['user'] || {}).nick_name_change_time || 0
if ( +(new Date())/1000 - nickChangeTime > 60*60*24*15 ) {
_ += `              <div flex-x center gap>\n`;
_ += `                <svg class="em-icon em-icon--success" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-check"/></svg>\n`;
_ += `                <div flex-y>\n`;
_ += `                  <div muted>${ Lang('last nick name change') }: ${ nickChangeTime ? TimeDiff(nickChangeTime) : 'Daha önce değiştirilmedi' }</div>\n`;
_ += `                  <div muted>${ Lang('you can change your username') }</div>\n`;
_ += `                </div>\n`;
_ += `              </div>\n`;
} else {
_ += `              <div flex-x center gap>\n`;
_ += `                <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-x"/></svg>\n`;
_ += `                <div flex-y>\n`;
_ += `                  <div muted>${ Lang('last nick name change') }: ${ TimeDiff(nickChangeTime) }</div>\n`;
_ += `                  <div muted>${ Lang('you can change your username on $0',TimeDiff(nickChangeTime+60*60*24*15)) }</div>\n`;
_ += `                </div>\n`;
_ += `              </div>\n`;
}
_ += `          </div>\n`;
_ += `        </div>\n`;
_ += `        <br>\n`;
_ += `        <div flex-y gap-1 style="width:100%;margin:.4em 0 1.4em;">\n`;
_ += `          <div muted style="font-size:.8em;">Afiş (banner)</div>\n`;
_ += `          <div flex-cx down style="width:100%;border-radius:.6em;overflow:hidden;background:linear-gradient(120deg,var(--primary),#c98a1e);">\n`;
_ += `            <img image-selector="banner,1360,110" src="${ Components.CdnUrl($Base.get('user.background') || '', {w:960,h:339,q:80}) }" onerror="this.removeAttribute('src')" style="width:100%;display:block;aspect-ratio:17/6;max-height:12em;object-fit:cover;min-width:unset;">\n`;
_ += `            <input style="display:none" type="text" aria-label="Afiş görseli" name="background" value="${ $Base.get('user.background') }">\n`;
_ += `          </div>\n`;
_ += `          <div muted style="font-size:.75em;">Görsele tıklayarak afiş seçebilirsin (en fazla 110KB).</div>\n`;
_ += `        </div>\n`;
_ += `        <div input-placeholder>\n`;
_ += `          <label aria-label="${ Lang('user about') }">\n`;
_ += `            <textarea name="about_me" placeholder="${ Lang('user about') }" style="padding-top:1em;height: 7em;">${ $Base.get('user.about_me') }</textarea>\n`;
_ += `          </label>\n`;
_ += `        </div>\n`;
_ += `        <div flex-x style="font-size:.9em">\n`;
_ += `          <space></space>\n`;
_ += `          <div button down topluyo-modal-confirm-button>${ Lang('save') }</div>\n`;
_ += `        </div>\n`;
_ += `      </topluyo-form>    \n`;
_ += `    </div>\n`;


_ += `    <div tab-area>\n`;
_ += `      <topluyo-form flex-y gap\n`;
_ += `        api="/!api/user/set/socials" \n`;
_ += `        ondone="Route.api({api:'/!api/user/info','setify':'user'})"\n`;
_ += `        success-message="${ Lang('profile updated' ) }" \n`;
_ += `      >\n`;
 let socials = ["social_instagram","social_x","social_youtube","social_tiktok","social_kick","social_twitch","social_steam","social_github","social_linkedin","social_website"]
for (let [$i , $social ] of Object.entries(socials )) {
_ += `          <div flex-x center gap>\n`;
_ += `            <div documenter-icon="${ $social.split('_')[1] }"></div>\n`;
_ += `            <div muted>${ App.Header.socialLinkStarts[$social.split('_')[1]] }</div>\n`;
_ += `            <input space type="text" aria-label="${ $social.split('_')[1] }" name="${ $social }" value="${ $Base.get('user.'+$social) }" style="min-width: 100px;" placeholder="${ $social.split('_')[1] }">\n`;
_ += `          </div>\n`;
}
_ += `        <div flex-x style="font-size:.9em">\n`;
_ += `          <space></space>\n`;
_ += `          <div button down topluyo-modal-confirm-button>${ Lang('save') }</div>\n`;
_ += `        </div>\n`;
_ += `      </topluyo-form>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area>\n`;
_ += `      <div flex-y gap>\n`;

_ += `        <br>\n`;
_ += `        <form flex-x center gap onsubmit="return false">\n`;
_ += `          <div input-placeholder space>\n`;
_ += `            <label aria-label="${ Lang('email address') }">\n`;
_ += `              <input space readonly type="password" value="${ attr($Base.get('user.email')) }">\n`;
_ += `            </label>\n`;
_ += `          </div>\n`;
_ += `          <div padding over down role="button" aria-label="Göster/Gizle" style="opacity:.8;font-size:.9em;" onclick="Input.toggleVisibility(this.prev.firstElementChild.firstElementChild)"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-eye"/></svg>Hide/Show</div>\n`;
_ += `        </form>\n`;
_ += `        <br>\n`;
if ($Base.get("user.2fa_verify")==0) {
_ += `          <div $on="user.2fa_verify" $call="this.style.display=$Base.get('user.2fa_verify')?'none':null" flex-y gap>  \n`;
_ += `            <div flex-x center gap>\n`;
_ += `              <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-info"/></svg>\n`;
_ += `              ${ Lang('your account has not 2fa') }\n`;
_ += `            </div>\n`;
_ += `            <div muted style="font-size:.9em;">\n`;
_ += `              Google Authenticator, Microsoft Authenticator, Authy, Aegis, FreeOTP, 1Password, Bitwarden\n`;
_ += `              gibi TOTP destekli tüm doğrulama uygulamalarıyla kullanılabilir.\n`;
_ += `            </div>\n`;


_ += `            <div button down onclick="Route.api({api:'/!api/user/2fa/get',setify:'#2facode'}).then(e=>{\n`;
_ += `              let question = Components.Question({text:$Rendex['2FAInstall'](e.data)})\n`;
_ += `              $('.topluyo-modal-footer',question).remove()\n`;

_ += `            })">${ Lang('install 2fa') }</div>\n`;
_ += `          </div>\n`;
}


_ += `        <div $on="user.2fa_verify" $call="this.style.display=$Base.get('user.2fa_verify')?null:'none'" flex-x center gap style="${ $Base.get('user.2fa_verify')?'':'display:none' }">\n`;
_ += `          <svg class="em-icon em-icon--success" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-check"/></svg>\n`;
_ += `          ${ Lang('your account have 2fa') }\n`;
_ += `        </div>\n`;

_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area>\n`;

_ += `      <h2>${ Lang('permissions') }</h2>\n`;

_ += `      <topluyo-form grid-form="" \n`;
_ += `        api="/!api/user/set/privacy"\n`;
_ += `        ondone="Route.api({api:'/!api/user/info','setify':'user'})"\n`;
_ += `        success-message="${ Lang('profile updated' ) }" \n`;
_ += `      >\n`;
_ += `        <label>arama ayarları:</label>\n`;
_ += `        <select type="number" aria-label="Arama ayarları" name="everyone_call" value="${ $Base.get('user.everyone_call') }">\n`;
_ += `          <option value="0">arkadaşlarım arayabilir</option>\n`;
_ += `          <option value="1">herkes arayabilir</option>\n`;
_ += `        </select>\n`;

_ += `        <label>mesaj ayarları:</label>\n`;
_ += `        <select type="number" aria-label="Mesaj ayarları" name="everyone_message" value="${ $Base.get('user.everyone_message') }">\n`;
_ += `          <option value="0">arkadaşlarım mesaj atabilir</option>\n`;
_ += `          <option value="1">herkes mesaj atabilir</option>\n`;
_ += `        </select>\n`;


_ += `        <label></label>\n`;
_ += `        <div flex-x style="font-size:.9em">\n`;
_ += `          <space></space>\n`;
_ += `          <div button down topluyo-modal-confirm-button>${ Lang('save') }</div>\n`;
_ += `        </div>\n`;

_ += `      </topluyo-form>\n`;

_ += `    </div>\n`;

_ += `    <div tab-area>\n`;
_ += `      <div flex-y gap $set="blocked" $rendex="Form.Profile_BlockedUsers">\n`;
_ += `        ${ $Rendex['Form.Profile_BlockedUsers']() }\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area style="position:relative;">\n`;

_ += `      <!--<h2>${ Lang('devices') }</h2>-->\n`;
_ += `      <div $set="#devices" $rendex="Form.ProfileDevices">\n`;
_ += `        <div class="loading" style="font-size:2em;opacity:.8;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)"></div>\n`;
_ += `      </div>\n`;

_ += `    </div>\n`;




_ += `    <div tab-area use-rendex="user -> Form.Profile.Notification">\n`;

_ += `    </div>\n`;


_ += `    <div tab-area>\n`;
_ += `      <h2>${ Lang('shortcuts') }</h2>\n`;
if ( window.Electron ) {
_ += `      <div flex-x gap>\n`;
_ += `        <div flex-y style="flex:4;">\n`;
_ += `          <div>${ Lang('in app toggle microphone') }</div>\n`;
_ += `          <div muted>${ Lang('its working in only Win,Mac,Linux') }</div>\n`;
_ += `        </div>\n`;
_ += `        <div tabindex="0" style="flex:1;border: 2px solid #8882;display: flex;align-items: center;justify-content: center;border-radius: 1em;" \n`;
_ += `          onclick="this.innerHTML='<b muted style=\`text-align:center;\`>'+Lang('click a key')+'</b>';" \n`;
_ += `          onkeydown="localStorage.setItem('Electron.SetPTTKey.Value',event.keyCode);this.textContent=KeyToString(event.keyCode);this.blur();event.preventDefault();Electron.SetPTTKey(event.keyCode);return false;">\n`;
_ += `          ${ KeyToString(parseInt(localStorage.getItem('Electron.SetPTTKey.Value') || 71)).toUpperCase() }\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
}
_ += `    </div>\n`;


_ += `    <div tab-area>\n`;
_ += `      <h2>Özel Tema</h2>\n`;
_ += `      <textarea aria-label="Özel tema"\n`;
_ += `        onkeydown="if (event.key === 'Tab') { event.preventDefault(); };"\n`;
_ += `        onkeyup="localStorage.setItem('my_topluyo_theme',this.value);$('[my_topluyo_theme]').innerHTML=this.value"\n`;
_ += `        style="font-family:monospace;width: 100%;height: calc(100% - 5em);resize: none;overflow: auto;">${ localStorage.getItem("my_topluyo_theme") || "" }</textarea>\n`;
_ += `    </div>\n`;

_ += `    <div tab-area>\n`;
_ += `      <h2>Widgetlar</h2>\n`;
_ += `      <p muted>Uygulama widgetlarını buradan açıp yönetebilirsin.</p>\n`;
_ += `      <div style="margin-top:1em;">\n`;
_ += `        <button type="button" class="em-btn em-btn--primary" onclick="document.getElementById('button-widget') && document.getElementById('button-widget').click()">Widgetları Aç</button>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-area>\n`;
_ += `      <h2>Diller</h2>\n`;
_ += `      <p muted>Uygulama dilini buradan değiştirebilirsin.</p>\n`;
_ += `      <div style="margin-top:1em;">\n`;
_ += `        <button type="button" class="em-btn em-btn--primary" onclick="(document.querySelector('[button-language-selector]')||{}).click && document.querySelector('[button-language-selector]').click()">Dil Seç</button>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `</div>\n`;
_ += `</div>\n`;



















_ += `<style>\n`;
_ += `  /* ---- Ayarlar penceresi duzenlemeleri ---- */\n`;

_ += `  /* Genis ekran: daha genis modal */\n`;
_ += `  .topluyo-modal:has([tab-panel]) .topluyo-modal-container{\n`;
_ += `    max-width:900px;\n`;
_ += `    width:min(94vw, 900px);\n`;
_ += `    height:min(88vh, 760px);\n`;
_ += `    display:flex;\n`;
_ += `    flex-direction:column;\n`;
_ += `    -webkit-backdrop-filter:none;\n`;
_ += `    backdrop-filter:none;\n`;
_ += `  }\n`;
_ += `  .topluyo-modal:has([tab-panel]) .topluyo-modal-content{\n`;
_ += `    flex:1;\n`;
_ += `    min-height:0;\n`;
_ += `    overflow:hidden;\n`;
_ += `    display:flex;\n`;
_ += `    flex-direction:column;\n`;
_ += `    padding:0;\n`;
_ += `  }\n`;
_ += `  [tab-panel]{ min-width:0; overflow:hidden; flex:1; }\n`;
_ += `  @media (min-width:651px){\n`;
_ += `    [tab-menus]{ width:260px; min-width:220px; flex:0 0 auto; }\n`;
_ += `  }\n`;
_ += `  [tab-areas]{ min-width:0; display:flex; flex-direction:column; overflow:hidden; }\n`;
_ += `  [tab-area]{ min-width:0; overflow-x:hidden; flex:1; }\n`;

_ += `  /* Kaydet butonu: icerik kayar, buton altta sabit kalir */\n`;
_ += `  [tab-area] div:has(> [topluyo-modal-confirm-button]){\n`;
_ += `    position:sticky;\n`;
_ += `    bottom:-1em;\n`;
_ += `    z-index:3;\n`;
_ += `    background:var(--surface-1, #131210);\n`;
_ += `    padding:.6em 0;\n`;
_ += `  }\n`;

_ += `  /* Kaydirma cubuklari: ince ve koyu temaya uygun */\n`;
_ += `  [tab-menus], [tab-area],\n`;
_ += `  .topluyo-modal:has([tab-panel]) .topluyo-modal-content{\n`;
_ += `    scrollbar-width:thin;\n`;
_ += `    scrollbar-color: rgba(255,255,255,.18) transparent;\n`;
_ += `  }\n`;
_ += `  [tab-menus]::-webkit-scrollbar, [tab-area]::-webkit-scrollbar{\n`;
_ += `    width:6px; height:6px;\n`;
_ += `  }\n`;
_ += `  [tab-menus]::-webkit-scrollbar-track, [tab-area]::-webkit-scrollbar-track{\n`;
_ += `    background:transparent;\n`;
_ += `  }\n`;
_ += `  [tab-menus]::-webkit-scrollbar-thumb, [tab-area]::-webkit-scrollbar-thumb{\n`;
_ += `    background:rgba(255,255,255,.18); border-radius:3px;\n`;
_ += `  }\n`;
_ += `  [tab-menus]::-webkit-scrollbar-thumb:hover, [tab-area]::-webkit-scrollbar-thumb:hover{\n`;
_ += `    background:rgba(255,255,255,.3);\n`;
_ += `  }\n`;

_ += `  /* Orta genislik: formlar daralmasin */\n`;
_ += `  [tab-area] [input-placeholder]{ min-width:0; margin-top:.9em; }\n`;
_ += `  [tab-area] input, [tab-area] textarea, [tab-area] select{\n`;
_ += `    min-width:0; max-width:100%; box-sizing:border-box;\n`;
_ += `  }\n`;
_ += `  [tab-area] form > div,\n`;
_ += `  [tab-area] [topluyo-form] > div{\n`;
_ += `    min-width:0;\n`;
_ += `    flex-wrap:wrap;\n`;
_ += `  }\n`;
_ += `  [tab-area] form > div > div:first-child,\n`;
_ += `  [tab-area] [topluyo-form] > div > div:first-child{\n`;
_ += `    flex:0 1 auto;\n`;
_ += `    min-width:0;\n`;
_ += `  }\n`;
_ += `  [tab-area] form > div > div:last-child,\n`;
_ += `  [tab-area] [topluyo-form] > div > div:last-child{\n`;
_ += `    flex:1 1 12em;\n`;
_ += `    min-width:0;\n`;
_ += `  }\n`;

_ += `  /* Mobil / dar ekran: neredeyse tam ekran modal */\n`;
_ += `  @media (max-width:650px){\n`;
_ += `    .topluyo-modal:has([tab-panel]){\n`;
_ += `      overflow-x:hidden;\n`;
_ += `    }\n`;
_ += `    .topluyo-modal:has([tab-panel]) .topluyo-modal-container{\n`;
_ += `      width:100vw;\n`;
_ += `      max-width:100vw;\n`;
_ += `      height:100dvh;\n`;
_ += `      max-height:100dvh;\n`;
_ += `      border-radius:0;\n`;
_ += `      border:none;\n`;
_ += `    }\n`;
_ += `    [tab-menu]{ padding:.8em; }\n`;
_ += `  }\n`;
_ += `</style>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/Form.Profile.html -> Form.Profile.Notification 
$Rendex["Form.Profile.Notification"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.Profile.Notification"];
let _ = "";
_ += `  <!--\n`;
_ += `  <div flex-x center gap checkbox-group>\n`;
_ += `    <input value="${ $Base.get('user.enable_notification_') }" name="power_group" type="checkbox" switch>\n`;
_ += `    <label style="cursor:pointer;">${ Lang('enable notifications') }</label>\n`;
_ += `  </div>\n`;
_ += `  -->\n`;
_ += `  <div flex-sx center>\n`;
_ += `    <b muted>${ Lang('if you not get notification') }</b>\n`;
_ += `    <button down onclick="InitNotification()">${ Lang('reactive notifications') }</button>\n`;
_ += `  </div>\n`;
_ += `  <br>\n`;
_ += `  <topluyo-form view="Form.Profile.Notification">\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $Base.get('user.enable_notification_mention') }" name="mention" type="checkbox" switch>\n`;
_ += `      <label style="cursor:pointer;">${ Lang('enable notifications mention') }</label>\n`;
_ += `    </div>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $Base.get('user.enable_notification_message') }" name="message" type="checkbox" switch>\n`;
_ += `      <label style="cursor:pointer;">${ Lang('enable notifications message') }</label>\n`;
_ += `    </div>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $Base.get('user.enable_notification_turbo') }" name="turbo" type="checkbox" switch>\n`;
_ += `      <label style="cursor:pointer;">${ Lang('enable notifications turbo') }</label>\n`;
_ += `    </div>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $Base.get('user.enable_notification_friendship') }" name="friendship" type="checkbox" switch>\n`;
_ += `      <label style="cursor:pointer;">${ Lang('enable notifications friendship') }</label>\n`;
_ += `    </div>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $Base.get('user.enable_notification_news') }" name="news" type="checkbox" switch>\n`;
_ += `      <label style="cursor:pointer;">${ Lang('enable notifications news') }</label>\n`;
_ += `    </div>\n`;
_ += `  </topluyo-form>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/Form.ProfileDevices.html
$Rendex["Form.ProfileDevices"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.ProfileDevices"];
let _ = "";
_ += `<div flex-y>\n`;
_ += `  <style>\n`;
_ += `    [current-device=true]{\n`;
_ += `      order:-1;\n`;
_ += `    }\n`;
_ += `    [device-card]{\n`;
_ += `      border:1px solid var(--border, #8884);\n`;
_ += `      border-radius:12px;\n`;
_ += `      padding:.6em .7em;\n`;
_ += `      margin-top:.8em;\n`;
_ += `      background:var(--surface-2, #211E1A);\n`;
_ += `      min-width:0;\n`;
_ += `    }\n`;
_ += `    [device-card][current-device=true]{\n`;
_ += `      border-color:var(--primary);\n`;
_ += `      box-shadow:inset 0 0 0 1px var(--primary);\n`;
_ += `    }\n`;
_ += `    [device-card] [device-head]{\n`;
_ += `      flex-wrap:wrap;\n`;
_ += `      min-width:0;\n`;
_ += `    }\n`;
_ += `    [device-card] [device-fields]{\n`;
_ += `      min-width:0;\n`;
_ += `      flex-wrap:nowrap;\n`;
_ += `    }\n`;
_ += `    [device-card] [device-fields] [input-placeholder]{\n`;
_ += `      flex:1 1 auto;\n`;
_ += `      min-width:0;\n`;
_ += `    }\n`;
_ += `    [device-card] .device-action{\n`;
_ += `      flex:0 0 40px;\n`;
_ += `      width:40px;\n`;
_ += `      height:40px;\n`;
_ += `      min-width:40px;\n`;
_ += `      min-height:40px;\n`;
_ += `    }\n`;
_ += `    .em-sr{\n`;
_ += `      position:absolute;\n`;
_ += `      width:1px;\n`;
_ += `      height:1px;\n`;
_ += `      padding:0;\n`;
_ += `      margin:-1px;\n`;
_ += `      overflow:hidden;\n`;
_ += `      clip:rect(0,0,0,0);\n`;
_ += `      white-space:nowrap;\n`;
_ += `      border:0;\n`;
_ += `    }\n`;
_ += `  </style>\n`;
for (let [$i , $device] of Object.entries($_ )) {
 let deviceInfo = {}
 try { deviceInfo = JSON.parse($device.info.split("\n")[0]) || {} } catch(e) { deviceInfo = {} }
 let deviceBrowser = String(deviceInfo['browser'] || '').toLowerCase()
 let deviceName = String(deviceInfo['device'] || '').toLowerCase()
_ += `    <div $del="#devices.${ $i }" device-card flex-x gap current-device="${ $device.current ? "true" : "false" }">\n`;
_ += `      <div flex-y gap center>\n`;
if ( deviceBrowser && documenter.icons[deviceBrowser] ) {
_ += `          <div documenter-icon="${ deviceBrowser }"></div>\n`;
} else {
_ += `          <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-monitor-smartphone"/></svg>\n`;
}
if ( deviceName && documenter.icons[deviceName] ) {
_ += `          <div documenter-icon="${ deviceName }"></div>\n`;
}
_ += `        <button type="button" class="icon-button device-action" aria-label="Çıkış" style="color:var(--danger, #E05D4B)" onclick="Components.Question.alert({'text':Lang('are you sure exit from this device')},function(){ Button.loader(this,Route.api({'api':'/!api/user/logout',data:{device_id:'${ $device.id }'}}).then(e=>{Components.Question.hide();$Base.remove('#devices.${ $i }')})) })">\n`;
_ += `          <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-power"/></svg>\n`;
_ += `          <span class="em-sr">Çıkış</span>\n`;
_ += `        </button>\n`;
_ += `      </div>\n`;
_ += `      <div flex-y gap-1 space>\n`;
_ += `        <div device-head flex-x center gap>\n`;
_ += `          <div style="padding-left:.8em;opacity:.8">${ deviceInfo['os'] || '' }</div>\n`;
_ += `          <div muted>${ TimeDiff($device.expire) }</div>\n`;
if ( $device.current ) {
_ += `            <div auto-color="#00FF00" style="font-weight:bold;color:var(--color)">${ Lang('this device') }</div>\n`;
_ += `            <div button onclick="\n`;
_ += `              Button.loader(this,Route.api([\n`;
_ += `                {api:'/!api/user/logout',data:{other_id:'${ $device.id }' },\n`;
_ += `                {api:'/!api/user/devices',idfy:'#devices'}\n`;
_ += `              ]))\n`;
_ += `            ">${ Lang('logout other devices') }</div>\n`;
}
_ += `        </div>\n`;
_ += `        <div device-fields flex-x center gap>\n`;
_ += `          <div input-placeholder space>\n`;
_ += `            <label aria-label="${ Lang('ip address') }">\n`;
_ += `              <input type="password" style="padding: .5em 1em;" disabled placeholder="${ Lang('ip address') }" value="${ $device.ip }">\n`;
_ += `            </label>\n`;
_ += `          </div>\n`;
_ += `          <button type="button" class="icon-button device-action" aria-label="Göster/Gizle" onclick="Input.toggleVisibility(this.prev.firstElementChild.firstElementChild)">\n`;
_ += `            <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-eye"/></svg>\n`;
_ += `            <span class="em-sr">Göster/Gizle</span>\n`;
_ += `          </button>\n`;
_ += `          <button type="button" class="icon-button device-action" aria-label="Kopyala" onclick="Input.copyToClipboard(this.prev.prev.firstElementChild.firstElementChild)">\n`;
_ += `            <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg>\n`;
_ += `            <span class="em-sr">Kopyala</span>\n`;
_ += `          </button>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
}
_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/ContextMenuUserProfile/Form.Profile_BlockedUsers.html
$Rendex["Form.Profile_BlockedUsers"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.Profile_BlockedUsers"];
let _ = "";
for (let [$i, $blocked] of Object.entries($Base.get("blocked",{}))) {
_ += `  <div flex-x gap center $del="blocked.${ $blocked.id }">\n`;
_ += `    <img src="${ $blocked.image }" favicon style="font-size: 3em;filter: grayscale(1);box-shadow: none;">\n`;
_ += `    <div flex-y space>\n`;
_ += `      <div>${ $blocked.name }</div>\n`;
_ += `      <div muted>@${ $blocked.nick }</div>\n`;
_ += `    </div>\n`;
_ += `    <div over down padding auto-color="#FF0000" style="color:var(--color)"\n`;
_ += `      documenter-icon="person-cancel"\n`;
_ += `      onclick="Button.loader(this,Route.api({api:'/!api/user/unblock',data:{user_id:${ $blocked.id } }}))"\n`;
_ += `    ></div>\n`;
_ += `  </div>\n`;
};return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/Login/Login.html
$Rendex["Login"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Login"];
let _ = "";
_ += `<div flex-y gap padding>\n`;

_ += `  <style>\n`;
_ += `    .topluyo-modal-footer{\n`;
_ += `      display:none;\n`;
_ += `    }\n`;
_ += `  </style>\n`;

_ += `  <a onclick="Button.loader(this)" hide-on-electron down href="https://${ location.host }/!auth/!login/google/?go=${ location.host }" target='_top' padding style="background:#EEE;color:#222;border-radius: 4px;width:100%;" flex-cx gap>\n`;
_ += `    <svg style="height:24px;width:24px;" width="800px" height="800px" viewBox="-3 0 262 262" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid"><path d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027" fill="#4285F4"/><path d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1" fill="#34A853"/><path d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782" fill="#FBBC05"/><path d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251" fill="#EB4335"/></svg>\n`;
_ += `    ${ Lang('login with google') }\n`;
_ += `  </a>\n`;

_ += `  <a onclick="Button.loader(this)" hide-on-electron down href="https://${ location.host }/!auth/!login/kick/?go=${ location.host }" target='_top' padding style="background:#EEE;color:#222;border-radius: 4px;width:100%;" flex-cx gap>\n`;
_ += `    <svg style="height:24px;" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" stroke-linejoin="round" stroke-miterlimit="2"><path d="M37 .036h164.448v113.621h54.71v-56.82h54.731V.036h164.448v170.777h-54.73v56.82h-54.711v56.8h54.71v56.82h54.73V512.03H310.89v-56.82h-54.73v-56.8h-54.711v113.62H37V.036z" fill="#53fc18"></path></svg>\n`;
_ += `    ${ Lang('login with kick') }\n`;
_ += `  </a>\n`;

_ += `  <div down over padding style="background:#EEE;color:#222;border-radius: 4px;width:100%;" flex-cx gap\n`;
_ += `    onclick="Components.Question({title:Lang('login with email'),text:$Rendex['Login_WithEmail'](),button:false})"\n`;
_ += `  >\n`;
_ += `    <div documenter-icon="email"></div>\n`;
_ += `    ${ Lang('login with email') }\n`;
_ += `  </div>\n`;

_ += `  <div down over padding style="background:#EEE;color:#222;border-radius: 4px;width:100%;" flex-cx gap\n`;
_ += `    onclick="Components.Question({title:Lang('login with qr'),text:$Rendex['Login_WithQR'](),button:false})"\n`;
_ += `  >\n`;
_ += `    <div documenter-icon="qr"></div>\n`;
_ += `    ${ Lang('login with qr') }\n`;
_ += `  </div>\n`;


_ += `  <a onclick="Button.loader(this)" hide-not-electron down href="https://engelsizmeydan.engelsizforum.com" target="_blank" rel="noopener noreferrer" padding style="background:#EEE;color:#222;border-radius: 4px;width:100%;" flex-cx gap>\n`;
_ += `    <img src="/_logo.svg" style="height:24px;">\n`;
_ += `    ${ Lang('login with topluyo') }\n`;
_ += `  </a>\n`;

_ += `  <br>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/Login/Login_WithEmail.html
$Rendex["Login_WithEmail"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Login_WithEmail"];
let _ = "";
_ += `<form login-form flex-y gap-1\n`;
_ += `  style="padding:2em;padding-top:1em;"\n`;
_ += `  topluyo-form autocomplete="on" method="post"\n`;
_ += `  api="/!api/user/login" \n`;
_ += `  ondone="\n`;
_ += `    if(response.message=='login success'){\n`;
_ += `      const formData = new URLSearchParams();\n`;
_ += `      formData.append('access', response.data);\n`;
_ += `      fetch(ACCESS_END_POINT, {method: 'POST',headers: {'Content-Type': 'application/x-www-form-urlencoded'},body: formData,credentials: 'include'})\n`;
_ += `        .then(accessResponse => {\n`;
_ += `          if (!accessResponse.ok) throw new Error('Access endpoint returned HTTP ' + accessResponse.status);\n`;
_ += `          return accessResponse.json();\n`;
_ += `        })\n`;
_ += `        .then(data => {\n`;
_ += `          Components.Modal.hide();\n`;
_ += `          Route.api({api:'/!api/user/info',setify:'user'});\n`;
_ += `          history.pushState({}, 'Engelsiz Meydan');\n`;
_ += `          Route.connectDirect();\n`;
_ += `        })\n`;
_ += `        .catch(error => {\n`;
_ += `          console.error('Email login token exchange failed:', error);\n`;
_ += `          documenter.alert.error(Lang('error'));\n`;
_ += `        });\n`;
_ += `    } else if(response.message=='email sended'){\n`;
_ += `      $('[login-verify-box]').style.display='flex';\n`;
_ += `      documenter.alert.success('Doğrulama kodu e-posta adresine gönderildi');\n`;
_ += `    } else if((response.message||'').includes('not verified')){\n`;
_ += `      $('[login-verify-box]').style.display='flex';\n`;
_ += `      documenter.alert.error('E-posta adresin doğrulanmamış - doğrulama kodunu gir');\n`;
_ += `    } else {\n`;
_ += `      documenter.alert.status(response);\n`;
_ += `    }\n`;
_ += `  " \n`;
_ += `>\n`;
_ += `  <style>\n`;
_ += `    .topluyo-modal-footer{\n`;
_ += `      display:none;\n`;
_ += `    }\n`;
_ += `    .topluyo-modal-title{\n`;
_ += `      padding-left:2em;\n`;
_ += `    }\n`;
_ += `    [login-tabs]{\n`;
_ += `      display:flex;\n`;
_ += `      gap:.35em;\n`;
_ += `      margin-bottom:.75em;\n`;
_ += `      padding:.25em;\n`;
_ += `      background: var(--surface-2, #181B28);\n`;
_ += `      border: 1px solid var(--border, rgba(255,255,255,.08));\n`;
_ += `      border-radius: var(--radius-sm, 10px);\n`;
_ += `    }\n`;
_ += `    [login-tab]{\n`;
_ += `      flex:1;\n`;
_ += `      text-align:center;\n`;
_ += `      padding:.45em .5em;\n`;
_ += `      border-radius: var(--radius-xs, 6px);\n`;
_ += `      font-weight:700;\n`;
_ += `      font-size:.9em;\n`;
_ += `      cursor:pointer;\n`;
_ += `      opacity:.65;\n`;
_ += `      transition: background .18s, opacity .18s, color .18s;\n`;
_ += `    }\n`;
_ += `    [login-tab]:hover{\n`;
_ += `      opacity:1;\n`;
_ += `      background: var(--hover, rgba(255,255,255,.07));\n`;
_ += `    }\n`;
_ += `    [login-tab].active{\n`;
_ += `      opacity:1;\n`;
_ += `      background: var(--primary, #F3B335);\n`;
_ += `      color: var(--primary-text, #1A1508);\n`;
_ += `    }\n`;
_ += `    [login-verify-box]{\n`;
_ += `      background: var(--surface-2, #181B28);\n`;
_ += `      border: 1px solid var(--border, rgba(255,255,255,.08));\n`;
_ += `      border-radius: var(--radius-sm, 10px);\n`;
_ += `      padding: .8em;\n`;
_ += `    }\n`;
_ += `    .auth-field{\n`;
_ += `      display:flex;\n`;
_ += `      flex-direction:column;\n`;
_ += `      gap:.3em;\n`;
_ += `    }\n`;
_ += `    .auth-field > label{\n`;
_ += `      font-size:.72em;\n`;
_ += `      font-weight:800;\n`;
_ += `      letter-spacing:.06em;\n`;
_ += `      text-transform:uppercase;\n`;
_ += `      color: var(--text-muted, rgba(244,241,234,.6));\n`;
_ += `      padding-left:.15em;\n`;
_ += `    }\n`;
_ += `    .auth-field > input{\n`;
_ += `      width:100%;\n`;
_ += `      margin:0;\n`;
_ += `    }\n`;
_ += `  </style>\n`;

_ += `  <div login-tabs>\n`;
_ += `    <div login-tab="login" class="active" onclick="\n`;
_ += `      this.classList.add('active');\n`;
_ += `      document.querySelector('[login-tab=register]').classList.remove('active');\n`;
_ += `      document.querySelector('[login-form]').setAttribute('api','/!api/user/login');\n`;
_ += `      document.querySelector('[login-submit]').textContent = 'Giriş Yap';\n`;
_ += `      document.querySelectorAll('[login-register-only]').forEach(function(e){ e.style.display='none' });\n`;
_ += `    ">Giriş</div>\n`;
_ += `    <div login-tab="register" onclick="\n`;
_ += `      this.classList.add('active');\n`;
_ += `      document.querySelector('[login-tab=login]').classList.remove('active');\n`;
_ += `      document.querySelector('[login-form]').setAttribute('api','/!api/user/register');\n`;
_ += `      document.querySelector('[login-submit]').textContent = 'Kayıt Ol';\n`;
_ += `      document.querySelectorAll('[login-register-only]').forEach(function(e){ e.style.display='flex' });\n`;
_ += `    ">Kayıt</div>\n`;
_ += `  </div>\n`;

_ += `  <input type="number" name="ref" aria-label="Davet referansı" value="${ parseInt(localStorage.getItem('ref')) || '' }" style="display:none">\n`;

_ += `  <div class="auth-field" login-register-only style="display:none;">\n`;
_ += `    <label>Görünen Ad</label>\n`;
_ += `    <input name="name" aria-label="Görünen Ad" autocomplete="name">\n`;
_ += `  </div>\n`;

_ += `  <div class="auth-field" login-register-only style="display:none;">\n`;
_ += `    <label>Kullanıcı Adı</label>\n`;
_ += `    <input name="nick" aria-label="Kullanıcı Adı" autocomplete="username">\n`;
_ += `  </div>\n`;

_ += `  <div class="auth-field">\n`;
_ += `    <label>E-Posta</label>\n`;
_ += `    <input name="email" autocomplete="username">\n`;
_ += `  </div>\n`;

_ += `  <div class="auth-field">\n`;
_ += `    <label>Parola</label>\n`;
_ += `    <input name="pass" autocomplete="current-password" type="password">\n`;
_ += `  </div>\n`;


_ += `  <button login-submit button down topluyo-modal-confirm-button>Giriş Yap</button>\n`;

_ += `  <div login-verify-box flex-y gap style="display:none;margin-top:.5em;">\n`;
_ += `    <div muted>E-posta doğrulama kodu</div>\n`;
_ += `    <div flex-x gap>\n`;
_ += `      <input name="verify_code" aria-label="Doğrulama kodu" placeholder="verify..." space>\n`;
_ += `      <button type="button" down onclick="Button.loader(this, Route.api({api:'/!api/user/register/verify',data:{code:$('[name=verify_code]').value}}).then(e=>{\n`;
_ += `        if(e.status=='success'){\n`;
_ += `          const formData = new URLSearchParams();\n`;
_ += `          formData.append('access', e.data);\n`;
_ += `          return fetch(ACCESS_END_POINT, {method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:formData,credentials:'include'}).then(()=>{\n`;
_ += `            Components.Modal.hide();\n`;
_ += `            Route.api({api:'/!api/user/info',setify:'user'});\n`;
_ += `            Route.connectDirect();\n`;
_ += `          });\n`;
_ += `        }\n`;
_ += `        documenter.alert.status(e);\n`;
_ += `      }))">Doğrula</button>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;

_ += `</form>\n`;





;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/Login/Login_WithQR.html
$Rendex["Login_WithQR"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Login_WithQR"];
let _ = "";
_ += `<div flex-cx padding class="loading" login-with-qr>\n`;
_ += `  <div login-with-qr-container style="width:100%;height:100%;"></div>\n`;
_ += `  <img src="/_logo.svg">\n`;
_ += `</div>\n`;

_ += `<div flex-cx style="padding-bottom:10%;">\n`;
_ += `  <div button down onclick="\n`;
_ += `    Components.Question({title:Lang('register'),text:$Rendex['Login_WithQR_Camera'](),button:false})\n`;
_ += `  ">${ Lang('scan with camera') }</div>\n`;
_ += `</div>\n`;

_ += `<style>\n`;
_ += `  .topluyo-modal-header{\n`;
_ += `    padding-bottom:0;\n`;
_ += `  }\n`;
_ += `  .topluyo-modal-content{\n`;
_ += `    padding:0!important;\n`;
_ += `  }\n`;
_ += `  [login-with-qr],[login-camera-qr]{\n`;
_ += `    padding: 10%;\n`;
_ += `    position:relative;\n`;
_ += `    aspect-ratio:1;\n`;
_ += `    background: white;\n`;
_ += `    margin: 1em;\n`;
_ += `    border-radius: 1em;\n`;

_ += `  }\n`;
_ += `  [login-with-qr] canvas{\n`;
_ += `    width:100%;\n`;
_ += `  }\n`;
_ += `  [login-with-qr] img{\n`;
_ += `    position:absolute;\n`;
_ += `    left:50%;\n`;
_ += `    top:50%;\n`;
_ += `    width:12%;\n`;
_ += `    transform:translate(-50%,-50%);\n`;
_ += `    z-index:2;\n`;
_ += `  }\n`;
_ += `  body.theme-dark [login-with-qr] canvas{\n`;
_ += `    filter:invert(1);\n`;
_ += `  }\n`;
_ += `  .topluyo-modal-footer{\n`;
_ += `    display:none;\n`;
_ += `  }\n`;

_ += `</style>\n`;









;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Header/Login/Login_WithQR_Camera.html
$Rendex["Login_WithQR_Camera"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Login_WithQR_Camera"];
let _ = "";
_ += `<div login-camera-qr>\n`;
_ += `  <video id="login-camera-qr-video" space style="width: 100%;height: 100%;;object-fit:cover;"></video>\n`;
_ += `</div>\n`;
_ += `<div flex-cx style="padding-bottom:10%;">\n`;
_ += `  <div button down onclick="\n`;
_ += `    Components.Question({title:Lang('register'),text:$Rendex['Login_WithQR'](),button:false})\n`;
_ += `  ">${ Lang('show qr code') }</div>\n`;
_ += `</div>\n`;

_ += `<style>\n`;
_ += `  .topluyo-modal-header{\n`;
_ += `    padding-bottom:0;\n`;
_ += `  }\n`;
_ += `  .topluyo-modal-content{\n`;
_ += `    padding:0!important;\n`;
_ += `  }\n`;
_ += `  [login-with-qr],[login-camera-qr]{\n`;
_ += `    padding: 10%;\n`;
_ += `    position:relative;\n`;
_ += `    aspect-ratio:1;\n`;
_ += `  }\n`;
_ += `  [login-with-qr] canvas{\n`;
_ += `    width:100%;\n`;
_ += `  }\n`;
_ += `  [login-with-qr] img{\n`;
_ += `    position:absolute;\n`;
_ += `    left:50%;\n`;
_ += `    top:50%;\n`;
_ += `    width:12%;\n`;
_ += `    transform:translate(-50%,-50%);\n`;
_ += `    z-index:2;\n`;
_ += `  }\n`;
_ += `  body.theme-dark [login-with-qr] canvas{\n`;
_ += `    filter:invert(1);\n`;
_ += `  }\n`;
_ += `  .topluyo-modal-footer{\n`;
_ += `    display:none;\n`;
_ += `  }\n`;

_ += `</style>\n`;






;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/Channel.Item.html
$Rendex["Channel.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Channel.Item"];
let _ = "";
 typeICONS = {"0":"hashtag","1":"hashtag","2":"speaker","10":"computer","20":"computer"}
_ += `<div flex-x gap center menu menu-channel\n`;
_ += `  $del="${ $GROUP }.$channel.${ $_['id'] }"\n`;
_ += `  channel-type="${ $_["type"] }" \n`;
_ += `  channel-nick="${ ($_["nick"]) }" \n`;
_ += `  channel-id="${ $_["id"] }"\n`;
_ += `  style="--order:${ $_["order"] }"\n`;
_ += `  user-count="0"\n`;
_ += `>\n`;
_ += `  <div menu-users $set="$room.${ $_.id }" $rendex="Channel.Item_List">\n`;
_ += `    ${ $Rendex['Channel.Item_List']($Base.get('$room.'+$_.id), "$room."+$_.id) }\n`;
_ += `  </div>\n`;


if (emoji_emoji($_["title"])) {
_ += `  <div menu-icon channel-sort-icon\n`;
_ += `    $on="${ $GROUP }.$channel.${ $_.id }.title"\n`;
_ += `    $call="\n`;
_ += `      let title = $Base.get('${ $GROUP }.$channel.${ $_.id }.title');\n`;
_ += `      let type  = $Base.get('${ $GROUP }.$channel.${ $_.id }.type');\n`;
_ += `      if(emoji_emoji(title)){\n`;
_ += `        this.innerHTML = emoji_emoji( title )\n`;
_ += `      }else{\n`;
_ += `        this.innerHTML = Components.Icon(typeICONS[type])\n`;
_ += `      }\n`;
_ += `    "\n`;
_ += `  >${ emoji_emoji($_['title']) }</div>\n`;
} else if ($_["type"]=='-20') {
_ += `  <img menu-icon channel-sort-icon src='${ Components.CdnUrl( ($Base.get("$myapps",{})[$_["data"]] || {}).icon || "" ) || "/_market.svg" }' onerror="this.style.display='none'">\n`;
} else if ($_["type"]==2) {
_ += `  <div menu-icon channel-sort-icon><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-volume-2"/></svg></div>\n`;
} else if ($_['type']==10 || $_['type']==20) {
_ += `  <div menu-icon channel-sort-icon><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-monitor"/></svg></div>\n`;
} else {
_ += `  <div menu-icon channel-sort-icon\n`;
_ += `    $on="${ $GROUP }.$channel.${ $_.id }.title"\n`;
_ += `    $call="\n`;
_ += `      let title = $Base.get('${ $GROUP }.$channel.${ $_.id }.title');\n`;
_ += `      let type  = $Base.get('${ $GROUP }.$channel.${ $_.id }.type');\n`;
_ += `      if(emoji_emoji(title)){\n`;
_ += `        this.innerHTML = emoji_emoji( title )\n`;
_ += `      }else{\n`;
_ += `        this.innerHTML = Components.Icon(typeICONS[type])\n`;
_ += `      }\n`;
_ += `    "\n`;
_ += `  ></div>\n`;
}

_ += `  <a menu-link down href="${ base(($_["group_nick"] || $Group.nick),"/",$_["nick"]) }" class="unreaded" hover flex-sx center space\n`;
_ += `    $on="${ $GROUP }.$channel.${ $_.id }.nick"\n`;
_ += `    $call="this.href = base($Group.nick,'/', $Base.get('${ $GROUP }.$channel.${ $_.id }.nick') )"\n`;
_ += `  >\n`;
_ += `    <div $on="${ $GROUP }.$channel.${ $_.id }.title"\n`;
_ += `         $call="this.innerHTML = emoji_text( $Base.get('${ $GROUP }.$channel.${ $_.id }.title') )"\n`;
_ += `    >${ emoji_text($_["title"]) || emoji_text($_["nick"]) }</div>\n`;
_ += `    <div class="channel-message"></div>\n`;
_ += `  </a>\n`;


_ += `  <div hide-permission-channel-0 hide-user-0 hide-page-main over down menu-settings aria-label="Kanal işlemleri" onclick="\n`;
_ += `    $Base.set('#channel',$Base.get($GROUP+'.$channel.'+${ $_.id }));\n`;
_ += `    Components.Book.show(this,ContextMenu.Channel);\n`;
_ += `  "><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-ellipsis"/></svg></div>\n`;


_ += `  <div hide-permission-channel-1 hide-user-0 hide-page-main over down menu-settings documenter-icon="favorite" \n`;
_ += `    onclick="Button.loader(this, Route.api({api:'/!api/favorite/toggle', data:{channel_id:${ $_.id }} , alert:1}))"\n`;
_ += `    $on="$favorite.${ $_.id }"\n`;
_ += `    $call="\n`;
_ += `      if($Base.get('$favorite.${ $_.id }')){\n`;
_ += `        this.attr('auto-color','#FF0000')\n`;
_ += `      }else{\n`;
_ += `        this.attr('auto-color','#000000')\n`;
_ += `      }\n`;
_ += `    ">\n`;
_ += `  </div>\n`;

_ += `  <div hide-page-group over down menu-settings documenter-icon="favorite" \n`;
_ += `    onclick="Button.loader(this, Route.api({api:'/!api/favorite/toggle', data:{channel_id:${ $_.id }} , alert:1}))"\n`;
_ += `    $on="$favorite.${ $_.id }"\n`;
_ += `    $call="\n`;
_ += `      if($Base.get('$favorite.${ $_.id }')){\n`;
_ += `        this.attr('auto-color','#FF0000')\n`;
_ += `      }else{\n`;
_ += `        this.attr('auto-color','#000000')\n`;
_ += `      }\n`;
_ += `    ">\n`;
_ += `  </div>\n`;

_ += `</div>\n`;




;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/Channel.Item.html -> Channel.Item_List 
$Rendex["Channel.Item_List"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Channel.Item_List"];
let _ = "";
for (let [$i , $user ] of Object.entries($_ || {})) {
_ += `      <img user-in-channel $del="${ $_1 }.${ $user.id }" src='${ Components.CdnUrl($user.image || "") || Components.DefaultAvatar($user.id, "") }' hint="${ $user.name }">\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/Channel.Item.html -> Channel.Item_List_User 
$Rendex["Channel.Item_List_User"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Channel.Item_List_User"];
let _ = "";
_ += `    <img user-in-channel src='${ Components.CdnUrl($_.image || "") || Components.DefaultAvatar($_.id, "") }' hint="${ $_.name }">\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/Channel.Item.html -> Channel.Icon 
$Rendex["Channel.Icon"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Channel.Icon"];
let _ = "";
if (emoji_emoji($_["title"])) {
_ += `    <div menu-icon channel-sort-icon>${ emoji_emoji($_['title']) }</div>\n`;
} else if ($_["type"]=='-20') {
_ += `    <img menu-icon channel-sort-icon src='${ Components.CdnUrl( ($Base.get("$myapps",{})[$_["data"]] || {}).icon || "" ) || "/_market.svg" }' onerror="this.style.display='none'">\n`;
} else if ($_["type"]==2) {
_ += `    <div menu-icon channel-sort-icon><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-volume-2"/></svg></div>\n`;
} else if ($_['type']==10 || $_['type']==20) {
_ += `    <div menu-icon channel-sort-icon><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-monitor"/></svg></div>\n`;
} else {
_ += `    <div menu-icon channel-sort-icon><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-hash"/></svg></div>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/ContextMenuChannel.html
$Rendex["ContextMenuChannel"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuChannel"];
let _ = "";

_ += `<div id="context-menu-channel" class="context-menu" role="menu" aria-label="Kanal menüsü">\n`;


_ += `  <div class="context-menu-item" onclick="\n`;
_ += `      Route.api({api:'/!api/favorite/toggle', data:{channel_id:$Base.get('#channel.id')} , alert:1});\n`;
_ += `      Components.Book.hide()\n`;
_ += `    "\n`;
_ += `    $on="#channel"\n`;
_ += `    $call="\n`;
_ += `      if($Base.get('$favorite.'+$Base.get('#channel.id'))){\n`;
_ += `        this.attr('auto-color','#FF0000')\n`;
_ += `        this.attr('text',Lang('remove my favorite'))\n`;
_ += `      }else{\n`;
_ += `        this.attr('auto-color','#000000')\n`;
_ += `        this.attr('text',Lang('add my favorite'))\n`;
_ += `      }\n`;
_ += `    "\n`;
_ += `  >\n`;
_ += `    <div documenter-icon="favorite"></div>\n`;
_ += `    <div text>${ Lang('add my favorite') }</div>\n`;
_ += `  </div>\n`;



_ += `  <div hide-permission-channel-0 class="context-menu-item" onclick="\n`;
_ += `    Components.Book.hide()\n`;
_ += `    Components.Modal({title:Lang('edit channel'),text:$Rendex['Form.Channel']( $Base.get('#channel') ),button:false})\n`;
_ += `    Route.api({'api':'/!api/channel/detail', data:{channel_id:$Base.get('#channel').id}, setify:'#channel-details' })\n`;
_ += `  ">\n`;
_ += `    <div documenter-icon="edit"></div>\n`;
_ += `    ${ Lang('edit channel') }\n`;
_ += `  </div>\n`;


_ += `  <div hide-permission-channel-0 class="context-menu-item" auto-color="#FF0000" style="color:var(--color);" onclick="\n`;
_ += `    Components.Question.alert.action({\n`;
_ += `      title: Lang('are you sure?'),\n`;
_ += `      text : Lang('are you sure remove $0 channel',$Base.get('#channel.nick')),\n`;
_ += `      button: Lang('delete'),\n`;
_ += `      api: '/!api/channel/del',\n`;
_ += `      data:{channel_id:$Base.get('#channel.id')}\n`;
_ += `    });\n`;
_ += `    Components.Book.hide();\n`;
_ += `  ">\n`;
_ += `    <div documenter-icon="remove"></div>\n`;
_ += `    ${ Lang('remove channel') }\n`;
_ += `  </div>\n`;

_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/Form.Channel.html
$Rendex["Form.Channel"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.Channel"];
let _ = "";
_ += `<topluyo-form flex-y padding\n`;
_ += `  channel-type="${ $_?$_['type']:$_1 }"\n`;
_ += `  api="/!api/channel/${ $_ ? 'set' : 'add' }" \n`;
_ += `  ondone="Components.Modal.hide()" \n`;
_ += `  success-message="${ Lang('channel '+ ($_?'updated':'created') ) }"\n`;
_ += `  style="max-width: 480px; margin: auto;"\n`;
_ += `>\n`;
_ += `  <style>\n`;
_ += `    .topluyo-modal-container{\n`;
_ += `      width: 480px!important;\n`;
_ += `    }\n`;
_ += `  </style>\n`;

_ += `  <style>\n`;
_ += `    topluyo-form label{\n`;
_ += `      margin-top:1em;\n`;
_ += `    }\n`;

_ += `  </style>\n`;
_ += `  <input style="display:none" type="number" name="group_id" value="${ $Base.get('group.id') }">\n`;
if ( $_ ) {
_ += `  <input style="display:none" type="number" name="channel_id" value="${ $_['id'] }">\n`;
}
_ += `  <div flex-x gap-1>\n`;
_ += `    <div flex-cx>\n`;
_ += `      <img image-selector="channel,128,100" favicon down src="${ $_ ? $_['image'] : '' }">\n`;
_ += `      <input style="display:none" type="text" name="image" value="${ $_ ? $_['image'] : '' }">\n`;
_ += `    </div>\n`;
_ += `    <div flex-y space gap>\n`;
_ += `      <input name="title" slugify="[name=nick]" placeholder="${ Lang('channel name...') }" value="${ $_?$_['title']:'' }">\n`;
_ += `      <input name="nick" disabled value="#${ $_?$_['nick']:'' }" style="font-size:.7em;">\n`;
_ += `      <div flex-sx gap topluyo-form-color value="${ $_?$_['color']:'' }">\n`;
_ += `        <div favicon down auto-color-background value="#000000" style="font-size:1.5em;"></div>\n`;
_ += `        <div favicon down auto-color-background value="#FF0000" style="font-size:1.5em;"></div>\n`;
_ += `        <div favicon down auto-color-background value="#FF8800" style="font-size:1.5em;"></div>\n`;
_ += `        <div favicon down auto-color-background value="#FFFF00" style="font-size:1.5em;"></div>\n`;
_ += `        <div favicon down auto-color-background value="#00FF00" style="font-size:1.5em;"></div>\n`;
_ += `        <div favicon down auto-color-background value="#0000FF" style="font-size:1.5em;"></div>\n`;
_ += `        <div favicon down auto-color-background value="#FF00FF" style="font-size:1.5em;"></div>\n`;
_ += `        <div favicon down auto-color-background value="#FF0088" style="font-size:1.5em;"></div>\n`;
_ += `      </div>\n`;
_ += `      <input type="color" name="color" style="display:none;">\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;


_ += `  <div input-placeholder style="font-size:.8em;">\n`;
_ += `    <label aria-label="${ Lang('channel description') }">\n`;
_ += `      <input name="description" placeholder="${ Lang('channel description') }" value="${ $_?$_['description']:'' }">\n`;
_ += `    </label>\n`;
_ += `  </div>\n`;

_ += `  <label muted channel-type-box name="type">${ Lang('channel type:') }</label>\n`;
_ += `  <select type="number" channel-type-box channel-dropdown-type name="type" value="${ $_?($_['type']==20?10:$_['type']):$_1 }">\n`;
_ += `    <!-- <div value="-20">📄 market uygulaması</div> -->\n`;
_ += `    <option value="1">💬 ${ Lang('channel type:message') } </option>\n`;
_ += `    <option value="10">🖥️ ${ Lang('channel type:website application') }</option>\n`;
_ += `    <option value="0">📄 ${ Lang('channel type:page') }</option>\n`;
_ += `    <!--<div value="3">⬆️ soru-cevap [İLERDE]</div>-->\n`;
_ += `  </select>\n`;


_ += `  <style>\n`;
_ += `    [channel-type="0"] [name=data],\n`;
_ += `    [channel-type="1"] [name=data],\n`;
_ += `    [channel-type="2"] [name=data],\n`;
_ += `    [channel-type="3"] [name=data]{\n`;
_ += `      display:none!important;\n`;
_ += `    }\n`;

_ += `    [channel-type="-20"] [name=data],\n`;
_ += `    [channel-type="-20"] [name=type]{\n`;
_ += `      display:none!important;\n`;
_ += `    }\n`;
_ += `  </style>\n`;



_ += `  <div name="data" input-placeholder style="font-size:.8em;">\n`;
_ += `    <label aria-label="${ Lang('source url') }">\n`;
_ += `      <input name="data" placeholder="${ Lang('source url') }" value="${ $_?$_['data']:'' }">\n`;
_ += `    </label>\n`;
_ += `  </div>\n`;




_ += `  <style>\n`;
_ += `    [topluyo-form-multiple-select]{\n`;
_ += `      display: flex;\n`;
_ += `      flex-wrap: wrap;\n`;
_ += `      gap: .4em;\n`;
_ += `      font-size: .8em;\n`;
_ += `      margin-top:2em;\n`;
_ += `      position:relative;\n`;
_ += `      min-height:2em;\n`;
_ += `      min-height: 3.3em;\n`;
_ += `    }\n`;
_ += `    [topluyo-form-multiple-select] [label]{\n`;
_ += `      position: absolute;\n`;
_ += `      margin: 0;\n`;
_ += `      top: -1em;\n`;
_ += `      font-size: .8em;\n`;
_ += `      background: var(--back);\n`;
_ += `      padding: 0 .6em;\n`;
_ += `      left: .6em;\n`;
_ += `    }\n`;

_ += `    [topluyo-form-multiple-select] [topluyo-form-multiple-option]{\n`;
_ += `      border-radius:100px;\n`;
_ += `      padding:.25em .5em;\n`;
_ += `    }\n`;
_ += `    [topluyo-form-multiple-select] [topluyo-form-multiple-option][auto-color].selected{\n`;
_ += `      background:var(--color);\n`;
_ += `      color:var(--color-text);\n`;
_ += `    }\n`;
_ += `    [topluyo-form-multiple-select] [topluyo-form-multiple-option][auto-color]{\n`;
_ += `      color:var(--color);\n`;
_ += `    }\n`;



_ += `    /* CUSTOM CSS */\n`;
_ += `    [topluyo-form-multiple-select]{\n`;
_ += `      border:2px solid #8884;\n`;
_ += `      border-radius:1em;\n`;
_ += `      padding:.5em;\n`;
_ += `    }\n`;

_ += `  </style>\n`;


_ += `  <div topluyo-form-multiple-select>\n`;
_ += `    <div label>${ Lang('channel read roles') } </div>\n`;
_ += `    <input name="read_role_ids" value="${ $_?$_['read_role_ids']:'' }" style="display:none;">\n`;
_ += `    <div topluyo-form-multiple-option="-1" class="" hover down auto-color="#000000">${ Lang('role everyone') }</div>\n`;
_ += `    <div topluyo-form-multiple-option="0" class="" hover down auto-color="#000000">${ Lang('role members') }</div>\n`;

for (let [$i , $role] of Object.entries($Group.$role)) {
_ += `      <div \n`;
_ += `        topluyo-form-multiple-option="${ $role['id'] }"\n`;
_ += `        class=""\n`;
_ += `        hover down auto-color="${ Color.nearest($role['color']) }" \n`;
_ += `        style="order:${ $role['order'] };"\n`;
_ += `      >\n`;
_ += `        ${ $role['name'] }\n`;
_ += `      </div>\n`;
}
_ += `  </div>\n`;


_ += `  <div topluyo-form-multiple-select>\n`;
_ += `    <div label>${ Lang('channel write roles') } </div>\n`;
_ += `    <input name="write_role_ids" value="${ $_?$_['write_role_ids']:'' }" style="display:none;">\n`;
_ += `    <div topluyo-form-multiple-option="-1" class="" hover down auto-color="#000000">${ Lang('role everyone') }</div>\n`;
_ += `    <div topluyo-form-multiple-option="0" class="" hover down auto-color="#000000">${ Lang('role members') }</div>\n`;
for (let [$i , $role] of Object.entries($Group.$role)) {
_ += `      <div \n`;
_ += `        topluyo-form-multiple-option="${ $role['id'] }"\n`;
_ += `        class=""\n`;
_ += `        hover down auto-color="${ Color.nearest($role['color']) }" \n`;
_ += `        style="order:${ $role['order'] };"\n`;
_ += `      >\n`;
_ += `        ${ $role['name'] }\n`;
_ += `      </div>\n`;
}
_ += `  </div>\n`;



_ += `  <div topluyo-form-multiple-select>\n`;
_ += `    <div label>${ Lang('channel control roles') } </div>\n`;
_ += `    <input name="control_role_ids" value="${ $_?$_['control_role_ids']:'' }" style="display:none;">\n`;
for (let [$i , $role] of Object.entries($Group.$role)) {
_ += `      <div \n`;
_ += `        topluyo-form-multiple-option="${ $role['id'] }"\n`;
_ += `        class=""\n`;
_ += `        hover down auto-color="${ Color.nearest($role['color']) }" \n`;
_ += `        style="order:${ $role['order'] };"\n`;
_ += `      >\n`;
_ += `        ${ $role['name'] }\n`;
_ += `      </div>\n`;
}
_ += `  </div>\n`;






_ += `  <div topluyo-form-multiple-select>\n`;
_ += `    <div label>${ Lang('channel readeable users') }</div>\n`;
_ += `    <div user-list="read_plus_users" name="read_plus_user_ids">${ $Rendex['Components.UserList']({name:"read_plus_user_ids",users:[]}) }</div>\n`;
_ += `  </div>\n`;

_ += `  <div topluyo-form-multiple-select>\n`;
_ += `    <div label>${ Lang('channel blocked users') }</div>\n`;
_ += `    <div user-list="read_minus_users" name="read_minus_user_ids">${ $Rendex['Components.UserList']({name:"read_minus_user_ids",users:[]}) }</div>\n`;
_ += `  </div>\n`;

 that.Details()



_ += `  <br>\n`;
_ += `  <button button down topluyo-modal-confirm-button>${ $_ ? Lang('update') : Lang('create') }</button>\n`;
_ += `</topluyo-form>\n`;











































;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/Form.Channel.html -> Components.UserList 
$Rendex["Components.UserList"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Components.UserList"];
let _ = "";
_ += `    <div flex-y gap user-list-component>\n`;
_ += `      <input name="${ $_.name }" value="${ $_.users.map(e=>e.id).join(',') }" style="display:none;">\n`;
_ += `      <base-search user-search user-search-add-next list="" placeholder="arama" style="--border-radius:.7em;"></base-search>\n`;
_ += `      <!-- <input placeholder="${ Lang('search') }"> -->\n`;
for (let [i , user ] of Object.entries($_.users )) {
_ += `        ${ $Rendex["Components.UserList.Item"](user) }\n`;
}
_ += `    </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/Form.Channel.html -> Components.UserList.Item 
$Rendex["Components.UserList.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Components.UserList.Item"];
let _ = "";
_ += `    <div user-id="${ $_.id }" flex-x center gap>\n`;
_ += `      <img src="${ $_.image }" style="width: 1.5em;height: 1.5em;border-radius: 10%;object-fit: cover;">\n`;
_ += `      <space>${ $_.nick }</space>\n`;
_ += `      <div round over documenter-icon="close" muted padding\n`;
_ += `        onclick="let parent=this.parent.parent; this.parent.remove();Components.UserList.Update(parent)"\n`;
_ += `      ></div>\n`;
_ += `    </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/GroupLeftMenu.html
$Rendex["GroupLeftMenu"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["GroupLeftMenu"];
let _ = "";
_ += `<div view="group-left-menu" group="${ Route.group_id }" $set="${ $GROUP }.=ready" $rendex="GroupLeftMenu_Content" style="padding:0 .5em;padding-left:0;height: 100%;overflow: auto;">\n`;
_ += `${ $Rendex['GroupLeftMenu_Content']($_) }\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/LeftMenu/GroupLeftMenu_Content.html
$Rendex["GroupLeftMenu_Content"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["GroupLeftMenu_Content"];
let _ = "";
 $$GROUP = $GROUP
 $_ = $Base.get($$GROUP)

if ($_==null) {

_ += `<div class="loading-box" style="border-radius: .7em;overflow: hidden;">\n`;
_ += `  <div flex-x center gap>\n`;
_ += `    <a href="/" class="group-header-link" aria-label="${ Lang('home') }" flex-x center gap space down over>\n`;
_ += `      <img src="" alt="" favicon style="font-size: 2.5em;box-shadow: none;background:none;">\n`;
_ += `      <h1 single space style="margin: 0;padding: 0;font-size: 1em;"></h1>\n`;
_ += `    </a>\n`;
_ += `    <div hide-permission-group-0 icon-button aria-label="Grup Ayarları"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-settings"/></svg></div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;


for (let [i , text ] of Object.entries(["application channels","text channels"] )) {
_ += `  <div flex-x center menu-title>\n`;
_ += `    <div single style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang(text)) } </div>\n`;
_ += `  </div>\n`;
_ += `  <div class="loading-box">\n`;
_ += `    User\n`;
_ += `  </div>\n`;
}
 return _
}

 $_['$channel'] = $_['$channel'] || {}

_ += `<style>\n`;
_ += `  [channels] [channel-type]{\n`;
_ += `    display:none;\n`;
_ += `  }\n`;
_ += `  [visible-channel-20] [channel-type="20"],\n`;
_ += `  [visible-channel--20] [channel-type="-20"],\n`;
_ += `  [visible-channel-10] [channel-type="10"],\n`;
_ += `  [visible-channel-0] [channel-type="0"],\n`;
_ += `  [visible-channel-1] [channel-type="1"],\n`;
_ += `  [visible-channel-2] [channel-type="2"]{\n`;
_ += `    display:flex;\n`;
_ += `  }\n`;
_ += `  .group-header-link:focus-visible{\n`;
_ += `    outline:3px solid var(--em-focus, var(--primary));\n`;
_ += `    outline-offset:2px;\n`;
_ += `    border-radius:.4em;\n`;
_ += `  }\n`;

_ += `</style>\n`;




_ += `<div\n`;
_ += `  app_image_get_palette="${ MARKTOP.fixurl($_.image) }"\n`;
_ += `  style="border-radius: .7em;overflow: hidden;background: linear-gradient(45deg,color-mix(in srgb, var(--primary, transparent) 20%, transparent),color-mix(in srgb, var(--secondary, transparent) 10%, transparent));transition:background .2s;">\n`;
_ += `  <div flex-x center gap>\n`;
_ += `    <a href="/${ $_.nick }" class="group-header-link" flex-x center gap space down over>\n`;
_ += `      <img src="${ Components.CdnUrl($Base.get($$GROUP+'.image') || '') || '/_logo.svg' }" onerror="this.src='/_logo.svg'" favicon style="font-size: 2.5em;box-shadow: none;background:none;padding:.1em;">\n`;
_ += `      <h1 single space style="margin: 0;padding: 0;font-size: 1em;" $html="${ $$GROUP }.name">${ $_.name }</h1>\n`;
_ += `    </a>\n`;
_ += `    <div hide-permission-group-0 icon-button aria-label="Grup Ayarları" onclick="Components.Book.hide();Components.Modal({title:Lang('settings'),text:$Rendex['Form.Group'](),button:false})"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-settings"/></svg></div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;

_ += `<div flex-x gap center menu-title>\n`;
_ += `  <div single style="opacity: .7;font-size: 0.8em;">${ Lang('application channels') }</div>\n`;
_ += `  <space></space>\n`;
_ += `  <div hide-permission-channel-0 new-channel-button="20" menu-settings aria-label="Yeni kanal" over down onclick="Components.Modal({title:Lang('new channel'),text:$Rendex['Form.Channel'](null,10),button:false})"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-plus"/></svg></div>\n`;
_ += `  <div toggle-next-button menu-settings over down aria-label="Menüyü aç/kapat"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg></div>\n`;
_ += `</div>\n`;
_ += `<div $add="${ $GROUP }.$channel." $rendex="Channel.Item" channels visible-channel-10 visible-channel-20 visible-channel--20>\n`;
for (let [$key , $channel] of Object.entries(order(Object.values($_['$channel'])))) {
_ += `  ${ $Rendex["Channel.Item"]($channel,$_) }\n`;
}
_ += `</div>\n`;




_ += `<div flex-x gap center menu-title>\n`;
_ += `  <div single style="opacity: .7;font-size: 0.8em;">${ Lang('text channels') }</div>\n`;
_ += `  <space></space>\n`;
_ += `  <div hide-permission-channel-0 new-channel-button="1" menu-settings aria-label="Yeni kanal" over down onclick="Components.Modal({title:Lang('new channel'),text:$Rendex['Form.Channel'](null,1),button:false})"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-plus"/></svg></div>\n`;
_ += `  <div toggle-next-button menu-settings over down><svg fill="currentColor" style="width:1.5em;height:1.5em" xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px"><path d="M480-200 240-440l56-56 184 183 184-183 56 56-240 240Zm0-240L240-680l56-56 184 183 184-183 56 56-240 240Z"></path></svg></div>\n`;
_ += `</div>\n`;
_ += `<div $add="${ $GROUP }.$channel." $rendex="Channel.Item" channels visible-channel-1 visible-channel-0>\n`;
for (let [$key , $channel] of Object.entries(order(Object.values($_['$channel'])))) {
_ += `  ${ $Rendex["Channel.Item"]($channel,$_) }\n`;
}
_ += `</div>\n`;
















































;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuCrew.html
$Rendex["ContextMenuCrew"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuCrew"];
let _ = "";
_ += `<div id="context-menu-crew" class="context-menu">\n`;
_ += `  <div class="context-menu-item" onclick="Components.Question({\n`;
_ += `    title: Lang('update crew'),\n`;
_ += `    text : $Rendex['Form.Crew']($Base.get($$GROUP+'.$crew.'+Components.Book.book.button.attr('crew-id'))),\n`;
_ += `    button: Lang('update')\n`;
_ += `  });Components.Book.hide()">\n`;
_ += `    <div documenter-icon="edit"></div>\n`;
_ += `    ${ Lang('edit crew') }\n`;
_ += `  </div>\n`;
_ += `  <div class="context-menu-item" style="color:#D22" onclick="Components.Question.alert.action({\n`;
_ += `    title: Lang('are you sure?'),\n`;
_ += `    text : Lang('are you sure delete $0 crew?', $Base.get($$GROUP+'.$crew.'+Components.Book.book.button.attr('crew-id')+'.name') ),\n`;
_ += `    button: Lang('delete'),\n`;
_ += `    api: '/!api/crew/del',\n`;
_ += `    data: { 'crew_id': parseInt(Components.Book.book.button.attr('crew-id')) }\n`;
_ += `  });Components.Book.hide()">\n`;
_ += `    <div documenter-icon="delete"></div>\n`;
_ += `    ${ Lang('delete crew') }\n`;
_ += `  </div>\n`;
_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMember.html
$Rendex["ContextMenuMember"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuMember"];
let _ = "";
_ += `<div id="context-menu-member" class="context-menu" role="menu" aria-label="Üye menüsü" style="min-width:16em;">\n`;
_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMemberCard.html
$Rendex["ContextMenuMemberCard"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuMemberCard"];
let _ = "";
_ += `<div id="context-menu-member-card" class="context-menu" role="dialog" aria-label="Üye kartı"\n`;
_ += `  style="padding:0;background:transparent;box-shadow:none;border:0;min-width:0;overflow:visible;">\n`;
_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMemberInfo.html
$Rendex["ContextMenuMemberInfo"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuMemberInfo"];
let _ = "";
_ += `<div book="user" style="max-width:19em;min-width:19em;margin:.5em;" \n`;
_ += `  on-call="#member.background -> this.style.setProperty('--slide-background', value ? 'url(' + Components.CdnUrl(value, {w:960,h:339,q:80}) + ')' : 'none')"\n`;
_ += `>\n`;
_ += `  <div flex-x center gap>\n`;
_ += `    <div flex-cx favicon role="button" tabindex="0" aria-label="Kapat" style="font-size:4.5em;min-width:1em;" onclick="Components.Book.hide()">\n`;
_ += `      <img member-card-avatar\n`;
_ += `        $on="member.image"\n`;
_ += `        $call="this.src = Components.CdnUrl($Base.get('#member.image') || '') || Components.DefaultAvatar($Base.get('#member.nick'), '')"\n`;
_ += `        onerror="this.src = Components.DefaultAvatar('', '')"\n`;
_ += `        src="${ Components.DefaultAvatar('', '') }"\n`;
_ += `        alt=""\n`;
_ += `      >\n`;
_ += `    </div>\n`;
_ += `    <div space flex-y onclick="Components.Book.hide()" down (on)="#member.nick -> this.setAttribute('href','/@'+value);" style="white-space: pre;text-overflow: ellipsis;overflow: hidden;">\n`;
_ += `      <div bold style="text-overflow: ellipsis;width: 100%;overflow: hidden;"><div $html="#member.name"></div></div>\n`;
_ += `      <div flex-x muted style="text-overflow: ellipsis;width: 100%;overflow: hidden;">@<div (on)="#member.nick -> this.innerText=value"></div></div>\n`;
_ += `      <div context-menu-member-crews style="display: flex;flex-wrap: wrap;gap: .4em;font-size: .8em;white-space: normal;" $set="#member" $rendex="ContextMenuMemberInfo_Crews"></div>\n`;
_ += `    </div>\n`;
_ += `    <div icon-button documenter-icon="email" aria-label="Mesaj Gönder" onclick="Components.Book.hide();$Rendex['Footer.Message.Panel.Preview'].Show($Base.get('#member.id'))"></div>\n`;
_ += `  </div>\n`;

_ += `  <style>\n`;
_ += `    [context-menu-member-info-crew] img{\n`;
_ += `      width:1.4em;\n`;
_ += `      height:1.4em;\n`;
_ += `      object-fit:contains;\n`;
_ += `    }\n`;

_ += `    [context-menu-member-info-roles] [context-menu-member-info-role]{\n`;
_ += `      border-radius:100px;\n`;
_ += `      padding:.25em .5em;\n`;
_ += `    }\n`;
_ += `    [context-menu-member-info-roles] [context-menu-member-info-role][auto-color].selected{\n`;
_ += `      background:var(--color);\n`;
_ += `      color:var(--color-text);\n`;
_ += `    }\n`;
_ += `    [context-menu-member-info-roles] [context-menu-member-info-role][auto-color]{\n`;
_ += `      color:var(--color);\n`;
_ += `    }\n`;
_ += `  </style>\n`;


_ += `  <div context-menu-member-info-roles style="margin-top: 1.5em;display: flex;flex-wrap: wrap;gap: .4em;font-size: .8em;" $set="#member" $rendex="ContextMenuMemberInfo_Roles"></div>\n`;

_ += `  <div flex-x style="display:none;" $on="#member" $call="this.style.display='none'">\n`;
_ += `    <space></space>\n`;
_ += `    <div button style="font-size: .8em;" onclick="ContextMenuMemberInfo.SetRole(this)">${ Lang('save') }</div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;





;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMemberInfo_Crews.html
$Rendex["ContextMenuMemberInfo_Crews"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuMemberInfo_Crews"];
let _ = "";
for (let [$i , $crew] of Object.entries($Base.get("groups."+Route.group_id+".$crew",{}) )) {
if ( $Base.get("#member.crew_ids","").split(',').includes($crew.id.toString()) ) {
_ += `    <div \n`;
_ += `      context-menu-member-info-crew="${ $crew['id'] }" \n`;
_ += `      auto-color="${ Color.nearest($crew['color']) }" \n`;
_ += `      style="order:${ $crew['order'] };"\n`;
_ += `    >\n`;
if ($crew['image']) {
_ += `        <img src='${ $crew['image'] }'>\n`;
} else {
_ += `        ${ $crew['name'] }\n`;
}
_ += `    </div>\n`;
}
};return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuMemberInfo_Roles.html
$Rendex["ContextMenuMemberInfo_Roles"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuMemberInfo_Roles"];
let _ = "";
for (let [$i , $role] of Object.entries($Base.get($GROUP+".$role",{}) )) {
_ += `  <div \n`;
_ += `    context-menu-member-info-role="${ $role['id'] }" \n`;
_ += `    class="${ $Base.get("#member.role_ids","").split(',').includes($role.id.toString()) ? 'selected':'' }" \n`;
_ += `    hover down auto-color="${ Color.nearest($role['color']) }" \n`;
_ += `    style="order:${ $role['order'] };"\n`;
_ += `  >\n`;
_ += `    ${ $role['name'] }\n`;
_ += `  </div>\n`;
};return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/ContextMenuRole.html
$Rendex["ContextMenuRole"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuRole"];
let _ = "";
_ += `<div id="context-menu-role" class="context-menu">\n`;
_ += `  <div class="context-menu-item" onclick="Components.Question({\n`;
_ += `    title: Lang('update role'),\n`;
_ += `    text : $Rendex['Form.Role.Edit']($Base.get($$GROUP+'.$role.'+Components.Book.book.button.attr('role-id'))),\n`;
_ += `    button: Lang('update')\n`;
_ += `  });Components.Book.hide()">\n`;
_ += `    <div documenter-icon="edit"></div>\n`;
_ += `    ${ Lang('edit role') }\n`;
_ += `  </div>\n`;
_ += `  <div class="context-menu-item" style="color:#D22" onclick="Components.Question.alert.action({\n`;
_ += `    title: Lang('are you sure?'),\n`;
_ += `    text : Lang('are you sure delete $0 role?', $Base.get($$GROUP+'.$role.'+Components.Book.book.button.attr('role-id')+'.name') ),\n`;
_ += `    button: Lang('delete'),\n`;
_ += `    api: '/!api/role/del',\n`;
_ += `    data: { 'role_id': parseInt(Components.Book.book.button.attr('role-id')) }\n`;
_ += `  });Components.Book.hide()">\n`;
_ += `    <div documenter-icon="delete"></div>\n`;
_ += `    ${ Lang('delete role') }\n`;
_ += `  </div>\n`;
_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Crew.Item.html
$Rendex["Crew.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Crew.Item"];
let _ = "";
 $$CREW = $_1
_ += `<div flex-y style="order:${ $Base.get($$CREW+$_['id']+".order") }" $del="${ $$CREW }${ $_['id'] }">\n`;
_ += `  <div flex-x center menu-title \n`;
_ += `    $on="${ $$CREW }${ $_.id }.$member.${ $Base.get('user.id') }" \n`;
_ += `    $call="this.attr('im-here', $Base.get('${ $$CREW }${ $_.id }.$member.${ $Base.get('user.id') }',0)?'1':'0')"\n`;
_ += `    ${ ($Base.get($$CREW+$_.id+".$member."+$Base.get('user.id'),0) ? 'im-here="1"':'im-here="0"') }\n`;
_ += `  >\n`;
_ += `    <img menu-icon $src="${ $$CREW }${ $_.id }.image" src="${ $_['image'] }">\n`;
_ += `    <div menu-link flex-x space center space class="menu-link" \n`;
_ += `      $auto-color-front="${ $$CREW }${ $_.id }.color" \n`;
_ += `      auto-color-front="${ Color.nearest($_['color']).toLowerCase() }" \n`;
_ += `      $html="${ $$CREW }${ $_.id }.name"\n`;
_ += `    >${ $_['name'] }</div>\n`;
if ($Base.get("group.$member." + $Base.get("user.id",0) + ".crew_ids" ,"").split(",").includes( $Base.get('user.id',0).toString() )) {
_ += `      <!-- Kişi Bu Rolde -->\n`;
}

_ += `    <div hide-permission-is-member-0 show-when="[im-here=1]" style="opacity:.8;color:#A22" documenter-icon="person-cancel" over down menu-settings onclick="Route.api({'api':'/!api/crew/leave',data:{crew_id: ${ $_.id } } })"></div>\n`;
_ += `    <div hide-permission-is-member-0 show-when="[im-here=0]" style="opacity:.8;color:#2A2" documenter-icon="person-add" over down menu-settings onclick="Route.api({'api':'/!api/crew/join',data:{crew_id: ${ $_.id } } })"></div>\n`;

_ += `    <div hide-permission-role-0 documenter-icon="more" crew-id="${ $_['id'] }" over down menu-settings onclick="Components.Book.show(this,ContextMenu.Crew)"></div>\n`;

_ += `    <div toggle-next-button flex-cx over menu-settings documenter-icon="double_arrow_down" documenter-icon="double_arrow_down"></div>\n`;
_ += `  </div>\n`;
 let source = $$CREW + $_.id + ".$member."
_ += `  <div flex-y $add="${ source }" $rendex="Member.Item">\n`;
 $list = $Base.get($$CREW+$_['id'] +".$member",{})
for (let [$i , $user ] of Object.entries($list )) {
_ += `      ${ $Rendex["Member.Item"]($user, source) }\n`;
}
_ += `  </div>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Form.Crew.html
$Rendex["Form.Crew"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.Crew"];
let _ = "";
_ += `<div box>\n`;
_ += `  <topluyo-form api="/!api/crew/${ $_ ? 'set' : 'add' }" ondone="console.log('WRITE HERE')" success-message="${ Lang('crew '+ ($_?'updated':'created') ) }">\n`;
_ += `    <input style="display:none" type="number" name="group_id" value="${ $Base.get('group.id') }">\n`;
if ( $_ ) {
_ += `    <input style="display:none" type="number" name="crew_id" value="${ $_['id'] }">\n`;
}
_ += `    <div flex-x gap-1>\n`;
_ += `      <div flex-cx>\n`;
_ += `        <img image-selector="crew,128,100" favicon down src="${ $_ ? $_['image'] : '' }">\n`;
_ += `        <input style="display:none" type="text" name="image" value="${ $_ ? $_['image'] : '' }">\n`;
_ += `      </div>\n`;
_ += `      <div flex-y space gap>\n`;
_ += `        <input name="name" style="width: 15.5em;" placeholder="${ Lang('crew name...') }" value="${ $_?$_['name']:'' }">\n`;
_ += `        <div flex-x gap topluyo-form-color value="${ $_?$_['color']:'' }">\n`;
_ += `          <div favicon down auto-color-background value="#000000" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF0000" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF8800" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FFFF00" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#00FF00" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#0000FF" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF00FF" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF0088" style="font-size:1.5em;"></div>\n`;
_ += `        </div>\n`;
_ += `        <input type="color" name="color" style="display:none;">\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </topluyo-form>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Form.Role.Edit.html
$Rendex["Form.Role.Edit"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.Role.Edit"];
let _ = "";
_ += `<div box>\n`;
_ += `  <topluyo-form api="/!api/role/set" onsubmit="console.log('WRITE HERE')" success-message="${ Lang('role edited') }">\n`;
_ += `    <input style="display:none" type="number" name="group_id" value="${ $Base.get('group.id') }">\n`;
_ += `    <input style="display:none" type="number" name="role_id" value="${ $_.id }">\n`;
_ += `    <div flex-x gap-1>\n`;
_ += `      <div flex-cx>\n`;
_ += `        <img image-selector="role,128,100" favicon down src="${ $_.image }">\n`;
_ += `        <input style="display:none" type="text" name="image" value="${ $_.image }">\n`;
_ += `      </div>\n`;
_ += `      <div flex-y space gap>\n`;
_ += `        <input name="name" style="width: 15.5em;" placeholder="${ Lang('role name...') }" value="${ $_.name }">\n`;
_ += `        <div flex-x gap topluyo-form-color value="${ $_.color }">\n`;
_ += `          <div favicon down auto-color-background value="#000000" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF0000" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF8800" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FFFF00" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#00FF00" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#0000FF" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF00FF" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF0088" style="font-size:1.5em;"></div>\n`;
_ += `        </div>\n`;
_ += `        <input type="color" name="color" style="display:none;">\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `    <br>\n`;

_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $_.power_group }" name="power_group" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('change group settings') }</label>\n`;
_ += `    </div>\n`;

_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $_.power_role }" name="power_role" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('role add set del') }</label>\n`;
_ += `    </div>\n`;
_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $_.power_channel }" name="power_channel" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('channel add set del') }</label>\n`;
_ += `    </div>\n`;

_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $_.power_member }" name="power_member" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('member accept block kick role') }</label>\n`;
_ += `    </div>\n`;

_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $_.power_post }" name="power_post" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('post set del') }</label>\n`;
_ += `    </div>\n`;


_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $_.power_room }" name="power_room" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('room accept kick') }</label>\n`;
_ += `    </div>\n`;


_ += `     <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $_.power_mention }" name="power_mention" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('mention permission role') }</label>\n`;
_ += `    </div>\n`;
_ += `    <!--\n`;
_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input value="${ $_.power_team }" name="power_team" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('team create manage') }</label>\n`;
_ += `    </div>\n`;
_ += `    -->  \n`;

_ += `  </topluyo-form>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Form.Role.New.html
$Rendex["Form.Role.New"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.Role.New"];
let _ = "";
_ += `<div box>\n`;
_ += `  <topluyo-form api="/!api/role/add" onsubmit="console.log('WRITE HERE')" success-message="${ Lang('role created') }">\n`;
_ += `    <input style="display:none" type="number" name="group_id" value="${ $Base.get('group.id') }">\n`;
_ += `    <div flex-x gap-1>\n`;
_ += `      <div flex-cx>\n`;
_ += `        <img image-selector="role,128,100" favicon down src="">\n`;
_ += `        <input style="display:none" type="text" name="image" value="">\n`;
_ += `      </div>\n`;
_ += `      <div flex-y space gap>\n`;
_ += `        <input name="name" style="width: 15.5em;" placeholder="${ Lang('role name...') }" value>\n`;
_ += `        <div flex-x gap topluyo-form-color value="#000000">\n`;
_ += `          <div favicon down auto-color-background value="#000000" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF0000" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF8800" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FFFF00" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#00FF00" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#0000FF" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF00FF" style="font-size:1.5em;"></div>\n`;
_ += `          <div favicon down auto-color-background value="#FF0088" style="font-size:1.5em;"></div>\n`;
_ += `        </div>\n`;
_ += `        <input type="color" name="color" style="display:none;">\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `    <br>\n`;

_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input name="power_group" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('change group settings') }</label>\n`;
_ += `    </div>\n`;

_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input name="power_role" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('role add set del') }</label>\n`;
_ += `    </div>\n`;
_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input name="power_channel" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('channel add set del') }</label>\n`;
_ += `    </div>\n`;

_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input name="power_member" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('member accept block kick role') }</label>\n`;
_ += `    </div>\n`;

_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input name="power_post" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('post set del') }</label>\n`;
_ += `    </div>\n`;


_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input name="power_room" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('room accept kick') }</label>\n`;
_ += `    </div>\n`;


_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input name="power_mention" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('mention permission role') }</label>\n`;
_ += `    </div>\n`;
_ += `    <!--\n`;
_ += `    <label></label>\n`;
_ += `    <div flex-x center gap checkbox-group>\n`;
_ += `      <input name="power_team" type="checkbox">\n`;
_ += `      <label style="cursor:pointer;">${ Lang('team create manage') }</label>\n`;
_ += `    </div>\n`;
_ += `    -->\n`;
_ += `  </topluyo-form>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/GroupRightMenu.html
$Rendex["GroupRightMenu"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["GroupRightMenu"];
let _ = "";
_ += `<div view="group-right-menu" view="members" group="${ Route.group_id }" $set="${ $GROUP }.=ready" $rendex="GroupRightMenu_Content" style="height:100%;width:100%;overflow-y:auto;padding:0 .5em;">\n`;
_ += `  ${ $Rendex['GroupRightMenu_Content']($_) }\n`;
_ += `</div>\n`;





;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/GroupRightMenu_Content.html
$Rendex["GroupRightMenu_Content"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["GroupRightMenu_Content"];
let _ = "";
 $$GROUP = $GROUP
 $_ = $Base.get($$GROUP)

if ($_==null) {
for (let [i , text ] of Object.entries(["founder","online","roles","crews","offline"] )) {
_ += `  <div flex-x center menu-title>\n`;
_ += `    <div style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang(text)) } </div>\n`;
_ += `  </div>\n`;
_ += `  <div class="loading-box">\n`;
_ += `    User\n`;
_ += `  </div>\n`;
}
 return _
}

_ += `<div flex-x center menu-title>\n`;
_ += `  <div style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang("founder")) } </div>\n`;
_ += `  <space></space>\n`;
_ += `  <div toggle-next-button menu-settings aria-label="Menüyü aç/kapat" over><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg></div>\n`;
_ += `</div>\n`;
_ += `<div>\n`;
if ( $Base.get($$GROUP+".>founder") ) {
 $Base.set($$GROUP+".$member."+ $Base.get($$GROUP+".>founder").id , $Base.get($$GROUP+".>founder") )
_ += `    ${ $Rendex["Member.Item"]( $Base.get($$GROUP+".$member."+ $Base.get($$GROUP+".>founder").id), $$GROUP+".$member." ) }\n`;
}
_ += `</div>\n`;

_ += `<div flex-x center menu-title>\n`;
_ += `  <div style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang("online")) } </div>\n`;
_ += `  <space></space>\n`;
_ += `  <div toggle-next-button menu-settings aria-label="Menüyü aç/kapat" over><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg></div>\n`;
_ += `</div>\n`;
_ += `<div hide-offlines flex-y $add="${ $$GROUP }.$member." $rendex="Member.Item">\n`;
for (let [$key , $user] of Object.entries($Base.get($$GROUP+".$member",{}))) {
if ($user['id'] != $Base.get($$GROUP+".>founder.id")) {
_ += `    ${ $Rendex["Member.Item"]($user, $$GROUP + ".$member.") }\n`;
}
}
_ += `</div>\n`;

_ += `<div flex-x center menu-title>\n`;
_ += `  <div style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang("roles")) } </div>\n`;
_ += `  <space></space>\n`;

_ += `  <div hide-permission-role-0 down over menu-settings documenter-icon="plus" onclick="Components.Question({\n`;
_ += `    title: Lang('create new role'),\n`;
_ += `    text : $Rendex['Form.Role.New'](),\n`;
_ += `    button: Lang('create')\n`;
_ += `  })"></div>\n`;

_ += `  <div toggle-next-button menu-settings aria-label="Menüyü aç/kapat" over><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg></div>\n`;
_ += `</div>\n`;
 let source = $$GROUP + ".$role."
_ += `<div flex-y $add="${ source }" $rendex="Role.Item">\n`;
for (let [$key , $role] of Object.entries($_['$role'] || {})) {
_ += `  ${ $Rendex["Role.Item"]($role, source ) }\n`;
}
_ += `</div>\n`;

_ += `<div flex-x center menu-title>\n`;
_ += `  <div style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang("crews")) } </div>\n`;
_ += `  <space></space>\n`;
_ += `  <div hide-permission-role-0 down over menu-settings documenter-icon="plus" onclick="Components.Question({\n`;
_ += `    title: Lang('create new crew'),\n`;
_ += `    text : $Rendex['Form.Crew'](),\n`;
_ += `    button: Lang('create')\n`;
_ += `  })"></div>\n`;
_ += `  <div toggle-next-button menu-settings aria-label="Menüyü aç/kapat" over><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg></div>\n`;
_ += `</div>\n`;
 source = $$GROUP + ".$crew."
_ += `<div flex-y $add="${ source }" $rendex="Crew.Item">\n`;
for (let [$key , $crew] of Object.entries($_['$crew'] || {})) {
_ += `  ${ $Rendex["Crew.Item"]($crew, source ) }\n`;
}
_ += `</div>\n`;

_ += `<div flex-x center menu-title hide-permission-member-0>\n`;
_ += `  <div style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang("group join list")) } </div>\n`;
_ += `  <space></space>\n`;
_ += `  <div toggle-next-button menu-settings aria-label="Menüyü aç/kapat" over><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg></div>\n`;
_ += `</div>\n`;
_ += `<div flex-y $add="${ $GROUP }.$joinlist." $rendex="Waiter.Item" hide-permission-member-0>\n`;
for (let [$key , $user] of Object.entries($_['$joinlist'] || {} )) {
_ += `  ${ $Rendex["Waiter.Item"]($user, $$GROUP + ".$joinlist.") }\n`;
}
_ += `</div>\n`;

_ += `<div flex-x center menu-title>\n`;
_ += `  <div style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang("offline")) } </div>\n`;
_ += `  <space></space>\n`;
_ += `  <div toggle-next-button menu-settings aria-label="Menüyü aç/kapat" over><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg></div>\n`;
_ += `</div>\n`;
_ += `<!-- BURADA FARKLI BIR OLAY OLACAK -->\n`;
_ += `<div hide-onlines flex-y $add="${ $$GROUP }.$member." $rendex="Member.Item">\n`;
for (let [$key , $user] of Object.entries($Base.get($$GROUP+".$member",{}))) {
if ($user['id'] != $Base.get($$GROUP+".>founder.id")) {
_ += `    ${ $Rendex["Member.Item"]($user, $$GROUP + ".$member.") }\n`;
}
}
_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Member.Item.html
$Rendex["Member.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Member.Item"];
let _ = "";
 $$PATH = $_1
_ += `<div flex-x center menu-item \n`;
_ += `  $del="${ $$PATH }${ $_.id }" \n`;
_ += `  one="${ $$PATH }${ $_.id }" \n`;
_ += `  $online="$online.${ $_.id }.id" \n`;
_ += `  online="${ $Base.get('$online.'+$_.id,'null') }" \n`;
_ += `  user="${ $_.id }"\n`;
_ += `  $nick="=member.${ $_.id }.name" nick="${ $_.nick }"\n`;
_ += `>\n`;
_ += `  <img menu-icon $src="=member.${ $_.id }.image" src="${ $_.image }" style="border-radius:1em;" />\n`;
_ += `  <div menu-link flex-x center gap>\n`;
_ += `    <div $html="=member.${ $_.id }.name">${ $_.name }</div>\n`;
_ += `    <div tp-badge="${ $_.badges }"></div>\n`;
_ += `  </div>\n`;

_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/MemberCard.html
$Rendex["MemberCard"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["MemberCard"];
let _ = "";


;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/MemberCard.html -> Member.Card 
$Rendex["Member.Card"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Member.Card"];
let _ = "";
 let u = $_ || {}
 let badges = String(u.badges || '').split(',').map(e => e.trim()).filter(Boolean)
 let about = String(u.about_me || '').trim()
 let group_id = Route.group_id
 let role_ids = String($Base.get('groups.'+group_id+'.$member.'+u.id+'.role_ids','')).split(',')
 let roles = Object.values($Base.get('groups.'+group_id+'.$role',{})).filter(r => role_ids.includes(String(r.id)))
 let apps = Object.values($Base.get('$app_library',{}))
 let isOnline = !!u.online
_ += `  <div member-card flex-y>\n`;
_ += `    <div member-card-banner style="${ u.background ? 'background-image:url(' + Components.CdnUrl(u.background, {w:600,h:212,q:80}) + ')' : '' }"></div>\n`;
_ += `    <div member-card-avatar-wrap>\n`;
_ += `      <img member-card-avatar src="${ Components.DefaultAvatar(u.id, u.image) }" onerror="this.src='/_logo.svg'" alt=""/>\n`;
_ += `      <span member-card-status data-online="${ isOnline ? '1' : '0' }" aria-label="${ isOnline ? Lang('online') : Lang('offline') }" title="${ isOnline ? Lang('online') : Lang('offline') }"></span>\n`;
_ += `    </div>\n`;
_ += `    <div member-card-body flex-y gap>\n`;
_ += `      <div>\n`;
_ += `        <b member-card-name>${ u.name }</b>\n`;
_ += `        <div muted member-card-nick>@${ u.nick }</div>\n`;
_ += `      </div>\n`;
if (badges.length) {
_ += `        <div flex-x gap wrap member-card-badges>\n`;
for (let [$i , $badge] of Object.entries(badges )) {
_ += `            <span member-card-badge>${ $badge }</span>\n`;
}
_ += `        </div>\n`;
}
if (about) {
_ += `        <div member-card-section>\n`;
_ += `          <div member-card-label>Hakkında</div>\n`;
_ += `          <div member-card-about>${ about }</div>\n`;
_ += `        </div>\n`;
}
_ += `      <div member-card-section>\n`;
_ += `        <div member-card-label>${ Lang('roles') }</div>\n`;
if (roles.length) {
_ += `          <div flex-x gap wrap member-card-roles>\n`;
for (let [$i , $role] of Object.entries(roles )) {
_ += `              <span member-card-role style="color:${ $role.color };border-color:${ $role.color }">${ $role.name }</span>\n`;
}
_ += `          </div>\n`;
} else {
_ += `          <div muted style="font-size:.85em">${ Lang('no role') }</div>\n`;
}
_ += `      </div>\n`;
_ += `      <div member-card-section>\n`;
_ += `        <div member-card-label>${ Lang('apps') }</div>\n`;
for (let [$i , $app] of Object.entries(apps )) {
_ += `          <div member-card-app flex-x center gap onclick="App.Market.show($Base.get('$app_library.${ $app['id'] }'));Components.Book.hide();">\n`;
_ += `            <img src="${ $app['image'] }" alt=""/>\n`;
_ += `            <span>${ $app['name'] }</span>\n`;
_ += `          </div>\n`;
}
if (apps.length == 0) {
_ += `          <div muted style="font-size:.85em">${ Lang('no app installed') }</div>\n`;
}
_ += `      </div>\n`;
_ += `      <div member-card-actions flex-x gap>\n`;
_ += `        <button type="button" class="em-btn em-btn--primary em-btn--sm" member-card-action="message">\n`;
_ += `          <svg class="em-icon em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-send"/></svg>\n`;
_ += `          ${ Lang('send message') }\n`;
_ += `        </button>\n`;
_ += `        <button type="button" class="em-btn em-btn--ghost em-btn--sm member-card-icon-btn" member-card-action="profile" aria-label="${ Lang('profile') }" title="${ Lang('profile') }">\n`;
_ += `          <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-round"/></svg>\n`;
_ += `        </button>\n`;
_ += `        <button type="button" class="em-btn em-btn--ghost em-btn--sm member-card-icon-btn" member-card-action="copy-id" aria-label="${ Lang('copy user id') }" title="${ Lang('copy user id') }">\n`;
_ += `          <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg>\n`;
_ += `        </button>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/MemberCard.html -> Member.Profile 
$Rendex["Member.Profile"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Member.Profile"];
let _ = "";
 let u = $_ || {}
 let badges = String(u.badges || '').split(',').map(e => e.trim()).filter(Boolean)
 let about = String(u.about_me || '').trim()
 let group_id = Route.group_id
 let role_ids = String($Base.get('groups.'+group_id+'.$member.'+u.id+'.role_ids','')).split(',')
 let roles = Object.values($Base.get('groups.'+group_id+'.$role',{})).filter(r => role_ids.includes(String(r.id)))
 let apps = Object.values($Base.get('$app_library',{}))
_ += `  <div member-profile flex-y>\n`;
_ += `    <div member-card-banner style="${ u.background ? 'background-image:url(' + Components.CdnUrl(u.background, {w:960,h:339,q:80}) + ')' : '' }"></div>\n`;
_ += `    <div member-card-avatar-wrap>\n`;
_ += `      <img member-card-avatar src="${ Components.DefaultAvatar(u.id, u.image) }" onerror="this.src='/_logo.svg'" alt=""/>\n`;
_ += `    </div>\n`;
_ += `    <div member-card-body flex-y gap>\n`;
_ += `      <div>\n`;
_ += `        <b member-card-name>${ u.name }</b>\n`;
_ += `        <div muted member-card-nick>@${ u.nick } · #${ u.id }</div>\n`;
_ += `      </div>\n`;
if (badges.length) {
_ += `        <div flex-x gap wrap member-card-badges>\n`;
for (let [$i , $badge] of Object.entries(badges )) {
_ += `            <span member-card-badge>${ $badge }</span>\n`;
}
_ += `        </div>\n`;
}
if (about) {
_ += `        <div member-card-section>\n`;
_ += `          <div member-card-label>Hakkında</div>\n`;
_ += `          <div member-card-about>${ about }</div>\n`;
_ += `        </div>\n`;
}
_ += `      <div member-card-section>\n`;
_ += `        <div member-card-label>${ Lang('roles') }</div>\n`;
if (roles.length) {
_ += `          <div flex-x gap wrap member-card-roles>\n`;
for (let [$i , $role] of Object.entries(roles )) {
_ += `              <span member-card-role style="color:${ $role.color };border-color:${ $role.color }">${ $role.name }</span>\n`;
}
_ += `          </div>\n`;
} else {
_ += `          <div muted style="font-size:.85em">${ Lang('no role') }</div>\n`;
}
_ += `      </div>\n`;
_ += `      <div member-card-section>\n`;
_ += `        <div member-card-label>${ Lang('apps') }</div>\n`;
for (let [$i , $app] of Object.entries(apps )) {
_ += `          <div member-card-app flex-x center gap onclick="App.Market.show($Base.get('$app_library.${ $app['id'] }'));Components.Modal.hide();">\n`;
_ += `            <img src="${ $app['image'] }" alt=""/>\n`;
_ += `            <span>${ $app['name'] }</span>\n`;
_ += `          </div>\n`;
}
if (apps.length == 0) {
_ += `          <div muted style="font-size:.85em">${ Lang('no app installed') }</div>\n`;
}
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="Copier(String(${ u.id }));documenter.alert(Lang('copied'))">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg>\n`;
_ += `        ${ Lang('copy user id') }\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Role.Item.html
$Rendex["Role.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Role.Item"];
let _ = "";
 $$ROLE = $_1
_ += `<div flex-y style="order:${ $_['order'] }" $del="${ $$ROLE }${ $_['id'] }">\n`;
_ += `  <div flex-x center menu-title class="toggle-next">\n`;
_ += `    <img menu-icon $src="${ $$ROLE }${ $_['id'] }.image" src="${ $_['image'] }">\n`;
_ += `    <div menu-link flex-x space center space class="menu-link" \n`;
_ += `      $auto-color="${ $$ROLE }${ $_['id'] }.color" \n`;
_ += `      auto-color="${ Color.nearest($_['color']) }" \n`;
_ += `      $html="${ $$ROLE }${ $_['id'] }.name"\n`;
_ += `    >${ $_['name'] }</div>\n`;

_ += `    <div hide-permission-role-0 documenter-icon="more" role-id="${ $_['id'] }" over down menu-settings onclick="Components.Book.show(this,ContextMenu.Role)"></div>\n`;

_ += `    <div toggle-next-button flex-cx over menu-settings documenter-icon="double_arrow_down" documenter-icon="double_arrow_down"></div>\n`;
_ += `  </div>\n`;
_ += `  <div flex-y $add="${ $$ROLE }${ $_.id }.$member." $rendex="Member.Item">\n`;
 $list = $Base.get($$ROLE+$_['id'] +".$member",{})
for (let [$i , $user ] of Object.entries($list )) {
_ += `      ${ $Rendex["Member.Item"]($user,$$ROLE+$_.id+".$member.") }\n`;
}
_ += `  </div>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Team.Item.html
$Rendex["Team.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Team.Item"];
let _ = "";
_ += `<div flex-y class="menu-item">\n`;
_ += `  <div flex-x gap center class="toggle-next">\n`;
_ += `    <img menu-icon src="${ $_['image'] }">\n`;
_ += `    <a menu-link flex-x space center style="font-weight:bold;" href="${ base($group_nick,"/",slugify($_['name']),"@",$_['id']) }/" space class="menu-link" hover>${ $_['name'] }</a>\n`;
if ( $Base.get("user.id",0) == $_['owner_id'] || $_['member_ids'].split(",").includes( $Base.get("user.id",0).toString() ) ) {
_ += `      <a flex-cx over menu-settings href="${ base($group_nick,"/",slugify($_['name']),"@",$_['id'],"/ses") }/" documenter-icon="call"></a>\n`;
}
_ += `    <div toggle-next-button flex-cx over menu-settings documenter-icon="double_arrow_down" documenter-icon="double_arrow_down"></div>\n`;
_ += `  </div>\n`;
_ += `  <div flex-y style="padding-left:2.3em">\n`;
for (let [$i , $user ] of Object.entries([$_['owner_id'],...$_['member_ids'].split(",")] )) {
if ( $Base.get("group.$member."+$user) && $user ) {
_ += `        <div flex-x gap center $online="group.$online.${ $user }.id" user="${ $user }">\n`;
_ += `          <img menu-icon src="${ $Base.get("group.$member."+$user+".image") }"  style="border-radius:1em;" />\n`;
_ += `          <div menu-link>${ $Base.get("group.$member."+$user+".name") }</div>\n`;
_ += `        </div>\n`;
}
}
_ += `  </div>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Group/RightMenu/Waiter.Item.html
$Rendex["Waiter.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Waiter.Item"];
let _ = "";
 $$PATH = $_1
_ += `<div flex-x center menu-item \n`;
_ += `  $del="${ $$PATH }${ $_.id }" \n`;
_ += `  one="${ $$PATH }${ $_.id }" \n`;
_ += `  $online="$online.${ $_.id }.id" \n`;
_ += `  online="${ $Base.get('$online.'+$_.id,'null') }" \n`;
_ += `  user="${ $_.id }"\n`;
_ += `  $nick="=member.${ $_.id }.name" nick="${ $_.nick }"\n`;
_ += `>\n`;
_ += `  <img menu-icon $src="=member.${ $_.id }.image" src="${ $_.image }" style="border-radius:1em;" />\n`;
_ += `  <div menu-link $html="=member.${ $_.id }.name">${ $_.name }</div>\n`;

_ += `  <div menu-settings documenter-icon="times" over down \n`;
_ += `    auto-color="#FF0000" style="color:var(--color);"\n`;
_ += `    onclick="Button.loader(this,Route.api({api:'/!api/member/waiter/reject',data:{ group_id: Route.group_id ,user_id: ${ $_.id } }}).then(documenter.alert.status))"></div>\n`;

_ += `  <div menu-settings documenter-icon="check" over down \n`;
_ += `    auto-color="#00FF00" style="color:var(--color);"\n`;
_ += `    onclick="Button.loader(this,Route.api({api:'/!api/member/waiter/accept',data:{ group_id: Route.group_id ,user_id: ${ $_.id } }}).then(documenter.alert.status))"></div>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Home/Friend.Item.html
$Rendex["Friend.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Friend.Item"];
let _ = "";
_ += `<div flex-x center menu-item user="${ $_.id }"\n`;
_ += `  is-friend="${ $_.accept }" $is-friend="friends.${ $_.id }.accept"\n`;
_ += `  is-online="${ $_.online }" $is-online="friends.${ $_.id }.online"\n`;
_ += `  $del="friends.${ $_.id }"\n`;
_ += `>\n`;
_ += `  <img menu-icon src="${ $_.image }"  style="border-radius:1em;" />\n`;
_ += `  <div menu-link>${ $_.name }</div>\n`;
_ += `  <!--<div documenter-icon="more" over down menu-settings onclick="Components.Book.show(this,ContextMenuFriend)"></div>-->\n`;
if ($_.direction==-1) {
_ += `    <div menu-settings documenter-icon="check" over down \n`;
_ += `      auto-color="#00FF00" style="color:var(--color);"\n`;
_ += `      onclick="Button.loader(this,Route.api({api:'/!api/friend/add',data:{user_id: ${ $_.id } }}))"></div>\n`;
} else if ( $_.accept==0 ) {
_ += `    <div menu-settings documenter-icon="waiting"></div>\n`;
}
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Home/UserRightMenu.html
$Rendex["UserRightMenu"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["UserRightMenu"];
let _ = "";
_ += `<div view="friends" $reload="friends" $rendex="UserRightMenu" style="height:100%;width:100%;overflow-y:auto;padding:0 .5em;">\n`;
_ += `  <div flex-x center menu-title>\n`;
_ += `    <div style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang("online")) } </div>\n`;
_ += `    <space></space>\n`;
_ += `    <div toggle-next-button menu-settings aria-label="Menüyü aç/kapat" over><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg></div>\n`;
_ += `  </div>\n`;
_ += `  <div $add="friends." $rendex="Friend.Item" view="online-friends">\n`;
for (let [$key , $user] of Object.entries($Base.get("friends",{}))) {
_ += `      ${ $Rendex["Friend.Item"]($user) }\n`;
}
_ += `  </div>\n`;

_ += `  <div flex-x center menu-title>\n`;
_ += `    <div style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang("offline")) } </div>\n`;
_ += `    <space></space>\n`;
_ += `    <div toggle-next-button menu-settings aria-label="Menüyü aç/kapat" over><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg></div>\n`;
_ += `  </div>\n`;
_ += `  <div $add="friends." $rendex="Friend.Item" view="offline-friends">\n`;
for (let [$key , $user] of Object.entries($Base.get("friends",{}))) {
_ += `      ${ $Rendex["Friend.Item"]($user) }\n`;
}
_ += `  </div>\n`;

_ += `  <div flex-x center menu-title>\n`;
_ += `    <div style="opacity: .7;font-size: 0.8em;">${ uppercase(Lang("friend want list")) } </div>\n`;
_ += `    <space></space>\n`;
_ += `    <div toggle-next-button menu-settings aria-label="Menüyü aç/kapat" over><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-down"/></svg></div>\n`;
_ += `  </div>\n`;
_ += `  <div $add="friends." $rendex="Friend.Item" view="waiting-friends">\n`;
for (let [$key , $user] of Object.entries($Base.get("friends",{}))) {
_ += `      ${ $Rendex["Friend.Item"]($user) }\n`;
}
_ += `  </div>\n`;



_ += `</div>\n`;





;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Home/LeftMenu/Favorites.html
$Rendex["Favorites"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Favorites"];
let _ = "";
_ += `<div view="favorites" style="padding:0 .5em;height: 100%;overflow: auto;">\n`;
_ += `  ${ $Rendex['Favorites_Content']($_) }\n`;
_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Home/LeftMenu/Favorites_Channel.Item.html
$Rendex["Favorites_Channel.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Favorites_Channel.Item"];
let _ = "";
 typeICONS = {"0":"hashtag","1":"hashtag","2":"speaker","10":"computer","20":"computer"}
 $$GROUP = "groups."+$_.group_id
_ += `<div flex-x gap center menu menu-channel\n`;
_ += `  $del0="$favorite.${ $_['id'] }"\n`;
_ += `  channel-type="${ $_["type"] }" \n`;
_ += `  channel-nick="${ ($_["nick"]) }" \n`;
_ += `  user-count="0"\n`;
_ += `>\n`;
_ += `  <div menu-users></div>\n`;

_ += `  <img src="${ $_.group_image }" favicon style="font-size:1.5em">\n`;

_ += `  <a menu-link down href="${ base($_["group_nick"],"/",$_["nick"]) }" class="unreaded" hover flex-x center gap space\n`;
_ += `    $on="${ $$GROUP }.$channel.${ $_.id }.nick"\n`;
_ += `    $call="if($Base.get('${ $$GROUP }')!=null) this.href = base($Group.nick,'/', $Base.get('${ $$GROUP }.$channel.${ $_.id }.nick') )"\n`;
_ += `  >\n`;
_ += `    <div \n`;
_ += `      $on="${ $$GROUP }.$channel.${ $_.id }.title"\n`;
_ += `      $call="if($Base.get('${ $$GROUP }')!=null) this.innerHTML = emoji_text( $Base.get('${ $$GROUP }.$channel.${ $_.id }.title') )"\n`;
_ += `    >${ emoji_text($_["title"]) }</div>\n`;
_ += `    <div class="channel-message"></div>\n`;
_ += `  </a>\n`;


_ += `  <div hide-permission-channel-0 hide-user-0 hide-page-main over down menu-settings documenter-icon="more" onclick="\n`;
_ += `    $Base.set('#channel',$Base.get($$GROUP+'.$channel.'+${ $_.id }));\n`;
_ += `    Components.Book.show(this,ContextMenu.Channel);\n`;
_ += `  "></div>\n`;


_ += `  <div hide-permission-channel-1 hide-user-0 hide-page-main over down menu-settings documenter-icon="favorite" onclick="\n`;
_ += `      Button.loader(this, Route.api({api:'/!api/favorite/toggle', data:{channel_id:${ $_.id }} , alert:1}))\n`;
_ += `    "\n`;
_ += `    $on="$favorite.${ $_.id }"\n`;
_ += `    $call="\n`;
_ += `      if($Base.get('$favorite.${ $_.id }')){\n`;
_ += `        this.attr('auto-color','#FF0000')\n`;
_ += `      }else{\n`;
_ += `        this.attr('auto-color','#000000')\n`;
_ += `      }\n`;
_ += `    "\n`;
_ += `  >\n`;
_ += `  </div>\n`;

_ += `   <div hide-page-group over down menu-settings documenter-icon="favorite" onclick="\n`;
_ += `      Button.loader(this, Route.api({api:'/!api/favorite/toggle', data:{channel_id:${ $_.id }} , alert:1}))\n`;
_ += `    "\n`;
_ += `    $on="$favorite.${ $_.id }"\n`;
_ += `    $call="\n`;
_ += `      if($Base.get('$favorite.${ $_.id }')){\n`;
_ += `        this.attr('auto-color','#FF0000')\n`;
_ += `      }else{\n`;
_ += `        this.attr('auto-color','#000000')\n`;
_ += `      }\n`;
_ += `    "\n`;
_ += `  >\n`;
_ += `  </div>\n`;


_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/LeftRightMenu/Home/LeftMenu/Favorites_Content.html
$Rendex["Favorites_Content"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Favorites_Content"];
let _ = "";
_ += `<style>\n`;
_ += `  [channels] [channel-type]{\n`;
_ += `    display:none;\n`;
_ += `  }\n`;
_ += `  [visible-channel-20] [channel-type="20"],\n`;
_ += `  [visible-channel--20] [channel-type="-20"],\n`;
_ += `  [visible-channel-10] [channel-type="10"],\n`;
_ += `  [visible-channel-0] [channel-type="0"],\n`;
_ += `  [visible-channel-1] [channel-type="1"],\n`;
_ += `  [visible-channel-2] [channel-type="2"]{\n`;
_ += `    display:flex;\n`;
_ += `  }\n`;

_ += `</style>\n`;

_ += `<div flex-x gap center menu-title>\n`;
_ += `  <div style="opacity: .7;font-size: 0.8em;">${ Lang('application channels') }</div>\n`;
_ += `  <space></space>\n`;
_ += `  <div toggle-next-button menu-settings documenter-icon="double_arrow_down" over down></div>\n`;
_ += `</div>\n`;
_ += `<div $add="$favorite." $rendex="Favorites_Channel.Item" channels visible-channel-10 visible-channel-20 visible-channel--20>\n`;
for (let [$key , $channel] of Object.entries($_)) {
_ += `  ${ $Rendex["Favorites_Channel.Item"]($channel,$_) }\n`;
}
_ += `</div>\n`;




_ += `<div flex-x gap center menu-title>\n`;
_ += `  <div style="opacity: .7;font-size: 0.8em;">${ Lang('text channels') }</div>\n`;
_ += `  <space></space>\n`;
_ += `  <div toggle-next-button menu-settings documenter-icon="double_arrow_down" over down><svg fill="currentColor" style="width:1.5em;height:1.5em" xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px"><path d="M480-200 240-440l56-56 184 183 184-183 56 56-240 240Zm0-240L240-680l56-56 184 183 184-183 56 56-240 240Z"></path></svg></div>\n`;
_ += `</div>\n`;
_ += `<div $add="$favorite." $rendex="Favorites_Channel.Item" channels visible-channel-1 visible-channel-0>\n`;
for (let [$key , $channel] of Object.entries($_)) {
_ += `  ${ $Rendex["Favorites_Channel.Item"]($channel,$_) }\n`;
}
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/GlobalBadge.html
$Rendex["GlobalBadge"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["GlobalBadge"];
let _ = "";



;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Admin/Admin.html
$Rendex["Admin"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Admin"];
let _ = "";






;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Admin/Admin.html -> Admin.Panel 
$Rendex["Admin.Panel"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Admin.Panel"];
let _ = "";
_ += `  <div admin-panel flex-y gap>\n`;
_ += `    <div admin-tabs flex-x gap wrap role="tablist" aria-label="Yönetim bölümleri">\n`;
_ += `      <button type="button" role="tab" aria-selected="true" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Admin.Tab('summary')">Genel</button>\n`;
_ += `      <button type="button" role="tab" aria-selected="false" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Admin.Tab('users')">Kullanıcılar</button>\n`;
_ += `      <button type="button" role="tab" aria-selected="false" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Admin.Tab('audit')">Denetim</button>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Moderation.Open()">Moderasyon</button>\n`;
_ += `    </div>\n`;
_ += `    <div admin-body flex-y gap>\n`;
_ += `      <div class="loading-box" role="status">Yükleniyor…</div>\n`;
_ += `    </div>\n`;
_ += `    <div admin-pager flex-x center gap>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Admin.Prev()" admin-prev>Önceki</button>\n`;
_ += `      <span muted admin-page></span>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Admin.Next()" admin-next>Sonraki</button>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Admin/Admin.html -> Admin.Summary 
$Rendex["Admin.Summary"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Admin.Summary"];
let _ = "";
 let s = $_ || {}
_ += `  <div admin-summary flex-x gap wrap>\n`;
_ += `    <div admin-stat><b>${ s.users ?? '?' }</b><span>Kullanıcı</span></div>\n`;
_ += `    <div admin-stat><b>${ s.groups ?? '?' }</b><span>Topluluk</span></div>\n`;
_ += `    <div admin-stat><b>${ s.moderators ?? '?' }</b><span>Moderatör</span></div>\n`;
_ += `    <div admin-stat><b>${ s.admins ?? '?' }</b><span>Admin</span></div>\n`;
_ += `    <div admin-stat><b>${ s.open_reports ?? '?' }</b><span>Açık şikâyet</span></div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Admin/Admin.html -> Admin.User 
$Rendex["Admin.User"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Admin.User"];
let _ = "";
 let u = $_ || {}
 let roles = u.roles || []
_ += `  <div admin-user flex-x center gap wrap>\n`;
_ += `    <img admin-user-avatar src="${ Components.DefaultAvatar(u.id, u.image) }" onerror="this.src='/_logo.svg'" alt=""/>\n`;
_ += `    <div flex-y style="min-width:0">\n`;
_ += `      <b admin-user-name>${ u.name }</b>\n`;
_ += `      <span muted>@${ u.nick } · #${ u.id }</span>\n`;
_ += `    </div>\n`;
_ += `    <div admin-user-roles flex-x gap wrap>\n`;
for (let [$i , $role] of Object.entries(roles )) {
_ += `        <span admin-role>${ $role }</span>\n`;
}
if (roles.length == 0) {
_ += `        <span muted>rol yok</span>\n`;
}
_ += `    </div>\n`;
_ += `    <space></space>\n`;
_ += `    <div admin-user-actions flex-x gap wrap>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Admin.Role(${ u.id },'moderator',true)">Moderatör ata</button>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Admin.Role(${ u.id },'moderator',false)">Moderatör kaldır</button>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Admin.Role(${ u.id },'admin',true)">Admin ata</button>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Admin.Role(${ u.id },'admin',false)">Admin kaldır</button>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Admin/Admin.html -> Admin.Audit 
$Rendex["Admin.Audit"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Admin.Audit"];
let _ = "";
 let a = $_ || {}
_ += `  <div admin-audit-row flex-y gap>\n`;
_ += `    <div flex-x center gap wrap>\n`;
_ += `      <span admin-audit-action>${ a.action }</span>\n`;
_ += `      <span admin-role>${ a.role }</span>\n`;
_ += `      <span muted>${ (a.old_role || '-') + ' → ' + (a.new_role || '-') }</span>\n`;
_ += `      <space></space>\n`;
_ += `      <span muted>${ TimeDiff(a.created_at) }</span>\n`;
_ += `    </div>\n`;
_ += `    <div flex-x center gap wrap muted style="font-size:.85em">\n`;
_ += `      <span>İşlem: #${ a.actor_user_id } → Hedef: #${ a.target_user_id }</span>\n`;
if (a.reason) {
_ += `        <span admin-audit-reason>${ a.reason }</span>\n`;
}
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/BotHelper.html
$Rendex["BotHelper"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["BotHelper"];
let _ = "";







;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/BotHelper.html -> Post.BotHelper 
$Rendex["Post.BotHelper"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post.BotHelper"];
let _ = "";
for (let [$key , $command] of Object.entries($_ )) {
_ += `    <div padding in-content flex-x center gap hover ${ $key==0 ? "focus" : "" }>\n`;
_ += `      <img src="${ $command['image'] }">\n`;
_ += `      <div>\n`;
_ += `        <b post-helper-replace>${ $command['command'] }</b>\n`;
_ += `        <div muted>${ $command['description'] || "&nbsp;" }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/ChannelHelper.html
$Rendex["ChannelHelper"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ChannelHelper"];
let _ = "";

;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/ChannelHelper.html -> Post.ChannelHelper 
$Rendex["Post.ChannelHelper"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post.ChannelHelper"];
let _ = "";
for (let [$key , $channel] of Object.entries($_ )) {
_ += `    <div padding in-content flex-x center gap hover ${ $key==0 ? "focus" : "" }>\n`;
_ += `      <div>${ $Rendex["Channel.Icon"]($channel) }</div>\n`;
_ += `      <!--<img src="${ $channel['image'] }">-->\n`;
_ += `      <div>\n`;
_ += `        <b post-helper-replace>#${ $channel['nick'] }</b>\n`;
_ += `        <div muted>${ $channel['title'] } - ${ $channel['description'] || "&nbsp;" }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/MentionHelper.html
$Rendex["MentionHelper"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["MentionHelper"];
let _ = "";


































;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/MentionHelper.html -> Post.MentionHelper 
$Rendex["Post.MentionHelper"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post.MentionHelper"];
let _ = "";
for (let [$key , $user] of Object.entries($_ )) {
_ += `    <div padding in-content flex-x center gap hover ${ $key==0 ? "focus" : "" }>\n`;
_ += `      <img src="${ $user['image'] }">\n`;
_ += `      <div flex-y>\n`;
_ += `        <b post-helper-replace>@${ $user['nick'] }</b>\n`;
_ += `        <div muted>${ $user['name'] }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html
$Rendex["Posts"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Posts"];
let _ = "";
_ += `<div page="posts" app="posts" view="posts" flex-y style="width:100%;height:100%;" channel-type="${ $_.channel.type }">\n`;
if (!$Data['#logined']) {
_ += `  <div class="post-link-bar" flex-x center gap style="padding:.7em 1em;margin:.5em;border:1px solid #8883;border-radius:.8em;background:#8881;">\n`;
_ += `    <span style="flex:1;">Bu mesaja erişmek için giriş yap.</span>\n`;
_ += `    <button type="button" class="em-btn em-btn--primary" onclick="sessionStorage.setItem('post_next', location.pathname + location.hash); location.href='/app'">Giriş Yap</button>\n`;
_ += `  </div>\n`;
}
if ($Data['#logined'] && $Base.get('group.id') && !$Base.get('groups.' + $Base.get('group.id') + '.$member.' + ($Data.user && $Data.user.id))) {
_ += `  <div class="post-link-bar" flex-x center gap style="padding:.7em 1em;margin:.5em;border:1px solid #8883;border-radius:.8em;background:#8881;">\n`;
_ += `    <span style="flex:1;">Bu mesajı görmek için sunucuya katıl.</span>\n`;
_ += `    <button type="button" class="em-btn em-btn--primary" onclick="Route.api({api:'/!api/group/join',data:{group_id:$Base.get('group.id')}}).then(e=>{ if(e && (e.status=='success' || e.status=='ok')) location.reload(); else documenter.alert.status(e); })">Sunucuya Katıl</button>\n`;
_ += `  </div>\n`;
}
_ += `<div flex-x padding gap class="title-bar" style="font-weight:bold;">\n`;
_ += `  <div flex-y space>\n`;
_ += `    <div flex-x center gap>${ $_.channel.title } <div muted>#${ $_.channel.id }</div></div>\n`;
_ += `    <div single muted>${ $_.channel.description }</div>\n`;
_ += `  </div>\n`;
_ += `  <div flex-cx gap>\n`;
_ += `    <div down role="button" tabindex="0" aria-label="Embed kodunu kopyala"\n`;
_ += `      onclick="\n`;
_ += `        Copier('https://embed.topluyo.com/mini/?group_id=${ $_.channel.group_id }&channel_id=${ $_.channel.id }');\n`;
_ += `        this.setAttribute('tooltip-bottom',Lang('copied'))\n`;
_ += `      ">\n`;
_ += `      <div icon-button aria-label="Paylaş"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-share-2"/></svg></div>\n`;
_ += `    </div>\n`;
_ += `      <!--\n`;
_ += `        <label style="cursor:pointer;" muted for="post-autoplay">${ Lang('autoplay') }</label>\n`;
_ += `        <input flex-x id="post-autoplay" type="checkbox" style="font-size:1.2em;" oninput="localStorage.setItem('autoplay',this.checked)" ${ localStorage.getItem('autoplay')=='true'?'checked':'' }>\n`;
_ += `      -->\n`;
_ += `  </div>\n`;
_ += `</div>\n`;
_ += `<div class="posts" channel-id="${ $_.channel.id }" flex-y padding space $add="$post.${ $_.channel.id }." $rendex="Posts.Single" style="overflow-y:auto;position:relative;"\n`;
_ += `  onscroll="\n`;
_ += `    if(localStorage.getItem('autoplay')=='true'){\n`;
_ += `      $Rendex['AutoPlayScroll']()\n`;
_ += `    }\n`;
_ += `    let bottom = this.scrollHeight - this.scrollTop -this.offsetHeight;\n`;
_ += `    if(this._ScrollBottomLock!=true){ this._ScrollBottom = bottom }\n`;
_ += `    if(bottom<2){ this._ScrollBottomLock = false }\n`;
_ += `  "\n`;
_ += `>\n`;
for (let [$i , $post ] of Object.entries($_.posts || {} )) {
_ += `    ${ $Rendex['Posts.Single']($post, '$post.' + $_.channel.id + '.') }\n`;
}
_ += `</div>\n`;
if ($_.power & 2 ) {
_ += `<div flex-x gap padding style="position:relative;">\n`;
_ += `  <div post-mention-helper></div>\n`;
_ += `  <div post-reply-preview flex-x center gap $visible="#post-reply.id" visible="false">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-reply"/></svg>\n`;
_ += `    <b $on="#post-reply.nick" $call="this.textContent = $Base.get('#post-reply.nick') || ''">•••</b>\n`;
_ += `    <span single muted style="font-size:.8em;min-width:0;overflow:hidden;text-overflow:ellipsis;" $on="#post-reply.text" $call="this.textContent = $Base.get('#post-reply.text') || ''"></span>\n`;
_ += `    <space></space>\n`;
_ += `    <div icon-button down aria-label="Kapat" onclick="$Base.set('#post-reply',null)"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-x"/></svg></div>\n`;
_ += `  </div>\n`;
_ += `  <textarea id="post-send-text-area" space aria-label="Mesaj yaz"\n`;
_ += `      oninput="$('#hidden-post-send-text-area').value = this.value; this.style.setProperty('--height',$('#hidden-post-send-text-area').scrollHeight+'px');"\n`;
_ += `      onkeyup="$('#hidden-post-send-text-area').value = this.value; this.style.setProperty('--height',$('#hidden-post-send-text-area').scrollHeight+'px');" style="--line:1;border-radius: 1.25rem;resize:none;height: min( var(--height, 2.5em), 8.5em);box-shadow:none;background: #8882;padding-right:4em;" placeholder="${ Lang('write your post...') }" text-area-channel-id="${ $_.channel.id }"></textarea>\n`;
_ += `  <textarea id="hidden-post-send-text-area" aria-hidden="true" aria-label="Mesaj önizleme" tabindex="-1" space style="position: absolute;left: .5em;width: calc(100% - 4em);visibility: hidden;border-radius: 1.25rem;resize: none;box-shadow: none;background: #8882;padding-right: 4em;height: 2.5em;" placeholder="${ Lang('write your post...') }" text-area-channel-id="${ $_.channel.id }"></textarea>\n`;
_ += `  <div class="emoji-wrap" style="position:absolute;right:6.2em;bottom:.5em;">\n`;
_ += `    <button type="button" class="emoji-btn" down aria-label="Emoji" onclick="App.Emoji.Toggle(this)" style="width:2.5em;height:2.5em;border-radius:1.25rem;background:transparent;border:0;cursor:pointer;font-size:1em;">😀</button>\n`;
_ += `    <div class="emoji-picker" hidden></div>\n`;
_ += `  </div>\n`;
_ += `  <img ui="textarea-inside-image-selector" over hover id="post-image-selector" image-selector="posts,1080,100" favicon down src="" alt="">\n`;
_ += `  <input id="post-send-image-input" aria-hidden="true" aria-label="Gönderi görseli" style="display:none" type="text" name="image" value="">\n`;
_ += `  <button id="post-send-button" button-channel-id="${ $_.channel.id }" down aria-label="Gönder" onclick="$Rendex['Posts'].send(${ $_.channel.id }, this.parent.prev,this.prev.children[1],this)"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-send-horizontal"/></svg></button>\n`;
_ += `</div>\n`;
} else {
_ += `<div muted style="text-align:center;border-top:1px solid #8884;padding: .5em;">\n`;
_ += `  ${ Lang('you have not permission for write this channel') }\n`;
_ += `</div>\n`;
}






































































_ += `<!-- EDIT AREA --->\n`;




_ += `</div>\n`;
if ($_.power & 2 ) {
_ += `<div flex-x gap padding style="position:relative;">\n`;
_ += `  <div post-mention-helper></div>\n`;
_ += `  <div post-reply-preview flex-x center gap $visible="#post-reply.id" visible="false">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-reply"/></svg>\n`;
_ += `    <b $on="#post-reply.nick" $call="this.textContent = $Base.get('#post-reply.nick') || ''">•••</b>\n`;
_ += `    <span single muted style="font-size:.8em;min-width:0;overflow:hidden;text-overflow:ellipsis;" $on="#post-reply.text" $call="this.textContent = $Base.get('#post-reply.text') || ''"></span>\n`;
_ += `    <space></space>\n`;
_ += `    <div icon-button down aria-label="Kapat" onclick="$Base.set('#post-reply',null)"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-x"/></svg></div>\n`;
_ += `  </div>\n`;
_ += `  <textarea id="post-send-text-area" space aria-label="Mesaj yaz"\n`;
_ += `      oninput="$('#hidden-post-send-text-area').value = this.value; this.style.setProperty('--height',$('#hidden-post-send-text-area').scrollHeight+'px');"\n`;
_ += `      onkeyup="$('#hidden-post-send-text-area').value = this.value; this.style.setProperty('--height',$('#hidden-post-send-text-area').scrollHeight+'px');" style="--line:1;border-radius: 1.25rem;resize:none;height: min( var(--height, 2.5em), 8.5em);box-shadow:none;background: #8882;padding-right:4em;" placeholder="${ Lang('write your post...') }" text-area-channel-id="${ $_.channel.id }"></textarea>\n`;
_ += `  <textarea id="hidden-post-send-text-area" aria-hidden="true" aria-label="Mesaj önizleme" tabindex="-1" space style="position: absolute;left: .5em;width: calc(100% - 4em);visibility: hidden;border-radius: 1.25rem;resize: none;box-shadow: none;background: #8882;padding-right: 4em;height: 2.5em;" placeholder="${ Lang('write your post...') }" text-area-channel-id="${ $_.channel.id }"></textarea>\n`;
_ += `  <div class="emoji-wrap" style="position:absolute;right:6.2em;bottom:.5em;">\n`;
_ += `    <button type="button" class="emoji-btn" down aria-label="Emoji" onclick="App.Emoji.Toggle(this)" style="width:2.5em;height:2.5em;border-radius:1.25rem;background:transparent;border:0;cursor:pointer;font-size:1em;">😀</button>\n`;
_ += `    <div class="emoji-picker" hidden></div>\n`;
_ += `  </div>\n`;
_ += `  <img ui="textarea-inside-image-selector" over hover id="post-image-selector" image-selector="posts,1080,100" favicon down src="" alt="">\n`;
_ += `  <input id="post-send-image-input" aria-hidden="true" aria-label="Gönderi görseli" style="display:none" type="text" name="image" value="">\n`;
_ += `  <button id="post-send-button" button-channel-id="${ $_.channel.id }" down aria-label="Gönder" onclick="$Rendex['Posts'].send(${ $_.channel.id }, this.parent.prev,this.prev.children[1],this)"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-send-horizontal"/></svg></button>\n`;
_ += `</div>\n`;
} else {
_ += `<div muted style="text-align:center;border-top:1px solid #8884;padding: .5em;">\n`;
_ += `  ${ Lang('you have not permission for write this channel') }\n`;
_ += `</div>\n`;
}






































































_ += `<!-- EDIT AREA --->\n`;




;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Posts.Single 
$Rendex["Posts.Single"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Posts.Single"];
let _ = "";
_ += `    <div class="post" $del="${ $_1 }${ $_.id }" user-nick="${ $_.nick }" post-id="${ $_.id }" style="order:${ $_.id };position:relative;">\n`;
_ += `      <div class="post-more-btn" icon-button down aria-label="Diğer" onclick="App.PostMenu.Open(this, '${ $_1 }${ $_.id }'); event.stopPropagation();" style="position:absolute;right:.2em;top:.2em;opacity:.55;font-size:.85em;"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-ellipsis"/></svg></div>\n`;
_ += `      <div flex-x center gap posts-user-view style="margin-top:1em">\n`;
_ += `        <img src="${ $_.image }" icon style="font-size:1.5em;border-radius:100%;">\n`;
_ += `        <b style="opacity:.8;font-weight:bold;">${ $_.nick }</b>\n`;
_ += `        <div tp-badge="${ $_.badges }"></div>\n`;
_ += `        <b style="opacity:.5;font-size:.8em;" time-diff="${ $_.created_at }"> ${ TimeDiff($_.created_at) } </b>\n`;
_ += `        <!-- – -->\n`;
_ += `        <b style="opacity:.5;font-size:.8em;">${ ($_.editor_user_id!=0 && $_.editor_user_id!=null && Route.userByID($_.editor_user_id)!=null ) ? Lang("post edited by $0 user",Route.userByID($_.editor_user_id).nick) : '' }</b>\n`;
_ += `        <div space></div>\n`;
_ += `      </div>\n`;
if ($_['reply_to']) {
 let repliedPost = $Base.get($_1 + $_['reply_to']) || {}
_ += `        <div post-reply-line flex-x center gap onclick="App.PostReply.Scroll(${ $_['reply_to'] })">\n`;
_ += `          <div post-reply-stick></div>\n`;
_ += `          <div flex-y style="min-width:0;overflow:hidden;">\n`;
_ += `            <b style="font-size:.85em;">${ repliedPost.nick || ('#' + $_['reply_to']) }</b>\n`;
_ += `            <div single muted style="font-size:.8em;">${ $Rendex['Posts'].DecodeHTML(repliedPost.text || '') }</div>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
}
_ += `      <div post-text="${ $_.id }" \n`;
_ += `        on-call="${ $_1 }${ $_.id }.text -> this.innerHTML=MARKTOP(MARKTOP.unescapeHtml(value))"\n`;
_ += `        oncontextmenu="\n`;
_ += `          event.preventDefault()\n`;
_ += `          App.PostMenu.Open(event.currentTarget, '${ $_1 }${ $_.id }');\n`;
_ += `        ">${ mark($_.text) }</div>\n`;
_ += `      <div post-reactions $set="${ $_1 }${ $_.id }.reactions" $parameter="${ $_.id }" $rendex="Post.Reactions">\n`;
for (let [$emoji , $users] of Object.entries((($_['reactions']) || {}) )) {
_ += `          ${ $Rendex['Post.Reactions.Item']($emoji, $users, $_['id']) }\n`;
}
_ += `      </div>\n`;
_ += `    </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post_Edit_Button 
$Rendex["Post_Edit_Button"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post_Edit_Button"];
let _ = "";
_ += `  <div down over position-absolute aria-label="Daha fazla" onclick="\n`;
_ += `    App.PostMenu.Open(this, this.getAttribute('target-post'));\n`;
_ += `  " style="position:absolute;right:0;top:0;"></div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> ContextMenuPostEdit 
$Rendex["ContextMenuPostEdit"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuPostEdit"];
let _ = "";
_ += `  <div id="post-edit-book" padding>\n`;
_ += `    <div book flex-y style="padding:.4em 0;font-size:0.9em;overflow:hidden;min-width:200px;max-width:calc(100vw - 1em);">\n`;
_ += `      <div post-menu-reactions flex-x center gap>\n`;
for (let [$i , $emoji] of Object.entries(['❤️','✅','👍','🇹🇷'] )) {
_ += `          <div post-menu-reaction down onclick="App.PostReaction.ToggleFromContext('${ $emoji }');Components.Book.hide();">${ $emoji }</div>\n`;
}
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" menu-rendex="Post.Menu.Reactions" onclick="App.Menu.Toggle(this)">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-smile-plus"/></svg>\n`;
_ += `        ${ Lang('add reaction') }\n`;
_ += `        <space></space>\n`;
_ += `        <span menu-arrow>›</span>\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-submenu" hidden></div>\n`;
_ += `      <div class="context-menu-separator"></div>\n`;
_ += `      <div $visible="#post_can_edit" class="context-menu-item" onclick="Components.Modal({\n`;
_ += `        title:Lang('edit post'),\n`;
_ += `        text:$Rendex['Post_Edit']( $Base.get($Base.get('#post')) ),\n`;
_ += `      });Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-pencil"/></svg>\n`;
_ += `        ${ Lang('edit post') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="App.PostReply.Set($Base.get($Base.get('#post')));Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-reply"/></svg>\n`;
_ += `        ${ Lang('reply') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="Copier($Rendex['Posts'].DecodeHTML($Base.get($Base.get('#post')).text));Components.Book.hide();documenter.alert.success(Lang('copied'))">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg>\n`;
_ += `        ${ Lang('copy post') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="Components.Modal({\n`;
_ += `        title:Lang('info post'),\n`;
_ += `        text:$Rendex['Post_Info']( $Base.get($Base.get('#post')) ),\n`;
_ += `        button:false\n`;
_ += `      });Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-info"/></svg>\n`;
_ += `        ${ Lang('info post') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" menu-rendex="User.Menu.Apps" onclick="App.Menu.Toggle(this)">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-wrench"/></svg>\n`;
_ += `        ${ Lang('apps') }\n`;
_ += `        <space></space>\n`;
_ += `        <span menu-arrow>›</span>\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-submenu" hidden></div>\n`;
_ += `      <div class="context-menu-item" onclick="App.PostMenu.CopyLink()">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-share-2"/></svg>\n`;
_ += `        ${ Lang('copy message link') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="App.PostMenu.Share()">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-share-2"/></svg>\n`;
_ += `        ${ Lang('share link') }\n`;
_ += `      </div>\n`;
_ += `      <div $visible="#post_is_other" class="context-menu-item" style="color:#D22" onclick="App.PostMenu.Report();Components.Book.hide();">\n`;
_ += `        <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-flag"/></svg>\n`;
_ += `        ${ Lang('report message') }\n`;
_ += `      </div>\n`;
_ += `      <div $visible="#post_can_delete" class="context-menu-item" style="color:#D22" onclick="Components.Question.alert.action({\n`;
_ += `        title:Lang('delete post'),\n`;
_ += `        text:Lang('are you sure remove this post?'),\n`;
_ += `        button:Lang('delete'),\n`;
_ += `        api:'/!api/post/del',\n`;
_ += `        data:{post_id: $Base.get($Base.get('#post')).id }\n`;
_ += `      });Components.Book.hide();">\n`;
_ += `        <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-trash-2"/></svg>\n`;
_ += `        ${ Lang('delete post') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="Copier(String(App.PostMenu.Current().id));documenter.alert(Lang('copied'))">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg>\n`;
_ += `        ${ Lang('copy message id') }\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post.Menu.Reactions 
$Rendex["Post.Menu.Reactions"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post.Menu.Reactions"];
let _ = "";
_ += `  <div post-menu-emoji-grid>\n`;
for (let [$i , $emoji] of Object.entries(['❤️','✅','👍','🇹🇷','😂','😮','😢','🎉','🔥','👏','💯','🙏'] )) {
_ += `      <div down onclick="App.PostReaction.ToggleFromContext('${ $emoji }');Components.Book.hide();">${ $emoji }</div>\n`;
}
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post.Reactions 
$Rendex["Post.Reactions"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post.Reactions"];
let _ = "";
for (let [$emoji , $users] of Object.entries($_ )) {
_ += `    ${ $Rendex['Post.Reactions.Item']($emoji, $users, $_1) }\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post.Reactions.Item 
$Rendex["Post.Reactions.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post.Reactions.Item"];
let _ = "";
_ += `  <div post-reaction down\n`;
_ += `    reaction-active="${ $_1.includes($Base.get('user.id')) ? '1' : '0' }"\n`;
_ += `    onclick="event.stopPropagation();App.PostReaction.Toggle(${ $_2 }, '${ $_ }')"\n`;
_ += `  ><span>${ $_ }</span><span>${ $_1.length }</span></div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post_Edit 
$Rendex["Post_Edit"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post_Edit"];
let _ = "";
_ += `  <topluyo-form api="/!api/post/set" padding-1 flex-y style="display: block;width: 100%;height: 100%;padding-top:0">\n`;
_ += `    <input type="number" name="post_id" value="${ $_.id }" style="display:none">\n`;
_ += `    <textarea name="text" style="width:100%;height:calc(100% - 3em);resize:none">${ $_.text }</textarea>\n`;
_ += `    <div flex-x>\n`;
_ += `      <space></space>\n`;
_ += `      <button topluyo-form-confirm-button style="font-size: .9em;">${ Lang('edit') }</button>\n`;
_ += `    </div>\n`;
_ += `  </topluyo-form>\n`;
_ += `  <style>\n`;
_ += `    .topluyo-modal-footer{\n`;
_ += `      padding: 1em;\n`;
_ += `      padding-top: 0;\n`;
_ += `      display:none;\n`;
_ += `    }\n`;
_ += `  </style>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post_Info 
$Rendex["Post_Info"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post_Info"];
let _ = "";
_ += `  <div padding-1>\n`;
_ += `    <div flex-x center gap>\n`;
_ += `      <img src="${ $_.image }" icon style="font-size:4em;border-radius:100%;">\n`;
_ += `      <div flex-y>\n`;
_ += `        <div flex-x center gap>\n`;
_ += `          <b style="font-weight:bold;">${ $_.nick }</b>\n`;
_ += `          <div tp-badge="${ $_.badges }"></div>\n`;
_ += `          <b style="opacity:.5;font-size:.8em;">– ${ (new Date($_.created_at*1000)).toLocaleString() } </b>\n`;
_ += `          <b style="opacity:.5;font-size:.8em;">${ $_.editor_user_id!=0 && Route.userByID($_.editor_user_id)!=null ? Lang("post edited by $0 user",Route.userByID($_.editor_user_id).nick) : '' }</b>\n`;
_ += `        </div>\n`;
_ += `        <div flex-x center gap>\n`;
if ($Group.$member[$_.user_id]) {
for (let [$i, $role ] of Object.entries($Group.$member[$_.user_id].role_ids.split(',').filter(e=>e.trim()).map(e=>$Group.$role[e]))) {
if ($role) {
_ += `                <div style="border-radius: 100px;padding: .25em .5em;background: var(--color);color: var(--color-text);font-size: .8em;line-height: 1;font-weight: bold;" auto-color="${ $role['color'] }">\n`;
_ += `                  ${ $role['name'] }\n`;
_ += `                </div>\n`;
}
}
}
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div style="user-select: text;padding: 1em;background: #8881;border-radius: 1em;margin-top: 1em;cursor: text;">${ MARKTOP(MARKTOP.unescapeHtml($_.text)) }</div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post_Info 
$Rendex["Post_Info"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post_Info"];
let _ = "";
_ += `  <div padding-1>\n`;
_ += `    <div flex-x center gap>\n`;
_ += `      <img src="${ $_.image }" icon style="font-size:4em;border-radius:100%;">\n`;
_ += `      <div flex-y>\n`;
_ += `        <div flex-x center gap>\n`;
_ += `          <b style="font-weight:bold;">${ $_.nick }</b>\n`;
_ += `          <div tp-badge="${ $_.badges }"></div>\n`;
_ += `          <b style="opacity:.5;font-size:.8em;">– ${ (new Date($_.created_at*1000)).toLocaleString() } </b>\n`;
_ += `          <b style="opacity:.5;font-size:.8em;">${ $_.editor_user_id!=0 && Route.userByID($_.editor_user_id)!=null ? Lang("post edited by $0 user",Route.userByID($_.editor_user_id).nick) : '' }</b>\n`;
_ += `        </div>\n`;
_ += `        <div flex-x center gap>\n`;
if ($Group.$member[$_.user_id]) {
for (let [$i, $role ] of Object.entries($Group.$member[$_.user_id].role_ids.split(',').filter(e=>e.trim()).map(e=>$Group.$role[e]))) {
if ($role) {
_ += `                <div style="border-radius: 100px;padding: .25em .5em;background: var(--color);color: var(--color-text);font-size: .8em;line-height: 1;font-weight: bold;" auto-color="${ $role['color'] }">\n`;
_ += `                  ${ $role['name'] }\n`;
_ += `                </div>\n`;
}
}
}
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div style="user-select: text;padding: 1em;background: #8881;border-radius: 1em;margin-top: 1em;cursor: text;">${ MARKTOP(MARKTOP.unescapeHtml($_.text)) }</div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post_Edit_Button 
$Rendex["Post_Edit_Button"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post_Edit_Button"];
let _ = "";
_ += `  <div down over position-absolute aria-label="Daha fazla" onclick="\n`;
_ += `    App.PostMenu.Open(this, this.getAttribute('target-post'));\n`;
_ += `  " style="position:absolute;right:0;top:0;"></div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> ContextMenuPostEdit 
$Rendex["ContextMenuPostEdit"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuPostEdit"];
let _ = "";
_ += `  <div id="post-edit-book" padding>\n`;
_ += `    <div book flex-y style="padding:.4em 0;font-size:0.9em;overflow:hidden;min-width:200px;max-width:calc(100vw - 1em);">\n`;
_ += `      <div post-menu-reactions flex-x center gap>\n`;
for (let [$i , $emoji] of Object.entries(['❤️','✅','👍','🇹🇷'] )) {
_ += `          <div post-menu-reaction down onclick="App.PostReaction.ToggleFromContext('${ $emoji }');Components.Book.hide();">${ $emoji }</div>\n`;
}
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" menu-rendex="Post.Menu.Reactions" onclick="App.Menu.Toggle(this)">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-smile-plus"/></svg>\n`;
_ += `        ${ Lang('add reaction') }\n`;
_ += `        <space></space>\n`;
_ += `        <span menu-arrow>›</span>\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-submenu" hidden></div>\n`;
_ += `      <div class="context-menu-separator"></div>\n`;
_ += `      <div $visible="#post_can_edit" class="context-menu-item" onclick="Components.Modal({\n`;
_ += `        title:Lang('edit post'),\n`;
_ += `        text:$Rendex['Post_Edit']( $Base.get($Base.get('#post')) ),\n`;
_ += `      });Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-pencil"/></svg>\n`;
_ += `        ${ Lang('edit post') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="App.PostReply.Set($Base.get($Base.get('#post')));Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-reply"/></svg>\n`;
_ += `        ${ Lang('reply') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="Copier($Rendex['Posts'].DecodeHTML($Base.get($Base.get('#post')).text));Components.Book.hide();documenter.alert.success(Lang('copied'))">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg>\n`;
_ += `        ${ Lang('copy post') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="Components.Modal({\n`;
_ += `        title:Lang('info post'),\n`;
_ += `        text:$Rendex['Post_Info']( $Base.get($Base.get('#post')) ),\n`;
_ += `        button:false\n`;
_ += `      });Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-info"/></svg>\n`;
_ += `        ${ Lang('info post') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" menu-rendex="User.Menu.Apps" onclick="App.Menu.Toggle(this)">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-wrench"/></svg>\n`;
_ += `        ${ Lang('apps') }\n`;
_ += `        <space></space>\n`;
_ += `        <span menu-arrow>›</span>\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-submenu" hidden></div>\n`;
_ += `      <div class="context-menu-item" onclick="App.PostMenu.CopyLink()">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-share-2"/></svg>\n`;
_ += `        ${ Lang('copy message link') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="App.PostMenu.Share()">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-share-2"/></svg>\n`;
_ += `        ${ Lang('share link') }\n`;
_ += `      </div>\n`;
_ += `      <div $visible="#post_is_other" class="context-menu-item" style="color:#D22" onclick="App.PostMenu.Report();Components.Book.hide();">\n`;
_ += `        <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-flag"/></svg>\n`;
_ += `        ${ Lang('report message') }\n`;
_ += `      </div>\n`;
_ += `      <div $visible="#post_can_delete" class="context-menu-item" style="color:#D22" onclick="Components.Question.alert.action({\n`;
_ += `        title:Lang('delete post'),\n`;
_ += `        text:Lang('are you sure remove this post?'),\n`;
_ += `        button:Lang('delete'),\n`;
_ += `        api:'/!api/post/del',\n`;
_ += `        data:{post_id: $Base.get($Base.get('#post')).id }\n`;
_ += `      });Components.Book.hide();">\n`;
_ += `        <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-trash-2"/></svg>\n`;
_ += `        ${ Lang('delete post') }\n`;
_ += `      </div>\n`;
_ += `      <div class="context-menu-item" onclick="Copier(String(App.PostMenu.Current().id));documenter.alert(Lang('copied'))">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg>\n`;
_ += `        ${ Lang('copy message id') }\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post.Menu.Reactions 
$Rendex["Post.Menu.Reactions"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post.Menu.Reactions"];
let _ = "";
_ += `  <div post-menu-emoji-grid>\n`;
for (let [$i , $emoji] of Object.entries(['❤️','✅','👍','🇹🇷','😂','😮','😢','🎉','🔥','👏','💯','🙏'] )) {
_ += `      <div down onclick="App.PostReaction.ToggleFromContext('${ $emoji }');Components.Book.hide();">${ $emoji }</div>\n`;
}
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post.Reactions 
$Rendex["Post.Reactions"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post.Reactions"];
let _ = "";
for (let [$emoji , $users] of Object.entries($_ )) {
_ += `    ${ $Rendex['Post.Reactions.Item']($emoji, $users, $_1) }\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post.Reactions.Item 
$Rendex["Post.Reactions.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post.Reactions.Item"];
let _ = "";
_ += `  <div post-reaction down\n`;
_ += `    reaction-active="${ $_1.includes($Base.get('user.id')) ? '1' : '0' }"\n`;
_ += `    onclick="event.stopPropagation();App.PostReaction.Toggle(${ $_2 }, '${ $_ }')"\n`;
_ += `  ><span>${ $_ }</span><span>${ $_1.length }</span></div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post_Edit 
$Rendex["Post_Edit"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post_Edit"];
let _ = "";
_ += `  <topluyo-form api="/!api/post/set" padding-1 flex-y style="display: block;width: 100%;height: 100%;padding-top:0">\n`;
_ += `    <input type="number" name="post_id" value="${ $_.id }" style="display:none">\n`;
_ += `    <textarea name="text" style="width:100%;height:calc(100% - 3em);resize:none">${ $_.text }</textarea>\n`;
_ += `    <div flex-x>\n`;
_ += `      <space></space>\n`;
_ += `      <button topluyo-form-confirm-button style="font-size: .9em;">${ Lang('edit') }</button>\n`;
_ += `    </div>\n`;
_ += `  </topluyo-form>\n`;
_ += `  <style>\n`;
_ += `    .topluyo-modal-footer{\n`;
_ += `      padding: 1em;\n`;
_ += `      padding-top: 0;\n`;
_ += `      display:none;\n`;
_ += `    }\n`;
_ += `  </style>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Channel.Home/Posts.html -> Post_Info 
$Rendex["Post_Info"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post_Info"];
let _ = "";
_ += `  <div padding-1>\n`;
_ += `    <div flex-x center gap>\n`;
_ += `      <img src="${ $_.image }" icon style="font-size:4em;border-radius:100%;">\n`;
_ += `      <div flex-y>\n`;
_ += `        <div flex-x center gap>\n`;
_ += `          <b style="font-weight:bold;">${ $_.nick }</b>\n`;
_ += `          <div tp-badge="${ $_.badges }"></div>\n`;
_ += `          <b style="opacity:.5;font-size:.8em;">– ${ (new Date($_.created_at*1000)).toLocaleString() } </b>\n`;
_ += `          <b style="opacity:.5;font-size:.8em;">${ $_.editor_user_id!=0 && Route.userByID($_.editor_user_id)!=null ? Lang("post edited by $0 user",Route.userByID($_.editor_user_id).nick) : '' }</b>\n`;
_ += `        </div>\n`;
_ += `        <div flex-x center gap>\n`;
if ($Group.$member[$_.user_id]) {
for (let [$i, $role ] of Object.entries($Group.$member[$_.user_id].role_ids.split(',').filter(e=>e.trim()).map(e=>$Group.$role[e]))) {
if ($role) {
_ += `                <div style="border-radius: 100px;padding: .25em .5em;background: var(--color);color: var(--color-text);font-size: .8em;line-height: 1;font-weight: bold;" auto-color="${ $role['color'] }">\n`;
_ += `                  ${ $role['name'] }\n`;
_ += `                </div>\n`;
}
}
}
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div style="user-select: text;padding: 1em;background: #8881;border-radius: 1em;margin-top: 1em;cursor: text;">${ MARKTOP(MARKTOP.unescapeHtml($_.text)) }</div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/CommunityAdmin/CommunityAdmin.html
$Rendex["CommunityAdmin"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["CommunityAdmin"];
let _ = "";






;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/CommunityAdmin/CommunityAdmin.html -> CommunityAdmin.MemberRow 
$Rendex["CommunityAdmin.MemberRow"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["CommunityAdmin.MemberRow"];
let _ = "";
 let u = $_ || {}
_ += `  <div community-member flex-x center gap wrap data-user-id="${ u.user_id }" data-role="${ u.role }" data-block="${ u.block }">\n`;
_ += `    <img community-member-avatar src="${ Components.DefaultAvatar(u.user_id, u.image) }" onerror="this.src='/_logo.svg'" alt=""/>\n`;
_ += `    <div flex-y style="min-width:0">\n`;
_ += `      <b community-member-name>${ u.name }</b>\n`;
_ += `      <span muted>@${ u.nick } · #${ u.user_id }</span>\n`;
_ += `    </div>\n`;
_ += `    <div flex-x gap wrap>\n`;
_ += `      <span community-role-badge>${ u.role }</span>\n`;
if (u.role_ids) {
_ += `        <span muted community-custom-roles>özel: ${ u.role_ids }</span>\n`;
}
_ += `      <span muted community-restricted-note style="display:none">kısıtlı</span>\n`;
_ += `    </div>\n`;
_ += `    <space></space>\n`;
_ += `    <div community-member-actions flex-x gap wrap>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" community-act="assign-moderator" onclick="App.CommunityAdmin.Role(${ u.user_id },'moderator',true)">Moderatör yap</button>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" community-act="assign-admin" onclick="App.CommunityAdmin.Role(${ u.user_id },'admin',true)">Yönetici yap</button>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" community-act="revoke" onclick="App.CommunityAdmin.Role(${ u.user_id },'member',false)">Rolü kaldır</button>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" community-act="restrict" onclick="App.CommunityAdmin.RestrictToggle(this)">Kısıtla</button>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" community-act="transfer" onclick="App.CommunityAdmin.Transfer(${ u.user_id })">Sahipliği devret</button>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/CommunityAdmin/CommunityAdmin.html -> CommunityAdmin.AuditRow 
$Rendex["CommunityAdmin.AuditRow"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["CommunityAdmin.AuditRow"];
let _ = "";
 let a = $_ || {}
_ += `  <div community-audit-row flex-y gap>\n`;
_ += `    <div flex-x center gap wrap>\n`;
_ += `      <span community-audit-action>${ a.action }</span>\n`;
_ += `      <span muted>${ (a.old_role || '-') + ' → ' + (a.new_role || '-') }</span>\n`;
_ += `      <space></space>\n`;
_ += `      <span muted>${ TimeDiff(a.created_at) }</span>\n`;
_ += `    </div>\n`;
_ += `    <div flex-x center gap wrap muted style="font-size:.85em">\n`;
_ += `      <span>İşlem: #${ a.actor_user_id } → Hedef: #${ a.target_user_id }</span>\n`;
if (a.reason) {
_ += `        <span community-audit-reason>${ a.reason }</span>\n`;
}
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/CommunityAdmin/CommunityAdmin.html -> CommunityAdmin.ChannelRow 
$Rendex["CommunityAdmin.ChannelRow"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["CommunityAdmin.ChannelRow"];
let _ = "";
 let c = $_ || {}
 let reads = String(c.read_role_ids || '').split(',').map(function(x){ return parseInt(x, 10) })
 let visibility = reads.includes(-1) ? 'Herkese açık' : (reads.includes(0) ? 'Topluluk' : 'Özel')
_ += `  <div community-channel-row flex-x center gap wrap>\n`;
_ += `    <div flex-y style="min-width:0">\n`;
_ += `      <b>${ c.title || c.nick }</b>\n`;
_ += `      <span muted>#${ c.nick }</span>\n`;
_ += `    </div>\n`;
_ += `    <space></space>\n`;
_ += `    <span community-visibility>${ visibility }</span>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/CommunityAdmin/CommunityAdmin.html -> CommunityAdmin.AbuseRow 
$Rendex["CommunityAdmin.AbuseRow"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["CommunityAdmin.AbuseRow"];
let _ = "";
 let a = $_ || {}
_ += `  <div community-abuse-row flex-y gap>\n`;
_ += `    <div flex-x center gap wrap>\n`;
_ += `      <span muted>Şikâyet #${ a.id }</span>\n`;
_ += `      <span muted>${ TimeDiff(a.created_at) }</span>\n`;
_ += `      <space></space>\n`;
_ += `      <label flex-x center gap>\n`;
_ += `        <span style="font-size:.85em">Durum</span>\n`;
_ += `        <select community-abuse-status aria-label="Şikâyet durumu" onchange="App.CommunityAdmin.SetAbuse(this,${ a.id })">\n`;
_ += `          <option value="open" ${ a.status == 'open' ? 'selected' : '' }>Açık</option>\n`;
_ += `          <option value="reviewing" ${ a.status == 'reviewing' ? 'selected' : '' }>İnceleniyor</option>\n`;
_ += `          <option value="resolved" ${ a.status == 'resolved' ? 'selected' : '' }>Çözüldü</option>\n`;
_ += `          <option value="rejected" ${ a.status == 'rejected' ? 'selected' : '' }>Reddedildi</option>\n`;
_ += `        </select>\n`;
_ += `      </label>\n`;
_ += `    </div>\n`;
_ += `    <div community-abuse-text>${ a.reporter_user_text }</div>\n`;
_ += `    <div muted style="font-size:.85em">Bildiren: #${ a.reporter_user_id } · Gönderi: #${ a.source_id }</div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Explore/Explore.Index.html
$Rendex["Explore.Index"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Explore.Index"];
let _ = "";


_ += `<div id="landing-page" style="display:none" $on="#logined" $call="Components.Landing.Update()">\n`;

_ += `  <style>\n`;
_ += `    #landing-page{\n`;
_ += `      --lp-bg:#131210;\n`;
_ += `      --lp-text:#f7f2e8;\n`;
_ += `      --lp-muted:#b9b2a4;\n`;
_ += `      --lp-amber:#F3B335;\n`;
_ += `      --lp-rose:#f0708d;\n`;
_ += `      --lp-card:#1d1a15;\n`;
_ += `      color:var(--lp-text);\n`;
_ += `      padding:1.5em 1em 3em;\n`;
_ += `      line-height:1.5;\n`;
_ += `    }\n`;
_ += `    #landing-page .lp-shell{ max-width:1100px; margin:0 auto; }\n`;
_ += `    #landing-page .lp-nav{display:flex;align-items:center;justify-content:space-between;gap:1em;padding:1.1em 0 1.6em;flex-wrap:wrap;}\n`;
_ += `    #landing-page .lp-nav-brand{display:inline-flex;align-items:center;gap:.7em;color:var(--lp-text);text-decoration:none;font-family:"Space Grotesk",sans-serif;font-weight:700;font-size:1.1em;}\n`;
_ += `    #landing-page .lp-nav-brand img{width:2.2em;height:2.2em;}\n`;
_ += `    #landing-page .lp-nav-actions{display:flex;align-items:center;gap:.7em;flex-wrap:wrap;}\n`;
_ += `    @media (max-width:600px){#landing-page .lp-nav{flex-direction:column;align-items:flex-start;}#landing-page .lp-nav-actions{width:100%;}#landing-page .lp-nav-actions .lp-btn{flex:1;}}\n`;
_ += `    #landing-page h1,#landing-page h2{\n`;
_ += `      font-family:"Space Grotesk",sans-serif;\n`;
_ += `      text-transform:uppercase;\n`;
_ += `      line-height:1.05;\n`;
_ += `      margin:0 0 .5em;\n`;
_ += `    }\n`;
_ += `    #landing-page h1{ font-size:clamp(2em,5vw,4.2em); }\n`;
_ += `    #landing-page h2{ font-size:clamp(1.4em,2.6vw,2.2em); }\n`;
_ += `    #landing-page p{ color:var(--lp-muted); margin:0 0 1.2em; font-size:1em; }\n`;

_ += `    /* hero */\n`;
_ += `    #landing-page .lp-hero{\n`;
_ += `      display:flex; align-items:center; gap:2em; flex-wrap:wrap;\n`;
_ += `      padding:2em 0 3em;\n`;
_ += `    }\n`;
_ += `    #landing-page .lp-hero-text{ flex:1 1 320px; min-width:0; }\n`;
_ += `    #landing-page .lp-hero-art{ flex:1 1 380px; min-width:0; }\n`;
_ += `    #landing-page .lp-hero h1 b{ color:var(--lp-amber); font-weight:700; }\n`;

_ += `    #landing-page .lp-buttons{ display:flex; gap:.7em; flex-wrap:wrap; }\n`;
_ += `    #landing-page .lp-btn{ border:0; border-radius:.6em; padding:.9em 1.4em; font-size:1em; font-weight:700; cursor:pointer; font-family:inherit; }\n`;
_ += `    #landing-page .lp-btn-primary{ background:var(--lp-amber); color:#241a04; }\n`;
_ += `    #landing-page .lp-btn-primary:hover{ filter:brightness(1.08); }\n`;
_ += `    #landing-page .lp-btn-ghost{ background:#ffffff14; color:var(--lp-text); }\n`;
_ += `    #landing-page .lp-btn-ghost:hover{ background:#ffffff22; }\n`;

_ += `    /* pencere mockları */\n`;
_ += `    #landing-page .lp-window{\n`;
_ += `      border-radius:1em; overflow:hidden; box-shadow:0 18px 60px #0008;\n`;
_ += `      background:var(--lp-card); border:1px solid #ffffff12;\n`;
_ += `    }\n`;
_ += `    #landing-page .lp-window-bar{\n`;
_ += `      display:flex; align-items:center; gap:.45em; padding:.7em .9em;\n`;
_ += `      background:#ffffff08; border-bottom:1px solid #ffffff10;\n`;
_ += `    }\n`;
_ += `    #landing-page .lp-dot{ width:.7em; height:.7em; border-radius:50%; background:#ffffff2a; }\n`;
_ += `    #landing-page .lp-dot.amber{ background:var(--lp-amber); }\n`;
_ += `    #landing-page .lp-dot.rose{ background:var(--lp-rose); }\n`;

_ += `    #landing-page .lp-chat{ padding:1em; display:flex; flex-direction:column; gap:.9em; }\n`;
_ += `    #landing-page .lp-msg{ display:flex; gap:.6em; align-items:flex-start; }\n`;
_ += `    #landing-page .lp-avatar{\n`;
_ += `      width:2em; height:2em; border-radius:50%; flex:none;\n`;
_ += `      background:linear-gradient(135deg,var(--lp-amber),var(--lp-rose));\n`;
_ += `    }\n`;
_ += `    #landing-page .lp-avatar.g2{ background:linear-gradient(135deg,#7dc4a5,#4d8fd1); }\n`;
_ += `    #landing-page .lp-avatar.g3{ background:linear-gradient(135deg,#b48ce0,#e0708d); }\n`;
_ += `    #landing-page .lp-msg-body{ min-width:0; }\n`;
_ += `    #landing-page .lp-msg-name{ font-weight:700; font-size:.8em; }\n`;
_ += `    #landing-page .lp-msg-name span{ color:var(--lp-muted); font-weight:400; font-size:.85em; margin-left:.4em; }\n`;
_ += `    #landing-page .lp-bubble{ background:#ffffff0f; border-radius:.3em .8em .8em .8em; padding:.5em .8em; font-size:.85em; margin-top:.2em; }\n`;
_ += `    #landing-page .lp-reactions{ display:flex; gap:.35em; margin-top:.35em; }\n`;
_ += `    #landing-page .lp-reaction{ background:#ffffff10; border:1px solid #ffffff18; border-radius:1em; padding:.1em .55em; font-size:.75em; }\n`;
_ += `    #landing-page .lp-reaction.mine{ border-color:var(--lp-amber); background:#F3B33522; }\n`;
_ += `    #landing-page .lp-reply-line{ border-left:3px solid var(--lp-amber); padding-left:.5em; margin-bottom:.2em; font-size:.75em; color:var(--lp-muted); }\n`;
_ += `    #landing-page .lp-composer{\n`;
_ += `      margin:0 1em 1em; background:#ffffff0c; border:1px solid #ffffff14; border-radius:.7em;\n`;
_ += `      padding:.6em .8em; font-size:.8em; color:var(--lp-muted); display:flex; justify-content:space-between; align-items:center;\n`;
_ += `    }\n`;
_ += `    #landing-page .lp-send{ background:var(--lp-amber); color:#241a04; border-radius:.5em; padding:.2em .7em; font-weight:700; }\n`;

_ += `    /* özellik kartları */\n`;
_ += `    #landing-page .lp-feature{\n`;
_ += `      border-radius:1.4em; margin:1.5em 0; padding:clamp(1.2em,4vw,3em);\n`;
_ += `      display:flex; gap:2em; align-items:center; flex-wrap:wrap;\n`;
_ += `      background:linear-gradient(120deg,#221d15,#2a1f1a);\n`;
_ += `      border:1px solid #ffffff0d;\n`;
_ += `    }\n`;
_ += `    #landing-page .lp-feature.alt{ background:linear-gradient(120deg,#1f1a22,#241a1d); }\n`;
_ += `    #landing-page .lp-feature.amber{ background:linear-gradient(120deg,#2a2114,#33270f); }\n`;
_ += `    #landing-page .lp-feature-text{ flex:1 1 300px; min-width:0; }\n`;
_ += `    #landing-page .lp-feature-text h2{ margin:0 0 .45em; line-height:1.15; }\n`;
_ += `    #landing-page .lp-feature-text p{ font-size:1.02em; }\n`;
_ += `    #landing-page .lp-feature-art{ flex:1 1 320px; min-width:0; }\n`;
_ += `    #landing-page .lp-feature.rev{ flex-direction:row-reverse; }\n`;
_ += `    @media (max-width:900px){\n`;
_ += `      #landing-page .lp-feature.rev{ flex-direction:row; }\n`;
_ += `      #landing-page .lp-hero{ padding-top:.5em; }\n`;
_ += `    }\n`;

_ += `    /* sesli oda mocku */\n`;
_ += `    #landing-page .lp-voice{ padding:1em; }\n`;
_ += `    #landing-page .lp-voice-channel{ font-weight:700; font-size:.9em; margin-bottom:.7em; display:flex; align-items:center; gap:.5em; }\n`;
_ += `    #landing-page .lp-voice-user{ display:flex; align-items:center; gap:.6em; padding:.35em 0; font-size:.85em; }\n`;
_ += `    #landing-page .lp-status{ width:.6em; height:.6em; border-radius:50%; background:#4fd18b; flex:none; }\n`;
_ += `    #landing-page .lp-status.off{ background:#ffffff2a; }\n`;
_ += `    #landing-page .lp-voice-user span{ color:var(--lp-muted); }\n`;

_ += `    /* erişilebilirlik mocku */\n`;
_ += `    #landing-page .lp-a11y{ padding:1em; display:flex; flex-direction:column; gap:.6em; }\n`;
_ += `    #landing-page .lp-a11y-row{\n`;
_ += `      display:flex; justify-content:space-between; align-items:center; gap:1em;\n`;
_ += `      background:#ffffff0a; border-radius:.6em; padding:.6em .8em; font-size:.85em;\n`;
_ += `    }\n`;
_ += `    #landing-page .lp-a11y-row.focus{ outline:2px solid var(--lp-amber); outline-offset:2px; }\n`;
_ += `    #landing-page .lp-toggle{ width:2.4em; height:1.3em; border-radius:1em; background:var(--lp-amber); position:relative; flex:none; }\n`;
_ += `    #landing-page .lp-toggle:after{ content:""; position:absolute; right:.15em; top:.15em; width:1em; height:1em; border-radius:50%; background:#241a04; }\n`;
_ += `    #landing-page .lp-toggle.off{ background:#ffffff22; }\n`;
_ += `    #landing-page .lp-toggle.off:after{ right:auto; left:.15em; background:#ffffff66; }\n`;
_ += `    #landing-page .lp-key{ border:1px solid #ffffff2a; border-bottom-width:3px; border-radius:.35em; padding:.05em .45em; font-size:.8em; }\n`;

_ += `    /* grup keşif mocku */\n`;
_ += `    #landing-page .lp-groups{ padding:1em; display:flex; flex-direction:column; gap:.6em; }\n`;
_ += `    #landing-page .lp-group-card{ display:flex; gap:.7em; align-items:center; background:#ffffff0a; border-radius:.7em; padding:.6em .8em; }\n`;
_ += `    #landing-page .lp-group-icon{ width:2.4em; height:2.4em; border-radius:.6em; flex:none; background:linear-gradient(135deg,var(--lp-amber),#c98a1e); }\n`;
_ += `    #landing-page .lp-group-icon.b{ background:linear-gradient(135deg,var(--lp-rose),#b84d68); }\n`;
_ += `    #landing-page .lp-group-icon.c{ background:linear-gradient(135deg,#7dc4a5,#3f7d63); }\n`;
_ += `    #landing-page .lp-group-info b{ font-size:.85em; display:block; }\n`;
_ += `    #landing-page .lp-group-info span{ font-size:.75em; color:var(--lp-muted); }\n`;
_ += `    #landing-page .lp-online-pill{ margin-left:auto; font-size:.7em; color:#4fd18b; }\n`;

_ += `    /* platform satırı */\n`;
_ += `    #landing-page .lp-platforms{ display:flex; gap:.6em; flex-wrap:wrap; margin-top:.5em; }\n`;
_ += `    #landing-page .lp-platform{ background:#ffffff10; border:1px solid #ffffff14; border-radius:.6em; padding:.4em .8em; font-size:.8em; }\n`;

_ += `    /* alt CTA */\n`;
_ += `    #landing-page .lp-cta{\n`;
_ += `      text-align:center; padding:4em 0 3em; display:flex; flex-direction:column; align-items:center; gap:.5em;\n`;
_ += `    }\n`;
_ += `    #landing-page .lp-cta h2{ font-size:clamp(1.6em,3.4vw,2.6em); margin-bottom:.3em; }\n`;
_ += `    #landing-page .lp-cta .lp-btn{ margin-top:.5em; }\n`;

_ += `    /* alt bilgi */\n`;
_ += `    #landing-page .lp-footer{\n`;
_ += `      border-top:1px solid #ffffff12; margin-top:2em; padding-top:2em;\n`;
_ += `      display:flex; flex-wrap:wrap; gap:2em; justify-content:space-between; font-size:.85em;\n`;
_ += `    }\n`;
_ += `    #landing-page .lp-footer-col b{ display:block; color:var(--lp-amber); margin-bottom:.5em; font-size:.8em; text-transform:uppercase; letter-spacing:.06em; }\n`;
_ += `    #landing-page .lp-footer-col a{ display:block; color:var(--lp-muted); text-decoration:none; padding:.15em 0; }\n`;
_ += `    #landing-page .lp-footer-col a:hover{ color:var(--lp-text); }\n`;
_ += `    #landing-page .lp-footer-brand{ display:flex; align-items:center; gap:.6em; font-family:"Space Grotesk",sans-serif; font-weight:700; }\n`;
_ += `    #landing-page .lp-footer-brand img{ width:2em; height:2em; }\n`;

_ += `    /* Stitch tasarim sistemi: ozellik kartlari, CTA ve footer */\n`;
_ += `    #landing-page .em-features{\n`;
_ += `      display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));\n`;
_ += `      gap:var(--gutter-lg, 12px); padding:0 0 3em;\n`;
_ += `    }\n`;
_ += `    #landing-page .em-card{\n`;
_ += `      display:flex; flex-direction:column; gap:var(--gutter-md, 12px);\n`;
_ += `      padding:var(--gutter-xl, 24px);\n`;
_ += `      background:var(--surface-1, #1A1815);\n`;
_ += `      border:1px solid var(--border, #2C2924);\n`;
_ += `      border-radius:var(--radius-md, 12px);\n`;
_ += `    }\n`;
_ += `    #landing-page .em-card__head{ display:flex; align-items:center; justify-content:space-between; gap:12px; }\n`;
_ += `    #landing-page .em-card__title{ font-family:"Space Grotesk",sans-serif; font-size:var(--text-title-lg, 20px); margin:0; text-transform:none; letter-spacing:0; line-height:1.3; }\n`;
_ += `    #landing-page .em-card__sub{ font-size:var(--text-label-md, 12px); font-weight:600; color:var(--text-muted); margin:.2em 0 0; }\n`;
_ += `    #landing-page .em-card__text{ font-size:var(--text-body-md, 14px); color:var(--text-muted); margin:0; line-height:1.5; }\n`;
_ += `    #landing-page .em-cta{ text-align:center; padding:3em 0; display:flex; flex-direction:column; align-items:center; gap:1em; }\n`;
_ += `    #landing-page .em-cta h2{ margin:0; text-transform:none; }\n`;
_ += `    #landing-page .em-footer{\n`;
_ += `      border-top:1px solid var(--border); margin-top:1em; padding:1.4em 0 1em;\n`;
_ += `      display:flex; flex-wrap:wrap; gap:1em; align-items:center; justify-content:space-between;\n`;
_ += `      font-size:.85em;\n`;
_ += `    }\n`;
_ += `    #landing-page .em-footer__brand{ display:flex; gap:.6em; align-items:center; }\n`;
_ += `    #landing-page .em-footer__brand b{ font-family:"Space Grotesk",sans-serif; display:block; }\n`;
_ += `    #landing-page .em-footer__brand span{ color:var(--text-muted); font-size:.85em; }\n`;
_ += `    #landing-page .em-footer__links{ display:flex; gap:1.2em; flex-wrap:wrap; }\n`;
_ += `    #landing-page .em-footer__links a{ color:var(--text-muted); text-decoration:none; }\n`;
_ += `    #landing-page .em-footer__links a:hover{ color:var(--text); }\n`;
_ += `    /* Kabuk kurallarindan etkilenen semantik header/footer'lari sifirla */\n`;
_ += `    #landing-page header,\n`;
_ += `    #landing-page footer{\n`;
_ += `      position: static !important;\n`;
_ += `      height: auto !important;\n`;
_ += `      left: auto;\n`;
_ += `      right: auto;\n`;
_ += `      bottom: auto;\n`;
_ += `      top: auto;\n`;
_ += `      z-index: auto !important;\n`;
_ += `    }\n`;

_ += `    /* Stitch tasarim sistemi: kesfet paneli ve sunucu kartlari */\n`;
_ += `    .em-panel{\n`;
_ += `      padding:var(--gutter-lg, 16px);\n`;
_ += `      border-radius:var(--radius-md, 12px);\n`;
_ += `      background:var(--surface-1, #1A1815);\n`;
_ += `      border:1px solid var(--border, #2C2924);\n`;
_ += `      display:flex; flex-direction:column; gap:var(--gutter-md, 12px);\n`;
_ += `      margin:0 0 1.5em;\n`;
_ += `    }\n`;
_ += `    .em-panel__title{ margin:0; font-family:"Space Grotesk",sans-serif; font-size:var(--text-headline-md, 24px); line-height:1.25; text-transform:none; letter-spacing:0; }\n`;
_ += `    .em-panel__sub{ margin:.2em 0 0; font-size:var(--text-body-md, 14px); color:var(--text-muted); }\n`;
_ += `    .em-field{ flex:1; min-width:220px; display:flex; flex-direction:column; gap:var(--gutter-xs, 4px); }\n`;
_ += `    .em-field > span{ font-size:var(--text-label-md, 12px); font-weight:600; }\n`;
_ += `    .em-field input{\n`;
_ += `      width:100%; min-height:40px; padding:8px 12px; margin:0;\n`;
_ += `      border-radius:var(--radius-sm, 8px);\n`;
_ += `      background:var(--surface-2, #211E1A);\n`;
_ += `      border:1px solid var(--border-strong, #413D36);\n`;
_ += `      color:var(--text); font-family:inherit; font-size:var(--text-body-md, 14px);\n`;
_ += `    }\n`;
_ += `    .em-field input:focus{ border-color:var(--primary); outline:1px solid var(--primary); }\n`;
_ += `    .em-popular__head{ display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:var(--gutter-md, 12px); }\n`;
_ += `    .em-popular__title{ margin:0; font-family:"Space Grotesk",sans-serif; font-size:var(--text-title-lg, 20px); text-transform:none; letter-spacing:0; }\n`;
_ += `    .em-server-grid{ display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:var(--gutter-lg, 12px); }\n`;
_ += `    .em-server-card{\n`;
_ += `      display:flex; flex-direction:column; justify-content:space-between; gap:var(--gutter-md, 12px);\n`;
_ += `      padding:var(--gutter-lg, 16px);\n`;
_ += `      border-radius:var(--radius-md, 12px);\n`;
_ += `      background:var(--surface-1, #1A1815);\n`;
_ += `      border:1px solid var(--border, #2C2924);\n`;
_ += `      color:inherit; text-decoration:none;\n`;
_ += `    }\n`;
_ += `    .em-server-card:hover{ border-color:var(--border-strong, #413D36); }\n`;
_ += `    .em-server-card__head{ display:flex; align-items:flex-start; gap:var(--gutter-md, 12px); }\n`;
_ += `    .em-server-card__icon{\n`;
_ += `      width:48px; height:48px; flex:none; border-radius:var(--radius-sm, 8px);\n`;
_ += `      background:var(--surface-3, #2A2621); overflow:hidden;\n`;
_ += `      display:flex; align-items:center; justify-content:center;\n`;
_ += `    }\n`;
_ += `    .em-server-card__icon img{ width:100%; height:100%; object-fit:cover; }\n`;
_ += `    .em-server-card__name{ margin:0; font-size:var(--text-title-md, 16px); font-weight:700; font-family:"Nunito",sans-serif; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }\n`;
_ += `    .em-server-card__meta{ margin:.15em 0 0; font-size:var(--text-label-md, 12px); color:var(--text-muted); font-variant-numeric:tabular-nums; }\n`;
_ += `    .em-server-card__desc{ margin:0; font-size:var(--text-body-md, 14px); color:var(--text-muted); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }\n`;
_ += `    .em-server-card__foot{ display:flex; align-items:center; justify-content:space-between; gap:8px; padding-top:8px; border-top:1px solid var(--border); }\n`;
_ += `    .em-server-card__tag{ font-size:var(--text-label-md, 12px); color:var(--text-muted); }\n`;
_ += `    .em-server-card__tag.canli{ color:var(--success, #4CAF7D); }\n`;
_ += `    .em-btn--sm{ min-height:36px; padding:0 12px; font-size:var(--text-label-lg, 14px); }\n`;
_ += `</style>\n`;

_ += `  <div class="lp-shell" id="landing-marketing">\n`;

_ += `    <nav class="lp-nav" aria-label="Engelsiz Meydan">\n`;
_ += `      <a class="lp-nav-brand" href="/" aria-label="Engelsiz Meydan ana sayfa">\n`;
_ += `        <img src="/_logo.svg" alt="" width="36" height="36">\n`;
_ += `        <span>Engelsiz Meydan</span>\n`;
_ += `      </a>\n`;
_ += `      <div class="lp-nav-actions">\n`;
_ += `        <button type="button" class="em-btn em-btn--ghost lp-btn" onclick="Components.Landing.ShowAuth('login')">Giriş Yap</button>\n`;
_ += `        <button type="button" class="em-btn em-btn--primary lp-btn" onclick="location.href='/app'">Engelsiz Meydan'a Gir</button>\n`;
_ += `      </div>\n`;
_ += `    </nav>\n`;

_ += `    <!-- HERO -->\n`;
_ += `    ${ $Rendex['Hero']() }\n`;

_ += `    <!-- ÖZELLİKLER (Discord-benzeri dönüşümlü düzen, Engelsiz Meydan'a uyarlanmış) -->\n`;
_ += `    <section class="lp-feature" id="ozellikler">\n`;
_ += `      <div class="lp-feature-text">\n`;
_ += `        <h2>Grup sohbetlerin daha düzenli, daha sıcak</h2>\n`;
_ += `        <p>Metin kanallarında arkadaşlarınla sohbet et, yanıt ver, tepki bırak. Engelsiz Meydan; kalabalıkta bile neyin kime yazıldığını kolay takip edebileceğin sakin bir düzen sunar.</p>\n`;
_ += `      </div>\n`;
_ += `      <div class="lp-feature-art">\n`;
_ += `        <div class="lp-window" aria-label="Sohbet önizlemesi">\n`;
_ += `          <div class="lp-window-bar">\n`;
_ += `            <span class="lp-dot amber"></span><span class="lp-dot rose"></span><span class="lp-dot"></span>\n`;
_ += `            <span style="margin-left:.4em;"># genel-sohbet</span>\n`;
_ += `          </div>\n`;
_ += `          <div class="lp-chat">\n`;
_ += `            <div class="lp-msg">\n`;
_ += `              <div class="lp-avatar"></div>\n`;
_ += `              <div class="lp-msg-body">\n`;
_ += `                <div class="lp-msg-name">Elif <span>bugün 14:12</span></div>\n`;
_ += `                <div class="lp-bubble">Akşam sesli odaya geliyor musunuz? 🎧</div>\n`;
_ += `                <div class="lp-reactions"><span class="lp-reaction mine">👍 3</span><span class="lp-reaction">🎉 1</span></div>\n`;
_ += `              </div>\n`;
_ += `            </div>\n`;
_ += `            <div class="lp-msg">\n`;
_ += `              <div class="lp-avatar g2"></div>\n`;
_ += `              <div class="lp-msg-body">\n`;
_ += `                <div class="lp-msg-name">Mert <span>bugün 14:13</span></div>\n`;
_ += `                <div class="lp-reply-line">Elif: Akşam sesli odaya geliyor musunuz?</div>\n`;
_ += `                <div class="lp-bubble">Geliyorum, 21:00'da oradayım.</div>\n`;
_ += `              </div>\n`;
_ += `            </div>\n`;
_ += `            <div class="lp-msg">\n`;
_ += `              <div class="lp-avatar g3"></div>\n`;
_ += `              <div class="lp-msg-body">\n`;
_ += `                <div class="lp-msg-name">Zeynep <span>bugün 14:14</span></div>\n`;
_ += `                <div class="lp-bubble">Ben de varım 🙌</div>\n`;
_ += `              </div>\n`;
_ += `            </div>\n`;
_ += `          </div>\n`;
_ += `          <div class="lp-composer"><span>#genel-sohbet kanalına mesaj gönder</span><span class="lp-send">➤</span></div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </section>\n`;

_ += `    <section class="lp-feature alt rev">\n`;
_ += `      <div class="lp-feature-text">\n`;
_ += `        <h2>Sesli odalarda aynı odadaymış gibi</h2>\n`;
_ += `        <p>Tek tıkla sesli odaya katıl, arkadaşlarınla düşük gecikmeyle konuş. Aramak yok, beklemek yok; uygun olduğunda gir, sohbet et, çıktığında yoluna devam et.</p>\n`;
_ += `        <div class="lp-platforms" aria-label="Desteklenen platformlar">\n`;
_ += `          <span class="lp-platform">Tarayıcı</span>\n`;
_ += `          <span class="lp-platform">Masaüstü</span>\n`;
_ += `          <span class="lp-platform">Mobil</span>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `      <div class="lp-feature-art">\n`;
_ += `        <div class="lp-window" aria-label="Sesli oda önizlemesi">\n`;
_ += `          <div class="lp-window-bar">\n`;
_ += `            <span class="lp-dot amber"></span><span class="lp-dot rose"></span><span class="lp-dot"></span>\n`;
_ += `            <span style="margin-left:.4em;">🔊 Sohbet Odası</span>\n`;
_ += `          </div>\n`;
_ += `          <div class="lp-voice">\n`;
_ += `            <div class="lp-voice-channel"><svg class="em-icon em-icon--amber em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-volume-2"/></svg> Genel Sesli Oda <span muted style="font-weight:400;font-size:.85em;">· 3 kişi</span></div>\n`;
_ += `            <div class="lp-voice-user"><div class="lp-avatar" style="width:1.8em;height:1.8em;font-size:.7em;"></div><b>Elif</b><span>konuşuyor</span><span class="lp-status" style="margin-left:auto;"></span></div>\n`;
_ += `            <div class="lp-voice-user"><div class="lp-avatar g2" style="width:1.8em;height:1.8em;font-size:.7em;"></div><b>Mert</b><span>dinliyor</span><span class="lp-status off" style="margin-left:auto;"></span></div>\n`;
_ += `            <div class="lp-voice-user"><div class="lp-avatar g3" style="width:1.8em;height:1.8em;font-size:.7em;"></div><b>Zeynep</b><span>dinliyor</span><span class="lp-status off" style="margin-left:auto;"></span></div>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </section>\n`;

_ += `    <section class="lp-feature amber" id="erisilebilirlik">\n`;
_ += `      <div class="lp-feature-text">\n`;
_ += `        <h2>Erişilebilirlik sonradan değil, en baştan</h2>\n`;
_ += `        <p>Engelsiz Meydan; klavye ile tam gezinme, ekran okuyucu uyumu, yüksek kontrast ve hareket azaltma desteğiyle herkes için düşünülerek tasarlandı.</p>\n`;
_ += `      </div>\n`;
_ += `      <div class="lp-feature-art">\n`;
_ += `        <div class="lp-window" aria-label="Erişilebilirlik önizlemesi">\n`;
_ += `          <div class="lp-window-bar">\n`;
_ += `            <span class="lp-dot amber"></span><span class="lp-dot rose"></span><span class="lp-dot"></span>\n`;
_ += `            <span style="margin-left:.4em;">Erişilebilirlik</span>\n`;
_ += `          </div>\n`;
_ += `          <div class="lp-a11y">\n`;
_ += `            <div class="lp-a11y-row focus"><span>Klavye ile gezinme</span><span class="lp-toggle"></span></div>\n`;
_ += `            <div class="lp-a11y-row"><span>Yüksek kontrast</span><span class="lp-toggle"></span></div>\n`;
_ += `            <div class="lp-a11y-row"><span>Hareketi azalt</span><span class="lp-toggle off"></span></div>\n`;
_ += `            <div class="lp-a11y-row"><span>Kısayollar</span><span><span class="lp-key">Tab</span> <span class="lp-key">Esc</span></span></div>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </section>\n`;

_ += `    <section class="lp-feature rev" id="topluluklar">\n`;
_ += `      <div class="lp-feature-text">\n`;
_ += `        <h2>Topluluğunu bul, hemen katıl</h2>\n`;
_ += `        <p>Oyun, teknoloji, sanat ya da gündelik sohbet… İlgi alanına göre bir sunucu bul ya da kendininkini kur. Engelsiz Meydan'da herkes için bir yer var.</p>\n`;
_ += `      </div>\n`;
_ += `      <div class="lp-feature-art">\n`;
_ += `        <div class="lp-window" aria-label="Topluluk önizlemesi">\n`;
_ += `          <div class="lp-window-bar">\n`;
_ += `            <span class="lp-dot amber"></span><span class="lp-dot rose"></span><span class="lp-dot"></span>\n`;
_ += `            <span style="margin-left:.4em;">Sunucuları Keşfet</span>\n`;
_ += `          </div>\n`;
_ += `          <div class="lp-groups">\n`;
_ += `            <div class="lp-group-card"><div class="lp-group-icon"></div><div class="lp-group-info"><b>EngelsizMeydan</b><span>Topluluk buluşma noktası</span></div><span class="lp-online-pill">● çevrimiçi</span></div>\n`;
_ += `            <div class="lp-group-card"><div class="lp-group-icon b"></div><div class="lp-group-info"><b>Oyun Odası</b><span>Birlikte oynayalım</span></div><span class="lp-online-pill">● çevrimiçi</span></div>\n`;
_ += `            <div class="lp-group-card"><div class="lp-group-icon c"></div><div class="lp-group-info"><b>Teknoloji Sohbet</b><span>Yeni gelişmeleri konuşalım</span></div><span class="lp-online-pill">● çevrimiçi</span></div>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </section>\n`;

_ += `    <!-- ALT CTA -->\n`;
_ += `    <section class="lp-cta">\n`;
_ += `      <h2>Daha fazla kaydıracak bir şey yok.<br>Sohbete başlasan iyi olur.</h2>\n`;
_ += `      <p>Arkadaşlarınla takılacağın, topluluğunu bulacağın yer hazır.</p>\n`;
_ += `      <button type="button" class="em-btn em-btn--primary lp-btn lp-btn-primary" onclick="location.href='/app'">Tarayıcıda Engelsiz Meydan'ı Aç</button>\n`;
_ += `    </section>\n`;

_ += `    <!-- ALT BİLGİ -->\n`;
_ += `    <footer class="em-footer">\n`;
_ += `      <div class="em-footer__brand">\n`;
_ += `        <img src="/_logo.svg" alt="" width="32" height="32">\n`;
_ += `        <div>\n`;
_ += `          <b>Engelsiz Meydan</b>\n`;
_ += `          <span>Topluyo Kraft · Türkçe Topluluk</span>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `      <div class="em-footer__links">\n`;
_ += `        <a href="https://engelsizforum.com" target="_blank" rel="noopener">Gizlilik</a>\n`;
_ += `        <a href="https://engelsizforum.com" target="_blank" rel="noopener">Kullanım Koşulları</a>\n`;
_ += `        <a href="https://engelsizforum.com" target="_blank" rel="noopener">Erişilebilirlik Beyanı</a>\n`;
_ += `      </div>\n`;
_ += `    </footer>\n`;

_ += `  </div>\n`;

_ += `  <!-- Tarayıcıda Aç -> giriş sayfası -->\n`;
_ += `  <div id="landing-auth" style="display:none">\n`;

_ += `    <style>\n`;
_ += `      #landing-auth{ min-height:70vh; display:flex; align-items:center; justify-content:center; padding:2em 1em; }\n`;
_ += `      #landing-auth .la-card{\n`;
_ += `        width:100%; max-width:440px;\n`;
_ += `        background:#1d1a15; border:1px solid #ffffff12; border-radius:16px;\n`;
_ += `        padding:24px; box-shadow:0 18px 60px #0008;\n`;
_ += `      }\n`;
_ += `      #landing-auth .la-brand{ display:flex; align-items:center; justify-content:center; gap:.6em; margin-bottom:1.2em; font-family:"Space Grotesk",sans-serif; font-weight:700; font-size:1.05em; }\n`;
_ += `      #landing-auth .la-brand img{ width:2em; height:2em; }\n`;
_ += `      #landing-auth h2{ font-family:"Space Grotesk",sans-serif; font-size:1.6em; margin:0 0 .2em; text-transform:none; text-align:center; }\n`;
_ += `      #landing-auth .la-sub{ color:#b9b2a4; font-size:.9em; margin:0 0 1.2em; text-align:center; }\n`;
_ += `      #landing-auth .la-providers{ display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; }\n`;
_ += `      #landing-auth .la-providers > a:last-child{ grid-column:1 / -1; }\n`;
_ += `      #landing-auth .la-provider{\n`;
_ += `        display:flex; align-items:center; justify-content:center; gap:.4em;\n`;
_ += `        background:#EEE; color:#222; border-radius:.5em; padding:.6em .5em;\n`;
_ += `        font-size:.8em; font-weight:700; cursor:pointer; text-decoration:none; width:100%;\n`;
_ += `        min-height:44px;\n`;
_ += `      }\n`;
_ += `      #landing-auth .la-provider:hover{ background:#fff; }\n`;
_ += `      #landing-auth .la-divider{\n`;
_ += `        display:flex; align-items:center; gap:.7em; margin:1em 0 .9em;\n`;
_ += `        color:#b9b2a4; font-size:.75em; text-transform:uppercase; letter-spacing:.06em;\n`;
_ += `      }\n`;
_ += `      #landing-auth .la-divider:before,\n`;
_ += `      #landing-auth .la-divider:after{ content:""; flex:1; height:1px; background:#ffffff1a; }\n`;
_ += `      #landing-auth .la-field{ display:flex; flex-direction:column; gap:.3em; margin-bottom:.8em; }\n`;
_ += `      #landing-auth .la-field > label{ font-size:.72em; font-weight:800; letter-spacing:.06em; text-transform:uppercase; color:#b9b2a4; }\n`;
_ += `      #landing-auth .la-field > label b{ color:#f0708d; }\n`;
_ += `      #landing-auth .la-hint{ font-size:.72em; color:#b9b2a4; }\n`;
_ += `      #landing-auth .la-field input{\n`;
_ += `        background:#131210; border:1px solid #ffffff1a; color:#f7f2e8; border-radius:.5em;\n`;
_ += `        padding:.8em .9em; font-size:.95em; font-family:inherit; width:100%; margin:0; box-sizing:border-box;\n`;
_ += `      }\n`;
_ += `      #landing-auth .la-field input:focus{ outline:2px solid #F3B335; border-color:transparent; }\n`;
_ += `      #landing-auth .la-pass-wrap{ position:relative; }\n`;
_ += `      #landing-auth .la-pass-wrap input{ padding-right:2.8em; }\n`;
_ += `      #landing-auth .la-eye{ position:absolute; right:.6em; top:50%; transform:translateY(-50%); cursor:pointer; opacity:.7; }\n`;
_ += `      #landing-auth .la-eye:hover{ opacity:1; }\n`;
_ += `      #landing-auth .la-submit{\n`;
_ += `        width:100%; background:#F3B335; color:#241a04; border:0; border-radius:.5em;\n`;
_ += `        padding:.9em; font-size:1em; font-weight:800; cursor:pointer; font-family:inherit; margin-top:.4em;\n`;
_ += `      }\n`;
_ += `      #landing-auth .la-submit:hover{ filter:brightness(1.08); }\n`;
_ += `      #landing-auth .la-switch{ margin-top:.9em; font-size:.9em; color:#b9b2a4; }\n`;
_ += `      #landing-auth .la-switch a{ color:#F3B335; cursor:pointer; font-weight:700; }\n`;
_ += `      #landing-auth .la-back{ margin-top:1.4em; font-size:.85em; text-align:center; }\n`;
_ += `      #landing-auth .la-back a{ color:#b9b2a4; cursor:pointer; }\n`;
_ += `      #landing-auth .la-back a:hover{ color:#f7f2e8; }\n`;
_ += `      #landing-auth [login-verify-box]{\n`;
_ += `        background:#131210; border:1px solid #ffffff12; border-radius:.6em;\n`;
_ += `        padding:.8em; margin-top:.6em;\n`;
_ += `      }\n`;
_ += `    </style>\n`;

_ += `    <div class="la-card">\n`;
_ += `      <div class="la-brand"><img src="/_logo.svg" alt="Engelsiz Meydan logo"/> Engelsiz Meydan</div>\n`;
_ += `      <h2 id="la-title">Tekrar hoş geldin!</h2>\n`;
_ += `      <p class="la-sub" id="la-sub">Seni tekrar gördüğümüze sevindik!</p>\n`;

_ += `      <div class="la-providers">\n`;
_ += `        <a onclick="Button.loader(this)" hide-on-electron down href="https://${ location.host }/!auth/!login/google/?go=${ location.host }" target="_top" class="la-provider">\n`;
_ += `          <svg style="height:20px;width:20px;" width="800px" height="800px" viewBox="-3 0 262 262" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid"><path d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027" fill="#4285F4"/><path d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1" fill="#34A853"/><path d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782" fill="#FBBC05"/><path d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251" fill="#EB4335"/></svg>\n`;
_ += `          Google\n`;
_ += `        </a>\n`;
_ += `        <a onclick="Button.loader(this)" hide-on-electron down href="https://${ location.host }/!auth/!login/kick/?go=${ location.host }" target="_top" class="la-provider">\n`;
_ += `          <svg style="height:20px;" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" stroke-linejoin="round" stroke-miterlimit="2"><path d="M37 .036h164.448v113.621h54.71v-56.82h54.731V.036h164.448v170.777h-54.73v56.82h-54.711v56.8h54.71v56.82h54.73V512.03H310.89v-56.82h-54.73v-56.8h-54.711v113.62H37V.036z" fill="#53fc18"/></svg>\n`;
_ += `          Kick\n`;
_ += `        </a>\n`;
_ += `        <div down over class="la-provider" onclick="Components.Question({title:Lang('login with qr'),text:$Rendex['Login_WithQR'](),button:false})">\n`;
_ += `          <div documenter-icon="qr"></div>\n`;
_ += `          QR\n`;
_ += `        </div>\n`;
_ += `        <a onclick="Button.loader(this)" hide-not-electron down href="https://${ location.host }" target="_blank" rel="noopener noreferrer" class="la-provider">\n`;
_ += `          <img src="/_logo.svg" style="height:20px;" alt="">\n`;
_ += `          Engelsiz Meydan Web ile Oturum Aç\n`;
_ += `        </a>\n`;
_ += `      </div>\n`;

_ += `      <div class="la-divider"><span>veya e-posta ile</span></div>\n`;

_ += `      <form login-form autocomplete="on" method="post" topluyo-form api="/!api/user/login"\n`;
_ += `        ondone="\n`;
_ += `          if(response.message=='login success'){\n`;
_ += `            const formData = new URLSearchParams();\n`;
_ += `            formData.append('access', response.data);\n`;
_ += `            fetch(ACCESS_END_POINT, {method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:formData,credentials:'include'})\n`;
_ += `              .then(r=>{ if(!r.ok) throw new Error('Access endpoint HTTP '+r.status); return r.json() })\n`;
_ += `              .then(()=>{\n`;
_ += `                Route.api({api:'/!api/user/info',setify:'user'});\n`;
_ += `                history.pushState({}, 'Engelsiz Meydan');\n`;
_ += `                Route.connectDirect();\n`;
_ += `              })\n`;
_ += `              .catch(err=>{ console.error(err); documenter.alert.error(Lang('error')) });\n`;
_ += `          } else if(response.message=='email sended'){\n`;
_ += `            $('[login-verify-box]').style.display='flex';\n`;
_ += `            documenter.alert.success('Doğrulama kodu e-posta adresine gönderildi');\n`;
_ += `          } else if((response.message||'').includes('not verified')){\n`;
_ += `            $('[login-verify-box]').style.display='flex';\n`;
_ += `            documenter.alert.error('E-posta adresin doğrulanmamış - doğrulama kodunu gir');\n`;
_ += `          } else {\n`;
_ += `            documenter.alert.status(response);\n`;
_ += `          }\n`;
_ += `        "\n`;
_ += `      >\n`;
_ += `        <input type="number" name="ref" aria-label="Davet referansı" value="${ parseInt(localStorage.getItem('ref')) || '' }" style="display:none">\n`;

_ += `        <div class="la-field" login-register-only style="display:none">\n`;
_ += `          <label for="la-name">Görünen Ad <b>*</b></label>\n`;
_ += `          <input id="la-name" name="name" aria-label="Görünen Ad" autocomplete="name" placeholder="Örn: Ahmet Yıldız">\n`;
_ += `        </div>\n`;
_ += `        <div class="la-field" login-register-only style="display:none">\n`;
_ += `          <label for="la-nick">Kullanıcı Adı <b>*</b></label>\n`;
_ += `          <input id="la-nick" name="nick" aria-label="Kullanıcı Adı" autocomplete="username" placeholder="ahmety">\n`;
_ += `          <div class="la-hint">Kullanıcı adın profilinde @ ile görünür.</div>\n`;
_ += `        </div>\n`;

_ += `        <div class="la-field">\n`;
_ += `          <label for="la-email">E-posta <b>*</b></label>\n`;
_ += `          <input id="la-email" name="email" autocomplete="username" placeholder="ornek@eposta.com">\n`;
_ += `        </div>\n`;

_ += `        <div class="la-field">\n`;
_ += `          <label for="la-pass">Şifre <b>*</b></label>\n`;
_ += `          <div class="la-pass-wrap">\n`;
_ += `            <input id="la-pass" name="pass" type="password" autocomplete="current-password" placeholder="En az 8 karakter, bir özel karakter">\n`;
_ += `            <span class="la-eye" title="Şifreyi göster/gizle" onclick="let i=this.previousElementSibling; i.type = i.type=='password' ? 'text' : 'password'">👁</span>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;

_ += `        <button class="la-submit" login-submit topluyo-form-confirm-button type="button">Giriş Yap</button>\n`;

_ += `        <div class="la-switch" id="la-switch">Bir hesaba mı ihtiyacın var? <a onclick="Components.Landing.AuthMode('register')">Kaydol</a></div>\n`;

_ += `        <div login-verify-box flex-y gap style="display:none">\n`;
_ += `          <div muted>E-posta doğrulama kodu</div>\n`;
_ += `          <div flex-x gap>\n`;
_ += `            <input name="verify_code" aria-label="Doğrulama kodu" placeholder="Doğrulama kodu..." style="flex:1">\n`;
_ += `            <button type="button" down onclick="Button.loader(this, Route.api({api:'/!api/user/register/verify',data:{code:$('[name=verify_code]').value}}).then(e=>{\n`;
_ += `              if(e.status=='success'){\n`;
_ += `                const formData = new URLSearchParams();\n`;
_ += `                formData.append('access', e.data);\n`;
_ += `                return fetch(ACCESS_END_POINT, {method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:formData,credentials:'include'}).then(()=>{\n`;
_ += `                  Route.api({api:'/!api/user/info',setify:'user'});\n`;
_ += `                  Route.connectDirect();\n`;
_ += `                });\n`;
_ += `              }\n`;
_ += `              documenter.alert.status(e);\n`;
_ += `            }))">Doğrula</button>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
_ += `      </form>\n`;

_ += `      <div class="la-back"><a onclick="Components.Landing.ShowMarketing()">← Tanıtıma dön</a></div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;


_ += `<div page="explore" view="Explore.Index" id="explore-home">\n`;


_ += `  <section class="em-panel" aria-labelledby="kesfet-baslik">\n`;
_ += `    <div>\n`;
_ += `      <h1 id="kesfet-baslik" class="em-panel__title">Keşfet</h1>\n`;
_ += `      <p class="em-panel__sub">Toplantı kodu ile sesli odaya başlayın veya popüler topluluklara göz atın.</p>\n`;
_ += `    </div>\n`;
_ += `    <div class="em-kod-satiri" flex-x center gap wrap>\n`;
_ += `      <label class="em-field">\n`;
_ += `        <span>Toplantı Kodu</span>\n`;
_ += `        <input connect-with-meet-code-input aria-label="Toplantı kodu" type="text" placeholder="Örn: MEYDAN-2026" random-input-value="">\n`;
_ += `      </label>\n`;
_ += `      <button connect-with-meet-code-button class="em-btn em-btn--primary" style="min-height:40px;">Odaya Başla</button>\n`;
_ += `    </div>\n`;
_ += `  </section>\n`;

_ += `    <!--\n`;
_ += `  <div padding="" flex-cy="" style="background: #8881;margin: 1em 0.5em;border-radius: 1em;">\n`;

_ += `    <div>\n`;
_ += `      <h2 flex-cx gap padding>\n`;
_ += `        <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewbox="0 0 360 360" width="360" height="360" style="width:3em;height:3em;">\n`;
_ += `          <path d="M0 0 C17.36599786 -0.50642035 29.49364548 3.4865015 42.125 14.9140625 C50.06355847 22.98584456 54.95699362 33.11601658 59.90234375 43.15625 C60.24629181 43.84802338 60.59023987 44.53979675 60.9446106 45.25253296 C77.93675386 79.46032922 86.2361806 108.46550266 73.61889648 146.1003418 C67.69535992 162.91337043 60.21705647 180.10809342 50.06640625 194.82421875 C48.75175017 198.17827722 49.86376836 199.84191072 51.15234375 203.15625 C52.15881421 205.16868643 53.21566945 207.15644469 54.3125 209.12109375 C54.93656738 210.24322266 55.56063477 211.36535156 56.20361328 212.52148438 C56.87356765 213.71249609 57.54398709 214.90324629 58.21484375 216.09375 C58.90354783 217.32222932 59.5921868 218.55074515 60.28076172 219.77929688 C62.22703562 223.24454218 64.18717244 226.7016857 66.15234375 230.15625 C66.83321045 231.35338623 66.83321045 231.35338623 67.52783203 232.57470703 C73.79419204 243.50587736 80.9139572 253.85096325 88.15234375 264.15625 C88.69439453 264.92936523 89.23644531 265.70248047 89.79492188 266.49902344 C96.21451553 275.6185545 102.85263498 284.48001517 110.015625 293.03198242 C110.52867187 293.6479126 111.04171875 294.26384277 111.5703125 294.8984375 C112.24743286 295.70063721 112.24743286 295.70063721 112.93823242 296.51904297 C114.15234375 298.15625 114.15234375 298.15625 115.1262207 300.29736328 C116.07132612 302.50575671 116.07132612 302.50575671 119.15234375 303.15625 C121.16705972 306.17832395 121.48953409 307.07351699 121.58984375 310.53125 C121.62980469 311.28148437 121.66976562 312.03171875 121.7109375 312.8046875 C120.86240784 316.37681936 118.92164765 317.81062134 116.15234375 320.15625 C112.91015625 321.18286133 112.91015625 321.18286133 109.27734375 321.73828125 C108.63039551 321.84218674 107.98344727 321.94609222 107.31689453 322.05314636 C105.26448672 322.37754873 103.20905838 322.67303692 101.15234375 322.96875 C99.77185379 323.18505917 98.39164055 323.40314228 97.01171875 323.62304688 C86.24861254 325.29747915 86.24861254 325.29747915 81.15234375 325.15625 C81.04664063 325.96578125 80.9409375 326.7753125 80.83203125 327.609375 C80.01595986 331.86795446 78.69248371 335.81530264 77.27734375 339.90625 C76.73453952 341.50221772 76.19286504 343.09857015 75.65234375 344.6953125 C75.39324219 345.46004883 75.13414062 346.22478516 74.8671875 347.01269531 C73.52720404 351.03081511 72.33030721 355.08845443 71.15234375 359.15625 C68.43730914 359.42835815 65.7494717 359.62454856 63.02734375 359.78125 C61.88652344 359.90693359 61.88652344 359.90693359 60.72265625 360.03515625 C58.2217561 360.14295367 56.50145996 360.04214198 54.15234375 359.15625 C51.48681987 356.17548313 49.91172825 352.72379285 48.15234375 349.15625 C47.02832592 347.18541025 45.89113505 345.22203624 44.7421875 343.265625 C43.52428446 341.14609478 42.30685494 339.02629243 41.08984375 336.90625 C30.89034482 319.18888713 20.45837633 301.61417604 9.91210938 284.10131836 C9.30560547 283.09335205 8.69910156 282.08538574 8.07421875 281.046875 C7.26355957 279.70157715 7.26355957 279.70157715 6.43652344 278.32910156 C5.62972505 276.96398642 4.86149296 275.57454842 4.15234375 274.15625 C3.49234375 274.15625 2.83234375 274.15625 2.15234375 274.15625 C1.74508057 274.86531494 1.33781738 275.57437988 0.91821289 276.30493164 C-12.83509219 300.23595409 -12.83509219 300.23595409 -19.75390625 311.68359375 C-26.60484409 323.0207281 -33.22337678 334.49248743 -39.73754883 346.02587891 C-40.67606607 347.67981154 -41.62558345 349.32756837 -42.58789062 350.96777344 C-43.84299478 353.08685759 -43.84299478 353.08685759 -44.77929688 355.08691406 C-45.65234375 356.74609375 -45.65234375 356.74609375 -47.84765625 359.15625 C-50.80218489 359.86586785 -53.58178438 359.72630639 -56.59765625 359.53125 C-57.39042969 359.50417969 -58.18320313 359.47710937 -59 359.44921875 C-60.95038991 359.37872273 -62.89937526 359.27110499 -64.84765625 359.15625 C-65.06679687 358.42664063 -65.2859375 357.69703125 -65.51171875 356.9453125 C-67.0936455 351.7365293 -68.7035721 346.54680549 -70.44921875 341.390625 C-70.85793213 340.182854 -70.85793213 340.182854 -71.27490234 338.95068359 C-71.8181121 337.35329228 -72.36523764 335.75722656 -72.91650391 334.16259766 C-73.97493406 331.04992814 -74.84765625 328.46823931 -74.84765625 325.15625 C-75.823396 325.07842285 -75.823396 325.07842285 -76.81884766 324.99902344 C-83.99878934 324.39083415 -91.10280553 323.51120806 -98.22265625 322.40625 C-99.27582031 322.261875 -100.32898438 322.1175 -101.4140625 321.96875 C-106.11939728 321.22925505 -109.15952809 320.66351318 -113.04296875 317.80078125 C-115.74415544 313.8425488 -115.65790567 310.77639563 -114.84765625 306.15625 C-113.47265625 303.59375 -113.47265625 303.59375 -111.84765625 302.15625 C-111.18765625 302.15625 -110.52765625 302.15625 -109.84765625 302.15625 C-109.61691406 301.61226563 -109.38617188 301.06828125 -109.1484375 300.5078125 C-107.48578104 297.50204916 -105.29805107 295.08885481 -103.03515625 292.53125 C-96.0778085 284.47500761 -89.95103362 275.86769425 -83.84765625 267.15625 C-83.29787109 266.37411133 -82.74808594 265.59197266 -82.18164062 264.78613281 C-69.54941603 246.75812251 -58.49948703 228.14309398 -48.22705078 208.67431641 C-47.01666349 206.46477047 -45.70810156 204.37700576 -44.34375 202.26171875 C-42.50096042 199.33684169 -42.50096042 199.33684169 -43.5703125 196.8112793 C-44.91162494 194.02328755 -46.31643844 191.29143085 -47.7890625 188.5703125 C-63.95997778 158.31925786 -82.70865884 119.24696029 -72.625 83.96484375 C-71.16269712 79.88556158 -69.3178117 76.02009981 -67.35986328 72.15771484 C-65.50929713 68.48466669 -63.75674267 64.76935895 -62 61.05078125 C-58.03759303 52.70818106 -54.01312801 44.39954144 -49.84765625 36.15625 C-49.54047668 35.54593933 -49.23329712 34.93562866 -48.91680908 34.30682373 C-45.51411116 27.59589038 -42.14931079 21.52878228 -36.84765625 16.15625 C-36.36554688 15.63675781 -35.8834375 15.11726562 -35.38671875 14.58203125 C-25.65401993 4.3601227 -13.86884065 0.76097891 0 0 Z M-19.84765625 66.15625 C-21.28428203 70.46612735 -19.67036463 73.65728071 -18.22265625 77.78125 C-17.92069336 78.64556641 -17.61873047 79.50988281 -17.30761719 80.40039062 C-12.58354665 93.26768575 -6.36282664 107.32792822 2.15234375 118.15625 C5.56362568 117.01915602 5.74402603 116.64085394 7.38671875 113.6484375 C7.79253174 112.91665283 8.19834473 112.18486816 8.61645508 111.4309082 C9.04079834 110.639021 9.4651416 109.84713379 9.90234375 109.03125 C10.34408936 108.21809326 10.78583496 107.40493652 11.2409668 106.56713867 C17.6519477 94.64706654 23.8990851 82.37261326 27.15234375 69.15625 C26.65734375 67.67125 26.65734375 67.67125 26.15234375 66.15625 C12.66740858 61.09158347 -6.36272108 61.09158347 -19.84765625 66.15625 Z " fill="#010101" transform="translate(176.84765625,0.84375)"/>\n`;
_ += `          <path d="M0 0 C17.36599786 -0.50642035 29.49364548 3.4865015 42.125 14.9140625 C50.06355847 22.98584456 54.95699362 33.11601658 59.90234375 43.15625 C60.24629181 43.84802338 60.59023987 44.53979675 60.9446106 45.25253296 C77.93675386 79.46032922 86.2361806 108.46550266 73.61889648 146.1003418 C67.69535992 162.91337043 60.21705647 180.10809342 50.06640625 194.82421875 C48.75175017 198.17827722 49.86376836 199.84191072 51.15234375 203.15625 C52.15881421 205.16868643 53.21566945 207.15644469 54.3125 209.12109375 C54.93656738 210.24322266 55.56063477 211.36535156 56.20361328 212.52148438 C56.87356765 213.71249609 57.54398709 214.90324629 58.21484375 216.09375 C58.90354783 217.32222932 59.5921868 218.55074515 60.28076172 219.77929688 C62.22703562 223.24454218 64.18717244 226.7016857 66.15234375 230.15625 C66.83321045 231.35338623 66.83321045 231.35338623 67.52783203 232.57470703 C73.79419204 243.50587736 80.9139572 253.85096325 88.15234375 264.15625 C88.69439453 264.92936523 89.23644531 265.70248047 89.79492188 266.49902344 C96.21451553 275.6185545 102.85263498 284.48001517 110.015625 293.03198242 C110.52867187 293.6479126 111.04171875 294.26384277 111.5703125 294.8984375 C112.24743286 295.70063721 112.24743286 295.70063721 112.93823242 296.51904297 C114.15234375 298.15625 114.15234375 298.15625 115.1262207 300.29736328 C116.07132612 302.50575671 116.07132612 302.50575671 119.15234375 303.15625 C121.16705972 306.17832395 121.48953409 307.07351699 121.58984375 310.53125 C121.62980469 311.28148437 121.66976562 312.03171875 121.7109375 312.8046875 C120.86240784 316.37681936 118.92164765 317.81062134 116.15234375 320.15625 C112.91015625 321.18286133 112.91015625 321.18286133 109.27734375 321.73828125 C108.63039551 321.84218674 107.98344727 321.94609222 107.31689453 322.05314636 C105.26448672 322.37754873 103.20905838 322.67303692 101.15234375 322.96875 C99.77185379 323.18505917 98.39164055 323.40314228 97.01171875 323.62304688 C86.24861254 325.29747915 86.24861254 325.29747915 81.15234375 325.15625 C81.04664063 325.96578125 80.9409375 326.7753125 80.83203125 327.609375 C80.01595986 331.86795446 78.69248371 335.81530264 77.27734375 339.90625 C76.73453952 341.50221772 76.19286504 343.09857015 75.65234375 344.6953125 C75.39324219 345.46004883 75.13414062 346.22478516 74.8671875 347.01269531 C73.52720404 351.03081511 72.33030721 355.08845443 71.15234375 359.15625 C68.43730914 359.42835815 65.7494717 359.62454856 63.02734375 359.78125 C61.88652344 359.90693359 61.88652344 359.90693359 60.72265625 360.03515625 C58.2217561 360.14295367 56.50145996 360.04214198 54.15234375 359.15625 C51.48681987 356.17548313 49.91172825 352.72379285 48.15234375 349.15625 C47.02832592 347.18541025 45.89113505 345.22203624 44.7421875 343.265625 C43.52428446 341.14609478 42.30685494 339.02629243 41.08984375 336.90625 C30.89034482 319.18888713 20.45837633 301.61417604 9.91210938 284.10131836 C9.30560547 283.09335205 8.69910156 282.08538574 8.07421875 281.046875 C7.26355957 279.70157715 7.26355957 279.70157715 6.43652344 278.32910156 C5.62972505 276.96398642 4.86149296 275.57454842 4.15234375 274.15625 C3.49234375 274.15625 2.83234375 274.15625 2.15234375 274.15625 C1.74508057 274.86531494 1.33781738 275.57437988 0.91821289 276.30493164 C-12.83509219 300.23595409 -12.83509219 300.23595409 -19.75390625 311.68359375 C-26.60484409 323.0207281 -33.22337678 334.49248743 -39.73754883 346.02587891 C-40.67606607 347.67981154 -41.62558345 349.32756837 -42.58789062 350.96777344 C-43.84299478 353.08685759 -43.84299478 353.08685759 -44.77929688 355.08691406 C-45.65234375 356.74609375 -45.65234375 356.74609375 -47.84765625 359.15625 C-50.80218489 359.86586785 -53.58178438 359.72630639 -56.59765625 359.53125 C-57.39042969 359.50417969 -58.18320313 359.47710937 -59 359.44921875 C-60.95038991 359.37872273 -62.89937526 359.27110499 -64.84765625 359.15625 C-65.06679687 358.42664063 -65.2859375 357.69703125 -65.51171875 356.9453125 C-67.0936455 351.7365293 -68.7035721 346.54680549 -70.44921875 341.390625 C-70.85793213 340.182854 -70.85793213 340.182854 -71.27490234 338.95068359 C-71.8181121 337.35329228 -72.36523764 335.75722656 -72.91650391 334.16259766 C-73.97493406 331.04992814 -74.84765625 328.46823931 -74.84765625 325.15625 C-75.823396 325.07842285 -75.823396 325.07842285 -76.81884766 324.99902344 C-83.99878934 324.39083415 -91.10280553 323.51120806 -98.22265625 322.40625 C-99.27582031 322.261875 -100.32898438 322.1175 -101.4140625 321.96875 C-106.11939728 321.22925505 -109.15952809 320.66351318 -113.04296875 317.80078125 C-115.74415544 313.8425488 -115.65790567 310.77639563 -114.84765625 306.15625 C-113.47265625 303.59375 -113.47265625 303.59375 -111.84765625 302.15625 C-111.18765625 302.15625 -110.52765625 302.15625 -109.84765625 302.15625 C-109.61691406 301.61226563 -109.38617188 301.06828125 -109.1484375 300.5078125 C-107.48578104 297.50204916 -105.29805107 295.08885481 -103.03515625 292.53125 C-96.0778085 284.47500761 -89.95103362 275.86769425 -83.84765625 267.15625 C-83.29787109 266.37411133 -82.74808594 265.59197266 -82.18164062 264.78613281 C-69.54941603 246.75812251 -58.49948703 228.14309398 -48.22705078 208.67431641 C-47.01666349 206.46477047 -45.70810156 204.37700576 -44.34375 202.26171875 C-42.50096042 199.33684169 -42.50096042 199.33684169 -43.5703125 196.8112793 C-44.91162494 194.02328755 -46.31643844 191.29143085 -47.7890625 188.5703125 C-63.95997778 158.31925786 -82.70865884 119.24696029 -72.625 83.96484375 C-71.16269712 79.88556158 -69.3178117 76.02009981 -67.35986328 72.15771484 C-65.50929713 68.48466669 -63.75674267 64.76935895 -62 61.05078125 C-58.03759303 52.70818106 -54.01312801 44.39954144 -49.84765625 36.15625 C-49.54047668 35.54593933 -49.23329712 34.93562866 -48.91680908 34.30682373 C-45.51411116 27.59589038 -42.14931079 21.52878228 -36.84765625 16.15625 C-36.36554688 15.63675781 -35.8834375 15.11726562 -35.38671875 14.58203125 C-25.65401993 4.3601227 -13.86884065 0.76097891 0 0 Z M-32.84765625 25.15625 C-35.93559367 29.37335857 -38.31528307 33.84421294 -40.59765625 38.53125 C-41.30306202 39.96500291 -42.00880005 41.39859238 -42.71484375 42.83203125 C-43.07030273 43.55600098 -43.42576172 44.2799707 -43.79199219 45.02587891 C-44.77506851 47.00976512 -45.77831854 48.98133408 -46.79296875 50.94921875 C-50.89505688 58.93716735 -54.63648541 67.04809126 -58.22265625 75.28125 C-58.65175293 76.26552979 -59.08084961 77.24980957 -59.52294922 78.26391602 C-60.65321726 80.88609275 -61.75571337 83.5179362 -62.84765625 86.15625 C-63.26789063 87.14109375 -63.688125 88.1259375 -64.12109375 89.140625 C-65.25245856 93.83639723 -65.14264476 98.46941828 -65.09765625 103.28125 C-65.09088867 104.3137085 -65.08412109 105.34616699 -65.07714844 106.40991211 C-64.9808879 113.50241072 -64.56880482 120.25164238 -62.84765625 127.15625 C-62.6259375 128.12820312 -62.40421875 129.10015625 -62.17578125 130.1015625 C-56.35625722 152.88554809 -45.8886694 176.02926841 -32.7109375 195.49243164 C-31.84765625 197.15625 -31.84765625 197.15625 -32.16015625 200.03125 C-34.02904084 203.49214738 -36.01516474 206.85310234 -38.08203125 210.19921875 C-40.07854102 213.54293092 -41.90987653 216.96113031 -43.72265625 220.40625 C-52.93204534 237.80856345 -63.1184722 254.33663621 -74.84765625 270.15625 C-76.18909158 272.00456357 -77.52273617 273.85856221 -78.84765625 275.71875 C-79.71390625 276.92724609 -79.71390625 276.92724609 -80.59765625 278.16015625 C-82.02457097 280.04623008 -82.02457097 280.04623008 -81.84765625 282.15625 C-82.50765625 282.15625 -83.16765625 282.15625 -83.84765625 282.15625 C-84.17765625 283.47625 -84.50765625 284.79625 -84.84765625 286.15625 C-85.50765625 286.15625 -86.16765625 286.15625 -86.84765625 286.15625 C-87.17765625 287.47625 -87.50765625 288.79625 -87.84765625 290.15625 C-88.50765625 290.15625 -89.16765625 290.15625 -89.84765625 290.15625 C-91.11949747 291.75351539 -92.31466065 293.41211895 -93.47265625 295.09375 C-97.26589063 300.45707773 -101.3816409 305.34578134 -105.84765625 310.15625 C-102.4942894 312.07610095 -99.33356171 312.76812715 -95.54296875 313.4453125 C-94.31964844 313.66445313 -93.09632812 313.88359375 -91.8359375 314.109375 C-90.56105469 314.33109375 -89.28617188 314.5528125 -87.97265625 314.78125 C-86.70550781 315.01070313 -85.43835938 315.24015625 -84.1328125 315.4765625 C-78.62606887 316.44936264 -73.45488184 317.29476528 -67.84765625 317.15625 C-67.47640625 318.414375 -67.10515625 319.6725 -66.72265625 320.96875 C-65.64287132 324.58008812 -64.52736487 328.17830669 -63.3828125 331.76953125 C-63.12064941 332.59283936 -62.85848633 333.41614746 -62.58837891 334.2644043 C-62.06285862 335.91108776 -61.53527144 337.55711339 -61.00537109 339.20239258 C-59.42645721 344.15193549 -58.05602585 349.10306804 -56.84765625 354.15625 C-53.9634409 351.60520747 -52.31596617 348.71486843 -50.44140625 345.37109375 C-50.12009232 344.80220428 -49.79877838 344.23331482 -49.46772766 343.64718628 C-48.78009761 342.42929127 -48.09451346 341.21023926 -47.41079712 339.99014282 C-45.62359261 336.80219107 -43.82042671 333.62332683 -42.015625 330.4453125 C-41.47961922 329.50100121 -41.47961922 329.50100121 -40.93278503 328.53761292 C-37.54499979 322.58850094 -34.01028864 316.73590048 -30.38671875 310.92749023 C-27.85453739 306.85930323 -25.48126708 302.73184868 -23.17163086 298.53344727 C-20.76708855 294.21608999 -18.24061446 289.97062698 -15.72265625 285.71875 C-15.16296143 284.7709668 -14.6032666 283.82318359 -14.02661133 282.84667969 C-9.80386851 275.71599583 -5.50087803 268.63718633 -1.09912109 261.61547852 C1.30001937 258.14735074 1.30001937 258.14735074 2.15234375 254.15625 C2.81234375 254.15625 3.47234375 254.15625 4.15234375 254.15625 C4.41265381 254.86023926 4.67296387 255.56422852 4.94116211 256.28955078 C6.24750307 259.38147894 7.81096594 262.1413464 9.53125 265.0234375 C10.20091797 266.14919189 10.87058594 267.27494629 11.56054688 268.43481445 C12.27857989 269.6336658 12.99668011 270.8324769 13.71484375 272.03125 C14.44757933 273.26047386 15.18000001 274.48988549 15.91210938 275.71948242 C19.99258773 282.56752876 24.09867172 289.4001608 28.21240234 296.22827148 C31.15018512 301.11919556 33.9745844 306.07089354 36.79296875 311.03125 C45.05210245 325.51785884 53.51246348 339.89359051 62.15234375 354.15625 C64.64536625 351.6632275 64.6804703 350.22415298 65.33984375 346.78125 C66.89705821 339.55480164 69.29200216 332.7267673 71.81518555 325.78564453 C72.26631714 324.54016846 72.26631714 324.54016846 72.7265625 323.26953125 C73.13781372 322.15251831 73.13781372 322.15251831 73.55737305 321.01293945 C74.25406438 319.16376461 74.25406438 319.16376461 74.15234375 317.15625 C75.13589844 317.05828125 76.11945313 316.9603125 77.1328125 316.859375 C88.94274758 315.61106501 100.51672562 313.51044516 112.15234375 311.15625 C108.61429002 306.34043861 104.97247955 301.71282672 101.02734375 297.21875 C94.97058789 290.19287112 89.70060579 282.66552195 84.44482422 275.03173828 C82.80040562 272.64556079 81.13314266 270.27577385 79.46484375 267.90625 C78.93503906 267.14570313 78.40523437 266.38515625 77.859375 265.6015625 C76.57236631 263.75792992 75.27657419 261.92042437 73.9765625 260.0859375 C69.45303007 253.66867774 65.33621796 247.22039838 61.5625 240.32421875 C61.09714844 239.60878906 60.63179687 238.89335937 60.15234375 238.15625 C59.49234375 238.15625 58.83234375 238.15625 58.15234375 238.15625 C57.98412109 237.05216797 57.98412109 237.05216797 57.8125 235.92578125 C57.12683577 233.04923724 56.19563269 231.30712649 54.58984375 228.84375 C51.3806076 223.69817185 48.71331865 218.37271849 46.06665039 212.92529297 C44.26340257 209.25040282 42.37270716 205.83661517 40.02734375 202.46875 C39.40859375 201.375625 38.78984375 200.2825 38.15234375 199.15625 C39.31971515 195.15660219 41.46717489 191.57837604 43.453125 187.9296875 C44.1074606 186.72007303 44.76175615 185.5104369 45.41601562 184.30078125 C46.43495031 182.42465527 47.45507393 180.54918609 48.47631836 178.67431641 C62.64016557 152.63768033 78.58018641 118.22427171 70.12890625 87.76953125 C68.76892065 83.75725029 66.9923784 79.9665061 65.15234375 76.15625 C64.44310106 74.6103877 63.73617116 73.06346272 63.03125 71.515625 C60.80998691 66.69339573 58.49510972 61.92041177 56.15234375 57.15625 C55.79849609 56.4334082 55.44464844 55.71056641 55.08007812 54.96582031 C53.11397266 50.95770513 51.11637831 46.96734134 49.08447266 42.9921875 C48.17984154 41.21041014 47.29659331 39.41782664 46.4140625 37.625 C40.56683531 26.11873224 33.25269573 16.37751945 20.80859375 11.97265625 C-0.35912435 5.65295529 -17.54768061 9.14354257 -32.84765625 25.15625 Z " fill="#FAFAFA" transform="translate(176.84765625,0.84375)"/>\n`;
_ += `          <path d="M0 0 C-1.80482054 13.39366822 -6.11773888 24.88315483 -12 37 C-12.61875 38.29744141 -12.61875 38.29744141 -13.25 39.62109375 C-16.49109126 46.2845215 -20.17612484 52.65617646 -24 59 C-24.41540039 59.69125977 -24.83080078 60.38251953 -25.25878906 61.09472656 C-26.60074244 63.31895328 -27.95468313 65.53542741 -29.3125 67.75 C-29.74522217 68.46623535 -30.17794434 69.1824707 -30.6237793 69.92041016 C-31.69421776 71.64888259 -32.84065169 73.3298602 -34 75 C-34.66 75 -35.32 75 -36 75 C-37.3245153 73.06990676 -38.5589053 71.07766603 -39.75 69.0625 C-40.46856023 67.85848341 -41.18862005 66.65536054 -41.91015625 65.453125 C-42.26480957 64.86080078 -42.61946289 64.26847656 -42.98486328 63.65820312 C-44.31191008 61.49050186 -45.74078856 59.40177678 -47.1875 57.3125 C-50.2646408 52.75500497 -52.61869921 47.94636755 -55 43 C-55.41121094 42.20851562 -55.82242188 41.41703125 -56.24609375 40.6015625 C-62.91621978 27.76001146 -67.42888258 14.21676692 -70 0 C-48.25175408 -9.94422414 -21.74688283 -10.4353174 0 0 Z M-58 5 C-59.43662578 9.30987735 -57.82270838 12.50103071 -56.375 16.625 C-56.07303711 17.48931641 -55.77107422 18.35363281 -55.45996094 19.24414062 C-50.7358904 32.11143575 -44.51517039 46.17167822 -36 57 C-32.58871807 55.86290602 -32.40831772 55.48460394 -30.765625 52.4921875 C-30.35981201 51.76040283 -29.95399902 51.02861816 -29.53588867 50.2746582 C-29.11154541 49.482771 -28.68720215 48.69088379 -28.25 47.875 C-27.80825439 47.06184326 -27.36650879 46.24868652 -26.91137695 45.41088867 C-20.50039605 33.49081654 -14.25325865 21.21636326 -11 8 C-11.495 6.515 -11.495 6.515 -12 5 C-25.48493517 -0.06466653 -44.51506483 -0.06466653 -58 5 Z " fill="#F9F9F9" transform="translate(215,62)"/>\n`;
_ += `        </svg>  \n`;
_ += `        Tüm Türkiye'nin Başı Sağ Olsun\n`;
_ += `      </h2>\n`;
_ += `      <div flex-cx padding>\n`;
_ += `        Kahramanmaraş’ta ve Şanlıurfa’da gerçekleşen şiddet olaylarından derin üzüntü duymaktayız. \n`;
_ += `        Devletimizin, çocuklarımızı koruma konusunda en sert şekilde gerekli işlemleri yapmasını istiyoruz. \n`;
_ += `        Canını siper eden kahraman öğretmenimiz, şehidimiz Ayla Kara’ya Allah’tan rahmet; yakınlarına başsağlığı diliyoruz.\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;


_ += `  </div>\n`;
_ += `    -->  \n`;













_ += `  <!-- <h1 style="font-size:2em;padding:1em 0;text-align: center;">${ Lang("popular groups") }</h1> -->\n`;
_ += `  <section class="em-popular" aria-labelledby="populer-baslik">\n`;
_ += `    <div class="em-popular__head">\n`;
_ += `      <h2 id="populer-baslik" class="em-popular__title">Popüler Sunucular</h2>\n`;
_ += `    </div>\n`;
_ += `    <div class="em-server-grid">\n`;
for (let [$i  , $group] of Object.entries($Base.get("populars",{}) )) {
_ += `        ${ $Rendex["Explore.Item"]($group) }\n`;
}
_ += `    </div>\n`;
_ += `  </section>\n`;
_ += `</div>\n`;























;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Explore/Explore.Index.html -> #GoExplore 
$Rendex["#GoExplore"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["#GoExplore"];
let _ = "";
_ += `  <div view="Explore.Index">\n`;
_ += `    <div fix padding>\n`;
for (let [$i  , $group] of Object.entries($_ )) {
_ += `        <a class="em-server-card"\n`;
_ += `          href="/${ $group['nick'] }" \n`;
_ += `          in-content="group"  \n`;
_ += `        >\n`;
_ += `          <header class="em-server-card__head">\n`;
_ += `            <div class="em-server-card__icon">\n`;
_ += `              <img src="${ Components.CdnUrl($group['image'] || '') || '/_logo.svg' }" onerror="this.src='/_logo.svg'" alt="">\n`;
_ += `            </div>\n`;
_ += `            <div style="min-width:0">\n`;
_ += `              <h3 class="em-server-card__name">${ $group['name'] }</h3>\n`;
_ += `              <p class="em-server-card__meta">${ $group['readonly_member_count'] } üye · ${ $group['actives'] } çevrimiçi</p>\n`;
_ += `            </div>\n`;
_ += `          </header>\n`;
_ += `          <p class="em-server-card__desc">${ $group['description'] }</p>\n`;
_ += `          <footer class="em-server-card__foot">\n`;
_ += `            <span class="em-server-card__tag">${ $group['actives'] != 0 ? Lang('online') : Lang('member') }</span>\n`;
_ += `            <span class="em-btn em-btn--primary em-btn--sm">Katıl</span>\n`;
_ += `          </footer>\n`;
_ += `        </a>\n`;
}
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Explore/Explore.Index.html -> Explore.Item 
$Rendex["Explore.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Explore.Item"];
let _ = "";
 let uye = !!$Base.get('mygroups.' + $_['id'])
 let kurucu = $Base.get('mygroups.' + $_['id'] + '.owner_id') == $Base.get('user.id')
_ += `  <a class="em-server-card"\n`;
_ += `    $on-del="populars.${ $_['id'] }"\n`;
_ += `    href="${ base($_['nick']) }" \n`;
_ += `    href-path="group"\n`;
_ += `    href-data='${ attr(JSON.stringify($_)) }'\n`;
_ += `    in-content="group"  \n`;
_ += `    group-background-image="${ attr($_['background']) }"\n`;
_ += `    group-color="${ attr($_['color']) }" \n`;
_ += `    group-name="${ attr($_['name']) }"\n`;
_ += `  >\n`;
_ += `    <header class="em-server-card__head">\n`;
_ += `      <div class="em-server-card__icon">\n`;
_ += `        <img src="${ Components.CdnUrl($_['image'] || '') || '/_logo.svg' }" onerror="this.src='/_logo.svg'" alt="">\n`;
_ += `      </div>\n`;
_ += `      <div style="min-width:0">\n`;
_ += `        <h3 class="em-server-card__name">${ $_['name'] }</h3>\n`;
_ += `        <p class="em-server-card__meta">${ $_['readonly_member_count'] } üye · ${ $_['actives'] } çevrimiçi</p>\n`;
_ += `      </div>\n`;
_ += `    </header>\n`;
_ += `    <p class="em-server-card__desc">${ $_['description'] }</p>\n`;
_ += `    <footer class="em-server-card__foot">\n`;
_ += `      <span class="em-server-card__tag ${ $_['is_live'] ? 'canli' : '' }">\n`;
if (kurucu) {
_ += `          Kurucu\n`;
} else if (uye) {
_ += `          Üye\n`;
} else if ($_['is_live']) {
_ += `          ${ Lang('live') }\n`;
} else {
_ += `          Topluluk\n`;
}
_ += `      </span>\n`;
if (uye) {
_ += `        <span class="em-btn em-btn--ghost em-btn--sm">Aç</span>\n`;
} else {
_ += `        <span class="em-btn em-btn--primary em-btn--sm">Katıl</span>\n`;
}
_ += `    </footer>\n`;
_ += `  </a>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Group.Home/Group.Home.html
$Rendex["Group.Home"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Group.Home"];
let _ = "";
_ += `<div page="group" style="width:100%;">\n`;

if ( $Group.id ) {
_ += `  <div\n`;
_ += `    flex-y gap\n`;
_ += `    app_image_get_palette="${ $_.image }"\n`;
_ += `    class="em-grup-karti"\n`;
_ += `    style="border-radius: var(--radius-md, 12px);overflow: hidden;background: var(--surface-1, #1A1815);border:1px solid var(--border, #2C2924);padding: var(--gutter-xl, 24px);margin:0 1em;margin-top:1em;"\n`;
_ += `    mobile-style="margin-top:.5em!important;"\n`;
_ += `    >\n`;
_ += `    <div class="em-grup-ust" flex-x gap>\n`;
_ += `      <div class="em-grup-ikon">\n`;
_ += `        <img src='${ Components.CdnUrl($Group.image || "") || "/_logo.svg" }' onerror="this.src='/_logo.svg'" alt="">\n`;
_ += `      </div>\n`;
_ += `      <div flex-y style="min-width:0;gap:.2em;">\n`;
_ += `        <div flex-x center gap style="flex-wrap:wrap;">\n`;
_ += `          <h1 single space class="em-grup-ad" $html="${ $$GROUP }.name">${ $Group.name }</h1>\n`;
_ += `          <span class="em-grup-id">#${ $_["id"] }</span>\n`;
_ += `        </div>\n`;
_ += `        <p single space class="em-grup-aciklama" $html="${ $$GROUP }.description">${ $Group.description }</p>\n`;
_ += `      </div>\n`;
_ += `      <div class="em-grup-butonlar">\n`;
_ += `        <div button down hide-permission-is-member-1 style="color:inherit;" event="group/join">\n`;
_ += `          <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-plus"/></svg>\n`;
_ += `          ${ Lang('join') }\n`;
_ += `        </div>\n`;
_ += `        <div $$loading-box="group" button down hide-permission-group-0 style="font-size:.85em;color:inherit;" onclick="\n`;
_ += `          Components.Modal({\n`;
_ += `            title:Lang('edit home page'),\n`;
_ += `            text:$Rendex['Group_EditHomePage'](),\n`;
_ += `            button:Lang('save')\n`;
_ += `          })\n`;

_ += `        ">${ Lang('edit home page') }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div class="em-grup-metrikler" flex-x gap>\n`;
_ += `      <div flex-x center gap class="em-grup-metrik">\n`;
_ += `        <svg class="em-icon em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-users-round"/></svg>\n`;
_ += `        ${ Lang('$0 user joined', $_["readonly_member_count"] ) }\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
} else {

_ += `  <div\n`;
_ += `    flex-y gap class="loading-box"\n`;
_ += `    style="border-radius: .7em;overflow: hidden;background: linear-gradient(45deg,color-mix(in srgb, var(--primary, transparent) 20%, transparent),color-mix(in srgb, var(--secondary, transparent) 10%, transparent));transition:background .2s;padding: .5em;margin:0 1em;margin-top:0;"\n`;
_ += `    mobile-style="margin-top:.5em!important;"\n`;
_ += `    >\n`;
_ += `    <div flex-x center gap>\n`;
_ += `      <img favicon style="font-size: 3.6em;box-shadow: none;background:none;">\n`;
_ += `      <h1 single space style="margin: 0;padding: 0;font-size: 1.2em;">......</h1>  \n`;
_ += `    </div>\n`;
_ += `    <p single space muted style="margin:0;font-size:1em;">.....</p>\n`;
_ += `    <div flex-x gap>\n`;
_ += `      <div muted># ...</div>\n`;
_ += `      <div space></div>\n`;
_ += `      <div mute>.....</div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;

}

_ += `  <!--\n`;
_ += `  <div class="title-bar">\n`;
_ += `    <div flex-x center space gap>\n`;
_ += `      <div muted>#${ $Base.get("group.id") }</div>\n`;
_ += `      <div $$loading-box="group" mute>${ Lang('$0 user joined', $Base.get("group.readonly_member_count") ) }</div>\n`;
_ += `      <div space></div>\n`;
_ += `      <div $$loading-box="group" button down hide-permission-is-member-1 hide-user-1 style="font-size:.8em;" event="group/join">${ Lang('join') }</div>\n`;
_ += `      <div $$loading-box="group" button down hide-permission-group-0 style="font-size:.8em;" onclick="\n`;
_ += `        Components.Modal({\n`;
_ += `          title:Lang('edit home page'),\n`;
_ += `          text:$Rendex['Group_EditHomePage'](),\n`;
_ += `          button:Lang('save')\n`;
_ += `        })\n`;

_ += `      ">${ Lang('edit home page') }</div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `  -->\n`;
_ += `  <div $$loading-box="group" \n`;
_ += `    on-call="${ $GROUP }.home -> this.innerHTML=MARKTOP(MARKTOP.unescapeHtml(value))"\n`;
_ += `    style="padding-left:1em;padding-right:1em;padding-top:1em;"\n`;
_ += `  >${ MARKTOP(MARKTOP.unescapeHtml( $Base.get("group.home") )) }</div>\n`;
_ += `</div>\n`;


;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Group.Home/Group.Home.html -> #GoGroup 
$Rendex["#GoGroup"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["#GoGroup"];
let _ = "";
_ += `  <div style="width:100%;">\n`;
_ += `    <div class="title-bar">\n`;
_ += `      <div flex-x center space gap>\n`;
_ += `        <div muted>#${ $_["id"] }</div>\n`;
_ += `        <div mute>${ Lang('$0 user joined', $_["readonly_member_count"] ) }</div>\n`;
_ += `        <div space></div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div style="padding-left:1em;padding-right:1em;padding-top:1em;">${ $_["home"] }</div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Group.Home/Group_EditHomePage.html
$Rendex["Group_EditHomePage"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Group_EditHomePage"];
let _ = "";
_ += `<topluyo-form api="/!api/group/set/home" padding-1 style="display: block;width: 100%;height: 100%;padding-top:0">\n`;
_ += `  <input type="number" name="group_id" value="${ Route.group_id }" style="display:none">\n`;
_ += `  <textarea name="home" style="width:100%;height:100%;resize:none">${ $Base.get($GROUP+".home") }</textarea>\n`;
_ += `</topluyo-form>\n`;
_ += `<style>\n`;
_ += `  .topluyo-modal-header{\n`;
_ += `  }\n`;
_ += `  .topluyo-modal-footer{\n`;
_ += `    padding: 1em;\n`;
_ += `    padding-top: 0;\n`;
_ += `  }\n`;
_ += `</style>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/GroupsRail/GroupsRail.html
$Rendex["GroupsRail"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["GroupsRail"];
let _ = "";


;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/GroupsRail/GroupsRail.html -> MyGroupsList 
$Rendex["MyGroupsList"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["MyGroupsList"];
let _ = "";
for (let [$i , $g] of Object.entries($_ || {} )) {
_ += `    <a down over class="group" href="/${ $g.nick }" title="${ attr($g.name || '') }">\n`;
_ += `      <img src="${ Components.CdnUrl($g.image || '') || '/_logo.svg' }" onerror="this.src='/_logo.svg'"/>\n`;
_ += `    </a>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Hero/Hero.html
$Rendex["Hero"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Hero"];
let _ = "";
_ += `<section class="em-hero" data-em-hero aria-labelledby="em-hero-title">\n`;
_ += `  <div class="em-hero__badge">\n`;
_ += `    <svg class="em-icon em-icon--amber" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-accessibility"/></svg>\n`;
_ += `    <span>WCAG AA · Klavye ve Ekran Okuyucu Öncelikli</span>\n`;
_ += `  </div>\n`;

_ += `  <h1 class="em-hero__title" id="em-hero-title" aria-label="Herkes için engelsiz topluluk alanı">\n`;
_ += `    Herkes için engelsiz\n`;
_ += `    <span class="em-hero__rotator" data-em-words="topluluk,sohbet,dayanışma,paylaşım" aria-hidden="true"><span class="em-hero__word">topluluk</span></span>\n`;
_ += `    alanı\n`;
_ += `  </h1>\n`;

_ += `  <p class="em-hero__text">\n`;
_ += `    Engelsiz Meydan; engelli bireyler dahil herkesin sesli odalarda buluşabildiği,\n`;
_ += `    metin kanallarında özgürce paylaşım yapabildiği sıcak ve erişilebilir bir\n`;
_ += `    Türkçe sohbet platformudur.\n`;
_ += `  </p>\n`;

_ += `  <div class="em-hero__actions">\n`;
_ += `    <button type="button" class="em-btn em-btn--primary" onclick="Components.Landing.ShowAuth('register')">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-plus"/></svg>\n`;
_ += `      Ücretsiz Hesap Oluştur\n`;
_ += `    </button>\n`;
_ += `    <button type="button" class="em-btn em-btn--ghost" onclick="Components.ServersPanel.Open(this)">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-compass"/></svg>\n`;
_ += `      Sunucuları Keşfet\n`;
_ += `    </button>\n`;
_ += `  </div>\n`;
_ += `</section>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Message.Home/Message.Home.html
$Rendex["Message.Home"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Message.Home"];
let _ = "";


















;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Message.Home/Message.Home.html -> Message.Home 
$Rendex["Message.Home"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Message.Home"];
let _ = "";
 let messageList = $Base.get('$messages') || {}
_ += `  <div message-home flex-x>\n`;
_ += `    <!-- Sol: sohbet listesi -->\n`;
_ += `    <div message-home-list flex-y>\n`;
_ += `      <div message-home-list-head flex-y gap style="height:auto;min-height:3.2em;padding:.5em .4em;">\n`;
_ += `        <div flex-x center gap style="min-width:0;">\n`;
_ += `          <b style="flex:0 0 auto;">${ Lang('messages') }</b>\n`;
_ += `          <div style="position:relative;min-width:0;flex:1 1 8em;">\n`;
_ += `            <svg class="em-icon em-icon--sm" aria-hidden="true" style="position:absolute;left:8px;top:50%;transform:translateY(-50%);opacity:.6;pointer-events:none;"><use href="/icons/ui/sprite.svg#i-search"/></svg>\n`;
_ += `            <input message-home-search aria-label="${ Lang('search') }" placeholder="Ara..." oninput="App.Message.Search(this.value)" style="padding-left:2em;width:100%;min-width:0;box-sizing:border-box;"/>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
_ += `        <div flex-x gap style="padding-top:.2em;">\n`;
_ += `          <button type="button" class="dm-tab active" data-dm-tab="messages" onclick="App.Message.SwitchTab('messages')">Mesajlar</button>\n`;
_ += `          <button type="button" class="dm-tab" data-dm-tab="friends" onclick="App.Message.SwitchTab('friends')">Arkadaşlar</button>\n`;
_ += `          <button type="button" class="dm-tab" data-dm-tab="requests" onclick="App.Message.SwitchTab('requests')">İstekler</button>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `      <div use-rendex="user/notification/info -> Footer.EnableNotificationRequest"></div>\n`;
_ += `      <div space style="overflow:auto;min-height:0;" message-home-list-items data-dm-panel="messages">\n`;
_ += `        ${ $Rendex['Footer.Message.Panel.Preview'](messageList) }\n`;
_ += `      </div>\n`;
_ += `      <div space style="overflow:auto;min-height:0;display:none;padding:0 .5em;" data-dm-panel="friends">\n`;
_ += `        ${ $Rendex['Message.FriendsPanel']($Base.get('friends') || {}) }\n`;
_ += `      </div>\n`;
_ += `      <div space style="overflow:auto;min-height:0;display:none;padding:0 .5em;" data-dm-panel="requests">\n`;
_ += `        ${ $Rendex['Message.RequestsPanel']($Base.get('friends') || {}) }\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <!-- Sağ: konuşma -->\n`;
_ += `    <div message-home-chat space flex-y>\n`;
_ += `      <div message-home-empty flex-cy center gap>\n`;
_ += `        <svg class="em-icon" aria-hidden="true" style="font-size:3em;opacity:.35;"><use href="/icons/ui/sprite.svg#i-mail"/></svg>\n`;
_ += `        <b muted>${ Lang('select a chat') }</b>\n`;
_ += `      </div>\n`;
_ += `      <div message-home-chat-body flex-y>\n`;
_ += `        <div message-home-chat-head flex-x center gap>\n`;
_ += `          <div message-home-back icon-button down aria-label="Geri" onclick="App.Message.Back()">\n`;
_ += `            <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-arrow-left"/></svg>\n`;
_ += `          </div>\n`;
_ += `          <div message-home-chat-user space flex-x center gap></div>\n`;
_ += `        </div>\n`;
_ += `        <div space message-home-conversation></div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Message.Home/Message.Home.html -> Message.FriendsPanel 
$Rendex["Message.FriendsPanel"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Message.FriendsPanel"];
let _ = "";
_ += `  <div flex-x center menu-title>\n`;
_ += `    <div style="opacity:.7;font-size:.8em;">ÇEVRİMİÇİ</div>\n`;
_ += `  </div>\n`;
_ += `  <div>\n`;
for (let [$k , $f] of Object.entries($_ )) {
if ($f.accept==1 && $f.online) {
_ += `        ${ $Rendex['Friend.Item']($f) }\n`;
}
}
_ += `  </div>\n`;
_ += `  <div flex-x center menu-title>\n`;
_ += `    <div style="opacity:.7;font-size:.8em;">ÇEVRİMDIŞI</div>\n`;
_ += `  </div>\n`;
_ += `  <div>\n`;
for (let [$k , $f] of Object.entries($_ )) {
if ($f.accept==1 && !$f.online) {
_ += `        ${ $Rendex['Friend.Item']($f) }\n`;
}
}
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Message.Home/Message.Home.html -> Message.RequestsPanel 
$Rendex["Message.RequestsPanel"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Message.RequestsPanel"];
let _ = "";
_ += `  <div flex-x center menu-title>\n`;
_ += `    <div style="opacity:.7;font-size:.8em;">ARKADAŞLIK İSTEKLERİ</div>\n`;
_ += `  </div>\n`;
_ += `  <div>\n`;
for (let [$k , $f] of Object.entries($_ )) {
if ($f.accept!=1) {
_ += `        ${ $Rendex['Friend.Item']($f) }\n`;
}
}
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Moderation/Moderation.html
$Rendex["Moderation"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Moderation"];
let _ = "";


;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Moderation/Moderation.html -> Moderation.Queue 
$Rendex["Moderation.Queue"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Moderation.Queue"];
let _ = "";
_ += `  <div moderation-queue flex-y gap>\n`;
_ += `    <div flex-x center gap wrap moderation-toolbar>\n`;
_ += `      <label flex-x center gap style="font-size:.85em">\n`;
_ += `        Durum\n`;
_ += `        <select moderation-status onchange="App.Moderation.Load(1)">\n`;
_ += `          <option value="open">Açık</option>\n`;
_ += `          <option value="reviewing">İncelemede</option>\n`;
_ += `          <option value="resolved">Çözüldü</option>\n`;
_ += `          <option value="rejected">Reddedildi</option>\n`;
_ += `          <option value="all">Tümü</option>\n`;
_ += `        </select>\n`;
_ += `      </label>\n`;
_ += `      <label flex-x center gap style="font-size:.85em">\n`;
_ += `        Tür\n`;
_ += `        <select moderation-type onchange="App.Moderation.Load(1)">\n`;
_ += `          <option value="">Tümü</option>\n`;
_ += `          <option value="message">Mesaj</option>\n`;
_ += `          <option value="post">Gönderi</option>\n`;
_ += `          <option value="market">Market</option>\n`;
_ += `        </select>\n`;
_ += `      </label>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Moderation.Load(App.Moderation.page)" moderation-refresh>Yenile</button>\n`;
_ += `      <space></space>\n`;
_ += `      <span muted moderation-count aria-live="polite"></span>\n`;
_ += `    </div>\n`;
_ += `    <div moderation-body flex-y gap>\n`;
_ += `      <div class="loading-box" role="status">Yükleniyor…</div>\n`;
_ += `    </div>\n`;
_ += `    <div flex-x center gap moderation-pager>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Moderation.Prev()" moderation-prev>Önceki</button>\n`;
_ += `      <span muted moderation-page></span>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Moderation.Next()" moderation-next>Sonraki</button>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/Moderation/Moderation.html -> Moderation.Item 
$Rendex["Moderation.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Moderation.Item"];
let _ = "";
 let item = $_ || {}
 let safety = item.safety || null
_ += `  <article class="em-panel moderation-item" moderation-item-id="${ item.id }" aria-label="${ 'Şikâyet #' + item.id }">\n`;
_ += `    <div flex-x center gap wrap>\n`;
_ += `      <span moderation-type>${ item.type }</span>\n`;
_ += `      <span muted>#${ item.source_id }</span>\n`;
_ += `      <span moderation-status-badge data-status="${ item.status }">${ item.status }</span>\n`;
_ += `      <space></space>\n`;
_ += `      <span muted style="font-size:.8em">${ TimeDiff(item.created_at) }</span>\n`;
_ += `    </div>\n`;
_ += `    <div moderation-reason>${ item.reporter_user_text }</div>\n`;
_ += `    <div flex-x center gap wrap muted style="font-size:.85em">\n`;
_ += `      <span>Bildiren: #${ item.reporter_user_id }</span>\n`;
if (safety) {
_ += `        <span moderation-safety data-ok="${ safety.ok ? '1' : '0' }">\n`;
_ += `          Güvenlik:\n`;
if (safety.ok) {
_ += `            <b>${ safety.score }</b>\n`;
for (let [$i , $flag] of Object.entries(safety.flags )) {
_ += `              <span moderation-flag>${ $flag }</span>\n`;
}
if (safety.partial) {
_ += `              <span moderation-flag>kısmi</span>\n`;
}
} else {
_ += `            <b>analiz edilemedi</b>\n`;
}
_ += `        </span>\n`;
} else {
_ += `        <span moderation-safety data-ok="-1">Güvenlik: analiz yok</span>\n`;
}
if (!item.source_exists) {
_ += `        <span moderation-missing>kaynak bulunamadı</span>\n`;
}
_ += `    </div>\n`;
_ += `    <div flex-x gap wrap moderation-actions>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Moderation.Set(${ item.id },'reviewing')">İncelemede</button>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Moderation.Set(${ item.id },'resolved')">Çözüldü</button>\n`;
_ += `      <button type="button" class="em-btn em-btn--ghost em-btn--sm" onclick="App.Moderation.Set(${ item.id },'rejected')">Reddet</button>\n`;
_ += `    </div>\n`;
_ += `  </article>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/NotFound/NotFound.html
$Rendex["NotFound"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["NotFound"];
let _ = "";

;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/NotFound/NotFound.html -> #GoNotFound 
$Rendex["#GoNotFound"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["#GoNotFound"];
let _ = "";
_ += `  <div class="em-404" role="region" aria-labelledby="hata-baslik">\n`;
_ += `    <div class="em-404__kod" aria-label="404 hata kodu">404</div>\n`;
_ += `    <div class="em-404__metin-grubu">\n`;
_ += `      <h1 id="hata-baslik" class="em-404__baslik">Aradığın sayfa bulunamadı</h1>\n`;
_ += `      <p class="em-404__metin">\n`;
_ += `        Bağlantı değişmiş, taşınmış ya da yanlış yazılmış olabilir. Topluluklara ve\n`;
_ += `        kanallara geri dönmek için ana sayfaya gidebilirsin.\n`;
_ += `      </p>\n`;
_ += `    </div>\n`;
_ += `    <a class="em-btn em-btn--primary" href="/">\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-house"/></svg>\n`;
_ += `      Ana Sayfaya Dön\n`;
_ += `    </a>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Home/User.Home.html
$Rendex["User.Home"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["User.Home"];
let _ = "";
_ += `<style css>\n`;

_ += `[user-social-accounts]{\n`;
_ += `  x-border-top: 1px solid #8882;\n`;
_ += `  x-border-bottom: 1px solid #8882;\n`;
_ += `  padding-top: .5em;\n`;
_ += `  padding-bottom: .5em;\n`;
_ += `  display: flex;\n`;
_ += `  gap: .32em;\n`;
_ += `  flex-wrap: wrap;\n`;
_ += `}\n`;
_ += `[user-social-accounts]:empty{\n`;
_ += `  display:none;\n`;
_ += `}\n`;
_ += `[user-social-account]{\n`;
_ += `  border-radius: .5em;\n`;
_ += `  border-radius: 5em;\n`;
_ += `  display: inline-flex;\n`;
_ += `  overflow: hidden;\n`;
_ += `  font-size: 2em;\n`;
_ += `  margin-right:.05em;\n`;
_ += `  position:relative;\n`;
_ += `  --color:white;\n`;
_ += `  color: var(--color);\n`;
_ += `}\n`;
_ += `[user-social-account]:not(.loading-box):before{\n`;
_ += `  content: "";\n`;
_ += `  background: var(--color);\n`;
_ += `  width: 96%;\n`;
_ += `  height: 96%;\n`;
_ += `  position: absolute;\n`;
_ += `  z-index: -1;\n`;
_ += `  border-radius: 100%;\n`;
_ += `  left: 2%;\n`;
_ += `  top: 2%;\n`;
_ += `}\n`;

_ += `[user-social-account="instagram"] {color: #E1306C;}\n`;
_ += `[user-social-account="x"],\n`;
_ += `[user-social-account="social_x"] {color: var(--front);}\n`;
_ += `[user-social-account="youtube"] {color: #FF0000;}\n`;
_ += `[user-social-account="tiktok"] {color: #FF0050;}\n`;
_ += `[user-social-account="kick"] {color: #53FC18;  --color:black;}\n`;
_ += `[user-social-account="twitch"] {color: #9146FF;}\n`;
_ += `[user-social-account="steam"] {color: #1B2838;}\n`;
_ += `[user-social-account="github"] {color: #333333;}\n`;
_ += `[user-social-account="linkedin"] {color: #0077B5;}\n`;
_ += `[user-social-account="website"] {color: #06BEB6;}\n`;


_ += `</style>\n`;

_ += `<style>\n`;
_ += `  [user-page-header]{\n`;
_ += `    overflow: hidden;\n`;
_ += `    border-radius: .8em;\n`;
_ += `    background: #ffffff08;\n`;
_ += `    outline: 1px solid #8882;\n`;
_ += `  }\n`;
_ += `  [user-page-banner]{\n`;
_ += `    width: 100%;\n`;
_ += `    aspect-ratio: 17 / 6;\n`;
_ += `    max-height: 260px;\n`;
_ += `    background: linear-gradient(120deg, var(--primary, #F3B335), color-mix(in srgb, var(--primary, #F3B335) 55%, #000));\n`;
_ += `    background-size: cover;\n`;
_ += `    background-repeat: no-repeat;\n`;
_ += `    background-position: center;\n`;
_ += `  }\n`;
_ += `  [user-page-user-row]{\n`;
_ += `    padding: 0 1em 1em;\n`;
_ += `    flex-wrap: wrap;\n`;
_ += `    align-items: flex-end;\n`;
_ += `  }\n`;
_ += `  [user-page-user-row] > [favicon]{\n`;
_ += `    margin-top: -2.2em;\n`;
_ += `  }\n`;
_ += `  [user-page-user-row] [favicon] img{\n`;
_ += `    width: 100%;\n`;
_ += `    height: 100%;\n`;
_ += `    box-sizing: border-box;\n`;
_ += `    border: 4px solid var(--back, #131210);\n`;
_ += `    border-radius: 50%;\n`;
_ += `    background: var(--back, #131210);\n`;
_ += `    object-fit: cover;\n`;
_ += `  }\n`;

_ += `  /* Stitch tasarim sistemi: profil bolumleri */\n`;
_ += `  .em-bolum-satir{ gap: 12px; }\n`;
_ += `  .em-bolum-baslik{\n`;
_ += `    font-family: "Space Grotesk", sans-serif;\n`;
_ += `    font-size: var(--text-title-lg, 20px);\n`;
_ += `    font-weight: 600;\n`;
_ += `  }\n`;
_ += `  .em-sunucu-satiri{\n`;
_ += `    display: flex; align-items: center; gap: 12px;\n`;
_ += `    padding: 12px;\n`;
_ += `    border-radius: var(--radius-md, 12px);\n`;
_ += `    background: var(--surface-1, #1A1815);\n`;
_ += `    border: 1px solid var(--border, #2C2924);\n`;
_ += `    color: inherit; text-decoration: none;\n`;
_ += `  }\n`;
_ += `  .em-sunucu-satiri:hover{ border-color: var(--border-strong, #413D36); }\n`;
_ += `  .em-sunucu-satiri__ikon{\n`;
_ += `    width: 44px; height: 44px; flex: none;\n`;
_ += `    border-radius: var(--radius-sm, 8px);\n`;
_ += `    background: var(--surface-3, #2A2621);\n`;
_ += `    display: flex; align-items: center; justify-content: center;\n`;
_ += `    overflow: hidden;\n`;
_ += `  }\n`;
_ += `  .em-sunucu-satiri__ikon img{ width: 100%; height: 100%; object-fit: cover; }\n`;
_ += `  .em-sunucu-satiri__ad{ font-weight: 600; font-size: var(--text-body-md, 14px); }\n`;

_ += `  [user-social-accounts]{\n`;
_ += `    border-top: 1px solid var(--border, #2C2924);\n`;
_ += `    padding-top: 12px;\n`;
_ += `  }\n`;
_ += `  [user-social-account]{\n`;
_ += `    width: 40px; height: 40px;\n`;
_ += `    font-size: 1.4em;\n`;
_ += `    background: var(--surface-2, #211E1A);\n`;
_ += `    border: 1px solid var(--border, #2C2924);\n`;
_ += `    border-radius: var(--radius-sm, 8px);\n`;
_ += `  }\n`;
_ += `</style>\n`;


_ += `<div page="user" style="padding-top:2em;padding-left: 1em;padding-right: 1em;padding-bottom:2em;width:100%;max-width:36em;margin:0 auto;align-self:center;" flex-y gap>\n`;
_ += `  <div book="user" flex-y user-page-header>\n`;
_ += `    <div user-page-banner\n`;
_ += `      (on)="#user.background -> this.style.backgroundImage = value ? 'url(' + Components.CdnUrl(value, {w:960,h:339,q:80}) + ')' : '';"\n`;
_ += `    ></div>\n`;
_ += `    <div flex-x center gap user-page-user-row>\n`;
_ += `      <div favicon style="font-size:4.5em;">\n`;
_ += `        <img user-page-avatar\n`;
_ += `          (on)="#user.image -> this.src = Components.DefaultAvatar($Base.get('#user.nick'), value);"\n`;
_ += `          onerror="this.onerror=null;this.src=Components.DefaultAvatar($Base.get('#user.nick'),'')"\n`;
_ += `        >\n`;
_ += `      </div>\n`;
_ += `      <div flex-y space style="font-size:1.25em;min-width:0">\n`;
_ += `        <div flex-x center gap-1>\n`;
_ += `          <div set-html="#user.name" style="font-weight:bold;"></div>\n`;
_ += `          <div set-tp-badge="#user.badges"></div>\n`;
_ += `        </div>\n`;
_ += `        <div flex-x center gap-1 muted>\n`;
_ += `          <div flex-x center>\n`;
_ += `            @<div set-html="#user.nick"></div>\n`;
_ += `          </div>\n`;
_ += `          <div flex-x center>\n`;
_ += `            #<div set-html="#user.id"></div>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `      <div flex-cy>\n`;
_ += `        <div icon-button down documenter-icon="more" aria-label="Kullanıcı işlemleri"\n`;
_ += `          hide-user-0\n`;
_ += `          onclick="$Base.set('#user',$Base.get('#user'));Components.Book.show(this,ContextMenu.UserAction);"\n`;
_ += `        ></div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;

_ += `  <div user-social-accounts>\n`;
 $_ = $_ || {}
 let socials = ["social_instagram","social_x","social_youtube","social_tiktok","social_kick","social_twitch","social_github","social_steam","social_linkedin","social_website"]
for (let [$i , $social ] of Object.entries(socials )) {
if ( $_[$social] ) {
_ += `        <a down user-social-account="${ $social.split('_')[1] }" href="${ App.Header.socialLinkStarts[$social.split('_')[1]] }${ $_[$social] }" target="_blank" rel="noopener noreferrer" flex-x center gap>\n`;
_ += `          <div documenter-icon="${ $social.split('_')[1] }"></div>\n`;
_ += `        </a>\n`;
}
}
if ( $_["social_instagram"]==null ) {
_ += `      <div down class="loading-box" user-social-account flex-x center gap style="color: transparent !important;">\n`;
_ += `        <div documenter-icon="instagram"></div>\n`;
_ += `      </div>\n`;
_ += `      <div down class="loading-box" user-social-account flex-x center gap style="color: transparent !important;">\n`;
_ += `        <div documenter-icon="instagram"></div>\n`;
_ += `      </div>\n`;
_ += `      <div down class="loading-box" user-social-account flex-x center gap style="color: transparent !important;">\n`;
_ += `        <div documenter-icon="instagram"></div>\n`;
_ += `      </div>\n`;
_ += `      <div down class="loading-box" user-social-account flex-x center gap style="color: transparent !important;">\n`;
_ += `        <div documenter-icon="instagram"></div>\n`;
_ += `      </div>\n`;
}
_ += `  </div>\n`;

if ( $_.about_me ) {
_ += `    <div muted>${ Lang('user about') }</div>\n`;
_ += `    <div markdown>${ $_['about_me'] }</div>\n`;
}

 Route.api({api:"/!api/user/groups",data:{owner_id: $_.id },setify:'#user_groups' })
_ += `  <div $set="#user_groups" $rendex="User.Home_Groups">\n`;
_ += `    <div muted flex-x center gap>\n`;
_ += `      ${ Lang('user groups') }\n`;
_ += `    </div>\n`;
_ += `    <div over class="loading-box" padding style="margin-bottom:.25em;">Test</div>\n`;
_ += `    <div over class="loading-box" padding style="margin-bottom:.25em;">Test</div>\n`;
_ += `    <div over class="loading-box" padding style="margin-bottom:.25em;">Test</div>\n`;
_ += `    <div over class="loading-box" padding style="margin-bottom:.25em;">Test</div>\n`;
_ += `  </div>\n`;

_ += `</div>\n`;






































;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Home/User.Home.html -> ContextMenuUserAction 
$Rendex["ContextMenuUserAction"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuUserAction"];
let _ = "";
_ += `  <div id="context-menu-user-action" class="context-menu" role="menu" aria-label="Kullanıcı işlemleri" $set="#user" $rendex="ContextMenuUserAction_Content">\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Home/User.Home.html -> ContextMenuUserAction_Content 
$Rendex["ContextMenuUserAction_Content"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuUserAction_Content"];
let _ = "";
_ += `  ${ $Rendex['User.Menu']($Base.get('#user')) }\n`;
_ += `  <div class="context-menu-separator"></div>\n`;
_ += `  <div class="context-menu-item" onclick="Components.Book.hide();$Rendex['Send_Turbo_To_User']()">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-em-turbo"/></svg>\n`;
_ += `    ${ Lang('send turbo') }\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Home/User.Home.html -> User.Home_Groups 
$Rendex["User.Home_Groups"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["User.Home_Groups"];
let _ = "";
_ += `  <div flex-y gap>\n`;
_ += `    <div flex-x center class="em-bolum-satir">\n`;
_ += `      <div class="em-bolum-baslik">${ Lang('user groups') }</div>\n`;
_ += `      <div space></div>\n`;
_ += `      <div muted style="font-size:12px;">${ Object.keys($Base.get('#user_groups',{})).length } sunucu</div>\n`;
_ += `    </div>\n`;
_ += `    <div flex-y gap-1>\n`;
for (let [$i , $group ] of Object.entries($Base.get('#user_groups',{}))) {
_ += `        <a class="em-sunucu-satiri" href="/${ $group.nick }">\n`;
_ += `          <span class="em-sunucu-satiri__ikon">\n`;
_ += `            <img src="${ Components.CdnUrl($group.image || '', {w:64,q:80}) || '/_logo.svg' }" onerror="this.src='/_logo.svg'" alt="">\n`;
_ += `          </span>\n`;
_ += `          <span class="em-sunucu-satiri__ad">${ $group.name }</span>\n`;
_ += `          <div space></div>\n`;
_ += `          <svg class="em-icon em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-right"/></svg>\n`;
_ += `        </a>\n`;
}
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Home/User.Home.html -> Send_Turbo_To_User 
$Rendex["Send_Turbo_To_User"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Send_Turbo_To_User"];
let _ = "";
_ += `  <div flex-x center gap>\n`;
_ += `    <div favicon style="font-size:4.5em;">\n`;
_ += `      <img $src="user.image" src="${ $Base.get('#user.image') }">\n`;
_ += `    </div>\n`;
_ += `    <div flex-y space style="font-size:1.25em">\n`;
_ += `      <div flex-x center gap-1>\n`;
_ += `        <div $html="user.name" style="font-weight:bold;">${ $Base.get('#user.name') }</div>\n`;
_ += `        <div tp-badge="${ $Base.get('#user.badges') }"></div>\n`;
_ += `      </div>\n`;
_ += `      <div flex-x center gap-1 muted>\n`;
_ += `        <div flex-x center>\n`;
_ += `          @<div>${ $Base.get('#user.nick') }</div>\n`;
_ += `        </div>\n`;
_ += `        <div flex-x center>\n`;
_ += `          #<div>${ $Base.get('#user.id') }</div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `  <br>\n`;
_ += `  <topluyo-form api="/!api/turbo/transfer" flex-y gap>\n`;
_ += `    <input type="number" name="user_id" value="${ $Base.get('#user.id') }" style="display:none;">\n`;
_ += `    <div flex-x gap center>\n`;
_ += `      <input name="quantity" type="number" min="0.01" step="0.01" value="0.01">\n`;
_ += `      TURBO\n`;
_ += `    </div>\n`;
_ += `    <input type="text" name="message" placeholder="${ Lang('write your message') }">\n`;
_ += `    <div button topluyo-modal-confirm-button>${ Lang('send turbo') }</div>    \n`;
_ += `  </topluyo-form>\n`;
_ += `  <br>\n`;
 Components.Question.info({title:Lang('send turbo'),text:_,footer:""})
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Home/User.Home.html -> /@_/transfer 
$Rendex["/@_/transfer"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["/@_/transfer"];
let _ = "";
_ += `  <div flex-x center gap>\n`;
_ += `    <div favicon style="font-size:4.5em;">\n`;
_ += `      <img $src="user.image" src="${ $Base.get('#user.image') }">\n`;
_ += `    </div>\n`;
_ += `    <div flex-y space style="font-size:1.25em">\n`;
_ += `      <div flex-x center gap-1>\n`;
_ += `        <div $html="user.name" style="font-weight:bold;">${ $Base.get('#user.name') }</div>\n`;
_ += `        <div tp-badge="${ $Base.get('#user.badges') }"></div>\n`;
_ += `      </div>\n`;
_ += `      <div flex-x center gap-1 muted>\n`;
_ += `        <div flex-x center>\n`;
_ += `          @<div>${ $Base.get('#user.nick') }</div>\n`;
_ += `        </div>\n`;
_ += `        <div flex-x center>\n`;
_ += `          #<div>${ $Base.get('#user.id') }</div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `  <br>\n`;
_ += `  <topluyo-form api="/!api/turbo/transfer" flex-y gap>\n`;
_ += `    <input type="number" name="user_id" value="${ $Base.get('#user.id') }" style="display:none;">\n`;
_ += `    <div flex-x gap center>\n`;
_ += `      <input name="quantity" type="number" min="0.01" step="0.01" value="0.01">\n`;
_ += `      TURBO\n`;
_ += `    </div>\n`;
_ += `    <input type="text" name="message" placeholder="${ Lang('write your message') }">\n`;
_ += `    <div button topluyo-modal-confirm-button>${ Lang('send turbo') }</div>    \n`;
_ += `  </topluyo-form>\n`;
_ += `  <br>\n`;
 Components.Question.info({title:Lang('send turbo'),text:_,footer:""})
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Home/User.Home.html -> #GoUser 
$Rendex["#GoUser"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["#GoUser"];
let _ = "";
_ += `<div style="padding-top:2em;padding-left: 1em;padding-right: 1em;max-width: 100%;width:36em;margin:auto;" flex-y gap>\n`;
_ += `  <div flex-x center gap>\n`;
_ += `    <div favicon style="font-size:4.5em;">\n`;
_ += `      <img src="${ $_.image }">\n`;
_ += `    </div>\n`;
_ += `    <div flex-y space style="font-size:1.25em">\n`;
_ += `      <div flex-x center gap-1>\n`;
_ += `        <div style="font-weight:bold;">${ $_.name }</div>\n`;
_ += `        <div tp-badge="${ $_.badges }"></div>\n`;
_ += `      </div>\n`;
_ += `      <div flex-x center gap-1 muted>\n`;
_ += `        <div flex-x center>\n`;
_ += `          @<div>${ $_.nick }</div>\n`;
_ += `        </div>\n`;
_ += `        <div flex-x center>\n`;
_ += `          #<div>${ $_.id }</div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div flex-cy>\n`;
_ += `      <div icon-button down documenter-icon="more" aria-label="Kullanıcı işlemleri"\n`;
_ += `        hide-user-0\n`;
_ += `        onclick="$Base.set('#user',$Base.get('#user'));Components.Book.show(this,ContextMenu.UserAction);"\n`;
_ += `      ></div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `  <div user-social-accounts>\n`;
 let _socialLinkStarts = {"instagram" : "https://instagram.com/","x"         : "https://x.com/","youtube"   : "https://youtube.com/@","tiktok"    : "https://tiktok.com/@","kick"      : "https://kick.com/","twitch"    : "https://twitch.tv/","steam"     : "","github"    : "https://github.com/","linkedin"  : "","website"   : ""}
 let socials = ["social_instagram","social_x","social_youtube","social_tiktok","social_kick","social_twitch","social_github","social_steam","social_linkedin","social_website"]
for (let [$i , $social ] of Object.entries(socials )) {
if ( $_[$social] ) {
_ += `        <a down user-social-account="${ $social.split('_')[1] }" href="${ _socialLinkStarts[$social.split('_')[1]] }${ $_[$social] }" target="_blank" rel="noopener noreferrer" flex-x center gap>\n`;
_ += `          <div documenter-icon="${ $social.split('_')[1] }"></div>\n`;
_ += `        </a>\n`;
}
}
_ += `  </div>\n`;
if ( $_.about_me ) {
_ += `    <div muted>${ Lang('user about') }</div>\n`;
_ += `    <div>${ $_['about_me'] }</div>\n`;
}
_ += `</div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Home/xContextMenuUserAction.html
$Rendex["xContextMenuUserAction"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["xContextMenuUserAction"];
let _ = "";
_ += `<div id="context-menu-user-action" class="context-menu" $set="#user" $rendex="ContextMenuUserAction_Content">\n`;

_ += `</div>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Home/xContextMenuUserAction_Content.html
$Rendex["xContextMenuUserAction_Content"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["xContextMenuUserAction_Content"];
let _ = "";
_ += `<div class="context-menu-item" onclick="Components.Book.hide();$Rendex['Footer.Message.Panel.Preview'].Show($Base.get('#user.id'))">\n`;
_ += `  <div documenter-icon="email"></div>\n`;
_ += `  ${ Lang('send message') }\n`;
_ += `</div>\n`;


 let accept    = $Base.get("friends."+$Base.get("#user.id")+".accept",-1)
 let direction = $Base.get("friends."+$Base.get("#user.id")+".direction",-1)
if (accept==-1) {
_ += `  <div class="context-menu-item" \n`;
_ += `    onclick="Route.api({api:'/!api/friend/add',data:{user_id:$Base.get('#user.id')}}).then(e=>{documenter.alert.status(e)});Components.Book.hide();">\n`;
_ += `    <div documenter-icon="user"></div>\n`;
_ += `    ${ Lang('add friend') }\n`;
_ += `  </div>\n`;
} else if ( accept==0 && direction==1 ) {
_ += `  <div class="context-menu-item" auto-color="#FF0000" style="color:var(--color);"\n`;
_ += `    onclick="Route.api({api:'/!api/friend/del',data:{user_id:$Base.get('#user.id')}}).then(e=>{documenter.alert.status(e)});Components.Book.hide();">\n`;
_ += `    <div documenter-icon="times"></div>\n`;
_ += `    ${ Lang('cancel add request') }\n`;
_ += `  </div>\n`;
} else if (accept==0 && direction==-1) {
_ += `<div class="context-menu-item" \n`;
_ += `  onclick="Route.api({api:'/!api/friend/add',data:{user_id:$Base.get('#user.id')}}).then(e=>{documenter.alert.status(e)});Components.Book.hide();">\n`;
_ += `  <div documenter-icon="user"></div>\n`;
_ += `  ${ Lang('accept friend') }\n`;
_ += `</div>\n`;
} else if (accept==1) {
_ += `  <div class="context-menu-item" \n`;
_ += `    onclick="Route.api({api:'/!api/friend/del',data:{user_id:$Base.get('#user.id')}}).then(e=>{documenter.alert.status(e)});Components.Book.hide();">\n`;
_ += `    <div documenter-icon="user"></div>\n`;
_ += `    ${ Lang('remove friend') }\n`;
_ += `  </div>\n`;
}



if (!$Base.get('blocked.'+$Base.get('#user.id'))) {
_ += `  <div class="context-menu-item" style="color:#D22" \n`;
_ += `    onclick="Components.Question.alert.action({\n`;
_ += `      title: Lang('are you sure?'),\n`;
_ += `      text : Lang('are you sure block $0?', $Base.get('#user.name') ) ,\n`;
_ += `      button: Lang('block'),\n`;
_ += `      api: '/!api/user/block',\n`;
_ += `      data: { 'user_id': parseInt($Base.get('#user.id')) }\n`;
_ += `    });Components.Book.hide()"\n`;
_ += `  >\n`;
_ += `    <div documenter-icon="times"></div>\n`;
_ += `    ${ Lang('block this user') }\n`;
_ += `  </div>\n`;
}

if ( $Base.get('blocked.'+$Base.get('#user.id')) ) {
_ += `  <div class="context-menu-item" style="color:#D22" \n`;
_ += `    onclick="Components.Question.alert.action({\n`;
_ += `      title: Lang('are you sure?'),\n`;
_ += `      text : Lang('are you sure unblock $0?', $Base.get('#user.name') ) ,\n`;
_ += `      button: Lang('unblock'),\n`;
_ += `      api: '/!api/user/unblock',\n`;
_ += `      data: { 'user_id': parseInt($Base.get('#user.id')) }\n`;
_ += `    });Components.Book.hide()"\n`;
_ += `  >\n`;
_ += `    <div documenter-icon="times"></div>\n`;
_ += `    ${ Lang('unblock this user') }\n`;
_ += `  </div>\n`;
}
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Home/xUser.Home_Groups.html
$Rendex["xUser.Home_Groups"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["xUser.Home_Groups"];
let _ = "";
_ += `<div flex-y>\n`;
_ += `  <div muted>${ Lang('user groups') }</div>\n`;
for (let [$i , $group ] of Object.entries($Base.get('#user_groups',{}))) {
_ += `    <div padding over flex-x center gap href="/${ $group.nick }">\n`;
_ += `      <img src="${ $group.image }" favicon style="font-size:2em">\n`;
_ += `      <div>${ $group.name }</div>\n`;
_ += `      <div space></div>\n`;
_ += `    </div>\n`;
}
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Menu/User.Menu.html
$Rendex["User.Menu"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["User.Menu"];
let _ = "";

















































;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Menu/User.Menu.html -> User.Menu.Header 
$Rendex["User.Menu.Header"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["User.Menu.Header"];
let _ = "";
_ += `  <div user-menu-header flex-x center gap>\n`;
_ += `    <img src="${ $_['image'] }" />\n`;
_ += `    <div flex-y style="min-width:0;line-height:1.2;">\n`;
_ += `      <b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ $_['name'] }</b>\n`;
_ += `      <div muted style="font-size:.8em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ '@' + $_['nick'] }</div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Menu/User.Menu.html -> User.Profile.Card 
$Rendex["User.Profile.Card"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["User.Profile.Card"];
let _ = "";
 let u = $_ || {}
 let badges = String(u.badges || '').split(',').filter(e => e.trim())
 let bannerUrl = Components.CdnUrl(u.background || '', {w:600,h:212,q:80})
_ += `  <div user-profile-card flex-y>\n`;
_ += `    <div user-profile-banner style="${ bannerUrl ? 'background-image:url(' + bannerUrl + ')' : '' }">\n`;
_ += `      <button type="button" class="em-popup-kapat" aria-label="Kullanıcı menüsünü kapat" onclick="Components.Book.hide()">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-x"/></svg>\n`;
_ += `      </button>\n`;
_ += `    </div>\n`;
_ += `    <div user-profile-card-body flex-y gap>\n`;
_ += `      <div class="user-profile-card-id" user-profile-card-id>\n`;
_ += `        <img user-profile-avatar src="${ Components.DefaultAvatar(u.id, u.image) }" onerror="this.src='/_logo.svg'" alt=""/>\n`;
_ += `        <button type="button" class="em-btn em-btn--primary em-btn--sm user-profile-edit" user-profile-edit\n`;
_ += `          onclick="Components.Book.hide();Components.Modal({title:Lang('settings'),text:$Rendex['Form.Profile'](),button:false})">\n`;
_ += `          <svg class="em-icon em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-pencil"/></svg>\n`;
_ += `          Profili Düzenle\n`;
_ += `        </button>\n`;
_ += `      </div>\n`;
_ += `      <div class="user-profile-name-block" user-profile-name-block onclick="Route.go('/@${ u.nick }');Components.Book.hide()">\n`;
_ += `        <b user-profile-name>${ u.name }</b>\n`;
_ += `        <div class="user-profile-nick" user-profile-nick>${ '@' + u.nick } · #${ u.id }</div>\n`;
_ += `      </div>\n`;
if (badges.length) {
_ += `        <div user-profile-badges flex-x gap>\n`;
for (let [$i , $badge] of Object.entries(badges )) {
_ += `            <span user-profile-badge>${ $badge.trim() }</span>\n`;
}
_ += `        </div>\n`;
}
if (u.about_me) {
_ += `        <div user-profile-about>${ u.about_me }</div>\n`;
}
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Menu/User.Menu.html -> User.Menu 
$Rendex["User.Menu"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["User.Menu"];
let _ = "";
 let target = $_ || {}
 if(typeof App != 'undefined' && App.Menu) App.Menu.Target = target
 let isMe = target.id != null && String(target.id) === String($Base.get('user.id'))
 let accept = $Base.get("friends."+target.id+".accept",-1)
 let direction = $Base.get("friends."+target.id+".direction",-1)
 let blocked = !!$Base.get('blocked.'+target.id)
_ += `  <div class="context-menu-item" onclick="Components.Book.hide();Route.go('/@'+App.Menu.Target.nick)">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-round"/></svg>\n`;
_ += `    ${ Lang('profile') }\n`;
_ += `  </div>\n`;
if (!isMe) {
_ += `  <div class="context-menu-item" onclick="Components.Book.hide();App.Mention(App.Menu.Target.nick)">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-at-sign"/></svg>\n`;
_ += `    ${ Lang('mention') }\n`;
_ += `  </div>\n`;
}
if (!isMe) {
_ += `  <div class="context-menu-item" onclick="Components.Book.hide();$Rendex['Footer.Message.Panel.Preview'].Show(App.Menu.Target.id)">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-mail"/></svg>\n`;
_ += `    ${ Lang('send message') }\n`;
_ += `  </div>\n`;
}
if (!isMe) {
_ += `  <div class="context-menu-item" onclick="Components.Book.hide();App.Menu.Note(App.Menu.Target.id)">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-pencil"/></svg>\n`;
_ += `    ${ Lang('note') }\n`;
_ += `    <space></space>\n`;
_ += `    <span menu-dot user-menu-note-dot="${ App.Menu.NoteGet(App.Menu.Target.id) ? '1' : '0' }"></span>\n`;
_ += `  </div>\n`;
}
_ += `  <div class="context-menu-separator"></div>\n`;
_ += `  <div class="context-menu-item" menu-rendex="User.Menu.Apps" onclick="App.Menu.Toggle(this)">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-wrench"/></svg>\n`;
_ += `    ${ Lang('apps') }\n`;
_ += `    <space></space>\n`;
_ += `    <span menu-arrow><svg class="em-icon em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-right"/></svg></span>\n`;
_ += `  </div>\n`;
_ += `  <div class="context-menu-submenu" hidden></div>\n`;
if (!isMe) {
_ += `  <div class="context-menu-item" menu-rendex="User.Menu.Groups" menu-param="${ target.id }" onclick="App.Menu.Toggle(this)">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-plus"/></svg>\n`;
_ += `    ${ Lang('invite to server') }\n`;
_ += `    <space></space>\n`;
_ += `    <span menu-arrow><svg class="em-icon em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-right"/></svg></span>\n`;
_ += `  </div>\n`;
_ += `  <div class="context-menu-submenu" hidden></div>\n`;
}
if (!isMe) {
if (accept==-1) {
_ += `      <div class="context-menu-item" onclick="Route.api({api:'/!api/friend/add',data:{user_id:App.Menu.Target.id}}).then(e=>{documenter.alert.status(e)});Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-plus"/></svg>\n`;
_ += `        ${ Lang('add friend') }\n`;
_ += `      </div>\n`;
} else if (accept==0 && direction==1) {
_ += `      <div class="context-menu-item" onclick="Route.api({api:'/!api/friend/del',data:{user_id:App.Menu.Target.id}}).then(e=>{documenter.alert.status(e)});Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-x"/></svg>\n`;
_ += `        ${ Lang('cancel add request') }\n`;
_ += `      </div>\n`;
} else if (accept==0 && direction==-1) {
_ += `      <div class="context-menu-item" onclick="Route.api({api:'/!api/friend/add',data:{user_id:App.Menu.Target.id}}).then(e=>{documenter.alert.status(e)});Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-plus"/></svg>\n`;
_ += `        ${ Lang('accept friend') }\n`;
_ += `      </div>\n`;
} else if (accept==1) {
_ += `      <div class="context-menu-item" onclick="Route.api({api:'/!api/friend/del',data:{user_id:App.Menu.Target.id}}).then(e=>{documenter.alert.status(e)});Components.Book.hide();">\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-round"/></svg>\n`;
_ += `        ${ Lang('remove friend') }\n`;
_ += `      </div>\n`;
}
}
if (!isMe) {
_ += `  <div class="context-menu-item" onclick="App.Menu.Ignore(App.Menu.Target.id, this);Components.Book.hide();">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-eye-lock"/></svg>\n`;
_ += `    <span user-menu-ignore-text="${ App.Menu.Ignored(App.Menu.Target.id) ? '1' : '0' }">${ App.Menu.Ignored(App.Menu.Target.id) ? Lang('stop ignoring') : Lang('ignore') }</span>\n`;
_ += `  </div>\n`;
}
if (!isMe) {
if (!blocked) {
_ += `    <div class="context-menu-item" style="color:#D22" onclick="Components.Question.alert.action({title:Lang('are you sure?'),text:Lang('are you sure block $0?', App.Menu.Target.name),button:Lang('block'),api:'/!api/user/block',data:{user_id:App.Menu.Target.id}});Components.Book.hide()">\n`;
_ += `      <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-ban"/></svg>\n`;
_ += `      ${ Lang('block this user') }\n`;
_ += `    </div>\n`;
} else {
_ += `    <div class="context-menu-item" style="color:#D22" onclick="Components.Question.alert.action({title:Lang('are you sure?'),text:Lang('are you sure unblock $0?', App.Menu.Target.name),button:Lang('unblock'),api:'/!api/user/unblock',data:{user_id:App.Menu.Target.id}});Components.Book.hide()">\n`;
_ += `      <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-ban"/></svg>\n`;
_ += `      ${ Lang('unblock this user') }\n`;
_ += `    </div>\n`;
}
}
if (Route.group_id) {
_ += `  <div class="context-menu-item" menu-rendex="User.Menu.Roles" menu-param="${ target.id }" onclick="App.Menu.Toggle(this)">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-shield"/></svg>\n`;
_ += `    ${ Lang('roles') }\n`;
_ += `    <space></space>\n`;
_ += `    <span menu-arrow><svg class="em-icon em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-chevron-right"/></svg></span>\n`;
_ += `  </div>\n`;
_ += `  <div class="context-menu-submenu" hidden></div>\n`;
}
if ($Base.get('user.is_moderator')) {
_ += `  <div class="context-menu-item" onclick="Components.Book.hide();App.Moderation.Open()">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-shield"/></svg>\n`;
_ += `    Moderasyon\n`;
_ += `  </div>\n`;
}
if ($Base.get('user.is_admin')) {
_ += `  <div class="context-menu-item" onclick="Components.Book.hide();App.Admin.Open()">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-settings"/></svg>\n`;
_ += `    Yönetim\n`;
_ += `  </div>\n`;
}
_ += `  <div class="context-menu-item" onclick="Copier(String(App.Menu.Target.id));documenter.alert(Lang('copied'))">\n`;
_ += `    <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg>\n`;
_ += `    ${ Lang('copy user id') }\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Menu/User.Menu.html -> User.Menu.Apps 
$Rendex["User.Menu.Apps"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["User.Menu.Apps"];
let _ = "";
for (let [$i , $app] of Object.entries($Base.get('$app_library',{}) )) {
_ += `    <div class="context-menu-item" onclick="App.Market.show($Base.get('$app_library.${ $app['id'] }'));Components.Book.hide();">\n`;
_ += `      <img src="${ $app['image'] }" style="width:1.4em;height:1.4em;border-radius:.3em;object-fit:cover;"/>\n`;
_ += `      ${ $app['name'] }\n`;
_ += `    </div>\n`;
}
if (Object.keys($Base.get('$app_library',{})).length==0) {
_ += `    <div class="context-menu-item" style="opacity:.5;pointer-events:none;">\n`;
_ += `      ${ Lang('no app installed') }\n`;
_ += `    </div>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Menu/User.Menu.html -> User.Menu.Roles 
$Rendex["User.Menu.Roles"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["User.Menu.Roles"];
let _ = "";
 let group_id = Route.group_id
 let role_ids = String($Base.get('groups.'+group_id+'.$member.'+$_1+'.role_ids','')).split(',')
 let roles = Object.values($Base.get('groups.'+group_id+'.$role',{})).filter(r=>role_ids.includes(String(r.id)))
for (let [$i , $role] of Object.entries(roles )) {
_ += `    <div class="context-menu-item" style="pointer-events:none;">\n`;
_ += `      <span style="width:.9em;height:.9em;border-radius:50%;background:${ $role['color'] };flex:0 0 auto;"></span>\n`;
_ += `      ${ $role['name'] }\n`;
_ += `    </div>\n`;
}
if (roles.length==0) {
_ += `    <div class="context-menu-item" style="opacity:.5;pointer-events:none;">\n`;
_ += `      ${ Lang('no role') }\n`;
_ += `    </div>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Main/User.Menu/User.Menu.html -> User.Menu.Groups 
$Rendex["User.Menu.Groups"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["User.Menu.Groups"];
let _ = "";
for (let [$i , $group] of Object.entries($Base.get('mygroups',{}) )) {
_ += `    <div class="context-menu-item" onclick="App.Menu.Invite(${ $_1 }, ${ $group['id'] })">\n`;
_ += `      <img src="${ Components.CdnUrl($group['image'] || '', {w:64,q:80}) || '/_logo.svg' }" onerror="this.src='/_logo.svg'" style="width:1.4em;height:1.4em;border-radius:.4em;object-fit:cover;"/>\n`;
_ += `      ${ $group['name'] }\n`;
_ += `    </div>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Form.Publish.html
$Rendex["Form.Publish"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.Publish"];
let _ = "";
_ += `<topluyo-form padding flex-y\n`;
_ += `  api="/!api/market/add" \n`;
_ += `  ondone="\n`;
_ += `    Components.Modal.hide();\n`;
_ += `    Route.go(base('/~market/app/',response.data));\n`;
_ += `  "\n`;
_ += `  onsubmit="console.log('WRITE HERE')" \n`;
_ += `  success-message="${ Lang('role edited') }"\n`;
_ += `>\n`;
_ += `  <input type="number" name="app_id" value="${ $_ ? $_.id : 0 }" style="display:none">\n`;
_ += `  <div flex-x gap-1>\n`;


_ += `    <div flex-y space>  \n`;
_ += `      <div input-placeholder>\n`;
_ += `        <label name="name" aria-label="${ Lang('app name...') }">\n`;
_ += `          <input name="name" placeholder="${ Lang('app name...') }" value="${ $_?$_['name']:'' }">\n`;
_ += `        </label>\n`;
_ += `      </div>\n`;


_ += `      <div flex-y style="align-items: flex-start;">\n`;
_ += `        <div name="app_type_id" style="display: inline-flex;left: .6em;position: relative;top: 0.8em;z-index: 1;background: var(--back);padding: 0 .6em;font-size: .8em;">${ Lang('app type') }</div>\n`;
_ += `        <select name="app_type_id" type="number" style="background: var(--back);width:100%" value="${ $_ ? $_.app_type_id : "" }">\n`;
for (let [$i , $item] of Object.entries(App.Market.Types )) {
if ($i!=0) {
_ += `              <option value="${ $i }">${ Lang($item) }</option>\n`;
}
}
_ += `        </select>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `  </div>\n`;


_ += `  <div flex-y gap-1>\n`;
_ += `    <div></div>\n`;
_ += `    <!--\n`;
_ += `    <div input-placeholder>\n`;
_ += `      <label name="link" aria-label="${ Lang('app link...') }">\n`;
_ += `        <input name="link" placeholder="${ Lang('app link...') }" value="${ $_?$_['link']:'' }">\n`;
_ += `      </label>\n`;
_ += `    </div>\n`;
_ += `    -->\n`;

_ += `    <div input-placeholder>\n`;
_ += `      <label name="description" aria-label="${ Lang('app description...') }">\n`;
_ += `        <textarea name="description" placeholder="${ Lang('app description...') }" style="padding-top:1em;height: 7em;">${ $_?$_.description:"" }</textarea>\n`;
_ += `      </label>\n`;
_ += `    </div>\n`;


_ += `    <div flex-x gap>\n`;
_ += `      <div flex-cy gap>\n`;
_ += `        <div flex-cx>\n`;
_ += `          <img image-selector="app_icon,128,10" favicon down src="${ $_ ? $_.icon : "" }">\n`;
_ += `          <input style="display:none" type="text" name="icon" value="${ $_ ? $_.icon : "" }">\n`;
_ += `        </div>\n`;
_ += `        <label style="width:6em;text-align:center;" muted>${ Lang('app icon') }</label>\n`;
_ += `      </div>\n`;

_ += `      <div flex-cy gap>\n`;
_ += `        <div flex-cx>\n`;
_ += `          <img image-selector="app_image,512,100" favicon down src="${ $_ ? $_.image : "" }">\n`;
_ += `          <input style="display:none" type="text" name="image" value="${ $_ ? $_.image : "" }">\n`;
_ += `        </div>\n`;
_ += `        <label style="width:6em;text-align:center;" muted>${ Lang('app preview image') }</label>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;

_ += `  <div flex-x>\n`;
_ += `    <div space></div>\n`;
_ += `    <div button topluyo-form-confirm-button>${ $_? Lang('update') :  Lang('create') }</div>\n`;
_ += `  </div>\n`;
_ += `</topluyo-form>\n`;
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Form.PublishEdit.html
$Rendex["Form.PublishEdit"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.PublishEdit"];
let _ = "";
_ += `<div tab-panel style="border-top: 1.5px solid var(--light);" type="${ $_ ? $_.app_type_id : "" }">\n`;
_ += `  <div tab-title></div>\n`;
_ += `  <div tab-menus>\n`;
_ += `    <div tab-menu>\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-user-round"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>${ Lang('application') }</div>\n`;
_ += `        <div muted>${ Lang('application name, description, image') }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu>\n`;
_ += `      <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-eye-lock"/></svg>\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>${ Lang('settings') }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-key"/></svg>${ Lang('api keys') }</div>\n`;
_ += `    <div tab-menu><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-check"/></svg>${ Lang('publish') }</div>\n`;
_ += `    <div tab-menu><svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-trash-2"/></svg>${ Lang('delete') }</div>\n`;
_ += `  </div>\n`;
_ += `  <div tab-areas>\n`;

Route.api([{api:"/!api/market/revision/get",data:{app_id:$_.id }, "setify":"#revision" }, {api:"/!api/market/api/get",data:{app_id:$_.id }, "setify":"#revision.app_key" }])

_ += `    <div tab-area $set="#revision" $rendex="Form.PublishEdit_Content">\n`;

_ += `      <div style="height:100%;" loading-box>\n`;

_ += `      </div> \n`;







_ += `    </div>\n`;


_ += `    <div tab-area $set="#revision" $rendex="Form.PublishEdit_Detail">\n`;

_ += `      <div style="height:100%;" loading-box>\n`;

_ += `      </div> \n`;








_ += `    </div>\n`;



_ += `    <div tab-area $set="#revision.app_key" $rendex="Form.PublishEdit_API_KEY">\n`;
_ += `      <div style="height:100%;" loading-box>\n`;

_ += `      </div> \n`;

_ += `    </div>\n`;



_ += `    <div tab-area>\n`;
_ += `      <h2 flex-x center><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-check"/></svg>Yayınlama Kuralları</h2>\n`;
_ += `      <div markdown hide-type-1 hide-type-2 hide-type-3 hide-type-8 hide-type-12>\n`;
_ += `        + Uygulamanızın görselleri olmalıdır.\n`;
_ += `        + Uygulamalarınızda oturum aç, yada üye ol benzeri bir aksiyon yada buton olmamalıdır. TopluyoAPI'lerini kullanarak kullanıcı adı,fotoğraf bilgilerini çekebilirsiniz.\n`;
_ += `        + Uygulamalar github.com/ üzerinde açık kaynak kodlu olmalıdır.\n`;
_ += `        + Uygulama içerisinde herhangi bir şekilde IP Logger olmamalıdır. \n`;
_ += `        + Uygulamada Türk Ceza Kanununda yer alan herhangi bir yasa dışı faaliyet (kumar, bahis ...) olmamalıdır.\n`;
_ += `        + Uygulamada +18 içerikler olmamalıdır.\n`;
_ += `        + Bu şartları sağladığınız taktirde 24-48 saat içinde uygulamanız onaylanacaktır. =)\n`;
_ += `        + Uygulamalarınızı github.com/'dan @topluyo Branch'leyip github pages sayfası olarak ekleyecektir.\n`;
_ += `      </div>\n`;
_ += `      <div markdown show-type-3>\n`;
_ += `        + Verdiğiniz hizmetin açıklama metnini tam olarak yaptığınızdan emin olunuz. \n`;
_ += `        + Kişiler size dm üzeriden ulaşabilecektir.\n`;
_ += `      </div>\n`;
_ += `      <div markdown show-type-8>\n`;
_ += `        + Topluyo'ya hoşgeldiniz hocam, özel derslerinizi topluyo altyapısı ile kullanmanız bizlerin daha iyi hizmet vermemizi sağlayacaktır.\n`;
_ += `        + Güzel bir açıklama metni oluşturunuz.\n`;
_ += `        + Özel ders hizmetiniz 24-48 saat içinde uygulamanız onaylanacaktır. =)\n`;
_ += `      </div>\n`;
_ += `      <div markdown show-type-1>\n`;
_ += `        + Temalarınızı tasarım ilkelerine uyduğunu kontrol ediniz.\n`;
_ += `        + Temalarınızda gereksiz kod satırından ve yük bindirmelerinden kaçınınız.\n`;
_ += `        + Temanız 24-48 saat içinde şartlara uyduğu taktirde onaylanacaktır. =)\n`;
_ += `      </div>\n`;
_ += `      <div markdown show-type-11>\n`;
_ += `        + Botunuzu Markete eklemek için, bot hesabınız üzerinden Markete uygulama yüklemeniz gerekmektedir.\n`;
_ += `      </div>\n`;
_ += `      <div markdown>\n`;
_ += `        + Yayınlama İsteği gönderdikten sonra @mod hesabına DM aracılığıyla bilgi verin.\n`;
_ += `      </div>\n`;

_ += `      <div $set="#revision" $rendex="Form.PublishEdit_Request">\n`;
_ += `        <div loading></div>\n`;
_ += `      </div>\n`;

_ += `    </div>\n`;


_ += `    <div tab-area>\n`;
_ += `      <h2 flex-x center><svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-trash-2"/></svg>${ Lang('delete my app') }</h2>\n`;
_ += `      <div markdown>\n`;
_ += `        + Bu ayar ile uygulamanızı geçici olarak kaldırabilirsiniz.\n`;
_ += `        + Kaldırılmış uygulamalar sadece kendi hesabınızda görünebilir.\n`;
_ += `        + Diğer kullanıcılar market profilinizde uygulamanızı göremez.\n`;
_ += `      </div>\n`;
_ += `      <div flex-x center>\n`;
_ += `        <space></space>\n`;
_ += `        <div button style="min-width:8em;" onclick="\n`;
_ += `          Button.loader(this,Route.api({api:'/!api/market/hide',data:{app_id:  ${ $_.id }  }}).then(e=>{\n`;
_ += `            documenter.alert.status(e);\n`;
_ += `            Components.Modal.hide();\n`;
_ += `          }));\n`;
_ += `        ">\n`;
_ += `          <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-trash-2"/></svg>\n`;
_ += `          ${ Lang('delete') }\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;

_ += `  </div>\n`;
_ += `</div>\n`;





_ += `<style>\n`;
_ += `[type="1"] [hide-type-1],\n`;
_ += `[type="2"] [hide-type-2],\n`;
_ += `[type="3"] [hide-type-3],\n`;
_ += `[type="4"] [hide-type-4],\n`;
_ += `[type="5"] [hide-type-5],\n`;
_ += `[type="6"] [hide-type-6],\n`;
_ += `[type="7"] [hide-type-7],\n`;
_ += `[type="8"] [hide-type-8],\n`;
_ += `[type="9"] [hide-type-9],\n`;
_ += `[type="10"] [hide-type-10],\n`;
_ += `[type="11"] [hide-type-11],\n`;
_ += `[type="12"] [hide-type-12]{\n`;
_ += `  display:none;\n`;
_ += `}\n`;


_ += `/* Its working for only single show type */\n`;
_ += `[type]:not([type="1"]) [show-type-1],\n`;
_ += `[type]:not([type="2"]) [show-type-2],\n`;
_ += `[type]:not([type="3"]) [show-type-3],\n`;
_ += `[type]:not([type="4"]) [show-type-4],\n`;
_ += `[type]:not([type="5"]) [show-type-5],\n`;
_ += `[type]:not([type="6"]) [show-type-6],\n`;
_ += `[type]:not([type="7"]) [show-type-7],\n`;
_ += `[type]:not([type="8"]) [show-type-8],\n`;
_ += `[type]:not([type="9"]) [show-type-9],\n`;
_ += `[type]:not([type="10"]) [show-type-10],\n`;
_ += `[type]:not([type="11"]) [show-type-11],\n`;
_ += `[type]:not([type="12"]) [show-type-12]{\n`;
_ += `  display:none;\n`;
_ += `}\n`;



_ += `</style>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Form.PublishEdit.html -> Form.PublishEdit_Content 
$Rendex["Form.PublishEdit_Content"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.PublishEdit_Content"];
let _ = "";
_ += `        <topluyo-form flex-y api="/!api/market/revision/set/content">\n`;
_ += `          <input type="number" name="app_id" value="${ $_ ? $_.id : 0 }" style="display:none">\n`;
_ += `          <div flex-y space>  \n`;
_ += `            <div input-placeholder="input">\n`;
_ += `              <label name="name" aria-label="${ Lang('app name...') }">\n`;
_ += `                <input name="name" placeholder="${ Lang('app name...') }" value="${ $_?$_['name']:'' }">\n`;
_ += `              </label>\n`;
_ += `            </div>\n`;
_ += `          </div>\n`;
_ += `          <div input-placeholder="input">\n`;
_ += `            <label name="description" aria-label="${ Lang('app description...') }">\n`;
_ += `              <textarea name="description" placeholder="${ Lang('app description...') }" style="padding-top:1em;height: 7em;">${ $_?$_.description:"" }</textarea>\n`;
_ += `            </label>\n`;
_ += `          </div>\n`;
_ += `          <div flex-x gap>\n`;
_ += `            <div flex-cy gap>\n`;
_ += `              <div flex-cx>\n`;
_ += `                <img image-selector="app_icon,128,10" favicon down src="${ $_ ? $_.icon : "" }">\n`;
_ += `                <input style="display:none" type="text" name="icon" value="${ $_ ? $_.icon : "" }">\n`;
_ += `              </div>\n`;
_ += `              <label style="width:6em;text-align:center;" muted>${ Lang('app icon') }</label>\n`;
_ += `            </div>\n`;
_ += `            <div flex-cy gap>\n`;
_ += `              <div flex-cx>\n`;
_ += `                <img image-selector="app_image,512,100" favicon down src="${ $_ ? $_.image : "" }">\n`;
_ += `                <input style="display:none" type="text" name="image" value="${ $_ ? $_.image : "" }">\n`;
_ += `              </div>\n`;
_ += `              <label style="width:6em;text-align:center;" muted>${ Lang('app preview image') }</label>\n`;
_ += `            </div>\n`;
_ += `          </div>\n`;
_ += `          <div flex-x>\n`;
_ += `            <div space></div>\n`;
_ += `            <div button topluyo-form-confirm-button>${ $_? Lang('update') :  Lang('create') }</div>\n`;
_ += `          </div>\n`;
_ += `        </topluyo-form>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Form.PublishEdit.html -> Form.PublishEdit_Detail 
$Rendex["Form.PublishEdit_Detail"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.PublishEdit_Detail"];
let _ = "";
_ += `        <topluyo-form flex-y api="/!api/market/revision/set/detail">\n`;
_ += `          <input type="number" name="app_id" value="${ $_ ? $_.id : 0 }" style="display:none">\n`;
_ += `          <div input-placehoder="select">\n`;
_ += `            <label name="app_type_id">${ Lang('app type') }</label>\n`;
_ += `            <select name="app_type_id" type="number" style="background: var(--back);width:100%" value="${ $_ ? $_.app_type_id : "" }" oninput="this.closest('[tab-panel]').setAttribute('type',this.value)">\n`;
for (let [$i , $item] of Object.entries(App.Market.Types )) {
if ($i!=0) {
_ += `                  <option value="${ $i }">${ Lang($item) }</option>\n`;
}
}
_ += `            </select>\n`;
_ += `          </div>\n`;
_ += `          <div input-placeholder="input" hide-type-1 hide-type-2 hide-type-3 hide-type-8 hide-type-12>\n`;
_ += `            <label name="link" aria-label="${ Lang('app link...') }">\n`;
_ += `              <input name="link" placeholder="${ Lang('app link...') }" value="${ $_?$_['link']:'' }">\n`;
_ += `            </label>\n`;
_ += `          </div>\n`;
_ += `          <div input-placeholder="input" show-type-1>\n`;
_ += `            <label name="css" aria-label="${ Lang('css code...') }">\n`;
_ += `              <textarea name="css" placeholder="${ Lang('css code...') }" style="padding-top:1em;height: 7em;">${ $_?$_.css:"" }</textarea>\n`;
_ += `            </label>\n`;
_ += `          </div>\n`;
_ += `          <div flex-x style="padding-top:1em">\n`;
_ += `            <div space></div>\n`;
_ += `            <button topluyo-form-confirm-button>${ Lang('update') }</button>\n`;
_ += `          </div>\n`;
_ += `        </topluyo-form>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Form.PublishEdit.html -> Form.PublishEdit_API_KEY 
$Rendex["Form.PublishEdit_API_KEY"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.PublishEdit_API_KEY"];
let _ = "";
_ += `        <div flex-y gap>\n`;
_ += `          <div flex-x center gap>\n`;
_ += `            <b space>APP_ID</b>\n`;
_ += `            <div icon-button aria-label="Kopyala" onclick="Input.copyToClipboard(this.next)"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg></div>\n`;
_ += `            <input readonly type="text" value="${ $Base.get('#revision.id') }">\n`;
_ += `          </div>\n`;
_ += `          <div flex-x center gap>\n`;
_ += `            <b space>APP_KEY</b>\n`;
_ += `            <div down over padding onclick="\n`;
_ += `              Button.loader(this,Route.api({api:'/!api/market/api/reset',data:{app_id:$Base.get('#revision.id')},'setify':'#revision.app_key' }))\n`;
_ += `            ">RESET</div>\n`;
_ += `            <div icon-button aria-label="Göster/Gizle" onclick="Input.toggleVisibility(this.next.next)"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-eye"/></svg></div>\n`;
_ += `            <div icon-button aria-label="Kopyala" onclick="Input.copyToClipboard(this.next)"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-copy"/></svg></div>\n`;
_ += `            <input readonly type="password" value="${ $Base.get('#revision.app_key') }">\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Form.PublishEdit.html -> Form.PublishEdit_Request 
$Rendex["Form.PublishEdit_Request"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Form.PublishEdit_Request"];
let _ = "";
if ($_.reason=="" && $_.request) {
_ += `          <div flex-x gap center style="margin-top:1em;">\n`;
_ += `            <svg class="em-icon em-icon--success" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-check"/></svg>\n`;
_ += `            <div space>${ $_.request_time ? Lang("request sended at $0",$_.request_time) : Lang('you can publish request') }</div>\n`;
_ += `          </div>\n`;
} else if ($_.reason!="") {
_ += `        <div flex-x gap center style="margin-top:1em;">\n`;
_ += `            <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-x"/></svg>\n`;
_ += `            <div space>${ $_.reason }</div>\n`;
_ += `          </div>\n`;
}
if ($_.request==0 || $_.request==null) {
_ += `          <topluyo-form flex-x gap center style="padding-top:1em" \n`;
_ += `            api="/!api/market/revision/publish"\n`;
_ += `          >\n`;
_ += `            <input type="number" name="app_id" value="${ $_.id }" style="display:none">\n`;
_ += `            <div space></div>\n`;
_ += `            <button down topluyo-form-confirm-button>${ Lang('publish request') }</button>\n`;
_ += `          </topluyo-form>\n`;
}
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/LeftMenu_Market.html
$Rendex["LeftMenu_Market"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["LeftMenu_Market"];
let _ = "";
_ += `<div view="LeftMenu_Market" style="padding:0 .5em;height: 100%;overflow: auto;">\n`;


_ += `  <div flex-x gap center menu-title save-class="market">\n`;
_ += `    <div style="opacity: .7;font-size: 0.8em;">${ Lang('market') }</div>\n`;
_ += `    <space></space>\n`;
_ += `    <div toggle-next-button menu-settings over down></div>\n`;
_ += `  </div>\n`;
_ += `  <div flex-y>\n`;
for (let [$i , $type ] of Object.entries(App.Market.Types )) {
_ += `      <div item flex-x gap center menu menu-channel user-count="0">\n`;
_ += `        <div menu-icon documenter-icon="${ $type }"></div>\n`;
_ += `        <a menu-link padding flex-x center space gap down over href="${ $i==0 ? base("~market/")  : base("~market/type/",($i)) }">\n`;
_ += `          ${ Lang($type) }\n`;
_ += `        </a>\n`;
_ += `      </div>\n`;
}
_ += `  </div>\n`;




_ += `  <div flex-x gap center menu-title save-class="myapps">\n`;
_ += `    <div style="opacity: .7;font-size: 0.8em;">${ Lang('my apps') }</div>\n`;
_ += `    <space></space>\n`;
_ += `    <div menu-settings documenter-icon="plus" over down onclick="Components.Modal({\n`;
_ += `      title:Lang('upload application'),\n`;
_ += `      text:$Rendex['Form.Publish'](),\n`;
_ += `      button:false\n`;
_ += `    })"></div>\n`;
_ += `    <div toggle-next-button menu-settings over down></div>\n`;
_ += `  </div>\n`;
_ += `  <div flex-y $add="$myapps." $rendex>\n`;
for (let [$i , $app ] of Object.entries($Base.get("$myapps",{}) )) {
_ += `      ${ $Rendex['LeftMenuMarket_MyAppItem']($app) }\n`;
}
_ += `  </div>\n`;



_ += `  <div flex-x gap center menu-title save-class="mylibrary">\n`;
_ += `    <div style="opacity: .7;font-size: 0.8em;">${ Lang('my library') }</div>\n`;
_ += `    <space></space>\n`;
_ += `    <div toggle-next-button menu-settings over down></div>\n`;
_ += `  </div>\n`;
_ += `  <div>\n`;
_ += `    <div $add="$app_library." $rendex="LeftMenu_Market.Item">\n`;
for (let [$i , $item] of Object.entries($Base.get('$app_library',{}))) {
_ += `        ${ $Rendex['LeftMenu_Market.Item']($item) }\n`;
}
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;



;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/LeftMenu_Market.html -> LeftMenuMarket_MyAppItem 
$Rendex["LeftMenuMarket_MyAppItem"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["LeftMenuMarket_MyAppItem"];
let _ = "";
_ += `      <div item flex-x gap center menu menu-channel user-count="0" (on)="$myapps.${ $_.id }.hide -> this.attr('app-hide',value)">\n`;
_ += `        <img $src="$myapps.${ $_.id }.icon" src="${ $_.icon }" menu-icon>\n`;
_ += `        <a $html="$myapps.${ $_.id }.name" menu-link padding flex-x center space gap down over href="${ base("~market/app/",$_.id) }">\n`;
_ += `          ${ $_.name }\n`;
_ += `        </a>\n`;
_ += `        <div menu-settings documenter-icon="edit" over down\n`;
_ += `        onclick="Components.Modal({\n`;
_ += `          title:Lang('update application'),\n`;
_ += `          text:$Rendex['Form.PublishEdit']($Base.get('$myapps.'+${ $_.id })),\n`;
_ += `          button:false\n`;
_ += `        })"></div>\n`;
_ += `      </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/LeftMenu_Market.html -> LeftMenu_Market.Item 
$Rendex["LeftMenu_Market.Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["LeftMenu_Market.Item"];
let _ = "";
_ += `        <div flex-x gap center menu menu-channel user-count="0" $del="$app_library.${ $_.id }">\n`;
_ += `          <img src="${ $_.icon }" menu-icon>\n`;
_ += `          <a menu-link padding flex-x center space gap down over $html="$app_library.${ $_.id }.name" href="${ base("~market/app/",$_.id) }">\n`;
_ += `            ${ $_.name }\n`;
_ += `          </a>\n`;
_ += `          <!--\n`;
_ += `          <div menu-settings over down documenter-icon="more" onclick="Components.Book.show(this,ContextMenu.LibraryItem);$Base.set('#app_library',${ $_.id })"></div>\n`;
_ += `          -->\n`;
_ += `        </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/LeftMenu_Market.html -> ContextMenuLibraryItem 
$Rendex["ContextMenuLibraryItem"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["ContextMenuLibraryItem"];
let _ = "";
_ += `  <div id="context-menu-market-member" class="context-menu">\n`;
_ += `    <div hide-permission-channel-0 class="context-menu-item" \n`;
_ += `      auto-color="#FF0000" style="color:var(--color)"\n`;
_ += `      onclick="Components.Question.alert.action({\n`;
_ += `        text : Lang('are you sure delete application from library'),\n`;
_ += `        api  : '/!api/market/library/del',\n`;
_ += `        data : {app_id: $Base.get('#app_library') }\n`;
_ += `      })"\n`;
_ += `    >\n`;
_ += `      <svg class="em-icon em-icon--danger" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-trash-2"/></svg>\n`;
_ += `      ${ Lang('delete') }\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Market.html
$Rendex["Market"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Market"];
let _ = "";
if (!$Base.get('$market')) {

_ += `  <div class="loading" style="width:100%;height:100%">\n`;

_ += `  </div>\n`;

}

_ += `<div view="Market.Index" page="market" padding>\n`;

_ += `  <div class="em-tabs" role="tablist" aria-label="Uygulama türleri">\n`;

for (let [$i , $type ] of Object.entries(App.Market.Types )) {
_ += `      <a class="em-tab" flex-x center gap down over href="${ $i==0 ? base("~market/")  : base("~market/type/",($i)) }">\n`;
if (documenter.icons[$type]) {
_ += `          <div documenter-icon="${ $type }"></div>\n`;
}
_ += `        <b>${ Lang($type) }</b>\n`;
_ += `      </a>\n`;
}
_ += `  </div>\n`;

_ += `  <div class="em-app-grid">\n`;
for (let [$i  , $app] of Object.entries($Base.get("$market",{}) )) {
_ += `      ${ $Rendex["Market_Item"]($app) }\n`;
}
_ += `  </div>\n`;
_ += `</div>\n`;


;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Market_App.html
$Rendex["Market_App"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Market_App"];
let _ = "";
if ($_==null) {
_ += `<div flex-y padding-1>\n`;

_ += `  <div flex-x center gap>\n`;
_ += `    <div favicon style="font-size:5.8em;">\n`;
_ += `      <img src=""/>\n`;
_ += `    </div>\n`;
_ += `    <div flex-y gap space>\n`;
_ += `      <div flex-x center gap>\n`;
_ += `        <div loading-box>APPLICATION NAME</div>\n`;
_ += `      </div>\n`;
_ += `      <b mute loading-box>APPLICATION DESCRIPTION</b>\n`;
_ += `      <div flex-x center gap style="font-size: .75em;line-height:0">\n`;
_ += `        <img favicon style="font-size:1em;" src=""/>\n`;
_ += `        <b loading-box>MARKET NICK</b>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;

_ += `</div>\n`;
 return _
}

 $Base.set("#current_app",$_)
_ += `<div flex-y gap style="width:100%;" padding-1>\n`;

_ += `  <div flex-x center gap>\n`;
_ += `    <div padding flex-x center gap down over href="${ base("~market/type/",$_.app_type_id) }">\n`;
_ += `      <div documenter-icon="${ App.Market.Types[$_.app_type_id] }"></div>\n`;
_ += `      ${ Lang(App.Market.Types[+$_.app_type_id]) }\n`;
_ += `    </div>\n`;
_ += `    <div padding flex-x center gap down over href="${ base("~market/publisher/",$_.publisher_id) }">\n`;
_ += `      <img favicon style="font-size:1em;" src="${ $_.publisher_image }" />\n`;
_ += `      <b>${ $_.publisher_nick }</b>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;

_ += `  <div flex-x center gap>\n`;
_ += `    <div favicon class="em-uygulama-ikon">\n`;
_ += `      <img src="${ $_['app_type_id']==13 ? $_['icon'] : $_['image'] }" alt="" />\n`;
_ += `    </div>\n`;
_ += `    <div flex-y gap space>\n`;
_ += `      <div flex-x center gap>\n`;
if ($_.verify) {
_ += `        <div style="color:var(--primary)"><svg class="em-icon em-icon--solid" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-badge-check"/></svg></div>\n`;
}
_ += `        <h1 class="em-uygulama-ad">${ $_['name'] }</h1>\n`;
_ += `      </div>\n`;
_ += `      <div flex-x center gap style="font-size: .75em;line-height:0">\n`;
if ($_.rate!=-1) {
_ += `        <div style="color:var(--primary)"><svg class="em-icon em-icon--solid" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-star"/></svg></div>\n`;
_ += `        <b style="color:var(--primary);font-weight:bold;"> ${ ($_.rate).toFixed(1) } </b>\n`;
}
_ += `        <img favicon style="font-size:1em;" src="${ $_.publisher_image }" />\n`;
_ += `        <b underline href="${ base("/@"+$_.publisher_nick) }">${ $_.publisher_nick }</b>\n`;
_ += `        <div flex-cx gap>\n`;
_ += `          <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-download"/></svg>\n`;
_ += `          ${ $_.install_count }\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `      <div flex-x center gap style="font-size:.75em;">\n`;
if ($_.app_type_id!=1 && $_.app_type_id!=13) {
_ += `          <button down flex-x center gap onclick="App.Market.show($Base.get('$market.${ $_.id }'))">\n`;
_ += `            <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-play"/></svg>\n`;
_ += `            ${ Lang('run app') }\n`;
_ += `          </button>\n`;
}
if ($Base.get('user')) {
if ($_.app_type_id!=1) {
_ += `            <button down flex-x center gap onclick="Button.loader(this,Route.api({api:'/!api/market/library/add',data:{app_id:${ $_.id } }}).then(documenter.alert.status))">\n`;
_ += `              <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-library"/></svg>\n`;
_ += `              ${ Lang('add app into library') }\n`;
_ += `            </button>\n`;
}
}

if ($Base.get('user') && ($_.verify || $_.publisher_id == $Base.get('user.id'))) {
 console.log($_)
 debugger
if ($_.app_type_id==1) {
 // THEME
_ += `            <button down flex-x center gap onclick="\n`;
_ += `              $('[my_topluyo_theme]').innerHTML=Decoder.HTML($Data['#current_app'].css)\n`;
_ += `              Components.Question({\n`;
_ += `                title:Lang('are you sure?'),\n`;
_ += `                text:$Rendex['Market_Theme_Install'](),\n`;
_ += `                footer: ''\n`;
_ += `              },()=>{\n`;
_ += `                console.log('action')\n`;
_ += `              },()=>{\n`;
_ += `                $('[my_topluyo_theme]').innerHTML=localStorage.getItem('my_topluyo_theme') || '';\n`;
_ += `              })\n`;
_ += `            ">\n`;
_ += `              <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-library"/></svg>\n`;
_ += `              ${ Lang('install theme') }\n`;
_ += `            </button>\n`;


} else if ($_.app_type_id==13) {
if ($_.price==0) {
_ += `              <button down flex-x center gap onclick="Button.loader(this,Route.api({api:'/!api/user/set/slide',data:{app_id: ${ $_.id } }}))">\n`;
_ += `                <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-play"/></svg>\n`;
_ += `                ${ Lang('setup slide') }\n`;
_ += `              </button>\n`;
}
} else if ($_.app_type_id==11) {
 // Bot
_ += `            <button down flex-x center gap onclick="\n`;
_ += `              if($Base.get('mygroups')==null){\n`;
_ += `                return Components.Modal.alert({text:Lang('you have not a group')})\n`;
_ += `              }\n`;
_ += `              Components.Question.action({\n`;
_ += `                title:Lang('install bot'),\n`;
_ += `                text:$Rendex['Market_Bot_Install'](),\n`;
_ += `                api:'/!api/market/app/install',\n`;
_ += `                data:()=>({app_id: ${ $_.id }, group_id: parseInt($('#install_app_group_id').value) }),\n`;
_ += `                button: Lang('install bot')\n`;
_ += `              })\n`;
_ += `            ">\n`;
_ += `              <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-library"/></svg>\n`;
_ += `              ${ Lang('add bot into group') }\n`;
_ += `            </button>\n`;

} else {
_ += `            <button down flex-x center gap onclick="\n`;
_ += `              if($Base.get('$mygroups')==null){\n`;
_ += `                return Components.Modal.alert({text:Lang('you have not a group')})\n`;
_ += `              }\n`;
_ += `              Components.Question.action({\n`;
_ += `                title:Lang('install app'),\n`;
_ += `                text:$Rendex['Market_App_Install'](),\n`;
_ += `                api:'/!api/market/app/install',\n`;
_ += `                data:()=>({app_id: ${ $_.id }, group_id: parseInt($('#install_app_group_id').value) }),\n`;
_ += `                button: Lang('install app')\n`;
_ += `              })\n`;
_ += `            ">\n`;
_ += `              <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-library"/></svg>\n`;
_ += `              ${ Lang('add app into group') }\n`;
_ += `            </button>\n`;


}
}


if ($Base.get('user.id')==$_.publisher_id) {
_ += `          <button down flex-x center gap onclick="Components.Modal({\n`;
_ += `            title:Lang('update application'),\n`;
_ += `            text:$Rendex['Form.PublishEdit']($Base.get('$myapps.'+${ $_.id })),\n`;
_ += `            button:false\n`;
_ += `          })">\n`;
_ += `            <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-pencil"/></svg>\n`;
_ += `            ${ Lang('edit') }\n`;
_ += `          </button>\n`;
}

_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `  <div></div>\n`;

if ($_.app_type_id!=13) {
_ += `    <div header>${ Lang('app about') }</div>\n`;
_ += `    <a href="${ $_.link }" underline style="color:#4AF">${ $_.link }</a>\n`;
_ += `    <div style="line-break: auto;white-space: pre-line;" markdown>${ $_['description'] }</div>\n`;
}

if ($_.app_type_id==13) {
_ += `    <div header>${ Lang('background show ground') }</div>\n`;
_ += `    <div page="user" style="width: 36em;max-width: 100%;" flex-y gap>\n`;
_ += `      <div flex-x center gap style="--slide-background:${ $_.css }" slide-position="right" book="user">\n`;
_ += `        <div favicon style="font-size:4.5em;">\n`;
_ += `          <img src="${ $Base.get('user.image', '/_logo.svg') }">\n`;
_ += `        </div>\n`;
_ += `        <div flex-y space style="font-size:1.25em">\n`;
_ += `          <div flex-x center gap-1>\n`;
_ += `            <div style="font-weight:bold;">${ $Base.get("user.name","Polat Alemdar") }</div>\n`;
_ += `            <div set-tp-badge="#user.badges"></div>\n`;
_ += `          </div>\n`;
_ += `          <div flex-x center gap-1 muted>\n`;
_ += `            <div flex-x center>\n`;
_ += `              @<div>${ $Base.get("user.nick","fiyakalı_karizma_40") }</div>\n`;
_ += `            </div>\n`;
_ += `            <div flex-x center>\n`;
_ += `              #<div>${ $Base.get("user.id","1453") }</div>\n`;
_ += `            </div>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
}

_ += `<style>\n`;

_ += `[star]{\n`;
_ += `  color:var(--front);\n`;
_ += `  opacity:.5;\n`;
_ += `}\n`;
_ += `[rate="1"] [star="1"],\n`;
_ += `[rate="2"] [star="1"],[rate="2"] [star="2"],\n`;
_ += `[rate="3"] [star="1"],[rate="3"] [star="2"],[rate="3"] [star="3"],\n`;
_ += `[rate="4"] [star="1"],[rate="4"] [star="2"],[rate="4"] [star="3"],[rate="4"] [star="4"],\n`;
_ += `[rate="5"] [star="1"],[rate="5"] [star="2"],[rate="5"] [star="3"],[rate="5"] [star="4"],[rate="5"] [star="5"]{\n`;
_ += `  color:var(--primary);\n`;
_ += `  opacity:1;\n`;
_ += `}\n`;

_ += `</style>\n`;

_ += `  <div>\n`;

if ( $Base.get('user') ) {
_ += `      <topluyo-form padding\n`;
_ += `        api="/!api/market/comment/add"\n`;
_ += `        ondone="if(response.status=='success'){ topluyo_form.remove() }"\n`;
_ += `      >\n`;
_ += `        <div muted style="text-transform:uppercase;font-weight:bold;">${ Lang('comment') }</div>\n`;
_ += `        <div flex-x gap>\n`;
_ += `          <input type="number" name="app_id" value="${ $_.id }" style="display:none;">\n`;
_ += `          <img favicon style="font-size:4em;" src="${ $Base.get('user.image') }">\n`;
_ += `          <div flex-y style="gap:0.2em;">\n`;
_ += `            <input type="number" name="rate" value="5" style="display:none;">\n`;
_ += `            <div flex-x center style="font-size:1.2em;" rate="5">\n`;
for (let [$i , $star ] of Object.entries([1,2,3,4,5] )) {
_ += `                <div star="${ $star }" style="cursor:pointer;" \n`;
_ += `                    onclick="this.parent.attr('rate',${ $star });this.parent.prev.value=${ $star }"><svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-star"/></svg></div>\n`;
}
_ += `            </div>\n`;
_ += `            <div flex-x gap center space>\n`;
_ += `              <input  style="font-size:0.8em;" space name="text" type="text" value="">\n`;
_ += `              <button style="font-size:0.8em;" topluyo-form-confirm-button>${ Lang('comment') }</button>\n`;
_ += `            </div>\n`;
_ += `          </div>\n`;
_ += `        </div>\n`;
_ += `      </topluyo-form>\n`;
}

_ += `    <div padding muted style="text-transform:uppercase;font-weight:bold;">${ Lang('comments') }</div>\n`;
 $Base.define("$market_comment."+$_.id)
 Route.api({api:'/!api/market/comment/list', data:{app_id:$_.id }, "idfy": "$market_comment."+$_.id })
_ += `    <div $set="$market_comment.${ $_.id }" $rendex="Market_App_Comment" flex-y gap>\n`;
if ( Object.values($Base.get("$market_comment."+$_.id,{}))!=0) {
_ += `        ${ $Rendex["Market_App_Comment"]($Base.get("$market_comment."+$_.id)) }\n`;
} else {
_ += `        <div loading-box>Comment</div>\n`;
}
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `</div>\n`;








;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Market_App.html -> Market_Theme_Install 
$Rendex["Market_Theme_Install"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Market_Theme_Install"];
let _ = "";
_ += `              <div flex-x gap style="padding-bottom:1em;">\n`;
_ += `                <space></space>\n`;
_ += `                <div button down onclick="$('[my_topluyo_theme]').innerHTML=localStorage.getItem('my_topluyo_theme') || '';Components.Question.hide();">\n`;
_ += `                  ${ Lang('cancel') } \n`;
_ += `                  (<div on-countdown-second="$('[my_topluyo_theme]').innerHTML=localStorage.getItem('my_topluyo_theme') || '';Components.Question.hide();" countdown-second="10"></div>s)\n`;
_ += `                </div>\n`;
_ += `                <div button down onclick="localStorage.setItem('my_topluyo_theme',Decoder.HTML($Data['#current_app'].css));Components.Question.hide();">${ Lang('accept') }</div>\n`;
_ += `              </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Market_App.html -> Market_Bot_Install 
$Rendex["Market_Bot_Install"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Market_Bot_Install"];
let _ = "";
_ += `              <div input-placehoder="select">\n`;
_ += `                <label name="install_app_group_id">${ Lang('group name') }</label>\n`;
_ += `                <select id="install_app_group_id" name="install_app_group_id" type="number" style="background: var(--back);width:100%">\n`;
for (let [$i , $item] of Object.entries($Base.get('mygroups',{}) )) {
_ += `                    <option value="${ $item.id }">${ $item.name }</option>\n`;
}
_ += `                </select>\n`;
_ += `              </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Market_App.html -> Market_App_Install 
$Rendex["Market_App_Install"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Market_App_Install"];
let _ = "";
_ += `              <div input-placehoder="select">\n`;
_ += `                <label name="install_app_group_id">${ Lang('group name') }</label>\n`;
_ += `                <select id="install_app_group_id" name="install_app_group_id" type="number" style="background: var(--back);width:100%">\n`;
for (let [$i , $item] of Object.entries($Base.get('$mygroups',{}) )) {
_ += `                    <option value="${ $item.id }">${ $item.name }</option>\n`;
}
_ += `                </select>\n`;
_ += `              </div>\n`;
;return _; };

;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Market_App_Comment.html
$Rendex["Market_App_Comment"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Market_App_Comment"];
let _ = "";
_ += `<div $add="$market_comments.${ $_1 }." $rendex="Market_App_Comment_Item">\n`;
for (let [$i , $comment] of Object.entries($_ || [] )) {
_ += `    ${ $Rendex['Market_App_Comment_Item']($comment) }\n`;
}
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Market_App_Comment_Item.html
$Rendex["Market_App_Comment_Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Market_App_Comment_Item"];
let _ = "";
 $comment = $_
_ += `<div padding>\n`;
_ += `  <div flex-x center gap>\n`;
_ += `    <img favicon style="font-size:2em;" src="${ $comment['image'] }">\n`;
_ += `    <div flex-y>\n`;
_ += `      <div flex-x center gap>\n`;
_ += `        <b muted>${ $comment['name'] }</b>\n`;
_ += `        <b muted>@${ $comment['nick'] }</b>\n`;
_ += `      </div>\n`;
_ += `      <div flex-x center style="color:var(--primary);font-size:.8em;gap:0.1em;">\n`;
for (let [$i , $star ] of Object.entries(new Array($comment['rate']).fill(1) )) {
_ += `          <div documenter-icon="star"></div>\n`;
}
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `  <div style="padding-left:2.5em;">\n`;
_ += `    ${ $comment['text'] }\n`;
_ += `  </div>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Market_Item.html
$Rendex["Market_Item"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Market_Item"];
let _ = "";
_ += `<a class="em-app-card"\n`;
_ += `  href="${ base( "~market/app/",$_['id']) }" \n`;
_ += `  style="order:var(--order);--order:${ -$_.rate }"\n`;
_ += `>\n`;
_ += `  <header class="em-app-card__head">\n`;
_ += `    <div class="em-app-card__icon">\n`;
_ += `      <img src="${ $_['icon'] }" onerror="this.src='/icons/app/market.svg'" alt="" />\n`;
_ += `    </div>\n`;
_ += `    <div style="min-width:0">\n`;
_ += `      <h2 class="em-app-card__name">${ $_['name'] }</h2>\n`;
_ += `      <p class="em-app-card__meta">\n`;
if ($_.rate!=-1) {
_ += `          ★ ${ ($_.rate).toFixed(1) } ·\n`;
}
_ += `        ${ $_['publisher_nick'] }\n`;
_ += `      </p>\n`;
_ += `    </div>\n`;
_ += `  </header>\n`;
_ += `  <p class="em-app-card__desc">${ $_['description'] }</p>\n`;
_ += `  <footer class="em-app-card__foot">\n`;
if ($_.verify) {
_ += `      <span class="em-app-card__verified">\n`;
_ += `        <svg class="em-icon em-icon--sm" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-badge-check"/></svg>\n`;
_ += `        Doğrulanmış\n`;
_ += `      </span>\n`;
} else {
_ += `      <span class="em-app-card__tag">Uygulama</span>\n`;
}
_ += `    <span class="em-btn em-btn--primary em-btn--sm">Aç</span>\n`;
_ += `  </footer>\n`;
_ += `</a>\n`;



;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Market/Market_Publisher.html
$Rendex["Market_Publisher"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Market_Publisher"];
let _ = "";
if ( $Base.get('#publisher')==null ) {
_ += `  <div loading-box>LOADING</div>\n`;
 return _
}


 $publisher = $Base.get('#publisher')
 $apps = $Base.get("$market")
_ += `<div padding-1 flex-y gap>\n`;

_ += `  <div flex-x center gap>\n`;
_ += `    <div padding flex-x center gap down over href="${ base("~market/") }">\n`;
_ += `      <img icon src="/_market.svg">\n`;
_ += `      Market\n`;
_ += `    </div>\n`;
_ += `    <div padding flex-x center gap down over href="${ base("~market/publisher/",$publisher.id) }">\n`;
_ += `      <img favicon style="font-size:1em;" src="${ $publisher.image }" />\n`;
_ += `      <b>${ $publisher.nick }</b>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;

_ += `  <div flex-x center gap>\n`;
_ += `    <img src="${ $publisher.image }" favicon style="font-size:4em">\n`;
_ += `    <div flex-y style="font-size:1.2em;">\n`;
_ += `      <div>${ $publisher.name }</div>\n`;
_ += `      <div flex-x gap muted>\n`;
_ += `        <b underline href="${ base("/@"+$publisher.nick) }">@${ $publisher.nick }</b>\n`;
_ += `        <b>#${ $publisher.id }</b>\n`;
_ += `      </div>\n`;
_ += `      <div flex-x gap muted style="color:var(--primary)">\n`;
_ += `        <b>${ $publisher.app_count }</b>\n`;
_ += `        <svg class="em-icon" aria-hidden="true"><use href="/icons/ui/sprite.svg#i-play"/></svg>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;
_ += `  <empty></empty>\n`;
_ += `  <div header>${ Lang('publisher about') }</div>\n`;
_ += `  <div>${ $publisher.about_me }</div>\n`;

_ += `  <empty></empty>\n`;
_ += `  <div header>${ Lang('publisher apps') }</div>\n`;
_ += `  <div class="em-app-grid">\n`;
for (let [$i  , $app] of Object.entries($Base.get("$market",{}) )) {
_ += `      ${ $Rendex["Market_Item"]($app) }\n`;
}
_ += `  </div>\n`;
_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Post/Post.Posts.html
$Rendex["Post.Posts"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Post.Posts"];
let _ = "";

for (let [$key, $post] of Object.entries($_ )) {
_ += `  <div class="post" user-nick="${ $post['nick'] }" post-id="${ $post['id'] }" post-time="${ $post['created_at'] }" can-edit="${ $post['can_control'] }">\n`;
if ($_1) {
_ += `      <a class='post-user' in-content flex-x center gap href="${ base(concat("/@",$post['nick'])) }">\n`;
_ += `        <img src="${ $post['image'] }"/>\n`;
_ += `        <span>${ $post['nick'] }</span>\n`;
_ += `        <div tp-badge="${ $post['badges'] }"></div>\n`;
_ += `      </a>\n`;
_ += `      <time></time>\n`;
}
_ += `    <div markdown>${ $post['text'] }</div>\n`;
_ += `  </div>\n`;
};return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Profile/Profile.Share.html
$Rendex["Profile.Share"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Profile.Share"];
let _ = "";
_ += `<div view="profile.share" flex-y gap>\n`;


_ += `  <h2>Profil</h2>\n`;

_ += `  <div flex-x gap>\n`;
_ += `    <input style="font-size:18px" value="topluyo.com/@${ $_['user_nick'] }">\n`;
_ += `    <div onclick="Copier( 'topluyo.com/@${ $_['user_nick'] }' ); Tooltip(Lang('copied')+'✅',this);">\n`;
_ += `      <div light icon-button style="border-radius:.5em">\n`;
_ += `        <div documenter-icon="copy"></div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;



_ += `  <h2>Video Animasyonları</h2>\n`;


_ += `  <div flex-x>\n`;
_ += `    <iframe style="max-height:40px;border: none;aspect-ratio: 8;border-radius: 1000px;" src="https://topluyo.github.io/banner/default.html?group_nick=topluyo.com/@${ $_['user_nick'] }"></iframe>\n`;
_ += `  </div>\n`;

_ += `  <div flex-x gap>\n`;
_ += `    <input style="font-size:18px" value="https://topluyo.github.io/banner/default.html?group_nick=topluyo.com/@${ $_['user_nick'] }">\n`;
_ += `    <div onclick="Copier( 'https://topluyo.github.io/banner/default.html?group_nick=topluyo.com/@${ $_['user_nick'] }' ); Tooltip(Lang('copied')+'✅',this);">\n`;
_ += `      <div light icon-button style="border-radius:.5em">\n`;
_ += `        <div documenter-icon="copy"></div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;


_ += `  <div flex-x>\n`;
_ += `    <iframe style="max-height:40px;border: none;aspect-ratio: 8;border-radius: 1000px;" src="https://topluyo.github.io/banner/default.html?group_nick=topluyo.com/${ $_['group_nick'] }"></iframe>\n`;
_ += `  </div>\n`;
_ += `  <div flex-x gap>\n`;
_ += `    <input style="font-size:18px" value="https://topluyo.github.io/banner/default.html?group_nick=topluyo.com/${ $_['group_nick'] }">\n`;
_ += `    <div onclick="Copier( 'https://topluyo.github.io/banner/default.html?group_nick=topluyo.com/${ $_['group_nick'] }' ); Tooltip(Lang('copied')+'✅',this);">\n`;
_ += `      <div light icon-button style="border-radius:.5em">\n`;
_ += `        <div documenter-icon="copy"></div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `  </div>\n`;


_ += `</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Test/Alfa.Info.html
$Rendex["Alfa.Info"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Alfa.Info"];
let _ = "";

;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Test/Debug.html
$Rendex["Debug"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Debug"];
let _ = "";
;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Turbo/Turbo.Iframe.html
$Rendex["Turbo.Iframe"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Turbo.Iframe"];
let _ = "";
_ += `<style> \n`;
_ += `@import url('https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&display=swap'); \n`;
_ += `*{\n`;
_ += `  box-sizing:border-box;\n`;
_ += `}\n`;
_ += `html,body{padding:0;margin:0;}\n`;
_ += `body{\n`;
_ += `  font-family: "Nunito", sans-serif;\n`;
_ += `  font-optical-sizing: auto;\n`;
_ += `  font-size:60px;\n`;
_ += `  font-weight:bold;\n`;
_ += `  background:#F50;\n`;
_ += `  color:white;\n`;
_ += `  display:flex;\n`;
_ += `  flex-direction:column;\n`;
_ += `  align-items:center;\n`;
_ += `  justify-content:center;\n`;
_ += `  min-height:100%;\n`;
_ += `  padding:8px;\n`;
_ += `  text-align:center;\n`;
_ += `}\n`;

_ += `</style>\n`;


if ($_) {
_ += `  <div>+0.01 Turbo Kazandınız 🔥</div>\n`;
if ($_2) {
_ += `    <div style="opacity:0.9;font-size:.9em">Arkadaşın ${ $_2['nick'] } +0.01 Turbo kazandı. 🔥</div>\n`;
}
} else {
_ += `  <div>${ $_1 } Turboya sahipsin</div>\n`;
}
_ += `<div style="opacity:0.8;font-size:.8em">Davet linki ile arkadaşlarınızı davet ederek daha fazla 🔥 Turbo kazanabilirsiniz =)</div>\n`;;return _; };
;// D:\TOPLUYO_v21-tasarim-gecisi\sites\app.topluyo.com\frontend/rendex/Turbo/Turbo.Send.html
$Rendex["Turbo.Send"] = function($_,$_1=null,$_2=null,$_3=null){ let that=$Rendex["Turbo.Send"];
let _ = "";
_ += `<div style="max-width: 420px;margin: auto;">\n`;
_ += `  <form action="/!api/turbo/transfer" flex-y gap ondone="var res = JSON.parse(response); documenter.info(Lang(res.message)); if(res.status=='success') Components.Question.hide();">\n`;
_ += `    <input type="hidden" name="target_user_id" value="${ $_['id'] }">\n`;
_ += `    <div flex-x center gap>\n`;
_ += `      <img src="${ $_['image'] }" style="width: 4em;border-radius: 100%;object-fit: cover;height: 4em;">\n`;
_ += `      <div flex-y>\n`;
_ += `        <div>${ $_['name'] }</div>\n`;
_ += `        <div muted>@${ $_['nick'] }</div>\n`;
_ += `      </div>\n`;
_ += `    </div>\n`;
_ += `    <hr>\n`;
_ += `    <div mute>Miktar:</div>\n`;
_ += `    <div flex-x center gap>\n`;
_ += `      <input type="number" name="quantity" step="0.01" min="0" value="0.01" max="${ $_['max'] }">\n`;
_ += `      🔥 Turbo\n`;
_ += `    </div>\n`;
_ += `    <div mute>Doğrulama Kodu</div>\n`;
_ += `    <input type="number" name="verify" min="0" value="">\n`;
_ += `    <div flex-x center gap>\n`;
_ += `      <button space>Gönder</button>\n`;
_ += `    </div>\n`;
_ += `  </form>\n`;
_ += `</div>\n`;;return _; };